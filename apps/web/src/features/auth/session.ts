import { useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { tracker } from '@/lib/tracker';
import type { User } from '@/lib/types';

const sessionKey = ['session'];

export const useSession = () =>
  useQuery({
    queryKey: sessionKey,
    queryFn: () => api.get<User>('/auth/me'),
    staleTime: 60_000,
  });

export function useAuthActions() {
  const queryClient = useQueryClient();

  async function start(path: string, body: object) {
    // Events so far belong to an anonymous visitor, so send them before signing in.
    await tracker.flush();
    const user = await api.post<User>(path, body);
    queryClient.clear();
    queryClient.setQueryData(sessionKey, user);
  }

  return {
    async login(body: { email: string; password: string }) {
      await start('/auth/login', body);
      tracker.track('user_logged_in', { method: 'password' });
    },
    async register(body: { name: string; email: string; password: string }) {
      await start('/auth/register', body);
      tracker.track('user_registered');
    },
    async logout() {
      tracker.track('user_logged_out');
      // The event needs the session to be linked to this person.
      await tracker.flush();
      await api.post('/auth/logout');
      // A full load drops everything this person had in memory.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.assign('/login');
    },
  };
}
