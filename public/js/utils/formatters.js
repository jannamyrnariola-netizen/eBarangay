// Display formatting with Intl, tuned for the Philippines.
const pesoFormat = new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' });
const dateFormat = new Intl.DateTimeFormat('en-PH', { dateStyle: 'long' });
const dateTimeFormat = new Intl.DateTimeFormat('en-PH', { dateStyle: 'medium', timeStyle: 'short' });

/** Turns MySQL strings ('YYYY-MM-DD' or 'YYYY-MM-DD HH:MM:SS') into local Date objects. */
export function parseDbDate(value) {
  if (!value) return null;
  if (value instanceof Date) return value;
  const date = /^\d{4}-\d{2}-\d{2}$/.test(value)
    ? new Date(`${value}T00:00:00`)
    : new Date(String(value).replace(' ', 'T'));
  return Number.isNaN(date.getTime()) ? null : date;
}

export const formatPeso = (amount) => pesoFormat.format(Number(amount) || 0);

export function formatDate(value) {
  const date = parseDbDate(value);
  return date ? dateFormat.format(date) : '-';
}

export function formatDateTime(value) {
  const date = parseDbDate(value);
  return date ? dateTimeFormat.format(date) : '-';
}
