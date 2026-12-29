'use client';

import clsx from 'clsx';
import { ArrowLeft, Ellipsis } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { DropdownMenu } from 'radix-ui';
import { type ReactNode, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  Avatar,
  PriorityLabel,
  Skeleton,
  StateMessage,
  StatusChip,
  statusColors,
} from '@/components/ui/display';
import { MenuContent, MenuItem, RadioMenu } from '@/components/ui/menu';
import { ApiError } from '@/lib/api';
import { formatDate } from '@/lib/format';
import { tracker } from '@/lib/tracker';
import { STATUSES, statusLabels, type Task } from '@/lib/types';
import { Comments } from './comments';
import { DeleteTaskDialog } from './delete-task-dialog';
import { useTask, useUpdateTask } from './queries';
import { EditTaskDialog } from './task-form';
import { DueDate } from './task-table';

export function TaskDetail({ id }: { id: string }) {
  const task = useTask(id);
  const taskId = task.data?.id;

  useEffect(() => {
    if (taskId) tracker.track('task_viewed', { task_id: taskId });
  }, [taskId]);

  if (task.data) return <TaskView task={task.data} />;

  if (task.isError) {
    const missing = task.error instanceof ApiError && task.error.status === 404;
    return (
      <main className="flex flex-col items-center">
        <StateMessage
          alert
          title={missing ? 'Task not found' : "Task couldn't be loaded"}
          text={missing ? 'It may have been deleted.' : task.error.message}
          action={
            missing
              ? undefined
              : { label: 'Try again', onClick: () => void task.refetch() }
          }
        >
          <Link href="/tasks" className="mt-3 font-semibold text-primary hover:underline">
            Back to tasks
          </Link>
        </StateMessage>
      </main>
    );
  }

  return (
    <main role="status" className="flex flex-col gap-6 p-4 md:p-0">
      <span className="sr-only">Loading task</span>
      <Skeleton className="h-9 w-2/3" />
      <Skeleton className="h-24 w-full" />
      <Skeleton className="h-48 w-full" />
    </main>
  );
}

function TaskView({ task }: { task: Task }) {
  const router = useRouter();
  const [dialog, setDialog] = useState<'edit' | 'delete' | null>(null);
  const close = () => setDialog(null);
  const { canEdit, canDelete } = task.permissions;

  return (
    <main className="pb-28 md:pb-0">
      <div className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-border bg-surface px-2 md:hidden">
        <Link
          href="/tasks"
          aria-label="Back to tasks"
          className="flex size-11 items-center justify-center rounded-md"
        >
          <ArrowLeft size={20} aria-hidden />
        </Link>
        {(canEdit || canDelete) && (
          <DropdownMenu.Root modal={false}>
            <DropdownMenu.Trigger
              aria-label="Task actions"
              className="flex size-11 items-center justify-center rounded-md"
            >
              <Ellipsis size={20} aria-hidden />
            </DropdownMenu.Trigger>
            <MenuContent align="end">
              {canEdit && <MenuItem onSelect={() => setDialog('edit')}>Edit</MenuItem>}
              {canDelete && (
                <MenuItem danger onSelect={() => setDialog('delete')}>
                  Delete
                </MenuItem>
              )}
            </MenuContent>
          </DropdownMenu.Root>
        )}
      </div>

      <div className="flex flex-col gap-6 p-4 md:p-0">
        <header>
          <Link
            href="/tasks"
            className="mb-2 hidden w-fit items-center gap-1.5 text-label-md text-primary hover:underline md:flex"
          >
            <ArrowLeft size={18} aria-hidden />
            Back to tasks
          </Link>
          <div className="flex items-start justify-between gap-4">
            <h1 className="min-w-0 text-headline-lg break-words">{task.title}</h1>
            <div className="hidden shrink-0 gap-2 md:flex">
              {canEdit && (
                <Button variant="secondary" onClick={() => setDialog('edit')}>
                  Edit
                </Button>
              )}
              {canDelete && (
                <Button variant="dangerText" onClick={() => setDialog('delete')}>
                  Delete
                </Button>
              )}
            </div>
          </div>
          <div className="mt-2 md:hidden">
            <StatusControl task={task} />
          </div>
        </header>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-8">
          <dl className="h-fit divide-y divide-border rounded-lg border border-border bg-surface px-4 py-2 md:px-6 lg:order-2">
            <Property label="Status" className="hidden md:flex">
              <StatusControl task={task} />
            </Property>
            <Property label="Priority">
              <PriorityLabel priority={task.priority} />
            </Property>
            <Property label="Assignee">
              {task.assignee ? (
                <>
                  <Avatar name={task.assignee.name} size="sm" />
                  {task.assignee.name}
                </>
              ) : (
                <span className="text-muted">Unassigned</span>
              )}
            </Property>
            <Property label="Due date">
              <DueDate task={task} />
            </Property>
            <Property label="Created by" className="hidden md:flex">
              {task.creator.name}
            </Property>
            <Property label="Last updated" className="hidden md:flex">
              <span className="text-muted tabular-nums">
                {formatDate(task.updatedAt)}
              </span>
            </Property>
          </dl>

          <div className="flex min-w-0 flex-col gap-8">
            <section
              aria-label="Description"
              className="rounded-lg border border-border bg-surface p-4 md:p-6"
            >
              {task.description ? (
                <p className="max-w-[680px] text-body-lg break-words whitespace-pre-wrap">
                  {task.description}
                </p>
              ) : (
                <p className="text-muted">No description.</p>
              )}
            </section>
            <Comments taskId={task.id} count={task.commentCount} />
          </div>
        </div>
      </div>

      {dialog === 'edit' && <EditTaskDialog taskId={task.id} onClose={close} />}
      {dialog === 'delete' && (
        <DeleteTaskDialog
          task={task}
          onClose={close}
          onDeleted={() => router.replace('/tasks')}
        />
      )}
    </main>
  );
}

function Property(props: { label: string; className?: string; children: ReactNode }) {
  return (
    <div
      className={clsx(
        'min-h-12 items-center justify-between gap-4 py-3',
        props.className ?? 'flex',
      )}
    >
      <dt className="text-label-sm text-muted">{props.label}</dt>
      <dd className="flex min-w-0 items-center gap-2 text-right">{props.children}</dd>
    </div>
  );
}

function StatusControl({ task }: { task: Task }) {
  const updateTask = useUpdateTask(task);
  if (!task.permissions.canEdit) return <StatusChip status={task.status} />;
  return (
    <RadioMenu
      align="end"
      trigger={statusLabels[task.status]}
      triggerLabel={`Status: ${statusLabels[task.status]}. Change status`}
      triggerClassName={clsx(
        'inline-flex h-9 items-center gap-1 rounded-full px-3 text-label-sm disabled:opacity-60 md:h-7',
        statusColors[task.status],
      )}
      disabled={updateTask.isPending}
      options={STATUSES.map((value) => ({ value, label: statusLabels[value] }))}
      value={task.status}
      onChange={(status) => {
        if (status === task.status) return;
        updateTask.mutate(
          { status },
          {
            onSuccess: () => toast.success(`Status changed to ${statusLabels[status]}`),
            onError: (error) => toast.error(error.message),
          },
        );
      }}
    />
  );
}
