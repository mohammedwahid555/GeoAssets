import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Key, Lang } from './catalog';
import { applyDocumentLang, loadLang, saveLang, translate } from './index';

type Ctx = { lang: Lang; setLang: (l: Lang) => void; t: (k: Key) => string };
const LangCtx = createContext<Ctx | null>(null);

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => loadLang());
  useEffect(() => { applyDocumentLang(lang); }, [lang]);
  const setLang = useCallback((l: Lang) => { saveLang(l); setLangState(l); }, []);
  const value = useMemo<Ctx>(() => ({ lang, setLang, t: k => translate(lang, k) }), [lang, setLang]);
  return <LangCtx.Provider value={value}>{children}</LangCtx.Provider>;
}
export function useLang(): Ctx { const c = useContext(LangCtx); if (!c) throw new Error('LangProvider missing'); return c; }
