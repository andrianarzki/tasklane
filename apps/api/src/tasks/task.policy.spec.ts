import { canChangeComment, canDeleteTask, canEditTask } from './task.policy';

const task = { creatorId: 'creator', assigneeId: 'assignee' };

describe('task policy', () => {
  it.each([
    ['member', 'creator', true, true],
    ['member', 'assignee', true, false],
    ['member', 'someone', false, false],
    ['manager', 'someone', true, true],
    ['admin', 'someone', true, true],
  ] as const)('%s who is %s: edit %s, delete %s', (role, id, edit, remove) => {
    expect(canEditTask({ id, role }, task)).toBe(edit);
    expect(canDeleteTask({ id, role }, task)).toBe(remove);
  });

  it('gives nobody access through an empty assignee', () => {
    expect(canEditTask({ id: 'x', role: 'member' }, { ...task, assigneeId: null })).toBe(
      false,
    );
  });

  it('only lets authors change comments, including for admins', () => {
    expect(canChangeComment({ id: 'a', role: 'member' }, { authorId: 'a' })).toBe(true);
    expect(canChangeComment({ id: 'b', role: 'admin' }, { authorId: 'a' })).toBe(false);
  });
});
