import { catalog, type Key, type Lang } from './catalog';

const STORAGE_KEY = 'geoassets.lang';   // language preference only; no tokens are ever stored (T-00-6 Security)
export const DEFAULT_LANG: Lang = 'ar';

export function loadLang(storage: Pick<Storage, 'getItem'> = localStorage): Lang {
  const v = storage.getItem(STORAGE_KEY);
  return v === 'en' || v === 'ar' ? v : DEFAULT_LANG;
}
export function saveLang(lang: Lang, storage: Pick<Storage, 'setItem'> = localStorage) { storage.setItem(STORAGE_KEY, lang); }

/** `dir`/`lang` on <html> (spec §2.2). */
export function applyDocumentLang(lang: Lang, doc: Document = document) {
  doc.documentElement.lang = lang;
  doc.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
}

export function translate(lang: Lang, key: Key): string { return catalog[key][lang]; }

/** API error code → catalog text. Unknown code → generic message plus the request id (T-00-6 Exceptions). */
export function errorText(lang: Lang, code: string | undefined, requestId?: string): string {
  const k = `error.${code ?? ''}` as Key;
  if (code && k in catalog) return catalog[k][lang];
  const base = catalog['error.generic'][lang];
  return requestId ? `${base} (${requestId})` : base;
}

/** Per-field validation code from the API (fields: { name: code }) → catalog text; unknown codes fall back to the generic message. */
export function fieldText(lang: Lang, code: string | undefined): string {
  const k = `field.${code ?? ''}` as Key;
  return code && k in catalog ? catalog[k][lang] : catalog['error.generic'][lang];
}
