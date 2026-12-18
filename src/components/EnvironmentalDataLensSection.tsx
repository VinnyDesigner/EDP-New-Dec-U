import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import { useApp } from '../i18n';
import { EASE_DRIFT, EASE_SETTLE, useExplore } from '../motion';
import {
  LENS_CATALOGUES,
  LENS_THEMES,
  RADIAL_THEMES,
  type EnvironmentalTheme,
  type LensCatalogueItem,
} from '../data/lensCatalogues';
import { IconArrow, IconArrowUpRight, IconLayers } from './Icons';
import '../styles/lens.css';

/* ==========================================================================
   Section 02 · Design Option 2 — Environmental Data Lens
   "One Lens. Multiple Environmental Perspectives."
   - State 1: Environmental Discovery (All overview, central optical lens,
              radial theme selectors, environmental context & catalogue index)
   - State 2: Theme Exploration (active theme accent, rotating optical ring,
              iris image reveal, hover catalogue preview inside lens)
   - State 3: Expanded Catalogue Experience (shared-element transformation of
              the circular lens into an inline editorial catalogue view with
              metadata, AI models, platforms, Add to Request & Preview on Map)
   ========================================================================== */

type LensView = 'discovery' | 'expanded';

function ThemeIcon({ theme, size = 18 }: { theme: EnvironmentalTheme; size?: number }) {
  const common = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.65,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true as const,
  };
  switch (theme) {
    case 'air':
      return (
        <svg {...common}>
          <path d="M3 8.5h11.5a2.5 2.5 0 1 0-2.5-2.5" />
          <path d="M3 13h15.5a2.5 2.5 0 1 1-2.5 2.5" />
          <path d="M3 17.5h7.5a2 2 0 1 1-2 2" />
        </svg>
      );
    case 'water':
      return (
        <svg {...common}>
          <path d="M12 3.2c-3.2 4.3-6 7.5-6 11a6 6 0 0 0 12 0c0-3.5-2.8-6.7-6-11Z" />
          <path d="M9.5 14.8a2.6 2.6 0 0 0 2.5 2.2" />
        </svg>
      );
    case 'land':
      return (
        <svg {...common}>
          <path d="m3 18 6.2-9.5L13.5 15l2.8-4L21 18H3Z" />
          <path d="M6.8 12.2 9.2 14l2.3-2.2" />
        </svg>
      );
    case 'wildlife':
      return (
        <svg {...common}>
          <path d="M12 20c4.5-1.4 7.5-5.6 7.5-11.2 0-1.6-.2-3-.6-4.3-5.2.3-9.8 3.2-11.8 7.8-.6 1.4-.9 2.9-.9 4.5" />
          <path d="M5.5 20.5c2.2-3.4 5.4-6.4 9.5-8.7" />
        </svg>
      );
    case 'waste':
      return (
        <svg {...common}>
          <path d="M7.5 19.5H5a2 2 0 0 1-1.7-3l2.4-4.1" />
          <path d="M14.5 19.5h4.5a2 2 0 0 0 1.7-3l-2.1-3.6" />
          <path d="M9.1 7.2 10.3 5a2 2 0 0 1 3.4 0l2.4 4.1" />
          <path d="m14 9.2 2.4.1.6-2.3" />
          <path d="m16.2 17.6-1.7 1.9 1.7 1.9" />
          <path d="m5.5 14.5.2-2.4-2.3.5" />
        </svg>
      );
    default:
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="8" />
          <circle cx="12" cy="12" r="3" />
          <path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22" />
        </svg>
      );
  }
}

function CatalogueIcon({ id, theme }: { id: string; theme: Exclude<EnvironmentalTheme, 'all'> }) {
  const common = {
    width: 17,
    height: 17,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.65,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true as const,
  };
  if (id === 'fisheries') {
    return (
      <svg {...common}>
        <path d="M3 12c3.2-4.2 8.8-5.5 14.2-2.2L21 7.5v9l-3.8-2.3C11.8 17.5 6.2 16.2 3 12Z" />
        <circle cx="8.2" cy="11.4" r="0.8" fill="currentColor" />
      </svg>
    );
  }
  if (id === 'groundwater') {
    return (
      <svg {...common}>
        <path d="m12 3 8.5 4.6L12 12.2 3.5 7.6 12 3Z" />
        <path d="m3.5 12 8.5 4.6 8.5-4.6" />
        <path d="m3.5 16.4 8.5 4.6 8.5-4.6" />
      </svg>
    );
  }
  return <ThemeIcon theme={theme} size={17} />;
}

/** Polar coordinates for the 5 radial theme selectors around the optical lens */
function radialPosition(angleDeg: number, radiusPct = 49.5) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    left: `${50 + Math.cos(rad) * radiusPct}%`,
    top: `${50 + Math.sin(rad) * radiusPct}%`,
  };
}

export function EnvironmentalDataLensSection() {
  const { lang, reduced } = useApp();
  const { focusMap, selectedResource, selectedResourceNonce } = useExplore();

  const [activeTheme, setActiveTheme] = useState<EnvironmentalTheme>('all');
  const [selectedCatalogueId, setSelectedCatalogueId] = useState<string | null>(null);
  const [previewCatalogueId, setPreviewCatalogueId] = useState<string | null>(null);
  const [activeView, setActiveView] = useState<LensView>('discovery');
  const [inView, setInView] = useState(true);
  const [lensParallax, setLensParallax] = useState({ x: 0, y: 0 });

  const sectionRef = useRef<HTMLElement>(null);
  const lastTriggerRef = useRef<HTMLButtonElement | null>(null);
  const catBtnRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  /* Pause ambient effects when section leaves viewport */
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      (entries) => setInView(entries[0]?.isIntersecting ?? true),
      { threshold: 0.05 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  /* Sync if user clicked a catalogue/resource button from Hero, Spatial Map, or AI Intelligence */
  useEffect(() => {
    if (!selectedResource) return;
    const ALIAS: Record<string, string> = {
      'cat-air': 'air-quality',
      'cat-marine': 'marine-water-quality',
      'cat-biodiversity': 'protected-area',
      'cat-groundwater': 'groundwater',
      'cat-soil': 'soil',
      'cat-land': 'soil',
      'cat-waste': 'waste-management',
    };
    const resolvedId = ALIAS[selectedResource] ?? selectedResource;
    const match = LENS_CATALOGUES.find(
      (c) =>
        c.id === resolvedId ||
        c.sourceCatId === resolvedId ||
        Boolean(c.applications?.some((a) => a.id === resolvedId))
    );
    if (match) {
      setActiveTheme(match.theme);
      setSelectedCatalogueId(match.id);
      setPreviewCatalogueId(null);
      setActiveView('expanded');
      sectionRef.current?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    }
  }, [selectedResource, selectedResourceNonce, reduced]);

  const visibleCatalogues = useMemo(
    () =>
      activeTheme === 'all'
        ? LENS_CATALOGUES
        : LENS_CATALOGUES.filter((c) => c.theme === activeTheme),
    [activeTheme]
  );

  const selectedCatalogue = useMemo(
    () => LENS_CATALOGUES.find((c) => c.id === selectedCatalogueId) ?? null,
    [selectedCatalogueId]
  );

  const previewCatalogue = useMemo(
    () => LENS_CATALOGUES.find((c) => c.id === previewCatalogueId) ?? null,
    [previewCatalogueId]
  );

  const displayThemeKey: EnvironmentalTheme = previewCatalogue
    ? previewCatalogue.theme
    : activeTheme;
  const themeMeta = LENS_THEMES[displayThemeKey];
  const activeThemeMeta = LENS_THEMES[activeTheme];

  const lensImage = previewCatalogue ? previewCatalogue.image : activeThemeMeta.image;

  const lensTitle = previewCatalogue
    ? lang === 'ar'
      ? previewCatalogue.nameAr
      : previewCatalogue.nameEn
    : activeTheme === 'all'
      ? lang === 'ar'
        ? 'نظرة بيئية شاملة'
        : 'Environmental Overview'
      : lang === 'ar'
        ? activeThemeMeta.ar
        : activeThemeMeta.en;

  const lensSubtitle = previewCatalogue
    ? lang === 'ar'
      ? LENS_THEMES[previewCatalogue.theme].lensLabelAr
      : LENS_THEMES[previewCatalogue.theme].lensLabelEn
    : activeTheme === 'all'
      ? ''
      : lang === 'ar'
        ? activeThemeMeta.lensLabelAr
        : activeThemeMeta.lensLabelEn;

  /* Return to discovery lens + restore keyboard focus */
  const handleBackToLens = useCallback(() => {
    const restoreId = selectedCatalogueId;
    setActiveView('discovery');
    setPreviewCatalogueId(null);
    requestAnimationFrame(() => {
      if (restoreId && catBtnRefs.current[restoreId]) {
        catBtnRefs.current[restoreId]?.focus();
      } else {
        lastTriggerRef.current?.focus();
      }
    });
  }, [selectedCatalogueId]);

  /* Escape key returns from expanded view to the optical lens */
  useEffect(() => {
    if (activeView !== 'expanded') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        handleBackToLens();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeView, handleBackToLens]);

  const selectTheme = (th: EnvironmentalTheme) => {
    setActiveTheme(th);
    setPreviewCatalogueId(null);
    if (activeView === 'expanded') {
      setActiveView('discovery');
    }
  };

  const openCatalogue = (cat: LensCatalogueItem, trigger?: HTMLButtonElement | null) => {
    if (trigger) lastTriggerRef.current = trigger;
    setSelectedCatalogueId(cat.id);
    setPreviewCatalogueId(null);
    setActiveView('expanded');
  };

  /* Catalogue-to-catalogue navigation inside expanded view */
  const navPool = visibleCatalogues.length > 0 ? visibleCatalogues : LENS_CATALOGUES;
  const currentIdx = selectedCatalogue
    ? navPool.findIndex((c) => c.id === selectedCatalogue.id)
    : -1;
  const prevCat =
    navPool.length > 1 && currentIdx >= 0
      ? navPool[(currentIdx - 1 + navPool.length) % navPool.length]
      : null;
  const nextCat =
    navPool.length > 1 && currentIdx >= 0
      ? navPool[(currentIdx + 1) % navPool.length]
      : null;

  const handlePreviewOnMap = (cat: LensCatalogueItem) => {
    if (!cat.mapFocus) return;
    focusMap(cat.mapFocus);
    document.getElementById('spatial')?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
  };

  const handleLensPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reduced || e.pointerType === 'touch') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setLensParallax({ x: nx * -14, y: ny * -14 });
  };

  const resetLensParallax = () => setLensParallax({ x: 0, y: 0 });

  const accentStyle = {
    '--edl-accent': themeMeta.accent,
    '--edl-accent-soft': themeMeta.accentSoft,
  } as CSSProperties;

  const activeRingRotation =
    activeTheme === 'all' ? 0 : LENS_THEMES[activeTheme].angleDeg;

  return (
    <section
      ref={sectionRef}
      id="explore"
      className={`edl on-dark section ${!inView ? 'is-paused' : ''}`}
      style={accentStyle}
      aria-labelledby="edl-title"
    >
      {/* Subtle atmospheric topographic backdrop blended into the page */}
      <div className="edl__bg" aria-hidden="true">
        <div className="edl__bg-glow" />
        <div className="edl__bg-topo" />
      </div>

      <div className="container edl__inner">
        {/* ---------- Section Introduction ---------- */}
        <motion.header
          className="edl__intro"
          initial={{ opacity: 0, y: reduced ? 0 : 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: reduced ? 0 : 0.6, ease: EASE_SETTLE }}
        >
          <span className="edl__eyebrow">
            {lang === 'ar' ? 'مستكشف البيانات البيئية' : 'Environmental Data Explorer'}
          </span>
          <h2 id="edl-title" className="edl__title">
            {lang === 'ar' ? (
              <>
                <span className="edl__title-base">شاهد البيئة </span>
                <span className="edl__title-accent">بمنظور مختلف.</span>
              </>
            ) : (
              <>
                <span className="edl__title-base">See the Environment </span>
                <span className="edl__title-accent">Differently.</span>
              </>
            )}
          </h2>
          <p className="edl__lead">
            {lang === 'ar'
              ? 'استكشف بيانات الهواء والمياه والأراضي والحياة الفطرية والنفايات عبر منصة مترابطة واحدة.'
              : 'Explore air, water, land, wildlife and waste data on one connected platform.'}
          </p>
        </motion.header>

        {/* ---------- Interactive Stage (Discovery ↔ Expanded Lens Reveal) ---------- */}
        <LayoutGroup id="edl-lens-stage">
          <AnimatePresence mode="wait">
            {activeView === 'discovery' ? (
              <motion.div
                key="edl-discovery"
                className="edl__discovery"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: reduced ? 0 : 0.35, ease: EASE_SETTLE }}
              >
                {/* ===== LEFT AREA (~25%): Environmental Context ===== */}
                <div className="edl__context">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeTheme}
                      className="edl__context-body"
                      initial={{ opacity: 0, y: reduced ? 0 : 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: reduced ? 0 : -8 }}
                      transition={{ duration: reduced ? 0 : 0.4, ease: EASE_SETTLE }}
                    >
                      <span className="edl__theme-code">
                        {activeTheme === 'all'
                          ? lang === 'ar'
                            ? 'النظرة الشاملة'
                            : 'OVERVIEW'
                          : lang === 'ar'
                            ? `المحور ${activeThemeMeta.index}`
                            : `THEME ${activeThemeMeta.index}`}
                      </span>

                      <h3 className="edl__theme-heading">
                        {lang === 'ar' ? activeThemeMeta.ar : activeThemeMeta.en}
                      </h3>

                      <p className="edl__theme-desc">
                        {lang === 'ar' ? activeThemeMeta.descAr : activeThemeMeta.descEn}
                      </p>

                      <p className="edl__guidance">
                        {activeTheme === 'all'
                          ? lang === 'ar'
                            ? 'اختر محوراً لاستكشاف البيانات المرتبطة به.'
                            : 'Select a theme to discover related data.'
                          : lang === 'ar'
                            ? 'اختر فهرساً لاستعراض المعلومات البيئية المرتبطة.'
                            : 'Select a catalogue to view related environmental information.'}
                      </p>

                      {activeTheme !== 'all' && (
                        <button
                          type="button"
                          className="btn btn--primary-nav edl__reset-btn"
                          onClick={() => selectTheme('all')}
                        >
                          <ThemeIcon theme="all" size={14} />
                          <span>{lang === 'ar' ? 'النظرة البيئية الشاملة' : 'Environmental Overview'}</span>
                        </button>
                      )}
                    </motion.div>
                  </AnimatePresence>
                </div>

                {/* ===== CENTRE AREA (~45%): Interactive Optical Lens + Radial Themes ===== */}
                <div className="edl__lens-col">
                  <motion.div
                    className="edl__orbital"
                    initial={{ opacity: 0, scale: reduced ? 1 : 0.94 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: reduced ? 0 : 0.85, ease: EASE_SETTLE }}
                  >
                    {/* Slowly orbiting circular track + 5 evenly distributed blue-glass theme nodes */}
                    <div className="edl__orbit-stage">
                      <svg
                        className="edl__rings-svg"
                        viewBox="0 0 500 500"
                        aria-hidden="true"
                      >
                        <defs>
                          <radialGradient id="edlGlowGrad" cx="50%" cy="50%" r="50%">
                            <stop offset="52%" stopColor="#26d8ff" stopOpacity="0.28" />
                            <stop offset="76%" stopColor="var(--edl-accent)" stopOpacity="0.1" />
                            <stop offset="100%" stopColor="var(--edl-accent)" stopOpacity="0" />
                          </radialGradient>
                          <linearGradient id="edlTrackGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                            <stop offset="0%" stopColor="#8ef4ff" stopOpacity="0.58" />
                            <stop offset="50%" stopColor="#22b8d8" stopOpacity="0.32" />
                            <stop offset="100%" stopColor="#72e8ff" stopOpacity="0.52" />
                          </linearGradient>
                          <linearGradient id="edlTetherGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                            <stop offset="0%" stopColor="#9cf6ff" stopOpacity="0.95" />
                            <stop offset="100%" stopColor="#26d8ff" stopOpacity="0.5" />
                          </linearGradient>
                        </defs>

                        {/* Outer cyan-blue optical halo */}
                        <circle cx="250" cy="250" r="244" fill="url(#edlGlowGrad)" />

                        {/* Primary luminous cyan-blue circular orbital track (r=228 -> 45.6%) */}
                        <circle
                          cx="250"
                          cy="250"
                          r="228"
                          fill="none"
                          stroke="url(#edlTrackGrad)"
                          strokeWidth="1.25"
                        />

                        {/* Subtle outer halo hairline */}
                        <circle
                          cx="250"
                          cy="250"
                          r="242"
                          fill="none"
                          stroke="#6ee8ff"
                          strokeOpacity="0.14"
                          strokeWidth="0.9"
                          strokeDasharray="2 9"
                        />

                        {/* Luminous orbital star-dots evenly placed at midpoints between the 5 nodes */}
                        {[36, 108, 180, 252, 324].map((deg) => {
                          const rad = ((deg - 90) * Math.PI) / 180;
                          const cx = 250 + Math.cos(rad) * 228;
                          const cy = 250 + Math.sin(rad) * 228;
                          return (
                            <g key={deg}>
                              <circle cx={cx} cy={cy} r="5.5" fill="#46e2ff" fillOpacity="0.22" />
                              <circle cx={cx} cy={cy} r="2.2" fill="#d8fcff" />
                            </g>
                          );
                        })}

                        {/* Glowing radial connector tether from active theme node straight to the optical lens rim */}
                        {activeTheme !== 'all' && (
                          <g
                            className="edl__ring-focus"
                            style={{
                              transformOrigin: '250px 250px',
                              transform: `rotate(${activeRingRotation}deg)`,
                            }}
                          >
                            <line
                              x1="250"
                              y1="56"
                              x2="250"
                              y2="92"
                              stroke="url(#edlTetherGrad)"
                              strokeWidth="2.4"
                              strokeLinecap="round"
                            />
                            <circle cx="250" cy="92" r="4" fill="#9cf8ff" />
                          </g>
                        )}
                      </svg>

                      {/* 5 Evenly Distributed Blue-Glass Theme Selectors Mounted Directly ON the Circle */}
                      <div
                        className="edl__radials"
                        role="tablist"
                        aria-label={lang === 'ar' ? 'المحاور البيئية' : 'Environmental themes'}
                      >
                        {RADIAL_THEMES.map((thKey, idx) => {
                          const meta = LENS_THEMES[thKey];
                          const isActive = activeTheme === thKey;
                          const pos = radialPosition(meta.angleDeg, 45.6);
                          return (
                            <motion.button
                              key={thKey}
                              type="button"
                              role="tab"
                              aria-selected={isActive}
                              className={`edl__node ${isActive ? 'is-active' : ''}`}
                              style={
                                {
                                  ...pos,
                                  '--node-accent': meta.accent,
                                  '--node-soft': meta.accentSoft,
                                } as Record<string, string>
                              }
                              initial={{ opacity: 0, scale: reduced ? 1 : 0.8 }}
                              whileInView={{ opacity: 1, scale: 1 }}
                              viewport={{ once: true, amount: 0.2 }}
                              transition={{
                                duration: reduced ? 0 : 0.45,
                                delay: reduced ? 0 : 0.1 + idx * 0.08,
                                ease: EASE_SETTLE,
                              }}
                              onClick={() => selectTheme(thKey)}
                            >
                              <span className="edl__node-ring" aria-hidden="true" />
                              <span className="edl__node-inner">
                                <ThemeIcon theme={thKey} size={19} />
                                <span className="edl__node-label">
                                  {lang === 'ar' ? meta.ar : meta.en}
                                </span>
                              </span>
                            </motion.button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Central Circular Crystal-Glass Optical Lens Aperture (Shared-element target) */}
                    <motion.div
                      layoutId="edl-lens-visual"
                      className={`edl__lens ${previewCatalogue ? 'is-previewing' : ''}`}
                      style={{ borderRadius: '50%' }}
                      onPointerMove={handleLensPointerMove}
                      onPointerLeave={resetLensParallax}
                      transition={{ duration: reduced ? 0 : 0.78, ease: EASE_SETTLE }}
                    >
                      {/* Inner Environmental Photograph — vibrant, crystal-clear, never rotated */}
                      <AnimatePresence mode="sync">
                        <motion.div
                          key={`${lensImage}-${displayThemeKey}`}
                          className="edl__lens-photo-wrap"
                          initial={
                            reduced
                              ? { opacity: 0 }
                              : { opacity: 0, clipPath: 'circle(16% at 50% 50%)', scale: 1.07 }
                          }
                          animate={{
                            opacity: 1,
                            clipPath: 'circle(75% at 50% 50%)',
                            scale: 1,
                          }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: reduced ? 0 : 0.68, ease: EASE_SETTLE }}
                        >
                          <img
                            src={lensImage}
                            alt={lensTitle}
                            className="edl__lens-photo"
                            style={{
                              transform: `translate3d(${lensParallax.x}px, ${lensParallax.y}px, 0) scale(1.06)`,
                            }}
                            draggable={false}
                          />
                        </motion.div>
                      </AnimatePresence>

                      {/* Theme-specific subtle ambient light shimmer */}
                      <div className={`edl__ambient edl__ambient--${displayThemeKey}`} aria-hidden="true" />

                      {/* Bottom-only soft vignette so center subject stays bright & vivid */}
                      <div className="edl__lens-scrim" aria-hidden="true" />

                      {/* Realistic curved convex glass dome refraction arc (upper-left) */}
                      <div className="edl__lens-dome" aria-hidden="true" />

                      {/* Thick crystal-glass optical bezel + cyan-blue specular flares */}
                      <div className="edl__lens-bezel" aria-hidden="true" />
                      <div className="edl__lens-flare edl__lens-flare--top" aria-hidden="true" />
                      <div className="edl__lens-flare edl__lens-flare--bot" aria-hidden="true" />

                      {/* Lower-centered Environmental Theme Title & Subtitle (leaves center open) */}
                      <div className="edl__lens-caption">
                        <span className="edl__lens-name">{lensTitle}</span>
                        {lensSubtitle && <span className="edl__lens-sub">{lensSubtitle}</span>}
                      </div>
                    </motion.div>
                  </motion.div>

                  {/* Compact Mobile/Narrow Horizontal Theme Bar */}
                  <div
                    className="edl__mobile-themes"
                    role="tablist"
                    aria-label={lang === 'ar' ? 'المحاور البيئية' : 'Environmental themes'}
                  >
                    {(['all', ...RADIAL_THEMES] as EnvironmentalTheme[]).map((thKey) => {
                      const meta = LENS_THEMES[thKey];
                      const isActive = activeTheme === thKey;
                      return (
                        <button
                          key={thKey}
                          type="button"
                          role="tab"
                          aria-selected={isActive}
                          className={`edl__mtheme ${isActive ? 'is-active' : ''}`}
                          style={{ '--node-accent': meta.accent } as CSSProperties}
                          onClick={() => selectTheme(thKey)}
                        >
                          <ThemeIcon theme={thKey} size={14} />
                          <span>{lang === 'ar' ? meta.ar : meta.en}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* ===== RIGHT AREA (~30%): Minimal Catalogue Index ===== */}
                <aside
                  className="edl__index"
                  aria-label={lang === 'ar' ? 'فهارس البيانات المتاحة' : 'Available catalogues'}
                >
                  <div className="edl__index-head">
                    <span className="edl__index-kicker">
                      {activeTheme === 'all'
                        ? lang === 'ar'
                          ? 'جميع الفهارس البيئية'
                          : 'All Catalogues'
                        : lang === 'ar'
                          ? `فهارس ${activeThemeMeta.ar}`
                          : `${activeThemeMeta.en} Catalogues`}
                    </span>
                    <span className="edl__index-num">
                      {String(visibleCatalogues.length).padStart(2, '0')}
                    </span>
                  </div>

                  <AnimatePresence mode="wait">
                    <motion.ul
                      key={activeTheme}
                      className="edl__cat-list"
                      initial="hidden"
                      animate="show"
                      exit="exit"
                      variants={{
                        hidden: {},
                        show: { transition: { staggerChildren: reduced ? 0 : 0.08 } },
                        exit: { transition: { duration: reduced ? 0 : 0.14 } },
                      }}
                    >
                      {visibleCatalogues.map((cat) => {
                        const isHovered = previewCatalogueId === cat.id;
                        return (
                          <motion.li
                            key={cat.id}
                            className="edl__cat-li"
                            variants={{
                              hidden: { opacity: 0, x: reduced ? 0 : lang === 'ar' ? -10 : 10 },
                              show: {
                                opacity: 1,
                                x: 0,
                                transition: { duration: reduced ? 0 : 0.36, ease: EASE_SETTLE },
                              },
                              exit: { opacity: 0 },
                            }}
                          >
                            <button
                              ref={(el) => {
                                catBtnRefs.current[cat.id] = el;
                              }}
                              type="button"
                              className={`edl__cat-row ${isHovered ? 'is-hovered' : ''}`}
                              style={{ '--row-accent': LENS_THEMES[cat.theme].accent } as CSSProperties}
                              onMouseEnter={() => setPreviewCatalogueId(cat.id)}
                              onMouseLeave={() =>
                                setPreviewCatalogueId((prev) => (prev === cat.id ? null : prev))
                              }
                              onFocus={() => setPreviewCatalogueId(cat.id)}
                              onBlur={() =>
                                setPreviewCatalogueId((prev) => (prev === cat.id ? null : prev))
                              }
                              onClick={(e) => openCatalogue(cat, e.currentTarget)}
                            >
                              <span className="edl__cat-icon">
                                <CatalogueIcon id={cat.id} theme={cat.theme} />
                              </span>
                              <span className="edl__cat-text">
                                <span className="edl__cat-name">
                                  {lang === 'ar' ? cat.nameAr : cat.nameEn}
                                </span>
                                {isHovered && (
                                  <span className="edl__cat-hint">
                                    {lang === 'ar' ? cat.descAr : cat.descEn}
                                  </span>
                                )}
                              </span>
                              <span className="edl__cat-arrow" aria-hidden="true">
                                <IconArrowUpRight width={16} height={16} />
                              </span>
                            </button>
                          </motion.li>
                        );
                      })}
                    </motion.ul>
                  </AnimatePresence>
                </aside>
              </motion.div>
            ) : (
              /* ---------- STATE 3: Expanded Catalogue Experience (Signature Lens Reveal) ---------- */
              selectedCatalogue && (
                <motion.div
                  key="edl-expanded"
                  className="edl__expanded"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: reduced ? 0 : 0.4, ease: EASE_SETTLE }}
                >
                  {/* Top Bar: Back to Environmental Lens (left) + Icon-Only Prev/Next (right) */}
                  <div className="edl__exp-bar">
                    <button
                      type="button"
                      className="edl__back-btn"
                      onClick={handleBackToLens}
                    >
                      <IconArrow width={15} height={15} className="edl__back-arrow" />
                      <span>
                        {lang === 'ar'
                          ? 'العودة إلى العدسة البيئية'
                          : 'Back to Environmental Lens'}
                      </span>
                    </button>

                    {prevCat && nextCat && (
                      <nav
                        className="edl__top-nav"
                        aria-label={lang === 'ar' ? 'التنقل بين الفهارس' : 'Catalogue navigation'}
                      >
                        <button
                          type="button"
                          className="edl__icon-nav-btn"
                          aria-label={
                            lang === 'ar'
                              ? `الفهرس السابق: ${prevCat.nameAr}`
                              : `Previous Catalogue: ${prevCat.nameEn}`
                          }
                          title={lang === 'ar' ? prevCat.nameAr : prevCat.nameEn}
                          onClick={() => setSelectedCatalogueId(prevCat.id)}
                        >
                          <IconArrow width={15} height={15} className="edl__back-arrow" />
                        </button>
                        <button
                          type="button"
                          className="edl__icon-nav-btn edl__cnav-btn--next"
                          aria-label={
                            lang === 'ar'
                              ? `الفهرس التالي: ${nextCat.nameAr}`
                              : `Next Catalogue: ${nextCat.nameEn}`
                          }
                          title={lang === 'ar' ? nextCat.nameAr : nextCat.nameEn}
                          onClick={() => setSelectedCatalogueId(nextCat.id)}
                        >
                          <IconArrow width={15} height={15} />
                        </button>
                      </nav>
                    )}
                  </div>

                  {/* Editorial Two-Column Composition: Left Visual · Right Details */}
                  <div className="edl__exp-grid">
                    {/* Shared-Element Expanded Environmental Image */}
                    <motion.div
                      layoutId="edl-lens-visual"
                      className="edl__exp-visual"
                      style={{ borderRadius: '22px' }}
                      transition={{ duration: reduced ? 0 : 0.78, ease: EASE_SETTLE }}
                    >
                      <AnimatePresence mode="sync">
                        <motion.img
                          key={selectedCatalogue.id}
                          src={selectedCatalogue.image}
                          alt={
                            lang === 'ar'
                              ? selectedCatalogue.nameAr
                              : selectedCatalogue.nameEn
                          }
                          className="edl__exp-img"
                          initial={{ opacity: 0, scale: reduced ? 1 : 1.04 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: reduced ? 0 : 0.42, ease: EASE_DRIFT }}
                        />
                      </AnimatePresence>
                      <div className="edl__exp-img-rim" aria-hidden="true" />
                    </motion.div>

                    {/* Editorial Catalogue Information, Metadata, AI Models, Platforms & Actions */}
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={selectedCatalogue.id}
                        className="edl__exp-info"
                        initial="hidden"
                        animate="show"
                        exit="exit"
                        variants={{
                          hidden: {},
                          show: { transition: { staggerChildren: reduced ? 0 : 0.07 } },
                          exit: { transition: { duration: reduced ? 0 : 0.16 } },
                        }}
                      >
                        <motion.div
                          className="edl__exp-header"
                          variants={{
                            hidden: { opacity: 0, y: reduced ? 0 : 12 },
                            show: {
                              opacity: 1,
                              y: 0,
                              transition: { duration: reduced ? 0 : 0.42, ease: EASE_SETTLE },
                            },
                            exit: { opacity: 0 },
                          }}
                        >
                          <span className="edl__crumb-chip">
                            <span>
                              {lang === 'ar'
                                ? LENS_THEMES[selectedCatalogue.theme].ar
                                : LENS_THEMES[selectedCatalogue.theme].en}
                            </span>
                            <span className="edl__crumb-sep" aria-hidden="true">/</span>
                            <span className="edl__crumb-cur">
                              {lang === 'ar'
                                ? selectedCatalogue.nameAr
                                : selectedCatalogue.nameEn}
                            </span>
                          </span>

                          <h3 className="edl__exp-title">
                            {lang === 'ar'
                              ? selectedCatalogue.nameAr
                              : selectedCatalogue.nameEn}
                          </h3>
                          <p className="edl__exp-desc">
                            {lang === 'ar'
                              ? selectedCatalogue.descAr
                              : selectedCatalogue.descEn}
                          </p>
                        </motion.div>

                        {/* Verified Editorial Metadata with Thin Dividers */}
                        <motion.dl
                          className="edl__meta"
                          variants={{
                            hidden: { opacity: 0, y: reduced ? 0 : 10 },
                            show: {
                              opacity: 1,
                              y: 0,
                              transition: { duration: reduced ? 0 : 0.4, ease: EASE_SETTLE },
                            },
                            exit: { opacity: 0 },
                          }}
                        >
                          {selectedCatalogue.coverageEn && (
                            <div className="edl__meta-row">
                              <dt>{lang === 'ar' ? 'النطاق الجغرافي' : 'Spatial Coverage'}</dt>
                              <dd>
                                {lang === 'ar'
                                  ? selectedCatalogue.coverageAr
                                  : selectedCatalogue.coverageEn}
                              </dd>
                            </div>
                          )}
                          <div className="edl__meta-row">
                            <dt>{lang === 'ar' ? 'مالك البيانات' : 'Data Owner'}</dt>
                            <dd>
                              {lang === 'ar'
                                ? selectedCatalogue.ownerAr
                                : selectedCatalogue.ownerEn}
                            </dd>
                          </div>
                        </motion.dl>

                        {/* Related AI Models (shown only where associations are confirmed) */}
                        {selectedCatalogue.aiModels && selectedCatalogue.aiModels.length > 0 && (
                          <motion.div
                            className="edl__assoc"
                            variants={{
                              hidden: { opacity: 0, y: reduced ? 0 : 8 },
                              show: {
                                opacity: 1,
                                y: 0,
                                transition: { duration: reduced ? 0 : 0.38, ease: EASE_SETTLE },
                              },
                              exit: { opacity: 0 },
                            }}
                          >
                            <h4 className="edl__assoc-h">
                              {lang === 'ar' ? 'نماذج الذكاء الاصطناعي المرتبطة' : 'Related AI Models'}
                            </h4>
                            <ul className="edl__tags">
                              {selectedCatalogue.aiModels.map((m) => (
                                <li key={m.en} className="edl__tag">
                                  <span className="edl__tag-dot" aria-hidden="true" />
                                  <span>{lang === 'ar' ? m.ar : m.en}</span>
                                </li>
                              ))}
                            </ul>
                          </motion.div>
                        )}

                        {/* Related Applications (shown only where associations are confirmed) */}
                        {selectedCatalogue.applications && selectedCatalogue.applications.length > 0 && (
                          <motion.div
                            className="edl__assoc"
                            variants={{
                              hidden: { opacity: 0, y: reduced ? 0 : 8 },
                              show: {
                                opacity: 1,
                                y: 0,
                                transition: { duration: reduced ? 0 : 0.38, ease: EASE_SETTLE },
                              },
                              exit: { opacity: 0 },
                            }}
                          >
                            <h4 className="edl__assoc-h">
                              {lang === 'ar' ? 'التطبيقات المرتبطة' : 'Related Applications'}
                            </h4>
                            <div className="edl__platforms">
                              {selectedCatalogue.applications.map((app) => (
                                <a
                                  key={app.id}
                                  href="#spatial"
                                  className="edl__platform-link"
                                  onClick={(e) => {
                                    e.preventDefault();
                                    if (selectedCatalogue.mapFocus) {
                                      handlePreviewOnMap(selectedCatalogue);
                                    }
                                  }}
                                >
                                  <span>{lang === 'ar' ? app.ar : app.en}</span>
                                  <IconArrowUpRight width={13} height={13} />
                                </a>
                              ))}
                            </div>
                          </motion.div>
                        )}

                        {/* Primary Actions anchored bottom-right: Preview on Map (secondary) + Browse Catalogue (primary) */}
                        <motion.div
                          className="edl__actions"
                          variants={{
                            hidden: { opacity: 0, y: reduced ? 0 : 8 },
                            show: {
                              opacity: 1,
                              y: 0,
                              transition: { duration: reduced ? 0 : 0.38, ease: EASE_SETTLE },
                            },
                            exit: { opacity: 0 },
                          }}
                        >
                          {selectedCatalogue.mapFocus && (
                            <button
                              type="button"
                              className="edl__btn-map"
                              onClick={() => handlePreviewOnMap(selectedCatalogue)}
                            >
                              <IconLayers width={16} height={16} />
                              <span>
                                {lang === 'ar' ? 'معاينة على الخريطة' : 'Preview on Map'}
                              </span>
                            </button>
                          )}

                          <a
                            href={`#catalogue-${selectedCatalogue.id}`}
                            className="btn btn--primary-nav edl__btn-req"
                            onClick={(e) => e.preventDefault()}
                          >
                            <span>
                              {lang === 'ar' ? 'تصفح الفهرس' : 'Browse Catalogue'}
                            </span>
                            <IconArrow width={15} height={15} />
                          </a>
                        </motion.div>
                      </motion.div>
                    </AnimatePresence>
                  </div>
                </motion.div>
              )
            )}
          </AnimatePresence>
        </LayoutGroup>
      </div>
    </section>
  );
}
