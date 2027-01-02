// Personalised Gochar (transit) reading from the bundled daily ephemeris.
//
// Pure local math: decode the sign of each planet on each day, compare it with
// the natal Moon sign (Gochar is traditionally read from the Moon) and the
// Lagna, and describe the well-known slow-planet transits:
//   • Saturn: Sade Sati (12th–1st–2nd from Moon), Kantaka (4th), Ashtama (8th)
//   • Jupiter: supportive houses 2, 5, 7, 9, 11 from Moon
//   • Rahu–Ketu axis: houses from Moon & Lagna
// This is traditional interpretation layered on astronomy — not a forecast or
// a reason for fear.
import type { BiText } from './types';

export const TRANSIT_SIGNS_EN = [
  'Aries',
  'Taurus',
  'Gemini',
  'Cancer',
  'Leo',
  'Virgo',
  'Libra',
  'Scorpio',
  'Sagittarius',
  'Capricorn',
  'Aquarius',
  'Pisces',
];

export const TRANSIT_SIGNS_HI = [
  'मेष',
  'वृषभ',
  'मिथुन',
  'कर्क',
  'सिंह',
  'कन्या',
  'तुला',
  'वृश्चिक',
  'धनु',
  'मकर',
  'कुंभ',
  'मीन',
];

export const TRANSIT_BODIES = ['Saturn', 'Jupiter', 'Rahu', 'Ketu', 'Mars', 'Venus', 'Mercury', 'Sun'] as const;

export type SadeSatiPhase = 'rising' | 'peak' | 'setting' | 'none';

export interface TransitSnapshot {
  body: string;
  sign: number;
  houseFromMoon: number;
  houseFromLagna: number;
}

export interface SadeSatiWindow {
  start: Date;
  end: Date;
}

export interface SadeSatiAnalysis {
  active: boolean;
  phase: SadeSatiPhase;
  saturnSign: number;
  houseFromMoon: number;
  /** Current Sade Sati window if active, otherwise the next upcoming window (when known). */
  window: SadeSatiWindow | null;
  windowKind: 'current' | 'next' | null;
}

export interface PersonalTransitAlert {
  id: 'sadeSati' | 'kantaka' | 'ashtama' | 'jupiter' | 'rahuKetu';
  tone: 'positive' | 'neutral' | 'caution' | 'info';
  title: BiText;
  detail: BiText;
  timing?: BiText;
}

export interface PersonalTransitInput {
  /** First day (YYYY-MM-DD, UTC midnight) of the ephemeris arrays. */
  from: string;
  /** Decoded daily sidereal longitudes (degrees) by body name. */
  lons: Record<string, number[] | undefined>;
  now: Date;
  moonRashi: number;
  lagnaRashi: number;
}

export interface PersonalTransitAnalysis {
  snapshots: TransitSnapshot[];
  sadeSati: SadeSatiAnalysis;
  alerts: PersonalTransitAlert[];
}

const DAY_MS = 86400000;
const normSign = (n: number) => ((n % 12) + 12) % 12;
/** Whole-sign house (1..12) of `sign` counted from `fromSign`. */
export const houseFrom = (sign: number, fromSign: number) => normSign(sign - fromSign) + 1;

const sadeSatiPhase = (house: number): SadeSatiPhase =>
  house === 12 ? 'rising' : house === 1 ? 'peak' : house === 2 ? 'setting' : 'none';

const signName = (sign: number, lang: 'en' | 'hi') =>
  lang === 'hi' ? TRANSIT_SIGNS_HI[normSign(sign)] : TRANSIT_SIGNS_EN[normSign(sign)];

function signAt(lons: number[], idx: number): number {
  const i = Math.min(Math.max(0, idx), lons.length - 1);
  return Math.floor(lons[i] / 30) % 12;
}

/** First index after `idx` where the sign differs from the sign at `idx`. */
export function nextSignChangeIndex(lons: number[], idx: number): number | null {
  if (!lons.length) return null;
  const i0 = Math.min(Math.max(0, idx), lons.length - 1);
  const startSign = signAt(lons, i0);
  for (let i = i0 + 1; i < lons.length; i++) {
    if (signAt(lons, i) !== startSign) return i;
  }
  return null;
}

export function analyzePersonalTransit(input: PersonalTransitInput): PersonalTransitAnalysis | null {
  const { lons, now, moonRashi, lagnaRashi } = input;
  const startMs = Date.parse(`${input.from}T00:00:00Z`);
  if (!Number.isFinite(startMs)) return null;

  const saturn = lons.Saturn;
  const jupiter = lons.Jupiter;
  const rahu = lons.Rahu;
  const ketu = lons.Ketu;
  if (!saturn?.length || !jupiter?.length || !rahu?.length || !ketu?.length) return null;

  const idx = Math.floor((now.getTime() - startMs) / DAY_MS);
  if (idx < 0 || idx >= saturn.length) return null;

  const snapshots: TransitSnapshot[] = [];
  for (const body of TRANSIT_BODIES) {
    const arr = lons[body];
    if (!arr?.length || idx >= arr.length) continue;
    const sign = signAt(arr, idx);
    snapshots.push({
      body,
      sign,
      houseFromMoon: houseFrom(sign, moonRashi),
      houseFromLagna: houseFrom(sign, lagnaRashi),
    });
  }

  const alerts: PersonalTransitAlert[] = [];

  // ---- Saturn: Sade Sati + Kantaka / Ashtama Shani -------------------------
  const sIdx = Math.min(Math.max(0, idx), saturn.length - 1);
  const saturnSign = signAt(saturn, sIdx);
  const satH = houseFrom(saturnSign, moonRashi);
  const phase = sadeSatiPhase(satH);
  const active = phase !== 'none';

  const isSadeDay = (j: number) => {
    const h = houseFrom(signAt(saturn, j), moonRashi);
    return h === 12 || h === 1 || h === 2;
  };

  let window: SadeSatiWindow | null = null;
  let windowKind: 'current' | 'next' | null = null;
  if (idx >= 0 && idx < saturn.length) {
    if (active && isSadeDay(sIdx)) {
      let a = sIdx;
      let b = sIdx;
      while (a > 0 && isSadeDay(a - 1)) a--;
      while (b < saturn.length - 1 && isSadeDay(b + 1)) b++;
      window = { start: new Date(startMs + a * DAY_MS), end: new Date(startMs + (b + 1) * DAY_MS) };
      windowKind = 'current';
    } else {
      // Find the next Sade Sati window within the ephemeris, if any.
      let j = sIdx;
      while (j < saturn.length && !isSadeDay(j)) j++;
      if (j < saturn.length) {
        let a = j;
        let b = j;
        while (a > 0 && isSadeDay(a - 1)) a--;
        while (b < saturn.length - 1 && isSadeDay(b + 1)) b++;
        window = { start: new Date(startMs + a * DAY_MS), end: new Date(startMs + (b + 1) * DAY_MS) };
        windowKind = 'next';
      }
    }
  }

  const sadeSati: SadeSatiAnalysis = {
    active,
    phase,
    saturnSign,
    houseFromMoon: satH,
    window,
    windowKind,
  };

  if (active) {
    const phaseText: BiText =
      phase === 'rising'
        ? { en: 'Rising phase (Saturn in 12th from Moon)', hi: 'उदय चरण (चंद्र से 12वें भाव में शनि)' }
        : phase === 'peak'
        ? { en: 'Peak phase (Saturn over Moon sign)', hi: 'शिखर चरण (चंद्र राशि पर शनि)' }
        : { en: 'Setting phase (Saturn in 2nd from Moon)', hi: 'अस्त चरण (चंद्र से 2रे भाव में शनि)' };

    let timing: BiText | undefined;
    if (window) {
      timing = {
        en: `This Sade Sati window runs from ${ddmmyy(window.start)} to ${ddmmyy(window.end)} (ephemeris-based; ±1 day at sign boundaries).`,
        hi: `यह साढ़े साती अवधि ${ddmmyy(window.start)} से ${ddmmyy(window.end)} तक (ग्रह-गणना आधारित; राशि परिवर्तन पर ±1 दिन)।`,
      };
    } else {
      timing = {
        en: 'The bundled ephemeris does not cover the full start/end of this window, so only the current phase is shown.',
        hi: 'बंडल किया गया एफेमेरिस इस पूरी अवधि को कवर नहीं करता, इसलिए केवल वर्तमान चरण दिखाया गया है।',
      };
    }

    alerts.push({
      id: 'sadeSati',
      tone: 'caution',
      title: {
        en: `Sade Sati — ${phaseText.en}`,
        hi: `साढ़े साती — ${phaseText.hi}`,
      },
      detail: {
        en: `Saturn is transiting ${signName(saturnSign, 'en')}, the ${ordinal(satH)} house from your natal Moon. Traditionally this is a period of slow lessons, responsibility and rebuilding — not a curse. Keep routines steady, avoid fear-driven decisions and treat it as a time to simplify and mature.`,
        hi: `शनि इस समय ${signName(saturnSign, 'hi')} राशि में, आपकी जन्म चंद्र राशि से ${satH}वें भाव में गोचर कर रहे हैं। परंपरा में यह धीमे पाठ, उत्तरदायित्व और पुनर्निर्माण का काल माना जाता है — श्राप नहीं। दिनचर्या स्थिर रखें, भय से निर्णय न लें और सरलता अपनाएं।`,
      },
      timing,
    });
  } else {
    alerts.push({
      id: 'sadeSati',
      tone: sadeSati.windowKind === 'next' ? 'info' : 'positive',
      title: {
        en: 'Sade Sati — not active now',
        hi: 'साढ़े साती — अभी सक्रिय नहीं',
      },
      detail: {
        en: `Saturn is transiting ${signName(saturnSign, 'en')} (${ordinal(satH)} from natal Moon), so the 12th–1st–2nd Sade Sati belt is not running.`,
        hi: `शनि इस समय ${signName(saturnSign, 'hi')} राशि (जन्म चंद्र से ${satH}वें भाव) में हैं, इसलिए 12वें–1ले–2रे भाव की साढ़े साती नहीं चल रही।`,
      },
      timing: window
        ? {
            en: `Next Sade Sati window in the ephemeris starts around ${ddmmyy(window.start)}.`,
            hi: `एफेमेरिस के अनुसार अगली साढ़े साती लगभग ${ddmmyy(window.start)} से शुरू होती है।`,
          }
        : undefined,
    });
  }

  if (satH === 4) {
    alerts.push({
      id: 'kantaka',
      tone: 'caution',
      title: { en: 'Kantaka Shani (Saturn 4th from Moon)', hi: 'कंटक शनि (चंद्र से चौथे भाव में शनि)' },
      detail: {
        en: 'Saturn transits the 4th house from your Moon. Traditionally this asks for patience at home, with mother/elders, property matters and emotional rest — slow down, repair what is neglected, and avoid impulsive moves.',
        hi: 'शनि चंद्र से चतुर्थ भाव में गोचर कर रहे हैं। परंपरा में यह घर, माता/बड़ों, संपत्ति और मानसिक शांति में धैर्य मांगता है — गति धीमी करें, उपेक्षित कार्य सुधारें और जल्दबाजी में बदलाव न करें।',
      },
    });
  } else if (satH === 8) {
    alerts.push({
      id: 'ashtama',
      tone: 'caution',
      title: { en: 'Ashtama Shani (Saturn 8th from Moon)', hi: 'अष्टम शनि (चंद्र से आठवें भाव में शनि)' },
      detail: {
        en: 'Saturn transits the 8th house from your Moon — traditionally a period for careful health routines, financial paperwork and emotional honesty. Avoid unnecessary risk and be regular with check-ups and savings.',
        hi: 'शनि चंद्र से अष्टम भाव में गोचर कर रहे हैं — परंपरा में स्वास्थ्य दिनचर्या, वित्तीय दस्तावेज़ों और भावनात्मक स्पष्टता का काल। अनावश्यक जोखिम से बचें और जाँच-बचत में नियमितता रखें।',
      },
    });
  }

  // ---- Jupiter gochar from Moon --------------------------------------------
  const jIdx = Math.min(Math.max(0, idx), jupiter.length - 1);
  const jupSign = signAt(jupiter, jIdx);
  const jupH = houseFrom(jupSign, moonRashi);
  const jupLagnaH = houseFrom(jupSign, lagnaRashi);
  const jupSupportive = [2, 5, 7, 9, 11].includes(jupH);
  const jupChange = nextSignChangeIndex(jupiter, jIdx);

  alerts.push({
    id: 'jupiter',
    tone: jupSupportive ? 'positive' : 'neutral',
    title: {
      en: `Jupiter in ${signName(jupSign, 'en')} — ${ordinal(jupH)} from Moon`,
      hi: `गुरु ${signName(jupSign, 'hi')} में — चंद्र से ${jupH}वाँ भाव`,
    },
    detail: jupSupportive
      ? {
          en: `Jupiter is transiting your ${ordinal(jupH)} house from Moon (${ordinal(jupLagnaH)} from Lagna). Houses 2, 5, 7, 9 and 11 from Moon are traditionally considered supportive for learning, relationships, finances and growth — use the window for steady expansion, not overconfidence.`,
          hi: `गुरु चंद्र से ${jupH}वें भाव (लग्न से ${jupLagnaH}वें) में हैं। चंद्र से 2, 5, 7, 9 और 11वें भाव परंपरा में शिक्षा, रिश्तों, धन और वृद्धि के लिए सहायक माने जाते हैं — इस अवधि का उपयोग स्थिर विकास के लिए करें, अति-आत्मविश्वास से नहीं।`,
        }
      : {
          en: `Jupiter is transiting your ${ordinal(jupH)} house from Moon (${ordinal(jupLagnaH)} from Lagna). This is traditionally a mixed-to-demanding gochar: focus on consistency, avoid overcommitting, and use Jupiter's love of learning to strengthen long-term foundations.`,
          hi: `गुरु चंद्र से ${jupH}वें भाव (लग्न से ${jupLagnaH}वें) में हैं। परंपरा में इसे मिश्रित-चुनौतीपूर्ण गोचर माना जाता है: निरंतरता पर ध्यान दें, अधिक वादे न करें और गुरु की ज्ञान-शक्ति से दीर्घकालिक नींव मजबूत करें।`,
        },
    timing: jupChange !== null
      ? {
          en: `Jupiter changes sign around ${ddmmyy(new Date(startMs + jupChange * DAY_MS))} (ephemeris-based; ±1 day).`,
          hi: `गुरु लगभग ${ddmmyy(new Date(startMs + jupChange * DAY_MS))} को राशि बदलेंगे (ग्रह-गणना आधारित; ±1 दिन)।`,
        }
      : undefined,
  });

  // ---- Rahu–Ketu axis -------------------------------------------------------
  const rIdx = Math.min(Math.max(0, idx), rahu.length - 1);
  const kIdx = Math.min(Math.max(0, idx), ketu.length - 1);
  const rahuSign = signAt(rahu, rIdx);
  const ketuSign = signAt(ketu, kIdx);
  const rahuH = houseFrom(rahuSign, moonRashi);
  const ketuH = houseFrom(ketuSign, moonRashi);
  const rahuLagnaH = houseFrom(rahuSign, lagnaRashi);
  const productive = [3, 6, 10, 11];
  const axisProductive = productive.includes(rahuH) || productive.includes(ketuH);
  alerts.push({
    id: 'rahuKetu',
    tone: 'info',
    title: {
      en: `Rahu–Ketu axis: ${rahuH} / ${ketuH} from Moon`,
      hi: `राहु–केतु अक्ष: चंद्र से ${rahuH} / ${ketuH} भाव`,
    },
    detail: {
      en: `Rahu transits ${signName(rahuSign, 'en')} (${ordinal(rahuH)} from Moon, ${ordinal(rahuLagnaH)} from Lagna) and Ketu transits ${signName(ketuSign, 'en')} (${ordinal(ketuH)} from Moon). Traditional Gochar treats the 3rd, 6th, 10th and 11th from Moon as more productive for the nodes and asks for extra patience elsewhere. ${
        axisProductive
          ? 'One node is in a productive house — a good time for focused effort, with honesty about shortcuts.'
          : 'Neither node is in the traditionally productive houses — keep decisions simple, avoid obsession and stay grounded.'
      }`,
      hi: `राहु ${signName(rahuSign, 'hi')} (चंद्र से ${rahuH}वाँ, लग्न से ${rahuLagnaH}वाँ) और केतु ${signName(ketuSign, 'hi')} (चंद्र से ${ketuH}वाँ) में गोचर कर रहे हैं। परंपरा में चंद्र से 3, 6, 10 और 11वें भाव राहु-केतु के लिए अधिक फलदायी माने जाते हैं, अन्य स्थानों में धैर्य की सलाह दी जाती है। ${
        axisProductive
          ? 'एक नोड फलदायी भाव में है — केंद्रित पुरुषार्थ का समय, शॉर्टकट से ईमानदारी रखें।'
          : 'दोनों नोड परंपरागत रूप से फलदायी भावों में नहीं हैं — निर्णय सरल रखें, अति-आसक्ति से बचें और जमीन से जुड़े रहें।'
      }`,
    },
  });

  return { snapshots, sadeSati, alerts };
}

function ddmmyy(d: Date): string {
  const dd = String(d.getUTCDate()).padStart(2, '0');
  const mm = String(d.getUTCMonth() + 1).padStart(2, '0');
  const yy = String(d.getUTCFullYear()).slice(-2);
  return `${dd}/${mm}/${yy}`;
}

function ordinal(n: number): string {
  const s = n % 100 >= 11 && n % 100 <= 13 ? 'th' : n % 10 === 1 ? 'st' : n % 10 === 2 ? 'nd' : n % 10 === 3 ? 'rd' : 'th';
  return `${n}${s}`;
}
