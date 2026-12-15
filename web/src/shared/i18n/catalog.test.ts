import { describe, expect, it } from 'vitest';
import { catalog } from './catalog';
import { errorText } from './index';

describe('catalog completeness (T-00-6)', () => {
  it('every key has non-empty AR and EN', () => {
    for (const [k, v] of Object.entries(catalog)) { expect(v.ar.trim(), k + ' ar').not.toBe(''); expect(v.en.trim(), k + ' en').not.toBe(''); }
  });
  it('every API error code of spec §4.1 has an entry', () => {
    const codes = ['invalid_credentials', 'too_many_attempts', 'validation', 'username_taken', 'version_conflict', 'last_admin', 'self_change', 'weak_password', 'name_taken', 'category_in_use', 'invalid_range', 'not_found', 'outside_ksa', 'nearby_assets', 'image_type', 'image_size', 'internal', 'csrf', 'unauthenticated', 'forbidden'];
    for (const c of codes) expect('error.' + c in catalog, c).toBe(true);
  });
  it('unknown code → generic message plus request id', () => {
    expect(errorText('en', 'brand_new', 'abc123')).toBe('Something went wrong. (abc123)');
    expect(errorText('ar', undefined)).toBe(catalog['error.generic'].ar);
  });
});
