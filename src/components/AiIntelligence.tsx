import { useCallback, useRef, useState } from 'react';
import { AnimatePresence, motion, useInView } from 'motion/react';
import { useApp } from '../i18n';
import { EASE_SETTLE, MOTION, useExplore } from '../motion';
import {
  AI_MODELS,
  MODEL_QUESTIONS,
  detectModelFromQuestion,
  resolveGuidedResponse,
  type AiModelId,
  type SuggestedQuestion,
} from '../data/aiIntelligence';
import { IconArrowUpRight } from './Icons';
import '../styles/aiIntelligence.css';

/* ==========================================================================
   Section 05 · AI Environmental Intelligence
   - Left (65%): AI Analysis Studio with draggable satellite comparison
     slider (mouse, touch & keyboard), animated AI detection boundary tracing,
     dynamic model details & 5 interactive model selector cards
   - Right (35%): Ask the Platform with responsive animated AI glass orb,
     suggested questions, conversational input & honest guided directory routing
   ========================================================================== */

const svgProps = (size = 20) => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.7,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true as const,
});

function ModelIcon({ id, size = 22 }: { id: AiModelId; size?: number }) {
  switch (id) {
    case 'oil-spill':
      return (
        <svg {...svgProps(size)}>
          <path d="M12 3.2c-3.5 4.6-6.2 7.8-6.2 11.2a6.2 6.2 0 1 0 12.4 0c0-3.4-2.7-6.6-6.2-11.2Z" />
          <path d="M9.6 15.2a2.5 2.5 0 0 0 2.4 2.1" />
        </svg>
      );
    case 'algal-bloom':
      return (
        <svg {...svgProps(size)}>
          <path d="M3 8.5c2.2-1.8 4.4-1.8 6.6 0s4.4 1.8 6.6 0 4.4-1.8 4.8-1.4" />
          <path d="M3 13c2.2-1.8 4.4-1.8 6.6 0s4.4 1.8 6.6 0 4.4-1.8 4.8-1.4" />
          <path d="M3 17.5c2.2-1.8 4.4-1.8 6.6 0s4.4 1.8 6.6 0 4.4-1.8 4.8-1.4" />
        </svg>
      );
    case 'change':
      return (
        <svg {...svgProps(size)}>
          <path d="m12 3 8.5 4.6L12 12.2 3.5 7.6 12 3Z" />
          <path d="m3.5 12 8.5 4.6 8.5-4.6" />
          <path d="m3.5 16.4 8.5 4.6 8.5-4.6" />
        </svg>
      );
    case 'vegetation':
      return (
        <svg {...svgProps(size)}>
          <path d="M5 19c2-7.5 7.5-13 15-14-1 7.5-6.5 13-14 14Z" />
          <path d="M5 19 14 10" />
        </svg>
      );
    case 'dredging':
      return (
        <svg {...svgProps(size)}>
          <path d="M4 17h11a2 2 0 0 1 2 2H4v-2Z" />
          <path d="M7 17v-4h5l2 4" />
          <path d="m12 13 4.5-6 3.5 4.5" />
          <path d="m18.5 13.5 2.5 1.5-1.5 2.5" />
        </svg>
      );
  }
}

function QuestionIcon({ id }: { id: SuggestedQuestion['icon'] }) {
  switch (id) {
    case 'air':
      return (
        <svg {...svgProps(16)}>
          <path d="M5 19c2-7.5 7.5-13 15-14-1 7.5-6.5 13-14 14Z" />
          <path d="M5 19 13 11" />
        </svg>
      );
    case 'marine':
      return (
        <svg {...svgProps(16)}>
          <path d="M3 10c2-1.8 4-1.8 6 0s4 1.8 6 0 4-1.8 6 0" />
          <path d="M3 15c2-1.8 4-1.8 6 0s4 1.8 6 0 4-1.8 6 0" />
        </svg>
      );
    case 'land':
      return (
        <svg {...svgProps(16)}>
          <path d="m3 18 6-9 4.2 6.2 2.8-3.8L21 18H3Z" />
        </svg>
      );
    case 'biodiversity':
      return (
        <svg {...svgProps(16)}>
          <path d="M12 20v-7" />
          <path d="M12 13c0-3.8 2.6-6.2 6.5-6.5-.2 3.8-2.7 6.5-6.5 6.5Z" />
          <path d="M12 14.5c0-3.2-2.2-5.4-5.8-5.6.2 3.4 2.4 5.6 5.8 5.6Z" />
        </svg>
      );
  }
}

function IconSparkles({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M10 3.5 11.7 8.3 16.5 10 11.7 11.7 10 16.5 8.3 11.7 3.5 10 8.3 8.3 10 3.5Z" />
      <path d="M17.5 13.5 18.4 16 21 17 18.4 17.9 17.5 20.5 16.6 17.9 14 17 16.6 16 17.5 13.5Z" opacity="0.85" />
    </svg>
  );
}

type OrbState = 'idle' | 'listening' | 'processing' | 'ready';

export function AiIntelligence() {
  const { lang, reduced } = useApp();
  const isAr = lang === 'ar';
  const { focusMap, selectResource } = useExplore();

  const sectionRef = useRef<HTMLElement>(null);
  const viewerRef = useRef<HTMLDivElement>(null);
  const isVisible = useInView(sectionRef, { amount: 0.06 });

  // Default to Algal Bloom Detection matching approved reference
  const [selectedId, setSelectedId] = useState<AiModelId>('algal-bloom');
  const [split, setSplit] = useState<number>(48);
  const [dragging, setDragging] = useState(false);

  // Ask the Platform conversational state (bidirectionally synced with AI Analysis Studio)
  const [questionInput, setQuestionInput] = useState('');
  const [orbState, setOrbState] = useState<OrbState>('idle');
  const [activePrompt, setActivePrompt] = useState<string | null>(null);
  const [response, setResponse] = useState<SuggestedQuestion | null>(null);
  const [syncedModelLabel, setSyncedModelLabel] = useState<string | null>(null);

  const selectedModel = AI_MODELS.find((m) => m.id === selectedId) ?? AI_MODELS[1];
  const contextualQuestions = MODEL_QUESTIONS[selectedModel.id];

  /* Direction 2: Manual AI model selection -> dynamically update Ask the Platform context */
  const handleSelectModel = useCallback(
    (modelId: AiModelId) => {
      if (modelId === selectedId) return;
      setSelectedId(modelId);
      setResponse(null);
      setActivePrompt(null);
      setSyncedModelLabel(null);
      setOrbState('listening');
      window.setTimeout(() => {
        setOrbState((prev) => (prev === 'listening' ? 'idle' : prev));
      }, 650);
    },
    [selectedId],
  );

  /* ---------- Draggable Satellite Comparison Slider (Mouse, Touch & Keyboard) ---------- */
  const updateSplitFromClientX = useCallback(
    (clientX: number) => {
      const rect = viewerRef.current?.getBoundingClientRect();
      if (!rect || rect.width <= 0) return;
      const rawPct = ((clientX - rect.left) / rect.width) * 100;
      const pct = isAr ? 100 - rawPct : rawPct;
      setSplit(Math.min(92, Math.max(8, Math.round(pct))));
    },
    [isAr],
  );

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    updateSplitFromClientX(e.clientX);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    updateSplitFromClientX(e.clientX);
  };

  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragging) {
      e.currentTarget.releasePointerCapture(e.pointerId);
      setDragging(false);
    }
  };

  const onSliderKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 10 : 4;
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setSplit((s) => Math.max(8, s - (isAr ? -step : step)));
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      setSplit((s) => Math.min(92, s + (isAr ? -step : step)));
    } else if (e.key === 'Home') {
      e.preventDefault();
      setSplit(8);
    } else if (e.key === 'End') {
      e.preventDefault();
      setSplit(92);
    }
  };

  /* Direction 1: Ask the Platform -> automatically select relevant AI model when matched */
  const submitQuestion = useCallback(
    (promptText: string, preset?: SuggestedQuestion) => {
      const clean = promptText.trim();
      if (!clean) return;
      setActivePrompt(clean);
      setQuestionInput('');
      setResponse(null);
      setSyncedModelLabel(null);
      setOrbState('processing');

      const matchedModelId = preset?.modelId ?? detectModelFromQuestion(clean);
      if (matchedModelId) {
        setSelectedId(matchedModelId);
      }

      const delay = reduced ? 120 : 480;
      window.setTimeout(() => {
        const resolved = preset
          ? { response: preset, matchedModel: preset.modelId ?? null }
          : resolveGuidedResponse(clean);
        setResponse(resolved.response);
        if (resolved.matchedModel) {
          const m = AI_MODELS.find((item) => item.id === resolved.matchedModel);
          if (m) setSyncedModelLabel(isAr ? m.titleAr : m.titleEn);
        }
        setOrbState('ready');
      }, delay);
    },
    [reduced, isAr],
  );

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitQuestion(questionInput);
  };

  const handleOpenCatalogue = (catalogueId: string) => {
    selectResource(catalogueId);
    const target = document.getElementById('explore');
    target?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
  };

  const handlePreviewOnMap = (focus: SuggestedQuestion['mapFocus']) => {
    focusMap(focus);
    document.getElementById('spatial')?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
  };

  return (
    <section
      id="ai-intelligence"
      ref={sectionRef}
      className={`aii on-dark${!isVisible ? ' is-paused' : ''}`}
      aria-labelledby="aii-title"
    >
      <div className="container aii__inner">
        {/* ---------- Editorial Header (Aligned with Section 03 & Section 04) ---------- */}
        <motion.header
          className="aii__head"
          initial={{ opacity: 0, y: reduced ? 0 : 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={MOTION.surface}
        >
          <span className="aii__eyebrow">
            {isAr ? 'الذكاء البيئي بالذكاء الاصطناعي' : 'AI Environmental Intelligence'}
          </span>

          <h2 id="aii-title" className="aii__title">
            <span className="aii__title-base">
              {isAr ? 'ما وراء الرصد. ' : 'Beyond Observation. '}
            </span>
            <span className="aii__title-accent">
              {isAr ? 'نحو الذكاء البيئي.' : 'Into Intelligence.'}
            </span>
          </h2>

          <p className="aii__lead">
            {isAr
              ? 'استكشف التحليلات البيئية المدعومة بالذكاء الاصطناعي والكشف الذكي والرؤى المترابطة.'
              : 'Explore AI-powered environmental analysis, intelligent detection and connected insights.'}
          </p>
        </motion.header>

        {/* ---------- Two-Column Equal-Height Glass Workspace (65% / 35%) ---------- */}
        <div className="aii__grid">
          {/* ===== LEFT PANEL (65%) — AI Analysis Studio ===== */}
          <motion.div
            className="aii__panel aii__studio"
            initial={{ opacity: 0, y: reduced ? 0 : 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.14 }}
            transition={{ duration: 0.72, ease: EASE_SETTLE }}
          >
            {/* Studio Top Bar */}
            <div className="aii__studio-head">
              <h3 className="aii__studio-title">
                {isAr ? 'استوديو التحليل بالذكاء الاصطناعي' : 'AI Analysis Studio'}
              </h3>
            </div>

            {/* ROW 1: 5 Horizontally Aligned Interactive AI Model Selector Cards */}
            <div
              className="aii__models"
              role="tablist"
              aria-label={isAr ? 'فئات نماذج الذكاء الاصطناعي' : 'AI model categories'}
            >
              {AI_MODELS.map((model) => {
                const isActive = model.id === selectedModel.id;
                return (
                  <button
                    key={model.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    className={`aii__model-card glass--interactive${isActive ? ' is-active' : ''}`}
                    onClick={() => handleSelectModel(model.id)}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="aii-model-ring"
                        className="aii__model-ring"
                        transition={MOTION.settle}
                        aria-hidden="true"
                      />
                    )}
                    <span className="aii__model-ico">
                      <ModelIcon id={model.id} size={20} />
                    </span>
                    <span className="aii__model-label">
                      {isAr ? model.shortAr : model.shortEn}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* ROW 2: Interactive Satellite Imagery Comparison Viewer */}
            <div
              ref={viewerRef}
              className={`aii__viewer${dragging ? ' is-dragging' : ''}`}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerCancel={onPointerUp}
            >
              {/* Base Layer (Right Side): AI Detection Output */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={`ai-${selectedModel.id}`}
                  className="aii__layer aii__layer--ai"
                  initial={{ opacity: 0.2, scale: reduced ? 1 : 1.02 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0.2, scale: reduced ? 1 : 0.99 }}
                  transition={{ duration: reduced ? 0 : 0.48, ease: EASE_SETTLE }}
                >
                  <img
                    src={selectedModel.image}
                    alt=""
                    className="aii__sat-img aii__sat-img--ai"
                    draggable={false}
                  />

                  {/* Animated AI Detection Boundary Tracing Overlay */}
                  <svg
                    className="aii__detect-svg"
                    viewBox="0 0 100 100"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                  >
                    <defs>
                      <filter id={`aiiGlow-${selectedModel.id}`} x="-20%" y="-20%" width="140%" height="140%">
                        <feGaussianBlur stdDeviation="1.4" result="blur" />
                        <feMerge>
                          <feMergeNode in="blur" />
                          <feMergeNode in="SourceGraphic" />
                        </feMerge>
                      </filter>
                    </defs>
                    {selectedModel.polygons.map((poly, idx) => (
                      <g key={idx}>
                        <path
                          className="aii__poly-fill"
                          d={poly.d}
                          fill={poly.fill}
                          filter={`url(#aiiGlow-${selectedModel.id})`}
                        />
                        <motion.path
                          className="aii__poly-stroke"
                          d={poly.d}
                          fill="none"
                          stroke={poly.stroke}
                          strokeWidth="0.6"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeDasharray="220"
                          initial={{ strokeDashoffset: reduced ? 0 : 220, opacity: 0.45 }}
                          animate={{ strokeDashoffset: 0, opacity: 1 }}
                          transition={{
                            duration: reduced ? 0 : 1.15,
                            delay: reduced ? 0 : idx * 0.14,
                            ease: EASE_SETTLE,
                          }}
                        />
                      </g>
                    ))}
                  </svg>

                  {/* Subtle Satellite Scan Line Across AI Output Side */}
                  <div className="aii__scanline" aria-hidden="true" />
                </motion.div>
              </AnimatePresence>

              {/* Clipped Layer (Left Side): Original Imagery */}
              <div
                className="aii__layer aii__layer--orig"
                style={{
                  clipPath: isAr
                    ? `inset(0 0 0 ${100 - split}%)`
                    : `inset(0 ${100 - split}% 0 0)`,
                }}
              >
                <AnimatePresence mode="wait">
                  <motion.img
                    key={`orig-${selectedModel.id}`}
                    src={selectedModel.image}
                    alt={isAr ? selectedModel.titleAr : selectedModel.titleEn}
                    className="aii__sat-img aii__sat-img--orig"
                    draggable={false}
                    initial={{ opacity: 0.25, scale: reduced ? 1 : 1.02 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0.25, scale: reduced ? 1 : 0.99 }}
                    transition={{ duration: reduced ? 0 : 0.48, ease: EASE_SETTLE }}
                  />
                </AnimatePresence>
              </div>

              {/* Corner Labels */}
              <span className="aii__badge aii__badge--orig">
                {isAr ? 'الصورة الأصلية' : 'Original Imagery'}
              </span>
              <span className="aii__badge aii__badge--ai">
                {isAr ? 'مخرجات كشف الذكاء الاصطناعي' : 'AI Detection Output'}
              </span>

              {/* Draggable Divider & Accessible Slider Handle */}
              <div
                className="aii__divider"
                style={{ insetInlineStart: `${split}%` }}
                role="slider"
                tabIndex={0}
                aria-label={
                  isAr
                    ? 'شريط المقارنة بين الصورة الأصلية ومخرجات الذكاء الاصطناعي'
                    : 'Compare Original Imagery and AI Detection Output'
                }
                aria-valuemin={8}
                aria-valuemax={92}
                aria-valuenow={split}
                onKeyDown={onSliderKeyDown}
              >
                <span className="aii__handle" aria-hidden="true">
                  <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
                    <path d="m8 9-3 3 3 3M16 9l3 3-3 3M5 12h14" />
                  </svg>
                </span>
              </div>
            </div>

            {/* ROW 3: Selected Model Name, Concise Description & Explore Model CTA */}
            <AnimatePresence mode="wait">
              <motion.div
                key={selectedModel.id}
                className="aii__detail"
                initial={{ opacity: 0, y: reduced ? 0 : 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: reduced ? 0 : -6 }}
                transition={{ duration: 0.32, ease: EASE_SETTLE }}
              >
                <div className="aii__detail-left">
                  <span className="aii__detail-ico">
                    <ModelIcon id={selectedModel.id} size={22} />
                  </span>
                  <div className="aii__detail-copy">
                    <h4 className="aii__detail-title">
                      {isAr ? selectedModel.titleAr : selectedModel.titleEn}
                    </h4>
                    <p className="aii__detail-desc">
                      {isAr ? selectedModel.descAr : selectedModel.descEn}
                    </p>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </motion.div>

          {/* ===== RIGHT PANEL (35%) — Ask the Platform ===== */}
          <motion.aside
            className="aii__panel aii__ask"
            aria-label={isAr ? 'اسأل المنصة' : 'Ask the Platform'}
            initial={{ opacity: 0, y: reduced ? 0 : 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.14 }}
            transition={{ duration: 0.72, delay: reduced ? 0 : 0.1, ease: EASE_SETTLE }}
          >
            {/* Subtle Ambient Luminous Wave Accent Along Lower Background */}
            <svg className="aii__ask-wave" viewBox="0 0 400 120" preserveAspectRatio="none" aria-hidden="true">
              <defs>
                <linearGradient id="aiiWaveGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#34D8E8" stopOpacity="0.06" />
                  <stop offset="48%" stopColor="#4FF2A8" stopOpacity="0.48" />
                  <stop offset="100%" stopColor="#6BF0C4" stopOpacity="0.16" />
                </linearGradient>
              </defs>
              <path
                d="M 0 92 C 95 62, 195 112, 295 72 C 345 52, 378 44, 400 34"
                fill="none"
                stroke="url(#aiiWaveGrad)"
                strokeWidth="2.2"
              />
              <path
                d="M 0 104 C 110 78, 210 118, 315 80 C 358 64, 382 56, 400 48"
                fill="none"
                stroke="url(#aiiWaveGrad)"
                strokeWidth="1.2"
                strokeOpacity="0.55"
              />
            </svg>

            <div className="aii__ask-inner">
              {/* Animated AI Glass Orb */}
              <div className={`aii__orb aii__orb--${orbState}`} aria-hidden="true">
                <span className="aii__orb-halo" />
                <span className="aii__orb-ring" />
                <span className="aii__orb-core">
                  <IconSparkles size={26} />
                </span>
              </div>

              <h3 className="aii__ask-title">
                {isAr ? 'اسأل المنصة' : 'Ask the Platform'}
              </h3>
              <p className="aii__ask-lead">
                {isAr
                  ? 'اكتشف المعلومات البيئية عبر أسئلة باللغة الطبيعية.'
                  : 'Discover environmental information through natural-language questions.'}
              </p>

              {/* Contextual Studio Sync Indicator */}
              <div className="aii__context-pill" aria-live="polite">
                <span className="aii__context-dot" aria-hidden="true" />
                <span>
                  {isAr
                    ? `السياق النشط: ${selectedModel.titleAr}`
                    : `Context: ${selectedModel.titleEn}`}
                </span>
              </div>

              {/* Suggested Questions OR Contextual Guided Response */}
              <div className="aii__ask-body">
                <AnimatePresence mode="wait">
                  {orbState === 'processing' ? (
                    <motion.div
                      key="loading"
                      className="aii__reply aii__reply--loading"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.25 }}
                      role="status"
                      aria-live="polite"
                    >
                      <span className="aii__reply-q">“{activePrompt}”</span>
                      <div className="aii__dots" aria-hidden="true">
                        <span />
                        <span />
                        <span />
                      </div>
                      <span className="aii__reply-note">
                        {isAr ? 'جارٍ البحث في موارد المنصة…' : 'Searching EDP environmental resources…'}
                      </span>
                    </motion.div>
                  ) : response ? (
                    <motion.div
                      key={response.id + (activePrompt ?? '')}
                      className="aii__reply"
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={MOTION.settle}
                      aria-live="polite"
                    >
                      <div className="aii__reply-top">
                        <span className="aii__reply-status">
                          {syncedModelLabel
                            ? isAr
                              ? `متزامن مع الاستوديو · ${syncedModelLabel}`
                              : `Synced with Studio · ${syncedModelLabel}`
                            : isAr
                              ? 'دليل المنصة الموجه · الذكاء المباشر قيد التفعيل'
                              : 'Guided Directory · Live AI Standby'}
                        </span>
                        <button
                          type="button"
                          className="aii__reply-reset"
                          onClick={() => {
                            setResponse(null);
                            setActivePrompt(null);
                            setSyncedModelLabel(null);
                            setOrbState('idle');
                          }}
                        >
                          {isAr ? 'رجوع' : 'Reset'}
                        </button>
                      </div>

                      {activePrompt && <p className="aii__reply-q">“{activePrompt}”</p>}

                      <p className="aii__reply-text">
                        {isAr ? response.summaryAr : response.summaryEn}
                      </p>

                      <span className="aii__reply-src">
                        {isAr ? response.sourceAr : response.sourceEn}
                      </span>

                      <div className="aii__reply-actions">
                        <button
                          type="button"
                          className="aii__reply-btn aii__reply-btn--primary"
                          onClick={() => handleOpenCatalogue(response.catalogueId)}
                        >
                          <span>{isAr ? response.catalogueLabelAr : response.catalogueLabelEn}</span>
                          <IconArrowUpRight width={13} height={13} />
                        </button>
                        <button
                          type="button"
                          className="aii__reply-btn"
                          onClick={() => handlePreviewOnMap(response.mapFocus)}
                        >
                          <span>{isAr ? 'معاينة على الخريطة' : 'Preview on Map'}</span>
                        </button>
                      </div>
                    </motion.div>
                  ) : (
                    <motion.ul
                      key={`suggestions-${selectedModel.id}`}
                      className="aii__prompts"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.25 }}
                    >
                      {contextualQuestions.map((item) => (
                        <li key={item.id}>
                          <button
                            type="button"
                            className="aii__prompt-btn"
                            onClick={() =>
                              submitQuestion(isAr ? item.questionAr : item.questionEn, item)
                            }
                          >
                            <span className="aii__prompt-ico">
                              <QuestionIcon id={item.icon} />
                            </span>
                            <span>{isAr ? item.questionAr : item.questionEn}</span>
                          </button>
                        </li>
                      ))}
                    </motion.ul>
                  )}
                </AnimatePresence>
              </div>

              {/* Glass Conversational Input with Send Button */}
              <form className="aii__form" onSubmit={handleFormSubmit}>
                <span className="aii__form-ico">
                  <IconSparkles size={16} />
                </span>
                <input
                  type="text"
                  className="aii__input"
                  value={questionInput}
                  onFocus={() => setOrbState((s) => (s === 'idle' ? 'listening' : s))}
                  onBlur={() => setOrbState((s) => (s === 'listening' ? 'idle' : s))}
                  onChange={(e) => {
                    setQuestionInput(e.target.value);
                    if (orbState === 'idle') setOrbState('listening');
                  }}
                  placeholder={isAr ? 'اطرح سؤالاً بيئياً…' : 'Ask an environmental question…'}
                  aria-label={isAr ? 'اطرح سؤالاً بيئياً' : 'Ask an environmental question'}
                />
                <button
                  type="submit"
                  className="aii__send"
                  aria-label={isAr ? 'إرسال السؤال' : 'Send question'}
                  disabled={!questionInput.trim()}
                >
                  <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M21 3 10 14" />
                    <path d="m21 3-7 18-4-7-7-4 18-7Z" />
                  </svg>
                </button>
              </form>
            </div>
          </motion.aside>
        </div>
      </div>
    </section>
  );
}
