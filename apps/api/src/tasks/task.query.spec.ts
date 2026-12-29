import { ListTasksQuery } from './dto/list-tasks.query';
import { buildTaskOrder, buildTaskWhere, escapeLike } from './task.query';

const query = (values: Partial<ListTasksQuery>) =>
  Object.assign(new ListTasksQuery(), values);

describe('task query', () => {
  it('escapes LIKE wildcards', () => {
    expect(escapeLike('50%_a\\b')).toBe('50\\%\\_a\\\\b');
  });

  it('adds only the filters that were given', () => {
    expect(buildTaskWhere(query({}))).toEqual({});
    expect(buildTaskWhere(query({ status: ['done'], assigneeId: 'unassigned' }))).toEqual(
      {
        status: { in: ['done'] },
        assigneeId: null,
      },
    );
  });

  it('always ends with a stable tie breaker', () => {
    expect(buildTaskOrder({ sortBy: 'priority', sortOrder: 'desc' })).toEqual([
      { priority: 'desc' },
      { id: 'asc' },
    ]);
    expect(buildTaskOrder({ sortBy: 'dueDate', sortOrder: 'desc' })[0]).toEqual({
      dueDate: { sort: 'desc', nulls: 'last' },
    });
  });
});
