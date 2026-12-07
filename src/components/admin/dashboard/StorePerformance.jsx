// Store performance (Milestone 4): date filter (Melbourne time), Sessions / Revenue / Orders placed /
// Average order value with trend lines and change vs the previous period, the 5-step funnel with
// conversion rate, top visitor locations and abandoned checkouts. Data: GET /api/admin/analytics/dashboard
import { useState, useEffect, useCallback, useRef, useId } from 'react';
import { Users, DollarSign, ShoppingBag, TrendingUp, Filter, Globe, ShoppingCart, Loader2 } from 'lucide-react';
import { apiService } from '../../../services/api';
import CountryFlag from '../../CountryFlag';
import { StorePerformanceSkeleton } from './DashboardSkeleton';
import { card, melbourneToday, num, money, comparedWith, rangeTitle } from './dashboardFormat';
import { Change, CardHeader, RangePicker } from './dashboardUi';
import './dashboardAnimations.css';

const STEP_COLORS = ['#0f2a5e', '#214A9E', '#0079CD', '#00ACEE', '#10B981'];

/** Full-width trend line with a soft fill under it, the same size on every card. */
const Sparkline = ({ data = [], color }) => {
  // useId can contain characters that are not valid in url(#…), so keep letters/digits only
  const gradientId = `spark${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  if (data.length < 2) return <div className="h-12" />;
  const max = Math.max(...data, 0);
  const min = Math.min(...data, 0);
  const span = max - min || 1;
  const line = data.map((v, i) => `${(i / (data.length - 1)) * 100},${33 - ((v - min) / span) * 29}`).join(' ');
  return (
    // key: a new trend (another range) draws in again from the left
    <svg key={data.join(',')} className="block w-full h-12 dash-reveal" style={{ animationDelay: '250ms' }} viewBox="0 0 100 36" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.18" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon points={`0,36 ${line} 100,36`} fill={`url(#${gradientId})`} />
      <polyline points={line} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
};

// Same structure on all four cards (label, value, change, trend), so they line up exactly
const MetricCard = ({ label, icon: Icon, tone, metric, format, compare, color, hint, delay = 0 }) => (
  <div className={`${card} p-5 flex flex-col h-full dash-fade-up`} style={{ animationDelay: `${delay}ms` }} title={hint}>
    <div className="flex items-center justify-between gap-2">
      <p className="text-[12px] font-semibold text-slate-400 uppercase tracking-wider">{label}</p>
      <span className={`h-9 w-9 shrink-0 rounded-xl flex items-center justify-center ${tone}`}><Icon className="h-[18px] w-[18px]" /></span>
    </div>
    <p className="mt-3 text-[28px] leading-none font-bold text-brand-navy tabular-nums truncate">{format(metric?.value)}</p>
    <div className="mt-2.5"><Change pct={metric?.changePct} /></div>
    <p className="mt-1.5 text-[11.5px] leading-snug text-slate-400" title={`Previous: ${format(metric?.previous)}`}>{compare}</p>
    <div className="mt-auto pt-4"><Sparkline data={metric?.trend} color={color} /></div>
  </div>
);

// h-full + flex-1 list: the funnel stretches to the height of the column next to it (no gap below)
const FunnelCard = ({ funnel, conversion, compare }) => (
  <div className={`${card} p-6 flex flex-col w-full h-full dash-fade-up`} style={{ animationDelay: '200ms' }}>
    {/* Side by side when the card is wide; stacked when it shares a medium screen with the right column */}
    <div className="flex flex-col sm:flex-row xl:flex-col 2xl:flex-row sm:items-start xl:items-stretch 2xl:items-start justify-between gap-4 mb-6">
      <CardHeader icon={Filter} tone="bg-brand-blue/10 text-brand-blue" title="Conversion funnel">
        Visits in this period, by the furthest step reached. Purchase = payment confirmed.
      </CardHeader>
      <div className="sm:text-right xl:text-left 2xl:text-right shrink-0 rounded-xl bg-slate-50 px-4 py-3">
        <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Conversion rate</p>
        <p className="text-[26px] font-bold text-brand-navy leading-tight tabular-nums">{conversion?.value ?? 0}%</p>
        <p className="mt-1 flex flex-wrap items-center gap-1.5 sm:justify-end xl:justify-start 2xl:justify-end"><Change pct={conversion?.changePts ?? 0} unit="pts" /><span className="text-[11px] text-slate-400" title={`Previous: ${conversion?.previous ?? 0}%`}>{compare}</span></p>
      </div>
    </div>
    <div className="flex-1 flex flex-col justify-between gap-4">
      {funnel.map((s, i) => (
        <div key={s.key}>
          <div className="flex items-center justify-between text-[13px] mb-1">
            <span className="min-w-0">
              <span className="font-semibold text-slate-700">{s.label}</span>
              {/* Step conversion, e.g. "68% of browsing" (share of the step before) */}
              {s.stepPct !== null && s.stepPct !== undefined && (
                <span className="ml-2 text-[11.5px] font-semibold text-emerald-600 whitespace-nowrap" title={`${s.stepPct}% of visits that reached "${funnel[i - 1].label}" also reached this step`}>
                  {s.stepPct}%<span className="hidden sm:inline font-normal text-slate-400"> of {funnel[i - 1].label.toLowerCase()}</span>
                </span>
              )}
            </span>
            <span className="flex items-center gap-3 shrink-0">
              {s.dropOffPct !== null && s.dropOffPct > 0 && <span className="text-[11.5px] font-semibold text-rose-500 whitespace-nowrap" title={`${s.dropOffPct}% did not reach this step`}>−{s.dropOffPct}%<span className="hidden sm:inline"> drop-off</span></span>}
              <span className="font-bold text-brand-navy tabular-nums">{num(s.count)}</span>
              <span className="w-12 text-right text-slate-400 tabular-nums" title="Share of all visits in this period">{s.pct}%</span>
            </span>
          </div>
          <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
            {/* Grows in step by step; later range changes slide to the new width */}
            <div className="h-full rounded-full transition-all duration-500 dash-grow-x" style={{ width: `${Math.max(s.pct, s.count ? 1.5 : 0)}%`, background: STEP_COLORS[i], animationDelay: `${350 + i * 110}ms` }} />
          </div>
        </div>
      ))}
    </div>
  </div>
);

// flex-1 in the right column: takes the remaining height so both columns end level
const LocationsCard = ({ locations }) => (
  <div className={`${card} p-6 flex-1 flex flex-col dash-fade-up`} style={{ animationDelay: '320ms' }}>
    <CardHeader icon={Globe} tone="bg-brand-cyan/10 text-brand-cyan" title="Top visitor locations">
      Sessions by country (from the visitor's IP address, or their device's time zone when that is more reliable).
    </CardHeader>
    {locations.total === 0 ? (
      <p className="flex-1 flex items-center justify-center text-[13px] text-slate-400 py-6">No visits in this period.</p>
    ) : (
      // One compact line per country (name, bar, count, %), so a long list barely grows the column
      <ul className="mt-5 space-y-2.5">
        {[...locations.top, ...(locations.other ? [{ country: `Other (${locations.countries - locations.top.length} countries)`, countryCode: '', ...locations.other }] : [])].map((l, i) => (
          <li key={l.country} className="flex items-center gap-3 text-[13px]">
            <span className="flex items-center gap-2 w-[38%] min-w-0 font-semibold text-slate-700" title={l.country}>
              {l.countryCode ? <CountryFlag countryCode={l.countryCode} alt="" style={{ width: '1.2em', height: '0.9em', borderRadius: 2, flexShrink: 0 }} /> : <Globe className="w-3.5 h-3.5 shrink-0 text-slate-300" />}
              <span className="truncate">{l.country}</span>
            </span>
            <span className="flex-1 h-2 rounded-full bg-slate-100 overflow-hidden"><span className="block h-full rounded-full bg-brand-blue transition-all duration-500 dash-grow-x" style={{ width: `${l.pct}%`, animationDelay: `${450 + i * 70}ms` }} /></span>
            <span className="w-9 text-right font-bold text-brand-navy tabular-nums">{num(l.sessions)}</span>
            <span className="w-11 text-right text-slate-400 tabular-nums">{l.pct}%</span>
          </li>
        ))}
      </ul>
    )}
  </div>
);

const AbandonedCard = ({ data, awaiting, compare, format }) => (
  <div className={`${card} p-6 dash-fade-up`} style={{ animationDelay: '260ms' }}>
    <CardHeader icon={ShoppingCart} tone="bg-amber-50 text-amber-600" title="Abandoned checkouts">
      Entered their details at checkout, then left for over {data.afterMinutes >= 60 && data.afterMinutes % 60 === 0 ? `${data.afterMinutes / 60} hour${data.afterMinutes === 60 ? '' : 's'}` : `${data.afterMinutes} minutes`} without placing an order or sending an order request (not counted if they ordered later).
    </CardHeader>
    {/* Two equal tiles, labels on the same line */}
    <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
      <div className="rounded-xl bg-slate-50 px-4 py-3">
        <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Checkouts</p>
        <p className="mt-1 text-[26px] leading-tight font-bold text-brand-navy tabular-nums">{num(data.count)}</p>
        <p className="mt-1 flex items-center gap-1.5 flex-wrap"><Change pct={data.changePct} upIsGood={false} /><span className="text-[11px] text-slate-400" title={`Previous: ${data.previousCount}`}>{compare}</span></p>
      </div>
      <div className="rounded-xl bg-amber-50/70 px-4 py-3">
        <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Cart value</p>
        <p className="mt-1 text-[26px] leading-tight font-bold text-amber-600 tabular-nums truncate">{format(data.value)}</p>
        <p className="mt-1 text-[11px] text-slate-400">left in those checkouts</p>
      </div>
    </div>
    {awaiting.count > 0 && (
      <p className="mt-4 pt-3 border-t border-slate-100 text-[12px] text-slate-500">
        Not included: {num(awaiting.count)} bank transfer / PayID order{awaiting.count === 1 ? '' : 's'} awaiting payment ({format(awaiting.value)}).
      </p>
    )}
  </div>
);

export default function StorePerformance({ actions = null }) {
  // `filter` = what the date picker shows (Custom can be half filled in); `applied` = the range the
  // numbers are for. Choosing Custom keeps the current numbers (and their refresh) until Apply.
  const [filter, setFilter] = useState({ range: 'today' });
  const [applied, setApplied] = useState({ range: 'today' });
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  // Only the newest request may update the screen (a slow 30-day answer must not replace Today)
  const latestRequest = useRef(0);

  const changeFilter = useCallback((next) => {
    setFilter(next);
    if (!next.pending) setApplied(next);
  }, []);

  const load = useCallback((quiet = false) => {
    const requestId = ++latestRequest.current;
    if (!quiet) setLoading(true);
    return apiService.getStoreDashboard(applied)
      .then((res) => res.json())
      .then((json) => {
        if (requestId !== latestRequest.current) return;
        if (json.success) { setData(json.data); setError(null); } else setError(json.message || 'Could not load the dashboard.');
      })
      .catch(() => { if (requestId === latestRequest.current) setError('Could not load the dashboard.'); })
      .finally(() => { if (requestId === latestRequest.current) setLoading(false); });
  }, [applied]);

  useEffect(() => {
    const first = setTimeout(() => load(), 0);
    // Ranges that include today keep updating
    const includesToday = applied.range !== 'yesterday' && (applied.range !== 'custom' || applied.to === melbourneToday());
    const timer = includesToday ? setInterval(() => load(true), 60_000) : null;
    return () => { clearTimeout(first); if (timer) clearInterval(timer); };
  }, [load, applied]);

  const compare = comparedWith(data?.range);

  return (
    <section className="space-y-6" aria-label="Store performance">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-brand-navy">Overview</h2>
          <p className="text-slate-500 text-[14px] mt-1 flex flex-wrap items-center gap-x-2">
            {data ? <>Store performance · {rangeTitle(data.range)} <span className="text-slate-300">·</span> Melbourne time</> : 'Store performance'}
            {loading && data && <Loader2 className="w-3.5 h-3.5 animate-spin text-slate-400" />}
          </p>
        </div>
        <div className="flex flex-col sm:flex-row items-stretch sm:items-start gap-3 max-w-full">
          <RangePicker value={filter} onChange={changeFilter} />
          {actions}
        </div>
      </div>

      {error && <div className="p-4 bg-red-50 text-red-600 rounded-xl border border-red-200 text-[13px]">{error}</div>}

      {/* First load: placeholders in the shape of the cards (a failed first load shows the error only) */}
      {!data ? (
        !error && <StorePerformanceSkeleton />
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
            <MetricCard label="Sessions" icon={Users} tone="bg-indigo-50 text-indigo-600" color="#6366F1" metric={data.cards.sessions} delay={0} format={num} compare={compare} hint="Visits to the store (bots excluded)" />
            <MetricCard label="Revenue" icon={DollarSign} tone="bg-emerald-50 text-emerald-600" color="#10B981" metric={data.cards.revenue} delay={70} format={money} compare={compare} hint="Confirmed payments minus refunds, on the day the payment was confirmed" />
            <MetricCard label="Orders placed" icon={ShoppingBag} tone="bg-brand-blue/10 text-brand-blue" color="#0079CD" metric={data.cards.ordersPlaced} delay={140} format={num} compare={compare} hint="Orders created in this period, paid or awaiting payment" />
            <MetricCard label="Avg. order value" icon={TrendingUp} tone="bg-brand-cyan/10 text-brand-cyan" color="#00ACEE" metric={data.cards.averageOrderValue} delay={210} format={money} compare={compare} hint="Revenue ÷ orders paid in this period" />
          </div>

          {/* Rows stretch (no items-start): the funnel and the right column always end at the same height */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
            <div className="xl:col-span-7 flex"><FunnelCard funnel={data.funnel} conversion={data.conversionRate} compare={compare} /></div>
            <div className="xl:col-span-5 flex flex-col gap-5">
              <AbandonedCard data={data.abandonedCheckouts} awaiting={data.awaitingPayment} compare={compare} format={money} />
              <LocationsCard locations={data.locations} />
            </div>
          </div>
        </>
      )}
    </section>
  );
}
