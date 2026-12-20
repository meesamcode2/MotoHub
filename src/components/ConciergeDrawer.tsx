import { type FormEvent, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Loader2,
  MessageSquare,
  RotateCcw,
  Send,
  X,
} from 'lucide-react';
import { MOTORCYCLES } from '../data/motorcycles';
import type {
  BookingIntent,
  BookingRequestType,
  ChatMessage,
  WebhookStatus,
} from '../types/chat';

interface ConciergeDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  bookingIntent: BookingIntent | null;
  pendingPrompt: { text: string; id: number } | null;
  onPendingPromptConsumed: () => void;
}

const SESSION_STORAGE_KEY = 'motohub_n8n_session_id';

const QUICK_PROMPTS = [
  'What motorcycles are currently available?',
  'Which sportbikes do you have in stock?',
  'How do I book a test ride?',
  'Compare Strada 990 Fighter and Sovereign 900 GT',
];

function generateSessionId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `motohub-${crypto.randomUUID()}`;
  }
  return `motohub-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function getOrCreateSessionId(): string {
  try {
    const existing = sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (existing && /^[a-zA-Z0-9._:-]+$/.test(existing)) {
      return existing;
    }
    const fresh = generateSessionId();
    sessionStorage.setItem(SESSION_STORAGE_KEY, fresh);
    return fresh;
  } catch {
    return generateSessionId();
  }
}

function formatTime(date: Date): string {
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function getTodayIso(): string {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60000;
  return new Date(now.getTime() - offset).toISOString().split('T')[0];
}

export function ConciergeDrawer({
  isOpen,
  onClose,
  bookingIntent,
  pendingPrompt,
  onPendingPromptConsumed,
}: ConciergeDrawerProps) {
  const [activeTab, setActiveTab] = useState<'chat' | 'booking'>('chat');
  const [sessionId, setSessionId] = useState<string>(() => getOrCreateSessionId());
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [webhookStatus, setWebhookStatus] = useState<WebhookStatus>({
    checked: false,
    webhookConfigured: true,
  });

  // Booking Request Form State (submits directly to n8n via POST /api/chat)
  const [requestType, setRequestType] = useState<BookingRequestType>('Test Ride');
  const [selectedModel, setSelectedModel] = useState<string>(MOTORCYCLES[0].name);
  const [fullName, setFullName] = useState('');
  const [contact, setContact] = useState('');
  const [preferredDate, setPreferredDate] = useState(getTodayIso());
  const [preferredTime, setPreferredTime] = useState('10:00');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const lastIntentRef = useRef<number | null>(null);

  // Check server-side webhook configuration status when opened
  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;

    fetch('/api/chat/status')
      .then(async (res) => {
        if (!res.ok) throw new Error('Status check failed');
        return (await res.json()) as {
          webhookConfigured: boolean;
          message?: string;
        };
      })
      .then((data) => {
        if (!cancelled) {
          setWebhookStatus({
            checked: true,
            webhookConfigured: Boolean(data.webhookConfigured),
            message: data.message,
          });
        }
      })
      .catch(() => {
        if (!cancelled) {
          setWebhookStatus({
            checked: true,
            webhookConfigured: false,
            message: 'Unable to verify server webhook configuration right now.',
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [isOpen]);

  // Apply booking intent when user clicks Book Now / Test Ride
  useEffect(() => {
    if (!bookingIntent || bookingIntent.openedAt === lastIntentRef.current) return;
    lastIntentRef.current = bookingIntent.openedAt;
    setRequestType(bookingIntent.type);
    setSelectedModel(bookingIntent.motorcycleName);
    setNotes(bookingIntent.finish ? `Preferred finish: ${bookingIntent.finish}` : '');
    setFormError(null);
    setActiveTab('booking');
  }, [bookingIntent]);

  // Handle pre-filled prompt (e.g., from Financing Estimator)
  useEffect(() => {
    if (!pendingPrompt || !isOpen) return;
    setActiveTab('chat');
    setInput(pendingPrompt.text);
    onPendingPromptConsumed();
  }, [pendingPrompt, isOpen, onPendingPromptConsumed]);

  // Scroll chat to bottom when messages change
  useEffect(() => {
    if (isOpen && activeTab === 'chat') {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isSending, isOpen, activeTab]);

  // Escape key closes drawer
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  const sendMessage = async (rawMessage: string) => {
    const trimmed = rawMessage.trim();
    if (!trimmed || isSending) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      role: 'user',
      content: trimmed,
      timestamp: formatTime(new Date()),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsSending(true);
    setActiveTab('chat');

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId,
          message: trimmed,
        }),
      });

      let payload: { reply?: string; error?: string; code?: string } = {};
      try {
        payload = (await response.json()) as {
          reply?: string;
          error?: string;
          code?: string;
        };
      } catch {
        payload = {};
      }

      if (!response.ok || typeof payload.reply !== 'string' || !payload.reply.trim()) {
        if (payload.code === 'WEBHOOK_NOT_CONFIGURED') {
          setWebhookStatus({
            checked: true,
            webhookConfigured: false,
            message: payload.error,
          });
        }

        const errorMsg: ChatMessage = {
          id: `e-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          role: 'error',
          content:
            payload.error?.trim() ||
            `Request could not be completed (HTTP ${response.status}). No booking was created or confirmed.`,
          timestamp: formatTime(new Date()),
          retryMessage: trimmed,
        };
        setMessages((prev) => [...prev, errorMsg]);
        return;
      }

      // Display the actual response returned by n8n verbatim
      const assistantMsg: ChatMessage = {
        id: `a-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        role: 'assistant',
        content: payload.reply,
        timestamp: formatTime(new Date()),
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch {
      const errorMsg: ChatMessage = {
        id: `e-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        role: 'error',
        content:
          'Unable to reach the MotoHub server right now. No booking request was confirmed.',
        timestamp: formatTime(new Date()),
        retryMessage: trimmed,
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsSending(false);
    }
  };

  const handleChatSubmit = (event: FormEvent) => {
    event.preventDefault();
    void sendMessage(input);
  };

  const handleBookingSubmit = (event: FormEvent) => {
    event.preventDefault();
    setFormError(null);

    const trimmedName = fullName.trim();
    const trimmedContact = contact.trim();

    if (trimmedName.length < 2) {
      setFormError('Please enter your full name.');
      return;
    }

    const emailLike = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedContact);
    const phoneDigits = trimmedContact.replace(/\D/g, '');
    if (!emailLike && phoneDigits.length < 7) {
      setFormError('Please enter a valid email address or phone number.');
      return;
    }

    if (!preferredDate) {
      setFormError('Please choose a preferred date.');
      return;
    }

    const lines = [
      `New ${requestType} request from MotoHub website:`,
      `Model: ${selectedModel}`,
      `Name: ${trimmedName}`,
      `Contact: ${trimmedContact}`,
      `Preferred Date: ${preferredDate}`,
      `Preferred Time: ${preferredTime}`,
    ];

    if (notes.trim()) {
      lines.push(`Notes: ${notes.trim()}`);
    }

    lines.push('Please check live inventory and confirm this request.');

    setNotes('');
    void sendMessage(lines.join('\n'));
  };

  const handleNewSession = () => {
    const fresh = generateSessionId();
    setSessionId(fresh);
    try {
      sessionStorage.setItem(SESSION_STORAGE_KEY, fresh);
    } catch {
      // ignore storage errors
    }
    setMessages([]);
    setInput('');
  };

  if (!isOpen) return null;

  const shortSession = sessionId.slice(0, 16);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/65 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="MotoHub Booking Concierge"
      onClick={onClose}
    >
      <aside
        className="flex h-full w-full max-w-[460px] flex-col border-l border-white/[0.1] bg-[#0F1114] text-[#F4F4F5] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="flex items-center justify-between gap-4 border-b border-white/[0.08] px-5 py-4">
          <div className="min-w-0">
            <h2 className="font-display text-2xl font-bold leading-none text-[#F4F4F5]">
              MotoHub Concierge
            </h2>
            <p className="mt-1 text-xs text-zinc-400">
              Live inventory &amp; bookings via n8n
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleNewSession}
              disabled={isSending}
              title="Start new conversation session"
              className="inline-flex h-9 items-center gap-1.5 rounded-md border border-white/10 px-2.5 text-xs font-medium text-zinc-300 transition-colors hover:bg-white/5 hover:text-white disabled:opacity-50"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close concierge drawer"
              className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-white/10 text-zinc-300 transition-colors hover:bg-white/5 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Mode Switch Tabs */}
        <div
          role="tablist"
          aria-label="Concierge mode"
          className="grid grid-cols-2 border-b border-white/[0.08] bg-[#141619] p-1.5"
        >
          <button
            role="tab"
            type="button"
            aria-selected={activeTab === 'chat'}
            onClick={() => setActiveTab('chat')}
            className={`min-h-[38px] rounded-md text-xs font-semibold transition-colors ${
              activeTab === 'chat'
                ? 'bg-[#0B0C0E] text-white'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            Assistant Chat
          </button>
          <button
            role="tab"
            type="button"
            aria-selected={activeTab === 'booking'}
            onClick={() => setActiveTab('booking')}
            className={`min-h-[38px] rounded-md text-xs font-semibold transition-colors ${
              activeTab === 'booking'
                ? 'bg-[#0B0C0E] text-white'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            Booking Request
          </button>
        </div>

        {/* Honest Webhook Setup Banner (only shown when server reports N8N_WEBHOOK_URL missing/invalid) */}
        {webhookStatus.checked && !webhookStatus.webhookConfigured ? (
          <div className="border-b border-amber-500/25 bg-amber-500/10 px-5 py-3 text-xs leading-relaxed text-amber-200">
            <div className="flex items-start gap-2.5">
              <AlertCircle
                className="mt-0.5 h-4 w-4 shrink-0 text-amber-300"
                aria-hidden="true"
              />
              <div>
                <p className="font-semibold text-amber-100">
                  n8n Webhook Not Configured Yet
                </p>
                <p className="mt-0.5 text-amber-200/90">
                  Set <span className="font-mono text-[11px]">N8N_WEBHOOK_URL</span> in your
                  server environment variables to connect live inventory checks and Google Sheets
                  bookings. Messages will not generate fake confirmations.
                </p>
              </div>
            </div>
          </div>
        ) : null}

        {/* Active Tab Body */}
        {activeTab === 'chat' ? (
          <>
            <div className="flex-1 overflow-y-auto px-5 py-5">
              {messages.length === 0 ? (
                <div className="flex h-full flex-col justify-between">
                  <div>
                    <div className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-white/[0.1] bg-[#141619] text-zinc-300">
                      <MessageSquare className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <h3 className="mt-4 font-display text-2xl font-bold text-[#F4F4F5]">
                      Ask About Inventory or Bookings
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                      Every message is sent directly to your configured n8n webhook with your
                      session ID. Only real responses returned by n8n are displayed here.
                    </p>

                    <div className="mt-6">
                      <p className="text-xs font-medium text-zinc-500">Suggested Inquiries</p>
                      <div className="mt-2.5 flex flex-col gap-2">
                        {QUICK_PROMPTS.map((prompt) => (
                          <button
                            key={prompt}
                            type="button"
                            onClick={() => void sendMessage(prompt)}
                            className="min-h-[40px] rounded-md border border-white/[0.08] bg-[#141619] px-3.5 py-2.5 text-left text-xs font-medium text-zinc-200 transition-colors hover:border-white/20 hover:bg-[#1B1E23]"
                          >
                            {prompt}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  {messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${
                        msg.role === 'user' ? 'items-end' : 'items-start'
                      }`}
                    >
                      <div
                        className={`max-w-[88%] rounded-lg px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap break-words ${
                          msg.role === 'user'
                            ? 'bg-[#DC2626] text-white'
                            : msg.role === 'error'
                              ? 'border border-red-500/35 bg-red-950/40 text-red-100'
                              : 'border border-white/[0.08] bg-[#141619] text-zinc-100'
                        }`}
                      >
                        {msg.role === 'error' ? (
                          <div className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-red-300">
                            <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            <span>Unable to Complete Request</span>
                          </div>
                        ) : null}

                        <span>{msg.content}</span>

                        {msg.role === 'error' && msg.retryMessage ? (
                          <button
                            type="button"
                            onClick={() => void sendMessage(msg.retryMessage!)}
                            disabled={isSending}
                            className="mt-3 block rounded-md border border-red-400/40 px-3 py-1.5 text-xs font-medium text-red-100 transition-colors hover:bg-red-500/15 disabled:opacity-50"
                          >
                            Retry Message
                          </button>
                        ) : null}
                      </div>

                      <span className="mt-1 px-1 text-[11px] font-mono text-zinc-500 tabular-nums">
                        {msg.role === 'user'
                          ? 'You'
                          : msg.role === 'error'
                            ? 'System'
                            : 'n8n Assistant'}{' '}
                        · {msg.timestamp}
                      </span>
                    </div>
                  ))}

                  {isSending ? (
                    <div className="flex items-start">
                      <div className="inline-flex items-center gap-2.5 rounded-lg border border-white/[0.08] bg-[#141619] px-4 py-3 text-xs text-zinc-300">
                        <Loader2 className="h-4 w-4 animate-spin text-[#DC2626]" aria-hidden="true" />
                        <span>Waiting for response from n8n...</span>
                      </div>
                    </div>
                  ) : null}

                  <div ref={messagesEndRef} />
                </div>
              )}
            </div>

            {/* Message Input Form */}
            <form
              onSubmit={handleChatSubmit}
              className="border-t border-white/[0.08] bg-[#0B0C0E] p-4"
            >
              <div className="flex items-end gap-2">
                <label htmlFor="concierge-message-input" className="sr-only">
                  Message MotoHub concierge
                </label>
                <textarea
                  id="concierge-message-input"
                  rows={1}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      void sendMessage(input);
                    }
                  }}
                  placeholder="Ask about stock, prices, or booking times..."
                  maxLength={2000}
                  disabled={isSending}
                  className="max-h-28 min-h-[44px] flex-1 resize-none rounded-md border border-white/[0.12] bg-[#141619] px-3.5 py-2.5 text-sm text-[#F4F4F5] placeholder:text-zinc-500 focus:border-[#DC2626] focus:outline-none disabled:opacity-60"
                />
                <button
                  type="submit"
                  disabled={isSending || !input.trim()}
                  aria-label="Send message"
                  className="inline-flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-md bg-[#DC2626] text-white transition-colors hover:bg-[#EF4444] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {isSending ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Send className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
              <div className="mt-2.5 flex items-center justify-between text-[11px] text-zinc-500">
                <span className="font-mono truncate">Session: {shortSession}</span>
                <span>Enter to send</span>
              </div>
            </form>
          </>
        ) : (
          <form
            onSubmit={handleBookingSubmit}
            className="flex flex-1 flex-col overflow-y-auto px-5 py-5"
          >
            <p className="text-xs leading-relaxed text-zinc-400">
              Fill out your details below. Submitting sends your request directly to your n8n
              workflow to check inventory and handle Google Sheets booking — no fake confirmation
              is generated here.
            </p>

            {/* Request Type Toggle */}
            <div className="mt-5">
              <span className="block text-xs font-medium text-zinc-300">Request Type</span>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {(['Test Ride', 'Motorcycle Booking'] as const).map((type) => {
                  const active = requestType === type;
                  return (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setRequestType(type)}
                      className={`min-h-[40px] rounded-md border text-xs font-semibold transition-colors ${
                        active
                          ? 'border-[#DC2626] bg-[#DC2626]/15 text-white'
                          : 'border-white/[0.1] bg-[#141619] text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      {type}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-4 space-y-4">
              <div>
                <label
                  htmlFor="booking-model"
                  className="block text-xs font-medium text-zinc-300"
                >
                  Motorcycle Model
                </label>
                <select
                  id="booking-model"
                  value={selectedModel}
                  onChange={(e) => setSelectedModel(e.target.value)}
                  className="mt-1.5 min-h-[42px] w-full rounded-md border border-white/[0.12] bg-[#141619] px-3 text-sm text-[#F4F4F5] focus:border-[#DC2626] focus:outline-none"
                >
                  {MOTORCYCLES.map((bike) => (
                    <option key={bike.id} value={bike.name}>
                      {bike.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="booking-name"
                  className="block text-xs font-medium text-zinc-300"
                >
                  Full Name
                </label>
                <input
                  id="booking-name"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Alex Mercer"
                  className="mt-1.5 min-h-[42px] w-full rounded-md border border-white/[0.12] bg-[#141619] px-3 text-sm text-[#F4F4F5] placeholder:text-zinc-500 focus:border-[#DC2626] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="booking-contact"
                  className="block text-xs font-medium text-zinc-300"
                >
                  Email or Phone Number
                </label>
                <input
                  id="booking-contact"
                  type="text"
                  required
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  placeholder="alex@example.com or +1 555 234 5678"
                  className="mt-1.5 min-h-[42px] w-full rounded-md border border-white/[0.12] bg-[#141619] px-3 text-sm text-[#F4F4F5] placeholder:text-zinc-500 focus:border-[#DC2626] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="booking-date"
                    className="block text-xs font-medium text-zinc-300"
                  >
                    Preferred Date
                  </label>
                  <input
                    id="booking-date"
                    type="date"
                    required
                    min={getTodayIso()}
                    value={preferredDate}
                    onChange={(e) => setPreferredDate(e.target.value)}
                    className="mt-1.5 min-h-[42px] w-full rounded-md border border-white/[0.12] bg-[#141619] px-3 text-sm text-[#F4F4F5] focus:border-[#DC2626] focus:outline-none [color-scheme:dark]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="booking-time"
                    className="block text-xs font-medium text-zinc-300"
                  >
                    Preferred Time
                  </label>
                  <input
                    id="booking-time"
                    type="time"
                    value={preferredTime}
                    onChange={(e) => setPreferredTime(e.target.value)}
                    className="mt-1.5 min-h-[42px] w-full rounded-md border border-white/[0.12] bg-[#141619] px-3 text-sm text-[#F4F4F5] focus:border-[#DC2626] focus:outline-none [color-scheme:dark]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="booking-notes"
                  className="block text-xs font-medium text-zinc-300"
                >
                  Notes (Optional)
                </label>
                <textarea
                  id="booking-notes"
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Preferred finish, trade-in details, or riding experience"
                  className="mt-1.5 w-full resize-none rounded-md border border-white/[0.12] bg-[#141619] px-3 py-2 text-sm text-[#F4F4F5] placeholder:text-zinc-500 focus:border-[#DC2626] focus:outline-none"
                />
              </div>
            </div>

            {formError ? (
              <p className="mt-4 rounded-md border border-red-500/35 bg-red-950/40 px-3 py-2 text-xs text-red-200">
                {formError}
              </p>
            ) : null}

            <div className="mt-auto pt-6">
              <button
                type="submit"
                disabled={isSending}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-md bg-[#DC2626] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#EF4444] disabled:opacity-50"
              >
                {isSending ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    <span>Sending to n8n...</span>
                  </>
                ) : (
                  <span>Send Request via Assistant</span>
                )}
              </button>
              <p className="mt-2.5 text-center text-[11px] text-zinc-500">
                Response will appear in Assistant Chat directly from n8n.
              </p>
            </div>
          </form>
        )}
      </aside>
    </div>
  );
}
