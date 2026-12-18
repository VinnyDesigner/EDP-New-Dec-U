import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { useApp } from '../i18n';
import { ECOSYSTEM_APPS, type EcosystemApp } from '../data/ecosystemApps';
import { IconArrowUpRight } from './Icons';
import { MOTION } from '../motion';
import '../styles/ecosystem.css';

const ROW_1_APPS = ECOSYSTEM_APPS.slice(0, 5); // 5 platforms · Right → Left
const ROW_2_APPS = ECOSYSTEM_APPS.slice(5, 9); // 4 platforms · Left → Right
const LOOP_COPIES = [0, 1, 2] as const;

interface CarouselRowProps {
  apps: EcosystemApp[];
  direction: 1 | -1; // 1 = Right-to-Left glide, -1 = Left-to-Right glide
  speedPxPerSec: number;
  lang: 'en' | 'ar';
  inView: boolean;
  reduced: boolean;
  rowLabel: string;
}

function CarouselRow({
  apps,
  direction,
  speedPxPerSec,
  lang,
  inView,
  reduced,
  rowLabel,
}: CarouselRowProps) {
  const isAr = lang === 'ar';
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const firstSetRef = useRef<HTMLDivElement>(null);

  const [paused, setPaused] = useState(false);
  const hoveredRef = useRef(false);
  const focusedRef = useRef(false);
  const draggingRef = useRef(false);
  const dragStartXRef = useRef(0);
  const dragStartOffsetRef = useRef(0);
  const draggedDistanceRef = useRef(0);

  const offsetRef = useRef(0);
  const targetNudgeRef = useRef(0);
  const currentVelocityRef = useRef(0);
  const setWidthRef = useRef(0);

  const syncPausedState = useCallback(() => {
    setPaused(hoveredRef.current || focusedRef.current || draggingRef.current);
  }, []);

  /* Measure exact single-set width (including gap) for mathematically seamless wrapping */
  useEffect(() => {
    const firstSet = firstSetRef.current;
    if (!firstSet) return;

    const measure = () => {
      const style = window.getComputedStyle(firstSet);
      const gap = parseFloat(style.columnGap || style.gap || '22') || 22;
      const w = firstSet.getBoundingClientRect().width + gap;
      if (w > 0) {
        setWidthRef.current = w;
        /* Initialize offset cleanly inside [0, setWidth) */
        offsetRef.current = ((offsetRef.current % w) + w) % w;
      }
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(firstSet);
    return () => ro.disconnect();
  }, [apps.length]);

  /* Smooth continuous rAF marquee with eased hover/focus deceleration & manual step nudging */
  useEffect(() => {
    let rafId = 0;
    let lastTs = performance.now();

    const tick = (now: number) => {
      const dt = Math.min((now - lastTs) / 1000, 0.05);
      lastTs = now;

      const setW = setWidthRef.current;
      const track = trackRef.current;

      if (setW > 0 && track) {
        const shouldGlide =
          inView &&
          !reduced &&
          !hoveredRef.current &&
          !focusedRef.current &&
          !draggingRef.current;

        const targetVel = shouldGlide ? direction * speedPxPerSec : 0;
        /* Gentle easing for silky pause & resume */
        currentVelocityRef.current +=
          (targetVel - currentVelocityRef.current) * Math.min(1, dt * 7.5);

        let delta = currentVelocityRef.current * dt;

        /* Smoothly consume any manual Previous/Next nudge */
        if (Math.abs(targetNudgeRef.current) > 0.25) {
          const step = targetNudgeRef.current * Math.min(1, dt * 10);
          delta += step;
          targetNudgeRef.current -= step;
        } else if (targetNudgeRef.current !== 0) {
          delta += targetNudgeRef.current;
          targetNudgeRef.current = 0;
        }

        if (delta !== 0 || !track.style.transform) {
          offsetRef.current = (((offsetRef.current + delta) % setW) + setW) % setW;
          track.style.transform = `translate3d(${-offsetRef.current.toFixed(2)}px, 0, 0)`;
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [direction, speedPxPerSec, inView, reduced]);

  /* Pointer drag / touch swipe support */
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    draggingRef.current = true;
    dragStartXRef.current = e.clientX;
    dragStartOffsetRef.current = offsetRef.current;
    draggedDistanceRef.current = 0;
    targetNudgeRef.current = 0;
    syncPausedState();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    const setW = setWidthRef.current;
    const track = trackRef.current;
    if (!setW || !track) return;
    const dx = e.clientX - dragStartXRef.current;
    draggedDistanceRef.current = Math.abs(dx);
    if (draggedDistanceRef.current > 6) {
      offsetRef.current = (((dragStartOffsetRef.current - dx) % setW) + setW) % setW;
      track.style.transform = `translate3d(${-offsetRef.current.toFixed(2)}px, 0, 0)`;
    }
  };

  const handlePointerUpOrCancel = () => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    syncPausedState();
  };

  const handleCardClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (draggedDistanceRef.current > 10) {
      e.preventDefault();
      draggedDistanceRef.current = 0;
    }
  };

  /* When keyboard-focusing a card, gently bring it into clear view */
  const handleCardFocus = (e: React.FocusEvent<HTMLAnchorElement>) => {
    focusedRef.current = true;
    syncPausedState();
    const viewport = viewportRef.current;
    const card = e.currentTarget;
    if (!viewport || !card || !setWidthRef.current) return;
    const vpRect = viewport.getBoundingClientRect();
    const cardRect = card.getBoundingClientRect();
    const safeMargin = 64;
    if (cardRect.left < vpRect.left + safeMargin) {
      targetNudgeRef.current += cardRect.left - (vpRect.left + safeMargin);
    } else if (cardRect.right > vpRect.right - safeMargin) {
      targetNudgeRef.current += cardRect.right - (vpRect.right - safeMargin);
    }
  };

  return (
    <div
      className={`eco__row${paused ? ' is-paused' : ''}`}
      role="region"
      aria-roledescription="carousel"
      aria-label={rowLabel}
      onMouseEnter={() => {
        hoveredRef.current = true;
        syncPausedState();
      }}
      onMouseLeave={() => {
        hoveredRef.current = false;
        draggingRef.current = false;
        syncPausedState();
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          focusedRef.current = false;
          syncPausedState();
        }
      }}
    >
      {/* Horizontally Masked Infinite Track Viewport */}
      <div
        ref={viewportRef}
        className="eco__viewport"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUpOrCancel}
        onPointerCancel={handlePointerUpOrCancel}
      >
        <div ref={trackRef} className="eco__track">
          {LOOP_COPIES.map((copyIdx) => {
            const isClone = copyIdx > 0;
            return (
              <div
                key={copyIdx}
                ref={copyIdx === 0 ? firstSetRef : undefined}
                className="eco__set"
                aria-hidden={isClone ? 'true' : undefined}
              >
                {apps.map((app) => (
                  <a
                    key={`${copyIdx}-${app.id}`}
                    href={app.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    tabIndex={isClone ? -1 : 0}
                    dir={isAr ? 'rtl' : 'ltr'}
                    className="eco__card"
                    style={{ '--card-accent': app.accent } as React.CSSProperties}
                    onClick={handleCardClick}
                    onFocus={isClone ? undefined : handleCardFocus}
                    draggable={false}
                  >
                    {/* Liquid Glass Specular Rim & Surface Glow */}
                    <span className="eco__card-sheen" aria-hidden="true" />

                    {/* Relevant Application Imagery */}
                    <div className="eco__card-media">
                      <img
                        src={app.backdropImage}
                        alt={isClone ? '' : isAr ? app.nameAr : app.nameEn}
                        loading="lazy"
                        decoding="async"
                        draggable={false}
                      />
                      <span className="eco__card-media-vignette" aria-hidden="true" />
                    </div>

                    {/* Approved Card Footer: Application Name, Verified URL & External-Link Icon */}
                    <div className="eco__card-body">
                      <div className="eco__card-meta">
                        <h3 className="eco__card-name">
                          {isAr ? app.nameAr : app.nameEn}
                        </h3>
                        <span className="eco__card-url" dir="ltr">
                          {app.displayUrl}
                        </span>
                      </div>

                      <span className="eco__card-ext" aria-hidden="true">
                        <IconArrowUpRight width={16} height={16} />
                      </span>
                    </div>
                  </a>
                ))}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function DigitalEcosystem() {
  const { lang } = useApp();
  const isAr = lang === 'ar';
  const reduced = Boolean(useReducedMotion());
  const sectionRef = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(true);

  /* Pause continuous carousel animations when section is scrolled off-screen */
  useEffect(() => {
    const node = sectionRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      (entries) => {
        setInView(entries[0]?.isIntersecting ?? true);
      },
      { rootMargin: '120px 0px' },
    );
    io.observe(node);
    return () => io.disconnect();
  }, []);

  return (
    <section
      id="ecosystem"
      ref={sectionRef}
      className="eco on-dark"
      aria-labelledby="eco-title"
    >
      <div className="container eco__inner">
        {/* ---------- Centered Editorial Header (Consistent with Sections 02–05) ---------- */}
        <motion.header
          className="eco__head"
          initial={{ opacity: 0, y: reduced ? 0 : 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={MOTION.surface}
        >
          <div className="eco__head-copy">
            <span className="eco__eyebrow">
              {isAr ? 'المنظومة الرقمية البيئية' : 'Environmental Digital Ecosystem'}
            </span>
            <h2 id="eco-title" className="eco__title">
              <span className="eco__title-base">
                {isAr ? 'بيئة واحدة. ' : 'One Environment. '}
              </span>
              <span className="eco__title-accent">
                {isAr ? 'تجارب مترابطة.' : 'Connected Experiences.'}
              </span>
            </h2>
            <p className="eco__lead">
              {isAr
                ? 'اكتشف وتصفح التطبيقات البيئية لهيئة البيئة – أبوظبي عبر منصة واحدة مترابطة.'
                : 'Discover and access EAD’s environmental applications through one connected platform.'}
            </p>
          </div>
        </motion.header>
      </div>

      {/* ---------- Dual-Direction Liquid Glass Carousel (5 Platforms RTL + 4 Platforms LTR) ---------- */}
      <motion.div
        className="eco__lanes"
        initial={{ opacity: 0, y: reduced ? 0 : 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.12 }}
        transition={MOTION.surface}
      >
        <CarouselRow
          apps={ROW_1_APPS}
          direction={1}
          speedPxPerSec={34}
          lang={lang}
          inView={inView}
          reduced={reduced}
          rowLabel={isAr ? 'الصف الأول من التطبيقات البيئية' : 'Environmental Applications Row 1'}
        />

        <CarouselRow
          apps={ROW_2_APPS}
          direction={-1}
          speedPxPerSec={30}
          lang={lang}
          inView={inView}
          reduced={reduced}
          rowLabel={isAr ? 'الصف الثاني من التطبيقات البيئية' : 'Environmental Applications Row 2'}
        />
      </motion.div>
    </section>
  );
}
