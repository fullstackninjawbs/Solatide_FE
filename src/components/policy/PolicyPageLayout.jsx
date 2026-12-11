import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import usePolicyPage from '../../hooks/usePolicyPage';
import { sanitizedMarkup } from '../../utils/sanitize';

/**
 * Shared layout of the 4 policy pages: header, sticky "On this page" card (built from the
 * sections, the current one highlighted while scrolling) and the sections. The wording comes from
 * Hub → Content → Policy pages (or the built-in defaults).
 *
 * Two looks, copied from the original hand-written pages so nothing changes visually:
 * - "classic": Terms of Services, Returns & Refunds
 * - "modern":  Shipping Policy, Privacy Policy
 * The rich-text styles below give the plain HTML from the editor (p, strong, ul/li, a, h3, hr,
 * blockquote = highlighted notice) the same look the original pages had.
 */

const POPPINS = { fontFamily: 'Poppins, "Poppins Fallback", sans-serif' };

const LOOKS = {
    classic: {
        root: 'w-full bg-white min-h-screen',
        header: 'w-full py-4 text-center',
        headerInner: 'main-container',
        h1: 'text-[48px] font-semibold font-weight-600 md:text-[46px] text-[#214A9E] leading-tight mb-4',
        intro: 'text-[16px] font-regular font-weight-400 text-[#6A6A6A] leading-[1.75] w-full mx-auto',
        layout: 'main-container px-4 sm:px-6 lg:px-8 py-16 flex flex-col lg:flex-row gap-12 lg:gap-16 items-start',
        layoutInner: null,
        sidebar: 'hidden lg:block w-[300px] shrink-0 sticky top-32 border border-slate-200 rounded-xl bg-white p-6 shadow-sm overflow-y-auto max-h-[calc(100vh-140px)] custom-scrollbar',
        sidebarTitle: 'text-[#214A9E] font-bold text-[15px] mb-6 pl-3',
        content: 'flex-1 min-w-0',
        notice: 'bg-[#fff9f2] border-l-[3px] border-[#ea580c] p-7 rounded-r-xl mb-14 shadow-sm text-[#9a3412] text-[13.5px] leading-[1.8] font-medium [&_p+p]:mt-[1.8em] [&_strong]:font-bold [&_strong]:text-[#ea580c] [&_a]:text-[#38bdf8] [&_a:hover]:underline',
        sections: 'space-y-16',
        section: 'scroll-mt-32',
        h2: 'text-[22px] font-bold text-[#214A9E] mb-6',
        body: 'text-[14.5px] leading-[1.8] text-slate-600 space-y-4 '
            + '[&_ul]:list-disc [&_ul]:pl-5 [&_ul>li+li]:mt-2 [&_li::marker]:text-slate-400 '
            + '[&_ol]:list-decimal [&_ol]:pl-5 [&_ol>li+li]:mt-2 '
            + '[&_strong]:font-bold [&_a]:text-[#38bdf8] [&_a:hover]:underline '
            + '[&_h3]:text-[19px] [&_h3]:text-[#214A9E] [&_h3]:!mt-8 [&_h3]:mb-4 [&_h3]:font-normal '
            + '[&_blockquote]:bg-[#fff9f2] [&_blockquote]:border-l-[3px] [&_blockquote]:border-[#ea580c] [&_blockquote]:px-5 [&_blockquote]:py-4 [&_blockquote]:rounded-r-xl [&_blockquote]:text-[#9a3412] [&_blockquote_strong]:text-[#ea580c] '
            + '[&_hr]:border-slate-100 [&_hr]:!mt-8',
    },
    modern: {
        root: 'w-full min-h-screen pb-20',
        header: 'w-full py-4 text-center border-b border-slate-100',
        headerInner: 'max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8',
        h1: 'text-4xl sm:text-5xl font-semibold text-[#214A9E] leading-tight',
        intro: 'text-[15px] sm:text-[16px] font-regular text-[#6A6A6A] leading-[1.75] max-w-[1440px] mx-auto',
        layout: 'max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 mt-12',
        layoutInner: 'flex flex-col lg:flex-row gap-8 items-start',
        sidebar: 'hidden lg:block w-[320px] bg-white rounded-3xl p-6 border border-[#E8E8E8] shadow-sm shrink-0 sticky top-[90px] text-left',
        sidebarTitle: 'text-[17px] font-semibold text-[#1E1E1E] mb-4 px-2',
        content: 'flex-grow w-full text-left',
        notice: 'bg-[#fef3c7]/40 border-l-4 border-amber-500 rounded-r-2xl p-6 text-[14.5px] leading-relaxed text-amber-900 [&_p+p]:mt-3 [&_strong]:font-bold [&_strong]:text-amber-950 [&_a]:underline',
        sections: null,
        section: 'scroll-mt-24 py-2',
        h2: 'text-2xl sm:text-3xl font-semibold text-[#214A9E] mb-4',
        body: 'text-[#6A6A6A] text-[15px] leading-[1.7] '
            + '[&_strong]:text-slate-800 [&_strong]:font-semibold '
            + '[&_ol]:list-decimal [&_ol]:pl-5 [&_ol>li+li]:mt-2 '
            + '[&_h3]:text-[19px] [&_h3]:text-[#214A9E] [&_h3]:font-semibold [&_h3]:!mt-6 '
            + '[&_blockquote]:text-[14.5px] [&_blockquote]:leading-relaxed [&_blockquote]:text-amber-900 [&_blockquote_strong]:font-bold [&_blockquote_strong]:text-amber-950 '
            + '[&_hr]:border-slate-100 [&_hr]:!mt-8 [&_hr+*]:!mt-4',
    },
};

/** Per-page details of the original pages (spacing, bullets, link colour). */
const PAGES = {
    terms: { look: 'classic', headerBorder: false },
    refunds: { look: 'classic', headerBorder: true },
    shipping: {
        look: 'modern',
        content: 'space-y-6',
        body: 'space-y-3 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:font-medium [&_ul>li+li]:mt-2 [&_a]:text-[#00E5FF] [&_a:hover]:underline',
        navWrap: false,
    },
    privacy: {
        look: 'modern',
        content: 'space-y-12 lg:max-w-[calc(100%-352px)]',
        section: 'pb-8',
        // Round navy dots instead of standard bullets
        body: 'space-y-4 [&_ul>li]:relative [&_ul>li]:pl-[18px] [&_ul>li+li]:mt-3 '
            + "[&_ul>li]:before:content-[''] [&_ul>li]:before:absolute [&_ul>li]:before:left-0 [&_ul>li]:before:top-[9px] [&_ul>li]:before:w-1.5 [&_ul>li]:before:h-1.5 [&_ul>li]:before:rounded-full [&_ul>li]:before:bg-[#214A9E] "
            + '[&_a]:text-[#00bfef] [&_a]:underline',
        navWrap: true,
        poppins: true,
    },
};

const num = (i) => String(i + 1).padStart(2, '0');

export default function PolicyPageLayout({ pageKey }) {
    const page = PAGES[pageKey];
    const look = LOOKS[page.look];
    const content = usePolicyPage(pageKey);
    const sections = content.sections;
    const navigate = useNavigate();
    const font = page.poppins ? POPPINS : undefined;

    const [activeSection, setActiveSection] = useState(sections[0]?.id);

    // Highlight the section being read: the last one whose top passed the reading line
    useEffect(() => {
        const handleScroll = () => {
            if (!sections.length) return;
            if (window.scrollY < 100) { setActiveSection(sections[0].id); return; }
            if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 60) {
                setActiveSection(sections[sections.length - 1].id);
                return;
            }
            let current = sections[0].id;
            for (const s of sections) {
                const el = document.getElementById(s.id);
                if (el && el.getBoundingClientRect().top <= 220) current = s.id;
            }
            setActiveSection(current);
        };
        window.addEventListener('scroll', handleScroll, { passive: true });
        handleScroll();
        return () => window.removeEventListener('scroll', handleScroll);
    }, [sections]);

    const scrollToSection = (e, id) => {
        e.preventDefault();
        const el = document.getElementById(id);
        if (el) {
            window.scrollTo({ top: el.offsetTop - (page.look === 'classic' ? 100 : 120), behavior: 'smooth' });
            setActiveSection(id);
        }
    };

    // Links inside the editable text: site pages open without a full reload (like the original links)
    const onTextClick = (e) => {
        const a = e.target.closest?.('a');
        if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        const href = a.getAttribute('href') || '';
        // Only clean site paths ("/pages/faq"); "//x" or "/\x" mean another website to the browser
        if (a.target === '_blank' || !/^\/(?![/\\])/.test(href) || href.includes('\\')) return;
        e.preventDefault();
        navigate(href);
    };

    const sidebarItems = sections.map((s, i) => ({ id: s.id, num: num(i), title: s.navTitle || s.title }));

    const sidebar = page.look === 'classic' ? (
        <div className={look.sidebar}>
            <h3 className={look.sidebarTitle}>On this page</h3>
            <ul className="space-y-1 relative">
                {sidebarItems.map((item) => (
                    <li key={item.id}>
                        <a
                            href={`#${item.id}`}
                            onClick={(e) => scrollToSection(e, item.id)}
                            className={`flex items-start gap-3.5 py-2.5 px-3 rounded-lg text-[13.5px] transition-colors ${activeSection === item.id
                                ? 'bg-[#e6effc] text-[#214A9E] font-bold'
                                : 'text-slate-500 hover:text-[#214A9E] hover:bg-slate-50 font-medium'
                                }`}
                        >
                            <span className={`text-[11px] mt-1 shrink-0 ${activeSection === item.id ? 'opacity-100' : 'opacity-50'}`}>{item.num}</span>
                            <span className="leading-tight">{item.title}</span>
                        </a>
                    </li>
                ))}
            </ul>
        </div>
    ) : (
        <aside className={look.sidebar}>
            <h3 className={look.sidebarTitle} style={font}>On this page</h3>
            <nav className="space-y-1">
                {sidebarItems.map((item) => (
                    <button
                        key={item.id}
                        type="button"
                        onClick={(e) => scrollToSection(e, item.id)}
                        className={`w-full flex ${page.navWrap ? 'items-start' : 'items-center'} gap-3.5 px-3 py-2.5 rounded-lg text-[14.5px] transition-all ${activeSection === item.id
                            ? 'bg-[#F0F5FB] text-[#214A9E] font-semibold'
                            : 'text-slate-600 hover:text-black hover:bg-slate-50 font-medium'
                            }`}
                        style={font}
                    >
                        <span className={`text-[14px] shrink-0 w-5 ${page.navWrap ? 'pt-0.5' : ''} ${activeSection === item.id ? 'text-[#214A9E] font-bold' : 'text-[#94A3B8]'}`}>
                            {item.num}
                        </span>
                        <span className={`flex-1 text-left ${page.navWrap ? 'whitespace-normal' : 'whitespace-nowrap'}`}>{item.title}</span>
                    </button>
                ))}
            </nav>
        </aside>
    );

    const notice = content.notice ? (
        <div className={look.notice} style={font} onClick={onTextClick} dangerouslySetInnerHTML={sanitizedMarkup(content.notice)} />
    ) : null;

    const sectionList = sections.map((s) => (
        <section key={s.id} id={s.id} className={`${look.section} ${page.section || ''}`}>
            <h2 className={look.h2} style={font}>{s.title}</h2>
            <div
                className={`${look.body} ${page.body || ''}`}
                style={font}
                onClick={onTextClick}
                dangerouslySetInnerHTML={sanitizedMarkup(s.html)}
            />
        </section>
    ));

    const main = page.look === 'classic' ? (
        <div className={look.content}>
            {notice}
            <div className={look.sections}>{sectionList}</div>
        </div>
    ) : (
        <div className={`${look.content} ${page.content || ''}`}>
            {notice}
            {sectionList}
        </div>
    );

    return (
        <div className={look.root}>
            <section className={`${look.header} ${page.look === 'classic' && page.headerBorder ? 'border-b border-slate-100' : ''}`}>
                <div className={look.headerInner}>
                    <h1 className={`${look.h1} ${page.look === 'modern' ? (content.intro ? 'mb-6' : 'mb-4') : ''}`} style={POPPINS}>
                        {content.title}
                    </h1>
                    {content.intro ? <p className={look.intro}>{content.intro}</p> : null}
                </div>
            </section>

            {look.layoutInner ? (
                <div className={look.layout}>
                    <div className={look.layoutInner}>
                        {sidebar}
                        {main}
                    </div>
                </div>
            ) : (
                <div className={look.layout}>
                    {sidebar}
                    {main}
                </div>
            )}
        </div>
    );
}
