const BASE = '/api/v1';

export class ApiError extends Error {
  constructor(
    message: string,
    /** 0 means the server could not be reached. */
    readonly status: number,
    readonly fieldErrors: Record<string, string[]> = {},
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

const offline = () =>
  new ApiError("The server can't be reached. Check your connection and try again.", 0);

async function send(path: string, init: RequestInit): Promise<Response> {
  try {
    return await fetch(BASE + path, init);
  } catch {
    throw offline();
  }
}

async function toError(response: Response): Promise<ApiError> {
  const body = await response.json().catch(() => null);
  const message = body?.message ?? 'Something went wrong. Try again.';
  return new ApiError(message, response.status, body?.errors);
}

let refreshing: Promise<boolean> | null = null;

/** Parallel requests that all get a 401 share a single refresh. */
function refreshSession(): Promise<boolean> {
  refreshing ??= send('/auth/refresh', { method: 'POST' })
    .then(async (response) => {
      if (response.ok) return true;
      if (response.status === 401) return false;
      // The session may still be fine, so this must not look like a logout.
      throw await toError(response);
    })
    .finally(() => {
      refreshing = null;
    });
  return refreshing;
}

/** These answer 401 for reasons a refresh can't fix. */
const NO_REFRESH = ['/auth/login', '/auth/register', '/auth/logout'];

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  const init: RequestInit = {
    method,
    headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  };
  let response = await send(path, init);
  if (response.status === 401 && !NO_REFRESH.includes(path) && (await refreshSession())) {
    response = await send(path, init);
  }
  if (!response.ok) throw await toError(response);
  return (response.status === 204 ? undefined : await response.json()) as T;
}

export const api = {
  get: <T>(path: string) => request<T>('GET', path),
  post: <T>(path: string, body?: unknown) => request<T>('POST', path, body),
  patch: <T>(path: string, body: unknown) => request<T>('PATCH', path, body),
  delete: (path: string) => request<void>('DELETE', path),
};
