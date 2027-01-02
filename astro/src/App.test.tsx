// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App';
import { formatDateDDMMYY, localDateStr } from './engines/date';
import { PRIVACY_KEY, setPin } from './engines/privacy';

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

  it('locks the whole app with a PIN and unlocks with the correct PIN', async () => {
    setPin('2468');
    await renderApp();
    await flush(20);
    const lockedText = document.body.textContent || '';
    expect(lockedText).toContain('App is locked');
    // No dashboard or profile content is mounted while locked.
    expect(lockedText).not.toContain('Welcome');
    expect(document.querySelector('main#main-content')).toBeNull();

    const input = () => document.querySelector<HTMLInputElement>('#lock-pin')!;
    const setValue = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')!.set!;
    const submit = async (value: string) => {
      await act(async () => {
        setValue.call(input(), value);
        input().dispatchEvent(new Event('input', { bubbles: true }));
      });
      await act(async () => {
        document.querySelector('form')!.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
      });
    };

    await submit('0000');
    expect(document.body.textContent).toContain('Incorrect PIN');
    expect(document.body.textContent).toContain('App is locked');

    await submit('2468');
    await flush(20);
    expect(document.body.textContent).toContain('Welcome');
    expect(document.body.textContent).not.toContain('App is locked');

    // Header lock button re-locks immediately.
    await clickButton('Lock app');
    expect(document.body.textContent).toContain('App is locked');
    expect(document.body.textContent).not.toContain('Welcome');
  });

  it('wipes all personal data from the Privacy & Security panel after confirmation', async () => {
    window.history.replaceState(null, '', '/?tab=profiles');
    localStorage.setItem('dailybodh_astro_profiles_v1', JSON.stringify([{ id: 'p1', name: 'Asha', date: '1990-01-01', time: '08:00', cityName: 'Delhi', lat: 28.6, lon: 77.2, tzOffsetMin: 330, gender: 'female', ayanamsa: 'lahiri', createdAt: '2026-01-01' }]));
    localStorage.setItem('dailybodh_sukhi_chat_v1', '[{"role":"user","text":"hello"}]');
    await renderApp();
    await waitForText('Asha');
    await waitForText('Privacy & Security');
    expect(document.body.textContent).toContain('Private Session');
    expect(document.body.textContent).toContain('Local PIN lock');

    await clickButton('Wipe my data');
    await waitForText('Download backup first');
    await clickButton('Yes, wipe everything');
    await flush(20);

    expect(localStorage.getItem('dailybodh_astro_profiles_v1')).toBeNull();
    expect(localStorage.getItem('dailybodh_sukhi_chat_v1')).toBeNull();
    expect(localStorage.getItem(PRIVACY_KEY)).toBeNull();
    expect(document.body.textContent).not.toContain('Asha');
    expect(document.body.textContent).toContain('Guest');
  });

  it('sets a PIN from the Profiles page and switches to Private Session', async () => {
    window.history.replaceState(null, '', '/?tab=profiles');
    await renderApp();
    await waitForText('Privacy & Security');

    // Private Session moves personal data to sessionStorage.
    await clickButton('Private Session', '[role="switch"]');
    expect(JSON.parse(localStorage.getItem(PRIVACY_KEY)!).privateMode).toBe(true);
    expect(document.body.textContent).toContain('Private Session on');

    // Set a PIN through the panel's form.
    await clickButton('Set PIN');
    const inputs = Array.from(document.querySelectorAll<HTMLInputElement>('form input[type="password"]'));
    expect(inputs.length).toBe(2);
    const setValue = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')!.set!;
    await act(async () => {
      setValue.call(inputs[0], '1357');
      inputs[0].dispatchEvent(new Event('input', { bubbles: true }));
      setValue.call(inputs[1], '1357');
      inputs[1].dispatchEvent(new Event('input', { bubbles: true }));
    });
    await act(async () => {
      inputs[0].closest('form')!.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    });
    await flush(20);
    expect(JSON.parse(localStorage.getItem(PRIVACY_KEY)!).pinHash).toMatch(/^[0-9a-f]{64}$/);
    expect(document.body.textContent).toContain('Lock now');

    await clickButton('Lock now');
    expect(document.body.textContent).toContain('App is locked');
  });

  it('provides Bento home quick actions, privacy strip and mobile bottom tabs', async () => {
    await renderApp();
    await flush(20);
    expect(document.body.textContent).toContain('Find Muhurat');
    expect(document.body.textContent).toContain('New Profile');
    expect(document.body.textContent).toContain('Saved on this device · auto-erases in 3 days');

    const bottom = document.querySelector('nav.bottom-nav');
    expect(bottom).not.toBeNull();
    expect(Array.from(bottom!.querySelectorAll('button')).map((b) => b.textContent?.trim())).toEqual([
      'Home',
      'Modules',
      'Ask',
      'You',
    ]);

    // Privacy strip opens Profiles at the Privacy & Security section.
    await clickButton('Privacy');
    await waitForText('Privacy & Security');
    expect(window.location.search).toBe('?tab=profiles');

    await clickButton('Home', 'nav.bottom-nav button');
    await waitForText('Welcome');

    // Muhurat quick action opens Panchang and targets the finder anchor.
    await clickButton('Find Muhurat');
    await waitForText('Find a Shubh Muhurat (offline)');
    expect(window.location.search).toBe('?tab=panchang');
    expect(document.getElementById('muhurat-finder')).not.toBeNull();
  });

  it('opens the New Profile form from home once and does not reopen it on later visits', async () => {
    await renderApp();
    await flush(20);
    await clickButton('New Profile');
    await waitForText('Add New Birth Profile');
    expect(window.location.search).toBe('?tab=profiles');
    expect(document.body.textContent).toContain('Unified Profile Vault');

    await clickButton('Overview', 'nav button');
    await waitForText('Welcome');
    await clickButton('Profiles', 'nav button');
    await waitForText('Unified Profile Vault');
    expect(document.body.textContent).not.toContain('Add New Birth Profile');
  });

  it('opens the Modules hub and the full 12-rashi Rashifal from the bottom tabs', async () => {
    await renderApp();
    await flush(20);
    await clickButton('Modules', 'nav.bottom-nav button');
    await waitForText('All modules');
    expect(window.location.search).toBe('?tab=modules');
    expect(document.body.textContent).toContain('12 modules');
    expect(document.body.textContent).toContain('Jyotish');
    expect(document.body.textContent).toContain('Lal Kitab & Numerology');
    expect(document.body.textContent).toContain('Home, Hand & Guidance');

    const rashifalRow = Array.from(document.querySelectorAll<HTMLButtonElement>('.mod-row')).find((b) =>
      b.textContent?.includes('Daily Rashifal')
    );
    expect(rashifalRow).toBeTruthy();
    await act(async () => {
      rashifalRow!.click();
    });
    await waitForText("Today's Rashifal");
    expect(window.location.search).toBe('?tab=rashifal');
    await waitForText('A supportive day (Moon)');
    expect(document.body.textContent).toContain('Your profile: Leo');

    const rashiButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('button[aria-pressed]'));
    expect(rashiButtons.length).toBe(12);
    const pressed = rashiButtons.filter((b) => b.getAttribute('aria-pressed') === 'true');
    expect(pressed.length).toBe(1);
    expect(pressed[0].textContent).toContain('Leo');

    // Selecting another sign updates the reading to that sign's slot.
    const other = rashiButtons.find((b) => b.getAttribute('aria-pressed') === 'false')!;
    await act(async () => {
      other.click();
    });
    const nowPressed = rashiButtons.filter((b) => b.getAttribute('aria-pressed') === 'true');
    expect(nowPressed.length).toBe(1);
    expect(nowPressed[0]).not.toBe(pressed[0]);
  });

  it('boots directly on ?tab=modules and ?tab=rashifal (PWA shortcut support)', async () => {
    window.history.replaceState(null, '', '/?tab=modules');
    await renderApp();
    await waitForText('All modules');

    act(() => {
      root.unmount();
    });
    container.remove();

    window.history.replaceState(null, '', '/?tab=rashifal');
    await renderApp();
    await waitForText("Today's Rashifal");
    await waitForText('A supportive day (Moon)');
  });

  it('sets the inactivity auto-erase window from Privacy & Security and shows it on home', async () => {
    window.history.replaceState(null, '', '/?tab=profiles');
    await renderApp();
    await waitForText('Auto-erase after inactivity');
    const group = document.querySelector('[role="group"][aria-label="Auto-erase after inactivity"]')!;
    expect(group).not.toBeNull();
    expect(group.querySelector('button[aria-pressed="true"]')?.textContent?.trim()).toBe('3 days');

    const seven = Array.from(group.querySelectorAll<HTMLButtonElement>('button')).find(
      (b) => b.textContent?.trim() === '7 days'
    )!;
    await act(async () => {
      seven.click();
    });
    expect(JSON.parse(localStorage.getItem(PRIVACY_KEY)!).retentionDays).toBe(7);
    expect(group.querySelector('button[aria-pressed="true"]')?.textContent?.trim()).toBe('7 days');
    await waitForText('Auto-erase set: clears after 7 days of inactivity.');
    expect(document.body.textContent).toContain('auto-erases in 7 days');

    await clickButton('Switch to Hindi');
    await waitForText('निष्क्रियता पर अपने-आप मिटाएँ');
    expect(document.body.textContent).toContain('7 दिन');
    expect(document.body.textContent).toContain('7 दिन न खोलने पर अपने-आप मिट जाएगा');
  });

  it('auto-erases stale personal data on boot when the retention window has passed', async () => {
    const old = Date.now() - 4 * 86400000;
    localStorage.setItem(
      PRIVACY_KEY,
      JSON.stringify({
        privateMode: false,
        clearOnExit: false,
        autoLockMinutes: 5,
        safeShare: true,
        pinHash: null,
        pinSalt: null,
        retentionDays: 3,
        lastActiveAt: old,
      })
    );
    localStorage.setItem(
      'dailybodh_astro_profiles_v1',
      JSON.stringify([
        {
          id: 'p1',
          name: 'Asha',
          date: '1990-01-01',
          time: '08:00',
          cityName: 'Delhi',
          lat: 28.6,
          lon: 77.2,
          tzOffsetMin: 330,
          gender: 'female',
          ayanamsa: 'lahiri',
          createdAt: '2026-01-01',
        },
      ])
    );
    await renderApp();
    await waitForText('auto-erased after 3 days of inactivity');
    expect(localStorage.getItem('dailybodh_astro_profiles_v1')).toBeNull();
    const saved = JSON.parse(localStorage.getItem(PRIVACY_KEY)!);
    expect(saved.retentionDays).toBe(3);
    expect(saved.lastActiveAt).toBeGreaterThan(old + 86400000);
    expect(document.body.textContent).not.toContain('Asha');
    expect(document.body.textContent).toContain('Guest');
  });

  it('starts on the tab given in ?tab= (PWA shortcut support)', async () => {
    window.history.replaceState(null, '', '/?tab=profiles');
    await renderApp();
    await waitForText('Unified Profile Vault');
    await clickButton('Switch to Hindi');
    await waitForText('पूर्ण ऑफलाइन बैकअप');
  });
});
