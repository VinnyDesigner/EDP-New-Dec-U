import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useApp } from '../i18n';
import { EASE_SETTLE, MOTION } from '../motion';
import { IconClose, IconGlobe, IconMenu } from './Icons';

interface NavItem {
  id: string;
  labelEn: string;
  labelAr: string;
  href: string;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'explore', labelEn: 'Catalogues', labelAr: 'الفهارس', href: '#explore' },
  { id: 'spatial', labelEn: 'Map', labelAr: 'الخريطة', href: '#spatial' },
  { id: 'ai-intelligence', labelEn: 'AI Lab', labelAr: 'مختبر الذكاء', href: '#ai-intelligence' },
  { id: 'ecosystem', labelEn: 'Apps', labelAr: 'التطبيقات', href: '#ecosystem' },
  { id: 'observatory', labelEn: 'Stories', labelAr: 'المرصد', href: '#observatory' },
];

export function Header() {
  const { lang, setLang } = useApp();
  const isAr = lang === 'ar';
  const reduced = Boolean(useReducedMotion());
  const [condensed, setCondensed] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<number | null>(null);

  useEffect(() => {
    const onScroll = () => setCondensed(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  const scrollToSection = (
    e: React.MouseEvent<HTMLAnchorElement>,
    sectionId: string,
    navIndex?: number,
  ) => {
    e.preventDefault();
    if (typeof navIndex === 'number') setActive(navIndex);
    setOpen(false);
    if (sectionId === 'top') {
      window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
      window.history.replaceState(null, '', '#top');
      return;
    }
    const target = document.getElementById(sectionId);
    if (target) {
      target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
      window.history.replaceState(null, '', `#${sectionId}`);
    }
  };

  return (
    <header className={`hdr ${condensed ? 'is-condensed' : ''}`}>
      <motion.div
        className="hdr__bar glass glass--primary"
        initial={{ opacity: 0, y: -14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: EASE_SETTLE }}
      >
        <a
          href="#top"
          className="hdr__brand"
          aria-label={isAr ? 'هيئة البيئة – أبوظبي — منصة البيانات البيئية' : 'EAD — Environmental Data Platform home'}
          onClick={(e) => {
            setActive(null);
            scrollToSection(e, 'top');
          }}
        >
          <img
            src="/brand/ead-logo.png"
            alt="Environment Agency – Abu Dhabi"
            className="hdr__logo"
          />
        </a>

        <nav className="hdr__nav" aria-label={isAr ? 'التنقل الرئيسي' : 'Primary navigation'}>
          {NAV_ITEMS.map((item, i) => (
            <a
              key={item.id}
              href={item.href}
              className="hdr__link"
              aria-current={active === i ? 'page' : undefined}
              onClick={(e) => scrollToSection(e, item.id, i)}
            >
              <span className="hdr__link-label">{isAr ? item.labelAr : item.labelEn}</span>
              {active === i && (
                <motion.span
                  layoutId="nav-underline"
                  className="hdr__underline"
                  transition={MOTION.settle}
                />
              )}
            </a>
          ))}
        </nav>

        <span className="hdr__divider" aria-hidden="true" />

        <div className="hdr__actions">
          <button
            type="button"
            className="hdr__lang-inline"
            lang={isAr ? 'en' : 'ar'}
            aria-label={isAr ? 'Switch to English' : 'التبديل إلى العربية'}
            onClick={() => setLang(isAr ? 'en' : 'ar')}
          >
            {isAr ? 'English' : 'العربية'}
          </button>

          <a
            href="#request-data"
            className="hdr__signin-link"
            onClick={(e) => scrollToSection(e, 'request-data')}
          >
            {isAr ? 'تسجيل الدخول' : 'Sign in'}
          </a>

          <a
            href="#request-data"
            className="btn btn--primary-nav hdr__request-cta"
            onClick={(e) => scrollToSection(e, 'request-data')}
          >
            <span>{isAr ? 'طلب البيانات' : 'Request Data'}</span>
          </a>

          <button
            type="button"
            className="hdr__menu"
            aria-label={isAr ? 'فتح القائمة' : 'Open navigation menu'}
            aria-expanded={open}
            onClick={() => setOpen(true)}
          >
            <IconMenu />
          </button>
        </div>
      </motion.div>

      <AnimatePresence>
        {open && (
          <motion.div
            className="hdr__sheet glass glass--primary"
            role="dialog"
            aria-modal="true"
            aria-label={isAr ? 'قائمة التنقل' : 'Mobile navigation'}
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={MOTION.settle}
          >
            <button
              type="button"
              className="hdr__close"
              aria-label={isAr ? 'إغلاق القائمة' : 'Close menu'}
              onClick={() => setOpen(false)}
              autoFocus
            >
              <IconClose />
            </button>

            <div className="hdr__sheet-brand">
              <img
                src="/brand/ead-logo.png"
                alt="Environment Agency – Abu Dhabi"
                className="hdr__logo hdr__logo--sheet"
              />
              <span className="hdr__brand-div" aria-hidden="true" />
              <div>
                <strong>EDP</strong>
                <span>{isAr ? 'منصة البيانات البيئية' : 'Environmental Data Platform'}</span>
              </div>
            </div>

            <motion.ul
              initial="hidden"
              animate="show"
              variants={{ hidden: {}, show: { transition: { staggerChildren: 0.05 } } }}
            >
              {NAV_ITEMS.map((item, i) => (
                <motion.li
                  key={item.id}
                  variants={{ hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0 } }}
                >
                  <a
                    href={item.href}
                    className={`t-h2 hdr__sheet-link ${active === i ? 'is-active' : ''}`}
                    onClick={(e) => scrollToSection(e, item.id, i)}
                  >
                    <span className="hdr__sheet-idx t-meta t-num">0{i + 1}</span>
                    <span>{isAr ? item.labelAr : item.labelEn}</span>
                  </a>
                </motion.li>
              ))}
            </motion.ul>

            <div className="hdr__sheetfoot">
              <button
                type="button"
                className="hdr__lang"
                onClick={() => setLang(isAr ? 'en' : 'ar')}
              >
                <IconGlobe width={15} height={15} />
                <span>{isAr ? 'English' : 'العربية'}</span>
              </button>
              <a
                href="#request-data"
                className="btn btn--primary-nav"
                onClick={(e) => scrollToSection(e, 'request-data')}
              >
                <span>{isAr ? 'طلب البيانات' : 'Request Data'}</span>
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
