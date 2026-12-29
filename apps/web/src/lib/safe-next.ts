export const HOME = '/tasks';

/** Only accepts paths inside this app, so a login link can't lead to another site. */
export function safeNext(value: string | null | undefined): string {
  if (!value?.startsWith('/')) return HOME;
  const base = 'http://internal';
  try {
    const url = new URL(value, base);
    if (url.origin !== base || url.pathname.startsWith('//')) return HOME;
    return url.pathname + url.search;
  } catch {
    return HOME;
  }
}
