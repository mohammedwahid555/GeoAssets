import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import App from '../../App';
import { AuthProvider } from '../auth/AuthContext';
import { LangProvider } from '../../shared/i18n/LangContext';
import { setCsrfToken } from '../../shared/api/client';

const users = () => [
  { id: 1, username: 'sara', displayName: 'Sara', role: 'admin', active: true, version: 1 },
  { id: 2, username: 'omar', displayName: 'Omar', role: 'viewer', active: true, version: 3 },
];
type R = { status: number; body?: unknown };
function setup(route: (url: string, init: RequestInit) => R | undefined) {
  const calls: { url: string; method: string; body: unknown }[] = [];
  vi.stubGlobal('fetch', vi.fn(async (url: string, init: RequestInit = {}) => {
    calls.push({ url, method: init.method ?? 'GET', body: init.body ? JSON.parse(String(init.body)) : undefined });
    const r = (url === '/api/me' ? { status: 200, body: { id: 1, username: 'sara', displayName: 'Sara', role: 'admin', csrfToken: 'c' } } : route(url, init)) ?? { status: 404, body: { code: 'not_found' } };
    return new Response(r.body === undefined ? null : JSON.stringify(r.body), { status: r.status });
  }));
  localStorage.setItem('geoassets.lang', 'en');
  render(<LangProvider><AuthProvider><MemoryRouter initialEntries={['/users']}><App /></MemoryRouter></AuthProvider></LangProvider>);
  return calls;
}
beforeEach(() => { localStorage.clear(); setCsrfToken(null); });
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

describe('Users screen (S-11/S-12, T-01-5)', () => {
  it('lists users; own row cannot be deactivated or re-roled', async () => {
    setup(u => (u === '/api/users' ? { status: 200, body: users() } : undefined));
    const own = (await screen.findByText('sara')).closest('tr')!;
    expect(within(own).getByText('(you)')).toBeTruthy();
    expect((within(own).getByRole('button', { name: 'Deactivate' }) as HTMLButtonElement).disabled).toBe(true);
    expect((within(own).getByRole('combobox') as HTMLSelectElement).disabled).toBe(true);
    const other = screen.getByText('omar').closest('tr')!;
    expect((within(other).getByRole('button', { name: 'Deactivate' }) as HTMLButtonElement).disabled).toBe(false);
  });

  it('role change sends the row version and updates the row', async () => {
    const calls = setup((u, i) => u === '/api/users' ? { status: 200, body: users() } : u === '/api/users/2' && i.method === 'PATCH' ? { status: 200, body: { ...users()[1], role: 'admin', version: 4 } } : undefined);
    const row = (await screen.findByText('omar')).closest('tr')!;
    await userEvent.selectOptions(within(row).getByRole('combobox'), 'admin');
    expect(await screen.findByText('Saved.')).toBeTruthy();
    expect(calls.find(c => c.method === 'PATCH')!.body).toEqual({ role: 'admin', version: 3 });
  });

  it('shows the last-admin refusal and keeps the list as it was', async () => {
    setup((u, i) => u === '/api/users' ? { status: 200, body: users() } : i.method === 'PATCH' ? { status: 409, body: { code: 'last_admin' } } : undefined);
    const row = (await screen.findByText('omar')).closest('tr')!;
    await userEvent.click(within(row).getByRole('button', { name: 'Deactivate' }));
    expect((await screen.findByRole('alert')).textContent).toBe('The last active Admin cannot be removed.');
    expect(within(screen.getByText('omar').closest('tr')!).getByText(/Active/)).toBeTruthy();
  });

  it('a version conflict explains and reloads the list', async () => {
    let loads = 0;
    setup((u, i) => { if (u === '/api/users' && !i.method) { loads++; return { status: 200, body: users() }; } if (i.method === 'PATCH') return { status: 409, body: { code: 'version_conflict', latest: users()[1] } }; return undefined; });
    const row = (await screen.findByText('omar')).closest('tr')!;
    await userEvent.click(within(row).getByRole('button', { name: 'Deactivate' }));
    expect((await screen.findByRole('alert')).textContent).toContain('changed by another Admin');
    await vi.waitFor(() => expect(loads).toBe(2));
  });

  it('create dialog maps field errors (duplicate username, weak password) without a duplicate-case hint to the server text', async () => {
    setup((u, i) => u === '/api/users' && i.method === 'POST'
      ? { status: 409, body: { code: 'username_taken', fields: { username: 'username_taken' } } }
      : u === '/api/users' ? { status: 200, body: users() } : undefined);
    await userEvent.click(await screen.findByRole('button', { name: /New user/ }));
    const dlg = await screen.findByRole('dialog', { hidden: true });
    await userEvent.type(within(dlg).getByLabelText('Username'), 'SARA'); await userEvent.type(within(dlg).getByLabelText('Display name'), 'Sara 2');
    await userEvent.type(within(dlg).getByLabelText('Password'), 'a-long-enough-password');
    await userEvent.click(within(dlg).getByRole('button', { name: 'Save' }));
    expect((await within(dlg).findByRole('alert')).textContent).toBe('That username is already taken.');
  });

  it('reset password dialog shows the password rule error from the server', async () => {
    setup((u, i) => u === '/api/users' ? { status: 200, body: users() } : i.method === 'POST' ? { status: 400, body: { code: 'weak_password', fields: { password: 'weak_password' } } } : undefined);
    const row = (await screen.findByText('omar')).closest('tr')!;
    await userEvent.click(within(row).getByRole('button', { name: 'Reset password' }));
    const dlg = await screen.findByRole('dialog', { hidden: true });
    await userEvent.type(within(dlg).getByLabelText('New password'), 'short'); await userEvent.click(within(dlg).getByRole('button', { name: 'Save' }));
    expect((await within(dlg).findByRole('alert')).textContent).toContain('15 characters minimum');
  });
});
