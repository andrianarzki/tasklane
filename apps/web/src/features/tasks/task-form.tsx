'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { Skeleton, StateMessage } from '@/components/ui/display';
import { FormError, SelectField, TextAreaField, TextField } from '@/components/ui/field';
import { ApiError } from '@/lib/api';
import {
  PRIORITIES,
  priorityLabels,
  STATUSES,
  statusLabels,
  type Task,
  type TaskInput,
} from '@/lib/types';
import {
  changedFields,
  useCreateTask,
  usePeople,
  useTask,
  useUpdateTask,
} from './queries';

const schema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Enter a title for this task.')
    .max(200, 'Use at most 200 characters.'),
  description: z.string().trim().max(5000, 'Use at most 5,000 characters.'),
  status: z.enum(STATUSES),
  priority: z.enum(PRIORITIES),
  // Selects and date inputs use an empty string for "nothing".
  assigneeId: z.string(),
  dueDate: z.string(),
});
type Values = z.infer<typeof schema>;

interface TaskFormProps {
  task?: Task;
  submitLabel: string;
  onSubmit: (input: TaskInput) => Promise<void>;
  onCancel: () => void;
}

export function TaskForm({ task, submitLabel, onSubmit, onCancel }: TaskFormProps) {
  const people = usePeople();
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: task?.title ?? '',
      description: task?.description ?? '',
      status: task?.status ?? 'todo',
      priority: task?.priority ?? 'medium',
      assigneeId: task?.assignee?.id ?? '',
      dueDate: task?.dueDate ?? '',
    },
  });
  const { errors, isSubmitting } = form.formState;

  const submit = form.handleSubmit(async (values) => {
    try {
      await onSubmit({
        ...values,
        assigneeId: values.assigneeId || null,
        dueDate: values.dueDate || null,
      });
    } catch (error) {
      if (!(error instanceof ApiError)) throw error;
      const known = Object.entries(error.fieldErrors).filter(([name]) => name in values);
      known.forEach(([name, [message]]) =>
        form.setError(name as keyof Values, { message }),
      );
      if (known.length === 0) form.setError('root', { message: error.message });
    }
  });

  // Until the list arrives, keep the current person selectable so they aren't lost.
  const options = people.data ?? (task?.assignee ? [task.assignee] : []);

  return (
    <form noValidate onSubmit={submit} className="flex flex-1 flex-col gap-4">
      {errors.root && <FormError>{errors.root.message}</FormError>}
      <TextField
        label="Title"
        required
        placeholder="e.g. Fix login redirect on expired session"
        error={errors.title?.message}
        {...form.register('title')}
      />
      <TextAreaField
        label="Description"
        placeholder="Add context, steps to reproduce, or acceptance criteria…"
        error={errors.description?.message}
        {...form.register('description')}
      />
      <div className="grid gap-4 md:grid-cols-2">
        <SelectField
          label="Status"
          error={errors.status?.message}
          {...form.register('status')}
        >
          {STATUSES.map((status) => (
            <option key={status} value={status}>
              {statusLabels[status]}
            </option>
          ))}
        </SelectField>
        <SelectField
          label="Priority"
          error={errors.priority?.message}
          {...form.register('priority')}
        >
          {PRIORITIES.map((priority) => (
            <option key={priority} value={priority}>
              {priorityLabels[priority]}
            </option>
          ))}
        </SelectField>
        <SelectField
          key={people.isSuccess ? 'ready' : 'loading'}
          label="Assignee"
          error={
            errors.assigneeId?.message ??
            (people.isError ? "The list of people couldn't be loaded." : undefined)
          }
          {...form.register('assigneeId')}
        >
          <option value="">Unassigned</option>
          {options.map((person) => (
            <option key={person.id} value={person.id}>
              {person.name}
            </option>
          ))}
        </SelectField>
        <TextField
          label="Due date"
          type="date"
          max="9999-12-31"
          error={errors.dueDate?.message}
          {...form.register('dueDate')}
        />
      </div>
      <div className="mt-auto flex justify-end gap-2 pt-2">
        <Button variant="secondary" onClick={onCancel} disabled={isSubmitting}>
          Cancel
        </Button>
        <Button type="submit" loading={isSubmitting}>
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}

export function CreateTaskDialog({ onClose }: { onClose: () => void }) {
  const createTask = useCreateTask();
  return (
    <Dialog title="Create task" onClose={onClose}>
      <TaskForm
        submitLabel="Create task"
        onCancel={onClose}
        onSubmit={async (input) => {
          await createTask.mutateAsync(input);
          toast.success('Task created');
          onClose();
        }}
      />
    </Dialog>
  );
}

function EditTaskForm({ task, onClose }: { task: Task; onClose: () => void }) {
  const updateTask = useUpdateTask(task);
  return (
    <TaskForm
      task={task}
      submitLabel="Save changes"
      onCancel={onClose}
      onSubmit={async (input) => {
        const changes = changedFields(task, input);
        if (Object.keys(changes).length > 0) {
          await updateTask.mutateAsync(changes);
          toast.success('Changes saved');
        }
        onClose();
      }}
    />
  );
}

/** Loads the full task first, because lists don't include the description. */
export function EditTaskDialog({
  taskId,
  onClose,
}: {
  taskId: number;
  onClose: () => void;
}) {
  const task = useTask(taskId);
  return (
    <Dialog title="Edit task" onClose={onClose}>
      {task.data ? (
        <EditTaskForm task={task.data} onClose={onClose} />
      ) : task.isError ? (
        <StateMessage
          alert
          title="Task couldn't be loaded"
          text={task.error.message}
          action={{ label: 'Try again', onClick: () => void task.refetch() }}
        />
      ) : (
        <div className="flex flex-col gap-4" aria-busy>
          <Skeleton className="h-10" />
          <Skeleton className="h-20" />
          <Skeleton className="h-10" />
        </div>
      )}
    </Dialog>
  );
}
