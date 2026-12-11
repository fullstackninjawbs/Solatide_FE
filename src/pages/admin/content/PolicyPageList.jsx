import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, ExternalLink, FileText } from 'lucide-react';
import { apiService } from '../../../services/api';
import { POLICY_PAGE_META } from '../../../data/policyPages';

const STOREFRONT = import.meta.env.VITE_STOREFRONT_URL || '';

const formatSaved = (iso) => (iso
  ? new Date(iso).toLocaleString('en-AU', { timeZone: 'Australia/Melbourne', day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' })
  : '');

/** Hub → Content → Policy pages: the 4 policy pages linked from the site footer. */
export default function PolicyPageList() {
  const [status, setStatus] = useState({});
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    apiService.getAdminPolicyPages()
      .then((res) => res.json())
      .then((body) => {
        if (cancelled) return;
        if (!body?.success) { setError(body?.message || 'Could not load the policy pages.'); return; }
        setStatus(Object.fromEntries(body.data.pages.map((p) => [p.key, p])));
      })
      .catch(() => { if (!cancelled) setError('Could not load the policy pages.'); });
    return () => { cancelled = true; };
  }, []);

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-[22px] font-bold text-slate-800">Policy pages</h1>
        <p className="text-[14px] text-slate-500 mt-1">
          Edit the wording of the policy pages linked under "Support &amp; Policies" in the site footer.
          The page layout stays the same. Saved changes appear on the live site within a few minutes.
        </p>
      </div>

      {error && <div className="p-3 rounded-lg bg-red-50 text-red-700 text-[14px]">{error}</div>}

      <div className="bg-white rounded-[16px] shadow-sm border border-slate-200 divide-y divide-slate-100">
        {POLICY_PAGE_META.map((p) => {
          const s = status[p.key];
          return (
            <div key={p.key} className="flex items-center gap-4 p-5 hover:bg-slate-50 transition-colors">
              <FileText size={20} strokeWidth={1.5} className="text-slate-500 shrink-0" />
              <Link to={`/admin/content/policies/${p.key}`} className="flex-1 min-w-0 group">
                <div className="text-[14.5px] font-semibold text-slate-800 group-hover:text-brand-navy">{p.name}</div>
                <div className="text-[13px] text-slate-500 mt-0.5">
                  {!s ? 'Loading…' : s.customised
                    ? `Edited · last saved ${formatSaved(s.updatedAt)}${s.updatedBy ? ` by ${s.updatedBy}` : ''}`
                    : 'Original wording (not edited yet)'}
                </div>
              </Link>
              {STOREFRONT && (
                <a href={`${STOREFRONT}${p.path}`} target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-slate-700" title="View on the site">
                  <ExternalLink size={16} />
                </a>
              )}
              <Link to={`/admin/content/policies/${p.key}`} className="text-slate-400 hover:text-slate-700" aria-label={`Edit ${p.name}`}>
                <ChevronRight size={18} />
              </Link>
            </div>
          );
        })}
      </div>
    </div>
  );
}
