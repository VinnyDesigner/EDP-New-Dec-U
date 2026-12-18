import { Suspense, lazy, useId, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useApp } from '../i18n';
import { MOTION, EASE_SETTLE, useExplore } from '../motion';
import { APPLICATIONS, CATALOGUES } from '../data/resources';
import type { LayerId } from '../data/geo';
import { matchMarker } from '../data/abudhabiBoundary';
import { IconSearch } from './Icons';

gsap.registerPlugin(ScrollTrigger);

const HeroMap3D = lazy(() => import('./HeroMap3D').then((m) => ({ default: m.HeroMap3D })));

interface Hit {
  id: string;
  type: 1 | 2 | 3; // topic · application · data catalogue
  label: string;
  labelAr: string;
  /** Hero map marker associated with this topic (only where a real association exists) */
  markerId?: string;
  geo?: { center: [number, number]; zoom: number; layer: LayerId };
}

/** Topics include the four suggested topics from the approved wireframe. */
const TOPICS: Hit[] = [
  { id: 't-air', type: 1, label: 'Air Quality', labelAr: 'جودة الهواء', markerId: 'm-air', geo: { center: [54.45, 24.4], zoom: 9.4, layer: 'air' } },
  { id: 't-marine', type: 1, label: 'Marine Water Quality', labelAr: 'جودة المياه البحرية', markerId: 'm-marine', geo: { center: [53.25, 24.28], zoom: 8.6, layer: 'protected' } },
  { id: 't-change', type: 1, label: 'Change Detection', labelAr: 'رصد التغيّر', markerId: 'm-change', geo: { center: [54.61, 24.26], zoom: 10, layer: 'protected' } },
  { id: 't-wildlife', type: 1, label: 'Wildlife Monitoring', labelAr: 'مراقبة الحياة الفطرية', markerId: 'm-bio', geo: { center: [54.43, 24.44], zoom: 10, layer: 'mangroves' } },
  { id: 't-groundwater', type: 1, label: 'Groundwater', labelAr: 'المياه الجوفية', markerId: 'm-water', geo: { center: [53.78, 23.12], zoom: 9, layer: 'groundwater' } },
  { id: 't-mangroves', type: 1, label: 'Mangroves', labelAr: 'أشجار القرم', markerId: 'm-bio', geo: { center: [54.5, 24.55], zoom: 9.8, layer: 'mangroves' } },
];

const SUGGESTED_IDS = ['t-air', 't-marine', 't-change', 't-wildlife'];

const INDEX: Hit[] = [
  ...TOPICS,
  ...APPLICATIONS.map((a) => ({ id: a.id, type: 2 as const, label: a.name, labelAr: a.nameAr })),
  ...CATALOGUES.map((c) => ({ id: c.id, type: 3 as const, label: c.name, labelAr: c.nameAr })),
];

export function Hero() {
  const { t, lang, reduced } = useApp();
  const { focusMap, selectResource } = useExplore();
  const root = useRef<HTMLElement>(null);
  const copy = useRef<HTMLDivElement>(null);
  const [q, setQ] = useState('');
  const [focusId, setFocusId] = useState<string | null>(null);

  /* GSAP — subtle scroll depth on hero copy. Scrub only; never pins or hijacks. */
  useLayoutEffect(() => {
    if (reduced) return;
    const ctx = gsap.context(() => {
      gsap.to(copy.current, {
        yPercent: -6,
        opacity: 0.4,
        ease: 'none',
        scrollTrigger: { trigger: root.current, start: '25% top', end: 'bottom top', scrub: 0.6 },
      });
    }, root);
    return () => ctx.revert();
  }, [reduced]);

  const scrollTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });

  /** Live query → spatial preview (restores default view when cleared). */
  const onQueryChange = (value: string) => {
    setQ(value);
    if (!value.trim()) {
      setFocusId(null);
      return;
    }
    const m = matchMarker(value);
    setFocusId(m ? m.id : null);
  };

  /** Selecting a result: spatial topics update the preview; resources open in Explore. */
  const onPick = (hit: Hit) => {
    setQ(lang === 'ar' ? hit.labelAr : hit.label);
    if (hit.type === 1) {
      if (hit.markerId) setFocusId(hit.markerId);
      if (hit.geo) focusMap({ ...hit.geo, label: lang === 'ar' ? hit.labelAr : hit.label });
    } else {
      selectResource(hit.id);
      scrollTo('explore');
    }
  };

  const words = [t.heroTitle1, t.heroTitle2].filter(Boolean);
  const suggested = SUGGESTED_IDS.map((id) => TOPICS.find((x) => x.id === id)!);

  return (
    <section id="top" ref={root} className="hero on-dark" aria-labelledby="hero-title">
      <div className="hero__atmos" aria-hidden="true">
        <div className="hero__atmos-drift" />
        {/* High-resolution procedural organic topographic contour texture masked around upper-centre & lower-right */}
        <div className="hero__topo-tex" />
      </div>
      <div className="container hero__inner">
        {/* ---------- Left: content & search ---------- */}
        <div className="hero__copy" ref={copy}>
          <motion.div className="hero__kicker-chip" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, duration: 0.65, ease: EASE_SETTLE }}>
            <span className="hero__kicker-badge">EDP</span>
            <span className="hero__kicker-text">{t.heroKicker}</span>
          </motion.div>

          <h1 id="hero-title" className="hero__title">
            {words.map((w, i) => (
              <span key={i} className="hero__line">
                <motion.span
                  className={i >= 1 ? 'hero__accent' : undefined}
                  initial={{ y: '105%' }}
                  animate={{ y: 0 }}
                  transition={{ duration: 1.05, ease: EASE_SETTLE, delay: 0.3 + i * 0.09 }}
                >
                  {w}
                </motion.span>
              </span>
            ))}
          </h1>

          <motion.p className="hero__lead" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ ...MOTION.surface, delay: 0.7 }}>
            {t.heroLead}
          </motion.p>

          <motion.div className="hero__discover" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ ...MOTION.surface, delay: 0.85 }}>
            <GlobalSearch value={q} onChange={onQueryChange} onPick={onPick} />

            <div className="hero__suggest">
              <span className="hero__suggest-label">{t.suggested}</span>
              <ul className="hero__chips">
                {suggested.map((s, i) => (
                  <li key={s.id}>
                    <button
                      type="button"
                      className="hero__chip"
                      aria-pressed={focusId === s.markerId}
                      onClick={() => onPick(s)}
                    >
                      {t.suggestedTopics[i]}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </motion.div>
        </div>

        {/* ---------- Right: Environmental Explorer (3D) ---------- */}
        <motion.div
          className="hero__mapcol"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, ease: EASE_SETTLE, delay: 0.4 }}
        >
          <Suspense fallback={<div className="hx hx--loading" aria-busy="true"><div className="hx__frame" /></div>}>
            <HeroMap3D focusId={focusId} onFocus={setFocusId} />
          </Suspense>
        </motion.div>
      </div>
    </section>
  );
}

function GlobalSearch({ value, onChange, onPick }: { value: string; onChange: (v: string) => void; onPick: (h: Hit) => void }) {
  const { t, lang } = useApp();
  const [open, setOpen] = useState(false);
  const [cursor, setCursor] = useState(0);
  const listId = useId();

  const results = useMemo(() => {
    const term = value.trim().toLowerCase();
    if (!term) return [];
    return INDEX.filter((h) => h.label.toLowerCase().includes(term) || h.labelAr.includes(term)).slice(0, 7);
  }, [value]);

  const pick = (h: Hit) => { setOpen(false); onPick(h); };

  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setOpen(true); setCursor((c) => Math.min(c + 1, results.length - 1)); }
    if (e.key === 'ArrowUp') { e.preventDefault(); setCursor((c) => Math.max(c - 1, 0)); }
    if (e.key === 'Escape') setOpen(false);
  };

  const typeLabel = (type: Hit['type']) =>
    type === 1 ? (lang === 'ar' ? 'موضوع' : 'Topic') : type === 2 ? t.apps : t.cats;

  return (
    <div className="search">
      <form
        className="search__field glass glass--primary"
        role="search"
        onSubmit={(e) => { e.preventDefault(); if (results[cursor]) pick(results[cursor]); }}
      >
        <IconSearch className="search__icon" width={20} height={20} />
        <input
          id="global-search"
          type="search"
          role="combobox"
          aria-expanded={open && results.length > 0}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={open && results[cursor] ? `opt-${results[cursor].id}` : undefined}
          autoComplete="off"
          placeholder={t.searchPlaceholder}
          value={value}
          onChange={(e) => { onChange(e.target.value); setOpen(true); setCursor(0); }}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 160)}
          onKeyDown={onKey}
        />
        <button type="submit" className="btn search__go">{t.searchGo}</button>
      </form>

      <AnimatePresence>
        {open && results.length > 0 && (
          <motion.ul
            id={listId}
            role="listbox"
            className="search__list glass glass--secondary"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.24, ease: EASE_SETTLE }}
          >
            {results.map((h, i) => (
              <li
                key={h.id}
                id={`opt-${h.id}`}
                role="option"
                aria-selected={i === cursor}
                className="search__opt"
                onMouseEnter={() => setCursor(i)}
                onMouseDown={(e) => { e.preventDefault(); pick(h); }}
              >
                <span className={`search__type search__type--${h.type}`}>{typeLabel(h.type)}</span>
                <span className="search__label">{lang === 'ar' ? h.labelAr : h.label}</span>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}
