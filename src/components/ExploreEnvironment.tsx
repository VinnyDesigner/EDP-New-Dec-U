import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import { useApp } from '../i18n';
import { EASE_DRIFT, EASE_SETTLE, MOTION, useExplore } from '../motion';
import { APPLICATIONS, CATALOGUES, THEMES, THEME_IMAGE, type Resource, type Theme } from '../data/resources';
import { IconArrow, IconChevronDown, IconClose, IconSearch } from './Icons';

/* ==========================================================================
   Section 02 · Explore Our Environment — Three-Zone Glass Workspace
   - Unified translucent outer glass container with resource-driven ambient diffusion
   - Top Left (65%): Clean high-res dynamic resource preview (zero overlaid title/desc)
   - Bottom Left (65%): Compact Applications/Data Catalogue switch + prev/next +
     horizontally scrollable uniform thumbnail cards (4–5 visible at once)
   - Right Side (35%): Permanent full-height frosted details panel with title,
     description, capabilities/collections, coverage/info, inline access expansion
     and Explore Application / Browse Catalogue primary CTA
   - View All Resources directory holds search, theme filters & full 25+8 inventory
   ========================================================================== */

type Kind = 'app' | 'catalogue';
type EnvThemeFilter = 'all' | 'air' | 'water' | 'land' | 'wildlife' | 'waste';

interface ThemeFilterDef {
  id: EnvThemeFilter;
  en: string;
  ar: string;
  themes: Theme[];
}

const ENV_FILTERS: ThemeFilterDef[] = [
  { id: 'all', en: 'All', ar: 'الكل', themes: ['air', 'climate', 'marine', 'water', 'land', 'biodiversity', 'waste'] },
  { id: 'air', en: 'Air', ar: 'الهواء', themes: ['air', 'climate'] },
  { id: 'water', en: 'Water', ar: 'المياه', themes: ['marine', 'water'] },
  { id: 'land', en: 'Land', ar: 'الأرض', themes: ['land'] },
  { id: 'wildlife', en: 'Wildlife', ar: 'الحياة الفطرية', themes: ['biodiversity'] },
  { id: 'waste', en: 'Waste', ar: 'النفايات', themes: ['waste'] },
];

export function ExploreEnvironment() {
  const { t, lang, reduced } = useApp();
  const { selectedResource } = useExplore();
  const [kind, setKind] = useState<Kind>('app');
  const [envFilter, setEnvFilter] = useState<EnvThemeFilter>('all');
  const [q, setQ] = useState('');
  const [selId, setSelId] = useState(APPLICATIONS[0].id);
  const [moreOpen, setMoreOpen] = useState(false);
  const [allOpen, setAllOpen] = useState(false);

  const railRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const pool = kind === 'app' ? APPLICATIONS : CATALOGUES;

  /* Respond to Hero global search or map selection */
  useEffect(() => {
    if (!selectedResource) return;
    const k: Kind = selectedResource.startsWith('cat') ? 'catalogue' : 'app';
    setKind(k);
    setEnvFilter('all');
    setQ('');
    setSelId(selectedResource);
    setAllOpen(false);
  }, [selectedResource]);

  const activeFilterDef = useMemo(
    () => ENV_FILTERS.find((f) => f.id === envFilter) ?? ENV_FILTERS[0],
    [envFilter]
  );

  /* Filtered list used by both the directory and the workspace */
  const list = useMemo(() => {
    const term = q.trim().toLowerCase();
    const allowed = new Set(activeFilterDef.themes);
    return pool.filter((r) => {
      const themeMatch = envFilter === 'all' || allowed.has(r.theme);
      const queryMatch =
        !term ||
        r.name.toLowerCase().includes(term) ||
        r.nameAr.includes(term) ||
        r.summary.toLowerCase().includes(term);
      return themeMatch && queryMatch;
    });
  }, [pool, envFilter, activeFilterDef, q]);

  const activeIdx = useMemo(() => {
    if (list.length === 0) return -1;
    const i = list.findIndex((r) => r.id === selId);
    return i >= 0 ? i : 0;
  }, [list, selId]);

  const selected: Resource = (activeIdx >= 0 ? list[activeIdx] : pool[0]) ?? pool[0];

  /* Smoothly scroll selected thumbnail into view inside the horizontal rail */
  const scrollCardIntoView = useCallback(
    (id: string) => {
      const card = cardRefs.current[id];
      const rail = railRef.current;
      if (!card || !rail) return;
      const targetLeft = card.offsetLeft - rail.clientWidth / 2 + card.clientWidth / 2;
      rail.scrollTo({ left: Math.max(0, targetLeft), behavior: reduced ? 'auto' : 'smooth' });
    },
    [reduced]
  );

  const selectById = useCallback(
    (id: string) => {
      setSelId(id);
      requestAnimationFrame(() => scrollCardIntoView(id));
    },
    [scrollCardIntoView]
  );

  const goStep = useCallback(
    (delta: number) => {
      if (list.length <= 1 || activeIdx < 0) return;
      const nextIdx = (activeIdx + delta + list.length) % list.length;
      selectById(list[nextIdx].id);
    },
    [list, activeIdx, selectById]
  );

  const switchKind = (k: Kind) => {
    setKind(k);
    const nextPool = k === 'app' ? APPLICATIONS : CATALOGUES;
    const allowed = new Set(activeFilterDef.themes);
    const firstMatch =
      envFilter === 'all'
        ? nextPool[0]
        : nextPool.find((r) => allowed.has(r.theme)) ?? nextPool[0];
    setSelId(firstMatch.id);
    if (railRef.current) railRef.current.scrollTo({ left: 0, behavior: reduced ? 'auto' : 'smooth' });
  };

  const switchTheme = (f: EnvThemeFilter) => {
    setEnvFilter(f);
    const def = ENV_FILTERS.find((x) => x.id === f) ?? ENV_FILTERS[0];
    const allowed = new Set(def.themes);
    const firstMatch = f === 'all' ? pool[0] : pool.find((r) => allowed.has(r.theme));
    if (firstMatch) setSelId(firstMatch.id);
  };

  const title = (r: Resource) => (lang === 'ar' ? r.nameAr : r.name);
  const themeLabel = (id: Theme) => {
    const th = THEMES.find((x) => x.id === id);
    return th ? (lang === 'ar' ? th.ar : th.en) : id;
  };

  return (
    <section id="explore" className="ws3-sec on-dark section" aria-labelledby="ws3-title">
      <div className="container">
        {/* ---------- Section Header ---------- */}
        <motion.div
          className="ws3-head"
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={MOTION.surface}
        >
          <div className="ws3-head__copy">
            <h2 id="ws3-title" className="uenv__title">
              {lang === 'ar' ? 'استكشف بيئتنا' : 'Explore Our Environment'}
            </h2>
            <p className="uenv__lead">
              {lang === 'ar'
                ? 'استكشف المحاور البيئية والتطبيقات التفاعلية وفهارس البيانات المعتمدة عبر أبوظبي.'
                : 'Discover environmental themes, interactive applications and authoritative data catalogues across Abu Dhabi.'}
            </p>
          </div>

          <button
            type="button"
            className={`cine__all-btn glass glass--secondary ${allOpen ? 'is-open' : ''}`}
            aria-expanded={allOpen}
            onClick={() => setAllOpen((o) => !o)}
          >
            <span>{lang === 'ar' ? 'عرض جميع الموارد' : 'View All Resources'}</span>
            <IconChevronDown width={15} height={15} className={`cine__chev ${allOpen ? 'is-open' : ''}`} />
          </button>
        </motion.div>

        {/* ---------- Unified Three-Zone Translucent Glass Workspace ---------- */}
        <LayoutGroup id="ws3-workspace">
          <div
            className="ws3"
            onKeyDown={(e) => {
              if (e.key === 'ArrowRight') {
                e.preventDefault();
                goStep(lang === 'ar' ? -1 : 1);
              } else if (e.key === 'ArrowLeft') {
                e.preventDefault();
                goStep(lang === 'ar' ? 1 : -1);
              }
            }}
          >
            {/* Dynamic ambient colour diffusion driven by the selected resource image */}
            <div className="ws3__ambient" aria-hidden="true">
              <AnimatePresence mode="sync">
                <motion.img
                  key={`ws3-amb-${selected.theme}`}
                  src={THEME_IMAGE[selected.theme]}
                  alt=""
                  className="ws3__ambient-img"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 0.36 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: reduced ? 0 : 0.8, ease: EASE_DRIFT }}
                />
              </AnimatePresence>
              <div className="ws3__ambient-wash" />
            </div>

            {/* 65% Left (Top Preview + Bottom Selector) · 35% Right (Permanent Details) */}
            <div className="ws3__grid">
              {/* ---------- LEFT ZONE (65%) ---------- */}
              <div className="ws3__left">
                {/* Top Left: Clean High-Resolution Dynamic Resource Preview (NO overlaid title/desc) */}
                <div className="ws3__preview">
                  <AnimatePresence mode="sync">
                    <motion.img
                      key={`${selected.id}-${selected.theme}`}
                      src={THEME_IMAGE[selected.theme]}
                      alt={title(selected)}
                      className="ws3__preview-img"
                      initial={{ opacity: 0, scale: reduced ? 1 : 1.05 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: reduced ? 0 : 0.65, ease: EASE_SETTLE }}
                    />
                  </AnimatePresence>
                  <div className="ws3__preview-rim" aria-hidden="true" />
                </div>

                {/* Bottom Left: Resource Type Switch + Prev/Next + Horizontally Scrollable Thumbnails */}
                <div className="ws3__selector">
                  <div className="ws3__sel-bar">
                    <div className="cine__kinds ws3__kinds" role="tablist" aria-label={lang === 'ar' ? 'نوع المورد' : 'Resource type'}>
                      {(['app', 'catalogue'] as Kind[]).map((k) => {
                        const active = kind === k;
                        return (
                          <button
                            key={k}
                            type="button"
                            role="tab"
                            aria-selected={active}
                            className={`cine__ktab ${active ? 'is-active' : ''}`}
                            onClick={() => switchKind(k)}
                          >
                            {active && (
                              <motion.span
                                layoutId="ws3-kind-pill"
                                className="cine__ktab-bg"
                                transition={MOTION.settle}
                              />
                            )}
                            <span className="cine__ktab-label">{k === 'app' ? t.apps : t.cats}</span>
                          </button>
                        );
                      })}
                    </div>

                    <div className="ws3__nav">
                      <button
                        type="button"
                        className="cine__nav-btn ws3__nav-btn"
                        aria-label={lang === 'ar' ? 'المورد السابق' : 'Previous resource'}
                        disabled={list.length <= 1}
                        onClick={() => goStep(-1)}
                      >
                        <IconArrow width={15} height={15} className="cine__arrow-prev" />
                      </button>
                      <button
                        type="button"
                        className="cine__nav-btn ws3__nav-btn"
                        aria-label={lang === 'ar' ? 'المورد التالي' : 'Next resource'}
                        disabled={list.length <= 1}
                        onClick={() => goStep(1)}
                      >
                        <IconArrow width={15} height={15} />
                      </button>
                    </div>
                  </div>

                  {/* Horizontally Scrollable Uniform Thumbnail Cards (4–5 visible at once) */}
                  <div
                    ref={railRef}
                    className="ws3__rail"
                    role="listbox"
                    aria-label={kind === 'app' ? t.apps : t.cats}
                  >
                    {list.map((r) => {
                      const isSel = selected.id === r.id;
                      return (
                        <motion.button
                          key={r.id}
                          ref={(el) => { cardRefs.current[r.id] = el; }}
                          type="button"
                          role="option"
                          aria-selected={isSel}
                          className={`ws3__thumb glass--interactive ${isSel ? 'is-selected' : ''}`}
                          onClick={() => selectById(r.id)}
                          whileHover={reduced ? undefined : { y: -3 }}
                          transition={{ duration: 0.25, ease: EASE_SETTLE }}
                        >
                          <img
                            src={THEME_IMAGE[r.theme]}
                            alt=""
                            className="ws3__thumb-img"
                            loading="lazy"
                            draggable={false}
                          />
                          <span className="ws3__thumb-scrim" aria-hidden="true" />
                          <span className="ws3__thumb-name">{title(r)}</span>
                        </motion.button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* ---------- RIGHT ZONE (35%) — Permanent Dynamic Resource Details ---------- */}
              <aside className="ws3__details" aria-live="polite">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={selected.id}
                    className="ws3__details-inner"
                    initial="hidden"
                    animate="show"
                    exit="exit"
                    variants={{
                      hidden: {},
                      show: { transition: { staggerChildren: reduced ? 0 : 0.05 } },
                      exit: { transition: { duration: reduced ? 0 : 0.14 } },
                    }}
                  >
                    <div className="ws3__details-top">
                      <motion.span
                        className="ws3__theme-pill"
                        variants={{
                          hidden: { opacity: 0, y: reduced ? 0 : 6 },
                          show: { opacity: 1, y: 0, transition: { duration: reduced ? 0 : 0.35, ease: EASE_SETTLE } },
                          exit: { opacity: 0 },
                        }}
                      >
                        {themeLabel(selected.theme)}
                      </motion.span>

                      <motion.h3
                        className="ws3__res-title"
                        variants={{
                          hidden: { opacity: 0, y: reduced ? 0 : 10 },
                          show: { opacity: 1, y: 0, transition: { duration: reduced ? 0 : 0.4, ease: EASE_SETTLE } },
                          exit: { opacity: 0, y: reduced ? 0 : -4 },
                        }}
                      >
                        {title(selected)}
                      </motion.h3>

                      <motion.p
                        className="ws3__res-desc"
                        variants={{
                          hidden: { opacity: 0, y: reduced ? 0 : 8 },
                          show: { opacity: 1, y: 0, transition: { duration: reduced ? 0 : 0.38, ease: EASE_SETTLE } },
                          exit: { opacity: 0 },
                        }}
                      >
                        {selected.summary}
                      </motion.p>

                      {/* Key Capabilities (apps) / Available Data Collections (catalogues) */}
                      <motion.div
                        className="ws3__block"
                        variants={{
                          hidden: { opacity: 0, y: reduced ? 0 : 8 },
                          show: { opacity: 1, y: 0, transition: { duration: reduced ? 0 : 0.38, ease: EASE_SETTLE } },
                          exit: { opacity: 0 },
                        }}
                      >
                        <h4 className="ws3__blockh">{kind === 'app' ? t.capabilities : t.collections}</h4>
                        <ul className="ws3__list">
                          {selected.primary.map((item) => (
                            <li key={item}>{item}</li>
                          ))}
                        </ul>
                      </motion.div>

                      {/* Available Information (apps) / Spatial & Temporal Coverage (catalogues) */}
                      <motion.div
                        className="ws3__block"
                        variants={{
                          hidden: { opacity: 0, y: reduced ? 0 : 8 },
                          show: { opacity: 1, y: 0, transition: { duration: reduced ? 0 : 0.38, ease: EASE_SETTLE } },
                          exit: { opacity: 0 },
                        }}
                      >
                        <h4 className="ws3__blockh">{kind === 'app' ? t.information : t.coverage}</h4>
                        <dl className="ws3__metrics">
                          {selected.secondary.map((s) => (
                            <div key={s.label} className="ws3__metric">
                              <dt>{s.label}</dt>
                              <dd className="t-num">{s.value}</dd>
                            </div>
                          ))}
                        </dl>
                      </motion.div>

                      {/* Subtle Inline Expansion for Access & Metadata inside the right panel */}
                      <motion.div
                        className="ws3__access-wrap"
                        variants={{
                          hidden: { opacity: 0 },
                          show: { opacity: 1, transition: { duration: reduced ? 0 : 0.35 } },
                          exit: { opacity: 0 },
                        }}
                      >
                        <button
                          type="button"
                          className="ws3__access-toggle"
                          aria-expanded={moreOpen}
                          onClick={() => setMoreOpen((o) => !o)}
                        >
                          <span>{lang === 'ar' ? 'الوصول والبيانات الوصفية' : 'Access & metadata'}</span>
                          <IconChevronDown width={14} height={14} className={`cine__chev ${moreOpen ? 'is-open' : ''}`} />
                        </button>

                        <AnimatePresence initial={false}>
                          {moreOpen && (
                            <motion.div
                              className="ws3__access-body"
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: 'auto' }}
                              exit={{ opacity: 0, height: 0 }}
                              transition={{ duration: reduced ? 0 : 0.28, ease: EASE_SETTLE }}
                            >
                              <dl className="ws3__access-dl">
                                <div>
                                  <dt>{lang === 'ar' ? 'الفئة' : 'Audience'}</dt>
                                  <dd>{selected.access.audience}</dd>
                                </div>
                                <div>
                                  <dt>{lang === 'ar' ? 'الصيغة' : 'Format'}</dt>
                                  <dd>{selected.access.format}</dd>
                                </div>
                                <div>
                                  <dt>{lang === 'ar' ? 'التحديث' : 'Updated'}</dt>
                                  <dd>{selected.access.updated}</dd>
                                </div>
                              </dl>
                              <span className="ws3__note">{t.illustrative}</span>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </motion.div>
                    </div>

                    {/* Primary CTA anchored at bottom of right panel */}
                    <div className="ws3__details-foot">
                      <a href="#open" className="btn btn--primary-nav ws3__cta">
                        <span>
                          {kind === 'app'
                            ? lang === 'ar' ? 'استكشف التطبيق' : 'Explore Application'
                            : lang === 'ar' ? 'تصفح الفهرس' : 'Browse Catalogue'}
                        </span>
                        <IconArrow width={15} height={15} />
                      </a>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </aside>
            </div>
          </div>
        </LayoutGroup>

        {/* ---------- View All Resources Directory (Search, Theme Filters & Complete Inventory) ---------- */}
        <AnimatePresence initial={false}>
          {allOpen && (
            <motion.div
              className="cine__drawer-wrap"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: reduced ? 0 : 0.36, ease: EASE_SETTLE }}
            >
              <div className="cine__inventory glass glass--secondary">
                <div className="cine__inv-head">
                  <h4 className="cine__inv-title">
                    {lang === 'ar' ? 'دليل الموارد البيئية' : 'Resource Directory'}
                  </h4>
                  <button
                    type="button"
                    className="cine__inv-close"
                    aria-label={lang === 'ar' ? 'إغلاق' : 'Close'}
                    onClick={() => setAllOpen(false)}
                  >
                    <IconClose width={14} height={14} />
                  </button>
                </div>

                <div className="cine__dir-controls">
                  <div className="cine__kinds" role="tablist" aria-label={lang === 'ar' ? 'نوع المورد' : 'Resource type'}>
                    {(['app', 'catalogue'] as Kind[]).map((k) => {
                      const active = kind === k;
                      return (
                        <button
                          key={k}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          className={`cine__ktab ${active ? 'is-active' : ''}`}
                          onClick={() => switchKind(k)}
                        >
                          {active && (
                            <motion.span
                              layoutId="ws3-dir-kind"
                              className="cine__ktab-bg"
                              transition={MOTION.settle}
                            />
                          )}
                          <span className="cine__ktab-label">{k === 'app' ? t.apps : t.cats}</span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="cine__themes" role="tablist" aria-label={lang === 'ar' ? 'المحاور البيئية' : 'Environmental themes'}>
                    {ENV_FILTERS.map((f) => {
                      const active = envFilter === f.id;
                      return (
                        <button
                          key={f.id}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          className={`cine__ttab ${active ? 'is-active' : ''}`}
                          onClick={() => switchTheme(f.id)}
                        >
                          {active && (
                            <motion.span
                              layoutId="ws3-dir-theme"
                              className="cine__ttab-bg"
                              transition={MOTION.settle}
                            />
                          )}
                          <span className="cine__ttab-label">{lang === 'ar' ? f.ar : f.en}</span>
                        </button>
                      );
                    })}
                  </div>

                  <label className="cine__search">
                    <IconSearch width={15} height={15} />
                    <span className="sr-only">{t.filterSearch}</span>
                    <input
                      type="search"
                      placeholder={lang === 'ar' ? 'ابحث في الموارد...' : 'Search resources...'}
                      value={q}
                      onChange={(e) => setQ(e.target.value)}
                    />
                    {q && (
                      <button
                        type="button"
                        className="cine__search-clear"
                        aria-label={lang === 'ar' ? 'مسح البحث' : 'Clear search'}
                        onClick={() => setQ('')}
                      >
                        <IconClose width={12} height={12} />
                      </button>
                    )}
                  </label>
                </div>

                {list.length > 0 ? (
                  <ul className="cine__inv-grid">
                    {list.map((r) => {
                      const isSel = selected.id === r.id;
                      return (
                        <li key={r.id}>
                          <button
                            type="button"
                            className={`cine__inv-item glass--interactive ${isSel ? 'is-selected' : ''}`}
                            onClick={() => {
                              selectById(r.id);
                              setAllOpen(false);
                            }}
                          >
                            <span className="cine__inv-name">{title(r)}</span>
                            <span className="cine__inv-theme">{themeLabel(r.theme)}</span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  <p className="cine__inv-empty">{t.noResults}</p>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
