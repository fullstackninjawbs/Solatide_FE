// Grey placeholders shaped like the dashboard's sections, shown while each section's data loads the
// first time. They keep the page from jumping when the real content arrives. Screen readers hear
// "Loading…" once per block instead of a list of empty shapes.

const card = 'bg-white border border-slate-200 rounded-[20px] shadow-[0_4px_20px_rgba(0,0,0,0.015)]';

/** One grey bar or block; size and shape come from the classes passed in. */
export const Bone = ({ className = '', style }) => <span className={`block bg-slate-200/70 rounded-md ${className}`} style={style} />;

// `relative` keeps the hidden "Loading…" text inside this block. Without it the text is positioned
// against the whole page, so a placeholder low down on the dashboard made the page itself taller
// than the window and a second scrollbar appeared while the dashboard was loading.
const Loading = ({ label, className = '', children }) => (
  <div role="status" aria-busy="true" aria-label={label} className={`relative animate-pulse ${className}`}>
    {children}
    <span className="sr-only">{label}</span>
  </div>
);

const CardHeaderBones = () => (
  <div className="flex items-start gap-3">
    <Bone className="h-9 w-9 rounded-xl shrink-0" />
    <div className="flex-1 space-y-2 pt-0.5">
      <Bone className="h-4 w-40" />
      <Bone className="h-3 w-full max-w-[280px]" />
    </div>
  </div>
);

/** Store performance: four metric cards, the funnel, abandoned checkouts and locations. */
export const StorePerformanceSkeleton = () => (
  <Loading label="Loading store performance…" className="space-y-6">
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className={`${card} p-5 flex flex-col`}>
          <div className="flex items-center justify-between gap-2">
            <Bone className="h-3 w-24" />
            <Bone className="h-9 w-9 rounded-xl" />
          </div>
          <Bone className="mt-3 h-7 w-32" />
          <Bone className="mt-2.5 h-[22px] w-14 rounded-full" />
          <Bone className="mt-1.5 h-3 w-36" />
          <Bone className="mt-4 h-12 w-full rounded-lg" />
        </div>
      ))}
    </div>
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
      <div className={`xl:col-span-7 ${card} p-6`}>
        <div className="flex flex-col sm:flex-row justify-between gap-4 mb-6">
          <div className="flex-1"><CardHeaderBones /></div>
          <Bone className="h-[92px] w-full sm:w-44 rounded-xl" />
        </div>
        <div className="space-y-5">
          {[100, 78, 52, 34, 18].map((w) => (
            <div key={w}>
              <div className="flex justify-between mb-1.5">
                <Bone className="h-3.5 w-32" />
                <Bone className="h-3.5 w-20" />
              </div>
              <span className="block h-2.5 rounded-full bg-slate-100 overflow-hidden">
                <Bone className="h-full rounded-full" style={{ width: `${w}%` }} />
              </span>
            </div>
          ))}
        </div>
      </div>
      <div className="xl:col-span-5 flex flex-col gap-5">
        <div className={`${card} p-6`}>
          <CardHeaderBones />
          <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Bone className="h-[92px] rounded-xl" />
            <Bone className="h-[92px] rounded-xl" />
          </div>
        </div>
        <div className={`${card} p-6 flex-1`}>
          <CardHeaderBones />
          <div className="mt-5 space-y-3">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="flex items-center gap-3">
                <Bone className="h-3.5 w-[38%]" />
                <Bone className="h-2 flex-1 rounded-full" />
                <Bone className="h-3.5 w-16" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  </Loading>
);

/** Live customer activity: visitor cards, same grid as the real ones. */
export const VisitorCardsSkeleton = ({ count = 6 }) => (
  <Loading label="Loading live activity…" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 min-[1800px]:grid-cols-6 gap-4">
    {Array.from({ length: count }, (_, i) => (
      <div key={i} className="rounded-2xl border border-slate-200 p-4 space-y-3">
        <div className="flex items-center gap-2.5">
          <Bone className="h-9 w-9 rounded-full shrink-0" />
          <div className="flex-1 space-y-1.5">
            <Bone className="h-3.5 w-28" />
            <Bone className="h-3 w-20" />
          </div>
        </div>
        <div className="flex gap-2">
          <Bone className="h-5 w-16 rounded-full" />
          <Bone className="h-5 w-14 rounded-full" />
        </div>
        <Bone className="h-10 w-full rounded-lg" />
      </div>
    ))}
  </Loading>
);

/** Table body rows for Stock warnings / Recent orders (columns: wide, medium, number, pill). */
export const TableRowsSkeleton = ({ rows = 5, label = 'Loading…' }) => (
  <tbody role="status" aria-busy="true" aria-label={label} className="divide-y divide-slate-100 animate-pulse">
    {Array.from({ length: rows }, (_, i) => (
      <tr key={i}>
        <td className="py-4 pl-4"><Bone className="h-3.5 w-40" /></td>
        <td className="py-4"><Bone className="h-3.5 w-24" /></td>
        <td className="py-4"><Bone className="h-3.5 w-14 ml-auto mr-auto" /></td>
        <td className="py-4 pr-4"><Bone className="h-5 w-20 rounded-full ml-auto" /></td>
      </tr>
    ))}
  </tbody>
);

/** New customers list: avatar, name/email, date. */
export const CustomerListSkeleton = ({ rows = 5 }) => (
  <Loading label="Loading new customers…" className="space-y-4">
    {Array.from({ length: rows }, (_, i) => (
      <div key={i} className="flex items-center gap-4">
        <Bone className="h-10 w-10 rounded-full shrink-0" />
        <div className="flex-1 space-y-1.5">
          <Bone className="h-3.5 w-32" />
          <Bone className="h-3 w-44 max-w-full" />
        </div>
        <Bone className="h-6 w-14" />
      </div>
    ))}
  </Loading>
);

/** Analytics page: four summary cards, the revenue chart, orders by status and the two top lists. */
export const SalesReportsSkeleton = () => (
  <Loading label="Loading sales reports…" className="space-y-6">
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className={`${card} p-5`}>
          <div className="flex items-center justify-between gap-2">
            <Bone className="h-3 w-24" />
            <Bone className="h-9 w-9 rounded-xl" />
          </div>
          <Bone className="mt-3 h-7 w-32" />
          <Bone className="mt-2.5 h-[22px] w-14 rounded-full" />
          <Bone className="mt-1.5 h-3 w-36" />
        </div>
      ))}
    </div>
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
      <div className={`xl:col-span-8 ${card} p-6`}>
        <CardHeaderBones />
        <div className="mt-6 h-[300px] flex items-end gap-3 px-2">
          {[40, 65, 30, 80, 55, 70, 45, 90, 60, 35, 75, 50].map((h, i) => (
            <Bone key={i} className="flex-1 rounded-t-md rounded-b-none" style={{ height: `${h}%` }} />
          ))}
        </div>
      </div>
      <div className={`xl:col-span-4 ${card} p-6`}>
        <CardHeaderBones />
        <div className="mt-6 flex justify-center"><span className="block h-44 w-44 rounded-full border-[22px] border-slate-200/70" /></div>
        <div className="mt-6 space-y-3">
          {[0, 1, 2].map((i) => <div key={i} className="flex justify-between"><Bone className="h-3.5 w-32" /><Bone className="h-3.5 w-12" /></div>)}
        </div>
      </div>
    </div>
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
      {[0, 1].map((c) => (
        <div key={c} className={`${card} p-6`}>
          <CardHeaderBones />
          <div className="mt-5 space-y-4">
            {[0, 1, 2, 3, 4].map((i) => (
              <div key={i} className="flex items-center gap-3">
                <Bone className="h-8 w-8 rounded-lg shrink-0" />
                <div className="flex-1 space-y-1.5"><Bone className="h-3.5 w-2/3" /><Bone className="h-1.5 w-full rounded-full" /></div>
                <Bone className="h-4 w-16" />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  </Loading>
);
