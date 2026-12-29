import { PRIORITIES, type Priority, STATUSES, type Status } from '@/lib/types';

export const SORTS = {
  dueDate: 'Due date',
  title: 'Title',
  status: 'Status',
  priority: 'Priority',
  assignee: 'Assignee',
  comments: 'Comments',
  updatedAt: 'Last updated',
} as const;
export type SortField = keyof typeof SORTS;
export const UNASSIGNED = 'unassigned';
export const PAGE_SIZE = 8;

export interface TaskFilters {
  search: string;
  status: Status[];
  priority: Priority[];
  /** A user id, "unassigned", or empty for everyone. */
  assigneeId: string;
  sortBy: SortField;
  sortOrder: 'asc' | 'desc';
  page: number;
}

export const defaultFilters: TaskFilters = {
  search: '',
  status: [],
  priority: [],
  assigneeId: '',
  sortBy: 'dueDate',
  sortOrder: 'asc',
  page: 1,
};

const pick = <T extends string>(value: string | null, allowed: readonly T[]): T[] =>
  allowed.filter((option) => value?.split(',').includes(option));

/** Reads filters from the address. Anything invalid falls back to the default. */
export function parseFilters(params: URLSearchParams): TaskFilters {
  const sortBy = params.get('sortBy') ?? '';
  const page = Number(params.get('page'));
  const assigneeId = params.get('assigneeId') ?? '';
  return {
    search: (params.get('search') ?? '').slice(0, 100),
    status: pick(params.get('status'), STATUSES),
    priority: pick(params.get('priority'), PRIORITIES),
    assigneeId: /^(unassigned|[0-9a-f-]{36})$/i.test(assigneeId) ? assigneeId : '',
    sortBy: Object.hasOwn(SORTS, sortBy) ? (sortBy as SortField) : defaultFilters.sortBy,
    sortOrder: params.get('sortOrder') === 'desc' ? 'desc' : 'asc',
    page: Number.isInteger(page) && page > 0 && page <= 100_000 ? page : 1,
  };
}

/** Leaves defaults out, so an unfiltered list has a clean address. */
export function toParams(filters: TaskFilters): URLSearchParams {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    const text = String(value);
    if (text !== String(defaultFilters[key as keyof TaskFilters])) params.set(key, text);
  }
  return params;
}

export const countFilters = (filters: TaskFilters) =>
  filters.status.length + filters.priority.length + (filters.assigneeId ? 1 : 0);
