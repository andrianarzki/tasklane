import { beforeEach, describe, expect, it, vi } from 'vitest';
import { api } from './api';

const json = (status: number, body: unknown = {}) =>
  new Response(status === 204 ? null : JSON.stringify(body), { status });
const fetchMock = vi.fn<(url: string) => Promise<Response>>();

describe('api', () => {
  beforeEach(() => {
    fetchMock.mockReset();
    vi.stubGlobal('fetch', fetchMock);
  });

  it('refreshes once for parallel requests and repeats them', async () => {
    let refreshed = false;
    fetchMock.mockImplementation(async (url) => {
      if (url.endsWith('/auth/refresh')) {
        refreshed = true;
        return json(204);
      }
      return refreshed ? json(200, { ok: true }) : json(401);
    });
    const results = await Promise.all([api.get('/tasks'), api.get('/users/options')]);
    expect(results).toEqual([{ ok: true }, { ok: true }]);
    const refreshes = fetchMock.mock.calls.filter(([url]) =>
      url.endsWith('/auth/refresh'),
    );
    expect(refreshes).toHaveLength(1);
  });

  it('reports 401 when the session is over', async () => {
    fetchMock.mockImplementation(async () =>
      json(401, { message: 'Log in to continue.' }),
    );
    await expect(api.get('/tasks')).rejects.toMatchObject({ status: 401 });
  });

  it('does not report a logout when the refresh itself fails', async () => {
    fetchMock.mockImplementation(async (url) =>
      json(url.endsWith('/auth/refresh') ? 503 : 401),
    );
    await expect(api.get('/tasks')).rejects.toMatchObject({ status: 503 });
  });

  it('passes on field errors and does not refresh after a failed login', async () => {
    fetchMock.mockImplementation(async () =>
      json(401, { message: 'Nope', errors: { email: ['Wrong'] } }),
    );
    await expect(api.post('/auth/login', {})).rejects.toMatchObject({
      message: 'Nope',
      fieldErrors: { email: ['Wrong'] },
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
