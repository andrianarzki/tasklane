'use client';

import clsx from 'clsx';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { DropdownMenu } from 'radix-ui';
import { toast } from 'sonner';
import { useAuthActions } from '@/features/auth/session';
import { roleLabels, type User } from '@/lib/types';
import { Avatar } from './ui/display';
import { MenuContent, MenuItem } from './ui/menu';

export function TopBar({ user }: { user: User }) {
  const pathname = usePathname();
  const { logout } = useAuthActions();
  const links = [
    { href: '/tasks', label: 'Tasks' },
    ...(user.role === 'admin' ? [{ href: '/events', label: 'Event tracking' }] : []),
  ];
  // On phones the task page has its own bar with a back button.
  const isTaskPage = /^\/tasks\/[^/]+$/.test(pathname);

  return (
    <header
      className={clsx(
        'sticky top-0 z-20 border-b border-border bg-surface',
        isTaskPage && 'hidden md:block',
      )}
    >
      <div className="mx-auto flex h-14 max-w-[1344px] items-center justify-between px-4 md:h-16 md:px-6 lg:px-8">
        <div className="flex items-center gap-8">
          <Link href="/tasks" className="rounded-sm text-headline-md">
            Tasklane
          </Link>
          <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
            {links.map(({ href, label }) => {
              const active = pathname.startsWith(href);
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={active ? 'page' : undefined}
                  className={clsx(
                    'flex h-9 items-center rounded-md px-3 text-label-md transition-colors',
                    active
                      ? 'bg-primary-soft text-primary'
                      : 'text-muted hover:bg-background hover:text-on-surface',
                  )}
                >
                  {label}
                </Link>
              );
            })}
          </nav>
        </div>

        <DropdownMenu.Root modal={false}>
          <DropdownMenu.Trigger
            aria-label={`Account menu for ${user.name}`}
            className="flex size-11 items-center justify-center rounded-full md:size-10"
          >
            <Avatar name={user.name} />
          </DropdownMenu.Trigger>
          <MenuContent align="end">
            <DropdownMenu.Label className="px-3 py-2">
              <span className="block text-label-md">{user.name}</span>
              <span className="text-label-sm text-muted">{roleLabels[user.role]}</span>
            </DropdownMenu.Label>
            <DropdownMenu.Separator className="my-1 h-px bg-border" />
            {links.map(({ href, label }) => (
              <MenuItem key={href} asChild className="md:hidden">
                <Link href={href}>{label}</Link>
              </MenuItem>
            ))}
            <MenuItem
              onSelect={() => logout().catch((error) => toast.error(error.message))}
            >
              Log out
            </MenuItem>
          </MenuContent>
        </DropdownMenu.Root>
      </div>
    </header>
  );
}
