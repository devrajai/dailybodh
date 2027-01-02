// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  PWA_INSTALL_DISMISS_KEY,
  dismissInstall,
  isInstallDismissed,
  isIosUserAgent,
  isOffline,
  isStandaloneMode,
} from './pwa';

describe('pwa helpers', () => {
  beforeEach(() => {
    localStorage.clear();
  });
  afterEach(() => {
    localStorage.clear();
  });

  it('detects iPhone, iPad and iPadOS-desktop user agents', () => {
    expect(isIosUserAgent('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)')).toBe(true);
    expect(isIosUserAgent('Mozilla/5.0 (iPad; CPU OS 16_0 like Mac OS X)')).toBe(true);
    expect(isIosUserAgent('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', 5)).toBe(true);
    expect(isIosUserAgent('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', 0)).toBe(false);
    expect(isIosUserAgent('Mozilla/5.0 (Linux; Android 14; Pixel 8)')).toBe(false);
  });

  it('remembers a dismissed install banner', () => {
    expect(isInstallDismissed()).toBe(false);
    dismissInstall();
    expect(localStorage.getItem(PWA_INSTALL_DISMISS_KEY)).toBe('1');
    expect(isInstallDismissed()).toBe(true);
  });

  it('reports offline state and non-standalone mode in a plain browser', () => {
    expect(isOffline()).toBe(false);
    expect(isStandaloneMode()).toBe(false);
    const original = Object.getOwnPropertyDescriptor(Navigator.prototype, 'onLine');
    Object.defineProperty(navigator, 'onLine', { configurable: true, value: false });
    expect(isOffline()).toBe(true);
    if (original) Object.defineProperty(Navigator.prototype, 'onLine', original);
    else delete (navigator as { onLine?: boolean }).onLine;
  });
});
