import { describe, expect, it, beforeEach } from 'vitest';
import { createRoot } from 'react-dom/client';
import { act } from 'react';
import { MemoryRouter } from 'react-router-dom';
import App from './App';
import { LangProvider } from './shared/i18n/LangContext';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

function mount() {
  const el = document.createElement('div'); document.body.appendChild(el);
  act(() => createRoot(el).render(<LangProvider><MemoryRouter><App /></MemoryRouter></LangProvider>));
  return el;
}

describe('shell renders both directions (T-00-6 Done)', () => {
  beforeEach(() => { localStorage.clear(); document.body.innerHTML = ''; });
  it('default is Arabic / RTL', () => {
    mount();
    expect(document.documentElement.dir).toBe('rtl'); expect(document.documentElement.lang).toBe('ar');
  });
  it('switch to English / LTR persists the preference only', () => {
    const el = mount();
    act(() => { (el.querySelector('.right button') as HTMLButtonElement).click(); });
    expect(document.documentElement.dir).toBe('ltr'); expect(document.documentElement.lang).toBe('en');
    expect(el.textContent).toContain('Assets');
    expect(Object.keys(localStorage)).toEqual(['geoassets.lang']);
  });
});
