import type { EventName, EventProperties } from './types';

const ENDPOINT = '/api/v1/events';
const BATCH_SIZE = 20;
const MAX_QUEUE = 200;
const FLUSH_DELAY_MS = 1_000;
const MAX_RETRY_DELAY_MS = 30_000;
const SESSION_KEY = 'tasklane.session';

export interface OutgoingEvent {
  eventId: string;
  name: EventName;
  page: string;
  sessionId: string;
  occurredAt: string;
  properties: EventProperties;
}

/** crypto.randomUUID only exists on HTTPS and localhost. */
function uuid(): string {
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
  return hex.replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, '$1-$2-$3-$4-$5');
}

let memorySession: string | undefined;
function sessionId(): string {
  try {
    const existing = sessionStorage.getItem(SESSION_KEY);
    if (existing) return existing;
    const created = uuid();
    sessionStorage.setItem(SESSION_KEY, created);
    return created;
  } catch {
    return (memorySession ??= uuid());
  }
}

export function createEvent(
  name: EventName,
  properties: EventProperties = {},
): OutgoingEvent {
  return {
    eventId: uuid(),
    name,
    page: window.location.pathname,
    sessionId: sessionId(),
    occurredAt: new Date().toISOString(),
    properties,
  };
}

/**
 * Collects events and sends them in small batches. A failure here never
 * reaches the user. Each event has an id made in the browser, so sending one
 * twice is safe: the API stores it once.
 */
export class Tracker {
  private queue: OutgoingEvent[] = [];
  private timer: ReturnType<typeof setTimeout> | undefined;
  private sending: Promise<void> | null = null;
  private failures = 0;

  track(name: EventName, properties?: EventProperties) {
    this.queue.push(createEvent(name, properties));
    if (this.queue.length > MAX_QUEUE) this.queue.shift();
    this.schedule();
  }

  /** Sends everything that is waiting. Resolves even when sending fails. */
  async flush(): Promise<void> {
    if (this.sending) await this.sending;
    if (this.queue.length === 0) return;
    this.sending = this.sendQueue().finally(() => {
      this.sending = null;
    });
    await this.sending;
  }

  /** For when the page closes and normal requests would be cancelled. */
  flushWithBeacon() {
    while (this.queue.length > 0) {
      const events = this.queue.slice(0, BATCH_SIZE);
      const body = new Blob([JSON.stringify({ events })], { type: 'application/json' });
      if (!navigator.sendBeacon(ENDPOINT, body)) return;
      this.queue.splice(0, events.length);
    }
  }

  private schedule() {
    if (this.timer) return;
    const delay = Math.min(FLUSH_DELAY_MS * 2 ** this.failures, MAX_RETRY_DELAY_MS);
    this.timer = setTimeout(() => {
      this.timer = undefined;
      void this.flush();
    }, delay);
  }

  private async sendQueue() {
    while (this.queue.length > 0) {
      const events = this.queue.splice(0, BATCH_SIZE);
      let status = 0;
      try {
        const response = await fetch(ENDPOINT, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ events }),
          keepalive: true,
        });
        status = response.status;
      } catch {
        // Offline: handled like a server error below.
      }
      if (status === 0 || status === 429 || status >= 500) {
        this.queue.unshift(...events);
        this.failures += 1;
        this.schedule();
        return;
      }
      // Other errors mean the batch itself is invalid, so repeating it won't help.
      this.failures = 0;
    }
  }
}

export const tracker = new Tracker();
