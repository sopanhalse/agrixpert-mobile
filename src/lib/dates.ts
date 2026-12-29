/** Dates sent to the API are plain calendar days (YYYY-MM-DD) in Indian time, as the server checks. */
export function toIsoDate(date: Date): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
  return parts; // en-CA formats as YYYY-MM-DD
}

export function todayIso(): string {
  return toIsoDate(new Date());
}

/** Parses YYYY-MM-DD as local noon, which avoids the date shifting when shown in a picker. */
export function fromIsoDate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d, 12);
}

// Marathi defaults to Devanagari digits; -u-nu-latn keeps 0-9 like the rest of the app.
const DATE_LOCALES: Record<string, string> = { hi: 'hi-IN', mr: 'mr-IN-u-nu-latn' };

/** A calendar day (YYYY-MM-DD) or a moment (ISO timestamp, shown as its day in India). */
export function formatDate(iso: string, language: string): string {
  const day = iso.length > 10 ? toIsoDate(new Date(iso)) : iso;
  return fromIsoDate(day).toLocaleDateString(DATE_LOCALES[language] ?? 'en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

/** "09:00" or "09:00:00" as a clock time in the app language. */
export function formatTime(time: string, language: string): string {
  const [h, m] = time.split(':').map(Number);
  return new Date(2024, 0, 1, h, m).toLocaleTimeString(DATE_LOCALES[language] ?? 'en-IN', {
    hour: 'numeric',
    minute: '2-digit',
  });
}

/** Name of a weekday, 1 = Monday to 7 = Sunday. */
export function weekdayName(weekday: number, language: string, style: 'long' | 'short' = 'long'): string {
  // 1 January 2024 was a Monday.
  return new Date(2024, 0, weekday, 12).toLocaleDateString(DATE_LOCALES[language] ?? 'en-IN', { weekday: style });
}

/** Weekday and time in India, e.g. "Monday, 9:00 am". */
export function formatWeekdayTime(iso: string, language: string): string {
  return new Date(iso).toLocaleString(DATE_LOCALES[language] ?? 'en-IN', {
    weekday: 'long',
    hour: 'numeric',
    minute: '2-digit',
    timeZone: 'Asia/Kolkata',
  });
}
