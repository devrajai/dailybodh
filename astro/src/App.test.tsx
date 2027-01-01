// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App';
import { formatDateDDMMYY, localDateStr } from './engines/date';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let container: HTMLDivElement;
let root: Root;

const okJson = (data: unknown) =>
  Promise.resolve({ ok: true, status: 200, json: async () => data } as unknown as Response);

const todayIst = () => localDateStr(new Date(), 330);
const todayYear = () => Number(todayIst().slice(0, 4));

function fakeRashifalYear(year: number) {
  const days: Record<string, unknown[]> = {};
  days[todayIst()] = Array.from({ length: 12 }, () => [6.5, 0, 'A supportive day (Moon)', 'Moon,Mercury', 'Saturn (8th)']);
  return { year, bands: ['Excellent', 'Good', 'Average', 'Mixed', 'Challenging'], days };
}

async function flush(ms = 0) {
  await act(async () => {
    await new Promise((r) => setTimeout(r, ms));
  });
}

async function waitForText(text: string, timeoutMs = 5000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    if ((document.body.textContent || '').includes(text)) return;
    await flush(20);
  }
  throw new Error(`text not found after ${timeoutMs}ms: ${text}`);
}

async function clickButton(label: string, selector = 'button') {
  const btn = Array.from(document.querySelectorAll<HTMLElement>(selector)).find(
    (b) => b.textContent?.trim() === label || b.getAttribute('aria-label') === label
  );
  if (!btn) throw new Error(`button not found: ${label}`);
  await act(async () => {
    btn.click();
  });
}

beforeEach(() => {
  localStorage.clear();
  window.history.replaceState(null, '', '/');
  window.scrollTo = vi.fn() as unknown as typeof window.scrollTo;
  vi.stubGlobal(
    'fetch',
    vi.fn((input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes('data/search-index.json')) {
        return okJson({
          entries: [
            {
              t: 'Bhagavad Gita 2.47',
              s: 'You have a right to action alone, never to its fruits.',
              tab: 'scriptures',
              k: 'passage',
              w: ['karma', 'gita', 'duty'],
            },
          ],
        });
      }
      const m = /data\/rashifal\/(\d{4})\.json/.exec(url);
      if (m) return okJson(fakeRashifalYear(Number(m[1])));
      if (url.includes('data/lalkitab-lessons.json')) {
        return okJson({
          count: 2,
          source: 'test',
          series: [
            { id: 'kaalsarp', en: 'Kaalsarp Yoga', hi: 'कालसर्प योग' },
            { id: 'sun', en: 'Sun', hi: 'सूर्य' },
          ],
          lessons: [
            {
              n: 1,
              d: '2021-10-07',
              t: 'Anant Kaalsarp Puja || Lal Kitab || By Rahul Bhatnagar',
              u: 'https://www.youtube.com/watch?v=8NLralxAXbU',
              s: 'kaalsarp',
              pl: [],
              h: 1,
              ks: 'anant',
            },
            {
              n: 2,
              d: '2021-10-10',
              t: 'Sun in 5th house remedies || Red Book || By-Rahul Bhatnagar',
              u: 'https://www.youtube.com/watch?v=PifeXGKLxmE',
              s: 'sun',
              pl: ['sun'],
              h: 5,
            },
          ],
        });
      }
      return Promise.resolve({ ok: false, status: 404, json: async () => null } as unknown as Response);
    })
  );
});

afterEach(() => {
  act(() => {
    root?.unmount();
  });
  container?.remove();
  vi.unstubAllGlobals();
});

async function renderApp() {
  container = document.createElement('div');
  document.body.appendChild(container);
  await act(async () => {
    root = createRoot(container);
    root.render(<App />);
  });
}

describe('App (jsdom interaction smoke tests)', () => {
  it('renders the dashboard with local date, panchang and lazy rashifal card', async () => {
    await renderApp();
    await flush(20);
    const text = document.body.textContent || '';
    expect(text).toContain('Welcome');
    expect(text).toContain(formatDateDDMMYY(todayIst()));
    expect(text).toContain("Today's Panchang");
    expect(text).toContain('Sukhi AI');
    if (todayYear() >= 2026 && todayYear() <= 2028) {
      await waitForText('A supportive day (Moon)');
      expect(document.body.textContent).toContain('Favourable:');
      expect(document.body.textContent).toContain('Saturn (8th)');
      // Hindi labels for the same entry (Moon -> चंद्रमा, Saturn -> शनि)
      await clickButton('Switch to Hindi');
      await waitForText('सहायक दिन');
      expect(document.body.textContent).toContain('चंद्रमा');
    }
    // skip link for keyboard users
    const skip = document.querySelector('a.skip-link');
    expect(skip?.getAttribute('href')).toBe('#main-content');
    expect(document.querySelector('main#main-content')).not.toBeNull();
  });

  it('navigates tabs through the URL (?tab=), lazy-loads views and toggles dark theme', async () => {
    await renderApp();
    await clickButton('Panchang', 'nav button');
    await waitForText('Daily Panchang & Choghadiya');
    expect(window.location.search).toBe('?tab=panchang');
    const current = document.querySelector('nav button[aria-current="page"]');
    expect(current?.textContent).toContain('Panchang');

    await clickButton('Switch to dark theme');
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(localStorage.getItem('dailybodh_astro_theme_v1')).toBe('dark');

    await clickButton('Overview', 'nav button');
    await flush(20);
    expect(document.body.textContent).toContain('Welcome');
    expect(window.location.search).toBe('');
  });

  it('opens the unified search with the "/" key, loads the knowledge index and closes with Escape', async () => {
    await renderApp();
    await act(async () => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: '/', bubbles: true }));
    });
    expect(document.body.textContent).toContain('Popular modules');
    const input = document.querySelector<HTMLInputElement>('input[type="search"]')!;
    expect(input).not.toBeNull();

    const setValue = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')!.set!;
    await act(async () => {
      setValue.call(input, 'karma');
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await flush(30);
    const text = document.body.textContent || '';
    expect(text).toContain('Bodh Library');
    expect(text).toContain('Bhagavad Gita 2.47');
    expect(text).toContain('Kundali');
    expect(text).toContain('Scripture');
    // index was fetched exactly once for this session
    const fetchMock = fetch as unknown as ReturnType<typeof vi.fn>;
    expect(fetchMock.mock.calls.filter((c) => String(c[0]).includes('search-index.json')).length).toBe(1);

    await act(async () => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    });
    expect(document.body.textContent).not.toContain('Popular modules');
  });

  it('finds module shortcuts in the search dialog and opens the chosen module', async () => {
    await renderApp();
    await act(async () => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, bubbles: true }));
    });
    const input = document.querySelector<HTMLInputElement>('input[type="search"]')!;
    const setValue = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')!.set!;
    await act(async () => {
      setValue.call(input, 'panchang');
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await flush(30);
    const shortcut = Array.from(document.querySelectorAll<HTMLButtonElement>('[role="dialog"] button')).find((b) =>
      b.textContent?.includes('Daily Panchang, Choghadiya & Hora')
    );
    expect(shortcut).toBeTruthy();
    await act(async () => {
      shortcut!.click();
    });
    await waitForText('Daily Panchang & Choghadiya');
    expect(document.querySelector('[role="dialog"]')).toBeNull();
  });

  it('opens Lal Kitab Gyan Kosh from the search shortcut and filters lessons by series', async () => {
    await renderApp();
    await act(async () => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, bubbles: true }));
    });
    const input = document.querySelector<HTMLInputElement>('input[type="search"]')!;
    const setValue = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')!.set!;
    await act(async () => {
      setValue.call(input, 'gyan kosh');
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await flush(30);
    const shortcut = Array.from(document.querySelectorAll<HTMLButtonElement>('[role="dialog"] button')).find((b) =>
      b.textContent?.includes('Lal Kitab Gyan Kosh')
    );
    expect(shortcut).toBeTruthy();
    await act(async () => {
      shortcut!.click();
    });
    await waitForText('Anant Kaalsarp Puja');
    expect(window.location.search).toContain('tab=lalkitab');
    expect(window.location.search).toContain('view=gyan');
    // Boilerplate ("By Rahul Bhatnagar") is trimmed for display.
    expect(document.body.textContent).not.toContain('Rahul Bhatnagar');

    const sunChip = Array.from(document.querySelectorAll<HTMLButtonElement>('button[aria-pressed]')).find((b) =>
      b.textContent?.trim().startsWith('Sun ')
    );
    expect(sunChip).toBeTruthy();
    await act(async () => {
      sunChip!.click();
    });
    await waitForText('Sun in 5th house remedies');
    expect(document.body.textContent).not.toContain('Anant Kaalsarp Puja');
  });

  it('switches language to Hindi and persists it', async () => {
    await renderApp();
    await clickButton('Switch to Hindi');
    await flush(10);
    expect(document.body.textContent).toContain('नमस्ते');
    expect(document.documentElement.lang).toBe('hi');
    expect(localStorage.getItem('dailybodh_astro_lang_v1')).toBe('hi');
  });

  it('starts on the tab given in ?tab= (PWA shortcut support)', async () => {
    window.history.replaceState(null, '', '/?tab=profiles');
    await renderApp();
    await waitForText('Unified Profile Vault');
    await clickButton('Switch to Hindi');
    await waitForText('पूर्ण ऑफलाइन बैकअप');
  });
});
