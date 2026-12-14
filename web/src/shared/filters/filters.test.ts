import { describe, expect, it } from 'vitest';
import { isIsoDate, parseFilters, serializeFilters } from './index';

describe('filters (BR-21, spec 5.6)', () => {
  it('parses defaults', () => expect(parseFilters('')).toEqual({ filters: { q: '', page: 1 }, issues: [] }));
  it('accepts either bound alone', () => {
    expect(parseFilters('from=2026-01-01').issues).toEqual([]);
    expect(parseFilters('to=2026-01-01').issues).toEqual([]);
  });
  it('allows from == to (inclusive ends)', () => expect(parseFilters('from=2026-03-05&to=2026-03-05').issues).toEqual([]));
  it('rejects from > to', () => expect(parseFilters('from=2026-03-06&to=2026-03-05').issues).toContain('invalid_range'));
  it('rejects impossible dates', () => { expect(isIsoDate('2026-02-30')).toBe(false); expect(parseFilters('from=2026-02-30').issues).toEqual(['invalid_date']); });
  it('ignores unknown status and bad category', () => expect(parseFilters('status=x&category=-3').filters).toEqual({ q: '', page: 1 }));
  it('round-trips list state', () => {
    const { filters } = parseFilters('q=%D9%85%D8%AF%D8%B1%D8%B3%D8%A9&category=4&status=good&from=2026-01-01&to=2026-02-01&page=3');
    expect(parseFilters(serializeFilters(filters, { includePage: true })).filters).toEqual(filters);
  });
  it('map link drops page but keeps filters', () => {
    const { filters } = parseFilters('q=a&page=4');
    expect(serializeFilters(filters)).toBe('q=a');
  });
});
