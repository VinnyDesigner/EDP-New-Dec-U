import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import { useApp } from '../i18n';
import { MOTION, EASE_DRIFT, EASE_SETTLE, Reveal, useExplore } from '../motion';
import { APPLICATIONS, CATALOGUES, THEMES, THEME_IMAGE, type Resource, type Theme } from '../data/resources';
import { IconArrow, IconSearch } from './Icons';

type Kind = 'app' | 'catalogue';

export function Resources() {
  const { t, lang } = useApp();
  const { selectedResource } = useExplore();
  const [kind, setKind] = useState<Kind>('app');
  const [theme, setTheme] = useState<Theme | 'all'>('all');
  const [q, setQ] = useState('');
  const [selId, setSelId] = useState(APPLICATIONS[0].id);

  const pool = kind === 'app' ? APPLICATIONS : CATALOGUES;

  // respond to global search selection
  useEffect(() => {
    if (!selectedResource) return;
    const k: Kind = selectedResource.startsWith('cat') ? 'catalogue' : 'app';
    setKind(k);
    setTheme('all');
    setQ('');
    setSelId(selectedResource);
  }, [selectedResource]);

  const themesInPool = useMemo(() => THEMES.filter((th) => pool.some((r) => r.theme === th.id)), [pool]);

  const list = useMemo(() => {
    const term = q.trim().toLowerCase();
    return pool.filter(
      (r) =>
        (theme === 'all' || r.theme === theme) &&
        (!term || r.name.toLowerCase().includes(term) || r.nameAr.includes(term) || r.summary.toLowerCase().includes(term)),
    );
  }, [pool, theme, q]);

  const selected: Resource = list.find((r) => r.id === selId) ?? list[0] ?? pool[0];

  const switchKind = (k: Kind) => {
    setKind(k);
    setTheme('all');
    setQ('');
    setSelId((k === 'app' ? APPLICATIONS : CATALOGUES)[0].id);
  };

  const title = (r: Resource) => (lang === 'ar' ? r.nameAr : r.name);
  const themeLabel = (id: Theme) => {
    const th = THEMES.find((x) => x.id === id)!;
    return lang === 'ar' ? th.ar : th.en;
  };

  return (
    <section id="explore" className="res on-dark section" aria-labelledby="res-title">
      <div className="container">
        <div className="res__head">
          <Reveal>
            <span className="marker"><span className="marker__index">04</span><span className="marker__rule" />{lang === 'en' ? 'Resources' : 'الموارد'}</span>
            <h2 id="res-title" className="t-h2 res__title">{t.resourcesTitle}</h2>
          </Reveal>
          <Reveal delay={0.1} className="res__headside">
            <p className="res__lead">{t.resourcesLead}</p>
            <div className="seg glass glass--secondary" role="tablist" aria-label="Resource type">
              {(['app', 'catalogue'] as Kind[]).map((k) => (
                <button key={k} role="tab" aria-selected={kind === k} className="seg__btn" onClick={() => switchKind(k)}>
                  {kind === k && <motion.span layoutId="res-seg" className="seg__ind" transition={MOTION.settle} />}
                  <span>{k === 'app' ? t.apps : t.cats}</span>
                  <span className="seg__count t-num">{k === 'app' ? APPLICATIONS.length : CATALOGUES.length}</span>
                </button>
              ))}
            </div>
          </Reveal>
        </div>

        <div className="res__filters">
          <label className="res__search">
            <IconSearch width={18} height={18} />
            <span className="sr-only">{t.filterSearch}</span>
            <input type="search" placeholder={t.filterSearch} value={q} onChange={(e) => setQ(e.target.value)} />
          </label>
          <div className="res__chips" role="group" aria-label="Themes">
            <button className="chip" aria-pressed={theme === 'all'} onClick={() => setTheme('all')}>
              {t.filterAll} <span className="chip__count">{pool.length}</span>
            </button>
            {themesInPool.map((th) => (
              <button key={th.id} className="chip" aria-pressed={theme === th.id} onClick={() => setTheme(th.id)}>
                {lang === 'ar' ? th.ar : th.en}
                <span className="chip__count">{pool.filter((r) => r.theme === th.id).length}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="res__body">
          {/* ---------- Searchable listing ---------- */}
          <LayoutGroup id="res-list">
            <ul className="res__list" role="listbox" aria-label={kind === 'app' ? t.apps : t.cats}>
              <AnimatePresence initial={false} mode="popLayout">
                {list.map((r, i) => (
                  <motion.li
                    key={r.id}
                    layout
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0, transition: { ...MOTION.surface, delay: Math.min(i, 10) * 0.025 } }}
                    exit={{ opacity: 0, transition: { duration: 0.15 } }}
                    role="option"
                    aria-selected={selected.id === r.id}
                    tabIndex={0}
                    className="res__item"
                    onClick={() => setSelId(r.id)}
                    onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setSelId(r.id); } }}
                  >
                    {selected.id === r.id && <motion.span layoutId="res-sel" className="res__sel glass glass--interactive" aria-hidden="true" transition={MOTION.settle} />}
                    <span className="res__idx t-num">{String(pool.indexOf(r) + 1).padStart(2, '0')}</span>
                    <span className="res__name">{title(r)}</span>
                    <span className="res__theme t-meta">{themeLabel(r.theme)}</span>
                  </motion.li>
                ))}
              </AnimatePresence>
              {list.length === 0 && <li className="res__empty">{t.noResults}</li>}
            </ul>
          </LayoutGroup>

          {/* ---------- Permanent resource overview (no popups) ---------- */}
          <div className="res__stage" aria-live="polite">
            <div className="res__visual glass glass--primary">
              <AnimatePresence mode="sync">
                <motion.img
                  key={selected.theme + kind}
                  src={THEME_IMAGE[selected.theme]}
                  alt=""
                  className="res__img"
                  initial={{ opacity: 0, scale: 1.06 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.9, ease: EASE_DRIFT }}
                />
              </AnimatePresence>
              <div className="res__shade" aria-hidden="true" />
              <AnimatePresence mode="wait">
                <motion.div
                  key={selected.id}
                  className="res__overlay"
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.45, ease: EASE_SETTLE }}
                >
                  <span className="res__kind t-meta">{kind === 'app' ? t.apps.replace(/s$/, '') : t.cats.replace(/s$/, '')} · {themeLabel(selected.theme)}</span>
                  <h3 className="t-h2">{title(selected)}</h3>
                  <p>{selected.summary}</p>
                </motion.div>
              </AnimatePresence>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={selected.id}
                className="res__detail surface-reading"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.4, ease: EASE_SETTLE, delay: 0.05 }}
              >
                <div className="res__col">
                  <h4 className="t-meta res__colh">{kind === 'app' ? t.capabilities : t.collections}</h4>
                  <ul className="res__ticks">
                    {selected.primary.map((p) => <li key={p}>{p}</li>)}
                  </ul>
                </div>
                <div className="res__col">
                  <h4 className="t-meta res__colh">{kind === 'app' ? t.information : t.coverage}</h4>
                  <dl className="res__facts">
                    {selected.secondary.map((s) => (
                      <div key={s.label}><dt>{s.label}</dt><dd className="t-num">{s.value}</dd></div>
                    ))}
                  </dl>
                </div>
                <div className="res__col res__col--access">
                  <h4 className="t-meta res__colh">{t.access}</h4>
                  <dl className="res__facts">
                    <div><dt>Audience</dt><dd>{selected.access.audience}</dd></div>
                    <div><dt>Format</dt><dd>{selected.access.format}</dd></div>
                    <div><dt>Updated</dt><dd>{selected.access.updated}</dd></div>
                  </dl>
                  <a href="#open" className="btn btn--sm res__cta">
                    {kind === 'app' ? t.open : t.openCat}
                    <IconArrow width={16} height={16} />
                  </a>
                </div>
                <span className="illustrative res__ill">{t.illustrative}</span>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
