import { motion } from 'motion/react';
import { useApp } from '../i18n';
import { EASE_SETTLE, Reveal, surfaceVariants } from '../motion';
import { UPDATES } from '../data/insights';
import { IconArrow, IconArrowUpRight } from './Icons';

const fmt = (iso: string, lang: string) =>
  new Date(iso).toLocaleDateString(lang === 'ar' ? 'ar-AE' : 'en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

export function Updates() {
  const { t, lang } = useApp();
  const [featured, ...rest] = UPDATES;

  return (
    <section id="updates" className="upd on-dark section" aria-labelledby="upd-title">
      <div className="container">
        <div className="upd__head">
          <Reveal>
            <span className="marker"><span className="marker__index">07</span><span className="marker__rule" />{lang === 'en' ? 'Trust & updates' : 'الثقة والمستجدات'}</span>
            <h2 id="upd-title" className="t-h2 upd__title">{t.updatesTitle}</h2>
          </Reveal>
          <Reveal delay={0.1}><a href="#all" className="link">{t.allUpdates} <IconArrow width={16} height={16} /></a></Reveal>
        </div>

        <motion.ul className="trust" initial="hidden" whileInView="show" viewport={{ once: true, margin: '-10%' }} variants={{ hidden: {}, show: { transition: { staggerChildren: 0.07 } } }}>
          {t.trust.map(([k, v], i) => (
            <motion.li key={k} variants={surfaceVariants}>
              <span className="trust__idx t-num">0{i + 1}</span>
              <strong>{k}</strong>
              <span>{v}</span>
            </motion.li>
          ))}
        </motion.ul>

        <div className="upd__grid">
          <Reveal className="upd__feature">
            <a href="#featured" className="upd__feature-link">
              <figure className="upd__frame">
                <motion.img src={featured.image} alt="" loading="lazy" whileHover={{ scale: 1.03 }} transition={{ duration: 0.9, ease: EASE_SETTLE }} />
              </figure>
              <div className="upd__card glass glass--secondary">
                <span className="t-meta upd__meta"><span className="upd__tag">{t.featured} · {featured.type}</span><time dateTime={featured.date}>{fmt(featured.date, lang)}</time></span>
                <h3 className="t-h3">{featured.title}</h3>
                <span className="link">{lang === 'en' ? 'Read the report' : 'اقرأ التقرير'} <IconArrow width={16} height={16} /></span>
              </div>
            </a>
          </Reveal>

          <motion.ol className="upd__list" initial="hidden" whileInView="show" viewport={{ once: true, margin: '-10%' }} variants={{ hidden: {}, show: { transition: { staggerChildren: 0.06, delayChildren: 0.1 } } }}>
            {rest.map((u) => (
              <motion.li key={u.id} variants={surfaceVariants}>
                <a href={`#${u.id}`} className="upd__row">
                  <time className="t-meta t-num" dateTime={u.date}>{fmt(u.date, lang)}</time>
                  <span className="upd__type t-meta">{u.type}</span>
                  <span className="upd__rtitle">{u.title}</span>
                  <IconArrowUpRight className="upd__go" width={18} height={18} />
                </a>
              </motion.li>
            ))}
          </motion.ol>
        </div>
      </div>
    </section>
  );
}
