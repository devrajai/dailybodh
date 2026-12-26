import { CITIES } from './cities';
import {
  NAKSHATRAS,
  PLANET_INFO,
  RASHIS,
  buildVimshottariTree,
  calculateKundali,
  type KundaliData,
  type PlanetPlacement,
} from './vedic';
import type { AyanamsaType, BiText, BirthProfile, Gender, PlanetKey } from './types';
import {
  B,
  ELEMENT_GUIDE,
  HOUSE_CAREER,
  HOUSE_THEME,
  PLANET_GUIDE,
  RASHI_EMOTION,
  RASHI_LOVE,
  rashiElement,
  tx,
  type ElementKey,
} from './sukhiData';
import {
  BREATHING_PRACTICES,
  COMM_SCRIPTS,
  DAILY_ROUTINE,
  GANA_GUIDE,
  HELPLINES,
  INNER_CHILD_PRACTICES,
  JOURNAL_PROMPTS,
  LISTENING_TIPS,
  LOVE_LANGUAGES,
  PRIMARY_BY_VENUS_RASHI,
  SELF_LOVE_PRACTICES,
  UNIVERSAL_REMEDIES,
  fmtDisplayDate,
  fmtDisplayTime,
  secondaryLanguage,
} from './sukhiContent';
import { buildYearPlans, clamp, findDashaAt, fmtDateShort, planetQuality, roundHalf } from './sukhiYears';
import type { SukhiInput, SukhiPlace, SukhiReport, SukhiScores, RelationshipStatus } from './sukhiTypes';

// =====================================================================
// SUKHI AI — Offline 5-Year Life, Love & Healing Plan Engine
// 100% deterministic, rule-based, local. No API. No paid data.
// =====================================================================

const EL_HI: Record<ElementKey, string> = {
  fire: 'अग्नि',
  earth: 'पृथ्वी',
  air: 'वायु',
  water: 'जल',
};

const GANA_HI: Record<'Deva' | 'Manushya' | 'Rakshasa', string> = {
  Deva: 'देव',
  Manushya: 'मनुष्य',
  Rakshasa: 'राक्षस',
};

const BENEFICS: PlanetKey[] = ['Jupiter', 'Venus', 'Mercury', 'Moon'];
const isBenefic = (p: PlanetKey) => BENEFICS.includes(p);

const HOUSE_ORD_EN = ['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th', '9th', '10th', '11th', '12th'];
const HOUSE_ORD_HI = ['पहले', 'दूसरे', 'तीसरे', 'चौथे', 'पाँचवें', 'छठे', 'सातवें', 'आठवें', 'नौवें', 'दसवें', 'ग्यारहवें', 'बारहवें'];
export const houseEn = (h: number) => HOUSE_ORD_EN[Math.max(1, Math.min(12, h)) - 1];
export const houseHi = (h: number) => HOUSE_ORD_HI[Math.max(1, Math.min(12, h)) - 1];

const SIGN_FLAVOUR: Record<number, { en: string; hi: string }> = {
  0: { en: 'courage, freshness and initiative', hi: 'साहस, नवीनता और पहल' },
  1: { en: 'stability, loyalty and sensuous calm', hi: 'स्थिरता, निष्ठा और इंद्रिय-शांति' },
  2: { en: 'curiosity, conversation and playfulness', hi: 'जिज्ञासा, संवाद और चंचलता' },
  3: { en: 'care, emotional depth and protectiveness', hi: 'देखभाल, भावनात्मक गहराई और रक्षा' },
  4: { en: 'warmth, dignity and generous leadership', hi: 'गर्मजोशी, गरिमा और उदार नेतृत्व' },
  5: { en: 'careful devotion, service and discernment', hi: 'सावधान समर्पण, सेवा और विवेक' },
  6: { en: 'harmony, fairness and partnership', hi: 'सामंजस्य, न्याय और साझेदारी' },
  7: { en: 'intensity, loyalty and transformative intimacy', hi: 'तीव्रता, निष्ठा और रूपांतरकारी निकटता' },
  8: { en: 'adventure, honesty and shared growth', hi: 'रोमांच, ईमानदारी और साझा विकास' },
  9: { en: 'commitment, patience and quiet reliability', hi: 'प्रतिबद्धता, धैर्य और मौन भरोसा' },
  10: { en: 'friendship, freedom and authenticity', hi: 'मित्रता, स्वतंत्रता और सच्चाई' },
  11: { en: 'compassion, romance and soulfulness', hi: 'करुणा, रोमांस और आध्यात्मिकता' },
};

// ---------------------------------------------------------------------
// Offline birth-place + timezone resolver (uses built-in Intl, no network)
// ---------------------------------------------------------------------
function zoneOffsetMinutes(tz: string, dateStr: string, timeStr: string): number | null {
  try {
    const [y, m, d] = dateStr.split('-').map(Number);
    const [hh, mm] = timeStr.split(':').map(Number);
    if (!y || !m || !d || Number.isNaN(hh) || Number.isNaN(mm)) return null;
    const guess = Date.UTC(y, m - 1, d, hh, mm);
    const dtf = new Intl.DateTimeFormat('en-US', {
      timeZone: tz,
      hourCycle: 'h23',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    const parts = dtf.formatToParts(new Date(guess));
    const get = (t: string) => Number(parts.find((p) => p.type === t)?.value || 0);
    const asUTC = Date.UTC(get('year'), get('month') - 1, get('day'), get('hour'), get('minute'), get('second'));
    const off = Math.round((asUTC - guess) / 60000);
    return Math.abs(off) <= 840 ? off : null;
  } catch {
    return null;
  }
}

const DEFAULT_PLACE: SukhiPlace = {
  cityName: 'New Delhi',
  lat: 28.6139,
  lon: 77.209,
  tzOffsetMin: 330,
  tz: 'Asia/Kolkata',
};

export function resolveSukhiPlace(cityQuery: string, dateStr: string, timeStr: string, fallback?: Partial<SukhiPlace>): SukhiPlace {
  const q = cityQuery.trim();
  const qLower = q.toLowerCase();
  let found = CITIES.find((c) => c.name.toLowerCase() === qLower) || CITIES.find((c) => c.hi === q);
  if (!found && qLower.length >= 3) {
    found =
      CITIES.find((c) => c.name.toLowerCase().includes(qLower)) ||
      CITIES.find((c) => c.hi.includes(q)) ||
      CITIES.find((c) => c.state.toLowerCase() === qLower);
  }
  if (found) {
    const tz = found.tz || 'Asia/Kolkata';
    const off = zoneOffsetMinutes(tz, dateStr, timeStr);
    return { cityName: found.name, lat: found.lat, lon: found.lon, tzOffsetMin: off ?? found.tzOffsetMin, tz };
  }
  if (fallback && fallback.lat !== undefined && fallback.lon !== undefined && fallback.tzOffsetMin !== undefined) {
    return {
      cityName: fallback.cityName || q || DEFAULT_PLACE.cityName,
      lat: fallback.lat,
      lon: fallback.lon,
      tzOffsetMin: fallback.tzOffsetMin,
      tz: fallback.tz,
    };
  }
  return DEFAULT_PLACE;
}

export function buildSukhiProfile(input: SukhiInput, id?: string): BirthProfile {
  const profile: BirthProfile = {
    id: id || `sukhi_${Date.now()}`,
    name: input.name.trim() || 'Seeker',
    date: input.date,
    time: input.time,
    cityName: input.cityName,
    lat: input.lat,
    lon: input.lon,
    tzOffsetMin: input.tzOffsetMin,
    gender: input.gender,
    ayanamsa: input.ayanamsa,
    createdAt: new Date().toISOString(),
  };
  return profile;
}

// ---------------------------------------------------------------------
// Deterministic scores from the natal chart
// ---------------------------------------------------------------------
export function computeSukhiScores(k: KundaliData): SukhiScores {
  const getP = (p: PlanetKey) => k.planets.find((x) => x.planet === p)!;
  const occupants = (h: number) => k.planets.filter((p) => p.house === h);
  const lordOfHouse = (h: number) => {
    const r = (k.lagnaRashi + h - 1) % 12;
    return getP(RASHIS[r].lord);
  };
  const positiveYogas = k.yogas.filter((y) => y.status === 'positive').length;

  let career = 6.3 + 0.78 * planetQuality(lordOfHouse(10)) + 0.42 * planetQuality(getP('Sun')) + 0.28 * planetQuality(getP('Saturn'));
  for (const oc of occupants(10)) career += isBenefic(oc.planet) ? 0.35 : 0.15;
  for (const oc of occupants(1)) if (isBenefic(oc.planet)) career += 0.15;
  career += Math.min(0.45, positiveYogas * 0.15);

  let finance =
    6.3 +
    0.68 * planetQuality(lordOfHouse(2)) +
    0.58 * planetQuality(lordOfHouse(11)) +
    0.45 * planetQuality(getP('Jupiter')) +
    0.25 * planetQuality(getP('Venus'));
  for (const oc of occupants(2).concat(occupants(11))) finance += isBenefic(oc.planet) ? 0.25 : -0.1;
  finance += Math.min(0.3, positiveYogas * 0.1);

  let health =
    6.7 +
    0.72 * planetQuality(lordOfHouse(1)) +
    0.42 * planetQuality(getP('Sun')) +
    0.4 * planetQuality(getP('Moon')) +
    0.3 * planetQuality(getP('Jupiter'));
  for (const oc of k.planets) {
    if ([1, 8, 12].includes(oc.house)) health += isBenefic(oc.planet) ? 0.25 : -0.28;
  }
  if (getP('Moon').combust) health -= 0.35;
  if (k.sadeSati.active) health -= 0.35;

  let rel =
    6.3 +
    0.75 * planetQuality(lordOfHouse(7)) +
    0.55 * planetQuality(getP('Venus')) +
    0.4 * planetQuality(getP('Moon'));
  for (const oc of occupants(7)) {
    rel += isBenefic(oc.planet) ? 0.4 : oc.planet === 'Rahu' || oc.planet === 'Ketu' ? 0.1 : -0.25;
  }
  if (k.manglik.isManglik) rel -= 0.35;
  rel += Math.min(0.3, positiveYogas * 0.1);

  const fix = (n: number) => roundHalf(clamp(n, 4, 9.5));
  return {
    career: fix(career),
    finance: fix(finance),
    health: fix(health),
    relationships: fix(rel),
  };
}

function dignityNote(p: PlanetPlacement, lang: 'en' | 'hi'): string {
  const r = RASHIS[p.rashi];
  if (p.planet === 'Rahu' || p.planet === 'Ketu') {
    return lang === 'en'
      ? `${PLANET_INFO[p.planet].en} is in ${r.en}, house ${p.house}.`
      : `${PLANET_INFO[p.planet].hi} ${r.hi} राशि के ${houseHi(p.house)} भाव में हैं।`;
  }
  const dEn = p.dignity === 'Exalted' ? 'exalted' : p.dignity === 'Own' ? 'in its own sign' : p.dignity === 'Debilitated' ? 'debilitated' : 'in a neutral sign';
  const dHi = p.dignity === 'Exalted' ? 'उच्च का' : p.dignity === 'Own' ? 'स्वराशि में' : p.dignity === 'Debilitated' ? 'नीच का' : 'सम राशि में';
  const retroEn = p.retrograde ? ' (retrograde, which adds inner strength)' : '';
  const retroHi = p.retrograde ? ' (वक्री, जो आंतरिक बल जोड़ता है)' : '';
  const combEn = p.combust ? ' It is combust, so its expression needs extra clarity.' : '';
  const combHi = p.combust ? ' यह अस्त है, इसलिए इसकी अभिव्यक्ति को अतिरिक्त स्पष्टता चाहिए।' : '';
  return lang === 'en'
    ? `${PLANET_INFO[p.planet].en} is ${dEn} in ${r.en}${retroEn}, house ${p.house}.${combEn}`
    : `${PLANET_INFO[p.planet].hi} ${r.hi} राशि में ${dHi}${retroHi}, ${houseHi(p.house)} भाव में।${combHi}`;
}

function planetList(list: PlanetKey[], lang: 'en' | 'hi'): string {
  return list.map((p) => (lang === 'en' ? PLANET_INFO[p].en : PLANET_INFO[p].hi)).join(lang === 'en' ? ', ' : ', ');
}

const STATUS_EN: Record<RelationshipStatus, string> = {
  single: 'For a single heart, this period favours meeting people through learning, community and shared hobbies — say yes to one new social space this month.',
  committed: 'For a committed heart, move from assumption to appreciation: give one specific compliment and one 20-minute phone-free conversation daily.',
  complicated: 'For a heart in a complicated bond, clarity is kindness: write what you truly want, then have one calm conversation using "I feel… I need…".',
  'prefer-not': 'Whoever you are with, the key this year is to give the same warmth you give others to yourself first.',
};
const STATUS_HI: Record<RelationshipStatus, string> = {
  single: 'एकल हृदय के लिए यह काल सीखने, समुदाय और साझा शौक के माध्यम से लोगों से मिलने में सहायक है — इस माह एक नए सामाजिक स्थान को हाँ कहें।',
  committed: 'प्रतिबद्ध हृदय के लिए अनुमान से सराहना की ओर बढ़ें: रोज़ एक विशिष्ट प्रशंसा और एक 20 मिनट की फ़ोन-मुक्त बातचीत दें।',
  complicated: 'उलझे रिश्ते में स्पष्टता ही दयालुता है: जो सच में चाहते हैं वह लिखें, फिर "मुझे… महसूस होता है, मुझे… चाहिए" से एक शांत बातचीत करें।',
  'prefer-not': 'आप जिसके साथ भी हों, इस वर्ष की कुंजी है — दूसरों को दी जाने वाली गर्माहट पहले स्वयं को देना।',
};

const ATTACHMENT_BY_ELEMENT: Record<ElementKey, BiText> = {
  fire: B(
    'You bond with passion and independence; you need a partner who respects your space and matches your energy. Slow down before reacting, and let trust build through consistency.',
    'आप जुनून और स्वतंत्रता के साथ जुड़ते हैं; आपको ऐसा साथी चाहिए जो आपकी स्वतंत्रता का सम्मान करे और ऊर्जा मिलाए। प्रतिक्रिया से पहले धीमे हों, और विश्वास को निरंतरता से बनने दें।'
  ),
  earth: B(
    'You bond through consistency and trust; you open slowly and can hide feelings behind practicality. Share one honest feeling daily so closeness does not turn into routine.',
    'आप निरंतरता और विश्वास से जुड़ते हैं; आप धीरे खुलते हैं और व्यावहारिकता के पीछे भावनाएँ छिपा सकते हैं। रोज़ एक ईमानदार भावना साझा करें ताकि निकटता दिनचर्या न बन जाए।'
  ),
  air: B(
    'You bond through conversation and space; you may intellectualise feelings. Practice staying present during emotional moments instead of analysing or joking your way out.',
    'आप बातचीत और स्वतंत्रता से जुड़ते हैं; आप भावनाओं को तर्क में बदल सकते हैं। भावनात्मक क्षणों में विश्लेषण या मज़ाक से बचने के बजाय वर्तमान में टिकने का अभ्यास करें।'
  ),
  water: B(
    'You bond deeply and quickly; when trust wobbles you may seek constant reassurance. Your secure base is a consistent partner and a daily practice of returning to yourself.',
    'आप गहराई से और शीघ्र जुड़ते हैं; विश्वास डगमगाने पर आप लगातार आश्वासन चाह सकते हैं। आपका सुरक्षित आधार एक निरंतर साथी और स्वयं की ओर लौटने का दैनिक अभ्यास है।'
  ),
};

const HEALING_VERB: Record<ElementKey, { en: string; hi: string }> = {
  fire: { en: 'lead, inspire and pioneer', hi: 'नेतृत्व करना, प्रेरित करना और नई राह बनाना' },
  earth: { en: 'build, nourish systems and make things dependable', hi: 'निर्माण करना, व्यवस्थाएँ सँवारना और भरोसा देना' },
  air: { en: 'connect, communicate and teach', hi: 'जोड़ना, संवाद करना और सिखाना' },
  water: { en: 'nurture, heal and create', hi: 'पालना, उपचार करना और सृजन करना' },
};

interface Rotation {
  <T>(arr: T[], start: number, count: number): T[];
}
const rotate: Rotation = (arr, start, count) => {
  const out: unknown[] = [];
  for (let i = 0; i < Math.min(count, arr.length); i++) out.push(arr[(start + i) % arr.length]);
  return out as never;
};

// ---------------------------------------------------------------------
// Main report builder
// ---------------------------------------------------------------------
export function generateSukhiReport(input: SukhiInput, now: Date = new Date()): SukhiReport {
  const profile = buildSukhiProfile(input);
  const k = calculateKundali(profile);
  const getP = (p: PlanetKey) => k.planets.find((x) => x.planet === p)!;
  const occupants = (h: number) => k.planets.filter((p) => p.house === h).map((p) => p.planet);
  const lordOfHouse = (h: number) => {
    const r = (k.lagnaRashi + h - 1) % 12;
    return getP(RASHIS[r].lord);
  };

  const lagnaR = RASHIS[k.lagnaRashi];
  const moon = getP('Moon');
  const sun = getP('Sun');
  const venus = getP('Venus');
  const mercury = getP('Mercury');
  const saturn = getP('Saturn');
  const jupiter = getP('Jupiter');
  const ketu = getP('Ketu');
  const moonR = RASHIS[moon.rashi];
  const sunR = RASHIS[sun.rashi];
  const nak = NAKSHATRAS[moon.nakshatraIndex];
  const gana = nak.gana;
  const el = rashiElement(moon.rashi);
  const elGuide = ELEMENT_GUIDE[el];
  const moonLordGuide = PLANET_GUIDE[moonR.lord];

  // Dasaha
  const tree = buildVimshottariTree(moon.siderealLon, k.utcDate);
  const mdNow = findDashaAt(tree, now);
  const adNow = mdNow.antardashas.find((a) => now.getTime() >= a.start.getTime() && now.getTime() < a.end.getTime()) ?? mdNow.antardashas[0];
  const mdLord = mdNow.lord;
  const adLord: PlanetKey = adNow ? adNow.lord : mdNow.lord;
  const mdGuide = PLANET_GUIDE[mdLord];
  const adGuide = PLANET_GUIDE[adLord];

  const allAds = tree
    .flatMap((md) => md.antardashas.map((ad) => ({ md: md.lord, ad: ad.lord, start: ad.start, end: ad.end })))
    .sort((a, b) => a.start.getTime() - b.start.getTime());
  const upcoming = allAds.filter((a) => a.end.getTime() > now.getTime()).slice(0, 5);

  // Scores & years
  const scores = computeSukhiScores(k);
  const overall = Math.round(((scores.career + scores.finance + scores.health + scores.relationships) / 4) * 10) / 10;
  const birthYear = Number(input.date.slice(0, 4)) || now.getFullYear();
  const years = buildYearPlans({ kundali: k, birthYear, ayanamsa: input.ayanamsa, scores, startYear: now.getFullYear(), count: 5, now });

  // ---- Birth snapshot data
  const mdAdLabel = B(
    `${PLANET_INFO[mdLord].en} Mahadasha – ${PLANET_INFO[adLord].en} Antardasha (until ${fmtDateShort(adNow ? adNow.end : mdNow.end)})`,
    `${PLANET_INFO[mdLord].hi} महादशा – ${PLANET_INFO[adLord].hi} अंतर्दशा (${fmtDateShort(adNow ? adNow.end : mdNow.end)} तक)`
  );

  // ---- Love language
  const primaryId = PRIMARY_BY_VENUS_RASHI[venus.rashi];
  const secondaryId = secondaryLanguage(primaryId, el);
  const primary = LOVE_LANGUAGES[primaryId];
  const secondary = LOVE_LANGUAGES[secondaryId];

  // ---- Snapshot strengths & growth edges
  const strengths: BiText[] = [];
  const scoreEntries: Array<{ key: keyof SukhiScores; en: string; hi: string }> = [
    { key: 'career', en: 'Career & purpose', hi: 'करियर व उद्देश्य' },
    { key: 'finance', en: 'Wealth & security', hi: 'धन व सुरक्षा' },
    { key: 'health', en: 'Health & vitality', hi: 'स्वास्थ्य व ओज' },
    { key: 'relationships', en: 'Love & relationships', hi: 'प्रेम व रिश्ते' },
  ];
  const sortedScores = [...scoreEntries].sort((a, b) => scores[b.key] - scores[a.key]);
  const topArea = sortedScores[0];
  const lowArea = sortedScores[sortedScores.length - 1];
  strengths.push(
    B(
      `Your strongest area is ${topArea.en} (${scores[topArea.key]}/10) — invest your energy here first; it lifts every other area.`,
      `आपका सबसे मज़बूत क्षेत्र ${topArea.hi} है (${scores[topArea.key]}/10) — ऊर्जा पहले यहीं लगाएँ; यह हर क्षेत्र को ऊपर उठाता है।`
    )
  );
  const strongPlanets = k.planets.filter((p) => p.dignity === 'Exalted' || p.dignity === 'Own');
  if (strongPlanets.length > 0) {
    const sp = strongPlanets[0];
    strengths.push(
      B(
        `${PLANET_INFO[sp.planet].en} is ${sp.dignity === 'Exalted' ? 'exalted' : 'in its own sign'} in ${RASHIS[sp.rashi].en} — a natural source of ${PLANET_GUIDE[sp.planet].gift.en}.`,
        `${PLANET_INFO[sp.planet].hi} ${RASHIS[sp.rashi].hi} राशि में ${sp.dignity === 'Exalted' ? 'उच्च का' : 'स्वराशि में'} है — ${PLANET_GUIDE[sp.planet].gift.hi} का स्वाभाविक स्रोत।`
      )
    );
  }
  const posYogas = k.yogas.filter((y) => y.status === 'positive').slice(0, 2);
  for (const y of posYogas) {
    strengths.push(B(`${y.name.en}: ${y.description.en}`, `${y.name.hi}: ${y.description.hi}`));
  }
  if (strengths.length < 3) {
    strengths.push(elGuide.temperament);
  }

  const growthEdges: BiText[] = [];
  growthEdges.push(
    B(
      `Your growth edge this cycle is ${lowArea.en} (${scores[lowArea.key]}/10). Small daily choices, not big resolutions, will raise it.`,
      `इस चक्र की विकास-दिशा ${lowArea.hi} है (${scores[lowArea.key]}/10)। बड़े संकल्प नहीं, छोटे दैनिक चुनाव इसे ऊपर उठाएँगे।`
    )
  );
  const weakPlanets = k.planets.filter((p) => p.dignity === 'Debilitated' || p.combust).slice(0, 2);
  for (const wp of weakPlanets) {
    growthEdges.push(
      B(
        `${PLANET_INFO[wp.planet].en} is ${wp.dignity === 'Debilitated' ? 'debilitated' : 'combust'} — watch its shadow of ${PLANET_GUIDE[wp.planet].shadow.en}; awareness and the remedy below turn it into maturity.`,
        `${PLANET_INFO[wp.planet].hi} ${wp.dignity === 'Debilitated' ? 'नीच का' : 'अस्त'} है — इसके ${PLANET_GUIDE[wp.planet].shadow.hi} से सजग रहें; जागरूकता और नीचे दिया उपाय इसे परिपक्वता में बदलते हैं।`
      )
    );
  }
  if (k.sadeSati.active) {
    growthEdges.push(
      B(
        `Sade Sati is active (${k.sadeSati.phase.en}). This is a maturing transit, not a punishment — protect sleep, health and mental peace.`,
        `साढ़े साती सक्रिय है (${k.sadeSati.phase.hi})। यह परिपक्वता का गोचर है, दंड नहीं — नींद, स्वास्थ्य और मानसिक शांति की रक्षा करें।`
      )
    );
  }

  const oneLine = B(
    `${profile.name}, your ${moonR.en} Moon in ${nak.en} gives you a ${el}-element heart, and your ${lagnaR.en} Lagna meets the world with ${SIGN_FLAVOUR[k.lagnaRashi].en}. ${primary.name.en} is how love reaches you best.`,
    `${profile.name}, आपकी ${moonR.hi} राशि और ${nak.hi} नक्षत्र आपको ${EL_HI[el]} तत्व का हृदय देते हैं, और ${lagnaR.hi} लग्न आपको संसार से ${SIGN_FLAVOUR[k.lagnaRashi].hi} के साथ मिलाता है। ${primary.name.hi} आपके लिए प्रेम की सबसे स्वाभाविक भाषा है।`
  );

  const tags: BiText[] = [
    B(`Moon in ${moonR.en}`, `चंद्र ${moonR.hi} राशि में`),
    B(`Lagna ${lagnaR.en}`, `लग्न ${lagnaR.hi}`),
    B(`Nakshatra: ${nak.en}`, `नक्षत्र: ${nak.hi}`),
    B(`Gana: ${gana}`, `गण: ${GANA_HI[gana]}`),
    B(`Love language: ${primary.name.en}`, `प्रेम-भाषा: ${primary.name.hi}`),
    B(`Element: ${el}`, `तत्व: ${EL_HI[el]}`),
  ];

  // ---- Heart section
  const seventhRashi = (k.lagnaRashi + 6) % 12;
  const seventhLord = RASHIS[seventhRashi].lord;
  const seventhLordP = getP(seventhLord);
  const occ7 = occupants(7);
  const seventhAnalysisEn = `Your 7th house of partnership is ${RASHIS[seventhRashi].en} (${RASHIS[seventhRashi].sanskrit}), calling in a partner with ${SIGN_FLAVOUR[seventhRashi].en}. Its lord ${PLANET_INFO[seventhLord].en} sits in your ${houseEn(seventhLordP.house)} house (${HOUSE_THEME[seventhLordP.house - 1].en}), so partnership is closely tied to ${HOUSE_THEME[seventhLordP.house - 1].en}. ${
    occ7.length === 0
      ? 'No planet occupies the 7th house, so the lord\'s placement and Venus carry most of the story.'
      : `${planetList(occ7, 'en')} ${occ7.length === 1 ? 'occupies' : 'occupy'} the 7th house and directly colour marriage and partnerships.`
  } ${dignityNote(seventhLordP, 'en')} Venus, the karaka of love, is in ${RASHIS[venus.rashi].en} in house ${venus.house}: ${RASHI_LOVE[venus.rashi].en}`;
  const seventhAnalysisHi = `आपका सप्तम (साझेदारी) भाव ${RASHIS[seventhRashi].hi} (${RASHIS[seventhRashi].sanskrit}) है, जो ${SIGN_FLAVOUR[seventhRashi].hi} वाले साथी की ओर खींचता है। इसका स्वामी ${PLANET_INFO[seventhLord].hi} आपके ${houseHi(seventhLordP.house)} भाव (${HOUSE_THEME[seventhLordP.house - 1].hi}) में है, इसलिए साझेदारी ${HOUSE_THEME[seventhLordP.house - 1].hi} से गहराई से जुड़ी है। ${
    occ7.length === 0
      ? 'सप्तम भाव खाली है, इसलिए सप्तमेश की स्थिति और शुक्र ही मुख्य कहानी कहते हैं।'
      : `${planetList(occ7, 'hi')} सप्तम भाव में ${occ7.length === 1 ? 'हैं' : 'हैं'} और विवाह व साझेदारी को सीधे प्रभावित करते हैं।`
  } ${dignityNote(seventhLordP, 'hi')} प्रेम के कारक शुक्र ${RASHIS[venus.rashi].hi} राशि में ${houseHi(venus.house)} भाव में हैं: ${RASHI_LOVE[venus.rashi].hi}`;

  const moonNature = B(
    `${RASHI_EMOTION[moon.rashi].en} ${elGuide.loveNeed.en}`,
    `${RASHI_EMOTION[moon.rashi].hi} ${elGuide.loveNeed.hi}`
  );
  const venusLove = B(
    `${RASHI_LOVE[venus.rashi].en} ${dignityNote(venus, 'en')} ${PLANET_GUIDE.Venus.love.en}`,
    `${RASHI_LOVE[venus.rashi].hi} ${dignityNote(venus, 'hi')} ${PLANET_GUIDE.Venus.love.hi}`
  );
  const auraWordEn = el === 'fire' ? 'warm, electric' : el === 'earth' ? 'calm, dependable' : el === 'air' ? 'light, curious' : 'soft, magnetic';
  const auraWordHi = el === 'fire' ? 'गर्म, ऊर्जावान' : el === 'earth' ? 'शांत, भरोसेमंद' : el === 'air' ? 'हल्का, जिज्ञासु' : 'कोमल, चुंबकीय';
  const magneticAura = B(
    `People feel your ${auraWordEn} presence before you speak. ${GANA_GUIDE[gana].en} The gift people remember in you is ${moonLordGuide.gift.en}. On heavy days your aura dims under ${moonLordGuide.shadow.en}; it returns with ${elGuide.balance}.`,
    `आपके बोलने से पहले ही लोग आपकी ${auraWordHi} उपस्थिति महसूस करते हैं। ${GANA_GUIDE[gana].hi} लोगों को आपमें याद रहने वाला उपहार है ${moonLordGuide.gift.hi}। भारी दिनों में ${moonLordGuide.shadow.hi} से आपका आभामंडल धुंधला पड़ता है; ${elGuide.balanceBi.hi} से वह लौट आता है।`
  );
  const attachmentStyle = B(
    `Tendency (not a clinical label): ${ATTACHMENT_BY_ELEMENT[el].en}`,
    `प्रवृत्ति (यह नैदानिक लेबल नहीं है): ${ATTACHMENT_BY_ELEMENT[el].hi}`
  );
  const manglikNote = k.manglik.isManglik
    ? B(
        `A traditional Manglik indicator is present (Mars in house ${k.manglik.marsHouse} from Lagna${k.manglik.fromMoon ? ' and from Moon' : ''}). This is not a curse and never a reason to reject anyone — it simply asks for a partner who matches your fire and a shared habit of calming conflict early.`,
        `पारंपरिक मांगलिक संकेत मौजूद है (मंगल लग्न से ${houseHi(k.manglik.marsHouse)} भाव में${k.manglik.fromMoon ? ' और चंद्र से भी' : ''})। यह शाप नहीं है और किसी को अस्वीकार करने का कारण नहीं — यह केवल ऐसा साथी माँगता है जो आपकी ऊर्जा से मेल खाए और टकराव को समय रहते शांत करने की आदत साझा करे।`
      )
    : B(
        'No classical Manglik indicator is present from Lagna or Moon. Even so, every relationship is built by conscious conflict repair.',
        'लग्न या चंद्र से कोई पारंपरिक मांगलिक संकेत नहीं है। फिर भी, हर रिश्ता सचेत टकराव-समाधान से बनता है।'
      );

  const currentLoveChapter = B(
    `As ${now.getFullYear()} unfolds, you are in ${PLANET_INFO[mdLord].en} Mahadasha–${PLANET_INFO[adLord].en} Antardasha. ${adGuide.love.en} ${STATUS_EN[input.relationshipStatus]}`,
    `${now.getFullYear()} में आप ${PLANET_INFO[mdLord].hi} महादशा–${PLANET_INFO[adLord].hi} अंतर्दशा में हैं। ${adGuide.love.hi} ${STATUS_HI[input.relationshipStatus]}`
  );
  const healingEdge = B(
    `The tender edge of this chapter is ${adGuide.shadow.en}. When it shows up, remember it is a visitor, not your identity. ${elGuide.stress.en}`,
    `इस अध्याय का कोमल किनारा ${adGuide.shadow.hi} है। जब यह प्रकट हो, याद रखें कि यह अतिथि है, आपकी पहचान नहीं। ${elGuide.stress.hi}`
  );
  const compatibilityNotes: BiText[] = [
    B(
      `Emotional need: ${elGuide.loveNeed.en}`,
      `भावनात्मक आवश्यकता: ${elGuide.loveNeed.hi}`
    ),
    B(
      `How love feels to you: ${primary.name.en} (${primary.need.en}) with ${secondary.name.en} as the close second.`,
      `आपके लिए प्रेम कैसा महसूस होता है: ${primary.name.hi} (${primary.need.hi}) और उसके बाद ${secondary.name.hi}।`
    ),
    B(
      `Partnership karma: the 7th lord ${PLANET_INFO[seventhLord].en} sits in house ${seventhLordP.house} (${HOUSE_THEME[seventhLordP.house - 1].en}) — you are likely to meet a partner through ${HOUSE_THEME[seventhLordP.house - 1].en}.`,
      `साझेदारी कर्म: सप्तमेश ${PLANET_INFO[seventhLord].hi} ${houseHi(seventhLordP.house)} भाव (${HOUSE_THEME[seventhLordP.house - 1].hi}) में हैं — साथी से मुलाकात ${HOUSE_THEME[seventhLordP.house - 1].hi} के माध्यम से होने की संभावना है।`
    ),
    B(
      `Nakshatra gana: ${gana} — ${gana === 'Deva' ? 'you bond best with gentle, trustworthy and values-led people.' : gana === 'Manushya' ? 'you bond best with people who value fair give-and-take and effort.' : 'you bond best with loyal, courageous people who can hold your intensity.'}`,
      `नक्षत्र गण: ${GANA_HI[gana]} — ${gana === 'Deva' ? 'आप कोमल, भरोसेमंद और मूल्यों वाले लोगों से सबसे अच्छे जुड़ते हैं।' : gana === 'Manushya' ? 'आप ऐसे लोगों से सबसे अच्छे जुड़ते हैं जो निष्पक्ष लेन-देन और प्रयास को महत्व दें।' : 'आप निष्ठावान, साहसी लोगों से सबसे अच्छे जुड़ते हैं जो आपकी तीव्रता सँभाल सकें।'}`
    ),
  ];

  // ---- Purpose / career
  const tenthRashi = (k.lagnaRashi + 9) % 12;
  const tenthLord = RASHIS[tenthRashi].lord;
  const tenthLordP = getP(tenthLord);
  const occ10 = occupants(10);
  const tenthGuide = PLANET_GUIDE[tenthLord];
  const careerFieldsRaw = [...HOUSE_CAREER[tenthRashi], ...HOUSE_CAREER[tenthLordP.house - 1]];
  const seenField = new Set<string>();
  const careerFields: BiText[] = [];
  for (const f of careerFieldsRaw) {
    if (!seenField.has(f.en)) {
      seenField.add(f.en);
      careerFields.push(f);
    }
  }
  const purposeAnalysis = B(
    `Your 10th house of karma is ${RASHIS[tenthRashi].en}, and its lord ${PLANET_INFO[tenthLord].en} sits in your ${houseEn(tenthLordP.house)} house (${HOUSE_THEME[tenthLordP.house - 1].en}). ${occ10.length > 0 ? `${planetList(occ10, 'en')} in the 10th house ${occ10.length > 1 ? 'give' : 'gives'} your public work a distinct stamp.` : 'The 10th house is unoccupied, so its lord carries the promise.'} ${dignityNote(tenthLordP, 'en')} ${tenthGuide.career.en}`,
    `आपका कर्म भाव (10वाँ) ${RASHIS[tenthRashi].hi} है, और उसका स्वामी ${PLANET_INFO[tenthLord].hi} आपके ${houseHi(tenthLordP.house)} भाव (${HOUSE_THEME[tenthLordP.house - 1].hi}) में है। ${occ10.length > 0 ? `10वें भाव में ${planetList(occ10, 'hi')} आपके सार्वजनिक कार्य पर विशिष्ट छाप छोड़ते हैं।` : '10वाँ भाव खाली है, इसलिए उसका स्वामी ही वचन ढोता है।'} ${dignityNote(tenthLordP, 'hi')} ${tenthGuide.career.hi}`
  );
  const purposeSentence = B(
    `You are here to ${HEALING_VERB[el].en} through ${SIGN_FLAVOUR[tenthRashi].en}, turning ${tenthGuide.shadow.en} into ${tenthGuide.gift.en}. Work feels meaningful when it involves ${HOUSE_THEME[tenthLordP.house - 1].en} and leaves people genuinely better off.`,
    `आप ${SIGN_FLAVOUR[tenthRashi].hi} के माध्यम से ${HEALING_VERB[el].hi} के लिए यहाँ हैं, और ${tenthGuide.shadow.hi} को ${tenthGuide.gift.hi} में बदलने के लिए। काम तब सार्थक लगता है जब उसमें ${HOUSE_THEME[tenthLordP.house - 1].hi} हो और लोग सच में बेहतर हों।`
  );
  const lord2 = lordOfHouse(2);
  const lord11 = lordOfHouse(11);
  const wealthNote = B(
    `Finance score: ${scores.finance}/10. The 2nd lord ${PLANET_INFO[lord2.planet].en} (savings) sits in house ${lord2.house} (${HOUSE_THEME[lord2.house - 1].en}) and the 11th lord ${PLANET_INFO[lord11.planet].en} (gains) sits in house ${lord11.house} (${HOUSE_THEME[lord11.house - 1].en}). Income grows steadily when it flows through ${HOUSE_THEME[lord2.house - 1].en} and ${HOUSE_THEME[lord11.house - 1].en}. Keep an emergency fund and avoid ${PLANET_GUIDE[lord11.planet].shadow.en}.`,
    `वित्त स्कोर: ${scores.finance}/10। द्वितीयेश ${PLANET_INFO[lord2.planet].hi} (बचत) ${houseHi(lord2.house)} भाव (${HOUSE_THEME[lord2.house - 1].hi}) में और एकादशेश ${PLANET_INFO[lord11.planet].hi} (आय) ${houseHi(lord11.house)} भाव (${HOUSE_THEME[lord11.house - 1].hi}) में हैं। आय तब स्थिर बढ़ती है जब वह ${HOUSE_THEME[lord2.house - 1].hi} और ${HOUSE_THEME[lord11.house - 1].hi} के रास्ते आए। आपातकालीन निधि रखें और ${PLANET_GUIDE[lord11.planet].shadow.hi} से बचें।`
  );
  const mercStrong = mercury.dignity === 'Exalted' || mercury.dignity === 'Own';
  const jupStrong = jupiter.dignity === 'Exalted' || jupiter.dignity === 'Own';
  const studyAdvice = B(
    `Mercury, the lord of learning, is ${dignityNote(mercury, 'en')} ${mercStrong ? 'Use this: learn a technical or analytical skill deeply and teach it to others — it compounds quickly.' : 'Since Mercury benefits from practice, learn by doing, writing summaries and revising in short daily sessions rather than cramming.'} ${jupStrong ? `Jupiter adds ${PLANET_GUIDE.Jupiter.gift.en}, so a mentor or formal course opens doors.` : 'Seek one good mentor rather than many random courses.'}`,
    `विद्या के स्वामी बुध ${dignityNote(mercury, 'hi')} ${mercStrong ? 'इसका लाभ लें: कोई तकनीकी या विश्लेषणात्मक कौशल गहराई से सीखें और दूसरों को सिखाएँ — यह शीघ्र फल देता है।' : 'बुध अभ्यास से बल पाता है, इसलिए करके सीखें, सारांश लिखें और रटने के बजाय छोटे दैनिक सत्रों में दोहराएँ।'} ${jupStrong ? `गुरु ${PLANET_GUIDE.Jupiter.gift.hi} जोड़ते हैं, इसलिए कोई गुरु या औपचारिक कोर्स द्वार खोलता है।` : 'बहुत सारे बिखरे कोर्स के बजाय एक अच्छे गुरु की खोज करें।'}`
  );

  // ---- Communication
  const merHouseTheme = HOUSE_THEME[mercury.house - 1];
  const commStyle = B(
    `${elGuide.communication.en} With Mercury in your ${houseEn(mercury.house)} house (${merHouseTheme.en}), you tend to think and speak most about ${merHouseTheme.en}${mercStrong ? ', and your words carry weight when you prepare them.' : mercury.combust ? '; being combust, you sometimes speak before sorting your thoughts — writing three lines first helps.' : ', so clarity improves when you slow down a little.'}`,
    `${elGuide.communication.hi} बुध आपके ${houseHi(mercury.house)} भाव (${merHouseTheme.hi}) में है, इसलिए आपका मन और वाणी सबसे अधिक ${merHouseTheme.hi} पर सक्रिय रहते हैं${mercStrong ? ', और तैयारी के साथ कहा गया आपका शब्द वज़न रखता है।' : mercury.combust ? '; अस्त होने से कभी-कभी आप सोच सुलझाने से पहले बोल देते हैं — पहले तीन पंक्तियाँ लिखना मदद करता है।' : ', इसलिए थोड़ा धीमे होने पर स्पष्टता बढ़ती है।'}`
  );
  const commStrength = B(
    `Your communication superpower is ${PLANET_GUIDE.Mercury.gift.en} expressed with ${gana === 'Deva' ? 'warmth and faith' : gana === 'Manushya' ? 'fairness and practicality' : 'protective honesty and courage'} — people trust you when you speak from the heart.`,
    `आपकी संवाद-शक्ति ${PLANET_GUIDE.Mercury.gift.hi} है, जो ${gana === 'Deva' ? 'गर्मजोशी और श्रद्धा' : gana === 'Manushya' ? 'निष्पक्षता और व्यावहारिकता' : 'रक्षात्मक ईमानदारी और साहस'} के साथ प्रकट होती है — जब आप हृदय से बोलते हैं, लोग भरोसा करते हैं।`
  );
  const commWatch = B(
    `Watch out for ${moonLordGuide.shadow.en} and ${gana === 'Deva' ? 'avoiding conflict just to keep the peace' : gana === 'Manushya' ? 'keeping score of who gave more' : 'words that wound when you feel disrespected'}. ${elGuide.stress.en}`,
    `सावधान रहें ${moonLordGuide.shadow.hi} और ${gana === 'Deva' ? 'शांति बनाए रखने के लिए टकराव टालने' : gana === 'Manushya' ? 'कौन कितना देता है इसका हिसाब रखने' : 'अपमान महसूस होने पर चुभने वाले शब्दों'} से। ${elGuide.stress.hi}`
  );
  const scriptIndexes = input.relationshipStatus === 'committed' ? [0, 1, 3, 4, 6, 9] : [0, 1, 2, 3, 4, 9];
  const commScripts = scriptIndexes.map((i) => COMM_SCRIPTS[i]);

  // ---- Healing
  const healingTheme = B(
    `${GANA_GUIDE[gana].en} ${elGuide.stress.en} Your path is not to erase the past, but to give your younger self the safety, patience and voice that were missing.`,
    `${GANA_GUIDE[gana].hi} ${elGuide.stress.hi} आपका मार्ग अतीत को मिटाना नहीं, बल्कि अपने छोटे स्वरूप को वह सुरक्षा, धैर्य और आवाज़ देना है जो उसे नहीं मिली।`
  );
  const innerChild = rotate(INNER_CHILD_PRACTICES, moon.rashi, 3);
  const selfLove = rotate(SELF_LOVE_PRACTICES, moon.rashi, 4);
  const dailyRoutine = rotate(DAILY_ROUTINE, lagnaRaindex(k.lagnaRashi), 6);
  const breathA = BREATHING_PRACTICES[moon.rashi % BREATHING_PRACTICES.length];
  const breathB = BREATHING_PRACTICES[(moon.rashi + 2) % BREATHING_PRACTICES.length];
  const journalingPrompts = rotate(JOURNAL_PROMPTS, venus.rashi, 4);
  const shadowWork = B(
    `Saturn in your ${houseEn(saturn.house)} house (${HOUSE_THEME[saturn.house - 1].en}) shadows ${PLANET_GUIDE.Saturn.shadow.en}, while Ketu in the ${houseEn(ketu.house)} house shows where you numb out or withdraw. When either feeling arises, pause, breathe, and ask: "Whose voice is this — mine or my past?" ${dignityNote(saturn, 'en')}`,
    `शनि आपके ${houseHi(saturn.house)} भाव (${HOUSE_THEME[saturn.house - 1].hi}) में ${PLANET_GUIDE.Saturn.shadow.hi} की छाया बनाते हैं, जबकि केतु ${houseHi(ketu.house)} भाव में दिखाते हैं कि आप कहाँ भावनाओं से सुन्न या दूर हो जाते हैं। ऐसा होने पर रुकें, साँस लें और पूछें: "यह आवाज़ किसकी है — मेरी या मेरे अतीत की?" ${dignityNote(saturn, 'hi')}`
  );
  const supportNote = B(
    'Sukhi is a self-reflection companion, not a therapist or a doctor. If sadness, anxiety or old trauma feels heavy for more than two weeks, or if you ever have thoughts of harming yourself, please talk to a mental-health professional or call one of the helplines below. Asking for help is self-love, not weakness.',
    'सुखी एक आत्म-चिंतन साथी है, चिकित्सक या डॉक्टर नहीं। यदि उदासी, चिंता या पुराना आघात दो सप्ताह से अधिक भारी लगे, या स्वयं को हानि पहुँचाने का विचार कभी आए, तो कृपया मानसिक स्वास्थ्य विशेषज्ञ से बात करें या नीचे दी हेल्पलाइन पर कॉल करें। मदद माँगना आत्म-प्रेम है, कमज़ोरी नहीं।'
  );

  // ---- Remedies
  const remedies: Array<{ title: BiText; why: BiText; how: BiText }> = [];
  const seenRemedy = new Set<string>();
  const addRemedy = (r: { title: BiText; why: BiText; how: BiText }) => {
    if (seenRemedy.has(r.title.en)) return;
    seenRemedy.add(r.title.en);
    remedies.push(r);
  };
  addRemedy({
    title: B(`Mahadasha remedy — ${PLANET_INFO[mdLord].en}`, `महादशा उपाय — ${PLANET_INFO[mdLord].hi}`),
    why: B(
      `${PLANET_INFO[mdLord].en} Mahadasha (until ${fmtDateShort(mdNow.end)}) is your main life theme: ${mdGuide.key.en}. Its shadow is ${mdGuide.shadow.en}; the remedy builds its gift of ${mdGuide.gift.en}.`,
      `${PLANET_INFO[mdLord].hi} महादशा (${fmtDateShort(mdNow.end)} तक) आपकी मुख्य जीवन-दिशा है: ${mdGuide.key.hi}। इसकी छाया ${mdGuide.shadow.hi} है; उपाय इसके ${mdGuide.gift.hi} वरदान को बल देता है।`
    ),
    how: mdGuide.remedy,
  });
  if (adLord !== mdLord) {
    addRemedy({
      title: B(`Current Antardasha support — ${PLANET_INFO[adLord].en}`, `वर्तमान अंतर्दशा सहायता — ${PLANET_INFO[adLord].hi}`),
      why: B(
        `${PLANET_INFO[adLord].en} Antardasha colours your immediate months with ${adGuide.key.en}.`,
        `${PLANET_INFO[adLord].hi} अंतर्दशा आपके निकट के महीनों को ${adGuide.key.hi} से रंगती है।`
      ),
      how: adGuide.remedy,
    });
  }
  const lagnaLord = RASHIS[k.lagnaRashi].lord;
  addRemedy({
    title: B(`Lagna lord strength — ${PLANET_INFO[lagnaLord].en}`, `लग्नेश बल — ${PLANET_INFO[lagnaLord].hi}`),
    why: B(
      `Your Lagna lord ${PLANET_INFO[lagnaLord].en} shapes your body, confidence and vitality.`,
      `आपका लग्नेश ${PLANET_INFO[lagnaLord].hi} आपके शरीर, आत्मविश्वास और ओज को आकार देता है।`
    ),
    how: PLANET_GUIDE[lagnaLord].remedy,
  });
  if (k.sadeSati.active) {
    addRemedy({
      title: B('Sade Sati support — Saturn discipline', 'साढ़े साती सहायता — शनि अनुशासन'),
      why: B(
        'Sade Sati is a maturing phase of Saturn, not a punishment. Routine, service and health care reduce its pressure.',
        'साढ़े साती शनि का परिपक्वता चरण है, दंड नहीं। दिनचर्या, सेवा और स्वास्थ्य-देखभाल इसका दबाव घटाते हैं।'
      ),
      how: PLANET_GUIDE.Saturn.remedy,
    });
  }
  for (const u of rotate(UNIVERSAL_REMEDIES, k.lagnaRashi, 2)) addRemedy(u);

  // ---- Mantra
  const mantra = {
    text: mdGuide.mantra,
    translit: mdGuide.mantra,
    planet: B(PLANET_INFO[mdLord].en, PLANET_INFO[mdLord].hi),
    deity: mdGuide.deity,
    day: mdGuide.day,
    meaning: B(
      `"I bow to the divine energy of ${mdGuide.deity.en}; may the grace of ${PLANET_INFO[mdLord].en} guide my ${mdGuide.key.en} with wisdom."`,
      `"${mdGuide.deity.hi} की दिव्य ऊर्जा को नमन; ${PLANET_INFO[mdLord].hi} की कृपा मेरे ${mdGuide.key.hi} को प्रज्ञा से मार्ग दिखाए।"`
    ),
    when: B(
      `Chant ${mdGuide.mantra} 11 times (or 108 on ${mdGuide.day.en}) at sunrise or before starting your day. Sit quietly for one minute after. Zero cost — no gemstone, puja package or paid ritual is needed.`,
      `सूर्योदय पर या दिन शुरू करने से पहले ${mdGuide.mantra} 11 बार (${mdGuide.day.hi} को 108 बार) जपें। बाद में एक मिनट शांत बैठें। पूर्णतः निःशुल्क — किसी रत्न, पूजा पैकेज या भुगतान वाले अनुष्ठान की आवश्यकता नहीं।`
    ),
  };

  const closing = B(
    'Astrology here is a mirror for reflection, not a verdict. Your effort, choices and kindness shape the next five years more than any planet. Return to this report on your birthday each year, review your Action Planner, and be gentle with yourself along the way. You are not behind — you are becoming.',
    'यहाँ ज्योतिष चिंतन का दर्पण है, कोई अंतिम फ़ैसला नहीं। आपके प्रयास, चुनाव और दयालुता अगले पाँच वर्षों को किसी भी ग्रह से अधिक आकार देते हैं। हर जन्मदिन पर इस रिपोर्ट पर लौटें, अपना एक्शन प्लानर देखें, और अपने साथ कोमल रहें। आप पीछे नहीं हैं — आप बन रहे हैं।'
  );

  return {
    id: `sukhi_report_${now.getTime()}`,
    generatedAt: now.toISOString(),
    input,
    profile,
    kundali: k,
    birth: {
      dateLabel: fmtDisplayDate(input.date, 'en'),
      timeLabel: fmtDisplayTime(input.time, 'en'),
      place: input.cityName,
      lagna: B(`${lagnaR.en} (${k.lagnaDegInSign.toFixed(1)}°)`, `${lagnaR.hi} (${k.lagnaDegInSign.toFixed(1)}°)`),
      moonRashi: B(moonR.en, moonR.hi),
      sunRashi: B(sunR.en, sunR.hi),
      nakshatra: B(`${nak.en} (Pada ${moon.pada})`, `${nak.hi} (चरण ${moon.pada})`),
      nakshatraLord: B(PLANET_INFO[nak.lord].en, PLANET_INFO[nak.lord].hi),
      gana: B(gana, GANA_HI[gana]),
      currentDasha: mdAdLabel,
    },
    snapshot: {
      scores,
      overall,
      oneLine,
      strengths: strengths.slice(0, 4),
      growthEdges: growthEdges.slice(0, 4),
      tags,
    },
    heart: {
      headline: B(
        `${RASHIS[seventhRashi].en} 7th house · Venus in ${RASHIS[venus.rashi].en} · ${primary.name.en}`,
        `${RASHIS[seventhRashi].hi} सप्तम भाव · शुक्र ${RASHIS[venus.rashi].hi} में · ${primary.name.hi}`
      ),
      moonNature,
      venusLove,
      seventhHouse: {
        rashi: seventhRashi,
        rashiName: B(RASHIS[seventhRashi].en, RASHIS[seventhRashi].hi),
        lord: seventhLord,
        lordHouse: seventhLordP.house,
        occupants: occ7,
        analysis: B(seventhAnalysisEn, seventhAnalysisHi),
      },
      loveLanguage: {
        primaryId,
        primaryName: primary.name,
        secondaryName: secondary.name,
        essence: primary.essence,
        need: primary.need,
        hurt: primary.hurt,
        ask: primary.ask,
        give: primary.give,
        secondaryEssence: secondary.essence,
      },
      magneticAura,
      attachmentStyle,
      manglikNote,
      currentLoveChapter,
      healingEdge,
      compatibilityNotes,
    },
    purpose: {
      tenthRashi,
      tenthRashiName: B(RASHIS[tenthRashi].en, RASHIS[tenthRashi].hi),
      lord: tenthLord,
      lordHouse: tenthLordP.house,
      occupants: occ10,
      headline: B(
        `${RASHIS[tenthRashi].en} 10th house · lord ${PLANET_INFO[tenthLord].en} in house ${tenthLordP.house}`,
        `${RASHIS[tenthRashi].hi} दशम भाव · स्वामी ${PLANET_INFO[tenthLord].hi} ${houseHi(tenthLordP.house)} भाव में`
      ),
      analysis: purposeAnalysis,
      careerFields: careerFields.slice(0, 5),
      purposeSentence,
      wealthNote,
      studyAdvice,
    },
    communication: {
      style: commStyle,
      strength: commStrength,
      watchOut: commWatch,
      scripts: commScripts,
      listeningTips: LISTENING_TIPS,
    },
    healing: {
      theme: healingTheme,
      innerChild,
      selfLove,
      dailyRoutine,
      breathing: [breathA, breathB],
      journalingPrompts,
      shadowWork,
      supportNote,
    },
    remedies,
    mantra,
    years,
    timeline: {
      currentMd: mdLord,
      currentAd: adLord,
      mdStart: mdNow.start,
      mdEnd: mdNow.end,
      adEnd: adNow ? adNow.end : mdNow.end,
      upcoming: upcoming.map((a) => ({ md: a.md, ad: a.ad, from: a.start, to: a.end })),
    },
    closing,
    helplines: HELPLINES,
  };
}

function lagnaRaindex(lagnaRashi: number): number {
  return (lagnaRashi * 2 + 1) % DAILY_ROUTINE.length;
}

// ---------------------------------------------------------------------
// Plain-text export (copy / share / download)
// ---------------------------------------------------------------------
export function reportToText(report: SukhiReport, lang: 'en' | 'hi'): string {
  const t = (b: BiText) => (lang === 'hi' ? b.hi : b.en);
  const lines: string[] = [];
  const title = lang === 'hi' ? 'सुखी AI — 5 वर्षीय जीवन, प्रेम व उपचार योजना' : 'Sukhi AI — 5-Year Life, Love & Healing Plan';
  lines.push(`✨ ${title}`);
  lines.push(`${report.input.name} · ${report.birth.dateLabel} · ${report.birth.timeLabel} · ${report.birth.place}`);
  lines.push(`${lang === 'hi' ? 'लग्न' : 'Lagna'}: ${t(report.birth.lagna)} | ${lang === 'hi' ? 'चंद्र राशि' : 'Moon'}: ${t(report.birth.moonRashi)} | ${lang === 'hi' ? 'नक्षत्र' : 'Nakshatra'}: ${t(report.birth.nakshatra)}`);
  lines.push(`${lang === 'hi' ? 'वर्तमान दशा' : 'Current Dasha'}: ${t(report.birth.currentDasha)}`);
  lines.push('');
  lines.push(`— ${lang === 'hi' ? 'सारांश' : 'SNAPSHOT'} —`);
  lines.push(t(report.snapshot.oneLine));
  lines.push(
    `${lang === 'hi' ? 'करियर' : 'Career'}: ${report.snapshot.scores.career}/10 · ${lang === 'hi' ? 'धन' : 'Finance'}: ${report.snapshot.scores.finance}/10 · ${lang === 'hi' ? 'स्वास्थ्य' : 'Health'}: ${report.snapshot.scores.health}/10 · ${lang === 'hi' ? 'रिश्ते' : 'Relationships'}: ${report.snapshot.scores.relationships}/10`
  );
  report.snapshot.strengths.forEach((s) => lines.push(`✓ ${t(s)}`));
  report.snapshot.growthEdges.forEach((s) => lines.push(`→ ${t(s)}`));
  lines.push('');
  lines.push(`— ${lang === 'hi' ? 'हृदय मानचित्र' : 'HEART MAP'} —`);
  lines.push(`${lang === 'hi' ? 'भावनात्मक स्वभाव' : 'Emotional nature'}: ${t(report.heart.moonNature)}`);
  lines.push(`${lang === 'hi' ? 'प्रेम शैली' : 'Love style'}: ${t(report.heart.venusLove)}`);
  lines.push(`${lang === 'hi' ? 'सप्तम भाव' : '7th house'}: ${t(report.heart.seventhHouse.analysis)}`);
  lines.push(
    `${lang === 'hi' ? 'प्रेम-भाषा' : 'Love language'}: ${t(report.heart.loveLanguage.primaryName)} + ${t(report.heart.loveLanguage.secondaryName)}`
  );
  lines.push(t(report.heart.loveLanguage.essence));
  lines.push(`${lang === 'hi' ? 'आवश्यकता' : 'Need'}: ${t(report.heart.loveLanguage.need)}`);
  lines.push(`${lang === 'hi' ? 'चुभता है' : 'Hurts'}: ${t(report.heart.loveLanguage.hurt)}`);
  lines.push(`${lang === 'hi' ? 'कहने का तरीका' : 'How to ask'}: ${t(report.heart.loveLanguage.ask)}`);
  lines.push(`${lang === 'hi' ? 'चुंबकीय आभा' : 'Magnetic aura'}: ${t(report.heart.magneticAura)}`);
  lines.push(t(report.heart.attachmentStyle));
  lines.push(t(report.heart.manglikNote));
  lines.push(`${lang === 'hi' ? 'वर्तमान प्रेम अध्याय' : 'Current love chapter'}: ${t(report.heart.currentLoveChapter)}`);
  lines.push('');
  lines.push(`— ${lang === 'hi' ? 'उद्देश्य मानचित्र' : 'PURPOSE MAP'} —`);
  lines.push(t(report.purpose.analysis));
  lines.push(`${lang === 'hi' ? 'करियर क्षेत्र' : 'Career fields'}: ${report.purpose.careerFields.map(t).join(' · ')}`);
  lines.push(t(report.purpose.purposeSentence));
  lines.push(t(report.purpose.wealthNote));
  lines.push(t(report.purpose.studyAdvice));
  lines.push('');
  lines.push(`— ${lang === 'hi' ? '5 वर्षीय रोडमैप' : '5-YEAR ROADMAP'} —`);
  for (const y of report.years) {
    lines.push('');
    lines.push(`▸ ${y.label} (${lang === 'hi' ? 'आयु' : 'age'} ${y.age}) — ${t(y.theme)} · ${lang === 'hi' ? 'गोचर बल' : 'Transit strength'} ${y.transitStrength}/10 · ${lang === 'hi' ? 'वर्ष फल' : 'Outcome'} ${y.outcomeScore}/10`);
    lines.push(t(y.summary));
    lines.push(`${lang === 'hi' ? 'करियर' : 'Career'}: ${t(y.career)}`);
    lines.push(`${lang === 'hi' ? 'प्रेम' : 'Love'}: ${t(y.love)}`);
    lines.push(`${lang === 'hi' ? 'स्वास्थ्य' : 'Health'}: ${t(y.health)}`);
    lines.push(`🎯 ${t(y.focusPhrase)}`);
    lines.push(`✅ ${lang === 'hi' ? 'बढ़ाएँ' : 'Increase'}: ${y.increase.map(t).join(' | ')}`);
    lines.push(`🚫 ${lang === 'hi' ? 'बचें' : 'Avoid'}: ${y.avoid.map(t).join(' | ')}`);
    lines.push(`🟢 ${lang === 'hi' ? 'वृद्धि विंडो' : 'Growth window'}: ${t(y.growthWindow)}`);
    lines.push(`🔴 ${lang === 'hi' ? 'सावधानी विंडो' : 'Caution window'}: ${t(y.cautionWindow)}`);
  }
  lines.push('');
  lines.push(`— ${lang === 'hi' ? 'संवाद मार्गदर्शिका' : 'COMMUNICATION GUIDE'} —`);
  lines.push(t(report.communication.style));
  report.communication.scripts.forEach((s) => {
    lines.push(`• ${t(s.situation)}: ${t(s.script)}`);
  });
  lines.push('');
  lines.push(`— ${lang === 'hi' ? 'उपचार व उपाय' : 'HEALING & REMEDIES'} —`);
  lines.push(t(report.healing.theme));
  report.healing.selfLove.forEach((s) => lines.push(`♥ ${t(s)}`));
  report.remedies.forEach((r) => lines.push(`• ${t(r.title)}: ${t(r.how)}`));
  lines.push(`🕉 ${report.mantra.translit} — ${t(report.mantra.when)}`);
  lines.push('');
  lines.push(t(report.closing));
  lines.push('');
  lines.push(lang === 'hi' ? 'DailyBodh Astro — 100% निःशुल्क, ऑफलाइन, शून्य API। डेटा आपके ब्राउज़र से बाहर नहीं जाता।' : 'DailyBodh Astro — 100% free, offline, zero API. Your data never leaves your browser.');
  return lines.join('\n');
}

export { tx, fmtDisplayDate, fmtDisplayTime };
export type { SukhiInput, SukhiPlace, SukhiReport, SukhiScores, RelationshipStatus };
