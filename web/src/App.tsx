import { Navigate, NavLink, Outlet, Route, Routes } from 'react-router-dom';
import { useAuth } from './features/auth/AuthContext';
import { RequireAdmin, RequireAuth } from './features/auth/guards';
import LoginPage from './features/auth/LoginPage';
import UsersPage from './features/users/UsersPage';
import { useLang } from './shared/i18n/LangContext';
import type { Key } from './shared/i18n/catalog';

const NAV: { to: string; key: Key; admin?: boolean }[] = [
  { to: '/assets', key: 'nav.assets' }, { to: '/map', key: 'nav.map' }, { to: '/dashboard', key: 'nav.dashboard' },
  { to: '/categories', key: 'nav.categories', admin: true }, { to: '/users', key: 'nav.users', admin: true },
];

function Stub({ title }: { title: Key }) {
  const { t } = useLang();
  return <section><h1>{t(title)}</h1><p className="hint">{t('shell.stub')}</p></section>;
}

/** S-13 global shell: app bar, navigation (Admin items hidden for Viewers — cosmetic), language switch, sign out. */
function Shell() {
  const { t, lang, setLang } = useLang(); const { state, logout } = useAuth();
  const user = state.status === 'authenticated' ? state.user : null;
  return (
    <>
      <header className="appbar">
        <span className="brand">{t('app.name')}</span>
        <nav className="nav" aria-label="main">{NAV.filter(n => !n.admin || user?.role === 'admin').map(n => <NavLink key={n.to} to={n.to}>{t(n.key)}</NavLink>)}</nav>
        <div className="right">
          {user && <span className="hint">{user.displayName} · {t(user.role === 'admin' ? 'role.admin' : 'role.viewer')}</span>}
          <button className="btn small" onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}>{t('lang.switch')}</button>
          <button className="btn small" onClick={() => void logout()}>{t('nav.logout')}</button>
        </div>
      </header>
      <main><Outlet /></main>
    </>
  );
}

function NotFound() { const { t } = useLang(); return <section><p role="alert">{t('page.notFound')}</p></section>; }

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route element={<RequireAuth><Shell /></RequireAuth>}>
        <Route path="/" element={<Navigate to="/assets" replace />} />
        <Route path="/assets" element={<Stub title="nav.assets" />} />
        <Route path="/map" element={<Stub title="nav.map" />} />
        <Route path="/dashboard" element={<Stub title="nav.dashboard" />} />
        <Route path="/categories" element={<RequireAdmin><Stub title="nav.categories" /></RequireAdmin>} />
        <Route path="/users" element={<RequireAdmin><UsersPage /></RequireAdmin>} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
