'use client';

import clsx from 'clsx';
import { Calendar, ChevronDown, ChevronUp } from 'lucide-react';
import { usePathname, useSearchParams } from 'next/navigation';
import { Popover } from 'radix-ui';
import { Fragment, useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Skeleton, StateMessage } from '@/components/ui/display';
import { TextField } from '@/components/ui/field';
import { filterTrigger, RadioMenu } from '@/components/ui/menu';
import { Pagination } from '@/components/ui/pagination';
import { formatDueDate, formatEventTime } from '@/lib/format';
import { EVENT_NAMES, type StoredEvent } from '@/lib/types';
import { usePeople } from '../tasks/queries';
import {
  type EventFilters,
  EVENTS_PAGE_SIZE,
  noEventFilters,
  parseEventFilters,
  useEvents,
} from './queries';

/** One short line for the table. The full event is in the expanded row. */
export function summarize({ name, properties }: StoredEvent): string {
  if (name === 'task_status_changed') return `${properties.from} → ${properties.to}`;
  return Object.entries(properties)
    .filter(([, value]) => value !== null)
    .map(([key, value]) => `${key}: ${value}`)
    .join(', ');
}

export function EventLog() {
  const pathname = usePathname();
  const filters = parseEventFilters(new URLSearchParams(useSearchParams().toString()));
  const events = useEvents(filters);
  const people = usePeople();
  const [openId, setOpenId] = useState<string | null>(null);
  const meta = events.data?.meta;

  function update(change: Partial<EventFilters>) {
    const next = { ...filters, page: 1, ...change };
    const params = new URLSearchParams(
      Object.entries(next)
        .filter(([key, value]) => value !== noEventFilters[key as keyof EventFilters])
        .map(([key, value]) => [key, String(value)]),
    );
    window.history.replaceState(
      null,
      '',
      params.size > 0 ? `${pathname}?${params}` : pathname,
    );
  }

  const userOptions = [
    { value: '', label: 'Everyone' },
    ...(people.data ?? []).map(({ id, name }) => ({ value: id, label: name })),
  ];
  const userName = userOptions.find(({ value }) => value === filters.userId)?.label;
  const filtered = Boolean(filters.name || filters.userId || filters.from || filters.to);

  let content;
  if (events.isError && !events.isFetching) {
    content = (
      <StateMessage
        alert
        title="Events couldn't be loaded"
        text={events.error.message}
        action={{ label: 'Try again', onClick: () => void events.refetch() }}
      />
    );
  } else if (!events.data || !meta) {
    content = (
      <div role="status" className="divide-y divide-border">
        <span className="sr-only">Loading events</span>
        {Array.from({ length: EVENTS_PAGE_SIZE }, (_, index) => (
          <div key={index} className="flex h-14 items-center px-4">
            <Skeleton className="h-4 w-2/3" />
          </div>
        ))}
      </div>
    );
  } else if (meta.total === 0) {
    content = filtered ? (
      <StateMessage
        title="No events match these filters"
        text="Change or clear the filters."
        action={{ label: 'Clear filters', onClick: () => update(noEventFilters) }}
      />
    ) : (
      <StateMessage title="No events yet" text="Send a test event to see it here." />
    );
  } else {
    content = (
      <div className={clsx(events.isPlaceholderData && 'opacity-60 transition-opacity')}>
        <EventTable events={events.data.data} openId={openId} onToggle={setOpenId} />
        <Pagination meta={meta} noun="event" onPage={(page) => update({ page })} />
      </div>
    );
  }

  return (
    <section aria-labelledby="log-title" className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="log-title" className="text-headline-md">
          Event log
        </h2>
        <div className="flex flex-wrap items-center gap-2">
          <RadioMenu
            trigger={filters.name || 'Event name'}
            triggerClassName={filterTrigger(filters.name !== '')}
            options={[
              { value: '', label: 'All events' },
              ...EVENT_NAMES.map((name) => ({ value: name, label: name })),
            ]}
            value={filters.name}
            onChange={(name) => update({ name })}
          />
          <RadioMenu
            trigger={filters.userId ? (userName ?? 'User') : 'User'}
            triggerClassName={filterTrigger(filters.userId !== '')}
            options={userOptions}
            value={filters.userId}
            onChange={(userId) => update({ userId })}
          />
          <DateRange
            key={`${filters.from}/${filters.to}`}
            from={filters.from}
            to={filters.to}
            onApply={update}
          />
          {filtered && (
            <button
              type="button"
              onClick={() => update(noEventFilters)}
              className="h-10 rounded-md px-2 text-label-sm text-primary hover:underline"
            >
              Clear all
            </button>
          )}
        </div>
      </div>
      <div className="overflow-hidden rounded-lg border border-border bg-surface">
        {content}
      </div>
    </section>
  );
}

function DateRange(props: {
  from: string;
  to: string;
  onApply: (range: { from: string; to: string }) => void;
}) {
  const [open, setOpen] = useState(false);
  const [from, setFrom] = useState(props.from);
  const [to, setTo] = useState(props.to);
  const invalid = from !== '' && to !== '' && from > to;
  const active = props.from !== '' || props.to !== '';
  const label = active
    ? `${props.from ? formatDueDate(props.from) : 'Start'} – ${props.to ? formatDueDate(props.to) : 'Today'}`
    : 'Date range';

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger className={filterTrigger(active)}>
        <Calendar size={18} strokeWidth={1.5} aria-hidden />
        {label}
        <ChevronDown size={18} aria-hidden />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          align="end"
          sideOffset={4}
          collisionPadding={16}
          aria-label="Date range"
          className="z-30 w-72 rounded-md border border-border bg-surface p-4 shadow-menu"
        >
          <form
            className="flex flex-col gap-4"
            onSubmit={(event) => {
              event.preventDefault();
              if (invalid) return;
              props.onApply({ from, to });
              setOpen(false);
            }}
          >
            <TextField
              label="From"
              type="date"
              max="9999-12-31"
              value={from}
              onChange={(event) => setFrom(event.target.value)}
            />
            <TextField
              label="To"
              type="date"
              max="9999-12-31"
              value={to}
              onChange={(event) => setTo(event.target.value)}
              error={invalid ? 'Choose a day on or after "From".' : undefined}
            />
            <Button type="submit">Apply dates</Button>
          </form>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

function EventTable(props: {
  events: StoredEvent[];
  openId: string | null;
  onToggle: (id: string | null) => void;
}) {
  const { events, openId, onToggle } = props;

  // Close the row when its event is no longer on this page.
  const missing = openId !== null && !events.some(({ eventId }) => eventId === openId);
  useEffect(() => {
    if (missing) onToggle(null);
  }, [missing, onToggle]);

  return (
    <table className="block w-full text-left md:table">
      <thead className="hidden border-b border-border bg-background text-label-md text-muted md:table-header-group">
        <tr>
          <th scope="col" className="w-12">
            <span className="sr-only">Show the full event</span>
          </th>
          {['Time', 'Event', 'User', 'Page', 'Details'].map((title) => (
            <th key={title} scope="col" className="px-4 py-3">
              {title}
            </th>
          ))}
        </tr>
      </thead>
      <tbody className="block divide-y divide-border md:table-row-group">
        {events.map((event) => {
          const open = event.eventId === openId;
          const Icon = open ? ChevronUp : ChevronDown;
          return (
            <Fragment key={event.eventId}>
              <tr className="grid grid-cols-[2.75rem_1fr] py-2 pr-4 hover:bg-background md:table-row md:h-14">
                <td className="row-span-5 md:pl-1">
                  <button
                    type="button"
                    aria-expanded={open}
                    aria-label={`Full event ${event.name}, ${formatEventTime(event.receivedAt)}`}
                    onClick={() => onToggle(open ? null : event.eventId)}
                    className="flex size-11 items-center justify-center rounded-md text-primary md:size-10"
                  >
                    <Icon size={18} aria-hidden />
                  </button>
                </td>
                <td className="whitespace-nowrap text-muted tabular-nums md:px-4">
                  {formatEventTime(event.receivedAt)}
                </td>
                <td className="font-mono font-semibold break-all md:px-4">
                  {event.name}
                </td>
                <td className="md:px-4">
                  {event.user?.name ?? <span className="text-muted">Not signed in</span>}
                </td>
                <td className="font-mono break-all text-muted md:px-4">{event.page}</td>
                <td className="break-words text-muted md:px-4">{summarize(event)}</td>
              </tr>
              {open && (
                <tr className="block md:table-row">
                  <td colSpan={6} className="block bg-background p-4 md:table-cell">
                    <pre className="overflow-x-auto rounded-md border border-border bg-surface p-4 font-mono text-[13px] leading-5">
                      {JSON.stringify(event, null, 2)}
                    </pre>
                  </td>
                </tr>
              )}
            </Fragment>
          );
        })}
      </tbody>
    </table>
  );
}
