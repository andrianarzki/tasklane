import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-1 px-4 text-center">
      <h1 className="text-headline-md">Page not found</h1>
      <p className="text-muted">The address may be wrong, or the page was removed.</p>
      <Link href="/tasks" className="mt-3 font-semibold text-primary hover:underline">
        Go to tasks
      </Link>
    </main>
  );
}
