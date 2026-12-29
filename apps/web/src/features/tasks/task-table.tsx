'use client';

import clsx from 'clsx';
import { ArrowDown, ArrowUp, Ellipsis, MessageSquare } from 'lucide-react';
import Link from 'next/link';
import { DropdownMenu } from 'radix-ui';
import { Avatar, PriorityLabel, Skeleton, StatusChip } from '@/components/ui/display';
import { MenuContent, MenuItem } from '@/components/ui/menu';
import { formatDueDate, isOverdue } from '@/lib/format';
import type { TaskSummary } from '@/lib/types';
import { PAGE_SIZE, type SortField, SORTS, type TaskFilters } from './filters';

const columns: SortField[] = [
  'title',
  'status',
  'priority',
  'assignee',
  'dueDate',
  'comments',
];

export function DueDate({ task }: { task: Pick<TaskSummary, 'dueDate' | 'status'> }) {
  if (!task.dueDate) return <span className="text-muted">No date</span>;
  const overdue = isOverdue(task);
  return (
    <span className={clsx('tabular-nums', overdue && 'text-error')}>
      {formatDueDate(task.dueDate)}
      {overdue && ' · Overdue'}
    </span>
  );
}

interface TaskTableProps {
  tasks: TaskSummary[];
  filters: TaskFilters;
  onSort: (change: Pick<TaskFilters, 'sortBy' | 'sortOrder'>) => void;
  onEdit: (task: TaskSummary) => void;
  onDelete: (task: TaskSummary) => void;
}

export function TaskTable({ tasks, filters, onSort, onEdit, onDelete }: TaskTableProps) {
  return (
    <>
      <table className="hidden w-full text-left md:table">
        <TableHead filters={filters} onSort={onSort} />
        <tbody className="divide-y divide-border">
          {tasks.map((task) => (
            <tr key={task.id} className="h-14 hover:bg-background">
              <td className="px-4 py-2 text-label-md">
                <Link
                  href={`/tasks/${task.id}`}
                  className="break-words hover:text-primary"
                >
                  {task.title}
                </Link>
              </td>
              <td className="px-4">
                <StatusChip status={task.status} />
              </td>
              <td className="px-4">
                <PriorityLabel priority={task.priority} />
              </td>
              <td className="px-4">
                {task.assignee?.name ?? <span className="text-muted">Unassigned</span>}
              </td>
              <td className="px-4 whitespace-nowrap text-muted">
                <DueDate task={task} />
              </td>
              <td className="px-4 text-muted tabular-nums">
                <span className="inline-flex items-center gap-1.5 align-middle">
                  <MessageSquare size={18} strokeWidth={1.5} aria-hidden />
                  {task.commentCount}
                </span>
              </td>
              <td className="pr-2 text-right">
                <RowMenu task={task} onEdit={onEdit} onDelete={onDelete} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <ul className="divide-y divide-border md:hidden">
        {tasks.map((task) => (
          <li key={task.id}>
            <Link href={`/tasks/${task.id}`} className="flex flex-col gap-2 p-4">
              <span className="line-clamp-2 text-label-md break-words">{task.title}</span>
              <span className="flex flex-wrap items-center gap-x-4 gap-y-2">
                <StatusChip status={task.status} />
                <PriorityLabel priority={task.priority} />
                <span className="ml-auto flex items-center gap-2 text-label-sm text-muted">
                  <DueDate task={task} />
                  {task.assignee && (
                    <>
                      <span className="sr-only">Assigned to {task.assignee.name}</span>
                      <Avatar name={task.assignee.name} size="sm" />
                    </>
                  )}
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}

function TableHead({
  filters,
  onSort,
}: Pick<TaskTableProps, 'filters'> & Partial<TaskTableProps>) {
  return (
    <thead className="border-b border-border bg-background">
      <tr>
        {columns.map((column) => {
          const active = filters.sortBy === column;
          const descending = active && filters.sortOrder === 'desc';
          const Icon = descending ? ArrowDown : ArrowUp;
          return (
            <th
              key={column}
              scope="col"
              aria-sort={active ? (descending ? 'descending' : 'ascending') : undefined}
              className="px-4 py-3 whitespace-nowrap"
            >
              <button
                type="button"
                onClick={() =>
                  onSort?.({
                    sortBy: column,
                    sortOrder: active && !descending ? 'desc' : 'asc',
                  })
                }
                className={clsx(
                  'inline-flex items-center gap-1 rounded-sm text-label-md hover:text-on-surface',
                  active ? 'text-on-surface' : 'text-muted',
                )}
              >
                {SORTS[column]}
                {active && <Icon size={16} aria-hidden />}
              </button>
            </th>
          );
        })}
        <th scope="col" className="w-14">
          <span className="sr-only">Actions</span>
        </th>
      </tr>
    </thead>
  );
}

function RowMenu({
  task,
  onEdit,
  onDelete,
}: { task: TaskSummary } & Pick<TaskTableProps, 'onEdit' | 'onDelete'>) {
  const { canEdit, canDelete } = task.permissions;
  if (!canEdit && !canDelete) return null;
  return (
    <DropdownMenu.Root modal={false}>
      <DropdownMenu.Trigger
        aria-label={`Actions for ${task.title}`}
        className="inline-flex size-10 items-center justify-center rounded-md text-muted hover:bg-primary-soft"
      >
        <Ellipsis size={20} aria-hidden />
      </DropdownMenu.Trigger>
      <MenuContent align="end">
        {canEdit && <MenuItem onSelect={() => onEdit(task)}>Edit</MenuItem>}
        {canDelete && (
          <MenuItem danger onSelect={() => onDelete(task)}>
            Delete
          </MenuItem>
        )}
      </MenuContent>
    </DropdownMenu.Root>
  );
}

export function TaskTableSkeleton({ filters }: { filters: TaskFilters }) {
  const rows = Array.from({ length: PAGE_SIZE }, (_, index) => index);
  return (
    <div role="status">
      <span className="sr-only">Loading tasks</span>
      <table className="hidden w-full text-left md:table" aria-hidden>
        <TableHead filters={filters} />
        <tbody className="divide-y divide-border">
          {rows.map((row) => (
            <tr key={row} className="h-14">
              {['w-64', 'w-20 h-6 rounded-full', 'w-16', 'w-28', 'w-24', 'w-8'].map(
                (width) => (
                  <td key={width} className="px-4">
                    <Skeleton className={clsx('h-4', width)} />
                  </td>
                ),
              )}
              <td />
            </tr>
          ))}
        </tbody>
      </table>
      <div className="divide-y divide-border md:hidden">
        {rows.map((row) => (
          <div key={row} className="flex flex-col gap-3 p-4">
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-6 w-1/2" />
          </div>
        ))}
      </div>
    </div>
  );
}
