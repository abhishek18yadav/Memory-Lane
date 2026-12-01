const DATE_KEY = /^\d{4}-\d{2}-\d{2}$/;

/** True when the value is a real calendar date in "YYYY-MM-DD" form. */
export function isValidDateKey(value) {
  if (typeof value !== 'string' || !DATE_KEY.test(value)) return false;
  const [y, m, d] = value.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

/**
 * Dates are the writer's local day, but the server may sit in another timezone.
 * We compare against "today" in UTC+14 (the furthest-ahead timezone on Earth) so
 * nobody is blocked from writing today's page, while real future dates are rejected.
 */
export function isFutureDateKey(value) {
  const latestToday = new Date(Date.now() + 14 * 60 * 60 * 1000).toISOString().slice(0, 10);
  return value > latestToday;
}
