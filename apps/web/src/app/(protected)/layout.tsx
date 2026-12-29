'use client';

import type { ReactNode } from 'react';
import { TopBar } from '@/components/top-bar';
import { Skeleton, StateMessage } from '@/components/ui/display';
import { useSession } from '@/features/auth/session';
import { ApiError } from '@/lib/api';

export default function ProtectedLayout({ children }: { children: ReactNode }) {
  const session = useSession();

  if (session.data) {
    return (
      <>
        <TopBar user={session.data} />
        <div className="mx-auto max-w-[1344px] md:px-6 md:py-8 lg:px-8">{children}</div>
      </>
    );
  }
  // A 401 is already on its way to the login page.
  if (
    session.error &&
    !(session.error instanceof ApiError && session.error.status === 401)
  ) {
    return (
      <StateMessage
        alert
        title="Tasklane couldn't be loaded"
        text={session.error.message}
        action={{ label: 'Try again', onClick: () => void session.refetch() }}
      />
    );
  }
  return (
    <div
      className="flex h-14 items-center border-b border-border bg-surface px-4 md:h-16"
      aria-busy
    >
      <Skeleton className="h-6 w-28" />
    </div>
  );
}
