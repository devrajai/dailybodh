import * as Astronomy from 'astronomy-engine';
import type { AyanamsaType, BiText, BirthProfile, PlanetKey } from './types';

export const RASHIS: Array<{
  index: number;
  en: string;
  sanskrit: string;
  hi: string;
  symbol: string;
  lord: PlanetKey;
  element: BiText;
}> = [
  { index: 0, en: 'Aries', sanskrit: 'Mesha', hi: 'मेष', symbol: '♈', lord: 'Mars', element: { en: 'Fire', hi: 'अग्नि' } },
  { index: 1, en: 'Taurus', sanskrit: 'Vrishabha', hi: 'वृषभ', symbol: '♉', lord: 'Venus', element: { en: 'Earth', hi: 'पृथ्वी' } },
  { index: 2, en: 'Gemini', sanskrit: 'Mithuna', hi: 'मिथुन', symbol: '♊', lord: 'Mercury', element: { en: 'Air', hi: 'वायु' } },
  { index: 3, en: 'Cancer', sanskrit: 'Karka', hi: 'कर्क', symbol: '♋', lord: 'Moon', element: { en: 'Water', hi: 'जल' } },
  { index: 4, en: 'Leo', sanskrit: 'Simha', hi: 'सिंह', symbol: '♌', lord: 'Sun', element: { en: 'Fire', hi: 'अग्नि' } },
  { index: 5, en: 'Virgo', sanskrit: 'Kanya', hi: 'कन्या', symbol: '♍', lord: 'Mercury', element: { en: 'Earth', hi: 'पृथ्वी' } },
  { index: 6, en: 'Libra', sanskrit: 'Tula', hi: 'तुला', symbol: '♎', lord: 'Venus', element: { en: 'Air', hi: 'वायु' } },
  { index: 7, en: 'Scorpio', sanskrit: 'Vrishchika', hi: 'वृश्चिक', symbol: '♏', lord: 'Mars', element: { en: 'Water', hi: 'जल' } },
  { index: 8, en: 'Sagittarius', sanskrit: 'Dhanu', hi: 'धनु', symbol: '♐', lord: 'Jupiter', element: { en: 'Fire', hi: 'अग्नि' } },
  { index: 9, en: 'Capricorn', sanskrit: 'Makara', hi: 'मकर', symbol: '♑', lord: 'Saturn', element: { en: 'Earth', hi: 'पृथ्वी' } },
  { index: 10, en: 'Aquarius', sanskrit: 'Kumbha', hi: 'कुंभ', symbol: '♒', lord: 'Saturn', element: { en: 'Air', hi: 'वायु' } },
  { index: 11, en: 'Pisces', sanskrit: 'Meena', hi: 'मीन', symbol: '♓', lord: 'Jupiter', element: { en: 'Water', hi: 'जल' } },
];

export const PLANET_INFO: Record<PlanetKey, { en: string; hi: string; shortEn: string; shortHi: string; color: string }> = {
  Sun: { en: 'Sun', hi: 'सूर्य', shortEn: 'Su', shortHi: 'सू', color: '#D97706' },
  Moon: { en: 'Moon', hi: 'चंद्र', shortEn: 'Mo', shortHi: 'चं', color: '#475569' },
  Mars: { en: 'Mars', hi: 'मंगल', shortEn: 'Ma', shortHi: 'मं', color: '#DC2626' },
  Mercury: { en: 'Mercury', hi: 'बुध', shortEn: 'Me', shortHi: 'बु', color: '#15803D' },
  Jupiter: { en: 'Jupiter', hi: 'गुरु', shortEn: 'Ju', shortHi: 'गु', color: '#B45309' },
  Venus: { en: 'Venus', hi: 'शुक्र', shortEn: 'Ve', shortHi: 'शु', color: '#BE185D' },
  Saturn: { en: 'Saturn', hi: 'शनि', shortEn: 'Sa', shortHi: 'श', color: '#1E3A8A' },
  Rahu: { en: 'Rahu', hi: 'राहु', shortEn: 'Ra', shortHi: 'रा', color: '#4C1D95' },
  Ketu: { en: 'Ketu', hi: 'केतु', shortEn: 'Ke', shortHi: 'के', color: '#78350F' },
};

export const NAKSHATRAS: Array<{ en: string; hi: string; lord: PlanetKey; gana: 'Deva' | 'Manushya' | 'Rakshasa'; nadi: 'Adi' | 'Madhya' | 'Antya'; yoni: number }> = [
  { en: 'Ashwini', hi: 'अश्विनी', lord: 'Ketu', gana: 'Deva', nadi: 'Adi', yoni: 0 },
  { en: 'Bharani', hi: 'भरणी', lord: 'Venus', gana: 'Manushya', nadi: 'Madhya', yoni: 1 },
  { en: 'Krittika', hi: 'कृत्तिका', lord: 'Sun', gana: 'Rakshasa', nadi: 'Antya', yoni: 2 },
  { en: 'Rohini', hi: 'रोहिणी', lord: 'Moon', gana: 'Manushya', nadi: 'Antya', yoni: 3 },
  { en: 'Mrigashira', hi: 'मृगशिरा', lord: 'Mars', gana: 'Deva', nadi: 'Madhya', yoni: 3 },
  { en: 'Ardra', hi: 'आर्द्रा', lord: 'Rahu', gana: 'Manushya', nadi: 'Adi', yoni: 4 },
  { en: 'Punarvasu', hi: 'पुनर्वसु', lord: 'Jupiter', gana: 'Deva', nadi: 'Adi', yoni: 5 },
  { en: 'Pushya', hi: 'पुष्य', lord: 'Saturn', gana: 'Deva', nadi: 'Madhya', yoni: 2 },
  { en: 'Ashlesha', hi: 'आश्लेषा', lord: 'Mercury', gana: 'Rakshasa', nadi: 'Antya', yoni: 5 },
  { en: 'Magha', hi: 'मघा', lord: 'Ketu', gana: 'Rakshasa', nadi: 'Antya', yoni: 6 },
  { en: 'Purva Phalguni', hi: 'पूर्वा फाल्गुनी', lord: 'Venus', gana: 'Manushya', nadi: 'Madhya', yoni: 6 },
  { en: 'Uttara Phalguni', hi: 'उत्तरा फाल्गुनी', lord: 'Sun', gana: 'Manushya', nadi: 'Adi', yoni: 7 },
  { en: 'Hasta', hi: 'हस्त', lord: 'Moon', gana: 'Deva', nadi: 'Adi', yoni: 8 },
  { en: 'Chitra', hi: 'चित्रा', lord: 'Mars', gana: 'Rakshasa', nadi: 'Madhya', yoni: 9 },
  { en: 'Swati', hi: 'स्वाति', lord: 'Rahu', gana: 'Deva', nadi: 'Antya', yoni: 8 },
  { en: 'Vishakha', hi: 'विशाखा', lord: 'Jupiter', gana: 'Rakshasa', nadi: 'Antya', yoni: 9 },
  { en: 'Anuradha', hi: 'अनुराधा', lord: 'Saturn', gana: 'Deva', nadi: 'Madhya', yoni: 10 },
  { en: 'Jyeshtha', hi: 'ज्येष्ठा', lord: 'Mercury', gana: 'Rakshasa', nadi: 'Adi', yoni: 10 },
  { en: 'Mula', hi: 'मूल', lord: 'Ketu', gana: 'Rakshasa', nadi: 'Adi', yoni: 4 },
  { en: 'Purva Ashadha', hi: 'पूर्वाषाढ़ा', lord: 'Venus', gana: 'Manushya', nadi: 'Madhya', yoni: 11 },
  { en: 'Uttara Ashadha', hi: 'उत्तराषाढ़ा', lord: 'Sun', gana: 'Manushya', nadi: 'Antya', yoni: 12 },
  { en: 'Shravana', hi: 'श्रवण', lord: 'Moon', gana: 'Deva', nadi: 'Antya', yoni: 11 },
  { en: 'Dhanishta', hi: 'धनिष्ठा', lord: 'Mars', gana: 'Rakshasa', nadi: 'Madhya', yoni: 13 },
  { en: 'Shatabhisha', hi: 'शतभिषा', lord: 'Rahu', gana: 'Rakshasa', nadi: 'Adi', yoni: 0 },
  { en: 'Purva Bhadrapada', hi: 'पूर्व भाद्रपद', lord: 'Jupiter', gana: 'Manushya', nadi: 'Adi', yoni: 13 },
  { en: 'Uttara Bhadrapada', hi: 'उत्तर भाद्रपद', lord: 'Saturn', gana: 'Manushya', nadi: 'Madhya', yoni: 7 },
  { en: 'Revati', hi: 'रेवती', lord: 'Mercury', gana: 'Deva', nadi: 'Antya', yoni: 1 },
];

export const TITHI_NAMES: Array<{ en: string; hi: string }> = [
  { en: 'Pratipada', hi: 'प्रतिपदा' },
  { en: 'Dwitiya', hi: 'द्वितीया' },
  { en: 'Tritiya', hi: 'तृतीया' },
  { en: 'Chaturthi', hi: 'चतुर्थी' },
  { en: 'Panchami', hi: 'पंचमी' },
  { en: 'Shashthi', hi: 'षष्ठी' },
  { en: 'Saptami', hi: 'सप्तमी' },
  { en: 'Ashtami', hi: 'अष्टमी' },
  { en: 'Navami', hi: 'नवमी' },
  { en: 'Dashami', hi: 'दशमी' },
  { en: 'Ekadashi', hi: 'एकादशी' },
  { en: 'Dwadashi', hi: 'द्वादशी' },
  { en: 'Trayodashi', hi: 'त्रयोदशी' },
  { en: 'Chaturdashi', hi: 'चतुर्दशी' },
  { en: 'Purnima / Amavasya', hi: 'पूर्णिमा / अमावस्या' },
];

export const PANCHANG_YOGAS: Array<{ en: string; hi: string; good: boolean }> = [
  { en: 'Vishkumbha', hi: 'विष्कुम्भ', good: false },
  { en: 'Priti', hi: 'प्रीति', good: true },
  { en: 'Ayushman', hi: 'आयुष्मान', good: true },
  { en: 'Saubhagya', hi: 'सौभाग्य', good: true },
  { en: 'Shobhana', hi: 'शोभन', good: true },
  { en: 'Atiganda', hi: 'अतिगण्ड', good: false },
  { en: 'Sukarma', hi: 'सुकर्मा', good: true },
  { en: 'Dhriti', hi: 'धृति', good: true },
  { en: 'Shula', hi: 'शूल', good: false },
  { en: 'Ganda', hi: 'गण्ड', good: false },
  { en: 'Vriddhi', hi: 'वृद्धि', good: true },
  { en: 'Dhruva', hi: 'ध्रुव', good: true },
  { en: 'Vyaghata', hi: 'व्याघात', good: false },
  { en: 'Harshana', hi: 'हर्षण', good: true },
  { en: 'Vajra', hi: 'वज्र', good: false },
  { en: 'Siddhi', hi: 'सिद्धि', good: true },
  { en: 'Vyatipata', hi: 'व्यतीपात', good: false },
  { en: 'Variyan', hi: 'वरीयान', good: true },
  { en: 'Parigha', hi: 'परिघ', good: false },
  { en: 'Shiva', hi: 'शिव', good: true },
  { en: 'Siddha', hi: 'सिद्ध', good: true },
  { en: 'Sadhya', hi: 'साध्य', good: true },
  { en: 'Shubha', hi: 'शुभ', good: true },
  { en: 'Shukla', hi: 'शुक्ल', good: true },
  { en: 'Brahma', hi: 'ब्रह्म', good: true },
  { en: 'Indra', hi: 'इन्द्र', good: true },
  { en: 'Vaidhriti', hi: 'वैधृति', good: false },
];

const KARANA_ROTATING: Array<{ en: string; hi: string }> = [
  { en: 'Bava', hi: 'बव' },
  { en: 'Balava', hi: 'बालव' },
  { en: 'Kaulava', hi: 'कौलव' },
  { en: 'Taitila', hi: 'तैतिल' },
  { en: 'Garaja', hi: 'गर' },
  { en: 'Vanija', hi: 'वणिज' },
  { en: 'Vishti (Bhadra)', hi: 'विष्टि (भद्रा)' },
];

export const DASHA_SEQUENCE: Array<{ lord: PlanetKey; years: number }> = [
  { lord: 'Ketu', years: 7 },
  { lord: 'Venus', years: 20 },
  { lord: 'Sun', years: 6 },
  { lord: 'Moon', years: 10 },
  { lord: 'Mars', years: 7 },
  { lord: 'Rahu', years: 18 },
  { lord: 'Jupiter', years: 16 },
  { lord: 'Saturn', years: 19 },
  { lord: 'Mercury', years: 17 },
];

const EXALTATION_SIGN: Partial<Record<PlanetKey, number>> = {
  Sun: 0, Moon: 1, Mars: 9, Mercury: 5, Jupiter: 3, Venus: 11, Saturn: 6,
};
const DEBILITATION_SIGN: Partial<Record<PlanetKey, number>> = {
  Sun: 6, Moon: 7, Mars: 3, Mercury: 11, Jupiter: 9, Venus: 5, Saturn: 0,
};
const OWN_SIGNS: Record<PlanetKey, number[]> = {
  Sun: [4], Moon: [3], Mars: [0, 7], Mercury: [2, 5], Jupiter: [8, 11], Venus: [1, 6], Saturn: [9, 10], Rahu: [10], Ketu: [7],
};

export function norm360(deg: number): number {
  let d = deg % 360;
  if (d < 0) d += 360;
  return d;
}

export function julianDate(date: Date): number {
  return date.getTime() / 86400000 + 2440587.5;
}

export function getAyanamsa(date: Date, type: AyanamsaType = 'lahiri'): number {
  const T = (julianDate(date) - 2451545.0) / 36525.0;
  const lahiri = 23.85305556 + 1.396042 * T + 0.000308 * T * T;
  if (type === 'raman') return lahiri - 1.44;
  if (type === 'kp') return lahiri - 0.10;
  return lahiri;
}

export function profileToUtcDate(dateStr: string, timeStr: string, tzOffsetMin: number): Date {
  const [y, m, d] = dateStr.split('-').map(Number);
  const [hh, mm] = (timeStr || '12:00').split(':').map(Number);
  const utcMs = Date.UTC(y || 2000, (m || 1) - 1, d || 1, hh || 12, mm || 0, 0) - tzOffsetMin * 60000;
  return new Date(utcMs);
}

export function formatDeg(degInSign: number): string {
  const d = Math.floor(degInSign);
  const mFloat = (degInSign - d) * 60;
  const m = Math.floor(mFloat);
  return `${d}°${String(m).padStart(2, '0')}′`;
}

export function tropicalPlanetLongitude(planet: PlanetKey, date: Date): number {
  const t = Astronomy.MakeTime(date);
  if (planet === 'Sun') return norm360(Astronomy.SunPosition(t).elon);
  if (planet === 'Moon') return norm360(Astronomy.EclipticGeoMoon(t).lon);
  if (planet === 'Rahu') {
    const T = (julianDate(date) - 2451545.0) / 36525.0;
    return norm360(125.04452 - 1934.136261 * T + 0.0020708 * T * T);
  }
  if (planet === 'Ketu') {
    return norm360(tropicalPlanetLongitude('Rahu', date) + 180);
  }
  const bodyMap: Record<'Mars' | 'Mercury' | 'Jupiter' | 'Venus' | 'Saturn', Astronomy.Body> = {
    Mars: Astronomy.Body.Mars,
    Mercury: Astronomy.Body.Mercury,
    Jupiter: Astronomy.Body.Jupiter,
    Venus: Astronomy.Body.Venus,
    Saturn: Astronomy.Body.Saturn,
  };
  const vec = Astronomy.GeoVector(bodyMap[planet], t, true);
  return norm360(Astronomy.Ecliptic(vec).elon);
}

export function tropicalAscendant(date: Date, lat: number, lon: number): number {
  const t = Astronomy.MakeTime(date);
  const T = (julianDate(date) - 2451545.0) / 36525.0;
  const epsDeg = 23.4392911 - 0.0130042 * T;
  const eps = (epsDeg * Math.PI) / 180;
  const lstDeg = norm360(Astronomy.SiderealTime(t) * 15 + lon);
  const lst = (lstDeg * Math.PI) / 180;
  const latRad = (lat * Math.PI) / 180;
  const ascRad = Math.atan2(
    Math.cos(lst),
    -(Math.sin(lst) * Math.cos(eps) + Math.tan(latRad) * Math.sin(eps))
  );
  return norm360((ascRad * 180) / Math.PI);
}

export interface PlanetPlacement {
  planet: PlanetKey;
  siderealLon: number;
  rashi: number; // 0..11
  d9Rashi: number; // 0..11 (Navamsha)
  degInSign: number;
  house: number; // 1..12 whole-sign house from Lagna
  d9House: number; // 1..12 whole-sign house from D9 Lagna
  nakshatraIndex: number; // 0..26
  pada: number; // 1..4
  retrograde: boolean;
  combust: boolean;
  dignity: 'Exalted' | 'Own' | 'Debilitated' | 'Neutral';
}

export interface DashaPeriod {
  lord: PlanetKey;
  start: Date;
  end: Date;
  years: number;
  isCurrent: boolean;
  antardashas?: Array<{ lord: PlanetKey; start: Date; end: Date; isCurrent: boolean }>;
}

export interface YogaItem {
  name: BiText;
  status: 'positive' | 'caution';
  description: BiText;
}

export interface KundaliData {
  utcDate: Date;
  ayanamsaDeg: number;
  ayanamsaType: AyanamsaType;
  lagnaLon: number;
  lagnaRashi: number;
  lagnaDegInSign: number;
  lagnaNakshatra: number;
  lagnaPada: number;
  d9LagnaRashi: number;
  moonRashi: number;
  sunRashi: number;
  planets: PlanetPlacement[];
  dashas: DashaPeriod[];
  currentMahadasha: DashaPeriod | null;
  currentAntardasha: { lord: PlanetKey; start: Date; end: Date } | null;
  manglik: { fromLagna: boolean; fromMoon: boolean; isManglik: boolean; marsHouse: number };
  kaalSarp: { present: boolean; note: BiText };
  sadeSati: { active: boolean; phase: BiText; transitSaturnRashi: number };
  yogas: YogaItem[];
}

function getDignity(planet: PlanetKey, rashi: number): PlanetPlacement['dignity'] {
  if (EXALTATION_SIGN[planet] === rashi) return 'Exalted';
  if (DEBILITATION_SIGN[planet] === rashi) return 'Debilitated';
  if (OWN_SIGNS[planet].includes(rashi)) return 'Own';
  return 'Neutral';
}

export interface NavamsaAnalysis {
  d9LagnaRashi: number;
  vargottamaLagna: boolean;
  /** Planets occupying the same sign in D1 and D9 (Vargottama). */
  vargottamaPlanets: PlanetKey[];
  /** D9 dignity of every planet, keyed by planet. */
  d9Dignity: Record<PlanetKey, PlanetPlacement['dignity']>;
  /** Short, plain-language notes read alongside the D1 chart. */
  notes: BiText[];
}

/**
 * Navamsa (D9) summary: Vargottama positions and D9 dignities. D9 is read for
 * inner strength, dharma and the later fruits of a placement; it is always
 * interpreted alongside D1, never on its own.
 */
export function analyzeNavamsa(kundali: KundaliData): NavamsaAnalysis {
  const d9Dignity = {} as Record<PlanetKey, PlanetPlacement['dignity']>;
  const vargottamaPlanets: PlanetKey[] = [];
  let exalted: PlanetKey[] = [];
  let own: PlanetKey[] = [];
  let debilitated: PlanetKey[] = [];

  for (const p of kundali.planets) {
    const dig = getDignity(p.planet, p.d9Rashi);
    d9Dignity[p.planet] = dig;
    if (p.rashi === p.d9Rashi) vargottamaPlanets.push(p.planet);
    if (dig === 'Exalted') exalted.push(p.planet);
    else if (dig === 'Own') own.push(p.planet);
    else if (dig === 'Debilitated') debilitated.push(p.planet);
  }

  const vargottamaLagna = kundali.lagnaRashi === kundali.d9LagnaRashi;
  const d9Sign = RASHIS[kundali.d9LagnaRashi];
  const names = (list: PlanetKey[], lang: 'en' | 'hi') =>
    list.map((p) => (lang === 'hi' ? PLANET_INFO[p].hi : p)).join(lang === 'hi' ? ', ' : ', ');

  const notes: BiText[] = [
    {
      en: `Navamsa (D9) Lagna is ${d9Sign.en}. D9 is traditionally read for inner strength, dharma and the fruits of a placement; keep it alongside the D1 chart rather than reading it alone.`,
      hi: `नवमांश (D9) लग्न ${d9Sign.hi} है। नवमांश को आंतरिक बल, धर्म और फल की परिपक्वता के लिए देखा जाता है; इसे D1 कुंडली के साथ मिलाकर पढ़ें, अकेले नहीं।`,
    },
  ];

  if (vargottamaLagna) {
    notes.push({
      en: 'The Ascendant is Vargottama — the Lagna falls in the same sign in D1 and D9, traditionally valued as a steady, self-consistent foundation.',
      hi: 'लग्न वर्गोत्तम है — D1 और D9 दोनों में लग्न एक ही राशि में है, जिसे परंपरा में स्थिर व आत्म-संगत आधार माना जाता है।',
    });
  }
  if (vargottamaPlanets.length > 0) {
    notes.push({
      en: `Vargottama planets (same sign in D1 and D9): ${names(vargottamaPlanets, 'en')}. Traditional readings treat Vargottama as a strengthened, dependable placement.`,
      hi: `वर्गोत्तम ग्रह (D1 और D9 में एक ही राशि): ${names(vargottamaPlanets, 'hi')}। परंपरा में वर्गोत्तम स्थिति को अधिक सुदृढ़ व भरोसेमंद माना जाता है।`,
    });
  } else {
    notes.push({
      en: 'No planet is Vargottama in this chart (none occupies the same sign in D1 and D9).',
      hi: 'इस कुंडली में कोई ग्रह वर्गोत्तम नहीं है (कोई भी ग्रह D1 और D9 दोनों में एक ही राशि में नहीं है)।',
    });
  }
  if (exalted.length > 0 || own.length > 0) {
    notes.push({
      en: `D9 support: ${[
        exalted.length ? `${names(exalted, 'en')} exalted in Navamsa` : '',
        own.length ? `${names(own, 'en')} in own sign in Navamsa` : '',
      ]
        .filter(Boolean)
        .join('; ')}. These show where inner reserves mature over time.`,
      hi: `D9 समर्थन: ${[
        exalted.length ? `${names(exalted, 'hi')} नवमांश में उच्च के` : '',
        own.length ? `${names(own, 'hi')} नवमांश में स्वराशि के` : '',
      ]
        .filter(Boolean)
        .join('; ')}। ये बताते हैं कि किन क्षेत्रों में आंतरिक क्षमता समय के साथ निखरती है।`,
    });
  }
  if (debilitated.length > 0) {
    notes.push({
      en: `In D9, ${names(debilitated, 'en')} ${debilitated.length > 1 ? 'are' : 'is'} debilitated. Read this as a call for patient practice and support in that planet's themes, balanced by its D1 placement and active Dasha.`,
      hi: `D9 में ${names(debilitated, 'hi')} नीच के हैं। इसे उस ग्रह के विषयों में धैर्यपूर्ण अभ्यास व सहयोग के संकेत की तरह पढ़ें, D1 स्थिति और चलती दशा के संतुलन में।`,
    });
  }

  return { d9LagnaRashi: kundali.d9LagnaRashi, vargottamaLagna, vargottamaPlanets, d9Dignity, notes };
}

function angularDiff(a: number, b: number): number {
  const diff = Math.abs(norm360(a) - norm360(b));
  return diff > 180 ? 360 - diff : diff;
}

export function calculateKundali(profile: BirthProfile): KundaliData {
  const utcDate = profileToUtcDate(profile.date, profile.time, profile.tzOffsetMin);
  const ayan = getAyanamsa(utcDate, profile.ayanamsa);
  const lagnaLon = norm360(tropicalAscendant(utcDate, profile.lat, profile.lon) - ayan);
  const lagnaRashi = Math.floor(lagnaLon / 30);
  const lagnaDegInSign = lagnaLon % 30;
  const lagnaNakshatra = Math.floor(lagnaLon / (360 / 27));
  const lagnaPada = Math.floor((lagnaLon % (360 / 27)) / (360 / 108)) + 1;
  const d9LagnaRashi = Math.floor(lagnaLon / (10 / 3)) % 12;

  const laterDate = new Date(utcDate.getTime() + 3600000);
  const ayanLater = getAyanamsa(laterDate, profile.ayanamsa);
  const sunSid = norm360(tropicalPlanetLongitude('Sun', utcDate) - ayan);

  const planetKeys: PlanetKey[] = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu'];
  const combustLimits: Partial<Record<PlanetKey, number>> = {
    Moon: 12, Mars: 17, Mercury: 14, Jupiter: 11, Venus: 10, Saturn: 15,
  };

  const planets: PlanetPlacement[] = planetKeys.map((p) => {
    const lon = norm360(tropicalPlanetLongitude(p, utcDate) - ayan);
    const lonLater = norm360(tropicalPlanetLongitude(p, laterDate) - ayanLater);
    let delta = lonLater - lon;
    if (delta > 180) delta -= 360;
    if (delta < -180) delta += 360;
    const retrograde = p === 'Rahu' || p === 'Ketu' ? true : p === 'Sun' || p === 'Moon' ? false : delta < 0;
    const rashi = Math.floor(lon / 30);
    const d9Rashi = Math.floor(lon / (10 / 3)) % 12;
    const house = ((rashi - lagnaRashi + 12) % 12) + 1;
    const d9House = ((d9Rashi - d9LagnaRashi + 12) % 12) + 1;
    const nakshatraIndex = Math.floor(lon / (360 / 27));
    const pada = Math.floor((lon % (360 / 27)) / (360 / 108)) + 1;
    const limit = combustLimits[p];
    const combust = limit !== undefined ? angularDiff(lon, sunSid) < limit : false;

    return {
      planet: p,
      siderealLon: lon,
      rashi,
      d9Rashi,
      degInSign: lon % 30,
      house,
      d9House,
      nakshatraIndex,
      pada,
      retrograde,
      combust,
      dignity: getDignity(p, rashi),
    };
  });

  const moon = planets.find((p) => p.planet === 'Moon')!;
  const sun = planets.find((p) => p.planet === 'Sun')!;
  const mars = planets.find((p) => p.planet === 'Mars')!;
  const mercury = planets.find((p) => p.planet === 'Mercury')!;
  const jupiter = planets.find((p) => p.planet === 'Jupiter')!;
  const venus = planets.find((p) => p.planet === 'Venus')!;
  const rahu = planets.find((p) => p.planet === 'Rahu')!;

  // Vimshottari Dasha
  const nakSpan = 360 / 27;
  const moonInNak = moon.siderealLon % nakSpan;
  const fracRemaining = 1 - moonInNak / nakSpan;
  const startLord = NAKSHATRAS[moon.nakshatraIndex].lord;
  const startIdx = DASHA_SEQUENCE.findIndex((d) => d.lord === startLord);
  const now = new Date();
  const YEAR_MS = 365.2425 * 86400000;

  let cursorMs = utcDate.getTime();
  const dashas: DashaPeriod[] = [];
  for (let i = 0; i < 9; i++) {
    const seq = DASHA_SEQUENCE[(startIdx + i) % 9];
    const durYears = i === 0 ? seq.years * fracRemaining : seq.years;
    const start = new Date(cursorMs);
    const end = new Date(cursorMs + durYears * YEAR_MS);
    const isCurrent = now >= start && now < end;
    cursorMs = end.getTime();

    const period: DashaPeriod = { lord: seq.lord, start, end, years: seq.years, isCurrent };
    if (isCurrent) {
      const mahaFullStartMs = i === 0 ? end.getTime() - seq.years * YEAR_MS : start.getTime();
      let adCursor = mahaFullStartMs;
      const adList: NonNullable<DashaPeriod['antardashas']> = [];
      for (let j = 0; j < 9; j++) {
        const adSeq = DASHA_SEQUENCE[(startIdx + i + j) % 9];
        const adDurYears = (seq.years * adSeq.years) / 120;
        const adStart = new Date(adCursor);
        const adEnd = new Date(adCursor + adDurYears * YEAR_MS);
        adCursor = adEnd.getTime();
        if (adEnd <= start) continue;
        adList.push({
          lord: adSeq.lord,
          start: adStart < start ? start : adStart,
          end: adEnd,
          isCurrent: now >= adStart && now < adEnd,
        });
      }
      period.antardashas = adList;
    }
    dashas.push(period);
  }

  const currentMahadasha = dashas.find((d) => d.isCurrent) ?? null;
  const activeAd = currentMahadasha?.antardashas?.find((a) => a.isCurrent) ?? null;

  // Manglik check (Mars in 1, 2, 4, 7, 8, 12 from Lagna / Moon)
  const manglikHouses = [1, 2, 4, 7, 8, 12];
  const marsFromMoon = ((mars.rashi - moon.rashi + 12) % 12) + 1;
  const fromLagna = manglikHouses.includes(mars.house);
  const fromMoon = manglikHouses.includes(marsFromMoon);

  // Kaal Sarp check: all 7 classical planets between Rahu→Ketu or Ketu→Rahu
  const classical = planets.filter((p) => p.planet !== 'Rahu' && p.planet !== 'Ketu');
  const allAfterRahu = classical.every((p) => norm360(p.siderealLon - rahu.siderealLon) < 180);
  const allAfterKetu = classical.every((p) => norm360(p.siderealLon - rahu.siderealLon) > 180);
  const kaalPresent = allAfterRahu || allAfterKetu;

  // Sade Sati check using live Saturn transit
  const nowAyan = getAyanamsa(now, profile.ayanamsa);
  const saturnTransitLon = norm360(tropicalPlanetLongitude('Saturn', now) - nowAyan);
  const transitSaturnRashi = Math.floor(saturnTransitLon / 30);
  const satDiff = (transitSaturnRashi - moon.rashi + 12) % 12;
  let sadePhase: BiText = { en: 'Not active', hi: 'सक्रिय नहीं' };
  let sadeActive = false;
  if (satDiff === 11) {
    sadeActive = true;
    sadePhase = { en: 'Rising Phase (1st)', hi: 'प्रथम चरण (उदय)' };
  } else if (satDiff === 0) {
    sadeActive = true;
    sadePhase = { en: 'Peak Phase (2nd)', hi: 'द्वितीय चरण (शिखर)' };
  } else if (satDiff === 1) {
    sadeActive = true;
    sadePhase = { en: 'Setting Phase (3rd)', hi: 'तृतीय चरण (अस्त)' };
  }

  // Key classical yogas
  const yogas: YogaItem[] = [];
  const jupMoonDiff = (jupiter.rashi - moon.rashi + 12) % 12;
  if ([0, 3, 6, 9].includes(jupMoonDiff)) {
    yogas.push({
      name: { en: 'Gaja Kesari Yoga', hi: 'गजकेसरी योग' },
      status: 'positive',
      description: {
        en: 'Jupiter sits in a Kendra (1/4/7/10) from Moon — traditionally associated with wisdom, respect, and resilience.',
        hi: 'गुरु चंद्र से केंद्र (1/4/7/10) में हैं — पारंपरिक रूप से ज्ञान, सम्मान और स्थिरता का संकेतक।',
      },
    });
  }
  if (sun.rashi === mercury.rashi) {
    yogas.push({
      name: { en: 'Budhaditya Yoga', hi: 'बुधादित्य योग' },
      status: 'positive',
      description: {
        en: 'Sun and Mercury occupy the same sign — supports intellect, communication, and analytical skill.',
        hi: 'सूर्य और बुध एक ही राशि में हैं — बुद्धि, संवाद और विश्लेषण क्षमता में सहायक।',
      },
    });
  }
  if (jupiter.rashi === venus.rashi) {
    yogas.push({
      name: { en: 'Guru-Shukra Yoga', hi: 'गुरु-शुक्र युति' },
      status: 'positive',
      description: {
        en: 'Blend of wisdom and creativity — helpful for advisory, arts, and balanced prosperity.',
        hi: 'ज्ञान और रचनात्मकता का संगम — कला, सलाह और संतुलित समृद्धि के लिए शुभ।',
      },
    });
  }
  if (fromLagna) {
    yogas.push({
      name: { en: `Manglik Indicator (House ${mars.house})`, hi: `मांगलिक संकेत (भाव ${mars.house})` },
      status: 'caution',
      description: {
        en: 'Mars is placed in a sensitive relationship house from Lagna. Traditional astrology checks cancellations and partner charts before drawing conclusions.',
        hi: 'मंगल लग्न से संवेदनशील भाव में हैं। पारंपरिक ज्योतिष में निष्कर्ष से पहले निरसन नियम व जीवनसाथी की कुंडली देखी जाती है।',
      },
    });
  }
  if (kaalPresent) {
    yogas.push({
      name: { en: 'Kaal Sarp Alignment', hi: 'कालसर्प संरेखण' },
      status: 'caution',
      description: {
        en: 'All seven classical planets fall on one side of the Rahu–Ketu axis — often interpreted as intense focus, karmic swings, and late-blooming growth.',
        hi: 'सभी सात ग्रह राहु-केतु अक्ष के एक ओर हैं — इसे गहन एकाग्रता, उतार-चढ़ाव और क्रमशः उन्नति से जोड़ा जाता है।',
      },
    });
  }

  return {
    utcDate,
    ayanamsaDeg: ayan,
    ayanamsaType: profile.ayanamsa,
    lagnaLon,
    lagnaRashi,
    lagnaDegInSign,
    lagnaNakshatra,
    lagnaPada,
    d9LagnaRashi,
    moonRashi: moon.rashi,
    sunRashi: sun.rashi,
    planets,
    dashas,
    currentMahadasha,
    currentAntardasha: activeAd ? { lord: activeAd.lord, start: activeAd.start, end: activeAd.end } : null,
    manglik: { fromLagna, fromMoon, isManglik: fromLagna || fromMoon, marsHouse: mars.house },
    kaalSarp: {
      present: kaalPresent,
      note: kaalPresent
        ? { en: 'All 7 planets lie within the Rahu–Ketu hemisphere.', hi: 'सभी 7 ग्रह राहु-केतु अक्ष के एक ही गोलार्ध में हैं।' }
        : { en: 'No Kaal Sarp alignment formed.', hi: 'कालसर्प संरेखण नहीं बन रहा है।' },
    },
    sadeSati: { active: sadeActive, phase: sadePhase, transitSaturnRashi },
    yogas,
  };
}

// =========================================================
// ASHTAKOOT GUN MILAN (36-Point Compatibility)
// =========================================================
export interface GunMilanRow {
  koot: BiText;
  max: number;
  score: number;
  note: BiText;
}

export interface GunMilanResult {
  total: number;
  maxTotal: number;
  rows: GunMilanRow[];
  verdict: BiText;
  tone: 'good' | 'warn' | 'bad';
  nadiDosha: boolean;
  bhakootDosha: boolean;
}

const SIGN_VARNA = [2, 1, 0, 3, 2, 1, 0, 3, 2, 1, 0, 3]; // 3=Brahmin,2=Kshatriya,1=Vaishya,0=Shudra
const SIGN_VASHYA = [0, 0, 1, 2, 3, 1, 1, 4, 0, 2, 1, 2]; // 0=Quadruped,1=Human,2=Water,3=Wild,4=Insect
const FRIEND_MATRIX: Record<PlanetKey, { f: PlanetKey[]; n: PlanetKey[]; e: PlanetKey[] }> = {
  Sun: { f: ['Moon', 'Mars', 'Jupiter'], n: ['Mercury'], e: ['Venus', 'Saturn'] },
  Moon: { f: ['Sun', 'Mercury'], n: ['Mars', 'Jupiter', 'Venus', 'Saturn'], e: [] },
  Mars: { f: ['Sun', 'Moon', 'Jupiter'], n: ['Venus', 'Saturn'], e: ['Mercury'] },
  Mercury: { f: ['Sun', 'Venus'], n: ['Mars', 'Jupiter', 'Saturn'], e: ['Moon'] },
  Jupiter: { f: ['Sun', 'Moon', 'Mars'], n: ['Saturn'], e: ['Mercury', 'Venus'] },
  Venus: { f: ['Mercury', 'Saturn'], n: ['Mars', 'Jupiter'], e: ['Sun', 'Moon'] },
  Saturn: { f: ['Mercury', 'Venus'], n: ['Jupiter'], e: ['Sun', 'Moon', 'Mars'] },
  Rahu: { f: ['Mercury', 'Venus', 'Saturn'], n: ['Jupiter'], e: ['Sun', 'Moon', 'Mars'] },
  Ketu: { f: ['Mars', 'Venus', 'Saturn'], n: ['Jupiter'], e: ['Sun', 'Moon', 'Mercury'] },
};

function maitriRelation(a: PlanetKey, b: PlanetKey): number {
  if (a === b) return 2;
  if (FRIEND_MATRIX[a].f.includes(b)) return 2;
  if (FRIEND_MATRIX[a].n.includes(b)) return 1;
  return 0;
}

export function calculateGunMilan(
  personA: { moonLon: number },
  personB: { moonLon: number }
): GunMilanResult {
  const rA = Math.floor(norm360(personA.moonLon) / 30);
  const rB = Math.floor(norm360(personB.moonLon) / 30);
  const nA = Math.floor(norm360(personA.moonLon) / (360 / 27));
  const nB = Math.floor(norm360(personB.moonLon) / (360 / 27));
  const nakA = NAKSHATRAS[nA];
  const nakB = NAKSHATRAS[nB];

  // 1. Varna (1)
  const varna = SIGN_VARNA[rA] >= SIGN_VARNA[rB] ? 1 : 0;

  // 2. Vashya (2)
  const vA = SIGN_VASHYA[rA];
  const vB = SIGN_VASHYA[rB];
  const vashya = vA === vB ? 2 : (vA === 1 && vB === 0) || (vA === 0 && vB === 1) ? 1 : vA === 2 || vB === 2 ? 1 : 0.5;

  // 3. Tara (3)
  const distAB = ((nB - nA + 27) % 27) % 9;
  const distBA = ((nA - nB + 27) % 27) % 9;
  const badTaras = [2, 4, 6];
  const t1 = !badTaras.includes(distAB);
  const t2 = !badTaras.includes(distBA);
  const tara = t1 && t2 ? 3 : t1 || t2 ? 1.5 : 0;

  // 4. Yoni (4)
  const yoni = nakA.yoni === nakB.yoni ? 4 : Math.abs(nakA.yoni - nakB.yoni) % 3 === 0 ? 2 : 1;

  // 5. Graha Maitri (5)
  const lA = RASHIS[rA].lord;
  const lB = RASHIS[rB].lord;
  const relSum = maitriRelation(lA, lB) + maitriRelation(lB, lA);
  const maitri = relSum === 4 ? 5 : relSum === 3 ? 4 : relSum === 2 ? 3 : relSum === 1 ? 0.5 : 0;

  // 6. Gana (6)
  let gana = 0;
  if (nakA.gana === nakB.gana) gana = 6;
  else if (
    (nakA.gana === 'Deva' && nakB.gana === 'Manushya') ||
    (nakA.gana === 'Manushya' && nakB.gana === 'Deva')
  ) gana = 5;
  else if (nakA.gana === 'Rakshasa' && nakB.gana === 'Manushya') gana = 1;
  else gana = 0;

  // 7. Bhakoot (7)
  const bDiff = (rB - rA + 12) % 12;
  const badBhakoot = [1, 11, 4, 8, 5, 7].includes(bDiff);
  const bhakoot = badBhakoot ? 0 : 7;

  // 8. Nadi (8)
  const nadiDosha = nakA.nadi === nakB.nadi;
  const nadi = nadiDosha ? 0 : 8;

  const total = Math.round((varna + vashya + tara + yoni + maitri + gana + bhakoot + nadi) * 10) / 10;

  let verdict: BiText;
  let tone: GunMilanResult['tone'];
  if (total >= 28) {
    verdict = { en: 'Excellent Harmony', hi: 'उत्तम गुण मिलान' };
    tone = 'good';
  } else if (total >= 18) {
    verdict = { en: 'Compatible / Good Match', hi: 'अनुकूल व शुभ मिलान' };
    tone = 'good';
  } else if (total >= 14) {
    verdict = { en: 'Moderate — Review Doshas', hi: 'मध्यम — दोष विचार आवश्यक' };
    tone = 'warn';
  } else {
    verdict = { en: 'Challenging Score', hi: 'चुनौतीपूर्ण मिलान' };
    tone = 'bad';
  }

  return {
    total,
    maxTotal: 36,
    nadiDosha,
    bhakootDosha: badBhakoot,
    verdict,
    tone,
    rows: [
      { koot: { en: 'Varna', hi: 'वर्ण' }, max: 1, score: varna, note: { en: 'Spiritual mindset', hi: 'वैचारिक सामंजस्य' } },
      { koot: { en: 'Vashya', hi: 'वश्य' }, max: 2, score: vashya, note: { en: 'Mutual attraction & ease', hi: 'आपसी आकर्षण व सहजता' } },
      { koot: { en: 'Tara', hi: 'तारा' }, max: 3, score: tara, note: { en: 'Health & shared fortune', hi: 'स्वास्थ्य व भाग्य सहयोग' } },
      { koot: { en: 'Yoni', hi: 'योनि' }, max: 4, score: yoni, note: { en: 'Emotional & physical bond', hi: 'भावनात्मक व भौतिक बंधन' } },
      { koot: { en: 'Graha Maitri', hi: 'ग्रह मैत्री' }, max: 5, score: maitri, note: { en: `${lA} ↔ ${lB}`, hi: `${PLANET_INFO[lA].hi} ↔ ${PLANET_INFO[lB].hi}` } },
      { koot: { en: 'Gana', hi: 'गण' }, max: 6, score: gana, note: { en: `${nakA.gana} / ${nakB.gana}`, hi: `${nakA.gana} / ${nakB.gana}` } },
      { koot: { en: 'Bhakoot', hi: 'भकूट' }, max: 7, score: bhakoot, note: badBhakoot ? { en: 'Bhakoot consideration', hi: 'भकूट दोष विचार' } : { en: 'Supportive Moon signs', hi: 'अनुकूल चंद्र राशियाँ' } },
      { koot: { en: 'Nadi', hi: 'नाड़ी' }, max: 8, score: nadi, note: nadiDosha ? { en: `Same Nadi (${nakA.nadi})`, hi: `समान नाड़ी (${nakA.nadi})` } : { en: `${nakA.nadi} / ${nakB.nadi}`, hi: `${nakA.nadi} / ${nakB.nadi}` } },
    ],
  };
}

// =========================================================
// DAILY PANCHANG
// =========================================================
export interface ChoghadiyaSlot {
  name: BiText;
  ruler: PlanetKey;
  quality: 'best' | 'good' | 'neutral' | 'avoid';
  start: Date;
  end: Date;
}

export interface HoraSlot {
  lord: PlanetKey;
  start: Date;
  end: Date;
}

export interface PanchangData {
  dateStr: string;
  cityName: string;
  weekday: BiText;
  sunrise: Date;
  sunset: Date;
  nextSunrise: Date;
  moonrise: Date | null;
  moonset: Date | null;
  paksha: BiText;
  tithiIndex: number; // 1..30
  tithiName: BiText;
  tithiEnd: Date;
  nakshatraIndex: number;
  nakshatraLord: PlanetKey;
  nakshatraEnd: Date;
  yogaIndex: number;
  yogaGood: boolean;
  yogaEnd: Date;
  karana: BiText;
  karanaEnd: Date;
  moonRashi: number;
  sunRashi: number;
  rahuKaal: { start: Date; end: Date };
  yamaganda: { start: Date; end: Date };
  gulikaKaal: { start: Date; end: Date };
  abhijit: { start: Date; end: Date };
  dayChoghadiya: ChoghadiyaSlot[];
  nightChoghadiya: ChoghadiyaSlot[];
  hora: HoraSlot[];
  panchak: boolean; // Moon in Dhanishtha .. Revati
}

const WEEKDAYS: BiText[] = [
  { en: 'Sunday (Ravivar)', hi: 'रविवार' },
  { en: 'Monday (Somvar)', hi: 'सोमवार' },
  { en: 'Tuesday (Mangalvar)', hi: 'मंगलवार' },
  { en: 'Wednesday (Budhvar)', hi: 'बुधवार' },
  { en: 'Thursday (Guruvar)', hi: 'गुरुवार' },
  { en: 'Friday (Shukravar)', hi: 'शुक्रवार' },
  { en: 'Saturday (Shanivar)', hi: 'शनिवार' },
];

const CHOGHADIYA_INFO: Record<string, { name: BiText; ruler: PlanetKey; quality: ChoghadiyaSlot['quality'] }> = {
  Udveg: { name: { en: 'Udveg', hi: 'उद्वेग' }, ruler: 'Sun', quality: 'avoid' },
  Chal: { name: { en: 'Chal', hi: 'चल' }, ruler: 'Venus', quality: 'neutral' },
  Labh: { name: { en: 'Labh', hi: 'लाभ' }, ruler: 'Mercury', quality: 'good' },
  Amrit: { name: { en: 'Amrit', hi: 'अमृत' }, ruler: 'Moon', quality: 'best' },
  Kaal: { name: { en: 'Kaal', hi: 'काल' }, ruler: 'Saturn', quality: 'avoid' },
  Shubh: { name: { en: 'Shubh', hi: 'शुभ' }, ruler: 'Jupiter', quality: 'good' },
  Rog: { name: { en: 'Rog', hi: 'रोग' }, ruler: 'Mars', quality: 'avoid' },
};

const CHOGHADIYA_ORDER = ['Udveg', 'Chal', 'Labh', 'Amrit', 'Kaal', 'Shubh', 'Rog'];
const DAY_CHOGHADIYA_START = [0, 3, 6, 2, 5, 1, 4]; // Sun..Sat
const RAHU_SEGMENT = [8, 2, 7, 5, 6, 4, 3]; // 1-indexed segment of 8 daytime parts
const YAMA_SEGMENT = [5, 4, 3, 2, 1, 7, 6];
const GULIKA_SEGMENT = [7, 6, 5, 4, 3, 2, 1];

// Classical hora sequence (weekday lord opens the first hour).
const HORA_ORDER: PlanetKey[] = ['Sun', 'Venus', 'Mercury', 'Moon', 'Saturn', 'Jupiter', 'Mars'];
const DAY_LORD: PlanetKey[] = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'];

interface PanchangIndices {
  tithi: number; // 0..29
  nakshatra: number; // 0..26
  yoga: number; // 0..26
  karana: number; // 0..59
}

function panchangIndicesAt(date: Date): PanchangIndices {
  const t = Astronomy.MakeTime(date);
  const ayan = getAyanamsa(date, 'lahiri');
  const sun = norm360(Astronomy.SunPosition(t).elon - ayan);
  const moon = norm360(Astronomy.EclipticGeoMoon(t).lon - ayan);
  const elong = norm360(moon - sun);
  return {
    tithi: Math.floor(elong / 12),
    nakshatra: Math.floor(moon / (360 / 27)),
    yoga: Math.floor(norm360(sun + moon) / (360 / 27)),
    karana: Math.floor(elong / 6),
  };
}

/**
 * Find when the current tithi, nakshatra, yoga and karana end after sunrise.
 * One shared 10-minute scan + bisection per limb: a single pass over the day,
 * so opening the Panchang stays instant on a phone (no network, no tables).
 */
function findPanchangEnds(sunrise: Date): Record<keyof PanchangIndices, Date> {
  const start = sunrise.getTime();
  const stepMs = 10 * 60000;
  const maxSteps = (40 * 60) / 10; // limbs end within ~27h; scan up to 40h
  const keys: Array<keyof PanchangIndices> = ['tithi', 'nakshatra', 'yoga', 'karana'];
  const ends: Partial<Record<keyof PanchangIndices, Date>> = {};
  let prevT = start;
  let prev = panchangIndicesAt(sunrise);

  for (let step = 1; step <= maxSteps && keys.some((k) => !ends[k]); step++) {
    const curT = start + step * stepMs;
    const cur = panchangIndicesAt(new Date(curT));
    for (const k of keys) {
      if (ends[k] || cur[k] === prev[k]) continue;
      const target = prev[k];
      let lo = prevT;
      let hi = curT;
      while (hi - lo > 30000) {
        const mid = Math.floor((lo + hi) / 2);
        if (panchangIndicesAt(new Date(mid))[k] === target) lo = mid;
        else hi = mid;
      }
      ends[k] = new Date(hi);
    }
    prevT = curT;
    prev = cur;
  }

  return {
    tithi: ends.tithi || new Date(start + 24 * 3600000),
    nakshatra: ends.nakshatra || new Date(start + 24 * 3600000),
    yoga: ends.yoga || new Date(start + 24 * 3600000),
    karana: ends.karana || new Date(start + 12 * 3600000),
  };
}

export function calculatePanchang(dateStr: string, lat: number, lon: number, tzOffsetMin: number, cityName: string): PanchangData {
  const [y, m, d] = dateStr.split('-').map(Number);
  const localMidnightUtc = new Date(Date.UTC(y, m - 1, d, 0, 0, 0) - tzOffsetMin * 60000);
  const observer = new Astronomy.Observer(lat, lon, 100);
  const riseRes = Astronomy.SearchRiseSet(Astronomy.Body.Sun, observer, +1, Astronomy.MakeTime(localMidnightUtc), 1);
  const sunrise = riseRes ? riseRes.date : new Date(localMidnightUtc.getTime() + 6 * 3600000);
  const setRes = Astronomy.SearchRiseSet(Astronomy.Body.Sun, observer, -1, Astronomy.MakeTime(sunrise), 1);
  const sunset = setRes ? setRes.date : new Date(sunrise.getTime() + 12 * 3600000);

  const ayan = getAyanamsa(sunrise, 'lahiri');
  const sunSid = norm360(tropicalPlanetLongitude('Sun', sunrise) - ayan);
  const moonSid = norm360(tropicalPlanetLongitude('Moon', sunrise) - ayan);

  const elongation = norm360(moonSid - sunSid);
  const tithiIndex = Math.floor(elongation / 12) + 1; // 1..30
  const isShukla = tithiIndex <= 15;
  const paksha: BiText = isShukla ? { en: 'Shukla Paksha', hi: 'शुक्ल पक्ष' } : { en: 'Krishna Paksha', hi: 'कृष्ण पक्ष' };
  const tithiWithin = ((tithiIndex - 1) % 15);
  let tithiName = TITHI_NAMES[tithiWithin];
  if (tithiIndex === 15) tithiName = { en: 'Purnima', hi: 'पूर्णिमा' };
  if (tithiIndex === 30) tithiName = { en: 'Amavasya', hi: 'अमावस्या' };

  const nakshatraIndex = Math.floor(moonSid / (360 / 27));
  const yogaIndex = Math.floor(norm360(sunSid + moonSid) / (360 / 27));
  const halfTithi = Math.floor(elongation / 6); // 0..59
  let karana: BiText;
  if (halfTithi === 0) karana = { en: 'Kimstughna', hi: 'किंस्तुघ्न' };
  else if (halfTithi === 57) karana = { en: 'Shakuni', hi: 'शकुनि' };
  else if (halfTithi === 58) karana = { en: 'Chatushpada', hi: 'चतुष्पाद' };
  else if (halfTithi === 59) karana = { en: 'Naga', hi: 'नाग' };
  else karana = KARANA_ROTATING[(halfTithi - 1) % 7];

  const localDate = new Date(sunrise.getTime() + tzOffsetMin * 60000);
  const dow = localDate.getUTCDay();
  const dayLen = sunset.getTime() - sunrise.getTime();
  const seg = dayLen / 8;

  const slotRange = (segmentOneBased: number) => ({
    start: new Date(sunrise.getTime() + (segmentOneBased - 1) * seg),
    end: new Date(sunrise.getTime() + segmentOneBased * seg),
  });

  const midDay = (sunrise.getTime() + sunset.getTime()) / 2;
  const muhurtaHalf = dayLen / 30;
  const abhijit = {
    start: new Date(midDay - muhurtaHalf),
    end: new Date(midDay + muhurtaHalf),
  };

  const dayChoghadiya: ChoghadiyaSlot[] = [];
  const startIdx = DAY_CHOGHADIYA_START[dow];
  for (let i = 0; i < 8; i++) {
    const key = CHOGHADIYA_ORDER[(startIdx + i) % 7];
    const info = CHOGHADIYA_INFO[key];
    dayChoghadiya.push({
      ...info,
      start: new Date(sunrise.getTime() + i * seg),
      end: new Date(sunrise.getTime() + (i + 1) * seg),
    });
  }

  // Next sunrise closes the night (for night Choghadiya, Hora and limits).
  const nextRiseRes = Astronomy.SearchRiseSet(Astronomy.Body.Sun, observer, +1, Astronomy.MakeTime(sunset), 1);
  const nextSunrise = nextRiseRes ? nextRiseRes.date : new Date(sunset.getTime() + 12 * 3600000);

  // Night Choghadiya: sunset to next sunrise, eight equal parts. The classical
  // night sequence starts five steps further along than the day sequence.
  const nightLen = nextSunrise.getTime() - sunset.getTime();
  const nightSeg = nightLen / 8;
  const nightStartIdx = (startIdx + 5) % 7;
  const nightChoghadiya: ChoghadiyaSlot[] = [];
  for (let i = 0; i < 8; i++) {
    const key = CHOGHADIYA_ORDER[(nightStartIdx + i) % 7];
    const info = CHOGHADIYA_INFO[key];
    nightChoghadiya.push({
      ...info,
      start: new Date(sunset.getTime() + i * nightSeg),
      end: new Date(sunset.getTime() + (i + 1) * nightSeg),
    });
  }

  // Hora: 24 planetary hours from sunrise to the next sunrise, each weekday
  // opening with its own lord (Sun..Sat) and cycling through the Chaldean order.
  const horaSpan = (nextSunrise.getTime() - sunrise.getTime()) / 24;
  const horaStart = HORA_ORDER.indexOf(DAY_LORD[dow]);
  const hora: HoraSlot[] = [];
  for (let i = 0; i < 24; i++) {
    hora.push({
      lord: HORA_ORDER[(horaStart + i) % 7],
      start: new Date(sunrise.getTime() + i * horaSpan),
      end: new Date(sunrise.getTime() + (i + 1) * horaSpan),
    });
  }

  // Moonrise / moonset for the civil day (null when the Moon does not cross
  // the horizon within that local day, which happens about once a month).
  const moonRiseRes = Astronomy.SearchRiseSet(Astronomy.Body.Moon, observer, +1, Astronomy.MakeTime(localMidnightUtc), 1);
  const moonSetRes = Astronomy.SearchRiseSet(Astronomy.Body.Moon, observer, -1, Astronomy.MakeTime(localMidnightUtc), 1);

  // End times of the tithi, nakshatra, yoga and karana prevailing at sunrise.
  const ends = findPanchangEnds(sunrise);

  return {
    dateStr,
    cityName,
    weekday: WEEKDAYS[dow],
    sunrise,
    sunset,
    nextSunrise,
    moonrise: moonRiseRes ? moonRiseRes.date : null,
    moonset: moonSetRes ? moonSetRes.date : null,
    paksha,
    tithiIndex,
    tithiName,
    tithiEnd: ends.tithi,
    nakshatraIndex,
    nakshatraLord: NAKSHATRAS[nakshatraIndex].lord,
    nakshatraEnd: ends.nakshatra,
    yogaIndex,
    yogaGood: PANCHANG_YOGAS[yogaIndex].good,
    yogaEnd: ends.yoga,
    karana,
    karanaEnd: ends.karana,
    moonRashi: Math.floor(moonSid / 30),
    sunRashi: Math.floor(sunSid / 30),
    rahuKaal: slotRange(RAHU_SEGMENT[dow]),
    yamaganda: slotRange(YAMA_SEGMENT[dow]),
    gulikaKaal: slotRange(GULIKA_SEGMENT[dow]),
    abhijit,
    dayChoghadiya,
    nightChoghadiya,
    hora,
    panchak: nakshatraIndex >= 22,
  };
}

export interface DashaTreeAntardasha {
  lord: PlanetKey;
  start: Date;
  end: Date;
}

export interface DashaTreeMahadasha {
  lord: PlanetKey;
  start: Date;
  end: Date;
  antardashas: DashaTreeAntardasha[];
}

/**
 * Full Vimshottari tree from birth: 9 Mahadashas, each with all 9 Antardashas.
 * Pure local math (same 365.2425-day year convention used by the main engine).
 */
export function buildVimshottariTree(moonSiderealLon: number, birthUtc: Date): DashaTreeMahadasha[] {
  const YEAR_MS = 365.2425 * 86400000;
  const nakSpan = 360 / 27;
  const moonLon = norm360(moonSiderealLon);
  const nakIndex = Math.floor(moonLon / nakSpan);
  const fracRemaining = 1 - (moonLon % nakSpan) / nakSpan;
  const startLord = NAKSHATRAS[nakIndex].lord;
  const startIdx = DASHA_SEQUENCE.findIndex((d) => d.lord === startLord);
  const birthMs = birthUtc.getTime();

  const tree: DashaTreeMahadasha[] = [];
  let cursor = birthMs;
  for (let i = 0; i < 9; i++) {
    const md = DASHA_SEQUENCE[(startIdx + i) % 9];
    const durYears = i === 0 ? md.years * fracRemaining : md.years;
    const startMs = cursor;
    const endMs = cursor + durYears * YEAR_MS;
    const fullStartMs = i === 0 ? birthMs - (md.years - durYears) * YEAR_MS : startMs;

    const antardashas: DashaTreeAntardasha[] = [];
    let adCursor = fullStartMs;
    for (let j = 0; j < 9; j++) {
      const ad = DASHA_SEQUENCE[(startIdx + i + j) % 9];
      const adDurMs = ((md.years * ad.years) / 120) * YEAR_MS;
      const adStart = adCursor;
      const adEnd = adCursor + adDurMs;
      adCursor = adEnd;
      // Keep only the part of the antardasha that falls within this Mahadasha (and after birth)
      const clippedStart = Math.max(adStart, startMs, birthMs);
      const clippedEnd = Math.min(adEnd, endMs);
      if (clippedEnd > clippedStart) {
        antardashas.push({ lord: ad.lord, start: new Date(clippedStart), end: new Date(clippedEnd) });
      }
    }

    tree.push({ lord: md.lord, start: new Date(startMs), end: new Date(endMs), antardashas });
    cursor = endMs;
  }
  return tree;
}

export function formatTimeInTz(date: Date, tzOffsetMin: number): string {
  const d = new Date(date.getTime() + tzOffsetMin * 60000);
  const hh = d.getUTCHours();
  const mm = d.getUTCMinutes();
  const ampm = hh >= 12 ? 'PM' : 'AM';
  const h12 = hh % 12 || 12;
  return `${h12}:${String(mm).padStart(2, '0')} ${ampm}`;
}
