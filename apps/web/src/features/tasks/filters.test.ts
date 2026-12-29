import { describe, expect, it } from 'vitest';
import type { Task } from '@/lib/types';
import { defaultFilters, parseFilters, type TaskFilters, toParams } from './filters';
import { changedFields } from './queries';

describe('task filters', () => {
  it('survives a round trip through the address', () => {
    const filters: TaskFilters = {
      search: 'log in & out',
      status: ['todo', 'in_review'],
      priority: ['urgent'],
      assigneeId: 'unassigned',
      sortBy: 'priority',
      sortOrder: 'desc',
      page: 3,
    };
    expect(parseFilters(new URLSearchParams(toParams(filters).toString()))).toEqual(
      filters,
    );
  });

  it('keeps the default address clean', () => {
    expect(toParams(defaultFilters).toString()).toBe('');
  });

  it('ignores invalid values', () => {
    const params = new URLSearchParams(
      'status=later,done&priority=x&assigneeId=1&sortBy=toString&sortOrder=up&page=-2',
    );
    expect(parseFilters(params)).toEqual({ ...defaultFilters, status: ['done'] });
  });
});

describe('changedFields', () => {
  const task = {
    title: 'A',
    description: '',
    status: 'todo',
    priority: 'low',
    assignee: { id: 'u1', name: 'Raka' },
    dueDate: null,
  } as Task;

  it('returns only what was edited, including cleared values', () => {
    const input = { ...task, assigneeId: 'u1' };
    const pick = (change: object) =>
      changedFields(task, {
        title: input.title,
        description: input.description,
        status: input.status,
        priority: input.priority,
        assigneeId: input.assigneeId,
        dueDate: input.dueDate,
        ...change,
      });
    expect(pick({})).toEqual({});
    expect(pick({ title: 'B', assigneeId: null })).toEqual({
      title: 'B',
      assigneeId: null,
    });
  });
});
