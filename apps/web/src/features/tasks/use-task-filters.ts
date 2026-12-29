import { usePathname, useSearchParams } from 'next/navigation';
import { useCallback, useMemo } from 'react';
import { tracker } from '@/lib/tracker';
import { defaultFilters, parseFilters, type TaskFilters, toParams } from './filters';

/** The address is the only place filters live, so every view can be shared. */
export function useTaskFilters() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const query = searchParams.toString();
  const filters = useMemo(() => parseFilters(new URLSearchParams(query)), [query]);

  const update = useCallback(
    (change: Partial<TaskFilters>) => {
      const next = { ...filters, page: 1, ...change };
      const params = toParams(next).toString();
      // Next.js keeps useSearchParams in sync with this, without a server round trip.
      window.history.replaceState(null, '', params ? `${pathname}?${params}` : pathname);

      if (change.search) {
        // The text itself may be private, so only its length is recorded.
        tracker.track('task_searched', { query_length: change.search.length });
      }
      if ('status' in change || 'priority' in change || 'assigneeId' in change) {
        tracker.track('task_filter_applied', {
          status: next.status.join(',') || null,
          priority: next.priority.join(',') || null,
          assignee: next.assigneeId ? 'selected' : null,
        });
      }
    },
    [filters, pathname],
  );

  const clear = useCallback(() => {
    const { search, status, priority, assigneeId } = defaultFilters;
    update({ search, status, priority, assigneeId });
  }, [update]);

  return { filters, update, clear };
}
