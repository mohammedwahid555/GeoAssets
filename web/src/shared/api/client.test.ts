import { describe, expect, it } from 'vitest';
import { api } from './client';

const resp = (status: number, body?: unknown, headers: Record<string, string> = {}) =>
  (async () => new Response(body === undefined ? null : JSON.stringify(body), { status, headers })) as unknown as typeof fetch;

describe('api client', () => {
  it('returns {data} on success', async () => expect(await api('/me', {}, resp(200, { id: 1 }))).toEqual({ data: { id: 1 } }));
  it('204 → data undefined, no error', async () => expect((await api('/auth/logout', { method: 'POST' }, resp(204))).error).toBeUndefined());
  it('maps error body code and fields', async () => {
    const r = await api('/users', {}, resp(409, { code: 'username_taken', fields: { username: 'username_taken' } }));
    expect(r.error).toMatchObject({ code: 'username_taken', fields: { username: 'username_taken' } });
  });
  it('falls back to status-derived code and keeps request id', async () => {
    const r = await api('/x', {}, resp(500, undefined, { 'X-Request-Id': 'rid-1' }));
    expect(r.error).toEqual({ code: 'internal', fields: undefined, latest: undefined, requestId: 'rid-1' });
  });
  it('network failure → network code', async () => expect((await api('/x', {}, (async () => { throw new TypeError('x'); }) as unknown as typeof fetch)).error?.code).toBe('network'));
});
