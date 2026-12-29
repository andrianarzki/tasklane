'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import type { ReactNode } from 'react';
import {
  type Path,
  useForm,
  type UseFormReturn,
  type FieldValues,
} from 'react-hook-form';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { FormError, PasswordField, TextField } from '@/components/ui/field';
import { ApiError } from '@/lib/api';
import { safeNext } from '@/lib/safe-next';
import { useAuthActions } from './session';

const email = z.string().trim().pipe(z.email('Enter a valid email address.'));

export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Enter your password.'),
});

export const registerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, 'Enter your full name.')
      .max(100, 'Use at most 100 characters.'),
    email,
    password: z
      .string()
      .min(8, 'Use at least 8 characters.')
      .max(128, 'Use at most 128 characters.'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ['confirmPassword'],
    message: "Passwords don't match.",
  });

function showError<T extends FieldValues>(form: UseFormReturn<T>, error: unknown) {
  const { message, fieldErrors } =
    error instanceof ApiError
      ? error
      : { message: 'Something went wrong. Try again.', fieldErrors: {} };
  const known = Object.entries(fieldErrors).filter(([name]) => name in form.getValues());
  known.forEach(([name, [text]]) => form.setError(name as Path<T>, { message: text }));
  if (known.length === 0) form.setError('root', { message });
}

function AuthCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-6 px-4 py-8">
      <p className="text-headline-md">Tasklane</p>
      <div className="w-full max-w-[400px] rounded-lg border border-border bg-surface p-6">
        <h1 className="mb-6 text-headline-lg">{title}</h1>
        {children}
      </div>
    </main>
  );
}

const formClass = 'flex flex-col gap-5';
const link = 'font-semibold text-primary hover:underline';

/** Keeps the return path when switching between the two forms. */
function useNext() {
  const next = safeNext(useSearchParams().get('next'));
  return { next, query: `?next=${encodeURIComponent(next)}` };
}

export function LoginForm() {
  const router = useRouter();
  const { next, query } = useNext();
  const { login } = useAuthActions();
  const form = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });
  const { errors, isSubmitting } = form.formState;

  const submit = form.handleSubmit(async (values) => {
    try {
      await login(values);
      router.replace(next);
    } catch (error) {
      showError(form, error);
    }
  });

  return (
    <AuthCard title="Log in">
      <form method="post" noValidate onSubmit={submit} className={formClass}>
        {errors.root && <FormError>{errors.root.message}</FormError>}
        <TextField
          label="Email"
          type="email"
          autoComplete="email"
          error={errors.email?.message}
          {...form.register('email')}
        />
        <PasswordField
          label="Password"
          autoComplete="current-password"
          error={errors.password?.message}
          {...form.register('password')}
        />
        <Button type="submit" loading={isSubmitting}>
          Log in
        </Button>
        <p className="text-center text-muted">
          No account yet?{' '}
          <Link href={`/register${query}`} className={link}>
            Create an account
          </Link>
        </p>
      </form>
    </AuthCard>
  );
}

export function RegisterForm() {
  const router = useRouter();
  const { next, query } = useNext();
  const { register } = useAuthActions();
  const form = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: '', email: '', password: '', confirmPassword: '' },
  });
  const { errors, isSubmitting } = form.formState;

  const submit = form.handleSubmit(async ({ name, email, password }) => {
    try {
      await register({ name, email, password });
      router.replace(next);
    } catch (error) {
      showError(form, error);
    }
  });

  return (
    <AuthCard title="Create an account">
      <form method="post" noValidate onSubmit={submit} className={formClass}>
        {errors.root && <FormError>{errors.root.message}</FormError>}
        <TextField
          label="Full name"
          autoComplete="name"
          error={errors.name?.message}
          {...form.register('name')}
        />
        <TextField
          label="Email"
          type="email"
          autoComplete="email"
          error={errors.email?.message}
          {...form.register('email')}
        />
        <PasswordField
          label="Password"
          autoComplete="new-password"
          hint="At least 8 characters"
          error={errors.password?.message}
          {...form.register('password')}
        />
        <PasswordField
          label="Confirm password"
          autoComplete="new-password"
          error={errors.confirmPassword?.message}
          {...form.register('confirmPassword')}
        />
        <Button type="submit" loading={isSubmitting}>
          Create account
        </Button>
        <p className="text-center text-muted">
          Already have an account?{' '}
          <Link href={`/login${query}`} className={link}>
            Log in
          </Link>
        </p>
      </form>
    </AuthCard>
  );
}
