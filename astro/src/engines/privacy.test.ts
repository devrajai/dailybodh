import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  PRIVACY_KEY,
  RETENTION_OPTIONS,
  bootPrivacy,
  hasPin,
  loadPrivacySettings,
  redactShareText,
  removePin,
  retentionOptionLabel,
  retentionText,
  shareCardIdentity,
  setPin,
  setPrivateMode,
  touchActivity,
  updatePrivacySettings,
  verifyPin,
  wipeAllData,
} from './privacy';
import { exportFullBackup, restoreFullBackup } from './storage';

class MemoryStorage {
  private map = new Map<string, string>();
  get length() {
    return this.map.size;
  }
  key(i: number) {
    return Array.from(this.map.keys())[i] ?? null;
  }
  getItem(k: string) {
    return this.map.has(k) ? this.map.get(k)! : null;
  }
  setItem(k: string, v: string) {
    this.map.set(k, String(v));
  }
  removeItem(k: string) {
    this.map.delete(k);
  }
  clear() {
    this.map.clear();
  }
}

function installStorages() {
  (globalThis as { localStorage?: unknown }).localStorage = new MemoryStorage();
  (globalThis as { sessionStorage?: unknown }).sessionStorage = new MemoryStorage();
}

function removeStorages() {
  delete (globalThis as { localStorage?: unknown }).localStorage;
  delete (globalThis as { sessionStorage?: unknown }).sessionStorage;
}

describe('privacy: local PIN', () => {
  beforeEach(installStorages);
  afterEach(removeStorages);

  it('sets, verifies and removes a PIN without storing the PIN itself', () => {
    expect(setPin('123')).toBe(false); // too short
    expect(setPin('123456789')).toBe(false); // too long
    expect(hasPin()).toBe(false);

    expect(setPin('2468')).toBe(true);
    expect(hasPin()).toBe(true);
    expect(verifyPin('2468')).toBe(true);
    expect(verifyPin('0000')).toBe(false);
    expect(verifyPin('')).toBe(false);

    const raw = localStorage.getItem(PRIVACY_KEY)!;
    expect(raw).not.toContain('2468');
    const stored = JSON.parse(raw) as { pinHash: string; pinSalt: string };
    expect(stored.pinHash).toMatch(/^[0-9a-f]{64}$/);
    expect(stored.pinSalt.length).toBeGreaterThanOrEqual(16);

    // Two different PINs never share a hash even with the same digits pattern.
    setPin('8642');
    expect(verifyPin('2468')).toBe(false);
    expect(verifyPin('8642')).toBe(true);

    const cleared = removePin();
    expect(cleared.pinHash).toBeNull();
    expect(hasPin()).toBe(false);
    expect(verifyPin('8642')).toBe(false);
  });
});

describe('privacy: Private Session routing', () => {
  beforeEach(installStorages);
  afterEach(removeStorages);

  it('moves personal data localStorage -> sessionStorage -> localStorage', () => {
    localStorage.setItem('dailybodh_astro_profiles_v1', '[{"id":"a","name":"Asha"}]');
    localStorage.setItem('dailybodh_astro_lang_v1', 'hi');
    localStorage.setItem('unrelated_key', 'keep');

    setPrivateMode(true);
    expect(localStorage.getItem('dailybodh_astro_profiles_v1')).toBeNull();
    expect(sessionStorage.getItem('dailybodh_astro_profiles_v1')).toBe('[{"id":"a","name":"Asha"}]');
    // Non-personal settings stay in localStorage.
    expect(localStorage.getItem('dailybodh_astro_lang_v1')).toBe('hi');
    expect(localStorage.getItem('unrelated_key')).toBe('keep');

    sessionStorage.setItem('dailybodh_sukhi_chat_v1', '[{"role":"user"}]');
    setPrivateMode(false);
    expect(sessionStorage.getItem('dailybodh_astro_profiles_v1')).toBeNull();
    expect(sessionStorage.getItem('dailybodh_sukhi_chat_v1')).toBeNull();
    expect(localStorage.getItem('dailybodh_astro_profiles_v1')).toBe('[{"id":"a","name":"Asha"}]');
    expect(localStorage.getItem('dailybodh_sukhi_chat_v1')).toBe('[{"role":"user"}]');
  });

  it('backs up personal data from sessionStorage in Private Session and never exports the PIN', () => {
    setPin('1357');
    localStorage.setItem('dailybodh_astro_lang_v1', 'en');
    localStorage.setItem('dailybodh_astro_profiles_v1', '[{"id":"p1"}]');
    setPrivateMode(true);
    sessionStorage.setItem('dailybodh_sukhi_report_v1', '{"saved":true}');

    const backup = exportFullBackup();
    expect(backup.data['dailybodh_astro_profiles_v1']).toBe('[{"id":"p1"}]');
    expect(backup.data['dailybodh_sukhi_report_v1']).toBe('{"saved":true}');
    expect(backup.data['dailybodh_astro_lang_v1']).toBe('en');
    expect(JSON.stringify(backup)).not.toContain(PRIVACY_KEY);
    expect(JSON.stringify(backup)).not.toContain('pinHash');

    // Restoring while still in Private Session writes personal keys to sessionStorage.
    sessionStorage.clear();
    const count = restoreFullBackup(backup);
    expect(count).toBe(3);
    expect(sessionStorage.getItem('dailybodh_astro_profiles_v1')).toBe('[{"id":"p1"}]');
    expect(localStorage.getItem('dailybodh_astro_profiles_v1')).toBeNull();
  });
});

describe('privacy: wipe and clear-on-exit', () => {
  beforeEach(installStorages);
  afterEach(removeStorages);

  it('wipeAllData erases personal keys + privacy settings from both stores but keeps theme/lang', () => {
    setPin('4321');
    updatePrivacySettings({ privateMode: true, autoLockMinutes: 15 });
    sessionStorage.setItem('dailybodh_astro_profiles_v1', '[{"id":"p"}]');
    sessionStorage.setItem('dailybodh_sukhi_report_v1', '{}');
    localStorage.setItem('dailybodh_astro_profiles_v1', '[{"id":"leftover"}]');
    localStorage.setItem('dailybodh_astro_theme_v1', 'dark');
    localStorage.setItem('dailybodh_astro_lang_v1', 'hi');
    localStorage.setItem('other_app', 'x');

    wipeAllData();

    expect(localStorage.getItem(PRIVACY_KEY)).toBeNull();
    expect(localStorage.getItem('dailybodh_astro_profiles_v1')).toBeNull();
    expect(sessionStorage.getItem('dailybodh_astro_profiles_v1')).toBeNull();
    expect(sessionStorage.getItem('dailybodh_sukhi_report_v1')).toBeNull();
    expect(localStorage.getItem('dailybodh_astro_theme_v1')).toBe('dark');
    expect(localStorage.getItem('dailybodh_astro_lang_v1')).toBe('hi');
    expect(localStorage.getItem('other_app')).toBe('x');
    expect(loadPrivacySettings().pinHash).toBeNull();
    expect(loadPrivacySettings().privateMode).toBe(false);
  });

  it('clear-on-exit wipes data once at the start of a new browsing session', () => {
    updatePrivacySettings({ clearOnExit: true });
    localStorage.setItem('dailybodh_astro_profiles_v1', '[{"id":"old"}]');
    localStorage.setItem('dailybodh_sukhi_chat_v1', '[]');
    localStorage.setItem('dailybodh_astro_theme_v1', 'dark');

    // New browsing session: sessionStorage is empty.
    bootPrivacy();
    expect(localStorage.getItem('dailybodh_astro_profiles_v1')).toBeNull();
    expect(localStorage.getItem('dailybodh_sukhi_chat_v1')).toBeNull();
    // Preference keys survive.
    expect(localStorage.getItem('dailybodh_astro_theme_v1')).toBe('dark');

    // Data saved later in the same session survives a second boot call.
    localStorage.setItem('dailybodh_astro_profiles_v1', '[{"id":"new"}]');
    bootPrivacy();
    expect(localStorage.getItem('dailybodh_astro_profiles_v1')).toBe('[{"id":"new"}]');
  });
});

describe('privacy: inactivity auto-erase (retention)', () => {
  beforeEach(installStorages);
  afterEach(() => {
    removeStorages();
    vi.restoreAllMocks();
  });

  const DAY = 86400000;

  it('exposes retention labels and home-strip copy in English and Hindi', () => {
    expect([...RETENTION_OPTIONS]).toEqual([1, 3, 7, 30, 0]);
    expect(retentionOptionLabel(1, 'en')).toBe('1 day');
    expect(retentionOptionLabel(3, 'en')).toBe('3 days');
    expect(retentionOptionLabel(0, 'en')).toBe('Never');
    expect(retentionOptionLabel(3, 'hi')).toBe('3 दिन');
    expect(retentionOptionLabel(0, 'hi')).toBe('कभी नहीं');
    expect(retentionText(3, 'en')).toBe('Saved on this device · auto-erases in 3 days');
    expect(retentionText(1, 'en')).toBe('Saved on this device · auto-erases in 1 day');
    expect(retentionText(0, 'en')).toBe('Saved on this device · until I wipe');
    expect(retentionText(3, 'hi')).toContain('3 दिन');
    expect(retentionText(0, 'hi')).toContain('मिटाने तक');
  });

  it('erases personal keys (not privacy settings or PIN) once the retention window has elapsed', () => {
    const t0 = 1_800_000_000_000;
    const nowSpy = vi.spyOn(Date, 'now').mockReturnValue(t0);
    const first = bootPrivacy();
    expect(first).toEqual({ autoErased: false, retentionDays: 3 });
    expect(loadPrivacySettings().lastActiveAt).toBe(t0);
    setPin('2468');
    localStorage.setItem('dailybodh_astro_profiles_v1', '[{"id":"old"}]');
    localStorage.setItem('dailybodh_sukhi_chat_v1', '[{"role":"user"}]');
    localStorage.setItem('dailybodh_astro_theme_v1', 'dark');
    localStorage.setItem('outside_key', 'keep');
    sessionStorage.setItem('dailybodh_sukhi_report_v1', '{}');

    // Just before 3 idle days: nothing is erased; the clock restarts from this open.
    nowSpy.mockReturnValue(t0 + 3 * DAY - 1);
    const early = bootPrivacy();
    expect(early.autoErased).toBe(false);
    expect(localStorage.getItem('dailybodh_astro_profiles_v1')).not.toBeNull();
    expect(loadPrivacySettings().lastActiveAt).toBe(t0 + 3 * DAY - 1);

    // 3 days after the latest open: personal keys are erased, settings survive.
    nowSpy.mockReturnValue(t0 + 6 * DAY);
    const late = bootPrivacy();
    expect(late).toEqual({ autoErased: true, retentionDays: 3 });
    expect(localStorage.getItem('dailybodh_astro_profiles_v1')).toBeNull();
    expect(localStorage.getItem('dailybodh_sukhi_chat_v1')).toBeNull();
    expect(sessionStorage.getItem('dailybodh_sukhi_report_v1')).toBeNull();
    expect(localStorage.getItem('dailybodh_astro_theme_v1')).toBe('dark');
    expect(localStorage.getItem('outside_key')).toBe('keep');
    expect(hasPin()).toBe(true);
    expect(verifyPin('2468')).toBe(true);
    expect(loadPrivacySettings().lastActiveAt).toBe(t0 + 6 * DAY);

    // A second open right after sees no data to erase.
    const again = bootPrivacy();
    expect(again.autoErased).toBe(false);
  });

  it('honours custom windows and never erases when retention is 0 (Never)', () => {
    const t0 = 1_800_000_000_000;
    const nowSpy = vi.spyOn(Date, 'now').mockReturnValue(t0);
    bootPrivacy();
    updatePrivacySettings({ retentionDays: 1 });
    localStorage.setItem('dailybodh_astro_profiles_v1', '[{"id":"a"}]');

    // 1 day + 1 minute later -> erased.
    nowSpy.mockReturnValue(t0 + DAY + 60000);
    const res = bootPrivacy();
    expect(res).toEqual({ autoErased: true, retentionDays: 1 });
    expect(localStorage.getItem('dailybodh_astro_profiles_v1')).toBeNull();

    // Switch to "Never": data must survive any length of inactivity.
    updatePrivacySettings({ retentionDays: 0 });
    localStorage.setItem('dailybodh_astro_profiles_v1', '[{"id":"keep"}]');
    nowSpy.mockReturnValue(t0 + 400 * DAY);
    const never = bootPrivacy();
    expect(never).toEqual({ autoErased: false, retentionDays: 0 });
    expect(localStorage.getItem('dailybodh_astro_profiles_v1')).toBe('[{"id":"keep"}]');
  });

  it('does not retroactively erase legacy data that has no lastActiveAt timestamp', () => {
    localStorage.setItem(
      PRIVACY_KEY,
      JSON.stringify({
        privateMode: false,
        clearOnExit: false,
        autoLockMinutes: 5,
        safeShare: true,
        pinHash: null,
        pinSalt: null,
      })
    );
    localStorage.setItem('dailybodh_astro_profiles_v1', '[{"id":"legacy"}]');
    const res = bootPrivacy();
    expect(res).toEqual({ autoErased: false, retentionDays: 3 });
    expect(localStorage.getItem('dailybodh_astro_profiles_v1')).toBe('[{"id":"legacy"}]');
    expect(loadPrivacySettings().retentionDays).toBe(3);
    expect(loadPrivacySettings().lastActiveAt).toBeGreaterThan(0);
  });

  it('validates retentionDays and ignores unsupported values', () => {
    const base = {
      privateMode: false,
      clearOnExit: false,
      autoLockMinutes: 5,
      safeShare: true,
      pinHash: null,
      pinSalt: null,
    };
    localStorage.setItem(PRIVACY_KEY, JSON.stringify({ ...base, retentionDays: 99 }));
    expect(loadPrivacySettings().retentionDays).toBe(3);
    localStorage.setItem(PRIVACY_KEY, JSON.stringify({ ...base, retentionDays: 'abc' }));
    expect(loadPrivacySettings().retentionDays).toBe(3);
    localStorage.setItem(PRIVACY_KEY, JSON.stringify({ ...base, retentionDays: 7 }));
    expect(loadPrivacySettings().retentionDays).toBe(7);

    expect(updatePrivacySettings({ retentionDays: 12 }).retentionDays).toBe(7);
    expect(updatePrivacySettings({ retentionDays: 30 }).retentionDays).toBe(30);
    expect(updatePrivacySettings({ retentionDays: 0 }).retentionDays).toBe(0);
  });

  it('touchActivity refreshes lastActiveAt at most once a minute and clamps clock skew', () => {
    const nowSpy = vi.spyOn(Date, 'now').mockReturnValue(1_800_000_000_000);
    bootPrivacy();
    const t0 = loadPrivacySettings().lastActiveAt;
    expect(touchActivity(t0 + 30_000).lastActiveAt).toBe(t0);
    expect(touchActivity(t0 + 60_000).lastActiveAt).toBe(t0 + 60_000);
    expect(touchActivity(t0 + 90_000).lastActiveAt).toBe(t0 + 60_000);
    expect(touchActivity(t0 + 125_000).lastActiveAt).toBe(t0 + 125_000);
    // A backwards clock jump rewrites instead of sticking in the future.
    expect(touchActivity(t0).lastActiveAt).toBe(t0);
  });
});

describe('privacy-safe share text', () => {
  it('replaces the name with neutral wording, case-insensitively and safely', () => {
    expect(redactShareText('Asha Rao — Lagna: Simha', 'Asha Rao', 'en')).toBe('Me — Lagna: Simha');
    expect(redactShareText('asha rao ka din shubh hai', 'Asha Rao', 'hi')).toBe('मैं ka din shubh hai');
    expect(redactShareText('A (B) [C] $1 .* name', 'A (B) [C] $1 .* name', 'en')).toBe('Me');
    expect(redactShareText('No name here', 'A', 'en')).toBe('No name here');
    expect(redactShareText('Guest', '   ', 'en')).toBe('Guest');
  });

  it('hides name and birth date on story cards when safe sharing is on', () => {
    expect(shareCardIdentity('Asha Rao', '1990-05-14', false, 'en')).toEqual({
      name: 'Asha Rao',
      birthLine: 'DOB: 14/05/90',
    });
    expect(shareCardIdentity('Asha Rao', '1990-05-14', true, 'en')).toEqual({
      name: 'Me',
      birthLine: 'Birth details hidden',
    });
    expect(shareCardIdentity('Asha Rao', '1990-05-14', true, 'hi')).toEqual({
      name: 'मैं',
      birthLine: 'जन्म विवरण छिपा है',
    });
  });
});
