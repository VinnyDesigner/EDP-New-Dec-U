import { createContext, useContext, type ReactNode } from 'react';
import { motion, type Transition, type Variants } from 'motion/react';
import type { LayerId } from './data/geo';

/* ==========================================================================
   Motion system — four named behaviours shared across every component
   Surface  · entrances (opacity + 24px rise, settle easing)
   Settle   · panels, tabs, selection indicators (spring)
   Drift    · ambient imagery, crossfades (slow in-out)
   Glide    · geospatial camera (map flyTo, curve 1.4)
   ========================================================================== */
export const EASE_SETTLE = [0.16, 1, 0.3, 1] as const;
export const EASE_DRIFT = [0.65, 0, 0.35, 1] as const;

export const MOTION = {
  surface: { duration: 0.8, ease: EASE_SETTLE } satisfies Transition,
  settle: { type: 'spring', stiffness: 380, damping: 34, mass: 0.9 } satisfies Transition,
  drift: { duration: 1.2, ease: EASE_DRIFT } satisfies Transition,
  stagger: 0.06,
  rise: 24,
  glide: { speed: 0.9, curve: 1.4 },
};

export const surfaceVariants: Variants = {
  hidden: { opacity: 0, y: MOTION.rise },
  show: { opacity: 1, y: 0, transition: MOTION.surface },
};

export const staggerParent = (delay = 0): Variants => ({
  hidden: {},
  show: { transition: { staggerChildren: MOTION.stagger, delayChildren: delay } },
});

/** Reveal — one-shot entrance when scrolled into view. */
export function Reveal({
  children,
  className,
  delay = 0,
  as = 'div',
  stagger = false,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  as?: 'div' | 'section' | 'li' | 'ul' | 'header';
  stagger?: boolean;
}) {
  const M = motion[as];
  return (
    <M
      className={className}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: '0px 0px -12% 0px' }}
      variants={stagger ? staggerParent(delay) : { hidden: surfaceVariants.hidden, show: { ...surfaceVariants.show, transition: { ...MOTION.surface, delay } } }}
    >
      {children}
    </M>
  );
}

/* ---------- Cross-section exploration state (search → map / resources) ---------- */
export interface MapFocus {
  center: [number, number];
  zoom: number;
  layer?: LayerId;
  label: string;
  nonce: number;
}

export interface ExploreCtx {
  mapFocus: MapFocus | null;
  focusMap: (f: Omit<MapFocus, 'nonce'>) => void;
  selectedResource: string | null;
  selectedResourceNonce: number;
  selectResource: (id: string) => void;
  requestIds: string[];
  toggleRequest: (id: string) => void;
}

export const ExploreContext = createContext<ExploreCtx>({
  mapFocus: null,
  focusMap: () => {},
  selectedResource: null,
  selectedResourceNonce: 0,
  selectResource: () => {},
  requestIds: [],
  toggleRequest: () => {},
});
export const useExplore = () => useContext(ExploreContext);
