import { motion } from 'motion/react';
import { useApp } from '../i18n';
import { Reveal, surfaceVariants, EASE_SETTLE } from '../motion';

const PILLAR_IMAGES = ['/images/air.jpg', '/images/mangroves.jpg', '/images/groundwater.jpg'];

export function About() {
  const { t, lang } = useApp();

  return (
    <section id="about" className="about on-dark" aria-labelledby="about-title">
      <div className="about__sheet">
        <div className="container">
          <div className="about__head">
            <Reveal className="about__marker">
              <span className="marker"><span className="marker__index">03</span><span className="marker__rule" />{lang === 'en' ? 'About EDP' : 'عن المنصة'}</span>
            </Reveal>
            <Reveal as="div" className="about__statement">
              <h2 id="about-title" className="t-h1">{t.aboutTitle}</h2>
            </Reveal>
            <Reveal className="about__lead" delay={0.15}>
              <p className="t-lead">{t.aboutLead}</p>
              <dl className="about__figures">
                <div><dd className="t-num">25</dd><dt className="t-meta">{t.apps}</dt></div>
                <div><dd className="t-num">8</dd><dt className="t-meta">{t.cats}</dt></div>
                <div><dd>2</dd><dt className="t-meta">{lang === 'en' ? 'Languages' : 'لغتان'}</dt></div>
              </dl>
            </Reveal>
          </div>

          <ol className="strata">
            {t.pillars.map(([title, body], i) => (
              <motion.li
                key={title}
                className={`strata__row strata__row--${i}`}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true, margin: '0px 0px -15% 0px' }}
                variants={{ hidden: {}, show: { transition: { staggerChildren: 0.08 } } }}
              >
                <motion.span className="strata__index t-num" variants={surfaceVariants}>0{i + 1}</motion.span>
                <motion.div className="strata__copy" variants={surfaceVariants}>
                  <h3 className="t-h3">{title}</h3>
                  <p>{body}</p>
                </motion.div>
                <motion.figure
                  className="strata__frame"
                  variants={{
                    hidden: { clipPath: 'inset(0 0 100% 0)' },
                    show: { clipPath: 'inset(0 0 0% 0)', transition: { duration: 1.2, ease: EASE_SETTLE } },
                  }}
                >
                  <motion.img
                    src={PILLAR_IMAGES[i]}
                    alt=""
                    loading="lazy"
                    variants={{ hidden: { scale: 1.18 }, show: { scale: 1, transition: { duration: 1.6, ease: EASE_SETTLE } } }}
                  />
                </motion.figure>
              </motion.li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
