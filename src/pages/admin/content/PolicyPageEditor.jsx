import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import JoditEditor from 'jodit-react';
import { ArrowDown, ArrowUp, ChevronDown, ChevronLeft, ChevronRight, ExternalLink, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { apiService } from '../../../services/api';
import { useToast } from '../../../components/admin/feedback/ToastProvider';
import { useConfirm } from '../../../components/admin/feedback/ConfirmProvider';
import { AdminPrimaryButton } from '../../../components/admin/AdminPrimaryButton';
import { POLICY_DEFAULTS, POLICY_PAGE_META } from '../../../data/policyPages';

const STOREFRONT = import.meta.env.VITE_STOREFRONT_URL || '';
const input = 'w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-1 focus:ring-brand-navy focus:border-brand-navy outline-none text-[14px]';
const card = 'bg-white rounded-[16px] shadow-sm border border-slate-200 p-6 space-y-5';
const secondaryBtn = 'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 text-slate-700 text-[13px] font-semibold hover:bg-slate-50 disabled:opacity-50';
const iconBtn = 'p-1.5 rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-800 disabled:opacity-30 disabled:hover:bg-transparent';

const formatSaved = (iso) => (iso
  ? new Date(iso).toLocaleString('en-AU', { timeZone: 'Australia/Melbourne', day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' })
  : '');

let uidSeq = 0;
const withUids = (content) => ({
  title: content.title || '',
  intro: content.intro || '',
  notice: content.notice || '',
  sections: (content.sections || []).map((s) => ({ uid: `s${++uidSeq}`, id: s.id || '', title: s.title || '', navTitle: s.navTitle || '', html: s.html || '' })),
  formKey: ++uidSeq, // new value = editors restart with the new text
});

const isEmptyHtml = (html) => !String(html || '').replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').trim();

/**
 * Rich text box. The editor keeps its own copy of the text after it starts (jodit-react would
 * otherwise restart the editor on every keystroke and lose the cursor), and reports changes up.
 */
function RichText({ initial, onChange, height = 260, placeholder }) {
  const [value] = useState(initial);
  const changeRef = useRef(onChange);
  useEffect(() => { changeRef.current = onChange; }, [onChange]);
  const config = useMemo(() => ({
    readonly: false,
    toolbarButtonSize: 'middle',
    buttons: ['bold', 'italic', 'underline', '|', 'ul', 'ol', '|', 'paragraph', 'link', 'hr', '|', 'eraser', 'undo', 'redo', '|', 'source'],
    // Only the formats the policy pages are styled for ("Quote" = highlighted notice line)
    controls: {
      paragraph: { list: { p: 'Normal text', h3: 'Sub-heading', blockquote: 'Highlighted (like "Important:")' } },
    },
    height,
    width: '100%',
    placeholder: placeholder || '',
    style: { background: '#fff', color: '#333', width: '100%' },
    askBeforePasteHTML: false,
    askBeforePasteFromWord: false,
    defaultActionOnPaste: 'insert_clear_html',
    defaultActionOnPasteFromWord: 'insert_clear_html',
  }), [height, placeholder]);
  return <JoditEditor value={value} config={config} onChange={(v) => changeRef.current(v)} onBlur={(v) => changeRef.current(v)} />;
}

/** Hub → Content → Policy pages → one page. */
export default function PolicyPageEditor() {
  const { key } = useParams();
  const meta = POLICY_PAGE_META.find((p) => p.key === key);
  const toast = useToast();
  const confirm = useConfirm();

  const [form, setForm] = useState(null);
  const [saved, setSaved] = useState(null); // { updatedAt, updatedBy } or null = original wording
  const [open, setOpen] = useState(() => new Set());
  const [loadError, setLoadError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!meta) return undefined;
    let cancelled = false;
    apiService.getAdminPolicyPage(key)
      .then((res) => res.json())
      .then((body) => {
        if (cancelled) return;
        if (!body?.success) { setLoadError(body?.message || 'Could not load this page.'); return; }
        const content = body.data.content;
        setForm(withUids(content || POLICY_DEFAULTS[key]));
        setSaved(content ? { updatedAt: content.updatedAt, updatedBy: content.updatedBy } : null);
      })
      .catch(() => { if (!cancelled) setLoadError('Could not load this page.'); });
    return () => { cancelled = true; };
  }, [key, meta]);

  if (!meta) {
    return <div className="p-6 text-slate-600">Unknown policy page. <Link className="text-brand-navy underline" to="/admin/content/policies">Back to policy pages</Link></div>;
  }

  const setField = (field, value) => setForm((f) => ({ ...f, [field]: value }));
  const setSection = (uid, field, value) => setForm((f) => ({ ...f, sections: f.sections.map((s) => (s.uid === uid ? { ...s, [field]: value } : s)) }));
  const toggle = (uid) => setOpen((prev) => {
    const next = new Set(prev);
    if (next.has(uid)) next.delete(uid); else next.add(uid);
    return next;
  });
  const move = (index, delta) => setForm((f) => {
    const sections = [...f.sections];
    const [s] = sections.splice(index, 1);
    sections.splice(index + delta, 0, s);
    return { ...f, sections };
  });
  const addSection = () => {
    const uid = `s${++uidSeq}`;
    setForm((f) => ({ ...f, sections: [...f.sections, { uid, id: '', title: '', navTitle: '', html: '' }] }));
    setOpen((prev) => new Set(prev).add(uid));
  };
  const removeSection = async (s) => {
    const ok = await confirm({
      title: 'Remove this section?',
      description: `"${s.title || 'Untitled section'}" will be removed from the page when you save.`,
      confirmLabel: 'Remove',
      variant: 'danger',
    });
    if (ok) setForm((f) => ({ ...f, sections: f.sections.filter((x) => x.uid !== s.uid) }));
  };
  const restoreOriginal = async () => {
    const ok = await confirm({
      title: 'Restore the original wording?',
      description: 'The editor will be filled with the wording the site launched with. Nothing changes on the live site until you click Save.',
      confirmLabel: 'Restore',
    });
    if (ok) {
      setForm(withUids(POLICY_DEFAULTS[key]));
      setOpen(new Set());
    }
  };

  const save = async () => {
    // Plain checks first, so the admin sees which section needs attention
    if (!form.title.trim()) { toast.error('Please add a page title.'); return; }
    if (!form.sections.length) { toast.error('Add at least one section.'); return; }
    const bad = form.sections.findIndex((s) => !s.title.trim() || isEmptyHtml(s.html));
    if (bad !== -1) {
      const s = form.sections[bad];
      setOpen((prev) => new Set(prev).add(s.uid));
      toast.error(`Section ${bad + 1} needs ${!s.title.trim() ? 'a heading' : 'some text'}.`);
      return;
    }
    setSaving(true);
    try {
      const payload = {
        title: form.title,
        intro: form.intro,
        notice: isEmptyHtml(form.notice) ? '' : form.notice,
        sections: form.sections.map(({ id, title, navTitle, html }) => ({ id, title, navTitle, html })),
      };
      const res = await apiService.updateAdminPolicyPage(key, payload);
      const body = await res.json();
      if (!res.ok || !body?.success) {
        toast.error(body?.message || 'Could not save the page.');
        return;
      }
      const content = body.data.content;
      // Keep the open editors as they are; only take the anchors the server assigned to new sections
      setForm((f) => ({ ...f, sections: f.sections.map((s, i) => ({ ...s, id: content.sections[i]?.id || s.id })) }));
      setSaved({ updatedAt: content.updatedAt, updatedBy: content.updatedBy });
      toast.success(body.message || 'Page saved.');
    } catch {
      toast.error('Could not save the page. Please check your connection and try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl pb-16">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Link to="/admin/content/policies" className="inline-flex items-center gap-1 text-[13px] text-slate-500 hover:text-slate-800">
            <ChevronLeft size={16} /> Policy pages
          </Link>
          <h1 className="text-[22px] font-bold text-slate-800 mt-1">{meta.name}</h1>
          <p className="text-[13px] text-slate-500 mt-0.5">
            {saved ? `Last saved ${formatSaved(saved.updatedAt)}${saved.updatedBy ? ` by ${saved.updatedBy}` : ''}` : 'Showing the original wording (not edited yet)'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {STOREFRONT && (
            <a href={`${STOREFRONT}${meta.path}`} target="_blank" rel="noopener noreferrer" className={secondaryBtn}>
              <ExternalLink size={14} /> View page
            </a>
          )}
          <button type="button" className={secondaryBtn} onClick={restoreOriginal} disabled={!form}>
            <RotateCcw size={14} /> Restore original wording
          </button>
          <AdminPrimaryButton onClick={save} disabled={!form || saving}>{saving ? 'Saving…' : 'Save'}</AdminPrimaryButton>
        </div>
      </div>

      {loadError && <div className="p-3 rounded-lg bg-red-50 text-red-700 text-[14px]">{loadError}</div>}
      {!form && !loadError && <div className="text-slate-500 text-[14px]">Loading…</div>}

      {form && (
        <div key={form.formKey} className="space-y-6">
          <div className={card}>
            <h2 className="text-[16px] font-semibold text-slate-800">Page header</h2>
            <label className="block space-y-1.5">
              <span className="text-[13px] font-semibold text-slate-700">Page title</span>
              <input className={input} value={form.title} maxLength={120} onChange={(e) => setField('title', e.target.value)} />
            </label>
            <label className="block space-y-1.5">
              <span className="text-[13px] font-semibold text-slate-700">Intro text <span className="font-normal text-slate-400">(optional, shown under the title)</span></span>
              <textarea className={`${input} min-h-[90px]`} value={form.intro} maxLength={1500} onChange={(e) => setField('intro', e.target.value)} />
            </label>
          </div>

          <div className={card}>
            <div>
              <h2 className="text-[16px] font-semibold text-slate-800">Notice box <span className="font-normal text-slate-400 text-[13px]">(optional)</span></h2>
              <p className="text-[13px] text-slate-500 mt-1">A highlighted box above the first section. Leave it empty to hide it.</p>
            </div>
            <RichText initial={form.notice} height={180} placeholder="e.g. Disclaimer: …" onChange={(v) => setField('notice', v)} />
          </div>

          <div className={card}>
            <div>
              <h2 className="text-[16px] font-semibold text-slate-800">Sections</h2>
              <p className="text-[13px] text-slate-500 mt-1">
                Each section appears in the "On this page" box, numbered in this order. Click a section to edit it.
                In the text, "Highlighted" (in the paragraph style menu) makes an "Important:" style line.
              </p>
            </div>

            <div className="border border-slate-200 rounded-xl divide-y divide-slate-200">
              {form.sections.map((s, i) => {
                const isOpen = open.has(s.uid);
                return (
                  <div key={s.uid}>
                    <div className="flex items-center gap-2 px-3 py-2.5">
                      <button type="button" onClick={() => toggle(s.uid)} className="flex-1 min-w-0 flex items-center gap-3 text-left">
                        {isOpen ? <ChevronDown size={16} className="text-slate-400 shrink-0" /> : <ChevronRight size={16} className="text-slate-400 shrink-0" />}
                        <span className="text-[12px] text-slate-400 w-6 shrink-0">{String(i + 1).padStart(2, '0')}</span>
                        <span className={`text-[14px] truncate ${s.title ? 'text-slate-800 font-medium' : 'text-slate-400 italic'}`}>{s.title || 'Untitled section'}</span>
                      </button>
                      <button type="button" className={iconBtn} title="Move up" disabled={i === 0} onClick={() => move(i, -1)}><ArrowUp size={15} /></button>
                      <button type="button" className={iconBtn} title="Move down" disabled={i === form.sections.length - 1} onClick={() => move(i, 1)}><ArrowDown size={15} /></button>
                      <button type="button" className={`${iconBtn} hover:!text-red-600`} title="Remove section" onClick={() => removeSection(s)}><Trash2 size={15} /></button>
                    </div>
                    {isOpen && (
                      <div className="px-4 pb-5 pt-1 space-y-4 bg-slate-50/60">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <label className="block space-y-1.5">
                            <span className="text-[13px] font-semibold text-slate-700">Heading</span>
                            <input className={input} value={s.title} maxLength={160} onChange={(e) => setSection(s.uid, 'title', e.target.value)} />
                          </label>
                          <label className="block space-y-1.5">
                            <span className="text-[13px] font-semibold text-slate-700">Name in "On this page" <span className="font-normal text-slate-400">(optional, if shorter)</span></span>
                            <input className={input} value={s.navTitle} maxLength={80} placeholder={s.title} onChange={(e) => setSection(s.uid, 'navTitle', e.target.value)} />
                          </label>
                        </div>
                        <RichText initial={s.html} onChange={(v) => setSection(s.uid, 'html', v)} />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <button type="button" className={secondaryBtn} onClick={addSection}>
              <Plus size={14} /> Add section
            </button>
          </div>

          <div className="flex justify-end">
            <AdminPrimaryButton onClick={save} disabled={saving}>{saving ? 'Saving…' : 'Save'}</AdminPrimaryButton>
          </div>
        </div>
      )}
    </div>
  );
}
