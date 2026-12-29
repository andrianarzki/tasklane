import type { Metadata } from 'next';
import { Suspense } from 'react';
import { EventsPage } from '@/features/events/events-page';

export const metadata: Metadata = { title: 'Event tracking' };

export default function Page() {
  return (
    <Suspense>
      <EventsPage />
    </Suspense>
  );
}
