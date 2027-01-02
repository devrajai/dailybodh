// Rule-based life-area reflections read from the birth chart's houses, lords,
// dignities and active Vimshottari dasha. This is an educational, traditional
// reading aid — not a prediction, diagnosis or guarantee of any outcome.
import type { BiText, Lang, PlanetKey } from './types';
import { PLANET_INFO, RASHIS, type KundaliData, type PlanetPlacement } from './vedic';

export type LifeAreaKey = 'career' | 'business' | 'marriage' | 'health' | 'foreign' | 'love';
export type LifeAreaTone = 'supportive' | 'balanced' | 'patient';

export interface LifeAreaReading {
  key: LifeAreaKey;
  title: BiText;
  tone: LifeAreaTone;
  toneText: BiText;
  summary: BiText;
  supports: BiText[];
  cautions: BiText[];
  dasha: BiText;
  guidance: BiText[];
}

export interface LifeAreasReport {
  areas: LifeAreaReading[];
  dashaLine: BiText;
  note: BiText;
}

const bi = (en: string, hi: string): BiText => ({ en, hi });
const isBenefic = (p: PlanetKey) => p === 'Jupiter' || p === 'Venus' || p === 'Mercury' || p === 'Moon';
const isMalefic = (p: PlanetKey) => p === 'Saturn' || p === 'Mars' || p === 'Sun' || p === 'Rahu' || p === 'Ketu';
const KENDRA_TRIKONA = [1, 4, 5, 7, 9, 10];
const DUSTHANA = [6, 8, 12];

const DIGNITY: Record<PlanetPlacement['dignity'], BiText> = {
  Exalted: bi('exalted', 'उच्च'),
  Own: bi('own sign', 'स्वराशि'),
  Debilitated: bi('debilitated', 'नीच'),
  Neutral: bi('neutral dignity', 'सामान्य स्थिति'),
};

export function lifeAreaToneLabel(tone: LifeAreaTone, lang: Lang): string {
  const labels: Record<LifeAreaTone, BiText> = {
    supportive: bi('Supportive base', 'अनुकूल आधार'),
    balanced: bi('Mixed / balanced', 'मिश्रित / संतुलित'),
    patient: bi('Go steady', 'धैर्य से आगे बढ़ें'),
  };
  return labels[tone][lang];
}

function planet(k: KundaliData, p: PlanetKey): PlanetPlacement {
  return k.planets.find((x) => x.planet === p)!;
}
function houseLord(k: KundaliData, house: number): PlanetPlacement {
  const sign = (k.lagnaRashi + house - 1) % 12;
  return planet(k, RASHIS[sign].lord);
}
function planetsIn(k: KundaliData, house: number): PlanetPlacement[] {
  return k.planets.filter((x) => x.house === house);
}
function pName(p: PlanetKey, lang: Lang): string {
  return PLANET_INFO[p][lang];
}
function pList(list: PlanetPlacement[], lang: Lang): string {
  return list.map((p) => pName(p.planet, lang)).join(lang === 'hi' ? ', ' : ', ');
}
function dignity(p: PlanetPlacement, lang: Lang): string {
  return DIGNITY[p.dignity][lang];
}
function lordPlacementText(k: KundaliData, house: number): BiText {
  const lord = houseLord(k, house);
  return {
    en: `${house}${ordinal(house)} lord ${lord.planet} sits in house ${lord.house} (${dignity(lord, 'en')})`,
    hi: `${ordinalHi(house)} भाव का स्वामी ${PLANET_INFO[lord.planet].hi} भाव ${lord.house} में (${dignity(lord, 'hi')})`,
  };
}
function ordinal(n: number): string {
  if (n === 1) return 'st';
  if (n === 2) return 'nd';
  if (n === 3) return 'rd';
  return 'th';
}
const HINDI_ORD = ['', 'प्रथम', 'द्वितीय', 'तृतीय', 'चतुर्थ', 'पंचम', 'षष्ठ', 'सप्तम', 'अष्टम', 'नवम', 'दशम', 'एकादश', 'द्वादश'];
function ordinalHi(n: number): string {
  return HINDI_ORD[n] || String(n);
}

function buildDashaNote(
  k: KundaliData,
  relevantHouses: number[],
  relevantPlanets: PlanetKey[],
  area: BiText
): BiText {
  const md = k.currentMahadasha;
  if (!md) {
    return bi(
      `The active dasha is not available, so read this as a general chart indication for ${area.en}.`,
      `सक्रिय दशा उपलब्ध नहीं है, इसलिए इसे ${area.hi} के सामान्य कुंडली संकेत की तरह पढ़ें।`
    );
  }
  const ad = k.currentAntardasha;
  const mdPl = planet(k, md.lord);
  const supportive =
    relevantPlanets.includes(md.lord) ||
    relevantHouses.includes(mdPl.house) ||
    KENDRA_TRIKONA.includes(mdPl.house);
  const periodEn = `${md.lord} mahadasha${ad ? ` / ${ad.lord} antardasha` : ''}`;
  const periodHi = `${pName(md.lord, 'hi')} महादशा${ad ? ` / ${pName(ad.lord, 'hi')} अंतर्दशा` : ''}`;
  if (supportive) {
    return bi(
      `Current period: ${periodEn} — ${md.lord} is in house ${mdPl.house}. Traditionally this can bring ${area.en} themes forward for steady work.`,
      `वर्तमान काल: ${periodHi} — ${pName(md.lord, 'hi')} भाव ${mdPl.house} में। परंपरा में यह ${area.hi} से जुड़े विषयों को निरंतर प्रयास के साथ आगे ला सकता है।`
    );
  }
  return bi(
    `Current period: ${periodEn} — ${md.lord} is in house ${mdPl.house}. Traditionally a period for patient effort in ${area.en}; results ripen through consistency.`,
    `वर्तमान काल: ${periodHi} — ${pName(md.lord, 'hi')} भाव ${mdPl.house} में। परंपरा में यह ${area.hi} में धैर्यपूर्ण प्रयास का काल है; निरंतरता से फल पकते हैं।`
  );
}

function toneFromScore(score: number): LifeAreaTone {
  if (score >= 2) return 'supportive';
  if (score <= -1) return 'patient';
  return 'balanced';
}

function makeReading(
  key: LifeAreaKey,
  title: BiText,
  score: number,
  summary: BiText,
  supports: BiText[],
  cautions: BiText[],
  dasha: BiText,
  guidance: BiText[]
): LifeAreaReading {
  const tone = toneFromScore(score);
  return { key, title, tone, toneText: bi(lifeAreaToneLabel(tone, 'en'), lifeAreaToneLabel(tone, 'hi')), summary, supports, cautions, dasha, guidance };
}

export function analyzeLifeAreas(k: KundaliData): LifeAreasReport {
  const readings: LifeAreaReading[] = [];
  const lord10 = houseLord(k, 10);
  const lord7 = houseLord(k, 7);
  const lord5 = houseLord(k, 5);
  const lord1 = houseLord(k, 1);
  const lord11 = houseLord(k, 11);
  const lord12 = houseLord(k, 12);
  const lord9 = houseLord(k, 9);
  const venus = planet(k, 'Venus');
  const jupiter = planet(k, 'Jupiter');
  const moon = planet(k, 'Moon');
  const rahu = planet(k, 'Rahu');
  const saturn = planet(k, 'Saturn');
  const mars = planet(k, 'Mars');
  const occ7 = planetsIn(k, 7);
  const occ10 = planetsIn(k, 10);
  const occ11 = planetsIn(k, 11);
  const occ5 = planetsIn(k, 5);
  const occ1 = planetsIn(k, 1);

  // ------------------------------------------------------------------ Career
  {
    let score = 0;
    const supports: BiText[] = [];
    const cautions: BiText[] = [];
    const title = bi('Career & Work', 'करियर व कार्य');
    const area = bi('career and work', 'करियर व कार्य');
    const s = lordPlacementText(k, 10);
    if (lord10.dignity === 'Exalted' || lord10.dignity === 'Own') {
      score += 2;
      supports.push(bi(`${s.en} — a strong foundation for professional responsibility.`, `${s.hi} — व्यावसायिक जिम्मेदारी के लिए सुदृढ़ आधार।`));
    } else if (lord10.dignity === 'Debilitated') {
      score -= 2;
      cautions.push(bi(`${s.en} — traditionally asks for patience, mentoring and repeated skill-building.`, `${s.hi} — परंपरा में धैर्य, मार्गदर्शन और निरंतर कौशल-निर्माण की आवश्यकता बताती है।`));
    } else {
      supports.push(bi(s.en, s.hi));
    }
    if (DUSTHANA.includes(lord10.house) && lord10.dignity !== 'Exalted' && lord10.dignity !== 'Own') {
      score -= 1;
      cautions.push(bi(`The 10th lord sits in a dusthana (house ${lord10.house}) — career growth may come through service, research, foreign links or behind-the-scenes work.`, `दशमेश भाव ${lord10.house} (दुष्ठान) में — करियर में सेवा, शोध, विदेश संबंध या पर्दे के पीछे के कार्य से उन्नति संभव।`));
    } else if ([1, 2, 9, 10, 11].includes(lord10.house)) {
      score += 1;
      supports.push(bi(`The 10th lord in house ${lord10.house} links work with identity, income, fortune or gains.`, `दशमेश भाव ${lord10.house} में — कार्य का पहचान, आय, भाग्य या लाभ से सीधा संबंध।`));
    }
    const good10 = occ10.filter((p) => ['Sun', 'Jupiter', 'Mercury', 'Venus', 'Saturn', 'Mars'].includes(p.planet));
    if (good10.length) {
      score += 1;
      supports.push(bi(`${pList(good10, 'en')} in the 10th house — visibility for leadership, craft or disciplined service.`, `दशम भाव में ${pList(good10, 'hi')} — नेतृत्व, कारीगरी या अनुशासित सेवा को पहचान।`));
    }
    if (occ10.some((p) => isMalefic(p.planet) && p.planet !== 'Sun' && p.planet !== 'Saturn' && p.planet !== 'Mars')) {
      score -= 1;
      cautions.push(bi('Rahu/Ketu in the 10th house — an unconventional career path; choose transparency and long-term credibility over shortcuts.', 'दशम भाव में राहु/केतु — अपरंपरागत करियर मार्ग; शॉर्टकट की जगह पारदर्शिता और दीर्घकालिक विश्वसनीयता चुनें।'));
    }
    if (lord11.dignity !== 'Debilitated' && [1, 2, 5, 9, 10, 11].includes(lord11.house)) {
      score += 1;
      supports.push(bi(`The 11th lord ${lord11.planet} is well placed in house ${lord11.house} — income and network can grow with consistent work.`, `एकादशेश ${pName(lord11.planet, 'hi')} भाव ${lord11.house} में सुदृढ़ — निरंतर कार्य से आय व नेटवर्क बढ़ सकते हैं।`));
    }
    if (!supports.length) supports.push(bi('No single dominating career signature; steady effort and mentors shape the path.', 'करियर का कोई एक प्रबल संकेत नहीं; निरंतर प्रयास और मार्गदर्शक मार्ग तय करते हैं।'));
    if (!cautions.length) cautions.push(bi('No major stress marker in the 10th house; avoid overcommitting or skipping documentation.', 'दशम भाव में बड़ा तनाव-संकेत नहीं; अति-प्रतिबद्धता और दस्तावेज़ों में लापरवाही से बचें।'));
    const summary = bi(
      `Career is read from the 10th house, its lord and the 11th (gains). ${lordPlacementText(k, 10).en}. ${occ10.length ? `Planets in the 10th: ${pList(occ10, 'en')}.` : 'No planet occupies the 10th house.'}`,
      `करियर को दशम भाव, उसके स्वामी और एकादश (लाभ) से पढ़ा जाता है। ${lordPlacementText(k, 10).hi}। ${occ10.length ? `दशम भाव में ग्रह: ${pList(occ10, 'hi')}।` : 'दशम भाव रिक्त है।'}`
    );
    const guidance = [
      bi('Build one visible, verifiable skill and document your results; promotions follow evidence more than astrology.', 'एक स्पष्ट, प्रमाणित कौशल बनाएँ और परिणाम दर्ज रखें; पदोन्नति ज्योतिष से अधिक प्रमाणों पर टिकी होती है।'),
      bi('Prefer steady transitions over impulsive exits; line up the next role or client before leaving.', 'आवेगपूर्ण त्याग से बेहतर स्थिर बदलाव चुनें; छोड़ने से पहले अगली नौकरी या ग्राहक तय करें।'),
      bi('Keep a mentor or peer group for feedback; traditional readings see Saturn as the teacher of long-term career capital.', 'फीडबैक के लिए मार्गदर्शक या साथी समूह रखें; परंपरा शनि को दीर्घकालिक करियर-पूँजी का शिक्षक मानती है।'),
    ];
    readings.push(makeReading('career', title, score, summary, supports, cautions, buildDashaNote(k, [10, 11, 6], ['Sun', 'Saturn', 'Mercury'], area), guidance));
  }

  // ---------------------------------------------------------------- Business
  {
    let score = 0;
    const supports: BiText[] = [];
    const cautions: BiText[] = [];
    const title = bi('Business & Enterprise', 'व्यापार व उद्यम');
    const area = bi('business and enterprise', 'व्यापार व उद्यम');
    const s7 = lordPlacementText(k, 7);
    const s11 = lordPlacementText(k, 11);
    if (lord7.dignity === 'Exalted' || lord7.dignity === 'Own') {
      score += 2;
      supports.push(bi(`${s7.en} — partnerships and client relationships can be a strong asset.`, `${s7.hi} — साझेदारी और ग्राहक संबंध मजबूत पूँजी बन सकते हैं।`));
    } else if (lord7.dignity === 'Debilitated' || DUSTHANA.includes(lord7.house)) {
      score -= 2;
      cautions.push(bi(`${s7.en} — partnerships need clear agreements, written roles and patience; run a small pilot first.`, `${s7.hi} — साझेदारी में स्पष्ट समझौते, लिखित भूमिकाएँ व धैर्य जरूरी; पहले छोटा प्रयोग करें।`));
    } else {
      supports.push(bi(s7.en, s7.hi));
    }
    const goodGain = ['Mercury', 'Venus', 'Jupiter', 'Mars'].filter((p) =>
      [...occ7, ...occ11].some((x) => x.planet === p)
    ) as PlanetKey[];
    if (goodGain.length) {
      score += 1;
      supports.push(bi(`${goodGain.map((p) => pName(p, 'en')).join(', ')} in the 7th/11th house — enterprise, negotiation and networking are supported.`, `सप्तम/एकादश भाव में ${goodGain.map((p) => pName(p, 'hi')).join(', ')} — उद्यम, बातचीत व नेटवर्किंग को समर्थन।`));
    }
    const hard7 = occ7.filter((p) => ['Saturn', 'Rahu', 'Ketu', 'Mars'].includes(p.planet));
    if (hard7.length) {
      score -= 1;
      cautions.push(bi(`${pList(hard7, 'en')} in the 7th house — disagreements or slow negotiations are possible; put every commitment in writing.`, `सप्तम भाव में ${pList(hard7, 'hi')} — मतभेद या धीमी बातचीत संभव; हर प्रतिबद्धता लिखित करें।`));
    }
    if (lord11.dignity === 'Debilitated' || DUSTHANA.includes(lord11.house)) {
      score -= 1;
      cautions.push(bi(`${s11.en} — growth needs cost control, realistic margins and a cash buffer.`, `${s11.hi} — वृद्धि के लिए लागत नियंत्रण, यथार्थपरक मार्जिन और नकद बफर जरूरी।`));
    } else if ([1, 2, 3, 7, 9, 10, 11].includes(lord11.house) || lord11.dignity === 'Exalted' || lord11.dignity === 'Own') {
      score += 1;
      supports.push(bi(`${s11.en} — gains can build steadily through repeat clients and referrals.`, `${s11.hi} — दोहराए ग्राहकों व रेफरल से लाभ स्थिर रूप से बढ़ सकता है।`));
    }
    if (lord1.dignity === 'Exalted' || lord1.dignity === 'Own' || KENDRA_TRIKONA.includes(lord1.house)) {
      score += 1;
      supports.push(bi(`Lagna lord ${lord1.planet} is reasonably placed (house ${lord1.house}) — initiative and self-direction support a venture.`, `लग्नेश ${pName(lord1.planet, 'hi')} भाव ${lord1.house} में ठीक — पहल और आत्म-दिशा उद्यम को सहारा देती है।`));
    }
    if (mars.house === 7 || mars.house === 11) {
      cautions.push(bi(`Mars in house ${mars.house} adds drive but can push rushed deals — pace negotiations and avoid ego battles.`, `मंगल भाव ${mars.house} में ऊर्जा देता है पर जल्दबाजी करा सकता है — बातचीत में संयम रखें, अहंकार की टकराहट से बचें।`));
    }
    if (!supports.length) supports.push(bi('No single dominating business signature; start small and learn from real customers.', 'व्यापार का कोई एक प्रबल संकेत नहीं; छोटे स्तर से शुरू कर वास्तविक ग्राहकों से सीखें।'));
    if (!cautions.length) cautions.push(bi('No strong stress marker in the 7th/11th houses; still keep contracts, tax and licensing in order.', 'सप्तम/एकादश भाव में बड़ा तनाव-संकेत नहीं; फिर भी अनुबंध, कर व लाइसेंस व्यवस्थित रखें।'));
    const summary = bi(
      `Business is read from the 7th (partnerships), 11th (gains) and 3rd (enterprise). ${s7.en}. ${s11.en}.`,
      `व्यापार को सप्तम (साझेदारी), एकादश (लाभ) और तृतीय (उद्यम) भाव से पढ़ा जाता है। ${s7.hi}। ${s11.hi}।`
    );
    const guidance = [
      bi('Run a small paid pilot before investing heavily; let real demand decide.', 'बड़ा निवेश करने से पहले छोटा भुगतान-आधारित प्रयोग करें; वास्तविक माँग को निर्णय लेने दें।'),
      bi('Put partnership terms, profit sharing and exit clauses in writing and take formal legal/tax advice.', 'साझेदारी की शर्तें, लाभ-बँटवारा और निकास शर्तें लिखित रखें; औपचारिक कानूनी/कर सलाह लें।'),
      bi('Keep personal and business finances separate with a 3–6 month runway where possible.', 'व्यक्तिगत और व्यावसायिक पैसा अलग रखें और हो सके तो 3–6 महीने का बफर रखें।'),
    ];
    readings.push(makeReading('business', title, score, summary, supports, cautions, buildDashaNote(k, [7, 11, 3, 10], ['Mercury', 'Venus', 'Mars'], area), guidance));
  }

  // ---------------------------------------------------------------- Marriage
  {
    let score = 0;
    const supports: BiText[] = [];
    const cautions: BiText[] = [];
    const title = bi('Marriage & Partnership', 'विवाह व साझेदारी');
    const area = bi('marriage and partnership', 'विवाह व साझेदारी');
    const s7 = lordPlacementText(k, 7);
    if (lord7.dignity === 'Exalted' || lord7.dignity === 'Own') {
      score += 2;
      supports.push(bi(`${s7.en} — a supportive base for a stable, committed partnership.`, `${s7.hi} — स्थिर, प्रतिबद्ध साझेदारी का अनुकूल आधार।`));
    } else if (lord7.dignity === 'Debilitated' || DUSTHANA.includes(lord7.house)) {
      score -= 2;
      cautions.push(bi(`${s7.en} — traditionally asks for patience, mature communication and realistic expectations.`, `${s7.hi} — परंपरा में धैर्य, परिपक्व संवाद और यथार्थवादी अपेक्षाओं की आवश्यकता।`));
    } else {
      supports.push(bi(s7.en, s7.hi));
    }
    const soft7 = occ7.filter((p) => isBenefic(p.planet));
    if (soft7.length) {
      score += 1;
      supports.push(bi(`${pList(soft7, 'en')} in the 7th house — warmth, cooperation and mutual respect are natural strengths.`, `सप्तम भाव में ${pList(soft7, 'hi')} — स्नेह, सहयोग और परस्पर सम्मान स्वाभाविक शक्ति हैं।`));
    }
    const hard7 = occ7.filter((p) => ['Saturn', 'Rahu', 'Ketu', 'Mars'].includes(p.planet));
    if (hard7.length) {
      score -= 1;
      cautions.push(bi(`${pList(hard7, 'en')} in the 7th house — can bring intensity, delay or strong-willed differences; matching with the partner's chart and family compatibility is traditionally checked.`, `सप्तम भाव में ${pList(hard7, 'hi')} — तीव्रता, विलंब या मतभेद संभव; साथी की कुंडली व पारिवारिक मिलान परंपरा में देखा जाता है।`));
    }
    if (venus.dignity === 'Debilitated' || venus.combust) {
      score -= 1;
      cautions.push(bi(`Venus is ${venus.combust ? 'combust' : 'debilitated'} in house ${venus.house} — affection may need more deliberate expression and care.`, `शुक्र भाव ${venus.house} में ${venus.combust ? 'अस्त' : 'नीच'} — स्नेह को अधिक सचेत अभिव्यक्ति और देखभाल की जरूरत हो सकती है।`));
    } else if (venus.dignity === 'Exalted' || venus.dignity === 'Own' || [1, 4, 5, 7, 9, 10, 11].includes(venus.house)) {
      score += 1;
      supports.push(bi(`Venus in house ${venus.house} (${dignity(venus, 'en')}) supports affection and partnership.`, `शुक्र भाव ${venus.house} में (${dignity(venus, 'hi')}) — स्नेह और साझेदारी को समर्थन।`));
    }
    if (jupiter.house === 7 || jupiter.house === 1 || jupiter.house === 4 || jupiter.house === 5 || jupiter.house === 9) {
      score += 1;
      supports.push(bi(`Jupiter in house ${jupiter.house} — a traditional indicator of wisdom, patience and stable family values.`, `गुरु भाव ${jupiter.house} में — ज्ञान, धैर्य और स्थिर पारिवारिक मूल्यों का पारंपरिक संकेत।`));
    }
    if (k.manglik.isManglik) {
      score -= 1;
      cautions.push(bi('Manglik placement is present in this chart — traditionally only one factor: cancellations and partner matching are checked before drawing any conclusion. It is not a verdict.', 'इस कुंडली में मांगलिक स्थिति है — परंपरा में यह केवल एक कारक है: निष्कर्ष से पहले निरसन व साथी मिलान देखा जाता है। यह अंतिम निर्णय नहीं है।'));
    }
    if (!supports.length) supports.push(bi('No single dominating marriage signature; mutual effort and values shape the relationship.', 'विवाह का कोई एक प्रबल संकेत नहीं; परस्पर प्रयास और मूल्य संबंध को आकार देते हैं।'));
    if (!cautions.length) cautions.push(bi('No strong affliction in the 7th house; keep communication and shared planning regular.', 'सप्तम भाव में बड़ा दोष-संकेत नहीं; संवाद और साझा योजना नियमित रखें।'));
    const summary = bi(
      `Marriage is read from the 7th house, its lord, Venus and Jupiter. ${s7.en}. Venus is in house ${venus.house} (${dignity(venus, 'en')}).`,
      `विवाह को सप्तम भाव, उसके स्वामी, शुक्र और गुरु से पढ़ा जाता है। ${s7.hi}। शुक्र भाव ${venus.house} में (${dignity(venus, 'hi')})।`
    );
    const guidance = [
      bi('Check compatibility of values, finances, family expectations and communication style — not only charts.', 'केवल कुंडली नहीं — मूल्यों, पैसे, पारिवारिक अपेक्षाओं और संवाद शैली का मिलान भी देखें।'),
      bi('Use the Gun Milan module for a traditional 36-point check; treat it as one input among many.', 'पारंपरिक 36-गुण जाँच के लिए गुण मिलान मॉड्यूल देखें; इसे कई कारकों में एक मानें।'),
      bi('If there is friction, a calm conversation or a qualified counsellor helps far more than any single placement.', 'यदि तनाव हो, तो शांत संवाद या योग्य परामर्शदाता किसी एक ग्रह-स्थिति से अधिक सहायक होते हैं।'),
    ];
    readings.push(makeReading('marriage', title, score, summary, supports, cautions, buildDashaNote(k, [7, 2, 4, 8, 12], ['Venus', 'Jupiter'], area), guidance));
  }

  // ------------------------------------------------------------------ Health
  {
    let score = 0;
    const supports: BiText[] = [];
    const cautions: BiText[] = [];
    const title = bi('Health & Vitality', 'स्वास्थ्य व ऊर्जा');
    const area = bi('health and daily vitality', 'स्वास्थ्य व दैनिक ऊर्जा');
    const s1 = lordPlacementText(k, 1);
    if (lord1.dignity === 'Exalted' || lord1.dignity === 'Own') {
      score += 2;
      supports.push(bi(`${s1.en} — traditionally a strong baseline of vitality and recovery.`, `${s1.hi} — परंपरा में ऊर्जा और स्वास्थ्य-लाभ का सुदृढ़ आधार।`));
    } else if (lord1.dignity === 'Debilitated' || lord1.combust) {
      score -= 1;
      cautions.push(bi(`${s1.en} — ${lord1.combust ? 'combust ' : ''}traditionally asks for regular routine, rest and timely medical check-ups.`, `${s1.hi} — ${lord1.combust ? 'अस्त ' : ''}परंपरा में नियमित दिनचर्या, आराम और समय पर स्वास्थ्य जाँच की आवश्यकता बताती है।`));
    } else {
      supports.push(bi(s1.en, s1.hi));
    }
    if (DUSTHANA.includes(lord1.house) && lord1.dignity !== 'Exalted' && lord1.dignity !== 'Own') {
      score -= 1;
      cautions.push(bi(`Lagna lord in house ${lord1.house} — pay attention to sleep, stress and energy pacing; prevent burnout before it builds.`, `लग्नेश भाव ${lord1.house} में — नींद, तनाव और ऊर्जा की गति पर ध्यान दें; थकान बढ़ने से पहले रोकें।`));
    }
    const soft1 = occ1.filter((p) => isBenefic(p.planet));
    if (soft1.length) {
      score += 1;
      supports.push(bi(`${pList(soft1, 'en')} in the 1st house — generally supports a calm constitution and resilience.`, `प्रथम भाव में ${pList(soft1, 'hi')} — सामान्यतः शांत प्रकृति और सहनशक्ति को समर्थन।`));
    }
    const hard1 = occ1.filter((p) => ['Saturn', 'Mars', 'Rahu', 'Ketu'].includes(p.planet));
    if (hard1.length) {
      score -= 1;
      cautions.push(bi(`${pList(hard1, 'en')} in the 1st house — traditionally flags the value of rest, hydration, movement and not ignoring recurring symptoms.`, `प्रथम भाव में ${pList(hard1, 'hi')} — परंपरा में आराम, जल-संतुलन, गति और बार-बार दिखने वाले लक्षणों को न अनदेखा करने का संकेत।`));
    }
    const maleficDusth = [6, 8, 12].flatMap((h) => planetsIn(k, h).filter((p) => isMalefic(p.planet)));
    if (maleficDusth.length >= 2) {
      score -= 1;
      cautions.push(bi('Several malefics occupy the 6th/8th/12th houses — traditionally a reminder to keep preventive check-ups, sleep and stress care regular. This is not a diagnosis.', 'षष्ठ/अष्टम/द्वादश भाव में कई पाप ग्रह — परंपरा में निवारक जाँच, नींद और तनाव-देखभाल नियमित रखने की याद। यह निदान नहीं है।'));
    }
    if (!supports.length) supports.push(bi('No single dominating vitality signature; daily habits are the main lever.', 'ऊर्जा का कोई एक प्रबल संकेत नहीं; दैनिक आदतें ही मुख्य आधार हैं।'));
    if (!cautions.length) cautions.push(bi('No major stress marker in the 1st house; continue routine preventive care.', 'प्रथम भाव में बड़ा तनाव-संकेत नहीं; नियमित निवारक देखभाल जारी रखें।'));
    const summary = bi(
      `Traditional vitality notes come from the 1st house, its lord and the 6th/8th/12th. This is not a medical assessment. ${s1.en}.`,
      `पारंपरिक ऊर्जा-संकेत प्रथम भाव, उसके स्वामी और षष्ठ/अष्टम/द्वादश से आते हैं। यह चिकित्सकीय मूल्यांकन नहीं है। ${s1.hi}।`
    );
    const guidance = [
      bi('Keep sleep, movement, hydration and regular meals boringly consistent — routine beats intensity.', 'नींद, गति, जल और नियमित भोजन को सरल व स्थिर रखें — निरंतरता तीव्रता से बेहतर है।'),
      bi('Do not delay or stop medical treatment for any traditional practice; use both responsibly.', 'किसी पारंपरिक अभ्यास के लिए चिकित्सा उपचार में देरी या बंदी न करें; दोनों को जिम्मेदारी से अपनाएँ।'),
      bi('Reach out for mental-health support when stress feels heavy; asking for help is a strength.', 'तनाव भारी लगे तो मानसिक स्वास्थ्य सहायता लें; मदद माँगना साहस है।'),
    ];
    readings.push(makeReading('health', title, score, summary, supports, cautions, buildDashaNote(k, [1, 6, 8, 12], ['Moon', 'Jupiter', 'Sun'], area), guidance));
  }

  // -------------------------------------------------------- Foreign Settlement
  {
    let score = 0;
    const supports: BiText[] = [];
    const cautions: BiText[] = [];
    const title = bi('Foreign Settlement', 'विदेश में बसना');
    const area = bi('travel, study or settlement abroad', 'विदेश यात्रा, अध्ययन या निवास');
    const s12 = lordPlacementText(k, 12);
    const s9 = lordPlacementText(k, 9);
    if ([9, 12, 7, 3].includes(rahu.house)) {
      score += 2;
      supports.push(bi(`Rahu in house ${rahu.house} — traditionally one of the clearest markers for foreign links, adaptation and bold new environments.`, `राहु भाव ${rahu.house} में — विदेशी संबंध, अनुकूलन और नए वातावरण के स्पष्ट पारंपरिक संकेतों में से एक।`));
    }
    if ([1, 4, 5, 7, 9, 10].includes(lord12.house) && lord12.dignity !== 'Debilitated') {
      score += 1;
      supports.push(bi(`${s12.en} — supports distance from birthplace and benefit through foreign or distant places.`, `${s12.hi} — जन्मस्थान से दूर जाने और विदेश/दूरस्थ स्थानों से लाभ को समर्थन।`));
    } else if (lord12.dignity === 'Debilitated' || DUSTHANA.includes(lord12.house)) {
      score -= 1;
      cautions.push(bi(`${s12.en} — relocation needs extra planning around savings, documents and support systems.`, `${s12.hi} — स्थानांतरण के लिए बचत, दस्तावेज़ और सहयोग-तंत्र की अतिरिक्त योजना जरूरी।`));
    }
    if ([1, 4, 5, 7, 9, 10].includes(lord9.house) || lord9.dignity === 'Exalted' || lord9.dignity === 'Own') {
      score += 1;
      supports.push(bi(`${s9.en} — long journeys and higher learning abroad are traditionally favoured.`, `${s9.hi} — लंबी यात्राएँ और विदेश में उच्च शिक्षा परंपरा में अनुकूल।`));
    }
    if (saturn.house === 9 || saturn.house === 12) {
      supports.push(bi(`Saturn in house ${saturn.house} — tends to favour slow, permanent settlement built through patience and paperwork.`, `शनि भाव ${saturn.house} में — धैर्य और दस्तावेज़ों के सहारे धीमी, स्थायी बसावट के अनुकूल।`));
    }
    if (moon.house === 4 || occ1.some((p) => ['Moon', 'Jupiter', 'Venus'].includes(p.planet))) {
      cautions.push(bi('Strong home roots — homesickness or family responsibilities may pull you back; plan visits and a support circle.', 'घर-परिवार का मजबूत जुड़ाव — घर की याद या जिम्मेदारियाँ वापस खींच सकती हैं; मुलाकातें और सहयोग-मंडल तय रखें।'));
    }
    if (!supports.length) supports.push(bi('No single dominating foreign-settlement signature; opportunity, language and paperwork will decide more than the chart.', 'विदेश-निवास का कोई एक प्रबल संकेत नहीं; अवसर, भाषा और दस्तावेज़ कुंडली से अधिक निर्णायक होंगे।'));
    if (!cautions.length) cautions.push(bi('No strong obstruction marker; still verify visa, tax and residency rules before moving.', 'बड़ा अवरोध-संकेत नहीं; फिर भी जाने से पहले वीज़ा, कर और निवास नियम जाँचें।'));
    const summary = bi(
      `Foreign settlement is read from the 12th (foreign lands), 9th (long journeys), 4th (home) and Rahu. ${s12.en}. ${s9.en}. Rahu is in house ${rahu.house}.`,
      `विदेश-निवास को द्वादश (विदेश), नवम (लंबी यात्रा), चतुर्थ (घर) और राहु से पढ़ा जाता है। ${s12.hi}। ${s9.hi}। राहु भाव ${rahu.house} में है।`
    );
    const guidance = [
      bi('Verify visas, work permits, tax residency and healthcare through official sources — never rely on an astrological promise.', 'वीज़ा, वर्क परमिट, कर-निवास और स्वास्थ्य बीमा आधिकारिक स्रोतों से जाँचें — केवल ज्योतिषीय आश्वासन पर निर्भर न रहें।'),
      bi('Keep a financial runway and a written offer or admission letter before relocating.', 'स्थानांतरण से पहले वित्तीय बफर और लिखित नौकरी प्रस्ताव या प्रवेश-पत्र रखें।'),
      bi('Build a local community early — language classes, alumni groups or community groups ease adaptation.', 'जल्दी स्थानीय समुदाय बनाएँ — भाषा कक्षाएँ, पूर्व-छात्र समूह या सामुदायिक समूह अनुकूलन आसान करते हैं।'),
    ];
    readings.push(makeReading('foreign', title, score, summary, supports, cautions, buildDashaNote(k, [12, 9, 7, 4], ['Rahu', 'Saturn'], area), guidance));
  }

  // -------------------------------------------------------------------- Love
  {
    let score = 0;
    const supports: BiText[] = [];
    const cautions: BiText[] = [];
    const title = bi('Love & Relationships', 'प्रेम व संबंध');
    const area = bi('love and close relationships', 'प्रेम व निकट संबंध');
    const s5 = lordPlacementText(k, 5);
    if (lord5.dignity === 'Exalted' || lord5.dignity === 'Own') {
      score += 2;
      supports.push(bi(`${s5.en} — a warm, expressive base for romance and creative connection.`, `${s5.hi} — प्रेम और रचनात्मक जुड़ाव का स्नेही, अभिव्यक्तिपूर्ण आधार।`));
    } else if (lord5.dignity === 'Debilitated' || DUSTHANA.includes(lord5.house)) {
      score -= 1;
      cautions.push(bi(`${s5.en} — love may feel intense or private; give feelings time and choose people who reciprocate openly.`, `${s5.hi} — प्रेम तीव्र या निजी लग सकता है; भावनाओं को समय दें और खुलकर साथ देने वाले लोग चुनें।`));
    } else {
      supports.push(bi(s5.en, s5.hi));
    }
    const venusWell = venus.dignity === 'Exalted' || venus.dignity === 'Own' || [1, 4, 5, 7, 9, 11].includes(venus.house);
    if (venusWell && !venus.combust) {
      score += 1;
      supports.push(bi(`Venus in house ${venus.house} (${dignity(venus, 'en')}) — affection, aesthetics and emotional warmth are supported.`, `शुक्र भाव ${venus.house} में (${dignity(venus, 'hi')}) — स्नेह, सौंदर्य-बोध और भावनात्मक गर्माहट को समर्थन।`));
    } else if (venus.dignity === 'Debilitated' || venus.combust) {
      score -= 1;
      cautions.push(bi(`Venus is ${venus.combust ? 'combust' : 'debilitated'} in house ${venus.house} — be explicit about needs and avoid tying self-worth to one relationship.`, `शुक्र भाव ${venus.house} में ${venus.combust ? 'अस्त' : 'नीच'} — अपनी जरूरतें स्पष्ट कहें और आत्म-मूल्य को किसी एक संबंध से न बाँधें।`));
    }
    const soft5or7 = [...occ5, ...occ7].filter((p) => isBenefic(p.planet));
    if (soft5or7.length) {
      score += 1;
      supports.push(bi(`${pList(soft5or7, 'en')} in the 5th/7th house — kindness, playfulness and emotional availability.`, `पंचम/सप्तम भाव में ${pList(soft5or7, 'hi')} — दयालुता, सहजता और भावनात्मक उपलब्धता।`));
    }
    const hard5or7 = [...occ5, ...occ7].filter((p) => ['Saturn', 'Rahu', 'Ketu', 'Mars'].includes(p.planet));
    if (hard5or7.length) {
      score -= 1;
      cautions.push(bi(`${pList(hard5or7, 'en')} in the 5th/7th house — passion or intensity can run high; slow down, clarify expectations and avoid power struggles.`, `पंचम/सप्तम भाव में ${pList(hard5or7, 'hi')} — जुनून या तीव्रता तेज हो सकती है; गति धीमी रखें, अपेक्षाएँ स्पष्ट करें और वर्चस्व की टकराहट से बचें।`));
    }
    if (moon.dignity === 'Exalted' || moon.dignity === 'Own' || [1, 4, 5, 7, 11].includes(moon.house)) {
      score += 1;
      supports.push(bi(`Moon in house ${moon.house} (${dignity(moon, 'en')}) — emotional attunement and care strengthen bonds.`, `चंद्र भाव ${moon.house} में (${dignity(moon, 'hi')}) — भावनात्मक जुड़ाव और देखभाल रिश्तों को मजबूत करते हैं।`));
    }
    if (!supports.length) supports.push(bi('No single dominating love signature; honest interest and consistency matter most.', 'प्रेम का कोई एक प्रबल संकेत नहीं; सच्ची रुचि और निरंतरता सबसे महत्वपूर्ण हैं।'));
    if (!cautions.length) cautions.push(bi('No strong stress marker in the 5th/7th houses; keep boundaries and honest communication.', 'पंचम/सप्तम भाव में बड़ा तनाव-संकेत नहीं; सीमाएँ और ईमानदार संवाद बनाए रखें।'));
    const summary = bi(
      `Love is read from the 5th house (romance), 7th house (partnership), Venus and the Moon. ${s5.en}. Moon is in house ${moon.house}.`,
      `प्रेम को पंचम भाव (रोमांस), सप्तम भाव (साझेदारी), शुक्र और चंद्रमा से पढ़ा जाता है। ${s5.hi}। चंद्र भाव ${moon.house} में है।`
    );
    const guidance = [
      bi('Say what you feel plainly and ask what the other person needs; assume less and ask more.', 'अपनी भावना स्पष्ट कहें और दूसरे की जरूरत पूछें; अनुमान कम लगाएँ, सवाल अधिक करें।'),
      bi('Keep your friendships, hobbies and finances alive — a balanced life makes relationships healthier.', 'दोस्ती, शौक और अपने वित्त को जीवित रखें — संतुलित जीवन रिश्तों को स्वस्थ बनाता है।'),
      bi('Watch for pressure to prove love through constant availability; respect and safety come first.', 'लगातार उपलब्ध रहकर प्रेम साबित करने का दबाव न पालें; सम्मान और सुरक्षा पहले आते हैं।'),
    ];
    readings.push(makeReading('love', title, score, summary, supports, cautions, buildDashaNote(k, [5, 7, 1, 4], ['Venus', 'Moon', 'Jupiter'], area), guidance));
  }

  const md = k.currentMahadasha;
  const ad = k.currentAntardasha;
  const dashaLine = md
    ? bi(
        `Active Vimshottari period: ${md.lord} mahadasha${ad ? ` / ${ad.lord} antardasha` : ''}.`,
        `सक्रिय विंशोत्तरी काल: ${pName(md.lord, 'hi')} महादशा${ad ? ` / ${pName(ad.lord, 'hi')} अंतर्दशा` : ''}।`
      )
    : bi('Active Vimshottari period is unavailable.', 'सक्रिय विंशोत्तरी काल उपलब्ध नहीं है।');

  const note = bi(
    'These are traditional, rule-based indications from the houses, lords and active dasha — meant for reflection, not prediction. Career, business, health, marriage and relocation decisions always need real-world evidence and qualified professional advice.',
    'ये भाव, स्वामी और सक्रिय दशा से बने पारंपरिक नियम-आधारित संकेत हैं — मनन के लिए, भविष्यवाणी नहीं। करियर, व्यापार, स्वास्थ्य, विवाह और स्थानांतरण के निर्णयों में हमेशा वास्तविक प्रमाण और योग्य पेशेवर सलाह जरूरी है।'
  );

  return { areas: readings, dashaLine, note };
}
