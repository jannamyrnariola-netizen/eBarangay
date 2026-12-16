// Pure business rules for fees and release dates.
const SENIOR_AGE = 60;
const SENIOR_DISCOUNT = 0.2; // 20% senior citizen discount

/** Fee in pesos after the senior citizen discount (age 60+). */
export function computeFee(baseFee, age) {
  const fee = Number(baseFee);
  if (!Number.isFinite(fee) || fee <= 0) return 0;
  const discounted = age !== null && age >= SENIOR_AGE ? fee * (1 - SENIOR_DISCOUNT) : fee;
  return Math.round(discounted * 100) / 100;
}

/** Adds working days (Mon-Fri) to a date. */
export function addBusinessDays(startDate, days) {
  const date = new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate());
  let remaining = days;
  while (remaining > 0) {
    date.setDate(date.getDate() + 1);
    const day = date.getDay();
    if (day !== 0 && day !== 6) remaining -= 1;
  }
  return date;
}

/** Local date as 'YYYY-MM-DD' (avoids toISOString, which shifts to UTC). */
export function toISODate(date) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function computeExpectedReleaseDate(dateRequested, processingDays) {
  return toISODate(addBusinessDays(dateRequested, processingDays));
}
