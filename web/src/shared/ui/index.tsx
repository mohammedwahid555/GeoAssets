import { useEffect, useRef, type ButtonHTMLAttributes, type ReactNode } from 'react';

export function Button({ variant = 'default', small, ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'default' | 'primary' | 'danger'; small?: boolean }) {
  return <button {...p} className={['btn', variant !== 'default' ? variant : '', small ? 'small' : ''].filter(Boolean).join(' ')} />;
}

/** Label bound to input; error text under the field with role=alert (design-system form pattern). */
export function Field({ id, label, error, hint, children }: { id: string; label: string; error?: string; hint?: string; children: (a: { id: string; 'aria-invalid': boolean; 'aria-describedby'?: string }) => ReactNode }) {
  const d = error ? id + '-err' : hint ? id + '-hint' : undefined;
  return (
    <div className={'field' + (error ? ' invalid' : '')}>
      <label htmlFor={id}>{label}</label>
      {children({ id, 'aria-invalid': !!error, 'aria-describedby': d })}
      {hint && !error ? <span id={id + '-hint'} className="hint">{hint}</span> : null}
      {error ? <span id={id + '-err'} className="err" role="alert">{error}</span> : null}
    </div>
  );
}

export function Dialog({ title, onClose, closeLabel, children }: { title: string; onClose: () => void; closeLabel: string; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) { if (typeof d.showModal === 'function') d.showModal(); else d.setAttribute('open', ''); }   // jsdom / very old browsers lack showModal
  }, []);
  return (
    <dialog ref={ref} aria-labelledby="dlg-title" onCancel={e => { e.preventDefault(); onClose(); }} className="card">
      <h2 id="dlg-title">{title}</h2>
      {children}
      <div className="toolbar"><Button onClick={onClose}>{closeLabel}</Button></div>
    </dialog>
  );
}

export function Toast({ message, kind = 'info' }: { message: string; kind?: 'info' | 'error' }) {
  return <div role={kind === 'error' ? 'alert' : 'status'} className={'card toast ' + kind}>{message}</div>;
}
