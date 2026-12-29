import clsx from 'clsx';
import { Check, ChevronDown } from 'lucide-react';
import { DropdownMenu } from 'radix-ui';
import type { ComponentProps, ReactNode } from 'react';

const item =
  'flex min-h-11 w-full items-center gap-2 rounded-md px-3 text-body-md outline-none select-none data-highlighted:bg-background md:min-h-9';

export function MenuContent({
  children,
  align = 'start',
}: ComponentProps<typeof DropdownMenu.Content>) {
  return (
    <DropdownMenu.Portal>
      <DropdownMenu.Content
        align={align}
        sideOffset={4}
        collisionPadding={16}
        className="z-30 max-h-[min(24rem,var(--radix-dropdown-menu-content-available-height))] min-w-44 overflow-y-auto rounded-md border border-border bg-surface p-1 shadow-menu"
      >
        {children}
      </DropdownMenu.Content>
    </DropdownMenu.Portal>
  );
}

export function MenuItem({
  danger,
  className,
  ...props
}: ComponentProps<typeof DropdownMenu.Item> & { danger?: boolean }) {
  return (
    <DropdownMenu.Item
      className={clsx(item, danger && 'text-error', className)}
      {...props}
    />
  );
}

const indicator = (
  <span className="flex size-4 shrink-0 items-center text-primary">
    <DropdownMenu.ItemIndicator>
      <Check size={16} aria-hidden />
    </DropdownMenu.ItemIndicator>
  </span>
);

interface Option<T extends string> {
  value: T;
  label: ReactNode;
}

export const filterTrigger = (active: boolean) =>
  clsx(
    'inline-flex h-10 items-center gap-1 rounded-md border px-3 text-body-md whitespace-nowrap',
    active
      ? 'border-primary bg-primary-soft font-semibold text-primary'
      : 'border-outline bg-surface hover:bg-background',
  );

/** Several choices. The menu stays open while choosing. */
export function CheckboxMenu<T extends string>(props: {
  label: string;
  options: Option<T>[];
  selected: T[];
  onChange: (selected: T[]) => void;
}) {
  const { label, options, selected, onChange } = props;
  return (
    <DropdownMenu.Root modal={false}>
      <DropdownMenu.Trigger className={filterTrigger(selected.length > 0)}>
        {label}
        <ChevronDown size={18} aria-hidden />
      </DropdownMenu.Trigger>
      <MenuContent>
        {options.map(({ value, label: text }) => (
          <DropdownMenu.CheckboxItem
            key={value}
            className={item}
            checked={selected.includes(value)}
            onSelect={(event) => event.preventDefault()}
            onCheckedChange={(checked) =>
              onChange(
                checked ? [...selected, value] : selected.filter((v) => v !== value),
              )
            }
          >
            {indicator}
            {text}
          </DropdownMenu.CheckboxItem>
        ))}
      </MenuContent>
    </DropdownMenu.Root>
  );
}

/** One choice. */
export function RadioMenu<T extends string>(props: {
  trigger: ReactNode;
  triggerClassName: string;
  triggerLabel?: string;
  options: Option<T>[];
  value: T;
  onChange: (value: T) => void;
  disabled?: boolean;
  align?: 'start' | 'end';
}) {
  return (
    <DropdownMenu.Root modal={false}>
      <DropdownMenu.Trigger
        className={props.triggerClassName}
        aria-label={props.triggerLabel}
        disabled={props.disabled}
      >
        {props.trigger}
        <ChevronDown size={18} aria-hidden />
      </DropdownMenu.Trigger>
      <MenuContent align={props.align}>
        <DropdownMenu.RadioGroup
          value={props.value}
          onValueChange={(value) => props.onChange(value as T)}
        >
          {props.options.map(({ value, label }) => (
            <DropdownMenu.RadioItem key={value} value={value} className={item}>
              {indicator}
              {label}
            </DropdownMenu.RadioItem>
          ))}
        </DropdownMenu.RadioGroup>
      </MenuContent>
    </DropdownMenu.Root>
  );
}
