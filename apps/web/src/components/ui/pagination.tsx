import clsx from 'clsx';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { plural } from '@/lib/format';
import type { Page } from '@/lib/types';

/** First, last, and the pages around the current one. null marks a gap. */
export function pageItems(current: number, total: number): (number | null)[] {
  if (total <= 7) return Array.from({ length: total }, (_, index) => index + 1);
  const start = Math.max(2, Math.min(current - 1, total - 3));
  const end = Math.min(total - 1, Math.max(current + 1, 4));
  const middle = Array.from({ length: end - start + 1 }, (_, index) => start + index);
  return [
    1,
    ...(start > 2 ? [null] : []),
    ...middle,
    ...(end < total - 1 ? [null] : []),
    total,
  ];
}

export function Pagination(props: {
  meta: Page<unknown>['meta'];
  noun: string;
  onPage: (page: number) => void;
}) {
  const { page, limit, total, totalPages } = props.meta;
  const first = Math.min((page - 1) * limit + 1, total);
  const last = Math.min(page * limit, total);
  const button =
    'flex size-11 items-center justify-center rounded-md text-label-sm hover:bg-background disabled:opacity-40 md:size-8';

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border bg-surface px-4 py-3">
      <p className="text-muted tabular-nums">
        {first}–{last} of {plural(total, props.noun)}
      </p>
      {totalPages > 1 && (
        <nav aria-label="Pages" className="flex items-center gap-1 tabular-nums">
          <button
            type="button"
            aria-label="Previous page"
            disabled={page <= 1}
            onClick={() => props.onPage(page - 1)}
            className={button}
          >
            <ChevronLeft size={18} aria-hidden />
          </button>
          {pageItems(page, totalPages).map((item, index) =>
            item === null ? (
              <span key={`gap-${index}`} className="hidden px-1 text-muted md:inline">
                …
              </span>
            ) : (
              <button
                key={item}
                type="button"
                aria-label={`Page ${item}`}
                aria-current={item === page ? 'page' : undefined}
                onClick={() => props.onPage(item)}
                className={clsx(
                  button,
                  item === page
                    ? 'bg-primary-soft text-primary'
                    : 'hidden text-muted md:flex',
                )}
              >
                {item}
              </button>
            ),
          )}
          <button
            type="button"
            aria-label="Next page"
            disabled={page >= totalPages}
            onClick={() => props.onPage(page + 1)}
            className={button}
          >
            <ChevronRight size={18} aria-hidden />
          </button>
        </nav>
      )}
    </div>
  );
}
