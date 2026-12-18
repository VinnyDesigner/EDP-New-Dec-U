import { useId, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { EASE_SETTLE } from '../motion';

/* Lightweight bespoke SVG charts — no chart library aesthetics.
   Draw-on animation via pathLength; respects MotionConfig reducedMotion. */

interface ChartProps {
  data: number[];
  labels: string[];
  kind: 'area' | 'bars';
  tone?: 'light' | 'dark';
  height?: number;
  unit?: string;
}

export function Chart({ data, labels, kind, tone = 'light', height = 180, unit = '' }: ChartProps) {
  const W = 560;
  const H = height;
  const pad = { t: 16, r: 8, b: 26, l: 8 };
  const gid = useId().replace(/:/g, '');
  const [hover, setHover] = useState<number | null>(null);

  const { min, max } = useMemo(() => {
    const lo = Math.min(...data);
    const hi = Math.max(...data);
    const span = hi - lo || Math.abs(hi) || 1;
    return { min: lo - span * 0.25, max: hi + span * 0.12 };
  }, [data]);

  const x = (i: number) => pad.l + (i / (data.length - 1 || 1)) * (W - pad.l - pad.r);
  const y = (v: number) => pad.t + (1 - (v - min) / (max - min)) * (H - pad.t - pad.b);

  const line = data.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
  const area = `${line} L${x(data.length - 1)},${H - pad.b} L${x(0)},${H - pad.b} Z`;
  const stroke = tone === 'light' ? 'var(--c-teal-600)' : 'var(--c-mint-200)';
  const grid = tone === 'light' ? 'var(--data-grid-light)' : 'var(--data-grid-dark)';
  const labelFill = tone === 'light' ? 'var(--c-ink-3)' : 'var(--c-on-dark-3)';
  const bw = ((W - pad.l - pad.r) / data.length) * 0.56;

  return (
    <div className="chart">
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" height={H} role="img" aria-label={`Trend chart: ${labels[0]} to ${labels[labels.length - 1]}`} onMouseLeave={() => setHover(null)}>
        <defs>
          <linearGradient id={`g${gid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={tone === 'light' ? '#168875' : '#A8E6CF'} stopOpacity="0.28" />
            <stop offset="1" stopColor={tone === 'light' ? '#168875' : '#A8E6CF'} stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0.25, 0.5, 0.75].map((f) => (
          <line key={f} x1={pad.l} x2={W - pad.r} y1={pad.t + f * (H - pad.t - pad.b)} y2={pad.t + f * (H - pad.t - pad.b)} stroke={grid} strokeDasharray="2 4" />
        ))}
        <line x1={pad.l} x2={W - pad.r} y1={H - pad.b} y2={H - pad.b} stroke={grid} />

        {kind === 'area' ? (
          <>
            <motion.path d={area} fill={`url(#g${gid})`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1, delay: 0.5 }} />
            <motion.path d={line} fill="none" stroke={stroke} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1" initial={{ strokeDashoffset: 1 }} animate={{ strokeDashoffset: 0 }} transition={{ duration: 1.4, ease: EASE_SETTLE }} />
            <motion.circle cx={x(data.length - 1)} cy={y(data[data.length - 1])} r={4.5} fill={stroke} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 1.2, type: 'spring', stiffness: 400, damping: 20 }} />
          </>
        ) : (
          data.map((v, i) => {
            const peak = v === Math.max(...data);
            const top = y(v);
            return (
              <motion.rect
                key={i}
                x={x(i) - bw / 2 + (i === 0 ? bw / 2 : i === data.length - 1 ? -bw / 2 : 0)}
                width={bw}
                rx={2}
                fill={peak ? 'var(--data-4)' : stroke}
                fillOpacity={peak ? 1 : hover === i ? 0.95 : 0.7}
                initial={{ y: H - pad.b, height: 0 }}
                animate={{ y: top, height: H - pad.b - top }}
                transition={{ duration: 0.9, ease: EASE_SETTLE, delay: i * 0.04 }}
              />
            );
          })
        )}

        {labels.map((l, i) => (
          (data.length <= 12 || i % 2 === 0) && (
            <text key={i} x={x(i)} y={H - 8} textAnchor={i === 0 ? 'start' : i === labels.length - 1 ? 'end' : 'middle'} fontSize="11" fill={labelFill} style={{ fontFeatureSettings: "'tnum'" }}>{l}</text>
          )
        ))}

        {/* hover hit-areas */}
        {data.map((_, i) => (
          <rect key={`h${i}`} x={x(i) - (W / data.length) / 2} y={0} width={W / data.length} height={H} fill="transparent" onMouseEnter={() => setHover(i)} />
        ))}
        {hover !== null && (
          <g pointerEvents="none">
            <line x1={x(hover)} x2={x(hover)} y1={pad.t} y2={H - pad.b} stroke={stroke} strokeOpacity={0.35} />
            <circle cx={x(hover)} cy={y(data[hover])} r={4} fill={tone === 'light' ? 'var(--c-white)' : 'var(--c-deep-obsidian)'} stroke={stroke} strokeWidth={2} />
          </g>
        )}
      </svg>
      <div className="chart__readout t-meta" aria-live="polite">
        {hover !== null ? <><span>{labels[hover]}</span><strong className="t-num">{data[hover]}{unit && ` ${unit}`}</strong></> : <span>&nbsp;</span>}
      </div>
    </div>
  );
}
