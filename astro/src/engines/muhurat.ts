// Offline Muhurat finder: scans the next few weeks with the same local
// astronomy as the daily Panchang and ranks days + daytime windows for a
// purpose. Traditional guidance only — no server, no API, no guarantees.
import { NAKSHATRAS, PANCHANG_YOGAS, calculatePanchang, type PanchangData } from './vedic';
import { localDateStr, shiftDateStr } from './date';
import type { BiText } from './types';

export type MuhuratPurpose =
  | 'general'
  | 'marriage'
  | 'grihaPravesh'
  | 'business'
  | 'travel'
  | 'education'
  | 'vehicle';

export interface MuhuratPurposeDef {
  id: MuhuratPurpose;
  label: BiText;
  hint: BiText;
  /** Allowed weekdays (0 = Sunday … 6 = Saturday). */
  weekdays: number[];
  /** Preferred tithi numbers within a paksha (1..15). */
  tithis: number[];
  /** Preferred nakshatra indices (0..26). */
  nakshatras: number[];
}

const CORE_TITHIS = [2, 3, 5, 7, 10, 11, 12, 13];
const FAVOURABLE_WEEKDAYS = [1, 3, 4, 5]; // Mon, Wed, Thu, Fri

export const MUHURAT_PURPOSES: MuhuratPurposeDef[] = [
  {
    id: 'general',
    label: { en: 'General auspicious start', hi: 'सामान्य शुभ आरंभ' },
    hint: {
      en: 'New work, first day, signing, puja or any important beginning.',
      hi: 'नया कार्य, पहला दिन, हस्ताक्षर, पूजा या कोई महत्वपूर्ण शुरुआत।',
    },
    weekdays: FAVOURABLE_WEEKDAYS,
    tithis: [1, 2, 3, 5, 6, 7, 10, 11, 12, 13],
    nakshatras: [0, 3, 4, 6, 7, 11, 12, 13, 14, 16, 20, 21, 22, 25, 26],
  },
  {
    id: 'marriage',
    label: { en: 'Marriage / engagement', hi: 'विवाह / सगाई' },
    hint: {
      en: 'Wedding, engagement, roka or fixing a marriage date.',
      hi: 'विवाह, सगाई, रोका या विवाह तिथि तय करना।',
    },
    weekdays: FAVOURABLE_WEEKDAYS,
    tithis: CORE_TITHIS,
    nakshatras: [3, 4, 11, 12, 14, 16, 20, 21, 25, 26],
  },
  {
    id: 'grihaPravesh',
    label: { en: 'Griha Pravesh (new home)', hi: 'गृह प्रवेश (नया घर)' },
    hint: {
      en: 'First entry into a new house or starting house construction.',
      hi: 'नए घर में पहला प्रवेश या गृह निर्माण की शुरुआत।',
    },
    weekdays: FAVOURABLE_WEEKDAYS,
    tithis: CORE_TITHIS,
    nakshatras: [3, 4, 6, 7, 11, 12, 14, 16, 20, 21, 22, 25, 26],
  },
  {
    id: 'business',
    label: { en: 'Business / shop opening', hi: 'व्यापार / दुकान खोलना' },
    hint: {
      en: 'Opening a shop or office, new venture, first sale or partnership.',
      hi: 'दुकान या ऑफिस खोलना, नया उद्यम, पहली बिक्री या साझेदारी।',
    },
    weekdays: FAVOURABLE_WEEKDAYS,
    tithis: CORE_TITHIS,
    nakshatras: [0, 3, 6, 7, 11, 12, 13, 14, 16, 20, 21, 22, 25, 26],
  },
  {
    id: 'travel',
    label: { en: 'Travel / journey', hi: 'यात्रा' },
    hint: {
      en: 'Starting a journey, moving to a new city or an important trip.',
      hi: 'यात्रा आरंभ, नए शहर में जाना या महत्वपूर्ण सफर।',
    },
    weekdays: FAVOURABLE_WEEKDAYS,
    tithis: CORE_TITHIS,
    nakshatras: [0, 4, 6, 7, 11, 12, 13, 14, 16, 21, 22, 26],
  },
  {
    id: 'education',
    label: { en: 'Education / learning', hi: 'शिक्षा / विद्यारंभ' },
    hint: {
      en: 'Admission, first lesson, exam form, vidyarambha or new course.',
      hi: 'प्रवेश, पहला पाठ, परीक्षा फॉर्म, विद्यारंभ या नया कोर्स।',
    },
    weekdays: FAVOURABLE_WEEKDAYS,
    tithis: CORE_TITHIS,
    nakshatras: [0, 3, 4, 6, 7, 11, 12, 14, 16, 20, 21, 25, 26],
  },
  {
    id: 'vehicle',
    label: { en: 'Vehicle purchase', hi: 'वाहन खरीद' },
    hint: {
      en: 'Buying a car, two-wheeler or taking delivery of a vehicle.',
      hi: 'कार, दोपहिया खरीदना या वाहन की डिलीवरी लेना।',
    },
    weekdays: FAVOURABLE_WEEKDAYS,
    tithis: CORE_TITHIS,
    nakshatras: [3, 4, 6, 7, 11, 12, 13, 14, 16, 20, 21, 22, 25, 26],
  },
];

/** Nakshatras classically avoided for new beginnings. */
export const FORBIDDEN_NAKSHATRAS = [1, 2, 5, 8, 10, 17, 18, 19, 24];

const RIKTA_TITHIS = [4, 9, 14];

export type MuhuratTier = 'best' | 'good' | 'consider';

export interface MuhuratWindow {
  start: Date;
  end: Date;
  /** Choghadiya name or Abhijit. */
  label: BiText;
  source: 'choghadiya' | 'abhijit';
  quality: 'best' | 'good';
  overlapsYamaganda: boolean;
  overlapsGulika: boolean;
}

export interface MuhuratDayResult {
  dateStr: string;
  weekday: BiText;
  weekdayIndex: number;
  tithiName: BiText;
  tithiIndex: number;
  paksha: BiText;
  nakshatraName: BiText;
  nakshatraIndex: number;
  yogaName: BiText;
  yogaGood: boolean;
  panchak: boolean;
  score: number;
  tier: MuhuratTier;
  reasons: BiText[];
  cautions: BiText[];
  windows: MuhuratWindow[];
  sunrise: Date;
  sunset: Date;
  rahuKaal: { start: Date; end: Date };
}

export interface MuhuratSearchResult {
  purpose: MuhuratPurpose;
  startDate: string;
  daysScanned: number;
  results: MuhuratDayResult[];
}

export interface MuhuratSearchInput {
  purpose: MuhuratPurpose;
  lat: number;
  lon: number;
  tzOffsetMin: number;
  cityName: string;
  /** First day to scan; defaults to today in the city's time zone. */
  startDateStr?: string;
  /** Used only to derive today when startDateStr is omitted. */
  now?: Date;
  /** Number of days to scan (default 21, capped at 45). */
  days?: number;
}

const MIN_WINDOW_MS = 15 * 60000;
const overlap = (aStart: number, aEnd: number, bStart: number, bEnd: number) =>
  Math.max(0, Math.min(aEnd, bEnd) - Math.max(aStart, bStart));
const overlaps = (aStart: number, aEnd: number, bStart: number, bEnd: number) =>
  aStart < bEnd && bStart < aEnd;

function subtractInterval(start: Date, end: Date, cutStart: Date, cutEnd: Date): Array<{ start: Date; end: Date }> {
  const s = start.getTime();
  const e = end.getTime();
  const cs = cutStart.getTime();
  const ce = cutEnd.getTime();
  if (!overlaps(s, e, cs, ce)) return [{ start, end }];
  const out: Array<{ start: Date; end: Date }> = [];
  if (cs > s) out.push({ start, end: new Date(Math.min(cs, e)) });
  if (ce < e) out.push({ start: new Date(Math.max(ce, s)), end });
  return out.filter((x) => x.end.getTime() - x.start.getTime() >= MIN_WINDOW_MS);
}

/**
 * Daytime windows from good Choghadiya slots plus Abhijit, with Rahu Kaal
 * cut out. Yamaganda/Gulika overlaps are kept but flagged and down-ranked.
 */
export function findDayWindows(panchang: PanchangData): MuhuratWindow[] {
  const windows: MuhuratWindow[] = [];
  const yStart = panchang.yamaganda.start.getTime();
  const yEnd = panchang.yamaganda.end.getTime();
  const gStart = panchang.gulikaKaal.start.getTime();
  const gEnd = panchang.gulikaKaal.end.getTime();

  const add = (
    start: Date,
    end: Date,
    label: BiText,
    source: MuhuratWindow['source'],
    quality: MuhuratWindow['quality']
  ) => {
    const pieces = subtractInterval(start, end, panchang.rahuKaal.start, panchang.rahuKaal.end);
    for (const piece of pieces) {
      windows.push({
        start: piece.start,
        end: piece.end,
        label,
        source,
        quality,
        overlapsYamaganda: overlaps(piece.start.getTime(), piece.end.getTime(), yStart, yEnd),
        overlapsGulika: overlaps(piece.start.getTime(), piece.end.getTime(), gStart, gEnd),
      });
    }
  };

  for (const slot of panchang.dayChoghadiya) {
    if (slot.quality === 'best' || slot.quality === 'good') {
      add(slot.start, slot.end, slot.name, 'choghadiya', slot.quality);
    }
  }

  // Abhijit: dropped if it touches Rahu Kaal, and traditionally skipped on Wednesday.
  const weekdayIndex = weekdayOf(panchang);
  const abhijitHitsRahu = overlaps(
    panchang.abhijit.start.getTime(),
    panchang.abhijit.end.getTime(),
    panchang.rahuKaal.start.getTime(),
    panchang.rahuKaal.end.getTime()
  );
  if (weekdayIndex !== 3 && !abhijitHitsRahu) {
    add(panchang.abhijit.start, panchang.abhijit.end, { en: 'Abhijit', hi: 'अभिजीत' }, 'abhijit', 'best');
  }

  const scoreOf = (w: MuhuratWindow) =>
    (w.quality === 'best' ? 16 : 10) - (w.overlapsYamaganda ? 7 : 0) - (w.overlapsGulika ? 4 : 0);

  windows.sort((a, b) => scoreOf(b) - scoreOf(a) || a.start.getTime() - b.start.getTime());
  return windows;
}

/** Weekday index (0 = Sunday) for the civil day the panchang was computed for. */
function weekdayOf(panchang: PanchangData): number {
  const en = panchang.weekday.en;
  const names = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  return Math.max(0, names.findIndex((n) => en.startsWith(n)));
}

function tierOf(score: number): MuhuratTier {
  if (score >= 85) return 'best';
  if (score >= 60) return 'good';
  return 'consider';
}

interface ScoredDay {
  result: MuhuratDayResult;
  strict: boolean;
  relaxed: boolean;
  loose: boolean;
  fallback: boolean;
}

function scoreDay(
  panchang: PanchangData,
  dateStr: string,
  def: MuhuratPurposeDef,
  weekdayIndex: number,
  windows: MuhuratWindow[]
): MuhuratDayResult {
  const within = ((panchang.tithiIndex - 1) % 15) + 1;
  const isShukla = panchang.tithiIndex <= 15;
  const weekdayAllowed = def.weekdays.includes(weekdayIndex);
  const tithiAllowed = def.tithis.includes(within) && panchang.tithiIndex !== 30;
  const nakshatraPick = def.nakshatras.includes(panchang.nakshatraIndex);
  const forbiddenNak = FORBIDDEN_NAKSHATRAS.includes(panchang.nakshatraIndex);
  const rikta = RIKTA_TITHIS.includes(within) || panchang.tithiIndex === 30;

  let score = 0;
  if (weekdayAllowed) score += 30;
  score += tithiAllowed ? 25 : rikta ? -30 : -10;
  score += nakshatraPick ? 30 : forbiddenNak ? -20 : -5;
  score += panchang.yogaGood ? 12 : -18;
  if (panchang.panchak) score -= 25;
  if (isShukla) score += 6;
  score = Math.max(0, score);

  const nakshatra = NAKSHATRAS[panchang.nakshatraIndex];
  const yoga = PANCHANG_YOGAS[panchang.yogaIndex];
  const weekdayNames: Array<{ en: string; hi: string }> = [
    { en: 'Sunday', hi: 'रविवार' },
    { en: 'Monday', hi: 'सोमवार' },
    { en: 'Tuesday', hi: 'मंगलवार' },
    { en: 'Wednesday', hi: 'बुधवार' },
    { en: 'Thursday', hi: 'गुरुवार' },
    { en: 'Friday', hi: 'शुक्रवार' },
    { en: 'Saturday', hi: 'शनिवार' },
  ];

  const reasons: BiText[] = [];
  const cautions: BiText[] = [];

  if (weekdayAllowed) {
    reasons.push({
      en: `${weekdayNames[weekdayIndex].en} is counted among the favourable weekdays for this purpose.`,
      hi: `${weekdayNames[weekdayIndex].hi} इस कार्य के लिए शुभ वारों में गिना जाता है।`,
    });
  } else {
    cautions.push({
      en: `${weekdayNames[weekdayIndex].en} is not a classical first choice for this purpose.`,
      hi: `${weekdayNames[weekdayIndex].hi} इस कार्य के लिए परंपरागत रूप से प्रथम पसंद नहीं है।`,
    });
  }
  if (tithiAllowed) {
    reasons.push({
      en: `Tithi ${panchang.tithiName.en} (${panchang.paksha.en}) is supportive.`,
      hi: `${panchang.paksha.hi} की ${panchang.tithiName.hi} तिथि अनुकूल है।`,
    });
  } else if (rikta) {
    cautions.push({
      en: `Tithi ${panchang.tithiName.en} is a Rikta / Amavasya tithi — traditionally avoided for new starts.`,
      hi: `${panchang.tithiName.hi} तिथि रिक्त / अमावस्या है — नई शुरुआत में परंपरा से बचा जाता है।`,
    });
  } else {
    cautions.push({
      en: `Tithi ${panchang.tithiName.en} is outside the usual list for this purpose.`,
      hi: `${panchang.tithiName.hi} तिथि इस कार्य की सामान्य सूची से बाहर है।`,
    });
  }
  if (nakshatraPick) {
    reasons.push({
      en: `${nakshatra.en} nakshatra is a classical pick for this purpose.`,
      hi: `${nakshatra.hi} नक्षत्र इस कार्य के लिए शास्त्रीय चयन है।`,
    });
  } else if (forbiddenNak) {
    cautions.push({
      en: `${nakshatra.en} nakshatra is traditionally avoided for new beginnings.`,
      hi: `${nakshatra.hi} नक्षत्र नई शुरुआत में परंपरा से वर्जित माना जाता है।`,
    });
  } else {
    cautions.push({
      en: `${nakshatra.en} nakshatra is not a usual pick for this purpose.`,
      hi: `${nakshatra.hi} नक्षत्र इस कार्य का सामान्य चयन नहीं है।`,
    });
  }
  if (panchang.yogaGood) {
    reasons.push({
      en: `Yoga ${yoga.en} is auspicious.`,
      hi: `${yoga.hi} योग शुभ है।`,
    });
  } else {
    cautions.push({
      en: `Yoga ${yoga.en} is traditionally avoided.`,
      hi: `${yoga.hi} योग परंपरा में वर्जित है।`,
    });
  }
  if (panchang.panchak) {
    cautions.push({
      en: 'Panchak is running — traditionally avoided for new beginnings.',
      hi: 'पंचक चल रहा है — नई शुरुआत में परंपरा से बचा जाता है।',
    });
  }
  if (isShukla) {
    reasons.push({ en: 'Shukla Paksha (waxing Moon).', hi: 'शुक्ल पक्ष (बढ़ता चंद्रमा)।' });
  }
  if (windows.some((w) => w.overlapsYamaganda)) {
    cautions.push({
      en: 'One shown window overlaps Yamaganda — prefer the cleaner window.',
      hi: 'दिखाई गई एक अवधि यमगण्ड से टकराती है — साफ़ अवधि को प्राथमिकता दें।',
    });
  }
  if (windows.some((w) => w.overlapsGulika)) {
    cautions.push({
      en: 'One shown window overlaps Gulika Kaal — prefer the cleaner window.',
      hi: 'दिखाई गई एक अवधि गुलिक काल से टकराती है — साफ़ अवधि को प्राथमिकता दें।',
    });
  }

  return {
    dateStr,
    weekday: panchang.weekday,
    weekdayIndex,
    tithiName: panchang.tithiName,
    tithiIndex: panchang.tithiIndex,
    paksha: panchang.paksha,
    nakshatraName: { en: nakshatra.en, hi: nakshatra.hi },
    nakshatraIndex: panchang.nakshatraIndex,
    yogaName: { en: yoga.en, hi: yoga.hi },
    yogaGood: panchang.yogaGood,
    panchak: panchang.panchak,
    score,
    tier: tierOf(score),
    reasons,
    cautions,
    windows,
    sunrise: panchang.sunrise,
    sunset: panchang.sunset,
    rahuKaal: panchang.rahuKaal,
  };
}

/**
 * Scan the next `days` days for a purpose and return the best ranked days.
 * Runs fully locally with astronomy-engine — no network.
 */
export function findMuhurats(input: MuhuratSearchInput): MuhuratSearchResult {
  const def = MUHURAT_PURPOSES.find((p) => p.id === input.purpose) || MUHURAT_PURPOSES[0];
  const days = Math.max(1, Math.min(45, Math.floor(input.days ?? 21)));
  const startDate = input.startDateStr || localDateStr(input.now ?? new Date(), input.tzOffsetMin);
  const scored: ScoredDay[] = [];

  for (let i = 0; i < days; i++) {
    const dateStr = shiftDateStr(startDate, i);
    const panchang = calculatePanchang(dateStr, input.lat, input.lon, input.tzOffsetMin, input.cityName);
    const weekdayIndex = weekdayOf(panchang);
    const windows = findDayWindows(panchang);
    if (windows.length === 0) continue;

    const result = scoreDay(panchang, dateStr, def, weekdayIndex, windows);
    const weekdayAllowed = def.weekdays.includes(weekdayIndex);
    const within = ((panchang.tithiIndex - 1) % 15) + 1;
    const tithiAllowed = def.tithis.includes(within) && panchang.tithiIndex !== 30;
    const nakshatraPick = def.nakshatras.includes(panchang.nakshatraIndex);
    const notPanchak = !panchang.panchak;

    scored.push({
      result,
      strict: weekdayAllowed && tithiAllowed && nakshatraPick && notPanchak,
      relaxed: weekdayAllowed && tithiAllowed && notPanchak,
      loose: weekdayAllowed && tithiAllowed,
      fallback: weekdayAllowed && notPanchak,
    });
  }

  const pick = (pred: (d: ScoredDay) => boolean) =>
    scored.filter(pred).sort((a, b) => b.result.score - a.result.score || a.result.dateStr.localeCompare(b.result.dateStr));

  const strict = pick((d) => d.strict);
  let chosen: ScoredDay[];
  if (strict.length >= 2) {
    chosen = strict;
  } else {
    const relaxed = pick((d) => d.relaxed);
    if (relaxed.length >= 1) chosen = relaxed;
    else {
      const loose = pick((d) => d.loose);
      if (loose.length >= 1) chosen = loose;
      else chosen = pick((d) => d.fallback);
    }
  }

  const results = chosen.slice(0, 6).map((d) => ({
    ...d.result,
    windows: d.result.windows.slice(0, 3),
  }));

  return { purpose: def.id, startDate, daysScanned: days, results };
}

/** Human-friendly label for a window's quality/source chips. */
export function windowNote(w: MuhuratWindow): BiText {
  if (w.source === 'abhijit') {
    return { en: 'Abhijit muhurat', hi: 'अभिजीत मुहूर्त' };
  }
  return w.quality === 'best'
    ? { en: `${w.label.en} Choghadiya (best)`, hi: `${w.label.hi} चौघड़िया (श्रेष्ठ)` }
    : { en: `${w.label.en} Choghadiya (good)`, hi: `${w.label.hi} चौघड़िया (शुभ)` };
}
