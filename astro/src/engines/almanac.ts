// Offline almanac data: festivals & observances (2026-2031) and the daily
// Moon-sign rashifal (2026-2028), both derived from the canonical generated
// datasets in docs/data by scripts/prepare-data.mjs. English + Hindi.
import festivalsData from '../data/festivals.json';
import rashifalLang from '../data/rashifal-lang.json';
import { shiftDateStr } from './date';
import type { Lang } from './types';

// ---------------------------------------------------------------------------
// Festivals & observances
// ---------------------------------------------------------------------------
export interface Festival {
  d: string; // YYYY-MM-DD
  n: string; // name (proper nouns are kept as-is; kind label is localised)
  k: string; // kind
}

const FESTIVALS: Festival[] = (festivalsData.festivals as Festival[]).slice().sort((a, b) => a.d.localeCompare(b.d));
export const FESTIVAL_RANGE = { from: festivalsData.from, to: festivalsData.to, location: festivalsData.location };

export function festivalsOn(dateStr: string): Festival[] {
  return FESTIVALS.filter((f) => f.d === dateStr);
}

/** Festivals strictly after dateStr and within `days` days, soonest first. */
export function upcomingFestivals(dateStr: string, days = 31, limit = 8): Festival[] {
  const endStr = shiftDateStr(dateStr, days);
  return FESTIVALS.filter((f) => f.d > dateStr && f.d <= endStr).slice(0, limit);
}

/** All festivals in a calendar month (YYYY-MM prefix), soonest first. */
export function festivalsInMonth(monthPrefix: string): Festival[] {
  return FESTIVALS.filter((f) => f.d.startsWith(monthPrefix));
}

export function festivalKindLabel(kind: string, lang: Lang): string {
  const labels: Record<string, { en: string; hi: string }> = {
    festival: { en: 'Festival', hi: 'पर्व' },
    observance: { en: 'Observance', hi: 'अवसर' },
    national: { en: 'National Day', hi: 'राष्ट्रीय दिवस' },
    'derived from panchang': { en: 'Panchang', hi: 'पंचांग आधारित' },
  };
  const label = labels[kind] || { en: 'Festival', hi: 'पर्व' };
  return lang === 'hi' ? label.hi : label.en;
}

// ---------------------------------------------------------------------------
// Daily rashifal (Moon-sign transit weather)
// ---------------------------------------------------------------------------
export const RASHIFAL_BANDS = ['Excellent', 'Good', 'Average', 'Mixed', 'Challenging'] as const;
export type RashifalBand = (typeof RASHIFAL_BANDS)[number];

// [score, bandIndex, englishHeadline, favourablePlanetsCsv, cautionPlanetsCsv]
type CompactEntry = [number, number, string, string, string];

export interface RashifalYear {
  year: number;
  bands: readonly string[];
  days: Record<string, CompactEntry[]>;
}

export interface DailyRashifal {
  score: number; // roughly -3 .. 10
  band: RashifalBand;
  bandText: string;
  headline: string; // localised headline
  favourable: string[]; // localised planet names
  caution: string[]; // localised planet (+ transit house) strings
}

const RASHI_NAMES_EN = [
  'Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo',
  'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces',
];

const yearCache = new Map<number, Promise<RashifalYear | null>>();

/** Lazily fetch one year of compact daily rashifal (bundled in public/data, SW-cached). */
export function loadRashifalYear(year: number): Promise<RashifalYear | null> {
  const cached = yearCache.get(year);
  if (cached) return cached;
  const promise = fetch(`${import.meta.env.BASE_URL}data/rashifal/${year}.json`)
    .then((res) => (res.ok ? (res.json() as Promise<RashifalYear>) : null))
    .catch(() => null)
    .then((data) => {
      if (!data || !data.days) {
        yearCache.delete(year);
        return null;
      }
      return data;
    });
  yearCache.set(year, promise);
  return promise;
}

const HI = rashifalLang as {
  templates: Record<string, string>;
  bands: Record<string, string>;
  planets: Record<string, string>;
  house: string;
  signs: Record<string, string>;
};

export function rashiName(rashiIdx: number, lang: Lang): string {
  const en = RASHI_NAMES_EN[rashiIdx] || '';
  if (lang === 'hi') return HI.signs[en] || en;
  return en;
}

function planetHi(name: string): string {
  return HI.planets[name] || name;
}

/** Translate a planet reference like "Moon" or "Mars (5th)" to Hindi. */
function planetRefHi(ref: string): string {
  const m = /^([A-Za-z]+)\s*\((\d+)(?:st|nd|rd|th)\)$/.exec(ref.trim());
  if (m) return `${planetHi(m[1])} (${m[2]} ${HI.house})`;
  return planetHi(ref.trim());
}

/** Translate the generated headline, e.g. "A supportive day (Moon, Mercury)". */
export function translateRashifalHeadline(text: string): string {
  const open = text.indexOf(' (');
  if (open < 0) return HI.templates[text.trim()] || text;
  const head = text.slice(0, open).trim();
  const body = text.slice(open + 2, text.lastIndexOf(')'));
  const tpl = HI.templates[head] || head;
  const parts = body
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
    .map(planetRefHi);
  return parts.length ? `${tpl} (${parts.join(', ')})` : tpl;
}

/**
 * Daily rashifal for one Moon sign (rashi 0 = Aries .. 11 = Pisces).
 * Returns null when the date is outside the shipped range or unknown.
 */
export function getDailyRashifal(
  yearData: RashifalYear | null,
  dateStr: string,
  rashiIdx: number,
  lang: Lang
): DailyRashifal | null {
  if (!yearData) return null;
  const row = yearData.days[dateStr];
  if (!row || rashiIdx < 0 || rashiIdx > 11) return null;
  const entry = row[rashiIdx];
  if (!entry) return null;
  const [score, bandIdx, headlineEn, favCsv, cautCsv] = entry;
  const band = (RASHIFAL_BANDS[bandIdx] || 'Average') as RashifalBand;
  const fav = favCsv ? favCsv.split(',').filter(Boolean) : [];
  const caut = cautCsv ? cautCsv.split(',').filter(Boolean) : [];
  const isHi = lang === 'hi';
  return {
    score,
    band,
    bandText: isHi ? HI.bands[band] || band : band,
    headline: isHi ? translateRashifalHeadline(headlineEn) : headlineEn,
    favourable: isHi ? fav.map(planetHi) : fav,
    caution: isHi ? caut.map(planetRefHi) : caut,
  };
}

/** Rashifal range shipped with the current build (2026-2028). */
export const RASHIFAL_YEARS = [2026, 2027, 2028];
