import { useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import { useApp } from '../i18n';
import { EASE_DRIFT, EASE_SETTLE, MOTION, Reveal } from '../motion';
import { MODULES, type Insight } from '../data/insights';
import { Chart } from './Chart';
import { IconArrow, IconPlus } from './Icons';

export function Insights() {
  const { t, lang } = useApp();
  const [mod, setMod] = useState(MODULES[0].id);
  const current = MODULES.find((m) => m.id === mod)!;

  return (
    <section id="insights" className="ins on-dark section" aria-labelledby="ins-title">
      <div className="container ins__grid">
        <div className="ins__aside">
          <Reveal>
            <span className="marker"><span className="marker__index">06</span><span className="marker__rule" />{lang === 'en' ? 'Insights' : 'الرؤى'}</span>
            <h2 id="ins-title" className="t-h2 ins__title">{t.insightsTitle}</h2>
            <p className="ins__lead">{t.insightsLead}</p>
          </Reveal>

          <div className="ins__tabs" role="tablist" aria-label="Insight modules" aria-orientation="vertical">
            {MODULES.map((m, i) => (
              <button key={m.id} role="tab" aria-selected={mod === m.id} aria-controls="ins-panel" className="ins__tab" onClick={() => setMod(m.id)}>
                {mod === m.id && <motion.span layoutId="ins-tab" className="ins__tab-ind" transition={MOTION.settle} />}
                <span className="ins__tab-idx t-num">0{i + 1}</span>
                <span>{lang === 'ar' ? m.ar : m.en}</span>
                <span className="ins__tab-count t-meta">{m.insights.length}</span>
              </button>
            ))}
          </div>

          <figure className="ins__frame">
            <AnimatePresence mode="sync">
              <motion.img
                key={current.image}
                src={current.image}
                alt=""
                loading="lazy"
                initial={{ opacity: 0, scale: 1.08 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1.1, ease: EASE_DRIFT }}
              />
            </AnimatePresence>
            <AnimatePresence mode="wait">
              <motion.figcaption key={current.id} className="glass glass--secondary" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.5, ease: EASE_SETTLE }}>
                {current.lede}
              </motion.figcaption>
            </AnimatePresence>
          </figure>
        </div>

        <div id="ins-panel" role="tabpanel" className="ins__panels">
          <div className="ins__panels-head">
            <span className="illustrative">{t.illustrative}</span>
          </div>
          <LayoutGroup>
            <AnimatePresence mode="wait">
              <motion.ul key={current.id} className="ins__list" initial="hidden" animate="show" exit={{ opacity: 0, transition: { duration: 0.15 } }} variants={{ hidden: {}, show: { transition: { staggerChildren: 0.07 } } }}>
                {current.insights.map((ins, i) => (
                  <InsightPanel key={ins.id} insight={ins} defaultOpen={i === 0} />
                ))}
              </motion.ul>
            </AnimatePresence>
          </LayoutGroup>
        </div>
      </div>
    </section>
  );
}

/** Reusable, module-agnostic insight panel — expandable in place. */
export function InsightPanel({ insight, defaultOpen = false }: { insight: Insight; defaultOpen?: boolean }) {
  const { t } = useApp();
  const [open, setOpen] = useState(defaultOpen);
  const bodyId = `ins-${insight.id}`;
  const trendGlyph = insight.trend === 'up' ? '↗' : insight.trend === 'down' ? '↘' : '→';

  return (
    <motion.li
      layout
      className={`insight surface-reading ${open ? 'is-open' : ''}`}
      variants={{ hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: MOTION.surface } }}
      transition={MOTION.settle}
    >
      <motion.button layout="position" className="insight__head" aria-expanded={open} aria-controls={bodyId} onClick={() => setOpen((o) => !o)}>
        <span className="insight__stat">
          <span className="insight__num t-num">{insight.stat}</span>
          <span className="insight__unit">{insight.unit}</span>
        </span>
        <span className="insight__title">
          <span className="t-h4">{insight.title}</span>
          <span className={`insight__delta insight__delta--${insight.trend} t-meta`}>{trendGlyph} {insight.delta}</span>
        </span>
        <motion.span className="insight__toggle" animate={{ rotate: open ? 45 : 0 }} transition={MOTION.settle} aria-hidden="true">
          <IconPlus width={18} height={18} />
        </motion.span>
        <span className="sr-only">{open ? t.collapse : t.expand}</span>
      </motion.button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={bodyId}
            className="insight__body"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ height: { duration: 0.5, ease: EASE_SETTLE }, opacity: { duration: 0.3 } }}
          >
            <div className="insight__inner">
              <p>{insight.body}</p>
              <Chart data={insight.series} labels={insight.labels} kind={insight.chart} tone="dark" />
              <a href="#data" className="link insight__link">{t.exploreData} <IconArrow width={16} height={16} /></a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.li>
  );
}
