'use client';

import {
  MutationCache,
  QueryCache,
  QueryClient,
  QueryClientProvider,
} from '@tanstack/react-query';
import { usePathname } from 'next/navigation';
import { type ReactNode, useEffect, useRef, useState } from 'react';
import { Toaster } from 'sonner';
import { ApiError } from '@/lib/api';
import { tracker } from '@/lib/tracker';

/** By now the API client has already tried to refresh the session. */
function redirectIfSignedOut(error: unknown) {
  if (!(error instanceof ApiError) || error.status !== 401) return;
  const { pathname, search } = window.location;
  // A full load also clears data that belongs to the ended session.
  // eslint-disable-next-line @next/next/no-location-assign-relative-destination
  window.location.assign(`/login?next=${encodeURIComponent(pathname + search)}`);
}

function createQueryClient() {
  return new QueryClient({
    queryCache: new QueryCache({ onError: redirectIfSignedOut }),
    mutationCache: new MutationCache({ onError: redirectIfSignedOut }),
    defaultOptions: {
      queries: {
        staleTime: 10_000,
        // Only repeat failures that may go away on their own.
        retry: (count, error) =>
          count < 1 &&
          !(error instanceof ApiError && error.status >= 400 && error.status < 500),
      },
    },
  });
}

function PageTracking() {
  const pathname = usePathname();
  const lastPath = useRef<string>(undefined);

  useEffect(() => {
    if (lastPath.current === pathname) return;
    lastPath.current = pathname;
    tracker.track('page_viewed');
  }, [pathname]);

  useEffect(() => {
    const onHide = () => {
      if (document.visibilityState === 'hidden') tracker.flushWithBeacon();
    };
    const onPageHide = () => tracker.flushWithBeacon();
    document.addEventListener('visibilitychange', onHide);
    window.addEventListener('pagehide', onPageHide);
    return () => {
      document.removeEventListener('visibilitychange', onHide);
      window.removeEventListener('pagehide', onPageHide);
    };
  }, []);

  return null;
}

export function Providers({ children }: { children: ReactNode }) {
  const [queryClient] = useState(createQueryClient);
  return (
    <QueryClientProvider client={queryClient}>
      <PageTracking />
      {children}
      <Toaster
        position="bottom-right"
        toastOptions={{ style: { fontFamily: 'inherit', borderRadius: 8 } }}
      />
    </QueryClientProvider>
  );
}
