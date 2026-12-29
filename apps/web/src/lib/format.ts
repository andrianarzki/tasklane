const day = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});
const localDay = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium' });
const dayTime = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});
const eventTime = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
});
const clock = new Intl.DateTimeFormat('en-GB', { timeStyle: 'medium' });

/** For YYYY-MM-DD values, which have no time zone. */
export const formatDueDate = (value: string) => day.format(new Date(value));
export const formatDate = (value: string) => localDay.format(new Date(value));
export const formatDateTime = (value: string) => dayTime.format(new Date(value));
export const formatEventTime = (value: string) => eventTime.format(new Date(value));
export const formatClock = (value: string | Date) => clock.format(new Date(value));

export const initials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() ?? '')
    .join('');

function localToday(): string {
  const now = new Date();
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

export const isOverdue = (
  task: { dueDate: string | null; status: string },
  today = localToday(),
) => task.dueDate !== null && task.status !== 'done' && task.dueDate < today;

export const plural = (count: number, word: string) =>
  `${count} ${word}${count === 1 ? '' : 's'}`;
