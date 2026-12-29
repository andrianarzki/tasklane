import clsx from 'clsx';
import type { ReactNode } from 'react';
import { initials } from '@/lib/format';
import { type Priority, priorityLabels, type Status, statusLabels } from '@/lib/types';
import { Button } from './button';

export const statusColors: Record<Status, string> = {
  todo: 'bg-todo-soft text-todo',
  in_progress: 'bg-in-progress-soft text-in-progress',
  in_review: 'bg-in-review-soft text-in-review',
  done: 'bg-done-soft text-done',
};

export function StatusChip({ status }: { status: Status }) {
  return (
    <span
      className={clsx(
        'inline-flex items-center rounded-full px-3 py-1 text-label-sm whitespace-nowrap',
        statusColors[status],
      )}
    >
      {statusLabels[status]}
    </span>
  );
}

const bars: Record<Priority, number> = { low: 1, medium: 2, high: 3, urgent: 3 };

export function PriorityLabel({ priority }: { priority: Priority }) {
  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1.5 align-middle text-label-sm whitespace-nowrap',
        priority === 'urgent' ? 'text-error' : 'text-muted',
      )}
    >
      <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor" aria-hidden>
        {[5, 9, 13].map((height, index) => (
          <rect
            key={height}
            x={index * 5}
            y={14 - height}
            width="3"
            height={height}
            rx="0.5"
            opacity={index < bars[priority] ? 1 : 0.25}
          />
        ))}
      </svg>
      {priorityLabels[priority]}
    </span>
  );
}

export function Avatar({ name, size = 'md' }: { name: string; size?: 'sm' | 'md' }) {
  return (
    <span
      aria-hidden
      className={clsx(
        'inline-flex shrink-0 items-center justify-center rounded-full bg-primary-soft text-label-sm text-primary',
        size === 'sm' ? 'size-7' : 'size-8',
      )}
    >
      {initials(name)}
    </span>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return (
    <span className={clsx('block animate-pulse rounded-sm bg-todo-soft', className)} />
  );
}

export function StateMessage(props: {
  title: string;
  text: string;
  action?: { label: string; onClick: () => void };
  children?: ReactNode;
  alert?: boolean;
}) {
  return (
    <div
      role={props.alert ? 'alert' : 'status'}
      className="flex flex-col items-center gap-1 px-4 py-24 text-center"
    >
      <h2 className="text-headline-md">{props.title}</h2>
      <p className="text-muted">{props.text}</p>
      {props.action && (
        <Button variant="secondary" className="mt-3" onClick={props.action.onClick}>
          {props.action.label}
        </Button>
      )}
      {props.children}
    </div>
  );
}
