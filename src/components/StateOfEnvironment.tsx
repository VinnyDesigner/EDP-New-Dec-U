import { useEffect, useRef, useState } from 'react';
import { motion, useInView } from 'motion/react';
import { useApp } from '../i18n';
import { EASE_SETTLE, useExplore } from '../motion';
import {
  OBSERVATORY_ACHIEVEMENTS,
  OBSERVATORY_ACTIVE_ALERTS,
  OBSERVATORY_MONITORS,
  type ObservatoryAchievement,
  type ObservatoryActiveAlert,
  type ObservatoryMonitor,
} from '../data/observatory';
import '../styles/observatory.css';

/* ==========================================================================
   Section 03 · State of Abu Dhabi's Environment — Environmental Observatory
   - Verified EAD statistics only (100% 2025, 40M 2023, 19 Protected Areas,
     1,544 groundwater monitoring wells from EAD State of Environment 2024)
   - No repeated achievement list, no simulated alerts, no image stroke
   - Clean Title Case card headings (no card-title icons or chevrons)
   - Section title & subtitle aligned with Section 02 & Section 04 typography
   ========================================================================== */

function AnimatedStat({
  item,
  active,
  reduced,
  className = '',
}: {
  item: ObservatoryAchievement;
  active: boolean;
  reduced: boolean;
  className?: string;
}) {
  const [val, setVal] = useState(reduced ? item.target : 0);

  useEffect(() => {
    if (!active) return;
    if (reduced) {
      setVal(item.target);
      return;
    }
    let raf = 0;
    const duration = 1200;
    const start = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setVal(item.target * eased);
      if (p < 1) raf = requestAnimationFrame(tick);
      else setVal(item.target);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [active, item.target, reduced]);

  const formatted = item.decimals ? val.toFixed(item.decimals) : Math.round(val).toString();
  return (
    <span className={`t-num ${className}`}>
      {formatted}
      <span className="obs__ach-suf">{item.suffix}</span>
    </span>
  );
}

const iconProps = (size = 18) => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.75,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true as const,
});

function IconSprout({ size = 24 }: { size?: number }) {
  return (
    <svg {...iconProps(size)}>
      <path d="M12 20v-8" />
      <path d="M12 12c0-4 2.8-6.8 7-7-0.2 4.2-3 7-7 7Z" />
      <path d="M12 14c0-3.5-2.5-6-6.5-6.2.2 3.8 2.7 6.2 6.5 6.2Z" />
      <path d="M8 20h8" />
    </svg>
  );
}

function IconMapPin() {
  return (
    <svg {...iconProps(14)}>
      <path d="M12 21s-6-5.2-6-10a6 6 0 1 1 12 0c0 4.8-6 10-6 10Z" />
      <circle cx="12" cy="11" r="2.2" />
    </svg>
  );
}

function MonitorIcon({ id }: { id: ObservatoryMonitor['id'] }) {
  switch (id) {
    case 'aqi':
      return (
        <svg {...iconProps(20)}>
          <path d="M3 8.5h11.5a2.5 2.5 0 1 0-2.5-2.5" />
          <path d="M3 13h15.5a2.5 2.5 0 1 1-2.5 2.5" />
          <path d="M3 17.5h7.5a2 2 0 1 1-2 2" />
        </svg>
      );
    case 'marine':
      return (
        <svg {...iconProps(20)}>
          <path d="M3 10c2-1.8 4-1.8 6 0s4 1.8 6 0 4-1.8 6 0" />
          <path d="M3 15.2c2-1.8 4-1.8 6 0s4 1.8 6 0 4-1.8 6 0" />
        </svg>
      );
    case 'groundwater':
      return (
        <svg {...iconProps(20)}>
          <path d="M12 3.2c-3.2 4.3-6 7.5-6 11a6 6 0 0 0 12 0c0-3.5-2.8-6.7-6-11Z" />
          <path d="M9.6 15a2.4 2.4 0 0 0 2.4 2" />
        </svg>
      );
    case 'waste':
      return (
        <svg {...iconProps(20)}>
          <path d="M7.5 19.5H5a2 2 0 0 1-1.7-3l2.4-4.1" />
          <path d="M14.5 19.5h4.5a2 2 0 0 0 1.7-3l-2.1-3.6" />
          <path d="M9.1 7.2 10.3 5a2 2 0 0 1 3.4 0l2.4 4.1" />
        </svg>
      );
  }
}

export function StateOfEnvironment() {
  const { lang, reduced } = useApp();
  const isAr = lang === 'ar';
  const { focusMap } = useExplore();
  const gridRef = useRef<HTMLDivElement>(null);
  const inView = useInView(gridRef, { once: true, amount: 0.14 });
  const isVisible = useInView(gridRef, { amount: 0.05 });

  const [fisheries, mangroves, protectedAreas] = OBSERVATORY_ACHIEVEMENTS;

  const handleViewAlertOnMap = (alert: ObservatoryActiveAlert) => {
    focusMap(alert.mapFocus);
    document.getElementById('spatial')?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
  };

  return (
    <section
      id="observatory"
      className={`obs on-dark section ${!isVisible ? 'is-paused' : ''}`}
      aria-labelledby="obs-title"
    >
      <div className="container obs__inner">
        {/* Shared SVG Gradients */}
        <svg width="0" height="0" className="sr-only" aria-hidden="true">
          <defs>
            <linearGradient id="obsMintGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#4FF2A8" />
              <stop offset="52%" stopColor="#6BF0C4" />
              <stop offset="100%" stopColor="#34D8E8" />
            </linearGradient>
            <linearGradient id="obsRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#9CF9A8" />
              <stop offset="45%" stopColor="#4FF2A8" />
              <stop offset="100%" stopColor="#34E0C8" />
            </linearGradient>
            <linearGradient id="obsCyanGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#58E6C4" />
              <stop offset="55%" stopColor="#38D4EC" />
              <stop offset="100%" stopColor="#72F2CE" />
            </linearGradient>
            <linearGradient id="obsArcFade1" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#d2ffe9" stopOpacity="0.98" />
              <stop offset="48%" stopColor="#4FF2A8" stopOpacity="0.88" />
              <stop offset="100%" stopColor="#34E0C8" stopOpacity="0.12" />
            </linearGradient>
            <linearGradient id="obsArcFade2" x1="100%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#8ef8d8" stopOpacity="0.92" />
              <stop offset="55%" stopColor="#38D4EC" stopOpacity="0.58" />
              <stop offset="100%" stopColor="#38D4EC" stopOpacity="0.06" />
            </linearGradient>
          </defs>
        </svg>

        {/* ---------- Editorial Split Header (Consistent with Section 02 & Section 04) ---------- */}
        <motion.header
          className="obs__head"
          initial={{ opacity: 0, y: reduced ? 0 : 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: reduced ? 0 : 0.6, ease: EASE_SETTLE }}
        >
          <div className="obs__head-copy">
            <span className="obs__eyebrow">
              {isAr ? 'المرصد البيئي' : 'Environmental Observatory'}
            </span>
            <h2 id="obs-title" className="obs__title">
              {isAr ? (
                <>
                  <span className="obs__title-base">حالة بيئة </span>
                  <span className="obs__title-accent">أبوظبي.</span>
                </>
              ) : (
                <>
                  <span className="obs__title-base">State of Abu Dhabi’s </span>
                  <span className="obs__title-accent">Environment.</span>
                </>
              )}
            </h2>
            <p className="obs__lead">
              {isAr
                ? 'متوافق مع الخطة الاستراتيجية لهيئة البيئة 2026–2030 لمتابعة الإنجازات والمؤشرات البيئية في أبوظبي.'
                : 'Aligned with EAD’s 2026–2030 Strategic Plan, tracking Abu Dhabi’s environmental milestones and indicators.'}
            </p>
          </div>
        </motion.header>

        {/* ---------- 5-Tile Luminous Emerald-Teal Glass Bento Grid ---------- */}
        <div ref={gridRef} className="obs__bento">
          {/* ===== COLUMN 1 (Tall Photo Card): Environmental Achievements (100% · 2025) ===== */}
          <motion.article
            className="obs__card obs__card--tall obs__card--photo glass--interactive"
            aria-label={isAr ? 'الإنجازات البيئية' : 'Environmental Achievements'}
            initial={{ opacity: 0, y: reduced ? 0 : 20 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: reduced ? 0 : 0.65, ease: EASE_SETTLE }}
          >
            <img src="/images/obs-mangrove-shore.jpg" alt="" className="obs__photo obs__photo--shore" aria-hidden="true" />
            <div className="obs__photo-scrim obs__photo-scrim--tall" aria-hidden="true" />
            <div className="obs__lightray" aria-hidden="true" />

            <div className="obs__card-head">
              <span className="obs__card-heading">
                {isAr ? 'الإنجازات البيئية' : 'Environmental Achievements'}
              </span>
            </div>

            {/* Multi-Layer Concentric Animated Orbital Arcs Framing 100% */}
            <div className="obs__tall-hero">
              <div className="obs__ring-wrap">
                <svg className="obs__ring-svg" viewBox="0 0 200 200" aria-hidden="true">
                  {/* Subtle glass inner halo */}
                  <circle
                    cx="100"
                    cy="100"
                    r="66"
                    fill="rgba(5, 24, 30, 0.42)"
                    stroke="rgba(146, 244, 224, 0.12)"
                    strokeWidth="1"
                  />

                  {/* Layer 1: Outer sweeping arcs (clockwise, 18s) */}
                  <g className="obs__arc-layer obs__arc-layer--1">
                    <circle
                      cx="100"
                      cy="100"
                      r="90"
                      fill="none"
                      stroke="url(#obsArcFade1)"
                      strokeWidth="3.2"
                      strokeLinecap="round"
                      strokeDasharray="138 110 92 225"
                    />
                    <circle
                      cx="100"
                      cy="100"
                      r="90"
                      fill="none"
                      stroke="rgba(166, 255, 232, 0.24)"
                      strokeWidth="1.2"
                      strokeLinecap="round"
                      strokeDasharray="240 325"
                      strokeDashoffset="95"
                    />
                  </g>

                  {/* Layer 2: Mid-outer counter-rotating hairline arcs (14s) */}
                  <g className="obs__arc-layer obs__arc-layer--2">
                    <circle
                      cx="100"
                      cy="100"
                      r="81"
                      fill="none"
                      stroke="url(#obsArcFade2)"
                      strokeWidth="2.1"
                      strokeLinecap="round"
                      strokeDasharray="118 96 74 220"
                    />
                    <circle
                      cx="100"
                      cy="100"
                      r="81"
                      fill="none"
                      stroke="rgba(190, 255, 240, 0.3)"
                      strokeWidth="1"
                      strokeLinecap="round"
                      strokeDasharray="165 344"
                      strokeDashoffset="180"
                    />
                  </g>

                  {/* Layer 3: Primary 100% luminous arc sweep (clockwise, 22s) */}
                  <g className="obs__arc-layer obs__arc-layer--3">
                    <motion.circle
                      cx="100"
                      cy="100"
                      r="72"
                      fill="none"
                      stroke="url(#obsRingGrad)"
                      strokeWidth="3.6"
                      strokeLinecap="round"
                      strokeDasharray="168 68 128 88"
                      initial={{ opacity: reduced ? 1 : 0 }}
                      animate={{ opacity: inView ? 1 : 0 }}
                      transition={{ duration: reduced ? 0 : 1.1, ease: EASE_SETTLE }}
                    />
                  </g>

                  {/* Layer 4: Inner crisp segmented arcs (counter-clockwise, 11s) */}
                  <g className="obs__arc-layer obs__arc-layer--4">
                    <circle
                      cx="100"
                      cy="100"
                      r="63"
                      fill="none"
                      stroke="url(#obsArcFade1)"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                      strokeDasharray="96 74 62 164"
                    />
                    <circle
                      cx="100"
                      cy="100"
                      r="63"
                      fill="none"
                      stroke="rgba(164, 248, 228, 0.28)"
                      strokeWidth="1"
                      strokeLinecap="round"
                      strokeDasharray="140 256"
                      strokeDashoffset="115"
                    />
                  </g>
                </svg>
                <div className="obs__ring-inner">
                  <AnimatedStat
                    item={fisheries}
                    active={inView}
                    reduced={reduced}
                    className="obs__tall-num"
                  />
                </div>
              </div>
              <h3 className="obs__tall-title">
                {isAr ? (
                  fisheries.unitAr
                ) : (
                  <>
                    Sustainable Fisheries
                    <br />
                    Exploitation Index
                  </>
                )}
              </h3>
              <p className="obs__tall-sub">
                {isAr ? fisheries.periodAr : fisheries.periodEn}
              </p>
            </div>

            {/* Single-line authoritative source footer (no repeated achievement list) */}
            <div className="obs__tall-foot">
              <span>{isAr ? fisheries.sourceAr : fisheries.sourceEn}</span>
            </div>
          </motion.article>

          {/* ===== COLUMN 2 (Middle Stacked Pair): 19 Protected Areas + 40M Mangroves ===== */}
          <div className="obs__col-mid">
            {/* Top Frosted Glass Card — 19 Protected Areas */}
            <motion.article
              className="obs__card obs__card--matte glass--interactive"
              initial={{ opacity: 0, y: reduced ? 0 : 18 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: reduced ? 0 : 0.62, delay: reduced ? 0 : 0.08, ease: EASE_SETTLE }}
            >
              <div className="obs__card-head">
                <span className="obs__card-heading">
                  {isAr ? 'المناطق المحمية' : 'Protected Areas'}
                </span>
              </div>

              <p className="obs__quote">
                {isAr
                  ? 'شبكة من المحميات البرية والبحرية لحماية التنوع البيولوجي والموائل الطبيعية في إمارة أبوظبي.'
                  : 'A network of terrestrial and marine protected areas safeguarding Abu Dhabi’s biodiversity and natural habitats.'}
              </p>

              {/* Continuously Animated Segmented Reserve Network Bar (19 Reserves) */}
              <div className="obs__reserve-bars" aria-hidden="true">
                {Array.from({ length: 19 }).map((_, i) => (
                  <span
                    key={i}
                    className={`obs__rbar ${i < 13 ? 'obs__rbar--lit' : 'obs__rbar--dim'}`}
                    style={{ animationDelay: `${i * 0.11}s` }}
                  />
                ))}
              </div>

              <div className="obs__matte-foot">
                <strong className="obs__matte-strong">
                  <AnimatedStat item={protectedAreas} active={inView} reduced={reduced} className="obs__matte-num" />{' '}
                  <span className="obs__matte-label">
                    {isAr ? 'محمية طبيعية' : 'Protected Areas'}
                  </span>
                </strong>
                <span className="obs__matte-src">
                  {isAr ? protectedAreas.periodAr : protectedAreas.periodEn}
                </span>
              </div>
            </motion.article>

            {/* Bottom Vibrant Aerial Mangrove Card — 40M Mangroves Planted (2023, No Stroke) */}
            <motion.article
              className="obs__card obs__card--photo obs__card--stat glass--interactive"
              initial={{ opacity: 0, y: reduced ? 0 : 18 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: reduced ? 0 : 0.62, delay: reduced ? 0 : 0.16, ease: EASE_SETTLE }}
            >
              <img src="/images/mangroves.jpg" alt="" className="obs__photo obs__photo--mangroves" aria-hidden="true" />
              <div className="obs__photo-scrim obs__photo-scrim--stat" aria-hidden="true" />
              <div className="obs__stat-flare" aria-hidden="true" />

              <div className="obs__stat-badge" aria-hidden="true">
                <IconSprout size={24} />
              </div>

              <div className="obs__stat-bottom">
                <AnimatedStat
                  item={mangroves}
                  active={inView}
                  reduced={reduced}
                  className="obs__giant-num"
                />
                <span className="obs__stat-cap-title">
                  {isAr ? mangroves.labelAr : mangroves.labelEn}
                </span>
                <span className="obs__stat-cap-sub">
                  {isAr ? mangroves.periodAr : mangroves.periodEn}
                </span>
              </div>
            </motion.article>
          </div>

          {/* ===== COLUMN 3 (Right Stacked Pair): Environmental Monitoring + Environmental Alerts ===== */}
          <div className="obs__col-right">
            {/* Top Coastal Aerial + 4 Published Monitoring Indicator Tiles */}
            <motion.article
              className="obs__card obs__card--photo obs__card--monitor"
              aria-label={isAr ? 'الرصد البيئي' : 'Environmental Monitoring'}
              initial={{ opacity: 0, y: reduced ? 0 : 18 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: reduced ? 0 : 0.65, delay: reduced ? 0 : 0.12, ease: EASE_SETTLE }}
            >
              <img src="/images/lens-overview.jpg" alt="" className="obs__photo obs__photo--coast" aria-hidden="true" />
              <div className="obs__photo-scrim obs__photo-scrim--monitor" aria-hidden="true" />

              <div className="obs__mon-top">
                <div className="obs__card-head">
                  <span className="obs__card-heading">
                    {isAr ? 'الرصد البيئي' : 'Environmental Monitoring'}
                  </span>
                </div>

                <span className="obs__standby-pill">
                  <span>{isAr ? 'تقرير حالة البيئة 2024' : 'EAD Report · 2024'}</span>
                </span>
              </div>

              <div className="obs__mon-body">
                <ul className="obs__tiles">
                  {OBSERVATORY_MONITORS.map((m, idx) => (
                    <motion.li
                      key={m.id}
                      className="obs__tile glass--interactive"
                      initial={{ opacity: 0, y: reduced ? 0 : 12 }}
                      animate={inView ? { opacity: 1, y: 0 } : {}}
                      transition={{
                        duration: reduced ? 0 : 0.48,
                        delay: reduced ? 0 : 0.2 + idx * 0.08,
                        ease: EASE_SETTLE,
                      }}
                    >
                      <span className="obs__tile-icon" style={{ animationDelay: `${idx * 0.65}s` }}>
                        <MonitorIcon id={m.id} />
                      </span>

                      <div className="obs__tile-copy">
                        <h3 className="obs__tile-name">
                          {isAr ? m.nameAr : m.nameEn}
                        </h3>
                        <span className="obs__tile-metric">
                          {isAr ? m.metricAr : m.metricEn}
                        </span>
                      </div>
                    </motion.li>
                  ))}
                </ul>
              </div>
            </motion.article>

            {/* Bottom Frosted Glass Card — Environmental Alerts (Active Advisory with View on Map) */}
            <motion.aside
              className="obs__card obs__card--matte obs__card--alerts"
              aria-label={isAr ? 'التنبيهات البيئية' : 'Environmental Alerts'}
              initial={{ opacity: 0, y: reduced ? 0 : 18 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: reduced ? 0 : 0.62, delay: reduced ? 0 : 0.22, ease: EASE_SETTLE }}
            >
              <div className="obs__alerts-bar">
                <div className="obs__card-head">
                  <span className="obs__card-heading">
                    {isAr ? 'التنبيهات البيئية' : 'Environmental Alerts'}
                  </span>
                </div>

                <span className="obs__alert-count-pill">
                  <span className="obs__alert-dot obs__alert-dot--amber" aria-hidden="true" />
                  <span>{isAr ? 'تنبيه واحد نشط' : '1 Active Advisory'}</span>
                </span>
              </div>

              <ul className="obs__alert-list">
                {OBSERVATORY_ACTIVE_ALERTS.map((alert) => (
                  <li key={alert.id} className="obs__alert-card">
                    <div className="obs__alert-info">
                      <span className="obs__alert-dot obs__alert-dot--amber" aria-hidden="true" />
                      <div className="obs__alert-copy">
                        <strong className="obs__alert-title">
                          {isAr ? alert.titleAr : alert.titleEn}
                        </strong>
                        <span className="obs__alert-loc">
                          {isAr ? alert.locationAr : alert.locationEn} · {isAr ? alert.tagAr : alert.tagEn}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      className="obs__alert-map-btn"
                      onClick={() => handleViewAlertOnMap(alert)}
                    >
                      <span>{isAr ? 'عرض على الخريطة' : 'View on Map'}</span>
                      <IconMapPin />
                    </button>
                  </li>
                ))}
              </ul>
            </motion.aside>
          </div>
        </div>
      </div>
    </section>
  );
}
