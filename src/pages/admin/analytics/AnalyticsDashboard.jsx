// Analytics page: sales reports for a Melbourne-time date range, with the same filter, cards and
// revenue rules as the dashboard on the admin home page (revenue = confirmed payments minus refunds,
// on the day the payment was confirmed), so the same period shows the same numbers on both pages.
// The old "Live Store View" section was removed (approved by the client): the dashboard shows it.
// Data: GET /api/admin/analytics/reports
import { useState, useEffect, useCallback, useRef } from 'react';
import { ResponsiveContainer, ComposedChart, Area, Bar, XAxis, YAxis, CartesianGrid, Tooltip, PieChart, Pie, Cell } from 'recharts';
import { DollarSign, ShoppingBag, TrendingUp, RotateCcw, BarChart3, PieChart as PieIcon, Package, Users, Loader2 } from 'lucide-react';
import { apiService } from '../../../services/api';
import { SalesReportsSkeleton } from '../../../components/admin/dashboard/DashboardSkeleton';
import { card, melbourneToday, num, money, comparedWith, rangeTitle, shortDate } from '../../../components/admin/dashboard/dashboardFormat';
import { Change, CardHeader, RangePicker } from '../../../components/admin/dashboard/dashboardUi';
import '../../../components/admin/dashboard/dashboardAnimations.css';

// Payment statuses in plain words, each with its own colour (the same everywhere on the page)
const STATUS = {
  paid: { label: 'Paid', color: '#10B981' },
  pending: { label: 'Awaiting payment', color: '#F59E0B' },
  partially_refunded: { label: 'Partly refunded', color: '#FB923C' },
  refunded: { label: 'Refunded', color: '#F43F5E' },
  cancelled: { label: 'Cancelled', color: '#94A3B8' },
  failed: { label: 'Payment failed', color: '#EF4444' },
};
const statusInfo = (s) => STATUS[s] || { label: s ? s.replace(/_/g, ' ') : 'Unknown', color: '#CBD5E1' };

/** Chart label for a day ("3 Dec") or an hour ("2 pm") bucket. */
const bucketLabel = (key) => {
  if (key.includes('T')) {
    const h = Number(key.slice(11, 13));
    return `${h % 12 || 12} ${h < 12 ? 'am' : 'pm'}`;
  }
  return shortDate(key);
};
const shortMoney = (v) => (v >= 1000 ? `$${Math.round(v / 100) / 10}k` : `$${Math.round(v)}`);

const SummaryCard = ({ label, icon: Icon, tone, value, metric, upIsGood = true, compare, children, hint, delay = 0 }) => (
  <div className={`${card} p-5 flex flex-col h-full dash-fade-up`} style={{ animationDelay: `${delay}ms` }} title={hint}>
    <div className="flex items-center justify-between gap-2">
      <p className="text-[12px] font-semibold text-slate-400 uppercase tracking-wider">{label}</p>
      <span className={`h-9 w-9 shrink-0 rounded-xl flex items-center justify-center ${tone}`}><Icon className="h-[18px] w-[18px]" /></span>
    </div>
    <p className="mt-3 text-[28px] leading-none font-bold text-brand-navy tabular-nums truncate">{value}</p>
    <div className="mt-2.5"><Change pct={metric?.changePct} upIsGood={upIsGood} /></div>
    <p className="mt-1.5 text-[11.5px] leading-snug text-slate-400">{compare}</p>
    {children && <p className="mt-auto pt-3 text-[11.5px] text-slate-500">{children}</p>}
  </div>
);

const ChartTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  const row = payload[0].payload;
  return (
    <div className="rounded-xl bg-white px-3.5 py-2.5 shadow-lg border border-slate-100 text-[12.5px]">
      <p className="font-semibold text-slate-700 mb-1">{label}</p>
      <p className="text-brand-blue font-bold tabular-nums">{money(row.revenue)} <span className="font-normal text-slate-400">revenue</span></p>
      <p className="text-slate-600 tabular-nums">{num(row.ordersPaid)} <span className="text-slate-400">order{row.ordersPaid === 1 ? '' : 's'} paid</span></p>
    </div>
  );
};

const RevenueChart = ({ data, range }) => {
  const points = data.map((d) => ({ ...d, label: bucketLabel(d.key) }));
  const empty = data.every((d) => !d.revenue && !d.ordersPaid);
  return (
    <div className={`${card} p-6 h-full flex flex-col dash-fade-up`} style={{ animationDelay: '200ms' }}>
      <CardHeader icon={BarChart3} tone="bg-brand-blue/10 text-brand-blue" title="Revenue over time">
        {range?.bucket === 'hour' ? 'By hour' : 'By day'} (Melbourne time): revenue on the day the payment was confirmed, and orders paid.
      </CardHeader>
      <div className="mt-4 flex items-center gap-4 text-[12px] text-slate-500">
        <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-brand-blue" />Revenue</span>
        <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-slate-300" />Orders paid</span>
      </div>
      <div className="relative mt-2 flex-1 min-h-[300px]">
        {empty ? (
          <p className="absolute inset-0 flex items-center justify-center text-[13px] text-slate-400">No payments in this period.</p>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={points} margin={{ top: 10, right: 4, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#214A9E" stopOpacity={0.22} />
                  <stop offset="100%" stopColor="#214A9E" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EEF2F7" />
              <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fontSize: 11.5, fill: '#94A3B8' }} dy={8} minTickGap={16} />
              <YAxis yAxisId="money" axisLine={false} tickLine={false} tick={{ fontSize: 11.5, fill: '#94A3B8' }} tickFormatter={shortMoney} width={52} />
              <YAxis yAxisId="orders" orientation="right" allowDecimals={false} axisLine={false} tickLine={false} tick={{ fontSize: 11.5, fill: '#94A3B8' }} width={28} />
              <Tooltip content={<ChartTooltip />} cursor={{ fill: '#F1F5F9' }} />
              <Bar yAxisId="orders" dataKey="ordersPaid" fill="#CBD5E1" radius={[4, 4, 0, 0]} maxBarSize={28} animationBegin={250} animationDuration={800} animationEasing="ease-out" />
              <Area yAxisId="money" type="monotone" dataKey="revenue" stroke="#214A9E" strokeWidth={2.5} fill="url(#revenueFill)" dot={false} activeDot={{ r: 5, strokeWidth: 2, stroke: '#fff' }} animationBegin={450} animationDuration={1100} animationEasing="ease-out" />
            </ComposedChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
};

const StatusCard = ({ statuses, total }) => (
  <div className={`${card} p-6 h-full flex flex-col dash-fade-up`} style={{ animationDelay: '260ms' }}>
    <CardHeader icon={PieIcon} tone="bg-violet-50 text-violet-600" title="Orders by status">
      Orders placed in this period, by payment status.
    </CardHeader>
    {total === 0 ? (
      <p className="flex-1 flex items-center justify-center text-[13px] text-slate-400 py-10">No orders in this period.</p>
    ) : (
      <>
        <div className="relative h-[190px] mt-4">
          {/* Centre total first, so the hover tooltip (drawn later, z-10) always shows on top of it */}
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-[26px] font-bold text-brand-navy leading-none tabular-nums">{num(total)}</span>
            <span className="text-[11px] text-slate-400 mt-1">orders placed</span>
          </div>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={statuses} dataKey="count" nameKey="status" innerRadius={62} outerRadius={88} paddingAngle={statuses.length > 1 ? 2 : 0} stroke="none" animationBegin={350} animationDuration={1000} animationEasing="ease-out">
                {statuses.map((s) => <Cell key={s.status} fill={statusInfo(s.status).color} />)}
              </Pie>
              <Tooltip formatter={(v, n) => [`${num(v)} order${v === 1 ? '' : 's'}`, statusInfo(n).label]} contentStyle={{ borderRadius: 12, border: '1px solid #F1F5F9', fontSize: 12.5, background: '#fff', boxShadow: '0 4px 14px rgba(15,23,42,0.08)' }} wrapperStyle={{ zIndex: 10 }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <ul className="mt-4 space-y-2">
          {statuses.map((s) => {
            const info = statusInfo(s.status);
            return (
              <li key={s.status} className="flex items-center gap-2.5 text-[13px]">
                <span className="h-2.5 w-2.5 rounded-full shrink-0" style={{ background: info.color }} />
                <span className="flex-1 font-medium text-slate-600">{info.label}</span>
                <span className="font-bold text-brand-navy tabular-nums">{num(s.count)}</span>
                <span className="w-11 text-right text-slate-400 tabular-nums">{Math.round((s.count / total) * 100)}%</span>
              </li>
            );
          })}
        </ul>
      </>
    )}
  </div>
);

/** Ranked list with a bar for each row's share of the top value. */
const RankedList = ({ icon, tone, title, description, rows, empty, barColor, renderMain, renderSide, delay = 0 }) => {
  const max = Math.max(...rows.map((r) => r.revenue), 0) || 1;
  return (
    <div className={`${card} p-6 h-full flex flex-col dash-fade-up`} style={{ animationDelay: `${delay}ms` }}>
      <CardHeader icon={icon} tone={tone} title={title}>{description}</CardHeader>
      {rows.length === 0 ? (
        <p className="flex-1 flex items-center justify-center text-[13px] text-slate-400 py-10">{empty}</p>
      ) : (
        <ol className="mt-5 space-y-3.5">
          {rows.map((r, i) => (
            <li key={i} className="flex items-center gap-3">
              <span className={`h-8 w-8 shrink-0 rounded-lg flex items-center justify-center text-[12px] font-bold ${i < 3 ? 'bg-brand-navy text-white' : 'bg-slate-100 text-slate-500'}`}>{i + 1}</span>
              <div className="flex-1 min-w-0">
                <div className="flex items-baseline justify-between gap-3">
                  <div className="min-w-0">{renderMain(r)}</div>
                  <span className="shrink-0 text-[13.5px] font-bold text-brand-navy tabular-nums">{money(r.revenue)}</span>
                </div>
                <div className="mt-1.5 flex items-center gap-3">
                  <span className="flex-1 h-1.5 rounded-full bg-slate-100 overflow-hidden">
                    <span className="block h-full rounded-full transition-all duration-500 dash-grow-x" style={{ width: `${Math.max((r.revenue / max) * 100, 2)}%`, background: barColor, animationDelay: `${delay + 150 + i * 60}ms` }} />
                  </span>
                  <span className="shrink-0 text-[11.5px] text-slate-400 tabular-nums">{renderSide(r)}</span>
                </div>
              </div>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
};

const AnalyticsDashboard = () => {
  // `filter` = what the picker shows (Custom can be half filled in); `applied` = what the numbers are for
  const [filter, setFilter] = useState({ range: '30d' });
  const [applied, setApplied] = useState({ range: '30d' });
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
    return apiService.getSalesReports(applied)
      .then((res) => res.json())
      .then((json) => {
        if (requestId !== latestRequest.current) return;
        if (json.success) { setData(json.data); setError(null); } else setError(json.message || 'Could not load the reports.');
      })
      .catch(() => { if (requestId === latestRequest.current) setError('Could not load the reports. Please try again.'); })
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
  const s = data?.summary;
  const refunds = s?.refunds;
  const refundNote = refunds && (refunds.fullyRefundedOrders || refunds.partlyRefundedOrders)
    ? [refunds.fullyRefundedOrders && `${num(refunds.fullyRefundedOrders)} fully`, refunds.partlyRefundedOrders && `${num(refunds.partlyRefundedOrders)} partly`].filter(Boolean).join(' · ') + ' refunded'
    : 'No refunds on these orders';

  return (
    <section className="w-full space-y-6 text-left" aria-label="Sales reports">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-brand-navy">Analytics</h1>
          <p className="text-slate-500 text-[14px] mt-1 flex flex-wrap items-center gap-x-2">
            {data ? <>Sales reports · {rangeTitle(data.range)} <span className="text-slate-300">·</span> Melbourne time</> : 'Sales reports'}
            {loading && data && <Loader2 className="w-3.5 h-3.5 animate-spin text-slate-400" />}
          </p>
        </div>
        <RangePicker value={filter} onChange={changeFilter} />
      </div>

      {error && <div className="p-4 bg-red-50 text-red-600 rounded-xl border border-red-200 text-[13px]">{error}</div>}

      {!data ? (
        !error && <SalesReportsSkeleton />
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
            <SummaryCard label="Revenue" icon={DollarSign} tone="bg-emerald-50 text-emerald-600" value={money(s.revenue.value)} metric={s.revenue} compare={compare} delay={0}
              hint="Confirmed payments minus refunds, on the day the payment was confirmed (same as the dashboard)" />
            <SummaryCard label="Orders paid" icon={ShoppingBag} tone="bg-brand-blue/10 text-brand-blue" value={num(s.ordersPaid.value)} metric={s.ordersPaid} compare={compare} delay={70}
              hint="Orders whose payment was confirmed in this period (fully refunded orders not counted)">
              {num(data.ordersPlaced)} order{data.ordersPlaced === 1 ? '' : 's'} placed in this period
            </SummaryCard>
            <SummaryCard label="Avg. order value" icon={TrendingUp} tone="bg-brand-cyan/10 text-brand-cyan" value={money(s.averageOrderValue.value)} metric={s.averageOrderValue} compare={compare} delay={140}
              hint="Revenue ÷ orders paid in this period" />
            <SummaryCard label="Refunds" icon={RotateCcw} tone="bg-rose-50 text-rose-500" value={money(refunds.value)} metric={refunds} upIsGood={false} compare={compare} delay={210}
              hint="Amount refunded on the orders paid in this period">
              {refundNote}
            </SummaryCard>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
            <div className="xl:col-span-8"><RevenueChart data={data.overTime} range={data.range} /></div>
            <div className="xl:col-span-4"><StatusCard statuses={data.ordersByStatus} total={data.ordersPlaced} /></div>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
            <RankedList
              icon={Package} tone="bg-brand-blue/10 text-brand-blue" title="Top products" barColor="#214A9E" delay={320}
              description="By sales on the orders paid in this period (item prices, before discounts and shipping)."
              rows={data.topProducts} empty="No products sold in this period."
              renderMain={(r) => <p className="text-[13.5px] font-semibold text-slate-700 truncate" title={r.title}>{r.title}</p>}
              renderSide={(r) => `${num(r.quantity)} sold · ${num(r.orders)} order${r.orders === 1 ? '' : 's'}`}
            />
            <RankedList
              icon={Users} tone="bg-violet-50 text-violet-600" title="Top customers" barColor="#8B5CF6" delay={380}
              description="By revenue (after refunds) from the orders paid in this period."
              rows={data.topCustomers} empty="No paying customers in this period."
              renderMain={(r) => (
                <>
                  <p className="text-[13.5px] font-semibold text-slate-700 truncate">{r.name || r.email}</p>
                  {r.name && <p className="text-[11.5px] text-slate-400 truncate">{r.email}</p>}
                </>
              )}
              renderSide={(r) => `${num(r.orders)} order${r.orders === 1 ? '' : 's'}`}
            />
          </div>
        </>
      )}
    </section>
  );
};

export default AnalyticsDashboard;
