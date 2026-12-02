/**
 * Gradi interni URL uz poštivanje `base` postavke (GitHub Pages pod-putanja).
 * Uvijek koristiti umjesto hardkodiranih "/..." poveznica.
 */
const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');

export function url(path = '/'): string {
  if (/^(https?:|mailto:|tel:|#)/.test(path)) return path;
  const clean = path.startsWith('/') ? path : `/${path}`;
  return `${BASE}${clean}`;
}

/** Apsolutni URL (canonical, Open Graph, JSON-LD). */
export function absoluteUrl(path: string, site: URL | undefined): string {
  if (/^https?:/.test(path)) return path;
  return new URL(url(path), site ?? 'https://zsugds.hr').href;
}
