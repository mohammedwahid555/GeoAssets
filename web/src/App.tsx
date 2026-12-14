import { NavLink, Route, Routes } from 'react-router-dom';
import { useLang } from './shared/i18n/LangContext';
import type { Key } from './shared/i18n/catalog';

const NAV: [string, Key][] = [['/assets', 'nav.assets'], ['/map', 'nav.map'], ['/dashboard', 'nav.dashboard'], ['/categories', 'nav.categories'], ['/users', 'nav.users']];

function Stub({ title }: { title: Key }) {
  const { t } = useLang();
  return <section><h1>{t(title)}</h1><p className="hint">{t('shell.stub')}</p></section>;
}

/** S-13 global shell: app bar, navigation, language switch (also usable before login). Screens are filled by later tasks. */
export default function App() {
  const { t, lang, setLang } = useLang();
  return (
    <>
      <header className="appbar">
        <span className="brand">{t('app.name')}</span>
        <nav className="nav" aria-label="main">{NAV.map(([to, k]) => <NavLink key={to} to={to}>{t(k)}</NavLink>)}</nav>
        <div className="right"><button className="btn small" onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}>{t('lang.switch')}</button></div>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<Stub title="shell.welcome" />} />
          {NAV.map(([to, k]) => <Route key={to} path={to} element={<Stub title={k} />} />)}
        </Routes>
      </main>
    </>
  );
}
