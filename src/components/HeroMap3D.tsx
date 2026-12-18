import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useApp } from '../i18n';
import { EASE_SETTLE } from '../motion';
import { HERO_MARKERS } from '../data/abudhabiBoundary';

/* ==========================================================================
   Hero · Living 3D Environmental Map Explorer
   - Preserves clean intact /images/uae-3d-map-clean.png (1024×595, contain)
   - 4 compact translucent teal-blue glass summary cards directly above their
     monitoring points inside .hx__float (synchronized float)
   - Minimal 3-part card info: Icon + Domain · Stat · Subtitle
   - Search / topic selection highlights matching card & marker, fades others
   ========================================================================== */

interface Props {
  focusId: string | null;
  onFocus: (id: string | null) => void;
}

/** Percentage anchor points locked to uae-3d-map-clean.png (1024×595). */
const PIN_POS: Record<string, { x: number; y: number; align: 'left' | 'right'; dir: 'up' | 'down' }> = {
  'm-marine': { x: 35, y: 31, align: 'left', dir: 'up' },
  'm-air': { x: 72, y: 25, align: 'right', dir: 'up' },
  'm-water': { x: 31, y: 69, align: 'left', dir: 'down' },
  'm-bio': { x: 58, y: 66, align: 'right', dir: 'down' },
  'm-change': { x: 79, y: 46, align: 'right', dir: 'down' },
};

interface CardSummary {
  title: string;
  titleAr: string;
  stat: string;
  sub: string;
  subAr: string;
}

const CARD_SUMMARY: Record<string, CardSummary> = {
  'm-air': {
    title: 'Air Quality',
    titleAr: 'جودة الهواء',
    stat: '20+',
    sub: 'Monitoring Stations',
    subAr: 'محطة رصد',
  },
  'm-marine': {
    title: 'Marine Water Quality',
    titleAr: 'جودة المياه البحرية',
    stat: '40+',
    sub: 'Monitoring Locations',
    subAr: 'موقع رصد',
  },
  'm-water': {
    title: 'Groundwater',
    titleAr: 'المياه الجوفية',
    stat: '150+',
    sub: 'Monitoring Wells',
    subAr: 'بئر مراقبة',
  },
  'm-bio': {
    title: 'Biodiversity',
    titleAr: 'التنوع البيولوجي',
    stat: '500+',
    sub: 'Species Recorded',
    subAr: 'نوع مسجّل',
  },
  'm-change': {
    title: 'Change Detection',
    titleAr: 'رصد التغيّر',
    stat: '12+',
    sub: 'Monitored Zones',
    subAr: 'منطقة مرصودة',
  },
};

function CardIcon({ id }: { id: string }) {
  switch (id) {
    case 'm-air':
      return (
        <svg className="hx__card-ico" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M17.7 7.7a2.5 2.5 0 1 1 1.8 4.3H2" />
          <path d="M9.6 4.6A2 2 0 1 1 11 8H2" />
          <path d="M12.6 19.4A2 2 0 1 0 14 16H2" />
        </svg>
      );
    case 'm-marine':
      return (
        <svg className="hx__card-ico" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M2 8c2-2 4-2 6 0s4 2 6 0 4-2 6 0" />
          <path d="M2 13c2-2 4-2 6 0s4 2 6 0 4-2 6 0" />
          <path d="M2 18c2-2 4-2 6 0s4 2 6 0 4-2 6 0" />
        </svg>
      );
    case 'm-water':
      return (
        <svg className="hx__card-ico" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 2.7 6.3 9.8a7 7 0 1 0 11.4 0L12 2.7Z" />
          <path d="M9.5 14.5a2.5 2.5 0 0 0 2.5 2.5" />
        </svg>
      );
    case 'm-bio':
      return (
        <svg className="hx__card-ico" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M16 7h.01" />
          <path d="M3.4 18H12a8 8 0 0 0 8-8V7a4 4 0 0 0-7.28-2.3L2 20" />
          <path d="m20 7 2 .5-2 .5" />
          <path d="M10 18v3" />
          <path d="M14 17.75V21" />
        </svg>
      );
    default:
      return (
        <svg className="hx__card-ico" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <polygon points="12 2 2 7 12 12 22 7 12 2" />
          <polyline points="2 17 12 22 22 17" />
          <polyline points="2 12 12 17 22 12" />
        </svg>
      );
  }
}

export function HeroMap3D({ focusId, onFocus }: Props) {
  const { lang, reduced } = useApp();
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [scanTick, setScanTick] = useState(0);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const tmr = window.setTimeout(() => setRevealed(true), 1600);
    return () => window.clearTimeout(tmr);
  }, []);

  const activeId = hoveredId ?? focusId;
  const activeMarker = useMemo(() => HERO_MARKERS.find((m) => m.id === activeId) ?? null, [activeId]);
  const focusPos = focusId ? PIN_POS[focusId] : null;

  /* 4 visible cards over the map; swap m-bio to m-change when Change Detection is active */
  const visibleCardIds = useMemo(() => {
    const fourth = activeId === 'm-change' ? 'm-change' : 'm-bio';
    return new Set(['m-marine', 'm-air', 'm-water', fourth]);
  }, [activeId]);

  useEffect(() => {
    if (focusId) setScanTick((n) => n + 1);
  }, [focusId]);

  const mobileCards = useMemo(
    () => HERO_MARKERS.filter((m) => visibleCardIds.has(m.id)),
    [visibleCardIds]
  );

  return (
    <div className="hx hx--open">
      {/* Single soft, diffused turquoise atmospheric glow underneath the map */}
      <div className="hx__glow" aria-hidden="true" />

      {/* Centered 1024:595 container wrapping the floating tilted map + synchronized upright cards */}
      <div className="hx__media">
        <div className="hx__float">
          <div className="hx__tilt">
            <motion.img
              src="/images/uae-3d-map-clean.png"
              alt={lang === 'en' ? '3D environmental map of Abu Dhabi and the UAE' : 'خريطة بيئية ثلاثية الأبعاد لأبوظبي والإمارات'}
              className="hx__img"
              draggable={false}
              initial={reduced ? false : { opacity: 0, y: 18, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: reduced ? 0 : 0.78, ease: EASE_SETTLE, delay: reduced ? 0 : 0.12 }}
            />

            {/* Environmental scanning wave triggered on search / suggested topic selection */}
            <AnimatePresence>
              {focusId && focusPos && !reduced && (
                <div
                  key={`scan-${focusId}-${scanTick}`}
                  className="hx__scan"
                  style={{
                    left: `${focusPos.x}%`,
                    top: `${focusPos.y}%`,
                    ['--scan-c' as string]: activeMarker?.color ?? '#66f0d4',
                  }}
                  aria-hidden="true"
                >
                  <span className="hx__scan-wave hx__scan-wave--1" />
                  <span className="hx__scan-wave hx__scan-wave--2" />
                  <span className="hx__scan-sweep" />
                </div>
              )}
            </AnimatePresence>

            {/* Monitoring markers + minimal compact upright translucent cards (exact 1:1 — 4 pins for 4 cards) */}
            <div className="hx__overlays">
              {HERO_MARKERS.filter((m) => visibleCardIds.has(m.id)).map((m, idx) => {
                const pos = PIN_POS[m.id];
                if (!pos) return null;
                const active = activeId === m.id;
                const dimmed = Boolean(activeId && !active);
                const meta = CARD_SUMMARY[m.id];
                const ariaLabel = meta ? (lang === 'ar' ? meta.titleAr : meta.title) : m.domain;

                return (
                  <motion.div
                    key={m.id}
                    className={`hx__pin hx__pin--${pos.dir} hx__pin--${m.id.slice(2)} ${active ? 'is-active' : ''} ${dimmed ? 'is-dimmed' : ''}`}
                    style={{
                      left: `${pos.x}%`,
                      top: `${pos.y}%`,
                      ['--pin-c' as string]: m.color,
                      ['--pin-delay' as string]: `${idx * 0.42}s`,
                    }}
                    initial={reduced ? false : { opacity: 0, scale: 0.72 }}
                    animate={{ opacity: dimmed ? 0.26 : 1, scale: 1 }}
                    transition={{
                      opacity: {
                        duration: reduced ? 0 : revealed ? 0.28 : 0.45,
                        ease: EASE_SETTLE,
                        delay: reduced || revealed ? 0 : 0.65 + idx * 0.1,
                      },
                      scale: {
                        duration: reduced ? 0 : 0.5,
                        ease: EASE_SETTLE,
                        delay: reduced || revealed ? 0 : 0.65 + idx * 0.1,
                      },
                    }}
                    onMouseEnter={() => setHoveredId(m.id)}
                    onMouseLeave={() => setHoveredId(null)}
                  >
                    <span className="hx__zone" aria-hidden="true" />
                    <span className="hx__radar hx__radar--1" aria-hidden="true" />
                    <span className="hx__radar hx__radar--2" aria-hidden="true" />
                    <span className="hx__radar hx__radar--3" aria-hidden="true" />
                    <span className="hx__spot" aria-hidden="true" />

                    <button
                      type="button"
                      className="hx__node"
                      aria-label={ariaLabel}
                      aria-pressed={focusId === m.id}
                      onClick={() => onFocus(focusId === m.id ? null : m.id)}
                    />

                    {/* Upright billboard wrapper counter-rotates the map tilt so beam & card face the viewer */}
                    <div className="hx__upright">
                      <span className="hx__beam" aria-hidden="true">
                        <i className="hx__spark hx__spark--1" />
                        <i className="hx__spark hx__spark--2" />
                        <i className="hx__spark hx__spark--3" />
                      </span>

                      {meta && (
                        <motion.article
                          className={`hx__card hx__card--inmap hx__card--${pos.align} ${active ? 'is-active' : ''} ${dimmed ? 'is-dimmed' : ''}`}
                          style={{ ['--card-c' as string]: m.color }}
                          initial={reduced ? false : { opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{
                            duration: reduced ? 0 : 0.45,
                            ease: EASE_SETTLE,
                            delay: reduced || revealed ? 0 : 0.9 + idx * 0.1,
                          }}
                          onClick={(e) => {
                            e.stopPropagation();
                            onFocus(focusId === m.id ? null : m.id);
                          }}
                          role="button"
                          tabIndex={0}
                          aria-pressed={focusId === m.id}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              onFocus(focusId === m.id ? null : m.id);
                            }
                          }}
                        >
                          <div className="hx__card-head">
                            <span className="hx__card-titlewrap">
                              <CardIcon id={m.id} />
                              <span className="hx__card-label">{lang === 'ar' ? meta.titleAr : meta.title}</span>
                            </span>
                            <span className="hx__card-dot" aria-hidden="true" />
                          </div>
                          <strong className="hx__card-val">{meta.stat}</strong>
                          <span className="hx__card-time">{lang === 'ar' ? meta.subAr : meta.sub}</span>
                        </motion.article>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Mobile-only 2x2 grid below the map */}
      <div className="hx__cards-mobile">
        {mobileCards.map((m) => {
          const meta = CARD_SUMMARY[m.id];
          if (!meta) return null;
          const active = activeId === m.id;
          const dimmed = Boolean(activeId && !active);
          return (
            <article
              key={`mob-${m.id}`}
              className={`hx__card ${active ? 'is-active' : ''} ${dimmed ? 'is-dimmed' : ''}`}
              style={{ ['--card-c' as string]: m.color }}
              onClick={() => onFocus(focusId === m.id ? null : m.id)}
            >
              <div className="hx__card-head">
                <span className="hx__card-titlewrap">
                  <CardIcon id={m.id} />
                  <span className="hx__card-label">{lang === 'ar' ? meta.titleAr : meta.title}</span>
                </span>
                <span className="hx__card-dot" aria-hidden="true" />
              </div>
              <strong className="hx__card-val">{meta.stat}</strong>
              <span className="hx__card-time">{lang === 'ar' ? meta.subAr : meta.sub}</span>
            </article>
          );
        })}
      </div>
    </div>
  );
}
