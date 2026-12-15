import { useState, type FormEvent } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from './AuthContext';
import { useLang } from '../../shared/i18n/LangContext';
import { errorText } from '../../shared/i18n';
import { Button, Field } from '../../shared/ui';

/** S-01. One generic message for every credential failure (AC-AUTH-02/09); never says which field was wrong. */
export default function LoginPage() {
  const { t, lang, setLang } = useLang(); const { state, login } = useAuth(); const nav = useNavigate();
  const loc = useLocation() as { state?: { from?: string; ended?: boolean } };
  const [username, setUsername] = useState(''); const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null); const [busy, setBusy] = useState(false);

  if (state.status === 'authenticated') return <Navigate to={loc.state?.from ?? '/assets'} replace />;

  async function submit(e: FormEvent) {
    e.preventDefault(); setBusy(true); setError(null);
    const err = await login(username.trim(), password);
    setBusy(false);
    if (err) { setError(errorText(lang, err.code, err.requestId)); setPassword(''); return; }
    nav(loc.state?.from ?? '/assets', { replace: true });
  }

  return (
    <main style={{ maxWidth: 420 }}>
      <div className="right" style={{ justifyContent: 'flex-end' }}><button type="button" className="btn small" onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}>{t('lang.switch')}</button></div>
      <h1>{t('app.name')}</h1>
      <form className="card" onSubmit={submit} noValidate>
        <h2>{t('login.title')}</h2>
        {loc.state?.ended && <p role="status" className="hint">{t('error.unauthenticated')}</p>}
        <Field id="login-user" label={t('login.username')}>{p => <input {...p} name="username" autoComplete="username" dir="ltr" value={username} onChange={e => setUsername(e.target.value)} />}</Field>
        <Field id="login-pass" label={t('login.password')} error={error ?? undefined}>{p => <input {...p} name="password" type="password" autoComplete="current-password" dir="ltr" value={password} onChange={e => setPassword(e.target.value)} />}</Field>
        <div className="toolbar"><Button variant="primary" type="submit" disabled={busy || !username.trim() || !password}>{busy ? t('login.busy') : t('login.submit')}</Button></div>
      </form>
    </main>
  );
}
