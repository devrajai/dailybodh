// Calendar helpers shared by the app. All user-facing dates use DD/MM/YY
// (or the browser's explicit labels) and are computed in the devotee's city
// time zone — never in UTC.

const pad2 = (n: number) => String(n).padStart(2, '0');

/**
 * Today's date as YYYY-MM-DD in the given time zone offset (minutes east of UTC).
 * Without an offset the browser's local calendar date is used.
 * Never use `toISOString().slice(0, 10)` for "today": in IST that flips the day
 * at 05:30 AM instead of midnight.
 */
export function localDateStr(now: Date = new Date(), tzOffsetMin?: number): string {
  if (typeof tzOffsetMin === 'number' && Number.isFinite(tzOffsetMin)) {
    const shifted = new Date(now.getTime() + tzOffsetMin * 60000);
    return `${shifted.getUTCFullYear()}-${pad2(shifted.getUTCMonth() + 1)}-${pad2(shifted.getUTCDate())}`;
  }
  return `${now.getFullYear()}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())}`;
}

/** Add (or subtract) whole days to/from a YYYY-MM-DD string, time-zone free. */
export function shiftDateStr(dateStr: string, days: number): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const ms = Date.UTC(y, (m || 1) - 1, d || 1) + days * 86400000;
  const dt = new Date(ms);
  return `${dt.getUTCFullYear()}-${pad2(dt.getUTCMonth() + 1)}-${pad2(dt.getUTCDate())}`;
}

/** Display a YYYY-MM-DD date as DD/MM/YY. */
export function formatDateDDMMYY(dateStr: string): string {
  const parts = dateStr.split('-');
  if (parts.length !== 3) return dateStr;
  const [y, m, d] = parts;
  return `${pad2(Number(d))}/${pad2(Number(m))}/${y.slice(-2)}`;
}

/** Display a Date object as DD/MM/YY in a given time zone offset (optional). */
export function formatDateObjDDMMYY(date: Date, tzOffsetMin?: number): string {
  const d = typeof tzOffsetMin === 'number' ? new Date(date.getTime() + tzOffsetMin * 60000) : date;
  const dd = typeof tzOffsetMin === 'number' ? d.getUTCDate() : d.getDate();
  const mm = (typeof tzOffsetMin === 'number' ? d.getUTCMonth() : d.getMonth()) + 1;
  const yy = String(typeof tzOffsetMin === 'number' ? d.getUTCFullYear() : d.getFullYear()).slice(-2);
  return `${pad2(dd)}/${pad2(mm)}/${yy}`;
}

/** True when a YYYY-MM-DD string is a real calendar date (used for URL/date guards). */
export function isValidDateStr(dateStr: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(dateStr) && !Number.isNaN(Date.parse(`${dateStr}T00:00:00Z`));
}
