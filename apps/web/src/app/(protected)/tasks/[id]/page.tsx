import type { Metadata } from 'next';
import { TaskDetail } from '@/features/tasks/task-detail';

export const metadata: Metadata = { title: 'Task' };

export default async function Page({ params }: PageProps<'/tasks/[id]'>) {
  const { id } = await params;
  return <TaskDetail key={id} id={id} />;
}
