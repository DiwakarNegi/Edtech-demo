// Hand-rolled, locale-independent formatters so server and client output
// always match (no Intl locale drift between environments).

const MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

const WEEKDAYS = [
  "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday",
];

/** "26 Jun" */
export function shortDate(d: Date): string {
  return `${d.getDate()} ${MONTHS[d.getMonth()]}`;
}

/** "Jun" */
export function monthShort(d: Date): string {
  return MONTHS[d.getMonth()];
}

/** "Thursday, 2 July 2026" (short month kept for chart tooltips). */
export function longDate(d: Date): string {
  return `${WEEKDAYS[d.getDay()]}, ${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

/** Indian-system digit grouping: 1,23,456. */
export function formatInt(n: number): string {
  const sign = n < 0 ? "-" : "";
  const s = String(Math.round(Math.abs(n)));
  if (s.length <= 3) return sign + s;
  const head = s.slice(0, -3);
  const tail = s.slice(-3);
  return sign + head.replace(/\B(?=(\d{2})+(?!\d))/g, ",") + "," + tail;
}

/** 4,860 min → "81h" / "81.5h"; short study-time label. */
export function formatMinutes(min: number): string {
  if (min < 60) return `${min}m`;
  const h = min / 60;
  return h >= 20 ? `${Math.round(h)}h` : `${Math.round(h * 10) / 10}h`;
}

/** Signed delta text: "+12%" / "-3.4%". */
export function signed(n: number, unit = ""): string {
  const rounded = Math.round(n * 10) / 10;
  return `${rounded > 0 ? "+" : ""}${rounded}${unit}`;
}

/** "Friday" for getDay() index 5. */
export function weekdayName(i: number): string {
  return WEEKDAYS[i];
}

/** "today" / "yesterday" / "5 days ago" */
export function daysAgoLabel(days: number): string {
  if (days <= 0) return "today";
  if (days === 1) return "yesterday";
  return `${days} days ago`;
}

export function initials(name: string): string {
  return name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}
