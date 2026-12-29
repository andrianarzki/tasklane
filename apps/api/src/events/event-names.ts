export const EVENT_NAMES = [
  'page_viewed',
  'user_registered',
  'user_logged_in',
  'user_logged_out',
  'task_created',
  'task_viewed',
  'task_updated',
  'task_status_changed',
  'task_deleted',
  'task_searched',
  'task_filter_applied',
  'comment_added',
  'test_event',
] as const;
export type EventName = (typeof EVENT_NAMES)[number];
