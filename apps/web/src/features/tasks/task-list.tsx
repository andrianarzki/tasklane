'use client';

import clsx from 'clsx';
import { Plus } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { StateMessage } from '@/components/ui/display';
import { Pagination } from '@/components/ui/pagination';
import { plural } from '@/lib/format';
import type { TaskSummary } from '@/lib/types';
import { DeleteTaskDialog } from './delete-task-dialog';
import { countFilters } from './filters';
import { useTasks } from './queries';
import { CreateTaskDialog, EditTaskDialog } from './task-form';
import { TaskTable, TaskTableSkeleton } from './task-table';
import { TaskToolbar } from './task-toolbar';
import { useTaskFilters } from './use-task-filters';

export function TaskList() {
  const { filters, update, clear } = useTaskFilters();
  const tasks = useTasks(filters);
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<TaskSummary | null>(null);
  const [deleting, setDeleting] = useState<TaskSummary | null>(null);
  const meta = tasks.data?.meta;
  const filtered = filters.search !== '' || countFilters(filters) > 0;

  // Deleting the last task on a page would otherwise leave an empty page behind.
  const lastPage = tasks.isPlaceholderData ? undefined : meta?.totalPages;
  useEffect(() => {
    if (lastPage && filters.page > lastPage) update({ page: lastPage });
  }, [lastPage, filters.page, update]);

  let content;
  if (tasks.isError && !tasks.isFetching) {
    content = (
      <StateMessage
        alert
        title="Tasks couldn't be loaded"
        text={tasks.error.message}
        action={{ label: 'Try again', onClick: () => void tasks.refetch() }}
      />
    );
  } else if (!tasks.data || !meta) {
    content = <TaskTableSkeleton filters={filters} />;
  } else if (meta.total === 0) {
    content = filtered ? (
      <StateMessage
        title="No tasks match these filters"
        text="Remove a filter or try a different search."
        action={{ label: 'Clear filters', onClick: clear }}
      />
    ) : (
      <StateMessage
        title="No tasks yet"
        text="Create the first one to get started."
        action={{ label: 'Create task', onClick: () => setCreating(true) }}
      />
    );
  } else {
    content = (
      <div className={clsx(tasks.isPlaceholderData && 'opacity-60 transition-opacity')}>
        <TaskTable
          tasks={tasks.data.data}
          filters={filters}
          onSort={update}
          onEdit={setEditing}
          onDelete={setDeleting}
        />
        <Pagination meta={meta} noun="task" onPage={(page) => update({ page })} />
      </div>
    );
  }

  return (
    <main className="flex flex-col gap-4 pt-4 pb-24 md:gap-6 md:p-0">
      <header className="flex items-center justify-between gap-4 px-4 md:px-0">
        <h1 className="text-headline-lg">Tasks</h1>
        <div className="hidden md:block">
          <Button onClick={() => setCreating(true)}>
            <Plus size={20} strokeWidth={1.5} aria-hidden />
            Create task
          </Button>
        </div>
      </header>

      <div className="px-4 md:px-0">
        <TaskToolbar
          filters={filters}
          total={meta?.total}
          onChange={update}
          onClear={clear}
        />
      </div>

      <p className="sr-only" role="status">
        {meta && !tasks.isPlaceholderData && `${plural(meta.total, 'task')} found`}
      </p>
      <section
        aria-label="Tasks"
        className="overflow-hidden border-y border-border bg-surface md:rounded-lg md:border"
      >
        {content}
      </section>

      <div className="fixed right-4 bottom-4 z-10 rounded-md shadow-menu md:hidden">
        <Button onClick={() => setCreating(true)}>
          <Plus size={20} strokeWidth={1.5} aria-hidden />
          Create task
        </Button>
      </div>

      {creating && <CreateTaskDialog onClose={() => setCreating(false)} />}
      {editing && <EditTaskDialog taskId={editing.id} onClose={() => setEditing(null)} />}
      {deleting && <DeleteTaskDialog task={deleting} onClose={() => setDeleting(null)} />}
    </main>
  );
}
