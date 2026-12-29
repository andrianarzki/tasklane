import clsx from 'clsx';
import { ChevronDown, CircleAlert, Eye, EyeOff } from 'lucide-react';
import { type ComponentProps, type ReactNode, useId, useState } from 'react';

const control =
  'w-full rounded-md border bg-surface px-3 text-body-lg text-on-surface placeholder:text-muted disabled:opacity-60 md:text-body-md';
const borderFor = (error?: string) => (error ? 'border-error' : 'border-outline');

interface FieldProps {
  label: string;
  error?: string;
  hint?: string;
}

function useField({ error, hint }: { error?: string; hint?: string }) {
  const id = useId();
  const messageId = `${id}-message`;
  return {
    id,
    messageId,
    aria: {
      id,
      'aria-invalid': error ? true : undefined,
      'aria-describedby': error || hint ? messageId : undefined,
    },
  };
}

function Field({
  id,
  messageId,
  label,
  error,
  hint,
  required,
  children,
}: FieldProps & {
  id: string;
  messageId: string;
  required?: boolean;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-label-md">
        {label}
        {required && (
          <span className="text-error" aria-hidden>
            {' '}
            *
          </span>
        )}
      </label>
      {children}
      {error ? (
        <p id={messageId} className="flex items-center gap-1 text-label-sm text-error">
          <CircleAlert size={16} aria-hidden className="shrink-0" />
          {error}
        </p>
      ) : (
        hint && (
          <p id={messageId} className="text-label-sm text-muted">
            {hint}
          </p>
        )
      )}
    </div>
  );
}

export function TextField({
  label,
  error,
  hint,
  className,
  ...props
}: FieldProps & ComponentProps<'input'>) {
  const { aria, ...ids } = useField({ error, hint });
  return (
    <Field {...ids} label={label} error={error} hint={hint} required={props.required}>
      <input
        {...props}
        {...aria}
        required={undefined}
        aria-required={props.required}
        className={clsx(control, borderFor(error), 'h-11 md:h-10', className)}
      />
    </Field>
  );
}

export function PasswordField({
  label,
  error,
  hint,
  ...props
}: FieldProps & ComponentProps<'input'>) {
  const { aria, ...ids } = useField({ error, hint });
  const [visible, setVisible] = useState(false);
  const Icon = visible ? EyeOff : Eye;
  return (
    <Field {...ids} label={label} error={error} hint={hint}>
      <div className="relative">
        <input
          {...props}
          {...aria}
          type={visible ? 'text' : 'password'}
          className={clsx(control, borderFor(error), 'h-11 pr-11 md:h-10')}
        />
        <button
          type="button"
          onClick={() => setVisible(!visible)}
          aria-label={`${visible ? 'Hide' : 'Show'} ${label.toLowerCase()}`}
          className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-md text-muted hover:text-on-surface"
        >
          <Icon size={20} strokeWidth={1.5} aria-hidden />
        </button>
      </div>
    </Field>
  );
}

export function TextAreaField({
  label,
  error,
  hint,
  ...props
}: FieldProps & ComponentProps<'textarea'>) {
  const { aria, ...ids } = useField({ error, hint });
  return (
    <Field {...ids} label={label} error={error} hint={hint}>
      <textarea
        rows={3}
        {...props}
        {...aria}
        className={clsx(control, borderFor(error), 'min-h-20 py-2')}
      />
    </Field>
  );
}

export function SelectField({
  label,
  error,
  hint,
  children,
  ...props
}: FieldProps & ComponentProps<'select'>) {
  const { aria, ...ids } = useField({ error, hint });
  return (
    <Field {...ids} label={label} error={error} hint={hint}>
      <div className="relative">
        <select
          {...props}
          {...aria}
          className={clsx(
            control,
            borderFor(error),
            'h-11 appearance-none pr-10 md:h-10',
          )}
        >
          {children}
        </select>
        <ChevronDown
          size={18}
          aria-hidden
          className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-muted"
        />
      </div>
    </Field>
  );
}

export function FormError({ children }: { children: ReactNode }) {
  return (
    <div
      role="alert"
      className="flex items-start gap-2 rounded-md bg-error-soft px-4 py-3 text-error"
    >
      <CircleAlert size={20} strokeWidth={1.5} aria-hidden className="shrink-0" />
      <span>{children}</span>
    </div>
  );
}
