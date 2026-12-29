import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiError } from '@/lib/api';
import type { TaskSummary } from '@/lib/types';
import { defaultFilters } from './filters';
import { TaskForm } from './task-form';
import { TaskTable } from './task-table';

const people = [{ id: 'u1', name: 'Raka Pratama' }];

function renderApp(ui: ReactNode) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>);
  return userEvent.setup();
}

beforeEach(() => {
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => new Response(JSON.stringify(people))),
  );
});

describe('TaskForm', () => {
  const setup = (onSubmit = vi.fn(async () => {})) => {
    const user = renderApp(
      <TaskForm submitLabel="Create task" onSubmit={onSubmit} onCancel={() => {}} />,
    );
    return { user, onSubmit };
  };

  it('asks for a title before submitting', async () => {
    const { user, onSubmit } = setup();
    await user.click(screen.getByRole('button', { name: 'Create task' }));
    const title = screen.getByLabelText(/Title/);
    await waitFor(() => expect(title).toBeInvalid());
    expect(title).toHaveAccessibleDescription('Enter a title for this task.');
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('sends trimmed values and null for empty choices', async () => {
    const { user, onSubmit } = setup();
    await user.type(screen.getByLabelText(/Title/), '  Write docs ');
    await user.selectOptions(screen.getByLabelText('Priority'), 'High');
    await user.click(screen.getByRole('button', { name: 'Create task' }));
    await waitFor(() =>
      expect(onSubmit).toHaveBeenCalledWith({
        title: 'Write docs',
        description: '',
        status: 'todo',
        priority: 'high',
        assigneeId: null,
        dueDate: null,
      }),
    );
  });

  it('shows API errors next to the field they belong to', async () => {
    const { user } = setup(
      vi.fn(async () => {
        throw new ApiError('Some fields are not valid.', 400, {
          dueDate: ['Enter a real date.'],
        });
      }),
    );
    await user.type(screen.getByLabelText(/Title/), 'Write docs');
    await user.click(screen.getByRole('button', { name: 'Create task' }));
    await waitFor(() =>
      expect(screen.getByLabelText('Due date')).toHaveAccessibleDescription(
        'Enter a real date.',
      ),
    );
  });
});

describe('TaskTable', () => {
  const task = (id: number, canEdit: boolean, canDelete: boolean): TaskSummary => ({
    id,
    title: `Task ${id}`,
    status: 'todo',
    priority: 'low',
    dueDate: null,
    creator: people[0],
    assignee: null,
    commentCount: 0,
    createdAt: '',
    updatedAt: '',
    permissions: { canEdit, canDelete },
  });

  it('only offers actions the person may use', async () => {
    const onSort = vi.fn();
    const user = renderApp(
      <TaskTable
        tasks={[task(1, true, true), task(2, true, false), task(3, false, false)]}
        filters={defaultFilters}
        onSort={onSort}
        onEdit={() => {}}
        onDelete={() => {}}
      />,
    );
    expect(screen.queryByRole('button', { name: 'Actions for Task 3' })).toBeNull();
    await user.click(screen.getByRole('button', { name: 'Actions for Task 2' }));
    expect(screen.getByRole('menuitem', { name: 'Edit' })).toBeVisible();
    expect(screen.queryByRole('menuitem', { name: 'Delete' })).toBeNull();
    await user.keyboard('{Escape}');

    await user.click(screen.getByRole('button', { name: 'Due date' }));
    expect(onSort).toHaveBeenLastCalledWith({ sortBy: 'dueDate', sortOrder: 'desc' });
    await user.click(screen.getByRole('button', { name: 'Title' }));
    expect(onSort).toHaveBeenLastCalledWith({ sortBy: 'title', sortOrder: 'asc' });
  });
});
