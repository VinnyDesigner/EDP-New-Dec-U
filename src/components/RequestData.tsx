import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useApp } from '../i18n';
import { EASE_SETTLE, MOTION, useExplore } from '../motion';
import { IconArrow, IconArrowUpRight } from './Icons';
import '../styles/requestData.css';

interface JourneyStep {
  num: string;
  id: 'discover' | 'request' | 'review' | 'receive';
  titleEn: string;
  titleAr: string;
  descEn: string;
  descAr: string;
}

const JOURNEY_STEPS: JourneyStep[] = [
  {
    num: '01',
    id: 'discover',
    titleEn: 'Discover',
    titleAr: 'اكتشف',
    descEn: 'Explore environmental catalogues and identify relevant datasets.',
    descAr: 'استكشف الفهارس البيئية وحدد مجموعات البيانات المناسبة.',
  },
  {
    num: '02',
    id: 'request',
    titleEn: 'Request',
    titleAr: 'اطلب',
    descEn: 'Select the required datasets and submit the purpose of your request.',
    descAr: 'اختر مجموعات البيانات المطلوبة وقدّم الغرض من طلبك.',
  },
  {
    num: '03',
    id: 'review',
    titleEn: 'Review',
    titleAr: 'مراجعة',
    descEn: 'The responsible data owner reviews the request and applicable access conditions.',
    descAr: 'يراجع مالك البيانات المختص الطلب وشروط الوصول المعمول بها.',
  },
  {
    num: '04',
    id: 'receive',
    titleEn: 'Receive',
    titleAr: 'استلم',
    descEn: 'Access approved environmental datasets through the authorized delivery mechanism.',
    descAr: 'احصل على مجموعات البيانات البيئية المعتمدة عبر آلية التسليم المصرح بها.',
  },
];

function StepIcon({ id }: { id: JourneyStep['id'] }) {
  const props = {
    width: 19,
    height: 19,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.75,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true as const,
  };

  switch (id) {
    case 'discover':
      return (
        <svg {...props}>
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
      );
    case 'request':
      return (
        <svg {...props}>
          <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
          <path d="M14 3v5h5" />
          <path d="M9 13h6M9 17h4" />
        </svg>
      );
    case 'review':
      return (
        <svg {...props}>
          <path d="M12 3 4 7v5c0 5 3.4 8.5 8 9.8 4.6-1.3 8-4.8 8-9.8V7z" />
          <path d="m9 12 2 2 4-4" />
        </svg>
      );
    case 'receive':
      return (
        <svg {...props}>
          <path d="M12 4v11" />
          <path d="m7.5 11.5 4.5 4.5 4.5-4.5" />
          <path d="M5 19h14" />
        </svg>
      );
  }
}

export function RequestData() {
  const { lang } = useApp();
  const isAr = lang === 'ar';
  const reduced = Boolean(useReducedMotion());
  const { requestIds } = useExplore();

  const [selectedIndex, setSelectedIndex] = useState<number>(0);
  const [trackingOpen, setTrackingOpen] = useState(false);

  const handleRequestDataClick = () => {
    const exploreEl = document.getElementById('explore');
    if (exploreEl) {
      exploreEl.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    }
  };

  return (
    <section
      id="request-data"
      className="req on-dark"
      aria-labelledby="req-title"
    >
      <div className="container req__inner">
        <div className="req__split">
          {/* ---------- Left Column (40%) — Editorial Copy & Actions ---------- */}
          <motion.div
            className="req__left"
            initial={{ opacity: 0, y: reduced ? 0 : 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={MOTION.surface}
          >
            <span className="req__eyebrow">
              {isAr ? 'الوصول إلى البيانات' : 'Data Access'}
            </span>

            <h2 id="req-title" className="req__title">
              <span className="req__title-base">
                {isAr ? 'البيانات البيئية. ' : 'Environmental Data. '}
              </span>
              <span className="req__title-accent">
                {isAr ? 'في متناول يدك.' : 'Within Reach.'}
              </span>
            </h2>

            <p className="req__lead">
              {isAr
                ? 'اكتشف واطلب واحصل على مجموعات البيانات البيئية عبر مسار إرشادي منظم.'
                : 'Discover, request and access environmental datasets through a guided process.'}
            </p>

            {requestIds.length > 0 && (
              <span className="req__selected-pill">
                <span className="req__selected-dot" aria-hidden="true" />
                {isAr
                  ? `تم تحديد ${requestIds.length} فهارس في الجلسة الحالية`
                  : `${requestIds.length} catalogue${requestIds.length > 1 ? 's' : ''} selected in this session`}
              </span>
            )}

            <div className="req__actions">
              <button
                type="button"
                className="btn btn--primary req__cta-primary"
                onClick={handleRequestDataClick}
              >
                <span>{isAr ? 'طلب البيانات' : 'Request Data'}</span>
                <IconArrow width={16} height={16} />
              </button>

              <button
                type="button"
                className={`req__cta-secondary${trackingOpen ? ' is-open' : ''}`}
                aria-expanded={trackingOpen}
                aria-controls="req-tracking-bar"
                onClick={() => setTrackingOpen((open) => !open)}
              >
                <span>{isAr ? 'تتبع الطلب' : 'Track Request'}</span>
              </button>
            </div>

            {/* Compact Integrated Track Request Strip (Authenticated Access Only) */}
            <AnimatePresence initial={false}>
              {trackingOpen && (
                <motion.div
                  id="req-tracking-bar"
                  className="req__tracking"
                  role="region"
                  aria-label={isAr ? 'تتبع حالة الطلب' : 'Request status tracking'}
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: reduced ? 0 : 0.32, ease: EASE_SETTLE }}
                >
                  <div className="req__tracking-inner">
                    <span className="req__tracking-badge">
                      <svg
                        width={13}
                        height={13}
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={2}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <rect x="4" y="11" width="16" height="10" rx="2" />
                        <path d="M8 11V7a4 4 0 0 1 8 0v4" />
                      </svg>
                      <span>{isAr ? 'وصول مصادق عليه' : 'Authenticated Access'}</span>
                    </span>
                    <p className="req__tracking-text">
                      {isAr
                        ? 'تتوفر حالة طلبات البيانات البيئية للمستخدمين المصادق عليهم عبر الهوية الرقمية (UAE PASS) ومنصة الخدمات المعتمدة.'
                        : 'Live data request status is available only to authenticated users via UAE PASS and authorized EAD services.'}
                    </p>
                    <div className="req__tracking-actions">
                      <a
                        href={isAr ? 'https://www.ead.gov.ae/ar' : 'https://www.ead.gov.ae/en'}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="req__uaepass-btn"
                      >
                        <span>{isAr ? 'تسجيل الدخول بالهوية الرقمية' : 'Sign in with UAE PASS'}</span>
                        <IconArrowUpRight width={14} height={14} />
                      </a>
                      <button
                        type="button"
                        className="req__tracking-close"
                        onClick={() => setTrackingOpen(false)}
                      >
                        {isAr ? 'إغلاق' : 'Close'}
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>

          {/* ---------- Right Column (60%) — 4 Aligned Interactive Glass Steps ---------- */}
          <div className="req__right">
            <ol className="req__steps" aria-label={isAr ? 'خطوات طلب البيانات' : 'Data request steps'}>
              {JOURNEY_STEPS.map((step, index) => {
                const isSelected = selectedIndex === index;
                const isLit = index <= selectedIndex;
                return (
                  <motion.li
                    key={step.id}
                    className={`req__step-item req__step-item--${index + 1}`}
                    initial={{ opacity: 0, x: reduced ? 0 : isAr ? -16 : 16 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{
                      ...MOTION.surface,
                      delay: reduced ? 0 : 0.06 + index * 0.08,
                    }}
                  >
                    <button
                      type="button"
                      className={`req__step-card${isSelected ? ' is-selected' : ''}${isLit ? ' is-lit' : ''}`}
                      aria-expanded={isSelected}
                      aria-controls={`req-step-panel-${step.id}`}
                      onMouseEnter={() => setSelectedIndex(index)}
                      onFocus={() => setSelectedIndex(index)}
                      onClick={() => setSelectedIndex(index)}
                    >
                      <span className="req__step-sheen" aria-hidden="true" />

                      <div className="req__step-head">
                        <span className="req__step-ico">
                          <StepIcon id={step.id} />
                        </span>
                        <span className="req__step-title">
                          {isAr ? step.titleAr : step.titleEn}
                        </span>
                        <span className="req__step-chev" aria-hidden="true">
                          <svg
                            width={15}
                            height={15}
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth={2}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d="m6 9 6 6 6-6" />
                          </svg>
                        </span>
                      </div>

                      <AnimatePresence initial={false}>
                        {isSelected && (
                          <motion.div
                            id={`req-step-panel-${step.id}`}
                            className="req__step-body"
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: reduced ? 0 : 0.3, ease: EASE_SETTLE }}
                          >
                            <p className="req__step-desc">
                              {isAr ? step.descAr : step.descEn}
                            </p>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </button>
                  </motion.li>
                );
              })}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
