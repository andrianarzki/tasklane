'use client';

import { toast } from 'sonner';
import { ConfirmDialog } from '@/components/ui/dialog';
import { useDeleteTask } from './queries';

export function DeleteTaskDialog(props: {
  task: { id: number; title: string };
  onClose: () => void;
  onDeleted?: () => void;
}) {
  const { task, onClose, onDeleted } = props;
  const deleteTask = useDeleteTask();
  return (
    <ConfirmDialog
      title="Delete this task?"
      description={`“${task.title}” and its comments will be permanently deleted.`}
      confirmLabel="Delete task"
      loading={deleteTask.isPending}
      onClose={onClose}
      onConfirm={() =>
        deleteTask.mutate(task.id, {
          onSuccess: () => {
            toast.success('Task deleted');
            onClose();
            onDeleted?.();
          },
          onError: (error) => toast.error(error.message),
        })
      }
    />
  );
}
