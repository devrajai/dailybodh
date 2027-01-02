import type { BirthProfile, Lang } from './types';
import {
  PERSONAL_KEYS,
  PRIVACY_KEY,
  isPersonalKey,
  personalStore,
  readPersonalItem,
  writePersonalItem,
} from './privacy';

const PROFILES_KEY = 'dailybodh_astro_profiles_v1';
const ACTIVE_PROFILE_KEY = 'dailybodh_astro_active_v1';
const LANG_KEY = 'dailybodh_astro_lang_v1';
const THEME_KEY = 'dailybodh_astro_theme_v1';

export const DEFAULT_PROFILE: BirthProfile = {
  id: 'default-demo',
  name: 'Guest',
  date: '1996-08-15',
  time: '09:30',
  cityName: 'New Delhi',
  lat: 28.6139,
  lon: 77.209,
  tzOffsetMin: 330,
  gender: 'male',
  ayanamsa: 'lahiri',
  createdAt: new Date().toISOString(),
};

export function loadProfiles(): BirthProfile[] {
  try {
    const raw = readPersonalItem(PROFILES_KEY);
    if (!raw) return [DEFAULT_PROFILE];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    return [DEFAULT_PROFILE];
  } catch {
    return [DEFAULT_PROFILE];
  }
}

export function saveProfiles(profiles: BirthProfile[]): void {
  writePersonalItem(PROFILES_KEY, JSON.stringify(profiles));
}

export function loadActiveProfileId(): string {
  try {
    return readPersonalItem(ACTIVE_PROFILE_KEY) || DEFAULT_PROFILE.id;
  } catch {
    return DEFAULT_PROFILE.id;
  }
}

export function saveActiveProfileId(id: string): void {
  writePersonalItem(ACTIVE_PROFILE_KEY, id);
}

export function loadLang(): Lang {
  try {
    const l = localStorage.getItem(LANG_KEY);
    return l === 'hi' ? 'hi' : 'en';
  } catch {
    return 'en';
  }
}

export function saveLang(lang: Lang): void {
  try {
    localStorage.setItem(LANG_KEY, lang);
  } catch {}
}

export function loadTheme(): 'light' | 'dark' {
  try {
    const t = localStorage.getItem(THEME_KEY);
    return t === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

export function saveTheme(theme: 'light' | 'dark'): void {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {}
}

// ---------------------------------------------------------------------------
// Full offline backup: every key this app owns (profiles, saved Sukhi report,
// Sukhi Sathi chat, language & theme). Everything is exported as one JSON file
// and restored locally — nothing is uploaded anywhere. In Private Session mode
// the personal keys are read from sessionStorage, where they actually live.
// The local PIN / privacy settings file is intentionally never exported.
// ---------------------------------------------------------------------------
export const FULL_BACKUP_APP = 'dailybodh-astro';
const BACKUP_PREFIXES = ['dailybodh_astro_', 'dailybodh_sukhi_'];

export interface FullBackup {
  app: typeof FULL_BACKUP_APP;
  version: 1;
  exportedAt: string;
  data: Record<string, string>;
}

function isBackupKey(key: string): boolean {
  return BACKUP_PREFIXES.some((p) => key.startsWith(p)) && key !== PRIVACY_KEY;
}

export function backupKeysForTests(): string[] {
  return [PROFILES_KEY, ACTIVE_PROFILE_KEY, LANG_KEY, THEME_KEY];
}

export function exportFullBackup(): FullBackup {
  const data: Record<string, string> = {};
  try {
    // Settings (language, theme) + any non-personal app keys.
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key || !isBackupKey(key) || isPersonalKey(key)) continue;
      const value = localStorage.getItem(key);
      if (typeof value === 'string') data[key] = value;
    }
  } catch {}
  // Personal keys come from whichever store currently holds them. Normally that
  // is localStorage; in Private Session it is sessionStorage.
  const store = personalStore();
  try {
    for (const key of PERSONAL_KEYS) {
      const value = store?.getItem(key);
      if (typeof value === 'string') data[key] = value;
    }
  } catch {}
  return {
    app: FULL_BACKUP_APP,
    version: 1,
    exportedAt: new Date().toISOString(),
    data,
  };
}

export function parseFullBackup(raw: string): { ok: true; backup: FullBackup } | { ok: false; error: string } {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { ok: false, error: 'invalid-json' };
  }
  if (!parsed || typeof parsed !== 'object') return { ok: false, error: 'invalid-format' };
  const obj = parsed as Partial<FullBackup>;
  if (obj.app !== FULL_BACKUP_APP || !obj.data || typeof obj.data !== 'object' || Array.isArray(obj.data)) {
    return { ok: false, error: 'invalid-format' };
  }
  const entries = Object.entries(obj.data);
  if (entries.length === 0) return { ok: false, error: 'empty' };
  for (const [key, value] of entries) {
    if (!isBackupKey(key) || typeof value !== 'string') return { ok: false, error: 'invalid-format' };
  }
  return {
    ok: true,
    backup: {
      app: FULL_BACKUP_APP,
      version: 1,
      exportedAt: typeof obj.exportedAt === 'string' ? obj.exportedAt : '',
      data: obj.data as Record<string, string>,
    },
  };
}

export function restoreFullBackup(backup: FullBackup): number {
  let count = 0;
  try {
    for (const [key, value] of Object.entries(backup.data)) {
      if (!isBackupKey(key) || typeof value !== 'string') continue;
      if (isPersonalKey(key)) {
        writePersonalItem(key, value);
      } else {
        localStorage.setItem(key, value);
      }
      count++;
    }
  } catch {}
  return count;
}
