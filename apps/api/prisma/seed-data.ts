import { TaskPriority, TaskStatus } from '@prisma/client';

export const DEMO_PASSWORD = 'Tasklane123!';

export const users = [
  { key: 'dewi', name: 'Dewi Lestari', email: 'dewi@example.com', role: 'admin' },
  { key: 'sari', name: 'Sari Wulandari', email: 'sari@example.com', role: 'manager' },
  { key: 'raka', name: 'Raka Pratama', email: 'raka@example.com', role: 'member' },
  { key: 'bima', name: 'Bima Santoso', email: 'bima@example.com', role: 'member' },
] as const;

export type UserKey = (typeof users)[number]['key'];

type Row = [
  title: string,
  status: TaskStatus,
  priority: TaskPriority,
  assignee: UserKey | null,
  /** Days from the day the seed runs. */
  due: number | null,
  comments: number,
];

export const firstTaskDescription =
  'When a session expires, people land on a blank page after logging in again. Send them back to the page they were on.';

export const firstTaskComments: [UserKey, string][] = [
  [
    'raka',
    'Reproduced this on the task detail route. When the token expires, the router drops the return path before redirecting to login.',
  ],
  [
    'sari',
    "Let's validate the redirect target against internal routes only so we don't allow open redirects.",
  ],
  [
    'dewi',
    'Agreed. Also check that links with active task filters stay intact after signing back in.',
  ],
  ['raka', 'Filters are kept now. I am adding a test for external addresses.'],
  ['bima', 'I can test this on mobile when it is ready.'],
  ['raka', 'Thanks, I will let you know here.'],
];

export const tasks: Row[] = [
  ['Fix login redirect on expired session', 'in_progress', 'urgent', 'raka', 5, 6],
  ['Add pagination to task endpoint', 'in_review', 'high', 'sari', 6, 3],
  ['Write seed data for demo accounts', 'todo', 'medium', 'bima', 7, 0],
  ['Validate comment length on the server', 'todo', 'medium', 'raka', 8, 1],
  ['Set up indexes for task search', 'in_progress', 'high', 'sari', 9, 4],
  ['Review role permissions with the team', 'in_review', 'medium', 'dewi', 12, 2],
  ['Document the events endpoint', 'todo', 'low', 'bima', 13, 0],
  ['Update mobile navigation labels', 'done', 'low', 'raka', 14, 5],
  ['Add rate limiting to log in', 'in_progress', 'high', 'raka', 15, 1],
  ['Show an error when the network drops', 'todo', 'high', 'bima', 16, 0],
  ['Check color contrast on status chips', 'done', 'medium', 'sari', 17, 2],
  ['Keep filters in the page address', 'in_review', 'medium', 'raka', 18, 1],
  ['Add keyboard support to menus', 'in_progress', 'medium', 'bima', 19, 0],
  ['Remove unused API fields', 'todo', 'low', null, 20, 0],
  ['Test the delete confirmation on tablets', 'todo', 'low', 'bima', 21, 0],
  ['Rotate refresh tokens on every use', 'done', 'urgent', 'sari', 22, 3],
  ['Write tests for role rules', 'in_progress', 'high', 'dewi', 23, 2],
  ['Improve the empty state for new teams', 'todo', 'medium', null, 24, 0],
  ['Log slow database queries', 'todo', 'medium', 'sari', 25, 1],
  ['Fix date format in the task form', 'done', 'medium', 'raka', 26, 0],
  ['Add an unassigned filter', 'in_review', 'low', 'bima', 27, 1],
  ['Limit the size of event batches', 'done', 'high', 'raka', 28, 0],
  ['Review third-party packages', 'todo', 'medium', 'dewi', 29, 0],
  ['Write the setup guide', 'in_progress', 'medium', 'sari', 30, 2],
  ['Prepare a backup and restore plan', 'todo', 'high', 'dewi', 31, 0],
  ['Reduce the size of the first page load', 'todo', 'medium', 'raka', 32, 1],
  ['Add a retry button to failed lists', 'done', 'medium', 'bima', 33, 0],
  ['Clean up old events automatically', 'in_review', 'medium', 'sari', 34, 1],
  ['Test registration with long names', 'todo', 'low', 'bima', 35, 0],
  ['Group error messages by field', 'done', 'medium', 'raka', 36, 0],
  ['Plan the next release', 'todo', 'high', 'dewi', 37, 2],
  ['Add loading rows to the event log', 'in_progress', 'low', 'bima', 38, 0],
  ['Check time zones in the event log', 'todo', 'medium', 'sari', 39, 0],
  ['Collect feedback on the comment field', 'todo', 'low', null, 40, 0],
  ['Confirm cookies are secure in production', 'in_review', 'urgent', 'dewi', 41, 1],
  ['Update the API examples', 'todo', 'low', 'raka', 42, 0],
  ['Test the app with a screen reader', 'todo', 'high', 'bima', 43, 1],
  ['Agree on names for new events', 'done', 'medium', 'sari', 44, 2],
  ['Add alt text to avatars', 'done', 'low', 'bima', 45, 0],
  ['Measure search speed with more data', 'todo', 'medium', 'sari', 46, 0],
  ['Describe how to add a new role', 'todo', 'low', null, 47, 0],
  ['Fix the overlap in the mobile filter panel', 'in_progress', 'high', 'raka', -2, 1],
  ['Reply to open review comments', 'todo', 'urgent', 'sari', -1, 0],
  ['Archive last quarter’s notes', 'done', 'low', 'dewi', -9, 0],
  ['Choose a monitoring tool', 'todo', 'medium', 'dewi', null, 1],
  ['Explore keyboard shortcuts', 'todo', 'low', null, null, 0],
  ['Collect ideas for reports', 'todo', 'low', 'sari', null, 0],
  ['Check spelling across the app', 'todo', 'low', 'bima', null, 0],
];

export const commentTexts = [
  'I looked into this today. The change is smaller than expected.',
  'Can someone review this before the end of the week?',
  'Tested on desktop and mobile, both work.',
  'I left a few notes in the review.',
  'This depends on the API change, so I will wait for that first.',
  'Done on my side. Please check the wording.',
];
