import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { api, setCsrfToken, setUnauthenticatedHandler, type ApiErrorBody } from '../../shared/api/client';

export type Role = 'admin' | 'viewer';
export type Me = { id: number; username: string; displayName: string; role: Role; csrfToken: string };
type State = { status: 'loading' } | { status: 'anonymous'; notice?: 'ended' } | { status: 'authenticated'; user: Me };
type Ctx = { state: State; login: (u: string, p: string) => Promise<ApiErrorBody | null>; logout: () => Promise<void> };
const AuthCtx = createContext<Ctx | null>(null);

/** Session state comes only from the server (GET /me). Role-based hiding in the UI is cosmetic; the server enforces (D-08). */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>({ status: 'loading' });

  const loadMe = useCallback(async () => {
    const r = await api<Me>('/me');
    if (r.data) { setCsrfToken(r.data.csrfToken); setState({ status: 'authenticated', user: r.data }); }
    else { setCsrfToken(null); setState({ status: 'anonymous' }); }
  }, []);

  useEffect(() => {
    void loadMe();
    setUnauthenticatedHandler(() => { setCsrfToken(null); setState({ status: 'anonymous', notice: 'ended' }); });
    return () => setUnauthenticatedHandler(null);
  }, [loadMe]);

  const login = useCallback(async (username: string, password: string) => {
    const r = await api<void>('/auth/login', { method: 'POST', json: { username, password } });
    if (r.error) return r.error;
    await loadMe();
    return null;
  }, [loadMe]);

  const logout = useCallback(async () => {
    await api<void>('/auth/logout', { method: 'POST' });
    setCsrfToken(null); setState({ status: 'anonymous' });
  }, []);

  const value = useMemo(() => ({ state, login, logout }), [state, login, logout]);
  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>;
}

export function useAuth(): Ctx { const c = useContext(AuthCtx); if (!c) throw new Error('AuthProvider missing'); return c; }
