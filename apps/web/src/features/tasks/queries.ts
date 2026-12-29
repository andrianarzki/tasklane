import {
  keepPreviousData,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { api } from '@/lib/api';
import { tracker } from '@/lib/tracker';
import type { Comment, Page, Person, Task, TaskInput, TaskSummary } from '@/lib/types';
import { PAGE_SIZE, type TaskFilters, toParams } from './filters';

const keys = {
  lists: ['tasks', 'list'] as const,
  task: (id: string | number) => ['tasks', 'detail', String(id)] as const,
  comments: (id: string | number) => ['tasks', 'comments', String(id)] as const,
};

export const usePeople = () =>
  useQuery({
    queryKey: ['people'],
    queryFn: () => api.get<Person[]>('/users/options'),
    staleTime: 60_000,
  });

export const useTasks = (filters: TaskFilters) =>
  useQuery({
    queryKey: [...keys.lists, filters],
    queryFn: () => {
      const params = toParams(filters);
      params.set('limit', String(PAGE_SIZE));
      return api.get<Page<TaskSummary>>(`/tasks?${params}`);
    },
    placeholderData: keepPreviousData,
  });

export const useTask = (id: string | number) =>
  useQuery({
    queryKey: keys.task(id),
    queryFn: () => api.get<Task>(`/tasks/${encodeURIComponent(id)}`),
  });

export const useComments = (taskId: number) =>
  useInfiniteQuery({
    queryKey: keys.comments(taskId),
    queryFn: ({ pageParam }) =>
      api.get<Page<Comment>>(`/tasks/${taskId}/comments?limit=50&page=${pageParam}`),
    initialPageParam: 1,
    getNextPageParam: ({ meta }) =>
      meta.page < meta.totalPages ? meta.page + 1 : undefined,
  });

export function useCreateTask() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: TaskInput) => api.post<Task>('/tasks', input),
    onSuccess: (task) => {
      tracker.track('task_created', { task_id: task.id, priority: task.priority });
      return queryClient.invalidateQueries({ queryKey: keys.lists });
    },
  });
}

/** Only the changed fields are sent, so two people editing different fields don't collide. */
export function changedFields(task: Task, input: TaskInput): Partial<TaskInput> {
  const current: TaskInput = {
    title: task.title,
    description: task.description,
    status: task.status,
    priority: task.priority,
    assigneeId: task.assignee?.id ?? null,
    dueDate: task.dueDate,
  };
  return Object.fromEntries(
    Object.entries(input).filter(
      ([key, value]) => value !== current[key as keyof TaskInput],
    ),
  );
}

export function useUpdateTask(task: Task) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (changes: Partial<TaskInput>) =>
      api.patch<Task>(`/tasks/${task.id}`, changes),
    onSuccess: (updated, { status, ...others }) => {
      if (status && status !== task.status) {
        tracker.track('task_status_changed', {
          task_id: task.id,
          from: task.status,
          to: status,
        });
      }
      const fields = Object.keys(others).map((name) =>
        name.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`),
      );
      if (fields.length > 0) {
        tracker.track('task_updated', { task_id: task.id, fields: fields.join(',') });
      }
      queryClient.setQueryData(keys.task(task.id), updated);
      return queryClient.invalidateQueries({ queryKey: keys.lists });
    },
  });
}

export function useDeleteTask() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => api.delete(`/tasks/${id}`),
    onSuccess: (_result, id) => {
      tracker.track('task_deleted', { task_id: id });
      void queryClient.invalidateQueries({ queryKey: keys.lists });
    },
  });
}

export function useCommentActions(taskId: number) {
  const queryClient = useQueryClient();
  const refresh = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: keys.comments(taskId) }),
      queryClient.invalidateQueries({ queryKey: keys.task(taskId) }),
      queryClient.invalidateQueries({ queryKey: keys.lists }),
    ]);

  return {
    add: useMutation({
      mutationFn: (body: string) =>
        api.post<Comment>(`/tasks/${taskId}/comments`, { body }),
      onSuccess: (comment) => {
        tracker.track('comment_added', { task_id: taskId, comment_id: comment.id });
        return refresh();
      },
    }),
    edit: useMutation({
      mutationFn: ({ id, body }: { id: number; body: string }) =>
        api.patch<Comment>(`/comments/${id}`, { body }),
      onSuccess: refresh,
    }),
    remove: useMutation({
      mutationFn: (id: number) => api.delete(`/comments/${id}`),
      onSuccess: refresh,
    }),
  };
}
