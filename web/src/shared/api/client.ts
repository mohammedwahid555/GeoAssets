export type ApiErrorBody = { code: string; fields?: Record<string, string>; latest?: unknown; requestId?: string };
export type ApiResult<T> = { data: T; error?: undefined } | { data?: undefined; error: ApiErrorBody };

export type FetchLike = typeof fetch;
const BASE = '/api';

/** Typed client returning {data}|{error} (spec §2.2). Cookies carry the session (HttpOnly); no token is kept in JS. */
export async function api<T>(path: string, init: RequestInit & { json?: unknown } = {}, f: FetchLike = fetch): Promise<ApiResult<T>> {
  const headers = new Headers(init.headers);
  let body = init.body;
  if (init.json !== undefined) { headers.set('Content-Type', 'application/json'); body = JSON.stringify(init.json); }
  let res: Response;
  try { res = await f(BASE + path, { ...init, headers, body, credentials: 'same-origin' }); }
  catch { return { error: { code: 'network' } }; }
  const requestId = res.headers.get('X-Request-Id') ?? undefined;
  if (res.status === 204) return { data: undefined as T };
  let payload: unknown = null;
  try { payload = await res.json(); } catch { /* non-JSON body */ }
  if (res.ok) return { data: payload as T };
  const e = (payload ?? {}) as Partial<ApiErrorBody>;
  const code = e.code ?? (res.status === 401 ? 'unauthenticated' : res.status === 403 ? 'forbidden' : res.status === 404 ? 'not_found' : 'internal');
  return { error: { code, fields: e.fields, latest: e.latest, requestId: e.requestId ?? requestId } };
}
