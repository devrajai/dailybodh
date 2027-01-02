// Local privacy helpers: Private Session, PIN lock, clear-on-exit, safe share
// redaction and full wipe. Everything stays in this browser — no server, no
// account, no network. See the note in ProfilesView for what the PIN does and
// does not protect.
import type { Lang } from './types';
import { formatDateDDMMYY } from './date';

export const PRIVACY_KEY = 'dailybodh_astro_privacy_v1';

/** Keys that hold personal birth / chat data (routed through the active personal store). */
export const PERSONAL_KEYS = [
  'dailybodh_astro_profiles_v1',
  'dailybodh_astro_active_v1',
  'dailybodh_sukhi_report_v1',
  'dailybodh_sukhi_chat_v1',
] as const;

export type PersonalKey = (typeof PERSONAL_KEYS)[number];

export const AUTO_LOCK_OPTIONS = [0, 1, 5, 15, 30] as const;

/** Auto-erase choices in days; 0 = never auto-erase (keep until manual wipe). */
export const RETENTION_OPTIONS = [1, 3, 7, 30, 0] as const;
export type RetentionDays = (typeof RETENTION_OPTIONS)[number];

const DAY_MS = 86400000;

export interface PrivacySettings {
  /** Keep personal data in sessionStorage (cleared when the tab closes). */
  privateMode: boolean;
  /** Wipe personal localStorage data the next time the app opens in a new session. */
  clearOnExit: boolean;
  /** Idle minutes before the PIN lock engages. 0 = only on app open / manual lock. */
  autoLockMinutes: number;
  /** Replace names and birth details in shared text/cards with neutral wording. */
  safeShare: boolean;
  /** Salted hash of the local PIN — never the PIN itself. null when no PIN is set. */
  pinHash: string | null;
  pinSalt: string | null;
  /** Erase personal data after this many days without opening the app. 0 = never. */
  retentionDays: number;
  /** Epoch ms of the last app open / activity; drives the inactivity auto-erase. */
  lastActiveAt: number;
}

export const DEFAULT_PRIVACY: PrivacySettings = {
  privateMode: false,
  clearOnExit: false,
  autoLockMinutes: 5,
  safeShare: true,
  pinHash: null,
  pinSalt: null,
  retentionDays: 3,
  lastActiveAt: 0,
};

/** Short label for a retention chip, e.g. "3 days" / "Never". */
export function retentionOptionLabel(days: number, lang: Lang): string {
  if (days <= 0) return lang === 'hi' ? 'कभी नहीं' : 'Never';
  if (lang === 'hi') return `${days} दिन`;
  return days === 1 ? '1 day' : `${days} days`;
}

/** Home-screen privacy strip copy, e.g. "Saved on this device · auto-erases in 3 days". */
export function retentionText(days: number, lang: Lang): string {
  if (days <= 0) {
    return lang === 'hi' ? 'इसी डिवाइस पर सहेजा · मिटाने तक रहेगा' : 'Saved on this device · until I wipe';
  }
  if (lang === 'hi') {
    return `इसी डिवाइस पर सहेजा · ${days} दिन न खोलने पर अपने-आप मिट जाएगा`;
  }
  return `Saved on this device · auto-erases in ${days} ${days === 1 ? 'day' : 'days'}`;
}

const BOOT_FLAG = 'dailybodh_astro_session_v1';

function ls(): Storage | null {
  try {
    return typeof localStorage !== 'undefined' ? localStorage : null;
  } catch {
    return null;
  }
}

function ss(): Storage | null {
  try {
    return typeof sessionStorage !== 'undefined' ? sessionStorage : null;
  } catch {
    return null;
  }
}

export function isPersonalKey(key: string): key is PersonalKey {
  return (PERSONAL_KEYS as readonly string[]).includes(key);
}

// ---------------------------------------------------------------------------
// Personal store routing (localStorage normally, sessionStorage in Private Session)
// ---------------------------------------------------------------------------

export function loadPrivacySettings(): PrivacySettings {
  try {
    const raw = ls()?.getItem(PRIVACY_KEY);
    if (!raw) return { ...DEFAULT_PRIVACY };
    const parsed = JSON.parse(raw) as Partial<PrivacySettings>;
    const auto = Number(parsed.autoLockMinutes);
    const retention = Number(parsed.retentionDays);
    const lastActive = Number(parsed.lastActiveAt);
    return {
      privateMode: !!parsed.privateMode,
      clearOnExit: !!parsed.clearOnExit,
      autoLockMinutes: (AUTO_LOCK_OPTIONS as readonly number[]).includes(auto)
        ? auto
        : DEFAULT_PRIVACY.autoLockMinutes,
      safeShare: parsed.safeShare !== false,
      pinHash: typeof parsed.pinHash === 'string' && parsed.pinHash ? parsed.pinHash : null,
      pinSalt: typeof parsed.pinSalt === 'string' && parsed.pinSalt ? parsed.pinSalt : null,
      retentionDays: (RETENTION_OPTIONS as readonly number[]).includes(retention)
        ? retention
        : DEFAULT_PRIVACY.retentionDays,
      lastActiveAt: Number.isFinite(lastActive) && lastActive > 0 ? lastActive : 0,
    };
  } catch {
    return { ...DEFAULT_PRIVACY };
  }
}

function writeSettings(next: PrivacySettings): void {
  try {
    ls()?.setItem(PRIVACY_KEY, JSON.stringify(next));
  } catch {}
}

export function isPrivateSession(): boolean {
  return loadPrivacySettings().privateMode;
}

/** The store that currently holds personal data. */
export function personalStore(): Storage | null {
  return isPrivateSession() ? ss() : ls();
}

export function readPersonalItem(key: string): string | null {
  try {
    return personalStore()?.getItem(key) ?? null;
  } catch {
    return null;
  }
}

export function writePersonalItem(key: string, value: string): void {
  try {
    personalStore()?.setItem(key, value);
  } catch {}
}

export function removePersonalItem(key: string): void {
  try {
    personalStore()?.removeItem(key);
  } catch {}
}

function migratePersonalKeys(from: Storage | null, to: Storage | null): number {
  if (!from || !to) return 0;
  let moved = 0;
  for (const key of PERSONAL_KEYS) {
    try {
      const value = from.getItem(key);
      if (value === null) continue;
      to.setItem(key, value);
      from.removeItem(key);
      moved++;
    } catch {}
  }
  return moved;
}

/** Apply a settings patch, moving personal data when Private Session changes. */
export function updatePrivacySettings(
  patch: Partial<
    Pick<PrivacySettings, 'clearOnExit' | 'autoLockMinutes' | 'safeShare' | 'privateMode' | 'retentionDays'>
  >
): PrivacySettings {
  const cur = loadPrivacySettings();
  const wantPrivate = typeof patch.privateMode === 'boolean' ? patch.privateMode : cur.privateMode;
  if (wantPrivate !== cur.privateMode) {
    if (wantPrivate) migratePersonalKeys(ls(), ss());
    else migratePersonalKeys(ss(), ls());
  }
  const auto = patch.autoLockMinutes;
  const retention = patch.retentionDays;
  const next: PrivacySettings = {
    ...cur,
    ...patch,
    privateMode: wantPrivate,
    autoLockMinutes:
      typeof auto === 'number' && (AUTO_LOCK_OPTIONS as readonly number[]).includes(auto)
        ? auto
        : cur.autoLockMinutes,
    retentionDays:
      typeof retention === 'number' && (RETENTION_OPTIONS as readonly number[]).includes(retention)
        ? retention
        : cur.retentionDays,
  };
  writeSettings(next);
  return next;
}

/** Toggle Private Session, moving existing personal data between stores. */
export function setPrivateMode(enabled: boolean): PrivacySettings {
  return updatePrivacySettings({ privateMode: enabled });
}

// ---------------------------------------------------------------------------
// PIN lock — salted, iterated SHA-256 hash stored locally.
// This hides the app UI on this device; it is not disk encryption.
// ---------------------------------------------------------------------------

const SHA256_K = [
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
];

const rotr = (x: number, n: number) => (x >>> n) | (x << (32 - n));

/** Small dependency-free SHA-256 (hex) so tests and offline browsers behave the same. */
export function sha256Hex(message: string): string {
  const data = new TextEncoder().encode(message);
  const bitLen = data.length * 8;
  const paddedLen = (((data.length + 9 + 63) >> 6) << 6) >>> 0;
  const buf = new Uint8Array(paddedLen);
  buf.set(data);
  buf[data.length] = 0x80;
  const view = new DataView(buf.buffer);
  view.setUint32(paddedLen - 8, Math.floor(bitLen / 0x100000000), false);
  view.setUint32(paddedLen - 4, bitLen >>> 0, false);

  let h0 = 0x6a09e667;
  let h1 = 0xbb67ae85;
  let h2 = 0x3c6ef372;
  let h3 = 0xa54ff53a;
  let h4 = 0x510e527f;
  let h5 = 0x9b05688c;
  let h6 = 0x1f83d9ab;
  let h7 = 0x5be0cd19;
  const w = new Uint32Array(64);

  for (let off = 0; off < paddedLen; off += 64) {
    for (let j = 0; j < 16; j++) w[j] = view.getUint32(off + j * 4, false);
    for (let j = 16; j < 64; j++) {
      const s0 = rotr(w[j - 15], 7) ^ rotr(w[j - 15], 18) ^ (w[j - 15] >>> 3);
      const s1 = rotr(w[j - 2], 17) ^ rotr(w[j - 2], 19) ^ (w[j - 2] >>> 10);
      w[j] = (w[j - 16] + s0 + w[j - 7] + s1) >>> 0;
    }
    let a = h0;
    let b = h1;
    let c = h2;
    let d = h3;
    let e = h4;
    let f = h5;
    let g = h6;
    let h = h7;
    for (let j = 0; j < 64; j++) {
      const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const ch = (e & f) ^ (~e & g);
      const t1 = (h + S1 + ch + SHA256_K[j] + w[j]) >>> 0;
      const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const t2 = (S0 + maj) >>> 0;
      h = g;
      g = f;
      f = e;
      e = (d + t1) >>> 0;
      d = c;
      c = b;
      b = a;
      a = (t1 + t2) >>> 0;
    }
    h0 = (h0 + a) >>> 0;
    h1 = (h1 + b) >>> 0;
    h2 = (h2 + c) >>> 0;
    h3 = (h3 + d) >>> 0;
    h4 = (h4 + e) >>> 0;
    h5 = (h5 + f) >>> 0;
    h6 = (h6 + g) >>> 0;
    h7 = (h7 + h) >>> 0;
  }
  return [h0, h1, h2, h3, h4, h5, h6, h7].map((x) => x.toString(16).padStart(8, '0')).join('');
}

const PIN_ROUNDS = 2000;

function pinDigest(pin: string, salt: string): string {
  let h = `${salt}:${pin}`;
  for (let i = 0; i < PIN_ROUNDS; i++) h = sha256Hex(`${salt}:${h}`);
  return h;
}

function randomSalt(): string {
  try {
    const arr = new Uint8Array(16);
    globalThis.crypto.getRandomValues(arr);
    return Array.from(arr, (b) => b.toString(16).padStart(2, '0')).join('');
  } catch {
    return `${Date.now().toString(36)}${Math.random().toString(36).slice(2)}${Math.random().toString(36).slice(2)}`;
  }
}

export function isValidPinFormat(pin: string): boolean {
  return /^\d{4,8}$/.test(pin);
}

/** Set or replace the local PIN. Returns false when the PIN is not 4–8 digits. */
export function setPin(pin: string): boolean {
  if (!isValidPinFormat(pin)) return false;
  const salt = randomSalt();
  const cur = loadPrivacySettings();
  writeSettings({ ...cur, pinSalt: salt, pinHash: pinDigest(pin, salt) });
  return true;
}

export function hasPin(): boolean {
  return !!loadPrivacySettings().pinHash;
}

export function verifyPin(pin: string): boolean {
  const cur = loadPrivacySettings();
  if (!cur.pinHash || !cur.pinSalt) return false;
  if (!/^\d{1,12}$/.test(pin)) return false;
  return pinDigest(pin, cur.pinSalt) === cur.pinHash;
}

export function removePin(): PrivacySettings {
  const cur = loadPrivacySettings();
  const next: PrivacySettings = { ...cur, pinHash: null, pinSalt: null };
  writeSettings(next);
  return next;
}

// ---------------------------------------------------------------------------
// Wipe & clear-on-exit
// ---------------------------------------------------------------------------

/** Erase all personal data and privacy settings from both local and session storage. */
export function wipeAllData(): void {
  const local = ls();
  const session = ss();
  for (const key of PERSONAL_KEYS) {
    try {
      local?.removeItem(key);
      session?.removeItem(key);
    } catch {}
  }
  try {
    local?.removeItem(PRIVACY_KEY);
  } catch {}
}

export interface PrivacyBootResult {
  /** True when stale personal data was erased because retention had expired. */
  autoErased: boolean;
  /** The retention window (days) that was in force for this check. */
  retentionDays: number;
}

/**
 * Run once before the app loads state:
 *  1. Auto-erase personal data when the retention window has elapsed since the
 *     last app open/activity (checked on every open, including old data left
 *     from a previous visit weeks ago).
 *  2. When "clear on exit" is enabled and this is a brand-new browsing session
 *     (no session flag yet), erase personal data left in localStorage.
 *  3. Stamp lastActiveAt so the inactivity clock starts from this open.
 *
 * Privacy settings and the PIN stay in place; only personal keys are erased.
 */
export function bootPrivacy(): PrivacyBootResult {
  const result: PrivacyBootResult = { autoErased: false, retentionDays: DEFAULT_PRIVACY.retentionDays };
  try {
    const now = Date.now();
    const settings = loadPrivacySettings();
    result.retentionDays = settings.retentionDays;
    const local = ls();
    const session = ss();
    const newSession = !!session && session.getItem(BOOT_FLAG) !== '1';

    if (
      settings.retentionDays > 0 &&
      settings.lastActiveAt > 0 &&
      now - settings.lastActiveAt >= settings.retentionDays * DAY_MS
    ) {
      for (const key of PERSONAL_KEYS) {
        try {
          local?.removeItem(key);
        } catch {}
        try {
          session?.removeItem(key);
        } catch {}
      }
      result.autoErased = true;
    }

    if (newSession && settings.clearOnExit && !settings.privateMode) {
      for (const key of PERSONAL_KEYS) {
        try {
          local?.removeItem(key);
        } catch {}
      }
    }
    try {
      session?.setItem(BOOT_FLAG, '1');
    } catch {}

    // Start a fresh inactivity window from this open, keeping any prior
    // privacy preferences (PIN, retention choice, safe share, etc.).
    writeSettings({ ...settings, lastActiveAt: now });
  } catch {}
  return result;
}

/**
 * Refresh lastActiveAt while the app is in use (throttled to one write per
 * minute by the stored timestamp). Keeps long-running tabs from looking idle.
 */
export function touchActivity(now = Date.now()): PrivacySettings {
  const cur = loadPrivacySettings();
  if (cur.lastActiveAt > 0 && now - cur.lastActiveAt >= 0 && now - cur.lastActiveAt < 60000) {
    return cur;
  }
  const next: PrivacySettings = { ...cur, lastActiveAt: now };
  writeSettings(next);
  return next;
}

// ---------------------------------------------------------------------------
// Privacy-safe share text
// ---------------------------------------------------------------------------

/** Replace occurrences of the user's name with neutral wording for shared text. */
export function redactShareText(text: string, name: string, lang: Lang): string {
  const clean = (name || '').trim();
  if (clean.length < 2) return text;
  const escaped = clean.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const replacement = lang === 'hi' ? 'मैं' : 'Me';
  return text.replace(new RegExp(escaped, 'gi'), replacement);
}

/**
 * Identity shown on downloadable story cards (e.g. the Numerology PNG).
 * With safe sharing enabled the name is replaced by "Me"/"मैं" and the birth
 * date line is hidden, so a forwarded card does not reveal who it belongs to.
 */
export function shareCardIdentity(
  name: string,
  birthDate: string,
  safeShare: boolean,
  lang: Lang
): { name: string; birthLine: string } {
  if (!safeShare) {
    return { name, birthLine: `DOB: ${formatDateDDMMYY(birthDate)}` };
  }
  return {
    name: lang === 'hi' ? 'मैं' : 'Me',
    birthLine: lang === 'hi' ? 'जन्म विवरण छिपा है' : 'Birth details hidden',
  };
}

export function privacySummaryForTests(): string[] {
  return [...PERSONAL_KEYS, PRIVACY_KEY];
}
