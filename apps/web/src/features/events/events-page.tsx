'use client';

import Link from 'next/link';
import { StateMessage } from '@/components/ui/display';
import { useSession } from '../auth/session';
import { EventLog } from './event-log';
import { VerifyPanel } from './verify-panel';

export function EventsPage() {
  const session = useSession();

  if (session.data?.role !== 'admin') {
    return (
      <main>
        <StateMessage
          title="You don't have access to this page"
          text="Only admins can review event tracking."
        >
          <Link href="/tasks" className="mt-3 font-semibold text-primary hover:underline">
            Go to tasks
          </Link>
        </StateMessage>
      </main>
    );
  }

  return (
    <main className="flex flex-col gap-6 p-4 md:gap-8 md:p-0">
      <h1 className="text-headline-lg">Event tracking</h1>
      <VerifyPanel />
      <EventLog />
    </main>
  );
}
