const pad = (n) => String(n).padStart(2, '0');

/** Local calendar day as "YYYY-MM-DD" (never uses UTC, so no off-by-one days). */
export function toDateKey(date = new Date()) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function fromDateKey(key) {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function formatLongDate(key) {
  return fromDateKey(key).toLocaleDateString(undefined, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export function formatParts(key) {
  const date = fromDateKey(key);
  return {
    day: date.getDate(),
    weekday: date.toLocaleDateString(undefined, { weekday: 'long' }),
    monthYear: date.toLocaleDateString(undefined, { month: 'long', year: 'numeric' }),
  };
}
