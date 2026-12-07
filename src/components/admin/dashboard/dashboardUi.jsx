// Shared dashboard / Analytics page pieces: the date range picker, the change badge and the card header.
import { useState } from 'react';
import { ArrowUpRight, ArrowDownRight, CalendarDays } from 'lucide-react';
import { RANGES, melbourneToday } from './dashboardFormat';

/**
 * ▲ / ▼ with % as a small pill; `upIsGood` false for things that should go down (abandoned checkouts).
 * `unit="pts"`: a difference in percentage points (conversion rate), never "New".
 */
export const Change = ({ pct, upIsGood = true, unit = '%' }) => {
  // Fixed height: "New" (no arrow) is exactly as tall as the ▲/▼ badges, so they line up across cards
  const pill = 'inline-flex items-center gap-0.5 h-[22px] rounded-full px-2 align-middle text-[11.5px] font-bold whitespace-nowrap shrink-0';
  if (pct === null || pct === undefined) return <span className={`${pill} bg-slate-100 text-slate-500`}>New</span>;
  if (pct === 0) return <span className={`${pill} bg-slate-100 text-slate-500`}>{unit === 'pts' ? '0 pts' : '0%'}</span>;
  const good = pct > 0 === upIsGood;
  const Icon = pct > 0 ? ArrowUpRight : ArrowDownRight;
  return (
    <span className={`${pill} ${good ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-600'}`}>
      <Icon className="w-3.5 h-3.5" />{Math.abs(pct)}{unit === 'pts' ? ` pt${Math.abs(pct) === 1 ? '' : 's'}` : '%'}
    </span>
  );
};

/** Icon + title + one-line explanation: the same header on every section card. */
export const CardHeader = ({ icon: Icon, tone, title, children }) => (
  <div className="flex items-start gap-3 min-w-0">
    <span className={`h-9 w-9 shrink-0 rounded-xl flex items-center justify-center ${tone}`}><Icon className="h-[18px] w-[18px]" /></span>
    <div className="min-w-0">
      <h3 className="text-[15px] font-bold text-slate-800 leading-tight">{title}</h3>
      <p className="text-[12px] text-slate-400 mt-1 leading-snug">{children}</p>
    </div>
  </div>
);

export const RangePicker = ({ value, onChange }) => {
  const [from, setFrom] = useState(value.from || '');
  const [to, setTo] = useState(value.to || '');
  const today = melbourneToday();
  const valid = from && to && from <= to && to <= today;
  return (
    <div className="flex flex-col items-stretch sm:items-end gap-2 max-w-full min-w-0">
      <div className="inline-flex bg-slate-100 rounded-xl p-1 overflow-x-auto max-w-full" role="tablist" aria-label="Date range">
        {RANGES.map((r) => (
          <button
            key={r.key}
            type="button"
            role="tab"
            aria-selected={value.range === r.key}
            onClick={() => (r.key === 'custom' ? onChange({ ...value, range: 'custom', pending: true }) : onChange({ range: r.key }))}
            className={`px-3.5 py-1.5 rounded-lg text-[12.5px] font-semibold whitespace-nowrap transition-colors ${value.range === r.key ? 'bg-white text-brand-navy shadow-sm' : 'text-slate-500 hover:text-brand-navy'}`}
          >
            {r.label}
          </button>
        ))}
      </div>
      {value.range === 'custom' && (
        <div className="flex items-center gap-2 flex-wrap">
          <CalendarDays className="w-4 h-4 text-slate-400" />
          <input type="date" aria-label="Start date" value={from} max={to || today} onChange={(e) => setFrom(e.target.value)} className="border border-slate-200 rounded-lg px-2 py-1.5 text-[12.5px] text-slate-700" />
          <span className="text-slate-400 text-[12px]">to</span>
          <input type="date" aria-label="End date" value={to} min={from || undefined} max={today} onChange={(e) => setTo(e.target.value)} className="border border-slate-200 rounded-lg px-2 py-1.5 text-[12.5px] text-slate-700" />
          <button type="button" disabled={!valid} onClick={() => onChange({ range: 'custom', from, to })} className="px-3 py-1.5 rounded-lg bg-[#0f2a5e] text-white text-[12px] font-bold disabled:opacity-40">
            Apply
          </button>
        </div>
      )}
    </div>
  );
};
