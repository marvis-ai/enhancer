export const HN_ORIGIN = 'https://news.ycombinator.com';

export function safeWebUrl(value: string, base = HN_ORIGIN): string {
  if (!value.trim()) return '';
  try {
    const url = new URL(value, base);
    return ['https:', 'http:'].includes(url.protocol) && !url.username && !url.password ? url.href : '';
  } catch { return ''; }
}

export function nativeUrl(value: string, expectedPath?: string, base = HN_ORIGIN): string {
  const safe = safeWebUrl(value, base);
  if (!safe) return '';
  const url = new URL(safe);
  return url.origin === HN_ORIGIN && (!expectedPath || url.pathname === expectedPath) ? safe : '';
}

export function loginUrl(location: Pick<Location, 'pathname' | 'search'>) {
  return HN_ORIGIN + '/login?' + new URLSearchParams({ goto: location.pathname + location.search });
}
