/** Formatiranje datuma i vremena na hrvatskom (Europe/Zagreb). */
const TZ = 'Europe/Zagreb';

export const fmtDate = (d: Date) =>
  new Intl.DateTimeFormat('hr-HR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: TZ }).format(d);

export const fmtDateShort = (d: Date) =>
  new Intl.DateTimeFormat('hr-HR', { day: 'numeric', month: 'short', timeZone: TZ }).format(d);

export const fmtTime = (d: Date) =>
  new Intl.DateTimeFormat('hr-HR', { hour: '2-digit', minute: '2-digit', timeZone: TZ }).format(d);

export const fmtDay = (d: Date) => new Intl.DateTimeFormat('hr-HR', { day: '2-digit', timeZone: TZ }).format(d);
export const fmtMonth = (d: Date) =>
  new Intl.DateTimeFormat('hr-HR', { month: 'short', timeZone: TZ }).format(d).replace('.', '');

/** Hrvatska množina: 1 klub, 2 kluba, 5 klubova. */
export function plural(n: number, one: string, few: string, many: string): string {
  const m10 = n % 10, m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return one;
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few;
  return many;
}

/** Dani u tjednu redom za sortiranje rasporeda treninga. */
export const DAYS = ['ponedjeljak', 'utorak', 'srijeda', 'četvrtak', 'petak', 'subota', 'nedjelja'] as const;
