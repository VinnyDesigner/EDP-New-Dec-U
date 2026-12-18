import { Suspense, lazy, useCallback, useEffect, useMemo, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { DICTS, LangContext, type Lang } from './i18n';
import { ExploreContext, type MapFocus } from './motion';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { ExploreEnvironment } from './components/ExploreEnvironment';
import { EnvironmentalDataLensSection } from './components/EnvironmentalDataLensSection';
import { StateOfEnvironment } from './components/StateOfEnvironment';
import { resolveSection2Option } from './config/section2';
const Spatial = lazy(() => import('./components/Spatial').then((m) => ({ default: m.Spatial })));
import { AiIntelligence } from './components/AiIntelligence';
import { DigitalEcosystem } from './components/DigitalEcosystem';
import { VisionDirection } from './components/VisionDirection';
import { RequestData } from './components/RequestData';
import { Footer } from './components/Footer';
import { Foundations } from './components/Foundations';

type View = 'sections' | 'foundations';

export default function App() {
  const [lang, setLang] = useState<Lang>('en');
  const [view, setView] = useState<View>(() => (location.hash === '#foundations' ? 'foundations' : 'sections'));
  const reduced = useMemo(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches, []);
  const [mapFocus, setMapFocus] = useState<MapFocus | null>(null);
  const [selectedResource, setSelectedResource] = useState<string | null>(null);
  const [requestIds, setRequestIds] = useState<string[]>([]);
  const section2Option = useMemo(() => resolveSection2Option(), []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);

  useEffect(() => {
    document.documentElement.dataset.motion = reduced ? 'reduced' : 'full';
  }, [reduced]);

  useEffect(() => {
    const onHash = () => {
      setView(location.hash === '#foundations' ? 'foundations' : 'sections');
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  /* Delegated pointer tracking for glass reflections and button sheen */
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const el = (e.target as HTMLElement | null)?.closest<HTMLElement>('.glass--interactive, .btn');
      if (!el) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty('--mx', `${e.clientX - r.left}px`);
      el.style.setProperty('--my', `${e.clientY - r.top}px`);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  const focusMap = useCallback((f: Omit<MapFocus, 'nonce'>) => setMapFocus({ ...f, nonce: Date.now() }), []);
  const selectResource = useCallback((id: string) => setSelectedResource(id + '#' + Date.now()), []);
  const toggleRequest = useCallback(
    (id: string) =>
      setRequestIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id])),
    []
  );

  return (
    <LangContext.Provider value={{ lang, t: DICTS[lang], setLang, reduced }}>
      <ExploreContext.Provider
        value={{
          mapFocus,
          focusMap,
          selectedResource: selectedResource?.split('#')[0] ?? null,
          selectedResourceNonce: Number(selectedResource?.split('#')[1] ?? 0),
          selectResource,
          requestIds,
          toggleRequest,
        }}
      >
        <MotionConfig reducedMotion={reduced ? 'always' : 'never'}>
          <a href="#main" className="skip-link">{DICTS[lang].skip}</a>
          <div className={view === 'sections' ? 'atmos-page' : undefined}>
            {view === 'sections' && <div className="atmos-page__drift" aria-hidden="true" />}
            <Header />
            <main id="main" key={view}>
              {view === 'sections' ? (
                <>
                  <Hero />
                  {section2Option === 'data-lens' ? (
                    <EnvironmentalDataLensSection />
                  ) : (
                    <ExploreEnvironment />
                  )}
                  <StateOfEnvironment />
                  <Suspense fallback={<section id="spatial" className="spatial on-dark" aria-busy="true" />}>
                    <Spatial />
                  </Suspense>
                  <AiIntelligence />
                  <DigitalEcosystem />
                  <VisionDirection />
                  <RequestData />
                </>
              ) : (
                <Foundations />
              )}
            </main>
            <Footer />
          </div>
        </MotionConfig>
      </ExploreContext.Provider>
    </LangContext.Provider>
  );
}
