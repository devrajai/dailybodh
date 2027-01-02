// Traditional gemstone (navaratna) and rudraksha suggestions derived from the
// birth chart's Lagna lord, active Vimshottari dasha and planets that may need
// support. This is a traditional faith reference — not a shopping list, medical
// advice or a guarantee. Expensive stones are never required.
import type { BiText, Lang, PlanetKey } from './types';
import { PLANET_INFO, RASHIS, type KundaliData } from './vedic';

const bi = (en: string, hi: string): BiText => ({ en, hi });

export interface GemInfo {
  planet: PlanetKey;
  /** e.g. "Ruby (Manikya)" / "माणिक्य (Manikya)" */
  gem: BiText;
  metal: BiText;
  finger: BiText;
  day: BiText;
  mantra: string;
  /** Traditional wearing note; sensitive stones carry an extra caution. */
  care: BiText;
  /** Blue Sapphire, Hessonite and Cat's Eye are traditionally approached with extra care. */
  sensitive?: boolean;
}

export const GEMS: Record<PlanetKey, GemInfo> = {
  Sun: {
    planet: 'Sun',
    gem: bi('Ruby (Manikya)', 'माणिक्य (Manikya)'),
    metal: bi('Gold or copper', 'स्वर्ण या तांबा'),
    finger: bi('Ring finger', 'अनामिका'),
    day: bi('Sunday, at sunrise', 'रविवार, सूर्योदय के समय'),
    mantra: 'Om Suryaya Namah',
    care: bi('Traditionally worn to support vitality, confidence and clarity of purpose.', 'ऊर्जा, आत्मविश्वास और उद्देश्य-स्पष्टता के लिए पारंपरिक रूप से धारण किया जाता है।'),
  },
  Moon: {
    planet: 'Moon',
    gem: bi('Pearl (Moti)', 'मोती (Moti)'),
    metal: bi('Silver', 'चाँदी'),
    finger: bi('Little finger', 'कनिष्ठा'),
    day: bi('Monday, in the evening', 'सोमवार, सायंकाल'),
    mantra: 'Om Somaya Namah',
    care: bi('Traditionally associated with calm, emotional steadiness and sleep.', 'शांति, भावनात्मक स्थिरता और नींद से पारंपरिक रूप से जोड़ा जाता है।'),
  },
  Mars: {
    planet: 'Mars',
    gem: bi('Red Coral (Moonga)', 'मूँगा (Moonga)'),
    metal: bi('Gold or copper', 'स्वर्ण या तांबा'),
    finger: bi('Ring finger', 'अनामिका'),
    day: bi('Tuesday, at sunrise', 'मंगलवार, सूर्योदय के समय'),
    mantra: 'Om Mangalaya Namah',
    care: bi('Traditionally used for courage, energy and decisive action; avoid if prone to anger or inflammation without guidance.', 'साहस, ऊर्जा और निर्णायकता के लिए; क्रोध या सूजन की प्रवृत्ति हो तो बिना सलाह के धारण न करें।'),
  },
  Mercury: {
    planet: 'Mercury',
    gem: bi('Emerald (Panna)', 'पन्ना (Panna)'),
    metal: bi('Gold or silver', 'स्वर्ण या चाँदी'),
    finger: bi('Little finger', 'कनिष्ठा'),
    day: bi('Wednesday, in the morning', 'बुधवार, प्रातःकाल'),
    mantra: 'Om Budhaya Namah',
    care: bi('Traditionally associated with learning, speech, business and analytical clarity.', 'अध्ययन, वाणी, व्यापार और विश्लेषण-स्पष्टता से पारंपरिक रूप से जोड़ा जाता है।'),
  },
  Jupiter: {
    planet: 'Jupiter',
    gem: bi('Yellow Sapphire (Pukhraj)', 'पुखराज (Pukhraj)'),
    metal: bi('Gold', 'स्वर्ण'),
    finger: bi('Index finger', 'तर्जनी'),
    day: bi('Thursday, in the morning', 'गुरुवार, प्रातःकाल'),
    mantra: 'Om Gurave Namah',
    care: bi('Traditionally associated with wisdom, teaching, family and steady prosperity.', 'ज्ञान, शिक्षण, परिवार और स्थिर समृद्धि से पारंपरिक रूप से जोड़ा जाता है।'),
  },
  Venus: {
    planet: 'Venus',
    gem: bi('White Sapphire (or Diamond)', 'सफेद पुष्पराज (या हीरा)'),
    metal: bi('Silver, platinum or white gold', 'चाँदी, प्लैटिनम या सफेद सोना'),
    finger: bi('Middle or ring finger', 'मध्यमा या अनामिका'),
    day: bi('Friday, in the morning', 'शुक्रवार, प्रातःकाल'),
    mantra: 'Om Shukraya Namah',
    care: bi('White sapphire is a widely used, more affordable traditional alternative to diamond. Associated with love, art and comfort.', 'सफेद पुष्पराज हीरे का व्यापक व किफ़ायती पारंपरिक विकल्प है। प्रेम, कला और सुख-सुविधा से जोड़ा जाता है।'),
  },
  Saturn: {
    planet: 'Saturn',
    gem: bi('Blue Sapphire (Neelam)', 'नीलम (Neelam)'),
    metal: bi('Silver or panchdhatu', 'चाँदी या पंचधातु'),
    finger: bi('Middle finger', 'मध्यमा'),
    day: bi('Saturday, in the evening', 'शनिवार, सायंकाल'),
    mantra: 'Om Shanicharaya Namah',
    care: bi('Traditionally considered a powerful and fast-acting stone: a short trial period and a qualified astrologer\'s guidance are advised. Never self-prescribe.', 'परंपरा में इसे प्रबल व शीघ्र-प्रभावी माना जाता है: पहले छोटा परीक्षण काल और योग्य ज्योतिषी की सलाह लें। स्वयं निर्धारित न करें।'),
    sensitive: true,
  },
  Rahu: {
    planet: 'Rahu',
    gem: bi('Hessonite (Gomed)', 'गोमेद (Gomed)'),
    metal: bi('Silver or panchdhatu', 'चाँदी या पंचधातु'),
    finger: bi('Middle finger', 'मध्यमा'),
    day: bi('Saturday or Wednesday, in the evening', 'शनिवार या बुधवार, सायंकाल'),
    mantra: 'Om Rahave Namah',
    care: bi('Traditionally treated as a sensitive stone to be worn only under qualified guidance; avoid casual experimentation.', 'परंपरा में इसे संवेदनशील रत्न माना जाता है जो केवल योग्य मार्गदर्शन में धारण करना चाहिए; प्रयोगवश न पहनें।'),
    sensitive: true,
  },
  Ketu: {
    planet: 'Ketu',
    gem: bi("Cat's Eye (Lehsunia)", 'लहसुनिया (Lehsunia)'),
    metal: bi('Silver', 'चाँदी'),
    finger: bi('Ring or middle finger', 'अनामिका या मध्यमा'),
    day: bi('Tuesday, in the evening', 'मंगलवार, सायंकाल'),
    mantra: 'Om Ketave Namah',
    care: bi('Traditionally treated as a sensitive stone to be worn only under qualified guidance; avoid casual experimentation.', 'परंपरा में इसे संवेदनशील रत्न माना जाता है जो केवल योग्य मार्गदर्शन में धारण करना चाहिए; प्रयोगवश न पहनें।'),
    sensitive: true,
  },
};

export interface RudrakshaInfo {
  mukhi: number;
  deity: BiText;
  planet?: PlanetKey;
  focus: BiText;
}

/** Traditional 1–14 mukhi associations; regional traditions vary. */
export const RUDRAKSHAS: RudrakshaInfo[] = [
  { mukhi: 1, deity: bi('Shiva (Rudra)', 'शिव (रुद्र)'), focus: bi('Grounding, meditation and detachment', 'स्थिरता, ध्यान और अनासक्ति') },
  { mukhi: 2, deity: bi('Ardhanareeshwara', 'अर्धनारीश्वर'), planet: 'Moon', focus: bi('Emotional balance and relationships', 'भावनात्मक संतुलन और संबंध') },
  { mukhi: 3, deity: bi('Agni', 'अग्नि'), planet: 'Mars', focus: bi('Energy, courage and digestive fire', 'ऊर्जा, साहस और जठराग्नि') },
  { mukhi: 4, deity: bi('Brahma', 'ब्रह्मा'), planet: 'Mercury', focus: bi('Learning, expression and creativity', 'अध्ययन, अभिव्यक्ति और रचनात्मकता') },
  { mukhi: 5, deity: bi('Kalagni Rudra', 'कालाग्नि रुद्र'), planet: 'Jupiter', focus: bi('Calm, health and daily protection — the most common mukhi', 'शांति, स्वास्थ्य और दैनिक रक्षा — सर्वाधिक प्रचलित मुखी') },
  { mukhi: 6, deity: bi('Kartikeya', 'कार्तिकेय'), planet: 'Venus', focus: bi('Focus, decision-making and disciplined desires', 'एकाग्रता, निर्णय और इच्छाओं का अनुशासन') },
  { mukhi: 7, deity: bi('Mahalakshmi', 'महालक्ष्मी'), planet: 'Saturn', focus: bi('Steady prosperity and patience', 'स्थिर समृद्धि और धैर्य') },
  { mukhi: 8, deity: bi('Ganesha', 'गणेश'), planet: 'Rahu', focus: bi('Removing obstacles and grounding ambition', 'बाधा-निवारण और महत्वाकांक्षा को दिशा') },
  { mukhi: 9, deity: bi('Bhairava', 'भैरव'), planet: 'Ketu', focus: bi('Courage, protection and detachment', 'साहस, रक्षा और अनासक्ति') },
  { mukhi: 10, deity: bi('Vishnu', 'विष्णु'), focus: bi('Stability, devotion and protecting what matters', 'स्थिरता, भक्ति और आवश्यक चीज़ों की रक्षा') },
  { mukhi: 11, deity: bi('Hanuman', 'हनुमान'), focus: bi('Strength, courage and selfless service', 'शक्ति, साहस और निःस्वार्थ सेवा') },
  { mukhi: 12, deity: bi('Surya (Aditya)', 'सूर्य (आदित्य)'), planet: 'Sun', focus: bi('Vitality, confidence and leadership', 'ऊर्जा, आत्मविश्वास और नेतृत्व') },
  { mukhi: 13, deity: bi('Indra', 'इंद्र'), focus: bi('Confidence and fulfilment of sincere effort', 'आत्मविश्वास और सच्चे प्रयास की पूर्णता') },
  { mukhi: 14, deity: bi('Adi Dev (Hanuman / Shiva)', 'आदिदेव (हनुमान / शिव)'), focus: bi('Protection, focus and spiritual discipline', 'रक्षा, एकाग्रता और आध्यात्मिक अनुशासन') },
];

export type GemRole = 'lagna' | 'dasha' | 'support';

export interface GemRecommendation {
  planet: PlanetKey;
  role: GemRole;
  roleLabel: BiText;
  reason: BiText;
  info: GemInfo;
}

export interface RudrakshaRecommendation {
  info: RudrakshaInfo;
  reason: BiText;
}

export interface GemsReport {
  lagnaLord: PlanetKey;
  dashaLord: PlanetKey | null;
  supportPlanet: PlanetKey | null;
  primary: GemRecommendation;
  dasha: GemRecommendation | null;
  support: GemRecommendation | null;
  rudrakshas: RudrakshaRecommendation[];
  cautions: BiText[];
  note: BiText;
}

const ROLE_LABELS: Record<GemRole, BiText> = {
  lagna: bi('Lagna lord', 'लग्नेश'),
  dasha: bi('Active dasha lord', 'सक्रिय दशा स्वामी'),
  support: bi('Planet needing support', 'सहायता-योग्य ग्रह'),
};

const DIGNITY_EN: Record<string, string> = {
  Exalted: 'exalted',
  Own: 'in its own sign',
  Debilitated: 'debilitated',
  Neutral: 'neutral',
};
const DIGNITY_HI: Record<string, string> = {
  Exalted: 'उच्च',
  Own: 'स्वराशि',
  Debilitated: 'नीच',
  Neutral: 'सामान्य',
};

function findRudraksha(planet: PlanetKey): RudrakshaInfo | undefined {
  return RUDRAKSHAS.find((r) => r.planet === planet);
}

export function recommendGems(k: KundaliData): GemsReport {
  const lagnaRashi = RASHIS[k.lagnaRashi];
  const lagnaLord = lagnaRashi.lord;
  const lagnaPl = k.planets.find((p) => p.planet === lagnaLord)!;
  const mdLord = k.currentMahadasha?.lord ?? null;
  const adLord = k.currentAntardasha?.lord ?? null;

  const lagnaReason = (() => {
    const weak = lagnaPl.dignity === 'Debilitated' || lagnaPl.combust || [6, 8, 12].includes(lagnaPl.house);
    if (weak) {
      return bi(
        `You rise in ${lagnaRashi.en}, so ${lagnaLord} is your Lagna lord. It is ${DIGNITY_EN[lagnaPl.dignity]}${lagnaPl.combust ? ' and combust' : ''} in house ${lagnaPl.house}, so strengthening it is the traditional first priority.`,
        `आपका लग्न ${lagnaRashi.hi} है, अतः ${PLANET_INFO[lagnaLord].hi} लग्नेश हैं। वह भाव ${lagnaPl.house} में ${DIGNITY_HI[lagnaPl.dignity]}${lagnaPl.combust ? ' व अस्त' : ''} हैं, इसलिए परंपरा में पहले उन्हें सुदृढ़ करना प्राथमिकता है।`
      );
    }
    return bi(
      `You rise in ${lagnaRashi.en}, so ${lagnaLord} is your Lagna lord. It is ${DIGNITY_EN[lagnaPl.dignity]} in house ${lagnaPl.house}; its gem is the traditional first recommendation for general steadiness.`,
      `आपका लग्न ${lagnaRashi.hi} है, अतः ${PLANET_INFO[lagnaLord].hi} लग्नेश हैं। वह भाव ${lagnaPl.house} में ${DIGNITY_HI[lagnaPl.dignity]} हैं; सामान्य स्थिरता के लिए उनका रत्न पहला पारंपरिक सुझाव है।`
    );
  })();

  const primary: GemRecommendation = {
    planet: lagnaLord,
    role: 'lagna',
    roleLabel: ROLE_LABELS.lagna,
    reason: lagnaReason,
    info: GEMS[lagnaLord],
  };

  let dasha: GemRecommendation | null = null;
  if (mdLord && mdLord !== lagnaLord) {
    const adTextEn = adLord ? ` / ${adLord} antardasha` : '';
    const adTextHi = adLord ? ` / ${PLANET_INFO[adLord].hi} अंतर्दशा` : '';
    dasha = {
      planet: mdLord,
      role: 'dasha',
      roleLabel: ROLE_LABELS.dasha,
      reason: bi(
        `Your active Vimshottari period is ${mdLord} mahadasha${adTextEn}; its gem is traditionally used to support the themes of the running period — after checking that it suits the whole chart.`,
        `आपका सक्रिय विंशोत्तरी काल ${PLANET_INFO[mdLord].hi} महादशा${adTextHi} है; इसके रत्न को परंपरा में चल रहे काल के विषयों के समर्थन हेतु देखा जाता है — पूरी कुंडली से मेल जाँचने के बाद।`
      ),
      info: GEMS[mdLord],
    };
  }

  // Weakest classical planet (excluding Lagna lord and dasha lord) that may need support.
  const classical: PlanetKey[] = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'];
  let supportPlanet: PlanetKey | null = null;
  let weakestScore = 0;
  const weaknesses: Partial<Record<PlanetKey, string[]>> = {};
  for (const p of classical) {
    if (p === lagnaLord || p === mdLord) continue;
    const pl = k.planets.find((x) => x.planet === p)!;
    const flags: string[] = [];
    let sc = 0;
    if (pl.dignity === 'Debilitated') {
      sc -= 3;
      flags.push('debilitated');
    }
    if (pl.combust) {
      sc -= 2;
      flags.push('combust');
    }
    if (pl.retrograde) {
      sc -= 1;
      flags.push('retrograde');
    }
    if ([6, 8, 12].includes(pl.house)) {
      sc -= 1;
      flags.push(`in house ${pl.house}`);
    }
    weaknesses[p] = flags;
    if (flags.length && sc < weakestScore) {
      weakestScore = sc;
      supportPlanet = p;
    }
  }

  let support: GemRecommendation | null = null;
  if (supportPlanet) {
    const pl = k.planets.find((x) => x.planet === supportPlanet)!;
    const flags = weaknesses[supportPlanet] || [];
    const flagEn = flags.join(', ');
    const flagHi = flags
      .map((f) => {
        if (f === 'debilitated') return 'नीच';
        if (f === 'combust') return 'अस्त';
        if (f === 'retrograde') return 'वक्री';
        const m = /^in house (\d+)$/.exec(f);
        return m ? `भाव ${m[1]} में` : f;
      })
      .join(', ');
    support = {
      planet: supportPlanet,
      role: 'support',
      roleLabel: ROLE_LABELS.support,
      reason: bi(
        `${supportPlanet} is ${flagEn} (house ${pl.house}, ${DIGNITY_EN[pl.dignity]}). Traditionally its gem or rudraksha may be considered for support, but only after a qualified astrologer checks the full chart and any running dasha.`,
        `${PLANET_INFO[supportPlanet].hi} ${flagHi} हैं (भाव ${pl.house}, ${DIGNITY_HI[pl.dignity]})। परंपरा में उनका रत्न या रुद्राक्ष सहायता हेतु विचारित हो सकता है, परंतु योग्य ज्योतिषी द्वारा पूरी कुंडली व चलती दशा जाँचने के बाद ही।`
      ),
      info: GEMS[supportPlanet],
    };
  }

  // Rudraksha recommendations: daily 5-mukhi plus Lagna / dasha / support planets.
  const rudrakshas: RudrakshaRecommendation[] = [];
  const usedMukhi = new Set<number>();
  const addRudraksha = (planet: PlanetKey, reason: BiText) => {
    const info = findRudraksha(planet);
    if (!info || usedMukhi.has(info.mukhi)) return;
    usedMukhi.add(info.mukhi);
    rudrakshas.push({ info, reason });
  };
  const five = RUDRAKSHAS.find((r) => r.mukhi === 5)!;
  usedMukhi.add(5);
  rudrakshas.push({
    info: five,
    reason: bi(
      'Daily grounding: 5-mukhi is the most widely worn rudraksha, traditionally kept for calm and general wellbeing.',
      'दैनिक स्थिरता: पाँच-मुखी सर्वाधिक प्रचलित रुद्राक्ष है, परंपरा में शांति व सामान्य कल्याण हेतु धारण किया जाता है।'
    ),
  });
  addRudraksha(
    lagnaLord,
    bi(`Associated with your Lagna lord ${lagnaLord}.`, `आपके लग्नेश ${PLANET_INFO[lagnaLord].hi} से जुड़ा।`)
  );
  if (mdLord) {
    addRudraksha(
      mdLord,
      bi(`Associated with the active ${mdLord} mahadasha.`, `सक्रिय ${PLANET_INFO[mdLord].hi} महादशा से जुड़ा।`)
    );
  }
  if (supportPlanet) {
    addRudraksha(
      supportPlanet,
      bi(`Traditionally paired with ${supportPlanet} for gentle support.`, `परंपरा में ${PLANET_INFO[supportPlanet].hi} के साथ सौम्य सहायता हेतु जोड़ा जाता है।`)
    );
  }

  const cautions: BiText[] = [
    bi(
      'Gems and rudraksha are traditional faith practices, not guaranteed remedies. They never replace medical care, legal or financial advice, or practical effort.',
      'रत्न और रुद्राक्ष पारंपरिक श्रद्धा-अभ्यास हैं, गारंटीकृत उपाय नहीं। ये चिकित्सा, कानूनी/वित्तीय सलाह या व्यावहारिक प्रयास का विकल्प कभी नहीं हैं।'
    ),
    bi(
      'Blue Sapphire, Hessonite and Cat\'s Eye are traditionally treated as sensitive stones. Seek a qualified astrologer\'s guidance and use a trial period; do not self-prescribe.',
      'नीलम, गोमेद और लहसुनिया परंपरा में संवेदनशील रत्न माने जाते हैं। योग्य ज्योतिषी का मार्गदर्शन लें और परीक्षण अवधि रखें; स्वयं निर्धारित न करें।'
    ),
    bi(
      'Do not stack several stones at once without expert guidance. One well-chosen stone or a simple 5-mukhi rudraksha is the traditional modest approach.',
      'विशेषज्ञ सलाह के बिना एक साथ कई रत्न न पहनें। एक उपयुक्त रत्न या साधारण पाँच-मुखी रुद्राक्ष परंपरा में संयमित मार्ग है।'
    ),
    bi(
      'Expensive stones are not required. Mantra, discipline, donation and service are traditionally considered equal or greater; buy only from certified, reputable sellers.',
      'महँगे रत्न अनिवार्य नहीं। मंत्र, अनुशासन, दान और सेवा परंपरा में समान या श्रेष्ठ माने गए हैं; केवल प्रमाणित व विश्वसनीय विक्रेता से ही खरीदें।'
    ),
  ];

  const note = bi(
    'Suggested from your Lagna lord, active Vimshottari dasha and weak placements — a traditional starting point for reflection, not a prescription. Verify with a qualified astrologer before wearing any gemstone.',
    'आपके लग्नेश, सक्रिय विंशोत्तरी दशा और कमजोर स्थितियों से सुझाव — मनन का पारंपरिक आरंभ, नुस्खा नहीं। कोई भी रत्न धारण करने से पहले योग्य ज्योतिषी से पुष्टि करें।'
  );

  return {
    lagnaLord,
    dashaLord: mdLord,
    supportPlanet,
    primary,
    dasha,
    support,
    rudrakshas,
    cautions,
    note,
  };
}

export function gemRoleTitle(role: GemRole, lang: Lang): string {
  return ROLE_LABELS[role][lang];
}
