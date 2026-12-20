import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const REQUEST_TIMEOUT_MS = 30_000;
const MAX_MESSAGE_LENGTH = 2_000;
const MAX_SESSION_ID_LENGTH = 128;
const SESSION_ID_PATTERN = /^[a-zA-Z0-9._:-]+$/;

interface WebhookValidationResult {
  valid: boolean;
  url?: URL;
  code?: 'MISSING' | 'INVALID';
  reason?: string;
}

function isDisallowedHost(hostname: string): boolean {
  const lower = hostname.toLowerCase().replace(/^\[|\]$/g, '');

  if (
    lower === 'localhost' ||
    lower === 'localhost.localdomain' ||
    lower.endsWith('.local') ||
    lower.endsWith('.internal') ||
    lower === 'metadata.google.internal'
  ) {
    return true;
  }

  // IPv6 loopback, link-local, unique-local
  if (lower.includes(':')) {
    if (
      lower === '::' ||
      lower === '::1' ||
      lower.startsWith('fe80:') ||
      lower.startsWith('fc') ||
      lower.startsWith('fd') ||
      lower.startsWith('::ffff:127.') ||
      lower.startsWith('::ffff:10.') ||
      lower.startsWith('::ffff:169.254.') ||
      lower.startsWith('::ffff:192.168.')
    ) {
      return true;
    }
    const mapped172 = /^::ffff:172\.(\d{1,3})\./.exec(lower);
    if (mapped172) {
      const octet = Number(mapped172[1]);
      if (octet >= 16 && octet <= 31) return true;
    }
    return false;
  }

  // IPv4 literals
  const ipv4Match = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(lower);
  if (ipv4Match) {
    const [a, b] = [Number(ipv4Match[1]), Number(ipv4Match[2])];
    if (
      a === 0 ||
      a === 10 ||
      a === 127 ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) ||
      (a === 100 && b >= 64 && b <= 127)
    ) {
      return true;
    }
  }

  return false;
}

function getValidatedWebhookUrl(): WebhookValidationResult {
  const raw = process.env.N8N_WEBHOOK_URL?.trim();
  if (!raw || raw === 'MY_N8N_WEBHOOK_URL') {
    return {
      valid: false,
      code: 'MISSING',
      reason: 'N8N_WEBHOOK_URL is not configured on the server yet.',
    };
  }

  let parsed: URL;
  try {
    parsed = new URL(raw);
  } catch {
    return {
      valid: false,
      code: 'INVALID',
      reason: 'N8N_WEBHOOK_URL must be a valid http or https URL.',
    };
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return {
      valid: false,
      code: 'INVALID',
      reason: 'N8N_WEBHOOK_URL must use http or https protocol.',
    };
  }

  if (isDisallowedHost(parsed.hostname)) {
    return {
      valid: false,
      code: 'INVALID',
      reason: 'N8N_WEBHOOK_URL must point to a publicly reachable endpoint.',
    };
  }

  return { valid: true, url: parsed };
}

function extractReplyFromObject(value: Record<string, unknown>): string | null {
  const candidateKeys = ['output', 'reply', 'response', 'message', 'text', 'answer'];

  for (const key of candidateKeys) {
    const field = value[key];
    if (typeof field === 'string' && field.trim().length > 0) {
      return field.trim();
    }
  }

  if (value.data && typeof value.data === 'object' && !Array.isArray(value.data)) {
    const nested = extractReplyFromObject(value.data as Record<string, unknown>);
    if (nested) return nested;
  }

  return null;
}

function extractN8nReply(rawBody: string, contentType: string): string | null {
  const trimmed = rawBody.trim();
  if (!trimmed) return null;

  const looksJson =
    contentType.includes('application/json') ||
    trimmed.startsWith('{') ||
    trimmed.startsWith('[');

  if (!looksJson) {
    return trimmed;
  }

  try {
    const parsed: unknown = JSON.parse(trimmed);

    if (typeof parsed === 'string') {
      return parsed.trim() || null;
    }

    if (Array.isArray(parsed)) {
      const parts: string[] = [];
      for (const item of parsed) {
        if (typeof item === 'string' && item.trim()) {
          parts.push(item.trim());
        } else if (item && typeof item === 'object') {
          const found = extractReplyFromObject(item as Record<string, unknown>);
          if (found) parts.push(found);
        }
      }
      if (parts.length > 0) {
        return parts.join('\n\n');
      }
      return JSON.stringify(parsed, null, 2);
    }

    if (parsed && typeof parsed === 'object') {
      const found = extractReplyFromObject(parsed as Record<string, unknown>);
      if (found) return found;
      return JSON.stringify(parsed, null, 2);
    }

    return String(parsed);
  } catch {
    return trimmed;
  }
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(express.json({ limit: '64kb' }));

  // Lightweight status endpoint — never exposes the webhook URL itself
  app.get('/api/chat/status', (_req: Request, res: Response) => {
    const validation = getValidatedWebhookUrl();
    if (!validation.valid) {
      res.json({
        webhookConfigured: false,
        code: validation.code,
        message: validation.reason,
      });
      return;
    }
    res.json({ webhookConfigured: true });
  });

  // Server-side proxy to the user's n8n POST webhook
  app.post('/api/chat', async (req: Request, res: Response) => {
    const validation = getValidatedWebhookUrl();
    if (!validation.valid || !validation.url) {
      res.status(503).json({
        error:
          validation.code === 'MISSING'
            ? 'The n8n webhook URL is not configured yet. Add N8N_WEBHOOK_URL in your server environment variables to connect live inventory and Google Sheets bookings.'
            : validation.reason ?? 'The configured N8N_WEBHOOK_URL is invalid.',
        code: validation.code === 'MISSING' ? 'WEBHOOK_NOT_CONFIGURED' : 'WEBHOOK_INVALID',
      });
      return;
    }

    const body = req.body as Record<string, unknown> | undefined;
    const rawSessionId = typeof body?.sessionId === 'string' ? body.sessionId.trim() : '';
    const rawMessage = typeof body?.message === 'string' ? body.message.trim() : '';

    if (
      !rawSessionId ||
      rawSessionId.length > MAX_SESSION_ID_LENGTH ||
      !SESSION_ID_PATTERN.test(rawSessionId)
    ) {
      res.status(400).json({
        error: 'A valid sessionId is required.',
        code: 'INVALID_SESSION_ID',
      });
      return;
    }

    if (!rawMessage || rawMessage.length > MAX_MESSAGE_LENGTH) {
      res.status(400).json({
        error: `Message must be between 1 and ${MAX_MESSAGE_LENGTH} characters.`,
        code: 'INVALID_MESSAGE',
      });
      return;
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    try {
      const upstream = await fetch(validation.url.toString(), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json, text/plain;q=0.9',
        },
        body: JSON.stringify({
          sessionId: rawSessionId,
          message: rawMessage,
        }),
        redirect: 'manual',
        signal: controller.signal,
      });

      if (upstream.status >= 300 && upstream.status < 400) {
        res.status(502).json({
          error:
            'The n8n webhook responded with a redirect instead of data. Please use the final production webhook URL.',
          code: 'UPSTREAM_REDIRECT',
        });
        return;
      }

      const contentType = upstream.headers.get('content-type') ?? '';
      const rawText = await upstream.text();

      if (!upstream.ok) {
        const upstreamMessage = extractN8nReply(rawText, contentType);
        res.status(upstream.status >= 400 && upstream.status < 600 ? upstream.status : 502).json({
          error: upstreamMessage
            ? `n8n returned HTTP ${upstream.status}: ${upstreamMessage.slice(0, 400)}`
            : `n8n returned HTTP ${upstream.status} without a response message.`,
          code: 'UPSTREAM_HTTP_ERROR',
        });
        return;
      }

      const reply = extractN8nReply(rawText, contentType);
      if (!reply) {
        res.status(502).json({
          error:
            'n8n accepted the request but returned an empty response. Ensure your workflow uses a Respond to Webhook node returning JSON or text.',
          code: 'EMPTY_UPSTREAM_RESPONSE',
        });
        return;
      }

      res.json({ reply });
    } catch (error: unknown) {
      if (error instanceof Error && error.name === 'AbortError') {
        res.status(504).json({
          error: 'The n8n workflow timed out before returning a response. Please try again.',
          code: 'UPSTREAM_TIMEOUT',
        });
        return;
      }

      res.status(502).json({
        error:
          'Unable to reach the configured n8n webhook right now. Check that your workflow is active and the URL is reachable.',
        code: 'UPSTREAM_UNREACHABLE',
      });
    } finally {
      clearTimeout(timeoutId);
    }
  });

  // Return JSON 404 for unknown API routes
  app.all('/api/*', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'API route not found.' });
  });

  const isProduction = process.env.NODE_ENV === 'production';

  if (isProduction) {
    const distDir = path.resolve(__dirname, 'dist');
    const fallbackDistDir = path.resolve(process.cwd(), 'dist');
    const staticDir = fs.existsSync(distDir) ? distDir : fallbackDistDir;

    app.use(express.static(staticDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(staticDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`MotoHub server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start MotoHub server:', err);
  process.exit(1);
});
