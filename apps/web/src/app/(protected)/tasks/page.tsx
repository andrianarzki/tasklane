import type { Metadata } from 'next';
import { Suspense } from 'react';
import { TaskList } from '@/features/tasks/task-list';

export const metadata: Metadata = { title: 'Tasks' };

export default function Page() {
  return (
    <Suspense>
      <TaskList />
    </Suspense>
  );
}
