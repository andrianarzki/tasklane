import { describe, expect, it } from 'vitest';
import { pageItems } from '@/components/ui/pagination';
import { formatDueDate, initials, isOverdue } from './format';
import { safeNext } from './safe-next';

describe('safeNext', () => {
  it('keeps paths inside the app, including filters', () => {
    expect(safeNext('/tasks?status=done&page=2')).toBe('/tasks?status=done&page=2');
  });

  it.each([
    'https://evil.example',
    '//evil.example',
    '/\\evil.example',
    '/\t/evil.example',
    '/x/..//evil.example',
    'javascript:alert(1)',
    '',
    null,
  ])('replaces %j with the home page', (value) => {
    expect(safeNext(value)).toBe('/tasks');
  });
});

describe('dates and names', () => {
  it('shows a due date without shifting it by time zone', () => {
    expect(formatDueDate('2027-01-04')).toBe('4 Jan 2027');
  });

  it('marks only past, unfinished tasks as overdue', () => {
    const today = '2027-01-04';
    expect(isOverdue({ dueDate: '2027-01-03', status: 'todo' }, today)).toBe(true);
    expect(isOverdue({ dueDate: '2027-01-04', status: 'todo' }, today)).toBe(false);
    expect(isOverdue({ dueDate: '2027-01-03', status: 'done' }, today)).toBe(false);
    expect(isOverdue({ dueDate: null, status: 'todo' }, today)).toBe(false);
  });

  it('makes initials', () => {
    expect(initials('Dewi Lestari')).toBe('DL');
    expect(initials(' Sukarno ')).toBe('S');
  });
});

describe('pageItems', () => {
  it('shows short lists in full and shortens long ones', () => {
    expect(pageItems(1, 3)).toEqual([1, 2, 3]);
    expect(pageItems(1, 36)).toEqual([1, 2, 3, 4, null, 36]);
    expect(pageItems(18, 36)).toEqual([1, null, 17, 18, 19, null, 36]);
    expect(pageItems(36, 36)).toEqual([1, null, 33, 34, 35, 36]);
  });
});
