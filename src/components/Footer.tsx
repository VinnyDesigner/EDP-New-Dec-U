import { useReducedMotion } from 'motion/react';
import { useApp } from '../i18n';
import '../styles/footer.css';

interface FooterLink {
  labelEn: string;
  labelAr: string;
  href: string;
  external?: boolean;
}

interface FooterColumn {
  headingEn: string;
  headingAr: string;
  links: FooterLink[];
}

export function Footer() {
  const { lang } = useApp();
  const isAr = lang === 'ar';
  const reduced = Boolean(useReducedMotion());
  const eadBase = isAr ? 'https://www.ead.gov.ae/ar' : 'https://www.ead.gov.ae/en';

  const columns: FooterColumn[] = [
    {
      headingEn: 'Platform',
      headingAr: 'المنصة',
      links: [
        { labelEn: 'Home', labelAr: 'الرئيسية', href: '#top' },
        { labelEn: 'Applications', labelAr: 'التطبيقات', href: '#ecosystem' },
        { labelEn: 'Data Catalogue', labelAr: 'فهرس البيانات', href: '#explore' },
        { labelEn: 'About EDP', labelAr: 'عن المنصة', href: '#about' },
      ],
    },
    {
      headingEn: 'Data Services',
      headingAr: 'خدمات البيانات',
      links: [
        { labelEn: 'Request Data', labelAr: 'طلب البيانات', href: '#request-data' },
        { labelEn: 'Track Request', labelAr: 'تتبع الطلب', href: '#request-data' },
        { labelEn: 'Spatial Exploration', labelAr: 'الاستكشاف المكاني', href: '#spatial' },
      ],
    },
    {
      headingEn: 'Support',
      headingAr: 'الدعم',
      links: [
        { labelEn: 'Help & Support', labelAr: 'المساعدة والدعم', href: eadBase, external: true },
        { labelEn: 'Contact Us', labelAr: 'اتصل بنا', href: eadBase, external: true },
        { labelEn: 'Frequently Asked Questions', labelAr: 'الأسئلة الشائعة', href: eadBase, external: true },
      ],
    },
    {
      headingEn: 'Legal & Accessibility',
      headingAr: 'القانونية وإمكانية الوصول',
      links: [
        { labelEn: 'Privacy Policy', labelAr: 'سياسة الخصوصية', href: eadBase, external: true },
        { labelEn: 'Terms & Conditions', labelAr: 'الشروط والأحكام', href: eadBase, external: true },
        { labelEn: 'Data Policy', labelAr: 'سياسة البيانات', href: eadBase, external: true },
        { labelEn: 'Accessibility Statement', labelAr: 'بيان إمكانية الوصول', href: eadBase, external: true },
      ],
    },
  ];

  const handleBackToTop = () => {
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
  };

  return (
    <footer className="eftr on-dark" aria-labelledby="ftr-title">
      <div className="container eftr__inner">
        <h2 id="ftr-title" className="sr-only">
          {isAr ? 'تذييل منصة البيانات البيئية' : 'Environmental Data Platform Footer'}
        </h2>

        <div className="eftr__surface">
          {/* Top Grid: Official EAD Branding + 4 Enterprise Navigation Columns */}
          <div className="eftr__grid">
            <div className="eftr__brand">
              <a
                href="#top"
                className="eftr__logo-link"
                aria-label={isAr ? 'هيئة البيئة – أبوظبي — الرئيسية' : 'Environment Agency – Abu Dhabi Home'}
              >
                <img
                  src="/brand/ead-logo.png"
                  alt="Environment Agency – Abu Dhabi"
                  className="eftr__logo"
                />
              </a>
              <p className="eftr__platform">
                {isAr ? 'منصة البيانات البيئية' : 'Environmental Data Platform'}
              </p>
              <p className="eftr__agency">
                {isAr ? 'هيئة البيئة – أبوظبي' : 'Environment Agency – Abu Dhabi'}
              </p>
            </div>

            <div className="eftr__cols">
              {columns.map((col) => (
                <nav
                  key={col.headingEn}
                  className="eftr__col"
                  aria-label={isAr ? col.headingAr : col.headingEn}
                >
                  <h3 className="eftr__col-title">
                    {isAr ? col.headingAr : col.headingEn}
                  </h3>
                  <ul className="eftr__list">
                    {col.links.map((item) => (
                      <li key={item.labelEn}>
                        <a
                          href={item.href}
                          className="eftr__link"
                          {...(item.external
                            ? { target: '_blank', rel: 'noopener noreferrer' }
                            : {})}
                        >
                          <span>{isAr ? item.labelAr : item.labelEn}</span>
                        </a>
                      </li>
                    ))}
                  </ul>
                </nav>
              ))}
            </div>
          </div>

          {/* Bottom Bar: Copyright, Attribution & Smooth Back to Top */}
          <div className="eftr__bottom">
            <div className="eftr__meta">
              <span className="eftr__copy">
                {isAr
                  ? '© هيئة البيئة – أبوظبي. جميع الحقوق محفوظة.'
                  : '© Environment Agency – Abu Dhabi. All rights reserved.'}
              </span>
              <span className="eftr__sep" aria-hidden="true">·</span>
              <span className="eftr__attr">
                {isAr
                  ? 'البيانات والصور المكانية: هيئة البيئة – أبوظبي و Esri ArcGIS.'
                  : 'Geospatial imagery & data attribution: Environment Agency – Abu Dhabi & Esri ArcGIS.'}
              </span>
            </div>

            <button
              type="button"
              className="eftr__top-btn"
              onClick={handleBackToTop}
            >
              <span>{isAr ? 'العودة إلى الأعلى' : 'Back to Top'}</span>
              <svg
                width={15}
                height={15}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M12 19V5" />
                <path d="m5 12 7-7 7 7" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
