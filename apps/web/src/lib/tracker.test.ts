import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { type OutgoingEvent, Tracker } from './tracker';

const fetchMock = vi.fn<(url: string, init: RequestInit) => Promise<Response>>();
const sent = (call: number): OutgoingEvent[] =>
  JSON.parse(fetchMock.mock.calls[call][1].body as string).events;

describe('Tracker', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    fetchMock.mockReset();
    fetchMock.mockImplementation(async () => new Response(null, { status: 201 }));
    vi.stubGlobal('fetch', fetchMock);
    window.history.replaceState(null, '', '/tasks?search=private');
  });
  afterEach(() => void vi.useRealTimers());

  it('sends events together and leaves the query string out', async () => {
    const tracker = new Tracker();
    tracker.track('page_viewed');
    tracker.track('task_created', { task_id: 1 });
    await vi.advanceTimersByTimeAsync(1_000);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(sent(0)).toMatchObject([
      { name: 'page_viewed', page: '/tasks', properties: {} },
      { name: 'task_created', properties: { task_id: 1 } },
    ]);
    expect(sent(0)[0].eventId).not.toBe(sent(0)[1].eventId);
    expect(sent(0)[0].sessionId).toBe(sent(0)[1].sessionId);
  });

  it('repeats a failed batch with the same event ids', async () => {
    fetchMock.mockRejectedValueOnce(new Error('offline'));
    const tracker = new Tracker();
    tracker.track('page_viewed');
    await vi.advanceTimersByTimeAsync(1_000);
    await vi.advanceTimersByTimeAsync(2_000);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(sent(1)[0].eventId).toBe(sent(0)[0].eventId);
  });

  it('drops a batch the API calls invalid', async () => {
    fetchMock.mockImplementation(async () => new Response(null, { status: 400 }));
    const tracker = new Tracker();
    tracker.track('page_viewed');
    await vi.advanceTimersByTimeAsync(60_000);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('splits large queues into batches of 20', async () => {
    const tracker = new Tracker();
    for (let i = 0; i < 25; i++) tracker.track('page_viewed');
    await tracker.flush();
    expect(sent(0)).toHaveLength(20);
    expect(sent(1)).toHaveLength(5);
  });

  it('uses a beacon when the page closes and does not send twice', async () => {
    const sendBeacon = vi.fn(() => true);
    vi.stubGlobal('navigator', { sendBeacon });
    const tracker = new Tracker();
    tracker.track('page_viewed');
    tracker.flushWithBeacon();
    await vi.advanceTimersByTimeAsync(5_000);
    expect(sendBeacon).toHaveBeenCalledTimes(1);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
