import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useApp } from '../i18n';
import { EASE_DRIFT, EASE_SETTLE, MOTION, Reveal } from '../motion';
import { IconArrow, IconSearch } from './Icons';

const CORE = [
  { name: 'Deep Forest', hex: '#082A23', role: 'Footer, immersive grounds', fg: '#F4F8F5', ratio: '14.3 : 1' },
  { name: 'Environmental Green', hex: '#163F36', role: 'Primary brand surface', fg: '#F4F8F5', ratio: '10.9 : 1' },
  { name: 'Emerald Teal', hex: '#168875', role: 'Accent, data, large text only', fg: '#FFFFFF', ratio: '4.4 : 1 · large' },
  { name: 'Soft Mint', hex: '#A8E6CF', role: 'Highlights on dark, CTAs', fg: '#082A23', ratio: '10.9 : 1' },
  { name: 'Obsidian', hex: '#080F12', role: 'Immersive canvas', fg: '#F4F8F5', ratio: '18.0 : 1' },
  { name: 'Deep Ocean', hex: '#10262E', role: 'Resources & map atmosphere', fg: '#F4F8F5', ratio: '14.6 : 1' },
  { name: 'Natural White', hex: '#F4F8F5', role: 'Reading sections', fg: '#0C1A17', ratio: '16.7 : 1' },
  { name: 'Pure White', hex: '#FFFFFF', role: 'Reading surfaces', fg: '#0C1A17', ratio: '17.9 : 1' },
];

const SUPPORT = [
  { name: 'Teal 600 · text 5.7:1', hex: '#0F6E5F' },
  { name: 'Sand 300', hex: '#D9C7A3' },
  { name: 'Mist', hex: '#E7EFEB' },
  { name: 'Ink', hex: '#0C1A17' },
  { name: 'Ink 2', hex: '#3D504B' },
];

const DATA = ['#A8E6CF', '#168875', '#5AA9C9', '#D9B26A', '#D4735A'];

const TYPE = [
  { token: 'display', spec: 'Manrope 500 · 48–120 / 0.98 · −4.5%', cls: 't-display', en: 'Living systems', ar: 'الأنظمة الحية' },
  { token: 'h1', spec: 'Manrope 500 · 40–80 / 1.08 · −4.5%', cls: 't-h1', en: 'A trusted lens', ar: 'عدسة موثوقة' },
  { token: 'h2', spec: 'Manrope 500 · 32–56 / 1.08 · −3%', cls: 't-h2', en: 'Spatial exploration', ar: 'الاستكشاف المكاني' },
  { token: 'h3', spec: 'Manrope 600 · 22–30 / 1.08 · −2%', cls: 't-h3', en: 'Mangrove Watch', ar: 'رصد أشجار القرم' },
  { token: 'lead', spec: 'Inter 400 · 17–21 / 1.55', cls: 't-lead', en: 'Explore environmental data, applications and maps.', ar: 'استكشف البيانات والتطبيقات والخرائط البيئية.' },
  { token: 'body', spec: 'Inter 400 · 16 / 1.6', cls: '', en: 'Validated observations from monitoring networks across air, water, land and sea.', ar: 'أرصاد موثقة من شبكات الرصد للهواء والمياه واليابسة والبحر.' },
  { token: 'meta', spec: 'Inter 500 · 12 / 1.4 · +2% · tabular', cls: 't-meta', en: 'Updated 28 Nov 2026 · 24.45° N', ar: 'آخر تحديث ٢٨ نوفمبر ٢٠٢٦' },
];

const MOTIONS = [
  { id: 'surface', name: 'Surface', use: 'Entrances & staggered reveals', spec: '800ms · cubic-bezier(.16,1,.3,1) · rise 24px · stagger 60ms', curve: EASE_SETTLE },
  { id: 'settle', name: 'Settle', use: 'Tabs, indicators, panels, selection', spec: 'spring · stiffness 380 · damping 34', curve: EASE_SETTLE },
  { id: 'drift', name: 'Drift', use: 'Image crossfades, ambient light', spec: '1200ms · cubic-bezier(.65,0,.35,1)', curve: EASE_DRIFT },
  { id: 'glide', name: 'Glide', use: 'Geospatial camera', spec: 'flyTo · speed 0.9 · curve 1.4', curve: EASE_DRIFT },
] as const;

export function Foundations() {
  const { lang, t } = useApp();
  return (
    <div className="fnd">
      {/* ---------- Intro ---------- */}
      <section className="fnd__intro on-dark">
        <img src="/images/mangroves.jpg" alt="" className="fnd__intro-img" />
        <div className="fnd__intro-scrim" />
        <div className="container fnd__intro-inner">
          <span className="marker"><span className="marker__index">DS</span><span className="marker__rule" />Design system · v0.1 for review</span>
          <h1 className="t-display">Environmental<br /><span className="hero__accent">Glass</span> Intelligence</h1>
          <ul className="fnd__principles">
            {[
              ['Land frames, technology floats', 'Imagery is cropped with near-square editorial corners; glass interfaces hover softly above it.'],
              ['Light has a direction', 'Every surface is lit from the upper-left horizon: specular top edges, shadows falling down-right.'],
              ['Glass is earned', 'Translucency only where seeing the environment behind adds meaning. Reading is always opaque.'],
              ['Motion explains', 'Four named behaviours. Nothing loops, nothing hijacks scroll, everything can be reduced.'],
            ].map(([h, b], i) => (
              <li key={h}><span className="t-num">0{i + 1}</span><strong>{h}</strong><p>{b}</p></li>
            ))}
          </ul>
        </div>
      </section>

      {/* ---------- Colour ---------- */}
      <section className="fnd__sec on-light container">
        <Header n="A" title="Colour & atmosphere" note="Starting palette from the brief, subject to approved EAD brand guidelines. Contrast ratios are text-on-swatch." />
        <div className="swatches">
          {CORE.map((c, i) => (
            <Reveal key={c.hex} delay={i * 0.04} className={`swatch swatch--${i}`}>
              <div className="swatch__chip" style={{ background: c.hex, color: c.fg }}>
                <span className="t-h4">{c.name}</span>
                <span className="t-meta t-num">{c.ratio}</span>
              </div>
              <div className="swatch__meta"><span className="t-num">{c.hex}</span><span>{c.role}</span></div>
            </Reveal>
          ))}
        </div>
        <div className="fnd__row2">
          <div>
            <h3 className="t-meta fnd__label">Supporting</h3>
            <div className="minis">{SUPPORT.map((s) => <div key={s.hex} className="mini"><span style={{ background: s.hex }} /><small>{s.name}<br /><b className="t-num">{s.hex}</b></small></div>)}</div>
          </div>
          <div>
            <h3 className="t-meta fnd__label">Data sequence · coral reserved for exceedances</h3>
            <div className="dataramp">{DATA.map((d) => <span key={d} style={{ background: d }} title={d} />)}</div>
          </div>
          <div>
            <h3 className="t-meta fnd__label">Atmospheric gradients</h3>
            <div className="atmos-demos">
              <span className="atmos-demo atmos-demo--horizon" />
              <span className="atmos-demo atmos-demo--ocean" />
              <span className="atmos-demo atmos-demo--forest" />
            </div>
          </div>
        </div>
      </section>

      {/* ---------- Type ---------- */}
      <section className="fnd__sec on-light container">
        <Header n="B" title="Typography" note="Manrope for display, Inter for reading, IBM Plex Sans Arabic as the Arabic companion. Fluid sizes via clamp()." />
        <div className="typescale">
          {TYPE.map((r) => (
            <Reveal key={r.token} className="typescale__row">
              <div className="typescale__spec"><b>{r.token}</b><span className="t-meta">{r.spec}</span></div>
              <div className={`typescale__en ${r.cls}`}>{r.en}</div>
              <div className={`typescale__ar ${r.cls}`} dir="rtl" lang="ar">{r.ar}</div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ---------- Glass ---------- */}
      <section className="fnd__glass on-dark">
        <img src="/images/hero-coast.jpg" alt="" className="fnd__glass-bg" />
        <div className="fnd__glass-scrim" />
        <div className="container">
          <Header n="C" title="Glass surfaces & depth" note="Four purpose-driven tiers. Blur, fill and border strength decrease as content density increases." dark />
          <div className="tiers">
            <div className="tier glass glass--primary">
              <span className="t-meta tier__k">01 · Primary</span>
              <h3 className="t-h3">Navigation & immersive previews</h3>
              <ul className="tier__spec t-meta"><li>Blur 28px · saturate 150%</li><li>Fill white 12→3% over ocean 34%</li><li>Gradient hairline, specular top edge</li><li>Shadow: sh-3 (deep, directional)</li></ul>
            </div>
            <div className="tier glass glass--secondary">
              <span className="t-meta tier__k">02 · Secondary</span>
              <h3 className="t-h3">Map controls & context</h3>
              <ul className="tier__spec t-meta"><li>Blur 16px</li><li>Fill ocean 52%</li><li>Radius 16px</li><li>Shadow: float (offset down-right)</li></ul>
            </div>
            <TierInteractive />
            <div className="tier surface-reading">
              <span className="t-meta tier__k">04 · Reading</span>
              <h3 className="t-h3">Descriptions, metadata, charts</h3>
              <ul className="tier__spec t-meta"><li>Fill 86% opaque · blur 10px</li><li>1px inner line, no glow</li><li>Body text ≥ 7:1 contrast</li><li>Light variant: pure white + sh-1</li></ul>
            </div>
          </div>

          <div className="depth">
            <h3 className="t-meta fnd__label">Depth hierarchy · back to front</h3>
            <ol className="depth__stack">
              {['Environmental imagery / basemap', 'Atmosphere — scrims, radial light, grain', 'Reading surfaces', 'Secondary glass — indicators, controls', 'Primary glass — navigation, previews', 'Interactive state — hover sheen, selection'].map((d, i) => (
                <motion.li key={d} style={{ ['--i' as string]: i }} initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ ...MOTION.surface, delay: i * 0.08 }}>
                  <span className="t-num">z{i}</span>{d}
                </motion.li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* ---------- Spacing, radii, shadow ---------- */}
      <section className="fnd__sec on-light container">
        <Header n="D" title="Space, borders & elevation" note="4pt spacing scale. Restrained radii — imagery stays crisp (3px), glass floats (16–22px), pills only for controls." />
        <div className="fnd__tri">
          <div>
            <h3 className="t-meta fnd__label">Spacing</h3>
            <ul className="spacing">
              {[4, 8, 12, 16, 24, 32, 48, 64, 96, 128, 176].map((s, i) => (
                <li key={s}><span className="t-meta t-num">s-{i + 1}</span><span className="spacing__bar" style={{ width: Math.min(s * 1.4, 240) }} /><span className="t-meta t-num">{s}</span></li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="t-meta fnd__label">Radii</h3>
            <div className="radii">
              {[['frame', 3, 'Imagery'], ['xs', 6, 'Focus'], ['sm', 10, 'Inputs'], ['md', 16, 'Secondary'], ['lg', 22, 'Primary'], ['pill', 999, 'Controls']].map(([n, r, u]) => (
                <div key={n as string} className="radius"><span style={{ borderRadius: Math.min(r as number, 40) }} /><small><b>{n}</b> · {u}</small></div>
              ))}
            </div>
          </div>
          <div>
            <h3 className="t-meta fnd__label">Elevation</h3>
            <div className="shadows">
              {['sh-1', 'sh-2', 'sh-3', 'sh-float'].map((s) => (
                <div key={s} className="shadow" style={{ boxShadow: `var(--${s})` }}><span className="t-meta">{s}</span></div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ---------- Motion ---------- */}
      <section className="fnd__sec on-light container">
        <Header n="E" title="Motion system" note="Four named behaviours shared by every component. Reduced-motion collapses durations and replaces camera flights with jumps." />
        <div className="motions">
          {MOTIONS.map((m) => <MotionDemo key={m.id} {...m} />)}
        </div>
      </section>

      {/* ---------- Components ---------- */}
      <section className="fnd__sec on-light container">
        <Header n="F" title="Controls" note="Bespoke controls — no default component-library styling." />
        <div className="ctrls">
          <div className="ctrls__group">
            <h3 className="t-meta fnd__label">Buttons</h3>
            <div className="ctrls__row">
              <button className="btn btn--ink">Primary action <IconArrow width={16} height={16} /></button>
              <button className="btn btn--ghost">Secondary</button>
              <a href="#x" className="link">Text link <IconArrow width={16} height={16} /></a>
            </div>
          </div>
          <div className="ctrls__group">
            <h3 className="t-meta fnd__label">Filters</h3>
            <ChipDemo />
          </div>
          <div className="ctrls__group">
            <h3 className="t-meta fnd__label">Field</h3>
            <label className="field"><IconSearch width={18} height={18} /><input placeholder={t.filterSearch} /></label>
          </div>
          <div className="ctrls__group">
            <h3 className="t-meta fnd__label">Data labelling</h3>
            <div className="ctrls__row"><span className="illustrative">{t.illustrative}</span><span className="t-meta">Required on every prototype figure</span></div>
          </div>
        </div>
        <p className="fnd__foot t-small">{lang === 'en' ? 'Switch to “Sections” in the review dock to see the system applied to all eight landing-page sections.' : 'انتقل إلى «الأقسام» لمشاهدة النظام مطبقاً.'}</p>
      </section>
    </div>
  );
}

function Header({ n, title, note, dark }: { n: string; title: string; note: string; dark?: boolean }) {
  return (
    <Reveal className={`fnd__head ${dark ? 'on-dark' : ''}`}>
      <span className="marker"><span className="marker__index">{n}</span><span className="marker__rule" />Foundations</span>
      <h2 className="t-h2">{title}</h2>
      <p>{note}</p>
    </Reveal>
  );
}

function TierInteractive() {
  const [sel, setSel] = useState(false);
  return (
    <button className="tier glass glass--secondary glass--interactive" aria-pressed={sel} onClick={() => setSel((s) => !s)}>
      <span className="glass__sheen" />
      <span className="t-meta tier__k">03 · Interactive {sel ? '· selected' : '· hover me / click'}</span>
      <span className="t-h3">Hover, selected & expandable</span>
      <ul className="tier__spec t-meta"><li>Pointer-tracked reflection</li><li>Lift −2px on hover</li><li>Selected: mint hairline + 4px halo</li><li>Settle spring on change</li></ul>
    </button>
  );
}

function ChipDemo() {
  const [on, setOn] = useState('Air');
  return (
    <div className="ctrls__row">
      {['Air', 'Marine', 'Water', 'Biodiversity'].map((c) => (
        <button key={c} className="chip" aria-pressed={on === c} onClick={() => setOn(c)}>{c}</button>
      ))}
    </div>
  );
}

function MotionDemo({ id, name, use, spec, curve }: (typeof MOTIONS)[number]) {
  const [k, setK] = useState(0);
  const [x1, y1, x2, y2] = curve;
  const path = `M0,60 C${x1 * 100},${60 - y1 * 60} ${x2 * 100},${60 - y2 * 60} 100,0`;
  return (
    <div className="mdemo surface-reading--light">
      <div className="mdemo__top">
        <div>
          <h3 className="t-h4">{name}</h3>
          <p className="t-small">{use}</p>
        </div>
        <svg viewBox="-4 -4 108 68" width="96" height="60" aria-hidden="true"><path d="M0,60 L100,0" stroke="var(--line-light-strong)" strokeDasharray="2 3" fill="none" /><path d={path} stroke="var(--c-teal-600)" strokeWidth="2" fill="none" /></svg>
      </div>
      <div className="mdemo__stage" key={k}>
        {id === 'surface' && (
          <motion.div className="mdemo__stack" initial="h" animate="s" variants={{ h: {}, s: { transition: { staggerChildren: 0.06 } } }}>
            {[0, 1, 2].map((i) => <motion.span key={i} variants={{ h: { opacity: 0, y: 24 }, s: { opacity: 1, y: 0, transition: MOTION.surface } }} />)}
          </motion.div>
        )}
        {id === 'settle' && <SettleDemo />}
        {id === 'drift' && (
          <AnimatePresence mode="sync">
            <motion.img key={k % 2} src={k % 2 ? '/images/desert.jpg' : '/images/marine.jpg'} alt="" initial={{ opacity: 0, scale: 1.06 }} animate={{ opacity: 1, scale: 1 }} transition={MOTION.drift} />
          </AnimatePresence>
        )}
        {id === 'glide' && (
          <div className="mdemo__glide">
            <motion.span initial={{ x: 0, y: 30, scale: 0.6 }} animate={{ x: 150, y: 0, scale: 1 }} transition={{ duration: 1.6, ease: EASE_DRIFT }} />
          </div>
        )}
      </div>
      <div className="mdemo__foot">
        <span className="t-meta">{spec}</span>
        <button className="btn btn--ghost btn--sm" onClick={() => setK((v) => v + 1)}>Replay</button>
      </div>
    </div>
  );
}

function SettleDemo() {
  const [i, setI] = useState(0);
  return (
    <div className="mdemo__seg" role="tablist">
      {['Applications', 'Catalogues'].map((l, n) => (
        <button key={l} role="tab" aria-selected={i === n} onClick={() => setI(n)}>
          {i === n && <motion.span layoutId="settle-demo" transition={MOTION.settle} />}
          <span>{l}</span>
        </button>
      ))}
    </div>
  );
}
