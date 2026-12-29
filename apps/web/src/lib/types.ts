export type Role = 'admin' | 'manager' | 'member';
export const STATUSES = ['todo', 'in_progress', 'in_review', 'done'] as const;
export type Status = (typeof STATUSES)[number];
export const PRIORITIES = ['low', 'medium', 'high', 'urgent'] as const;
export type Priority = (typeof PRIORITIES)[number];

export const statusLabels: Record<Status, string> = {
  todo: 'To do',
  in_progress: 'In progress',
  in_review: 'In review',
  done: 'Done',
};
export const priorityLabels: Record<Priority, string> = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
  urgent: 'Urgent',
};
export const roleLabels: Record<Role, string> = {
  admin: 'Admin',
  manager: 'Manager',
  member: 'Member',
};

export interface Person {
  id: string;
  name: string;
}

export interface User extends Person {
  email: string;
  role: Role;
}

export interface TaskSummary {
  id: number;
  title: string;
  status: Status;
  priority: Priority;
  /** YYYY-MM-DD */
  dueDate: string | null;
  creator: Person;
  assignee: Person | null;
  commentCount: number;
  createdAt: string;
  updatedAt: string;
  permissions: { canEdit: boolean; canDelete: boolean };
}

export interface Task extends TaskSummary {
  description: string;
}

export interface TaskInput {
  title: string;
  description: string;
  status: Status;
  priority: Priority;
  assigneeId: string | null;
  dueDate: string | null;
}

export interface Comment {
  id: number;
  body: string;
  createdAt: string;
  updatedAt: string;
  author: Person & { role: Role };
  permissions: { canChange: boolean };
}

export interface Page<T> {
  data: T[];
  meta: { page: number; limit: number; total: number; totalPages: number };
}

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
export type EventProperties = Record<string, string | number | boolean | null>;

export interface StoredEvent {
  eventId: string;
  name: EventName;
  page: string;
  sessionId: string;
  user: (Person & { role: Role }) | null;
  properties: EventProperties;
  occurredAt: string;
  receivedAt: string;
}
