import {
  PLANET_INFO,
  RASHIS,
  buildVimshottariTree,
  getAyanamsa,
  norm360,
  tropicalPlanetLongitude,
  type DashaTreeMahadasha,
  type KundaliData,
  type PlanetPlacement,
} from './vedic';
import type { AyanamsaType, BiText, PlanetKey } from './types';
import { B, PLANET_GUIDE, ELEMENT_GUIDE, HOUSE_THEME, rashiElement } from './sukhiData';
import type { SukhiAntardashaSpan, SukhiScores, SukhiYearPlan } from './sukhiTypes';

const YEAR_MS = 365.2425 * 86400000;

export function roundHalf(n: number): number {
  return Math.round(n * 2) / 2;
}

export function clamp(n: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, n));
}

export function fmtDateShort(d: Date): string {
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yy = String(d.getFullYear()).slice(-2);
  return `${dd}/${mm}/${yy}`;
}

export function fmtMonthYearShort(d: Date): string {
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yy = String(d.getFullYear()).slice(-2);
  return `${mm}/${yy}`;
}

/**
 * Overall promise of a planet from its natal placement (−2 … +2.5).
 * Used both for chart scores and Vimshottari period quality.
 */
export function planetQuality(p: PlanetPlacement): number {
  let q = 0;
  if (p.planet === 'Rahu' || p.planet === 'Ketu') {
    q += [3, 6, 10, 11].includes(p.house) ? 0.7 : [1, 5, 9].includes(p.house) ? 0.2 : -0.15;
  } else {
    q += p.dignity === 'Exalted' ? 1.4 : p.dignity === 'Own' ? 0.9 : p.dignity === 'Debilitated' ? -1.3 : 0;
    q += [5, 9].includes(p.house)
      ? 0.75
      : [1, 4, 7, 10].includes(p.house)
        ? 0.55
        : [3, 6, 11].includes(p.house)
          ? 0.15
          : [8, 12].includes(p.house)
            ? -0.55
            : -0.05;
    if (p.combust) q -= 0.7;
    if (p.retrograde && p.planet !== 'Sun' && p.planet !== 'Moon') q += 0.1;
  }
  const nature: Record<PlanetKey, number> = {
    Jupiter: 0.25, Venus: 0.2, Mercury: 0.1, Moon: 0.1, Sun: 0, Mars: -0.05, Saturn: -0.1, Rahu: 0, Ketu: 0,
  };
  q += nature[p.planet];
  return q;
}

export function findDashaAt(tree: DashaTreeMahadasha[], date: Date): DashaTreeMahadasha {
  const t = date.getTime();
  return tree.find((md) => t >= md.start.getTime() && t < md.end.getTime()) ?? (t < tree[0].start.getTime() ? tree[0] : tree[tree.length - 1]);
}

export interface TransitInfo {
  date: Date;
  saturnRashi: number;
  jupiterRashi: number;
  rahuRashi: number;
  saturnHouse: number; // from natal Moon, 1..12
  jupiterHouse: number;
  rahuHouse: number;
  satQ: number;
  jupQ: number;
  rahuQ: number;
  strength: number; // 0..10, half-point steps
  sadePhase: 'none' | 'rising' | 'peak' | 'setting';
}

export function transitsAt(date: Date, moonRashi: number, ayanamsa: AyanamsaType = 'lahiri'): TransitInfo {
  const ayan = getAyanamsa(date, ayanamsa);
  const rashiOf = (p: PlanetKey) => Math.floor(norm360(tropicalPlanetLongitude(p, date) - ayan) / 30);
  const saturnRashi = rashiOf('Saturn');
  const jupiterRashi = rashiOf('Jupiter');
  const rahuRashi = rashiOf('Rahu');
  const houseFromMoon = (rashi: number) => ((rashi - moonRashi + 12) % 12) + 1;
  const saturnHouse = houseFromMoon(saturnRashi);
  const jupiterHouse = houseFromMoon(jupiterRashi);
  const rahuHouse = houseFromMoon(rahuRashi);

  const satQ =
    saturnHouse === 1 ? -1.15 : saturnHouse === 12 || saturnHouse === 2 ? -0.9 : saturnHouse === 8 ? -0.7 : saturnHouse === 4 ? -0.3 : saturnHouse === 3 || saturnHouse === 6 || saturnHouse === 11 ? 0.6 : 0;
  const jupQ = [2, 5, 7, 9, 11].includes(jupiterHouse) ? 1.0 : [1, 4, 8].includes(jupiterHouse) ? 0.55 : -0.25;
  const rahuQ = [3, 6, 10, 11].includes(rahuHouse) ? 0.35 : -0.2;
  const sadePhase: TransitInfo['sadePhase'] = saturnHouse === 12 ? 'rising' : saturnHouse === 1 ? 'peak' : saturnHouse === 2 ? 'setting' : 'none';
  const strength = roundHalf(clamp(6.0 + 1.15 * jupQ + 0.95 * satQ + 0.35 * rahuQ, 3.5, 9.5));
  return { date, saturnRashi, jupiterRashi, rahuRashi, saturnHouse, jupiterHouse, rahuHouse, satQ, jupQ, rahuQ, strength, sadePhase };
}

const FOCUS_PHRASES: Record<PlanetKey, BiText[]> = {
  Sun: [
    B('Stand in your light without waiting for applause.', 'बिना तालियों की प्रतीक्षा किए अपने प्रकाश में खड़े रहें।'),
    B('Quiet confidence speaks louder than noise.', 'शांत आत्मविश्वास शोर से अधिक सुना जाता है।'),
  ],
  Moon: [
    B('A calm mind is the softest strength.', 'शांत मन सबसे कोमल शक्ति है।'),
    B('Feel it fully, then let the water settle.', 'भावना को पूरा महसूस करें, फिर जल को थमने दें।'),
  ],
  Mars: [
    B('Channel the fire; do not burn the bridge.', 'अग्नि को दिशा दें; पुल मत जलाइए।'),
    B('Courage is action with a cool head.', 'साहस ठंडे मस्तिष्क के साथ किया गया कर्म है।'),
  ],
  Mercury: [
    B('Say it clearly, kindly and once.', 'स्पष्ट, दयालु और एक बार कहिए।'),
    B('Listen more than you rehearse.', 'अभ्यास से अधिक सुनिए।'),
  ],
  Jupiter: [
    B('Grow generously; share what you learn.', 'उदारता से बढ़िए; जो सीखें वह बाँटिए।'),
    B('Grace multiplies when gratitude is practised.', 'कृतज्ञता के अभ्यास से कृपा बढ़ती है।'),
  ],
  Venus: [
    B('Love yourself as devotedly as you love others.', 'जितने प्रेम से आप दूसरों को चाहते हैं, उतने ही समर्पण से स्वयं को चाहिए।'),
    B('Beauty grows where you slow down and receive.', 'जहाँ आप ठहरते और स्वीकारते हैं, वहाँ सौंदर्य खिलता है।'),
  ],
  Saturn: [
    B('Slow is steady; steady is strong.', 'धीमा ही स्थिर है; स्थिर ही शक्तिशाली है।'),
    B('Small daily discipline becomes quiet destiny.', 'छोटा दैनिक अनुशासन शांत भाग्य बनता है।'),
  ],
  Rahu: [
    B('Ambitious feet, grounded roots.', 'महत्वाकांक्षी कदम, ज़मीनी जड़ें।'),
    B('Choose clarity over urgency.', 'जल्दबाज़ी से अधिक स्पष्टता चुनिए।'),
  ],
  Ketu: [
    B('In stillness, the real answer appears.', 'मौन में ही सच्चा उत्तर दिखता है।'),
    B('Let go a little; receive a lot.', 'थोड़ा छोड़िए; बहुत कुछ पाइए।'),
  ],
};

const PLANET_ACTION: Record<PlanetKey, { increase: BiText; avoid: BiText }> = {
  Sun: {
    increase: B('Take visible ownership of one project and write down your wins.', 'एक परियोजना की स्पष्ट ज़िम्मेदारी लें और अपनी उपलब्धियाँ लिखें।'),
    avoid: B('Do not turn feedback into an ego battle or chase applause.', 'सुझाव को अहं की लड़ाई न बनाएँ और तालियों के पीछे न भागें।'),
  },
  Moon: {
    increase: B('Protect sleep, hydrate, and name one feeling daily to a trusted person.', 'नींद की रक्षा करें, जल पिएँ, और रोज़ एक भावना विश्वसनीय व्यक्ति को बताएँ।'),
    avoid: B('Do not make big decisions when emotionally flooded or sleep-deprived.', 'भावनात्मक रूप से अभिभूत या नींद से वंचित होने पर बड़े निर्णय न लें।'),
  },
  Mars: {
    increase: B('Use the extra drive for a fitness routine and finishing pending tasks.', 'अतिरिक्त ऊर्जा को व्यायाम और अधूरे काम पूरे करने में लगाएँ।'),
    avoid: B('Avoid heated replies, road rash and starting fights you do not need to win.', 'गरमागरम उत्तर, तेज़ रफ़्तार और अनावश्यक झगड़ों से बचें।'),
  },
  Mercury: {
    increase: B('Learn a marketable skill and put your ideas in writing.', 'एक उपयोगी कौशल सीखें और विचार लिखकर रखें।'),
    avoid: B('Avoid overthinking, gossip and signing documents without reading them.', 'अति-चिंतन, गपशप और बिना पढ़े दस्तावेज़ों पर हस्ताक्षर से बचें।'),
  },
  Jupiter: {
    increase: B('Find a mentor, take a course, and help someone with what you already know.', 'गुरु/मार्गदर्शक खोजें, कोर्स करें, और अपने ज्ञान से किसी की मदद करें।'),
    avoid: B('Avoid overpromising, overeating and blind optimism — read the fine print.', 'अधिक वादे, अति-भोजन और अंध आशावाद से बचें — बारीक शर्तें पढ़ें।'),
  },
  Venus: {
    increase: B('Invest in relationships, art and self-care; say yes to beauty and love.', 'रिश्तों, कला और आत्म-देखभाल में निवेश करें; सौंदर्य और प्रेम को हाँ कहें।'),
    avoid: B('Avoid people-pleasing, impulse shopping and avoiding hard conversations.', 'लोगों को खुश रखने, भावुक खरीदारी और कठिन बातचीत टालने से बचें।'),
  },
  Saturn: {
    increase: B('Keep one boring routine daily and finish one delayed task each week.', 'रोज़ एक साधारण दिनचर्या निभाएँ और हर सप्ताह एक टाला काम पूरा करें।'),
    avoid: B('Avoid isolation, self-criticism and shortcuts — shortcuts cost more later.', 'एकांत, आत्म-आलोचना और शॉर्टकट से बचें — शॉर्टकट बाद में महँगे पड़ते हैं।'),
  },
  Rahu: {
    increase: B('Upgrade digital skills and build one bold, well-researched project.', 'डिजिटल कौशल बढ़ाएँ और एक साहसिक, शोधपूर्ण परियोजना बनाएँ।'),
    avoid: B('Avoid get-rich-quick schemes, late-night scrolling and decisions made in anxiety.', 'जल्दी अमीर बनने के जाल, देर रात स्क्रॉलिंग और चिंता में लिए निर्णयों से बचें।'),
  },
  Ketu: {
    increase: B('Keep a daily 10-minute silence and simplify your commitments.', 'रोज़ 10 मिनट मौन रखें और अपनी प्रतिबद्धताएँ सरल बनाएँ।'),
    avoid: B('Avoid withdrawing from people you love; say "I need space" instead of disappearing.', 'प्रियजनों से कटने से बचें; गायब होने के बजाय कहें "मुझे थोड़ा समय चाहिए"।'),
  },
};

const MONTHS_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTHS_HI = ['जन', 'फ़र', 'मार्च', 'अप्रै', 'मई', 'जून', 'जुल', 'अग', 'सित', 'अक्तू', 'नव', 'दिस'];

function compressMonths(months: number[], names: string[]): string {
  if (months.length === 0) return '';
  if (months.length === 12) return `${names[0]}–${names[11]}`;
  const parts: string[] = [];
  let start = months[0];
  let prev = months[0];
  for (let i = 1; i <= months.length; i++) {
    const cur = months[i];
    if (cur !== prev + 1) {
      parts.push(start === prev ? names[start] : `${names[start]}–${names[prev]}`);
      start = cur;
    }
    prev = cur;
  }
  return parts.join(', ');
}

function monthWindow(
  year: number,
  test: (t: TransitInfo) => boolean,
  moonRashi: number,
  ayanamsa: AyanamsaType,
  fallbackMonths: number[] = []
): { en: string; hi: string; months: number[] } {
  const months: number[] = [];
  for (let m = 0; m < 12; m++) {
    const mid = new Date(year, m, 15, 12, 0, 0);
    if (test(transitsAt(mid, moonRashi, ayanamsa))) months.push(m);
  }
  const used = months.length > 0 ? months : fallbackMonths;
  return {
    months: used,
    en: compressMonths(used, MONTHS_EN),
    hi: compressMonths(used, MONTHS_HI),
  };
}

const ORD_EN = ['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th', '9th', '10th', '11th', '12th'];
const ORD_HI = ['पहले', 'दूसरे', 'तीसरे', 'चौथे', 'पाँचवें', 'छठे', 'सातवें', 'आठवें', 'नौवें', 'दसवें', 'ग्यारहवें', 'बारहवें'];
const ordEn = (h: number) => ORD_EN[Math.max(1, Math.min(12, h)) - 1];
const ordHi = (h: number) => ORD_HI[Math.max(1, Math.min(12, h)) - 1];

function scoreWord(score: number): { en: string; hi: string } {
  if (score >= 8) return { en: 'excellent', hi: 'उत्कृष्ट' };
  if (score >= 7) return { en: 'strong', hi: 'मज़बूत' };
  if (score >= 6) return { en: 'moderate', hi: 'मध्यम' };
  if (score >= 5) return { en: 'mixed', hi: 'मिश्रित' };
  return { en: 'testing', hi: 'परीक्षा भरा' };
}

function buildTransitNote(t: TransitInfo, moonRashi: number): BiText {
  const satHouse = t.saturnHouse;
  const jupHouse = t.jupiterHouse;
  const satLabelEn =
    t.sadePhase === 'rising'
      ? 'first (rising) phase of Sade Sati'
      : t.sadePhase === 'peak'
        ? 'peak phase of Sade Sati'
        : t.sadePhase === 'setting'
          ? 'final (setting) phase of Sade Sati'
          : '';
  const satLabelHi =
    t.sadePhase === 'rising'
      ? 'साढ़े साती का प्रथम (उदय) चरण'
      : t.sadePhase === 'peak'
        ? 'साढ़े साती का शिखर चरण'
        : t.sadePhase === 'setting'
          ? 'साढ़े साती का अंतिम (अस्त) चरण'
          : '';

  const jupEn =
    t.jupQ >= 0.55
      ? `Jupiter moves through your ${ordEn(jupHouse)} house from the Moon (${RASHIS[t.jupiterRashi].en}) — a supportive transit for growth, guidance and opening doors.`
      : `Jupiter moves through your ${ordEn(jupHouse)} house from the Moon (${RASHIS[t.jupiterRashi].en}) — a transit that rewards realistic planning over wishful expansion.`;
  const jupHi =
    t.jupQ >= 0.55
      ? `गुरु चंद्र से आपके ${ordHi(jupHouse)} भाव (${RASHIS[t.jupiterRashi].hi}) से गुज़र रहे हैं — विकास, मार्गदर्शन और अवसरों के लिए सहायक गोचर।`
      : `गुरु चंद्र से आपके ${ordHi(jupHouse)} भाव (${RASHIS[t.jupiterRashi].hi}) से गुज़र रहे हैं — यह गोचर इच्छाओं से अधिक यथार्थपरक योजना का फल देता है।`;

  const satEn =
    satLabelEn !== ''
      ? `Saturn is in your ${ordEn(satHouse)} house from the Moon — the ${satLabelEn}. It asks for patience, health care and slow, honest effort.`
      : t.satQ > 0.3
        ? `Saturn transits your ${ordEn(satHouse)} house from the Moon — a favourable position that rewards steady, focused work.`
        : `Saturn transits your ${ordEn(satHouse)} house from the Moon — a neutral position that rewards routine and consistency.`;
  const satHi =
    satLabelHi !== ''
      ? `शनि चंद्र से आपके ${ordHi(satHouse)} भाव में हैं — ${satLabelHi}। यह धैर्य, स्वास्थ्य-सावधानी और धीमे ईमानदार प्रयास की माँग करता है।`
      : t.satQ > 0.3
        ? `शनि चंद्र से आपके ${ordHi(satHouse)} भाव से गुज़र रहे हैं — यह अनुकूल स्थिति स्थिर, केंद्रित कर्म को पुरस्कृत करती है।`
        : `शनि चंद्र से आपके ${ordHi(satHouse)} भाव से गुज़र रहे हैं — यह तटस्थ स्थिति दिनचर्या और निरंतरता को फल देती है।`;

  void moonRashi;
  return B(`${jupEn} ${satEn}`, `${jupHi} ${satHi}`);
}

export interface YearPlanOptions {
  kundali: KundaliData;
  birthYear: number;
  ayanamsa: AyanamsaType;
  scores: SukhiScores;
  startYear?: number;
  count?: number;
  now?: Date;
}

export function buildYearPlans(opts: YearPlanOptions): SukhiYearPlan[] {
  const { kundali, birthYear, ayanamsa, scores } = opts;
  const startYear = opts.startYear ?? (opts.now ?? new Date()).getFullYear();
  const count = opts.count ?? 5;
  const now = opts.now ?? new Date();
  const nowMs = now.getTime();
  const moon = kundali.planets.find((p) => p.planet === 'Moon')!;
  const moonRashi = moon.rashi;
  const planets = kundali.planets;
  const byPlanet = (k: PlanetKey) => planets.find((p) => p.planet === k)!;
  const tree = buildVimshottariTree(moon.siderealLon, kundali.utcDate);
  const avgScore = (scores.career + scores.finance + scores.health + scores.relationships) / 4;
  const elGuide = ELEMENT_GUIDE[rashiElement(moonRashi)];

  const plans: SukhiYearPlan[] = [];

  for (let i = 0; i < count; i++) {
    const year = startYear + i;
    const yStart = new Date(year, 0, 1).getTime();
    const yEnd = new Date(year + 1, 0, 1).getTime();
    const yearMid = new Date(year, 6, 1, 12, 0, 0);

    interface YearSpan {
      md: PlanetKey;
      ad: PlanetKey;
      start: number;
      end: number;
    }
    const yearSpans: YearSpan[] = [];
    for (const m of tree) {
      for (const ad of m.antardashas) {
        const s = Math.max(ad.start.getTime(), yStart);
        const e = Math.min(ad.end.getTime(), yEnd);
        if (e > s) yearSpans.push({ md: m.lord, ad: ad.lord, start: s, end: e });
      }
    }
    yearSpans.sort((a, b) => a.start - b.start);
    const spans: SukhiAntardashaSpan[] = yearSpans.map((s) => ({
      lord: s.ad,
      from: new Date(s.start),
      to: new Date(s.end),
      isActiveNow: nowMs >= s.start && nowMs < s.end,
    }));
    // The main Mahadasha–Antardasha pair is the one covering the largest part of the year.
    const mainSpan = yearSpans.length > 0 ? yearSpans.reduce((best, cur) => (cur.end - cur.start > best.end - best.start ? cur : best)) : null;
    const mdLord: PlanetKey = mainSpan ? mainSpan.md : findDashaAt(tree, yearMid).lord;
    const adLord: PlanetKey = mainSpan ? mainSpan.ad : mdLord;

    const mdG = PLANET_GUIDE[mdLord];
    const adG = PLANET_GUIDE[adLord];
    const mdP = byPlanet(mdLord);
    const adP = byPlanet(adLord);
    const adHouse = HOUSE_THEME[adP.house - 1];

    const transit = transitsAt(yearMid, moonRashi, ayanamsa);
    const transitNote = buildTransitNote(transit, moonRashi);

    const dashaQ = 0.6 * planetQuality(mdP) + 0.4 * planetQuality(adP);
    const dashaNorm = clamp(5.2 + 1.25 * dashaQ + 0.35 * (avgScore - 6.5), 3.5, 9.5);
    const outcomeScore = roundHalf(clamp(0.55 * transit.strength + 0.45 * dashaNorm, 3.5, 9.5));
    const outWord = scoreWord(outcomeScore);
    const age = year - birthYear;

    const mdNameEn = PLANET_INFO[mdLord].en;
    const adNameEn = PLANET_INFO[adLord].en;
    const mdNameHi = PLANET_INFO[mdLord].hi;
    const adNameHi = PLANET_INFO[adLord].hi;

    const adDignityEn =
      adP.planet === 'Rahu' || adP.planet === 'Ketu'
        ? adP.house === 3 || adP.house === 6 || adP.house === 10 || adP.house === 11
          ? ' It sits in a house that suits the nodes, giving courage and unconventional progress.'
          : ' As a node, it works best when you stay grounded and avoid impulsive leaps.'
        : adP.dignity === 'Exalted'
          ? ' It is exalted here, so its best qualities are available to you with less effort.'
          : adP.dignity === 'Own'
            ? ' It is in its own sign, giving steady and reliable results.'
            : adP.dignity === 'Debilitated'
              ? ' It is debilitated here, so its lessons arrive through extra practice and patience rather than shortcuts.'
              : '';
    const adDignityHi =
      adP.planet === 'Rahu' || adP.planet === 'Ketu'
        ? adP.house === 3 || adP.house === 6 || adP.house === 10 || adP.house === 11
          ? ' राहु-केतु के लिए यह भाव अनुकूल है, जो साहस और अपरंपरागत प्रगति देता है।'
          : ' राहु-केतु के लिए ज़मीनी रहना और आवेगी छलाँगों से बचना सर्वोत्तम है।'
        : adP.dignity === 'Exalted'
          ? ' यह यहाँ उच्च का है, इसलिए इसके श्रेष्ठ गुण कम परिश्रम में उपलब्ध हैं।'
          : adP.dignity === 'Own'
            ? ' यह अपनी राशि में है, जिससे स्थिर और भरोसेमंद परिणाम मिलते हैं।'
            : adP.dignity === 'Debilitated'
              ? ' यह यहाँ नीच का है, इसलिए इसके पाठ शॉर्टकट से नहीं, अधिक अभ्यास और धैर्य से आते हैं।'
              : '';

    const theme = B(
      `${mdG.key.en} — expressed through ${adG.key.en.toLowerCase()}`,
      `${mdG.key.hi} — ${adG.key.hi} के माध्यम से`
    );

    const summaryEn = `${year}-${String((year + 1) % 100).padStart(2, '0')} places ${adNameEn} Antardasha inside your ${mdNameEn} Mahadasha. ${adG.life.en} Since ${adNameEn} sits in your ${ordEn(adP.house)} house (${adHouse.en}), this year pushes you to work on ${adHouse.en}.${adDignityEn} ${transitNote.en} Overall, the year's promise is ${outWord.en} (${outcomeScore}/10).`;
    const summaryHi = `${year}-${String((year + 1) % 100).padStart(2, '0')} में ${mdNameHi} महादशा के भीतर ${adNameHi} की अंतर्दशा चल रही है। ${adG.life.hi} चूँकि ${adNameHi} आपके ${ordHi(adP.house)} भाव (${adHouse.hi}) में है, यह वर्ष आपको ${adHouse.hi} पर काम करने की ओर मोड़ता है।${adDignityHi} ${transitNote.hi} कुल मिलाकर वर्ष का फल ${outWord.hi} रहने का संकेत है (${outcomeScore}/10)।`;

    const careerEn = `${mdG.career.en} ${adG.career.en} ${
      outcomeScore >= 7.5
        ? 'This is an active year: pitch, apply, negotiate or launch. Put your name on your work.'
        : outcomeScore >= 6
          ? 'Steady progress is likely: sharpen your skills, deliver reliably, and keep building visibility one project at a time.'
          : 'Consolidate rather than gamble: finish what is pending, upgrade a skill and avoid sudden job switches without a written offer.'
    }`;
    const careerHi = `${mdG.career.hi} ${adG.career.hi} ${
      outcomeScore >= 7.5
        ? 'यह सक्रिय वर्ष है: प्रस्ताव भेजें, आवेदन करें, मोलभाव करें या नई शुरुआत करें। अपने काम पर अपना नाम लिखें।'
        : outcomeScore >= 6
          ? 'स्थिर प्रगति संभव है: कौशल तेज़ करें, भरोसेमंद काम दें, और एक-एक परियोजना से पहचान बनाएँ।'
          : 'जुआ न खेलें, सुदृढ़ता बनाएँ: अधूरा काम पूरा करें, कौशल बढ़ाएँ और लिखित प्रस्ताव के बिना अचानक नौकरी न बदलें।'
    }`;

    const loveTransitEn =
      transit.jupiterHouse === 7 || transit.jupiterHouse === 5 || transit.jupiterHouse === 2
        ? 'Jupiter\'s transit over a key relationship house of the Moon supports romance, proposals and healing conversations.'
        : transit.sadePhase !== 'none'
          ? 'Saturn\'s Sade Sati transit asks for patience in love: choose honest conversations over silent tests.'
          : 'Love grows through consistent, small acts of attention rather than grand gestures.';
    const loveTransitHi =
      transit.jupiterHouse === 7 || transit.jupiterHouse === 5 || transit.jupiterHouse === 2
        ? 'गुरु का गोचर चंद्र से संबंधों के महत्वपूर्ण भावों में रोमांस, विवाह प्रस्ताव और उपचारक बातचीत को सहारा देता है।'
        : transit.sadePhase !== 'none'
          ? 'शनि की साढ़े साती प्रेम में धैर्य माँगती है: मौन परीक्षा के बजाय ईमानदार बातचीत चुनें।'
          : 'प्रेम बड़े इशारों से नहीं, निरंतर छोटे ध्यान से बढ़ता है।';
    const loveEn = `${adG.love.en} ${loveTransitEn}`;
    const loveHi = `${adG.love.hi} ${loveTransitHi}`;

    const healthEn = `${mdG.health.en} ${adG.health.en} ${
      transit.sadePhase !== 'none'
        ? 'With Sade Sati active, treat sleep, immunity and mental health as top priorities and seek support early.'
        : 'Keep sleep, meals and movement regular; balance your element with ' + elGuide.balance + '.'
    }`;
    const healthHi = `${mdG.health.hi} ${adG.health.hi} ${
      transit.sadePhase !== 'none'
        ? 'साढ़े साती सक्रिय होने से नींद, रोग-प्रतिरोधक क्षमता और मानसिक स्वास्थ्य को प्राथमिकता दें और समय रहते सहायता लें।'
        : 'नींद, भोजन और गति नियमित रखें; अपने तत्व को ' + elGuide.balanceBi.hi + ' से संतुलित करें।'
    }`;

    // Growth & caution windows from monthly transits
    const dashaChangeMonths = spans
      .filter((s) => s.from.getTime() > yStart + 86400000 * 2)
      .map((s) => new Date(s.from).getMonth());
    const growthStrong = monthWindow(
      year,
      (t) => t.jupiterHouse !== undefined && [2, 5, 7, 9, 11].includes(t.jupiterHouse) && t.sadePhase === 'none',
      moonRashi,
      ayanamsa
    );
    const growth = growthStrong.months.length > 0
      ? growthStrong
      : monthWindow(year, (t) => [1, 2, 4, 5, 7, 8, 9, 11].includes(t.jupiterHouse), moonRashi, ayanamsa, dashaChangeMonths);
    const cautionRaw = monthWindow(
      year,
      (t) => t.sadePhase !== 'none' || [3, 6, 10, 12].includes(t.jupiterHouse),
      moonRashi,
      ayanamsa
    );
    const growthWindow = B(
      growth.en ? `${growth.en} — lean into launches, requests and important conversations.` : 'Spread your key moves evenly; no single month dominates.',
      growth.hi ? `${growth.hi} — नई शुरुआत, अनुरोध और महत्वपूर्ण बातचीत के लिए अनुकूल।` : 'अपने प्रमुख कदम साल भर संतुलित रूप से बाँटें; कोई एक महीना प्रमुख नहीं।'
    );
    const fallbackCaution = spans.length > 1 ? [new Date(spans[0].to).getMonth()] : [];
    const cautionWin = cautionRaw.months.length > 0 ? cautionRaw : { en: compressMonths(fallbackCaution, MONTHS_EN), hi: compressMonths(fallbackCaution, MONTHS_HI), months: fallbackCaution };
    const cautionWindow = B(
      cautionWin.en ? `${cautionWin.en} — double-check paperwork, health and emotional reactions; avoid impulsive decisions.` : 'No single difficult month — keep decisions slow and well-slept.',
      cautionWin.hi ? `${cautionWin.hi} — दस्तावेज़, स्वास्थ्य और भावनात्मक प्रतिक्रियाओं की दोहरी जाँच करें; आवेगी निर्णय टालें।` : 'कोई एक कठिन महीना नहीं — निर्णय धीरे और पर्याप्त नींद के साथ लें।'
    );

    const increase: BiText[] = [PLANET_ACTION[adLord].increase, PLANET_ACTION[mdLord].increase, elGuide.balanceBi];
    const avoid: BiText[] = [PLANET_ACTION[adLord].avoid];
    if (mdLord !== adLord && planetQuality(mdP) < -0.3) avoid.push(PLANET_ACTION[mdLord].avoid);
    if (transit.sadePhase !== 'none') {
      avoid.push(B('Do not ignore fatigue, borrow recklessly or isolate yourself during Sade Sati.', 'साढ़े साती में थकान अनदेखी, अत्यधिक कर्ज़ और स्वयं को अलग रखने से बचें।'));
    } else if (avoid.length < 3) {
      avoid.push(B('Do not make big decisions when tired, hungry or emotionally flooded.', 'थके, भूखे या भावनात्मक रूप से अभिभूत होने पर बड़े निर्णय न लें।'));
    }

    const phraseList = FOCUS_PHRASES[mdLord];
    const focusPhrase = phraseList[i % phraseList.length];

    plans.push({
      year,
      label: `${year}-${String((year + 1) % 100).padStart(2, '0')}`,
      age,
      isCurrent: year === now.getFullYear(),
      mahadasha: mdLord,
      antardashas: spans,
      mainAntardasha: adLord,
      theme,
      summary: B(summaryEn, summaryHi),
      career: B(careerEn, careerHi),
      love: B(loveEn, loveHi),
      health: B(healthEn, healthHi),
      transitStrength: transit.strength,
      outcomeScore,
      focusPhrase,
      increase: increase.slice(0, 3),
      avoid: avoid.slice(0, 3),
      growthWindow,
      cautionWindow,
      transitNote,
      saturnRashi: transit.saturnRashi,
      jupiterRashi: transit.jupiterRashi,
      rahuRashi: transit.rahuRashi,
    });
  }

  void YEAR_MS;
  return plans;
}

export { FOCUS_PHRASES };
