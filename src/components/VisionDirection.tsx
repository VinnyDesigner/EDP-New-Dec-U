import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from 'motion/react';
import { useApp } from '../i18n';
import { MOTION } from '../motion';
import { IconArrowUpRight } from './Icons';
import '../styles/vision.css';

interface StrategicLink {
  id: string;
  labelEn: string;
  labelAr: string;
  hrefEn: string;
  hrefAr: string;
}

const STRATEGIC_INITIATIVES: StrategicLink[] = [
  {
    id: 'strategic-plan',
    labelEn: 'EAD Strategic Plan',
    labelAr: 'الخطة الاستراتيجية للهيئة',
    hrefEn: 'https://www.ead.gov.ae/en/about-us',
    hrefAr: 'https://www.ead.gov.ae/ar/about-us',
  },
  {
    id: 'centennial-2071',
    labelEn: 'Environmental Centennial 2071',
    labelAr: 'مئوية البيئة 2071',
    hrefEn: 'https://www.ead.gov.ae/en/about-us',
    hrefAr: 'https://www.ead.gov.ae/ar/about-us',
  },
  {
    id: 'climate-strategy',
    labelEn: 'Abu Dhabi Climate Change Strategy',
    labelAr: 'استراتيجية أبوظبي للتغير المناخي',
    hrefEn: 'https://www.ead.gov.ae/en/about-us',
    hrefAr: 'https://www.ead.gov.ae/ar/about-us',
  },
];

interface VisionToken {
  text: string;
  accent?: boolean;
}

const VISION_WORDS_EN: VisionToken[] = [
  { text: 'A' },
  { text: 'sustainable,', accent: true },
  { text: 'well-protected', accent: true },
  { text: 'and' },
  { text: 'healthy', accent: true },
  { text: 'environment', accent: true },
  { text: 'that' },
  { text: 'enhances' },
  { text: 'quality' },
  { text: 'of' },
  { text: 'life.' },
];

const VISION_WORDS_AR: VisionToken[] = [
  { text: 'بيئة' },
  { text: 'مستدامة', accent: true },
  { text: 'ومصانة', accent: true },
  { text: 'وصحية', accent: true },
  { text: 'تعزز' },
  { text: 'جودة' },
  { text: 'الحياة.' },
];

function IlluminatedWord({
  token,
  index,
  total,
  progress,
  reduced,
}: {
  token: VisionToken;
  index: number;
  total: number;
  progress: MotionValue<number>;
  reduced: boolean;
}) {
  const start = (index / total) * 0.72;
  const end = Math.min(1, start + 0.28);
  const opacity = useTransform(progress, [start, end], [0.24, 1]);

  return (
    <motion.span
      className={`vis__word${token.accent ? ' vis__word--accent' : ''}`}
      style={reduced ? undefined : { opacity }}
    >
      {token.text}
    </motion.span>
  );
}

export function VisionDirection() {
  const { lang } = useApp();
  const isAr = lang === 'ar';
  const reduced = Boolean(useReducedMotion());
  const sectionRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start 0.88', 'center 0.48'],
  });

  const words = isAr ? VISION_WORDS_AR : VISION_WORDS_EN;

  return (
    <section
      id="about"
      ref={sectionRef}
      className="vis on-dark"
      aria-labelledby="vis-statement"
    >
      {/* Subtle Ambient Light Diffusion Behind Typography */}
      <div className="vis__ambient" aria-hidden="true" />

      <div className="container vis__inner">
        <motion.span
          className="vis__eyebrow"
          initial={{ opacity: 0, y: reduced ? 0 : 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={MOTION.surface}
        >
          {isAr ? 'رؤيتنا' : 'Our Vision'}
        </motion.span>

        <div className="vis__quote-wrap">
          <span className="vis__qmark vis__qmark--open" aria-hidden="true">
            {isAr ? '«' : '“'}
          </span>

          <blockquote id="vis-statement" className="vis__quote">
            {words.map((token, idx) => (
              <IlluminatedWord
                key={`${lang}-${idx}`}
                token={token}
                index={idx}
                total={words.length}
                progress={scrollYProgress}
                reduced={reduced}
              />
            ))}
          </blockquote>

          <span className="vis__qmark vis__qmark--close" aria-hidden="true">
            {isAr ? '»' : '”'}
          </span>
        </div>

        <motion.p
          className="vis__attribution"
          initial={{ opacity: 0, y: reduced ? 0 : 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ ...MOTION.surface, delay: reduced ? 0 : 0.08 }}
        >
          <span className="vis__attr-rule" aria-hidden="true" />
          <span>
            {isAr ? 'هيئة البيئة – أبوظبي' : 'Environment Agency – Abu Dhabi'}
          </span>
          <span className="vis__attr-rule" aria-hidden="true" />
        </motion.p>

        <motion.nav
          className="vis__initiatives"
          aria-label={isAr ? 'المبادرات الاستراتيجية' : 'Strategic Initiatives'}
          initial={{ opacity: 0, y: reduced ? 0 : 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.35 }}
          transition={{ ...MOTION.surface, delay: reduced ? 0 : 0.14 }}
        >
          {STRATEGIC_INITIATIVES.map((item, i) => (
            <span key={item.id} className="vis__init-item">
              {i > 0 && <span className="vis__init-dot" aria-hidden="true" />}
              <a
                href={isAr ? item.hrefAr : item.hrefEn}
                target="_blank"
                rel="noopener noreferrer"
                className="vis__link"
              >
                <span>{isAr ? item.labelAr : item.labelEn}</span>
                <IconArrowUpRight width={13} height={13} className="vis__link-ico" />
              </a>
            </span>
          ))}
        </motion.nav>
      </div>
    </section>
  );
}
