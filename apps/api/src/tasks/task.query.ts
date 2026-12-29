import { Prisma } from '@prisma/client';
import { ListTasksQuery } from './dto/list-tasks.query';

/** Prisma passes % and _ through to LIKE, so they are escaped to match literally. */
export const escapeLike = (text: string) => text.replace(/[\\%_]/g, '\\$&');

export function buildTaskWhere(query: ListTasksQuery): Prisma.TaskWhereInput {
  const where: Prisma.TaskWhereInput = {};
  if (query.search) {
    const contains = { contains: escapeLike(query.search), mode: 'insensitive' as const };
    where.OR = [{ title: contains }, { description: contains }];
  }
  if (query.status?.length) where.status = { in: query.status };
  if (query.priority?.length) where.priority = { in: query.priority };
  if (query.assigneeId) {
    where.assigneeId = query.assigneeId === 'unassigned' ? null : query.assigneeId;
  }
  return where;
}

/** Ends with the id so that rows never move between pages when values are equal. */
export function buildTaskOrder(
  query: Pick<ListTasksQuery, 'sortBy' | 'sortOrder'>,
): Prisma.TaskOrderByWithRelationInput[] {
  const { sortBy, sortOrder } = query;
  const tieBreaker = { id: 'asc' as const };
  switch (sortBy) {
    case 'dueDate':
      return [{ dueDate: { sort: sortOrder, nulls: 'last' } }, tieBreaker];
    case 'assignee':
      return [{ assignee: { name: sortOrder } }, tieBreaker];
    case 'comments':
      return [{ comments: { _count: sortOrder } }, tieBreaker];
    default:
      return [{ [sortBy]: sortOrder }, tieBreaker];
  }
}
