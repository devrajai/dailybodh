// PWA install prompt + offline-state helpers. Client-only and safe to import
// from server renders / Node tests where window, navigator or localStorage may
// not exist. Nothing here talks to a server.

export const PWA_INSTALL_DISMISS_KEY = 'dailybodh_pwa_install_dismissed_v1';

/** The non-standard install event Chromium browsers fire when the app is installable. */
export interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  prompt(): Promise<void>;
  readonly userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export function isStandaloneMode(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    if (typeof window.matchMedia === 'function' && window.matchMedia('(display-mode: standalone)').matches) {
      return true;
    }
  } catch {}
  if (typeof navigator !== 'undefined') {
    const nav = navigator as Navigator & { standalone?: boolean };
    if (nav.standalone === true) return true;
  }
  return false;
}

/** iPhone / iPad detection that also handles iPadOS 13+ which reports a Mac UA. */
export function isIosUserAgent(userAgent: string, maxTouchPoints = 0): boolean {
  const ua = userAgent || '';
  if (/iPad|iPhone|iPod/i.test(ua)) return true;
  return /Macintosh/i.test(ua) && maxTouchPoints > 1;
}

export function isIosBrowser(): boolean {
  if (typeof navigator === 'undefined') return false;
  return isIosUserAgent(navigator.userAgent || '', navigator.maxTouchPoints || 0);
}

export function isOffline(): boolean {
  return typeof navigator !== 'undefined' && navigator.onLine === false;
}

export function isInstallDismissed(): boolean {
  try {
    return typeof localStorage !== 'undefined' && localStorage.getItem(PWA_INSTALL_DISMISS_KEY) === '1';
  } catch {
    return false;
  }
}

export function dismissInstall(): void {
  try {
    localStorage?.setItem(PWA_INSTALL_DISMISS_KEY, '1');
  } catch {}
}
