import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { EVENT_NAMES, type EventName, type Page, type StoredEvent } from '@/lib/types';

export const EVENTS_PAGE_SIZE = 10;

export interface EventFilters {
  name: EventName | '';
  userId: string;
  /** Local calendar days, YYYY-MM-DD, both inclusive. */
  from: string;
  to: string;
  page: number;
}

export const noEventFilters: EventFilters = {
  name: '',
  userId: '',
  from: '',
  to: '',
  page: 1,
};

const isDay = (value: string | null): value is string =>
  /^\d{4}-\d{2}-\d{2}$/.test(value ?? '') && !Number.isNaN(Date.parse(value!));

export function parseEventFilters(params: URLSearchParams): EventFilters {
  const name = params.get('name') as EventName;
  const userId = params.get('userId') ?? '';
  const from = params.get('from');
  const to = params.get('to');
  const page = Number(params.get('page'));
  return {
    name: EVENT_NAMES.includes(name) ? name : '',
    userId: /^[0-9a-f-]{36}$/i.test(userId) ? userId : '',
    from: isDay(from) ? from : '',
    to: isDay(to) ? to : '',
    page: Number.isInteger(page) && page > 0 && page <= 100_000 ? page : 1,
  };
}

/** Turns local days into exact moments. The end is the start of the following day. */
export function toEventQuery(filters: EventFilters): URLSearchParams {
  const params = new URLSearchParams({
    page: String(filters.page),
    limit: String(EVENTS_PAGE_SIZE),
  });
  if (filters.name) params.set('name', filters.name);
  if (filters.userId) params.set('userId', filters.userId);
  if (filters.from)
    params.set('from', new Date(`${filters.from}T00:00:00`).toISOString());
  if (filters.to) {
    const end = new Date(`${filters.to}T00:00:00`);
    end.setDate(end.getDate() + 1);
    params.set('to', end.toISOString());
  }
  return params;
}

export const eventsKey = ['events'];

export const useEvents = (filters: EventFilters) =>
  useQuery({
    queryKey: [...eventsKey, filters],
    queryFn: () => api.get<Page<StoredEvent>>(`/events?${toEventQuery(filters)}`),
    placeholderData: keepPreviousData,
  });
