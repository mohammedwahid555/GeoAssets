import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import App from './App';
import { AuthProvider } from './features/auth/AuthContext';
import { LangProvider } from './shared/i18n/LangContext';
import { setCsrfToken } from './shared/api/client';

type Handler = (url: string, init: RequestInit) => { status: number; body?: unknown } | undefined;
function mockFetch(handler: Handler) {
  const calls: { url: string; init: RequestInit }[] = [];
  vi.stubGlobal('fetch', vi.fn(async (url: string, init: RequestInit = {}) => {
    calls.push({ url, init });
    const r = handler(url, init) ?? { status: 404, body: { code: 'not_found' } };
    return new Response(r.body === undefined ? null : JSON.stringify(r.body), { status: r.status });
  }));
  return calls;
}
const ME = (role: 'admin' | 'viewer') => ({ id: 1, username: 'sara', displayName: 'Sara', role, csrfToken: 'csrf-1' });
function mount(path = '/') {
  return render(<LangProvider><AuthProvider><MemoryRouter initialEntries={[path]}><App /></MemoryRouter></AuthProvider></LangProvider>);
}

beforeEach(() => { localStorage.clear(); setCsrfToken(null); });
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

describe('shell and guards (T-00-6, T-01-3)', () => {
  it('shows the login screen, Arabic/RTL by default, when there is no session', async () => {
    mockFetch(u => (u === '/api/me' ? { status: 401, body: { code: 'unauthenticated' } } : undefined));
    mount('/assets');
    expect(await screen.findByRole('button', { name: 'دخول' })).toBeTruthy();
    expect(document.documentElement.dir).toBe('rtl');
  });

  it('language switch works on the login screen too, and persists only the preference', async () => {
    mockFetch(() => ({ status: 401, body: { code: 'unauthenticated' } }));
    mount('/login');
    await userEvent.click(await screen.findByRole('button', { name: 'English' }));
    expect(await screen.findByRole('button', { name: 'Sign in' })).toBeTruthy();
    expect(document.documentElement.dir).toBe('ltr');
    expect(Object.keys(localStorage)).toEqual(['geoassets.lang']);
  });

  it('signs in, shows the shell for an Admin including Users, and sends the CSRF token on writes only', async () => {
    let loggedIn = false;
    const calls = mockFetch((u, i) => {
      if (u === '/api/auth/login') { loggedIn = true; return { status: 204 }; }
      if (u === '/api/me') return loggedIn ? { status: 200, body: ME('admin') } : { status: 401, body: { code: 'unauthenticated' } };
      if (u === '/api/auth/logout') { loggedIn = false; return { status: 204 }; }
      void i; return undefined;
    });
    localStorage.setItem('geoassets.lang', 'en');
    mount('/login');
    await userEvent.type(await screen.findByLabelText('Username'), 'sara');
    await userEvent.type(screen.getByLabelText('Password'), 'a-long-enough-password');
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(await screen.findByRole('link', { name: 'Users' })).toBeTruthy();
    await userEvent.click(screen.getByRole('button', { name: 'Sign out' }));
    await screen.findByRole('button', { name: 'Sign in' });
    const logout = calls.find(c => c.url === '/api/auth/logout')!; expect(new Headers(logout.init.headers).get('X-CSRF-Token')).toBe('csrf-1');
    const me = calls.find(c => c.url === '/api/me')!; expect(new Headers(me.init.headers).get('X-CSRF-Token')).toBeNull();
    expect(Object.keys(localStorage)).toEqual(['geoassets.lang']);   // no token or session data in storage
  });

  it('a failed login shows one generic message and clears the password (AC-AUTH-02/09)', async () => {
    mockFetch(u => (u === '/api/auth/login' ? { status: 401, body: { code: 'invalid_credentials' } } : { status: 401, body: { code: 'unauthenticated' } }));
    localStorage.setItem('geoassets.lang', 'en');
    mount('/login');
    await userEvent.type(await screen.findByLabelText('Username'), 'sara'); await userEvent.type(screen.getByLabelText('Password'), 'wrong-password-123');
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }));
    expect((await screen.findByRole('alert')).textContent).toBe('Incorrect username or password.');
    expect((screen.getByLabelText('Password') as HTMLInputElement).value).toBe('');
  });

  it('a Viewer does not see Admin navigation and gets a forbidden message on the Users route', async () => {
    mockFetch(u => (u === '/api/me' ? { status: 200, body: ME('viewer') } : undefined));
    localStorage.setItem('geoassets.lang', 'en');
    mount('/users');
    expect(await screen.findByText('You do not have permission to view this page.')).toBeTruthy();
    expect(screen.queryByRole('link', { name: 'Users' })).toBeNull(); expect(screen.queryByRole('link', { name: 'Categories' })).toBeNull();
    expect(screen.getByRole('link', { name: 'Assets' })).toBeTruthy();
  });

  it('when the session ends elsewhere (401 on a protected call) the user is sent to login with a notice', async () => {
    let first = true;
    mockFetch(u => {
      if (u === '/api/me') return { status: 200, body: ME('admin') };
      if (u === '/api/users') { if (first) { first = false; return { status: 401, body: { code: 'unauthenticated' } }; } }
      return undefined;
    });
    localStorage.setItem('geoassets.lang', 'en');
    mount('/users');
    expect(await screen.findByText('Your session ended. Please sign in again.')).toBeTruthy();
  });

  it('unknown routes show not found inside the shell', async () => {
    mockFetch(u => (u === '/api/me' ? { status: 200, body: ME('admin') } : undefined));
    localStorage.setItem('geoassets.lang', 'en');
    mount('/nope');
    expect(await screen.findByText('Page not found.')).toBeTruthy();
    await waitFor(() => expect(screen.getByRole('link', { name: 'Assets' })).toBeTruthy());
  });
});
