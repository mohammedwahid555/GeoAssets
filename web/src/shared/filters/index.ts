export const STATUSES = ['good', 'maintenance', 'out'] as const;
export type Status = (typeof STATUSES)[number];

export type Filters = { q: string; category?: number; status?: Status; from?: string; to?: string; page: number };
export type FilterIssue = 'invalid_range' | 'invalid_date';
export type Parsed = { filters: Filters; issues: FilterIssue[] };

const DATE = /^\d{4}-\d{2}-\d{2}$/;
export const isIsoDate = (s: string): boolean => { if (!DATE.test(s)) return false; const d = new Date(s + 'T00:00:00Z'); return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s; };

/** Single parser for the URL query string — the only source of list/map filter state (spec §5.6). */
export function parseFilters(search: string | URLSearchParams): Parsed {
  const p = typeof search === 'string' ? new URLSearchParams(search) : search;
  const issues: FilterIssue[] = [];
  const f: Filters = { q: (p.get('q') ?? '').trim(), page: 1 };
  const cat = Number(p.get('category')); if (p.get('category') && Number.isInteger(cat) && cat > 0) f.category = cat;
  const st = p.get('status') as Status | null; if (st && (STATUSES as readonly string[]).includes(st)) f.status = st;
  for (const k of ['from', 'to'] as const) { const v = p.get(k); if (!v) continue; if (isIsoDate(v)) f[k] = v; else if (!issues.includes('invalid_date')) issues.push('invalid_date'); }
  const pg = Number(p.get('page')); if (Number.isInteger(pg) && pg >= 1) f.page = pg;
  if (f.from && f.to && f.from > f.to) issues.push('invalid_range');   // BR-21: from ≤ to, inclusive ends, either optional
  return { filters: f, issues };
}

/** Serializes only active filters; the map ignores `page` (spec §5.6). */
export function serializeFilters(f: Filters, opts: { includePage?: boolean } = {}): string {
  const p = new URLSearchParams();
  if (f.q) p.set('q', f.q);
  if (f.category) p.set('category', String(f.category));
  if (f.status) p.set('status', f.status);
  if (f.from) p.set('from', f.from);
  if (f.to) p.set('to', f.to);
  if (opts.includePage && f.page > 1) p.set('page', String(f.page));
  return p.toString();
}
