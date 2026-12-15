import { Navigate, useLocation } from 'react-router-dom';
import type { ReactNode } from 'react';
import { useAuth } from './AuthContext';
import { useLang } from '../../shared/i18n/LangContext';

export function RequireAuth({ children }: { children: ReactNode }) {
  const { state } = useAuth(); const { t } = useLang(); const loc = useLocation();
  if (state.status === 'loading') return <p className="hint" role="status">{t('common.loading')}</p>;
  if (state.status === 'anonymous') return <Navigate to="/login" replace state={{ from: loc.pathname + loc.search, ended: state.notice === 'ended' }} />;
  return <>{children}</>;
}

/** Cosmetic only: the API refuses non-Admins regardless (403). */
export function RequireAdmin({ children }: { children: ReactNode }) {
  const { state } = useAuth(); const { t } = useLang();
  if (state.status === 'authenticated' && state.user.role !== 'admin') return <p role="alert">{t('page.forbidden')}</p>;
  return <>{children}</>;
}
