// Shared by the dashboard (StorePerformance) and the Analytics page: Melbourne-time date ranges,
// AUD money and the plain-words comparison text, so both pages read the same way.

export const TZ = 'Australia/Melbourne';
export const RANGES = [
  { key: 'today', label: 'Today' },
  { key: 'yesterday', label: 'Yesterday' },
  { key: '7d', label: '7 days' },
  { key: '30d', label: '30 days' },
  { key: 'custom', label: 'Custom' },
];
export const card = 'bg-white border border-slate-200 rounded-[20px] shadow-[0_4px_20px_rgba(0,0,0,0.015)]';

export const melbourneToday = () => new Intl.DateTimeFormat('en-CA', { timeZone: TZ }).format(new Date());
export const clock = (iso) => new Date(iso).toLocaleTimeString('en-AU', { hour: 'numeric', minute: '2-digit', timeZone: TZ });
export const shortDate = (ymd) => new Date(`${ymd}T12:00:00Z`).toLocaleDateString('en-AU', { day: 'numeric', month: 'short' });
export const num = (n) => new Intl.NumberFormat('en-AU').format(n || 0);
// Store figures are all AUD; no "AUD" suffix, so large amounts stay on one line in the cards
const aud = new Intl.NumberFormat('en-AU', { style: 'currency', currency: 'AUD' });
export const money = (v) => aud.format(Number(v || 0));

/** What the % change is compared with, in plain words. */
export function comparedWith(range) {
  if (!range) return '';
  const endsNow = range.toDate === melbourneToday() && range.key !== 'yesterday';
  if (range.key === 'today') return `vs yesterday until ${clock(range.to)}`;
  if (range.key === 'yesterday') return 'vs the day before';
  const span = range.days === 1 ? 'day' : `${range.days} days`;
  return `vs previous ${span}${endsNow ? ` until ${clock(range.to)}` : ''}`;
}

export function rangeTitle(range) {
  if (!range) return '';
  if (range.key === 'today') return 'Today';
  if (range.key === 'yesterday') return 'Yesterday';
  return range.fromDate === range.toDate ? shortDate(range.fromDate) : `${shortDate(range.fromDate)} – ${shortDate(range.toDate)}`;
}
