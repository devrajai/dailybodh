import type { BirthProfile, Lang } from './types';

const PROFILES_KEY = 'dailybodh_astro_profiles_v1';
const ACTIVE_PROFILE_KEY = 'dailybodh_astro_active_v1';
const LANG_KEY = 'dailybodh_astro_lang_v1';
const THEME_KEY = 'dailybodh_astro_theme_v1';

export const DEFAULT_PROFILE: BirthProfile = {
  id: 'default-demo',
  name: 'Aarav Sharma',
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
    const raw = localStorage.getItem(PROFILES_KEY);
    if (!raw) return [DEFAULT_PROFILE];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    return [DEFAULT_PROFILE];
  } catch {
    return [DEFAULT_PROFILE];
  }
}

export function saveProfiles(profiles: BirthProfile[]): void {
  try {
    localStorage.setItem(PROFILES_KEY, JSON.stringify(profiles));
  } catch {
    // ignore storage quota errors
  }
}

export function loadActiveProfileId(): string {
  try {
    return localStorage.getItem(ACTIVE_PROFILE_KEY) || DEFAULT_PROFILE.id;
  } catch {
    return DEFAULT_PROFILE.id;
  }
}

export function saveActiveProfileId(id: string): void {
  try {
    localStorage.setItem(ACTIVE_PROFILE_KEY, id);
  } catch {}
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
