// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { InstallBanner, OfflineBanner, PwaNotices, requestInstall, useInstallPrompt } from './PwaStatus';
import { PWA_INSTALL_DISMISS_KEY } from '../engines/pwa';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let container: HTMLDivElement;
let root: Root;

async function mount(node: React.ReactNode) {
  container = document.createElement('div');
  document.body.appendChild(container);
  await act(async () => {
    root = createRoot(container);
    root.render(node);
  });
}

function setNavigatorOnline(value: boolean) {
  Object.defineProperty(navigator, 'onLine', { configurable: true, value });
}

beforeEach(() => {
  localStorage.clear();
  setNavigatorOnline(true);
});

afterEach(() => {
  act(() => {
    root?.unmount();
  });
  container?.remove();
  vi.restoreAllMocks();
  setNavigatorOnline(true);
});

function InstallProbe() {
  const state = useInstallPrompt();
  return <span>{state.installed ? 'installed' : state.promptEvent ? 'prompt' : 'none'}</span>;
}

function makePromptEvent(outcome: 'accepted' | 'dismissed') {
  const prompt = vi.fn().mockResolvedValue(undefined);
  const event = new Event('beforeinstallprompt', { cancelable: true }) as Event & {
    prompt: typeof prompt;
    userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
    platforms: string[];
  };
  event.prompt = prompt;
  event.userChoice = Promise.resolve({ outcome, platform: 'web' });
  event.platforms = ['web'];
  return { event, prompt };
}

describe('PWA status UI', () => {
  it('shows the offline strip only while navigator is offline and reacts to online/offline events', async () => {
    setNavigatorOnline(false);
    await mount(<OfflineBanner lang="en" />);
    expect(container.textContent).toContain('You are offline.');
    expect(container.textContent).toContain('still work');

    await act(async () => {
      setNavigatorOnline(true);
      window.dispatchEvent(new Event('online'));
    });
    expect(container.textContent).toBe('');

    await act(async () => {
      setNavigatorOnline(false);
      window.dispatchEvent(new Event('offline'));
    });
    expect(container.textContent).toContain('You are offline.');
  });

  it('renders the offline strip in Hindi', async () => {
    setNavigatorOnline(false);
    await mount(<OfflineBanner lang="hi" />);
    expect(container.textContent).toContain('आप ऑफ़लाइन हैं।');
  });

  it('captures beforeinstallprompt, installs on click and hides after install', async () => {
    await mount(<PwaNotices lang="en" />);
    expect(container.textContent).toBe('');

    const prompt = vi.fn().mockResolvedValue(undefined);
    const event = new Event('beforeinstallprompt', { cancelable: true }) as Event & {
      prompt: typeof prompt;
      userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
      platforms: string[];
    };
    event.prompt = prompt;
    event.userChoice = Promise.resolve({ outcome: 'accepted', platform: 'web' });
    event.platforms = ['web'];
    await act(async () => {
      window.dispatchEvent(event);
    });
    expect(event.defaultPrevented).toBe(true);
    expect(container.textContent).toContain('Install DailyBodh for free');
    const installBtn = Array.from(container.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Install app')
    )!;
    expect(installBtn).toBeTruthy();
    await act(async () => {
      installBtn.click();
    });
    expect(prompt).toHaveBeenCalledTimes(1);
    expect(container.textContent).toBe('');
  });

  it('dismisses the install banner and remembers it', async () => {
    await mount(<InstallBanner lang="en" />);
    const event = new Event('beforeinstallprompt', { cancelable: true }) as Event & {
      prompt: () => Promise<void>;
      userChoice: Promise<{ outcome: 'dismissed'; platform: string }>;
      platforms: string[];
    };
    event.prompt = vi.fn().mockResolvedValue(undefined);
    event.userChoice = Promise.resolve({ outcome: 'dismissed', platform: 'web' });
    event.platforms = ['web'];
    await act(async () => {
      window.dispatchEvent(event);
    });
    const dismiss = container.querySelector<HTMLButtonElement>('button[aria-label="Dismiss install banner"]')!;
    expect(dismiss).toBeTruthy();
    await act(async () => {
      dismiss.click();
    });
    expect(localStorage.getItem(PWA_INSTALL_DISMISS_KEY)).toBe('1');
    expect(container.textContent).toBe('');

    // A fresh mount stays hidden after dismissal.
    act(() => root.unmount());
    container.remove();
    await mount(<InstallBanner lang="en" />);
    await act(async () => {
      window.dispatchEvent(new Event('beforeinstallprompt', { cancelable: true }));
    });
    expect(container.textContent).toBe('');
  });

  it('shows Add-to-Home-Screen instructions on iOS Safari', async () => {
    const uaSpy = vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(
      'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Version/17.0 Mobile/15E148 Safari/604.1'
    );
    await mount(<InstallBanner lang="en" />);
    expect(container.textContent).toContain('Install DailyBodh for free');
    expect(container.textContent).not.toContain('Add to Home Screen');
    const btn = Array.from(container.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('How to install')
    )!;
    await act(async () => {
      btn.click();
    });
    expect(container.textContent).toContain('Add to Home Screen');
    expect(container.textContent).toContain('Share button');
    uaSpy.mockRestore();
  });

  it('shares install prompt state between the hook and requestInstall()', async () => {
    await mount(<InstallProbe />);
    expect(container.textContent).toBe('none');

    let result: Awaited<ReturnType<typeof requestInstall>> = 'unavailable';
    await act(async () => {
      result = await requestInstall();
    });
    expect(result).toBe('unavailable');

    const { event, prompt } = makePromptEvent('accepted');
    await act(async () => {
      window.dispatchEvent(event);
    });
    expect(event.defaultPrevented).toBe(true);
    expect(container.textContent).toBe('prompt');

    await act(async () => {
      result = await requestInstall();
    });
    expect(result).toBe('accepted');
    expect(prompt).toHaveBeenCalledTimes(1);
    expect(container.textContent).toBe('installed');

    await act(async () => {
      result = await requestInstall();
    });
    expect(result).toBe('unavailable');
  });

  it('returns dismissed when declined and resets shared install state after unmount', async () => {
    await mount(<InstallProbe />);
    const { event } = makePromptEvent('dismissed');
    await act(async () => {
      window.dispatchEvent(event);
    });
    expect(container.textContent).toBe('prompt');

    let result: Awaited<ReturnType<typeof requestInstall>> = 'unavailable';
    await act(async () => {
      result = await requestInstall();
    });
    expect(result).toBe('dismissed');
    expect(container.textContent).toBe('none');

    // Once the last subscriber unmounts, state resets for the next mount.
    act(() => {
      root.unmount();
    });
    container.remove();
    await mount(<InstallProbe />);
    expect(container.textContent).toBe('none');
    await act(async () => {
      await requestInstall();
    });
    expect(container.textContent).toBe('none');
  });
});
