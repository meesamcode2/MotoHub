export type ChatMessageRole = 'user' | 'assistant' | 'error';

export interface ChatMessage {
  id: string;
  role: ChatMessageRole;
  content: string;
  timestamp: string;
  retryMessage?: string;
}

export interface WebhookStatus {
  checked: boolean;
  webhookConfigured: boolean;
  message?: string;
}

export type BookingRequestType = 'Test Ride' | 'Motorcycle Booking';

export interface BookingIntent {
  type: BookingRequestType;
  motorcycleId: string;
  motorcycleName: string;
  finish?: string;
  openedAt: number;
}
