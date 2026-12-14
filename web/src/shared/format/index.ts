import type { Lang } from '../i18n/catalog';

/** Digits are always Western (0-9) in both languages (design decision D-02). */
export function formatNumber(n: number, lang: Lang): string { return new Intl.NumberFormat(lang === 'ar' ? 'ar-SA-u-nu-latn' : 'en-US', { useGrouping: true }).format(n); }
/** Registration dates are Gregorian calendar days in Asia/Riyadh (BR-21). */
export function formatDate(iso: string, lang: Lang): string {
  return new Intl.DateTimeFormat(lang === 'ar' ? 'ar-SA-u-ca-gregory-nu-latn' : 'en-GB', { timeZone: 'Asia/Riyadh', dateStyle: 'medium' }).format(new Date(iso));
}
