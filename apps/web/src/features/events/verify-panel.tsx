'use client';

import { useQueryClient } from '@tanstack/react-query';
import clsx from 'clsx';
import { Circle, CircleAlert, CircleCheck, LoaderCircle } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { api } from '@/lib/api';
import { formatClock } from '@/lib/format';
import { createEvent } from '@/lib/tracker';
import type { StoredEvent } from '@/lib/types';
import { eventsKey } from './queries';

type Step = { state: 'waiting' | 'running' | 'failed' } | { state: 'done'; time: string };
const LABELS = ['Sent from browser', 'Received by API', 'Stored in database'];
const waiting: Step = { state: 'waiting' };
const running: Step = { state: 'running' };
const done = (time: string): Step => ({ state: 'done', time });

/**
 * Sends a real event through the same endpoint as every other event, then
 * reads that exact event back from MongoDB. A step is only marked as done
 * after it has really happened.
 */
export function VerifyPanel() {
  const queryClient = useQueryClient();
  const [steps, setSteps] = useState<Step[]>([waiting, waiting, waiting]);
  const [error, setError] = useState('');
  const busy = steps.some((step) => step.state === 'running');

  async function run() {
    const event = createEvent('test_event', { source: 'verify_panel' });
    const sent = done(event.occurredAt);
    let received: Step | undefined;
    setError('');
    setSteps([sent, running, waiting]);
    try {
      const { receivedAt } = await api.post<{ receivedAt: string }>('/events', {
        events: [event],
      });
      received = done(receivedAt);
      setSteps([sent, received, running]);
      const stored = await api.get<StoredEvent>(`/events/${event.eventId}`);
      if (stored.name !== event.name || stored.occurredAt !== event.occurredAt) {
        throw new Error('The stored event is different from the one that was sent.');
      }
      setSteps([sent, received, done(new Date().toISOString())]);
      // A list that is still loading may have been read before this event was stored.
      await queryClient.cancelQueries({ queryKey: eventsKey });
      void queryClient.invalidateQueries({ queryKey: eventsKey });
    } catch (reason) {
      setSteps(
        received
          ? [sent, received, { state: 'failed' }]
          : [sent, { state: 'failed' }, waiting],
      );
      setError(
        reason instanceof Error ? reason.message : 'Something went wrong. Try again.',
      );
    }
  }

  return (
    <section
      aria-labelledby="verify-title"
      className="flex flex-col gap-4 rounded-lg border border-border bg-surface p-4 md:p-6 lg:flex-row lg:items-center lg:justify-between"
    >
      <div>
        <h2 id="verify-title" className="text-headline-md">
          Verify tracking
        </h2>
        <p className="mt-1 mb-4 text-muted">
          Send a test event and check that it was stored.
        </p>
        <Button loading={busy} onClick={run}>
          Send test event
        </Button>
      </div>
      <div role="status">
        <ol className="flex flex-col gap-4 md:flex-row md:gap-8">
          {steps.map((step, index) => (
            <li key={LABELS[index]} className="flex items-center gap-2">
              <StepIcon state={step.state} />
              <span className="text-label-sm">
                {LABELS[index]}
                <span
                  className={clsx(
                    'block tabular-nums',
                    step.state === 'failed' ? 'text-error' : 'text-muted',
                  )}
                >
                  {step.state === 'done'
                    ? formatClock(step.time)
                    : stateLabels[step.state]}
                </span>
              </span>
            </li>
          ))}
        </ol>
        {error && <p className="mt-3 text-error">{error}</p>}
      </div>
    </section>
  );
}

const stateLabels = { waiting: 'Not checked', running: 'Checking…', failed: 'Failed' };

function StepIcon({ state }: { state: Step['state'] }) {
  const props = { size: 20, strokeWidth: 1.5, 'aria-hidden': true } as const;
  if (state === 'done') return <CircleCheck {...props} className="text-done" />;
  if (state === 'failed') return <CircleAlert {...props} className="text-error" />;
  if (state === 'running')
    return <LoaderCircle {...props} className="animate-spin text-primary" />;
  return <Circle {...props} className="text-outline" />;
}
