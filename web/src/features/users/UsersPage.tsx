import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { api, type ApiErrorBody } from '../../shared/api/client';
import { useAuth } from '../auth/AuthContext';
import { useLang } from '../../shared/i18n/LangContext';
import { errorText, fieldText } from '../../shared/i18n';
import { Button, Dialog, Field, Toast } from '../../shared/ui';

export type UserRow = { id: number; username: string; displayName: string; role: 'admin' | 'viewer'; active: boolean; version: number };

/** S-11 users list (Admin only). Every change carries the row version; a stale version refreshes the list (optimistic concurrency, OI-ENG-05). */
export default function UsersPage() {
  const { t, lang } = useLang(); const { state } = useAuth();
  const me = state.status === 'authenticated' ? state.user.id : -1;
  const [rows, setRows] = useState<UserRow[] | null>(null);
  const [toast, setToast] = useState<{ text: string; kind: 'info' | 'error' } | null>(null);
  const [dialog, setDialog] = useState<{ type: 'new' } | { type: 'reset'; user: UserRow } | null>(null);

  const load = useCallback(async () => { const r = await api<UserRow[]>('/users'); if (r.data) setRows(r.data); else setToast({ text: errorText(lang, r.error.code, r.error.requestId), kind: 'error' }); }, [lang]);
  useEffect(() => { void load(); }, [load]);

  const fail = useCallback((e: ApiErrorBody) => {
    if (e.code === 'version_conflict') { setToast({ text: t('users.conflict'), kind: 'error' }); void load(); }
    else setToast({ text: errorText(lang, e.code, e.requestId), kind: 'error' });
  }, [lang, load, t]);

  async function patch(u: UserRow, body: { role?: string; active?: boolean }) {
    const r = await api<UserRow>(`/users/${u.id}`, { method: 'PATCH', json: { ...body, version: u.version } });
    if (r.error) return fail(r.error);
    setRows(rs => rs?.map(x => x.id === u.id ? r.data : x) ?? rs); setToast({ text: t('users.updated'), kind: 'info' });
  }

  return (
    <section>
      <h1>{t('users.title')}</h1>
      <p><Button variant="primary" onClick={() => setDialog({ type: 'new' })}>+ {t('users.new')}</Button></p>
      {rows === null ? <p className="hint" role="status">{t('common.loading')}</p> : (
        <table className="resp">
          <thead><tr><th>{t('users.username')}</th><th>{t('users.displayName')}</th><th>{t('users.role')}</th><th>{t('users.status')}</th><th /></tr></thead>
          <tbody>{rows.map(u => {
            const self = u.id === me;
            return (
              <tr key={u.id}>
                <td data-label={t('users.username')} dir="ltr">{u.username} {self && <span className="hint">{t('users.you')}</span>}</td>
                <td data-label={t('users.displayName')}>{u.displayName}</td>
                <td data-label={t('users.role')}>
                  <select aria-label={`${t('users.role')} ${u.username}`} value={u.role} disabled={self} onChange={e => void patch(u, { role: e.target.value })}>
                    <option value="admin">{t('role.admin')}</option><option value="viewer">{t('role.viewer')}</option>
                  </select>
                </td>
                <td data-label={t('users.status')}>{u.active ? `✓ ${t('users.active')}` : `✕ ${t('users.inactive')}`}</td>
                <td>
                  <Button small disabled={self && u.active} onClick={() => void patch(u, { active: !u.active })}>{u.active ? t('users.deactivate') : t('users.activate')}</Button>{' '}
                  <Button small onClick={() => setDialog({ type: 'reset', user: u })}>{t('users.resetPassword')}</Button>
                </td>
              </tr>
            );
          })}</tbody>
        </table>
      )}
      {dialog?.type === 'new' && <NewUserDialog onClose={() => setDialog(null)} onDone={() => { setDialog(null); setToast({ text: t('users.created'), kind: 'info' }); void load(); }} />}
      {dialog?.type === 'reset' && <ResetDialog user={dialog.user} onClose={() => setDialog(null)} onDone={() => { setDialog(null); setToast({ text: t('users.passwordDone'), kind: 'info' }); }} onFail={fail} />}
      {toast && <Toast message={toast.text} kind={toast.kind} />}
    </section>
  );
}

function NewUserDialog({ onClose, onDone }: { onClose: () => void; onDone: () => void }) {
  const { t, lang } = useLang();
  const [v, setV] = useState({ username: '', displayName: '', password: '', role: 'viewer' });
  const [fields, setFields] = useState<Record<string, string>>({}); const [general, setGeneral] = useState<string | null>(null);

  async function submit(e: FormEvent) {
    e.preventDefault(); setFields({}); setGeneral(null);
    const r = await api<UserRow>('/users', { method: 'POST', json: v });
    if (!r.error) return onDone();
    if (r.error.fields) setFields(r.error.fields); else setGeneral(errorText(lang, r.error.code, r.error.requestId));
  }
  const err = (k: string) => (fields[k] ? fieldText(lang, fields[k]) : undefined);
  const set = (k: keyof typeof v) => (e: { target: { value: string } }) => setV(s => ({ ...s, [k]: e.target.value }));

  return (
    <Dialog title={t('users.new')} onClose={onClose} closeLabel={t('common.cancel')}>
      <form onSubmit={submit} noValidate>
        <Field id="nu-username" label={t('users.username')} error={err('username')}>{p => <input {...p} dir="ltr" autoComplete="off" value={v.username} onChange={set('username')} />}</Field>
        <Field id="nu-display" label={t('users.displayName')} error={err('displayName')}>{p => <input {...p} value={v.displayName} onChange={set('displayName')} />}</Field>
        <Field id="nu-role" label={t('users.role')} error={err('role')}>{p => <select {...p} value={v.role} onChange={set('role')}><option value="viewer">{t('role.viewer')}</option><option value="admin">{t('role.admin')}</option></select>}</Field>
        <Field id="nu-pass" label={t('users.password')} hint={t('users.passwordHint')} error={err('password')}>{p => <input {...p} type="password" dir="ltr" autoComplete="new-password" value={v.password} onChange={set('password')} />}</Field>
        {general && <p role="alert" className="err">{general}</p>}
        <div className="toolbar"><Button variant="primary" type="submit">{t('common.save')}</Button></div>
      </form>
    </Dialog>
  );
}

function ResetDialog({ user, onClose, onDone, onFail }: { user: UserRow; onClose: () => void; onDone: () => void; onFail: (e: ApiErrorBody) => void }) {
  const { t, lang } = useLang(); const [pw, setPw] = useState(''); const [err, setErr] = useState<string | undefined>();
  async function submit(e: FormEvent) {
    e.preventDefault(); setErr(undefined);
    const r = await api<void>(`/users/${user.id}/password`, { method: 'POST', json: { password: pw } });
    if (!r.error) return onDone();
    if (r.error.fields?.password) setErr(fieldText(lang, r.error.fields.password)); else onFail(r.error);
  }
  return (
    <Dialog title={`${t('users.resetPassword')} — ${user.username}`} onClose={onClose} closeLabel={t('common.cancel')}>
      <form onSubmit={submit} noValidate>
        <Field id="rp-pass" label={t('users.newPassword')} hint={t('users.passwordHint')} error={err}>{p => <input {...p} type="password" dir="ltr" autoComplete="new-password" value={pw} onChange={e => setPw(e.target.value)} />}</Field>
        <div className="toolbar"><Button variant="primary" type="submit">{t('common.save')}</Button></div>
      </form>
    </Dialog>
  );
}
