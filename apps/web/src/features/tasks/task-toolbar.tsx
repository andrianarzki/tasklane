'use client';

import { ArrowDown, ArrowUp, Search, SlidersHorizontal, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { SelectField } from '@/components/ui/field';
import { CheckboxMenu, filterTrigger, RadioMenu } from '@/components/ui/menu';
import { plural } from '@/lib/format';
import { PRIORITIES, priorityLabels, STATUSES, statusLabels } from '@/lib/types';
import {
  countFilters,
  defaultFilters,
  type SortField,
  SORTS,
  type TaskFilters,
  UNASSIGNED,
} from './filters';
import { usePeople } from './queries';

const SEARCH_DELAY_MS = 350;

interface ToolbarProps {
  filters: TaskFilters;
  total?: number;
  onChange: (change: Partial<TaskFilters>) => void;
  onClear: () => void;
}

const toOptions = <T extends string>(values: readonly T[], labels: Record<T, string>) =>
  values.map((value) => ({ value, label: labels[value] }));
const statusOptions = toOptions(STATUSES, statusLabels);
const priorityOptions = toOptions(PRIORITIES, priorityLabels);
const sortOptions = toOptions(Object.keys(SORTS) as SortField[], SORTS);

function SearchField({
  value,
  onChange,
}: {
  value: string;
  onChange: (text: string) => void;
}) {
  const [text, setText] = useState(value);
  const [applied, setApplied] = useState(value);

  // Follow changes made elsewhere, such as "Clear all" or the back button.
  if (value !== applied) {
    setApplied(value);
    if (text.trim() !== value) setText(value);
  }

  useEffect(() => {
    if (text.trim() === value) return;
    const timer = setTimeout(() => onChange(text.trim()), SEARCH_DELAY_MS);
    return () => clearTimeout(timer);
  }, [text, value, onChange]);

  return (
    <div className="relative w-full md:w-[280px]">
      <Search
        size={20}
        strokeWidth={1.5}
        aria-hidden
        className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted"
      />
      <input
        type="search"
        aria-label="Search tasks"
        placeholder="Search tasks"
        maxLength={100}
        value={text}
        onChange={(event) => setText(event.target.value)}
        className="h-11 w-full rounded-md border border-outline bg-surface pr-3 pl-10 text-body-lg placeholder:text-muted md:h-10 md:text-body-md"
      />
    </div>
  );
}

export function TaskToolbar({ filters, total, onChange, onClear }: ToolbarProps) {
  const people = usePeople();
  const [sheetOpen, setSheetOpen] = useState(false);
  const active = countFilters(filters);
  const assigneeOptions = [
    { value: '', label: 'Everyone' },
    { value: UNASSIGNED, label: 'Unassigned' },
    ...(people.data ?? []).map(({ id, name }) => ({ value: id, label: name })),
  ];
  const assigneeName =
    assigneeOptions.find(({ value }) => value === filters.assigneeId)?.label ??
    'Assignee';
  const descending = filters.sortOrder === 'desc';
  const SortIcon = descending ? ArrowDown : ArrowUp;

  const chips = [
    ...filters.status.map((value) => ({
      label: statusLabels[value],
      remove: () => onChange({ status: filters.status.filter((v) => v !== value) }),
    })),
    ...filters.priority.map((value) => ({
      label: priorityLabels[value],
      remove: () => onChange({ priority: filters.priority.filter((v) => v !== value) }),
    })),
    ...(filters.assigneeId
      ? [{ label: assigneeName, remove: () => onChange({ assigneeId: '' }) }]
      : []),
  ];

  return (
    <section aria-label="Task filters" className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <SearchField value={filters.search} onChange={(search) => onChange({ search })} />

        <button
          type="button"
          onClick={() => setSheetOpen(true)}
          className="inline-flex h-11 items-center gap-2 rounded-md border border-outline bg-surface px-4 text-label-md md:hidden"
        >
          <SlidersHorizontal size={20} strokeWidth={1.5} aria-hidden />
          Filters
          {active > 0 && (
            <span className="flex size-5 items-center justify-center rounded-full bg-primary-soft text-label-sm text-primary">
              {active}
            </span>
          )}
        </button>

        <div className="hidden flex-1 flex-wrap items-center gap-2 md:flex">
          <CheckboxMenu
            label="Status"
            options={statusOptions}
            selected={filters.status}
            onChange={(status) => onChange({ status })}
          />
          <CheckboxMenu
            label="Priority"
            options={priorityOptions}
            selected={filters.priority}
            onChange={(priority) => onChange({ priority })}
          />
          <RadioMenu
            trigger="Assignee"
            triggerClassName={filterTrigger(filters.assigneeId !== '')}
            options={assigneeOptions}
            value={filters.assigneeId}
            onChange={(assigneeId) => onChange({ assigneeId })}
          />
          <div className="ml-auto flex items-center gap-2">
            <span className="text-muted">Sort</span>
            <RadioMenu
              align="end"
              trigger={<span className="font-semibold">{SORTS[filters.sortBy]}</span>}
              triggerLabel={`Sort by ${SORTS[filters.sortBy]}`}
              triggerClassName={filterTrigger(false)}
              options={sortOptions}
              value={filters.sortBy}
              onChange={(sortBy) => onChange({ sortBy })}
            />
            <button
              type="button"
              aria-label={descending ? 'Sort ascending' : 'Sort descending'}
              onClick={() => onChange({ sortOrder: descending ? 'asc' : 'desc' })}
              className="flex size-10 items-center justify-center rounded-md border border-outline bg-surface hover:bg-background"
            >
              <SortIcon size={18} aria-hidden />
            </button>
          </div>
        </div>
      </div>

      {chips.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          {chips.map(({ label, remove }) => (
            <button
              key={label}
              type="button"
              onClick={remove}
              aria-label={`Remove filter ${label}`}
              className="inline-flex h-7 items-center gap-1.5 rounded-full bg-primary-soft px-3 text-label-sm text-primary"
            >
              {label}
              <X size={14} aria-hidden />
            </button>
          ))}
          <button
            type="button"
            onClick={onClear}
            className="h-7 rounded-md px-2 text-label-sm text-primary hover:underline"
          >
            Clear all
          </button>
        </div>
      )}

      {sheetOpen && (
        <Dialog title="Filters" mobile="sheet" onClose={() => setSheetOpen(false)}>
          <CheckboxGroup
            label="Status"
            options={statusOptions}
            selected={filters.status}
            onChange={(status) => onChange({ status })}
          />
          <CheckboxGroup
            label="Priority"
            options={priorityOptions}
            selected={filters.priority}
            onChange={(priority) => onChange({ priority })}
          />
          <SelectField
            label="Assignee"
            value={filters.assigneeId}
            onChange={(event) => onChange({ assigneeId: event.target.value })}
          >
            {assigneeOptions.map(({ value, label }) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </SelectField>
          <div className="grid grid-cols-2 gap-2">
            <SelectField
              label="Sort by"
              value={filters.sortBy}
              onChange={(event) => onChange({ sortBy: event.target.value as SortField })}
            >
              {sortOptions.map(({ value, label }) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </SelectField>
            <SelectField
              label="Order"
              value={filters.sortOrder}
              onChange={(event) =>
                onChange({ sortOrder: event.target.value as TaskFilters['sortOrder'] })
              }
            >
              <option value="asc">Ascending</option>
              <option value="desc">Descending</option>
            </SelectField>
          </div>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <Button
              variant="secondary"
              onClick={() => onChange({ ...defaultFilters, search: filters.search })}
            >
              Clear filters
            </Button>
            <Button onClick={() => setSheetOpen(false)}>
              {total === undefined ? 'Show tasks' : `Show ${plural(total, 'task')}`}
            </Button>
          </div>
        </Dialog>
      )}
    </section>
  );
}

function CheckboxGroup<T extends string>(props: {
  label: string;
  options: { value: T; label: string }[];
  selected: T[];
  onChange: (selected: T[]) => void;
}) {
  const { label, options, selected, onChange } = props;
  return (
    <fieldset>
      <legend className="mb-1 text-label-md">{label}</legend>
      <div className="grid grid-cols-2">
        {options.map(({ value, label: text }) => (
          <label key={value} className="flex min-h-11 items-center gap-2 text-body-lg">
            <input
              type="checkbox"
              className="size-5 accent-primary"
              checked={selected.includes(value)}
              onChange={(event) =>
                onChange(
                  event.target.checked
                    ? [...selected, value]
                    : selected.filter((v) => v !== value),
                )
              }
            />
            {text}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
