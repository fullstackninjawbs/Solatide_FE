// Dashboard "Right now": where the visitors who are online at this moment are in the store, from
// browsing to placing an order. Each online visitor is counted once, by what they are doing right now
// (their latest action), so someone who left checkout to look at products is "Browsing" again. The
// four numbers add up to "Online now".
// Live: updates with every recorded action and heartbeat (useLiveActivity).
import { ChevronRight, CreditCard, Eye, Receipt, ShoppingCart } from 'lucide-react';
import '../dashboard/dashboardAnimations.css';

// Per step: icon chip, soft tint when someone is at this step, accent line, bar and % pill
const STEPS = [
  {
    key: 'browsing', label: 'Browsing', hint: 'Looking around the store, nothing in the cart yet', icon: Eye,
    chip: 'bg-slate-100 text-slate-600 ring-slate-200/80', tint: 'from-slate-50/90', accent: 'bg-slate-400', bar: 'bg-gradient-to-r from-slate-300 to-slate-500', pill: 'bg-slate-100 text-slate-600',
  },
  {
    key: 'cart', label: 'In cart', hint: 'Added products to the cart this visit', icon: ShoppingCart,
    chip: 'bg-amber-50 text-amber-600 ring-amber-200/80', tint: 'from-amber-50/80', accent: 'bg-amber-400', bar: 'bg-gradient-to-r from-amber-300 to-amber-500', pill: 'bg-amber-50 text-amber-700',
  },
  {
    key: 'checkout', label: 'Checking out', hint: 'Started checkout this visit', icon: CreditCard,
    chip: 'bg-blue-50 text-blue-600 ring-blue-200/80', tint: 'from-blue-50/80', accent: 'bg-blue-500', bar: 'bg-gradient-to-r from-blue-400 to-blue-600', pill: 'bg-blue-50 text-blue-700',
  },
  {
    key: 'ordered', label: 'Ordered', icon: Receipt,
    hint: 'Placed an order (or sent an order request) this visit. Bank transfer orders count as paid only once the payment is confirmed.',
    chip: 'bg-emerald-50 text-emerald-600 ring-emerald-200/80', tint: 'from-emerald-50/80', accent: 'bg-emerald-500', bar: 'bg-gradient-to-r from-emerald-400 to-emerald-600', pill: 'bg-emerald-50 text-emerald-700',
  },
];

export default function LiveFlow({ flow, onlineNow, loaded }) {
  return (
    <div className="mb-5" aria-labelledby="live-flow-title">
      <div className="flex items-center justify-between gap-3 mb-3">
        <h4 id="live-flow-title" className="flex items-center gap-2 text-[13px] font-bold text-slate-700">
          <span className="relative flex h-2 w-2">
            {onlineNow > 0 && <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-70" />}
            <span className={`relative inline-flex rounded-full h-2 w-2 ${onlineNow > 0 ? 'bg-emerald-500' : 'bg-slate-300'}`} />
          </span>
          Right now
        </h4>
        <span className="hidden sm:inline text-[12px] text-slate-400">Visitors online, by what they are doing now</span>
      </div>
      <ol className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {STEPS.map((s, i) => {
          const n = flow?.[s.key] ?? 0;
          const pct = onlineNow > 0 ? Math.round((n / onlineNow) * 100) : 0;
          const on = loaded && n > 0;
          const Icon = s.icon;
          return (
            <li key={s.key} className="relative" title={s.hint}>
              <div
                className={`group relative h-full overflow-hidden rounded-2xl border px-3 sm:px-4 pt-3.5 pb-3.5 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(15,23,42,0.06)] ${
                  on ? `border-slate-200 bg-gradient-to-br ${s.tint} to-white shadow-[0_2px_10px_rgba(15,23,42,0.04)]` : 'border-slate-200/70 bg-white'
                }`}
              >
                {/* Accent line along the top, coloured once someone is at this step */}
                <span className={`absolute inset-x-0 top-0 h-[3px] transition-colors duration-300 ${on ? s.accent : 'bg-transparent'}`} />
                <div className="flex items-center justify-between gap-2">
                  <div className="flex flex-col items-start sm:flex-row sm:items-center gap-1.5 sm:gap-2.5 min-w-0">
                    <span className={`flex items-center justify-center w-8 h-8 rounded-xl ring-1 shrink-0 ${s.chip}`}>
                      <Icon className="w-4 h-4" />
                    </span>
                    <span className="text-[12.5px] font-semibold text-slate-600 leading-tight">{s.label}</span>
                  </div>
                  {loaded && onlineNow > 0 && (
                    <span className={`hidden sm:inline-block shrink-0 text-[11px] font-bold px-1.5 py-0.5 rounded-md tabular-nums ${on ? s.pill : 'bg-slate-50 text-slate-400'}`}>{pct}%</span>
                  )}
                </div>
                <div className="mt-3 flex items-baseline gap-1.5">
                  <span
                    key={loaded ? `${s.key}-${n}` : s.key}
                    data-live-flow={s.key}
                    className={`text-[26px] font-extrabold leading-none tabular-nums ${loaded ? 'dash-pop' : ''} ${on ? 'text-slate-900' : 'text-slate-300'}`}
                  >
                    {loaded ? n : '—'}
                  </span>
                  <span className={`text-[11.5px] font-medium ${on ? 'text-slate-500' : 'text-slate-300'}`}>{n === 1 ? 'visitor' : 'visitors'}</span>
                </div>
                <div className="mt-3 h-1.5 rounded-full bg-slate-100 overflow-hidden">
                  <div className={`h-full rounded-full ${s.bar} transition-[width] duration-700 ease-out`} style={{ width: `${loaded ? pct : 0}%` }} />
                </div>
              </div>
              {i < STEPS.length - 1 && (
                <span aria-hidden className="hidden lg:flex absolute -right-[15px] top-1/2 -translate-y-1/2 z-10 w-[18px] h-[18px] items-center justify-center rounded-full bg-white border border-slate-200 shadow-xs">
                  <ChevronRight className="w-3 h-3 text-slate-400" />
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
