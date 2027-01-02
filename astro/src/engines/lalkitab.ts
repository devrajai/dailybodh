import type { BiText, PlanetKey } from './types';
import type { KundaliData, PlanetPlacement } from './vedic';

// Lal Kitab uses a FIXED Aries house chart: House 1 = Aries slot, House 2 = Taurus slot, etc.
export const PAKKA_GHAR: Record<PlanetKey, number[]> = {
  Sun: [1],
  Moon: [4],
  Mars: [3, 8],
  Mercury: [7],
  Jupiter: [2, 5, 9, 12],
  Venus: [7],
  Saturn: [8, 10, 11],
  Rahu: [12],
  Ketu: [6],
};

// Lal Kitab Karaka / Exaltation & Debilitation by fixed house
const LK_EXALT_HOUSE: Partial<Record<PlanetKey, number>> = {
  Sun: 1, Moon: 2, Mars: 10, Mercury: 6, Jupiter: 4, Venus: 12, Saturn: 7, Rahu: 3, Ketu: 9,
};
const LK_DEBIL_HOUSE: Partial<Record<PlanetKey, number>> = {
  Sun: 7, Moon: 8, Mars: 4, Mercury: 12, Jupiter: 10, Venus: 6, Saturn: 1, Rahu: 9, Ketu: 3,
};

// Lal Kitab 100% aspect rule (simplified classic house-pair lookup)
const LK_ASPECTS: Record<number, number[]> = {
  1: [7],
  2: [6],
  3: [9, 11],
  4: [10],
  5: [9],
  6: [12],
  7: [1],
  8: [2],
  9: [3, 5],
  10: [4],
  11: [3],
  12: [6],
};

export interface LalKitabPlanetRow {
  planet: PlanetKey;
  house: number;
  isPakkaGhar: boolean;
  status: 'Exalted' | 'Debilitated' | 'Pakka Ghar' | 'Sleeping' | 'Active';
  remedy: BiText;
  caution: BiText;
}

// ---------------------------------------------------------------------------
// House themes (used by Varshphal and the Yuti card)
// ---------------------------------------------------------------------------
export const LK_PLANET_ORDER: PlanetKey[] = [
  'Sun',
  'Moon',
  'Mars',
  'Mercury',
  'Jupiter',
  'Venus',
  'Saturn',
  'Rahu',
  'Ketu',
];

export const LK_HOUSE_THEMES: Record<number, BiText> = {
  1: { en: 'self, body, confidence and new beginnings', hi: 'स्वयं, शरीर, आत्मविश्वास और नई शुरुआत' },
  2: { en: 'family, speech, food and savings', hi: 'परिवार, वाणी, भोजन और बचत' },
  3: { en: 'courage, siblings, communication and skills', hi: 'साहस, भाई-बहन, संवाद और कौशल' },
  4: { en: 'home, mother, emotional peace and property', hi: 'घर, माता, मानसिक शांति और संपत्ति' },
  5: { en: 'learning, children, creativity and past merit', hi: 'शिक्षा, संतान, रचनात्मकता और पूर्व पुण्य' },
  6: { en: 'health, service, debts and daily discipline', hi: 'स्वास्थ्य, सेवा, ऋण और दैनिक अनुशासन' },
  7: { en: 'marriage, partnerships, business and public dealings', hi: 'विवाह, साझेदारी, व्यापार और सार्वजनिक व्यवहार' },
  8: { en: 'change, research, shared resources and renewal', hi: 'बदलाव, शोध, साझा संसाधन और नवीनीकरण' },
  9: { en: 'dharma, father, teachers, fortune and long journeys', hi: 'धर्म, पिता, गुरु, भाग्य और लंबी यात्राएँ' },
  10: { en: 'career, karma, status and public responsibility', hi: 'करियर, कर्म, प्रतिष्ठा और सार्वजनिक उत्तरदायित्व' },
  11: { en: 'gains, friends, networks and aspirations', hi: 'लाभ, मित्र, नेटवर्क और आकांक्षाएँ' },
  12: { en: 'expenses, foreign links, sleep and spiritual release', hi: 'खर्च, विदेशी संपर्क, नींद और आध्यात्मिक विरक्ति' },
};

/** Fixed-house ruler used when a Varshphal house has no occupant. */
export const LK_HOUSE_RULER: Record<number, PlanetKey> = {
  1: 'Sun',
  2: 'Jupiter',
  3: 'Mars',
  4: 'Moon',
  5: 'Jupiter',
  6: 'Mercury',
  7: 'Venus',
  8: 'Saturn',
  9: 'Jupiter',
  10: 'Saturn',
  11: 'Jupiter',
  12: 'Jupiter',
};

// ---------------------------------------------------------------------------
// Yuti (planetary conjunction) readings — own concise summaries for all 36 pairs.
// In the Lal Kitab fixed-house chart, planets in the same house/sign form a yuti.
// ---------------------------------------------------------------------------
const pairKeyOf = (a: PlanetKey, b: PlanetKey): string => {
  const ia = LK_PLANET_ORDER.indexOf(a);
  const ib = LK_PLANET_ORDER.indexOf(b);
  return ia <= ib ? `${a}|${b}` : `${b}|${a}`;
};

export const YUTI_MEANINGS: Record<string, BiText> = {
  'Sun|Moon': {
    en: 'Will and feeling sit together: confidence is closely tied to home and heart. Balance visible ambition with listening to your own emotions.',
    hi: 'इच्छाशक्ति और भावना साथ हैं: आत्मविश्वास घर और मन से जुड़ा रहता है। बाहरी महत्वाकांक्षा के साथ अपनी भावनाओं को सुनना संतुलित रखें।',
  },
  'Sun|Mars': {
    en: 'A fiery pairing of courage, leadership and competitive drive. Channel the energy into disciplined effort and avoid ego clashes.',
    hi: 'साहस, नेतृत्व और प्रतिस्पर्धी ऊर्जा का तेज संयोग। ऊर्जा को अनुशासित पुरुषार्थ में लगाएं और अहंकार की टकराहट से बचें।',
  },
  'Sun|Mercury': {
    en: 'Confidence meets articulate intelligence — good for administration, speaking and analysis. Watch for overthinking or proving a point too hard.',
    hi: 'आत्मविश्वास और कुशल बुद्धि का मेल — प्रशासन, वाणी और विश्लेषण के लिए अच्छा। अधिक सोचने या बात जिताने की जल्दी से बचें।',
  },
  'Sun|Jupiter': {
    en: 'Authority joined with wisdom: teaching, ethics and responsible leadership. Avoid pride or imposing beliefs on others.',
    hi: 'अधिकार और ज्ञान का संगम: शिक्षण, नैतिकता और जिम्मेदार नेतृत्व। अहंकार या अपने विचार थोपने से बचें।',
  },
  'Sun|Venus': {
    en: 'Warmth, charm and aesthetic sense blended with authority. Good for public-facing creativity; keep comfort from turning into indulgence.',
    hi: 'अधिकार के साथ ऊष्मा, आकर्षण और सौंदर्यबोध। सार्वजनिक रचनात्मकता के लिए अच्छा; सुख-सुविधा को अतिरेक बनने से रोकें।',
  },
  'Sun|Saturn': {
    en: 'Ego and duty face each other — a slow, maturing combination of discipline and responsibility. Patience and humility turn pressure into lasting authority.',
    hi: 'अहंकार और कर्तव्य आमने-सामने — अनुशासन व उत्तरदायित्व का धीमा, परिपक्व संयोग। धैर्य और विनम्रता दबाव को स्थायी सम्मान में बदलते हैं।',
  },
  'Sun|Rahu': {
    en: 'Ambition is amplified: unconventional leadership, technology or foreign connections. Stay ethical and grounded in routine.',
    hi: 'महत्वाकांक्षा प्रबल: असामान्य नेतृत्व, तकनीक या विदेशी संपर्क। नैतिकता और दिनचर्या की जमीन बनाए रखें।',
  },
  'Sun|Ketu': {
    en: 'An identity that looks inward: detachment, sudden insight and spiritual focus. Honour worldly duties without losing inner clarity.',
    hi: 'भीतर की ओर देखती पहचान: वैराग्य, सहज अंतर्दृष्टि और आध्यात्मिक एकाग्रता। आंतरिक स्पष्टता के साथ व्यावहारिक कर्तव्य निभाएं।',
  },
  'Moon|Mars': {
    en: 'Emotion charged with action: protective, courageous and quick to react. Channel intensity into constructive work and calm speech.',
    hi: 'भावना में क्रिया का तेज: रक्षात्मक, साहसी और तुरंत प्रतिक्रिया देने वाला। तीव्रता को रचनात्मक कार्य और शांत वाणी में लगाएं।',
  },
  'Moon|Mercury': {
    en: 'Feelings and thoughts flow together — imagination, conversation and commercial sense. Guard against overthinking and irregular sleep.',
    hi: 'भावना और विचार साथ बहते हैं — कल्पना, संवाद और व्यापारिक समझ। अधिक सोचने और अनियमित नींद से बचें।',
  },
  'Moon|Jupiter': {
    en: 'A benevolent, wisdom-loving mind (Gaja-Kesari-like when well placed): generosity, faith and family warmth. Avoid excess indulgence.',
    hi: 'उदार, ज्ञान-प्रेमी मन (शुभ स्थिति में गजकेसरी जैसा): उदारता, आस्था और पारिवारिक ऊष्मा। अति-भोग से बचें।',
  },
  'Moon|Venus': {
    en: 'Tender artistry and romantic sensitivity: love of beauty, comfort and harmony. Keep boundaries and emotional steadiness.',
    hi: 'कोमल कला और रोमानी संवेदनशीलता: सौंदर्य, सुख और सामंजस्य का प्रेम। सीमाएँ और भावनात्मक स्थिरता बनाए रखें।',
  },
  'Moon|Saturn': {
    en: 'Serious feelings and a strong sense of duty; emotions may feel heavy or reserved. Self-care, routine and trusted confidants lighten the load.',
    hi: 'गंभीर भावनाएँ और कर्तव्य का गहरा बोध; मन भारी या संकोची लग सकता है। आत्म-देखभाल, दिनचर्या और विश्वसनीय अपनों से हल्कापन आता है।',
  },
  'Moon|Rahu': {
    en: 'Vivid imagination with emotional ups and downs; attraction to the new, foreign or technological. Grounding routines and honesty with feelings help.',
    hi: 'जीवंत कल्पना के साथ भावनात्मक उतार-चढ़ाव; नए, विदेशी या तकनीकी के प्रति आकर्षण। दिनचर्या और भावनाओं की ईमानदारी स्थिर करती है।',
  },
  'Moon|Ketu': {
    en: 'An intuitive, detached mind drawn to research or inner life; feelings may be hard to express. Give emotions simple words and routines.',
    hi: 'सहज, विरक्त मन जो शोध या आंतरिक जीवन की ओर खिंचता है; भावनाएँ व्यक्त करना कठिन लग सकता है। भावनाओं को सरल शब्द और दिनचर्या दें।',
  },
  'Mars|Mercury': {
    en: 'Sharp, energetic communication and technical skill. Debate is easy — choose words with care and avoid impatience.',
    hi: 'तेज, ऊर्जावान संवाद और तकनीकी कौशल। बहस सहज है — शब्दों को संभालकर चुनें और जल्दबाजी से बचें।',
  },
  'Mars|Jupiter': {
    en: 'Righteous action guided by wisdom — teaching, sports, leadership or ethical enterprise. Avoid dogmatism and overpromising.',
    hi: 'ज्ञान से दिशा पाती साहसिक क्रिया — शिक्षण, खेल, नेतृत्व या नैतिक उद्यम। कट्टरता और अधिक वादों से बचें।',
  },
  'Mars|Venus': {
    en: 'Passion joined with charm: romantic warmth and creative enterprise. Balance desire with thoughtful spending and respect.',
    hi: 'आकर्षण के साथ जुनून: रोमानी ऊष्मा और रचनात्मक उद्यम। इच्छा को सोच-समझकर खर्च और सम्मान के साथ संतुलित करें।',
  },
  'Mars|Saturn': {
    en: 'Friction met with endurance — hard work, technical or defence skill and slow-built strength. Avoid frustration, risky shortcuts and harshness.',
    hi: 'घर्षण के सामने धैर्य — कड़ी मेहनत, तकनीकी या रक्षा कौशल और धीमे बना बल। निराशा, जोखिम भरे शॉर्टकट और कठोरता से बचें।',
  },
  'Mars|Rahu': {
    en: 'Intense drive and daring ambition, often drawn to technology or fast change. Guard against shortcuts, anger and impulsive risk.',
    hi: 'तीव्र ललक और साहसी महत्वाकांक्षा, प्रायः तकनीक या तेज बदलाव की ओर। शॉर्टकट, क्रोध और जल्दबाजी के जोखिम से बचें।',
  },
  'Mars|Ketu': {
    en: 'Focused, penetrating action — research, surgery, martial skill or deep technique. Avoid sudden exits and finish what you begin.',
    hi: 'केंद्रित, भेदती क्रिया — शोध, शल्य-कौशल, युद्ध-कला या गहन तकनीक। अचानक छोड़ने से बचें और शुरू कार्य पूरा करें।',
  },
  'Mercury|Jupiter': {
    en: 'Knowledge joined with teaching and sound planning; good for finance, law, writing and advisory work. Keep speech concise.',
    hi: 'ज्ञान के साथ शिक्षण और सुदृढ़ योजना; वित्त, विधि, लेखन व परामर्श के लिए अच्छा। वाणी संक्षिप्त रखें।',
  },
  'Mercury|Venus': {
    en: 'Artistic intellect and diplomacy — design, commerce, media and graceful negotiation. Balance pleasure with focused effort.',
    hi: 'कलात्मक बुद्धि और कूटनीति — डिज़ाइन, व्यापार, मीडिया और सुंदर वार्ता। सुख को केंद्रित परिश्रम के साथ संतुलित करें।',
  },
  'Mercury|Saturn': {
    en: 'Structured, patient thinking — research, accounts, engineering and precise speech. Watch for pessimism or being too hard on yourself.',
    hi: 'संरचित, धैर्यपूर्ण सोच — शोध, लेखा, अभियांत्रिकी और सटीक वाणी। निराशा या स्वयं के प्रति अत्यधिक कठोरता से बचें।',
  },
  'Mercury|Rahu': {
    en: 'Clever, unconventional ideas with a pull toward technology, foreign trade or media. Verify facts and keep dealings transparent.',
    hi: 'चतुर, असामान्य विचारों के साथ तकनीक, विदेशी व्यापार या मीडिया की ओर झुकाव। तथ्य जाँचें और व्यवहार पारदर्शी रखें।',
  },
  'Mercury|Ketu': {
    en: 'Piercing insight and intuitive research — coding, healing, mysticism or deep study. Remember to master the basics and finish projects.',
    hi: 'गहरी अंतर्दृष्टि और सहज शोध — कोडिंग, चिकित्सा, रहस्यविद्या या गंभीर अध्ययन। मूल बातें सीखें और परियोजनाएँ पूरी करें।',
  },
  'Jupiter|Venus': {
    en: 'Wisdom blended with art and affection — generosity, relationship grace and refined taste. Avoid over-indulgence and unrealistic promises.',
    hi: 'ज्ञान का कला और स्नेह से मेल — उदारता, संबंधों में सहजता और परिष्कृत रुचि। अति-भोग और असत्य वादों से बचें।',
  },
  'Jupiter|Saturn': {
    en: 'Mature wisdom with long-term structure: duty given meaning, rewards through patience. Slow and steady beats quick expansion.',
    hi: 'दीर्घकालिक संरचना के साथ परिपक्व ज्ञान: कर्तव्य को अर्थ मिलता है, धैर्य से फल मिलते हैं। धीमी व स्थिर प्रगति तेज विस्तार से बेहतर है।',
  },
  'Jupiter|Rahu': {
    en: 'Expansive, unconventional beliefs with foreign, technical or large-scale growth. Guard against overreach and check the ethics of every opportunity.',
    hi: 'विस्तृत, असामान्य मान्यताएँ और विदेशी, तकनीकी या बड़े पैमाने पर वृद्धि। अतिविस्तार से बचें और हर अवसर की नैतिकता जाँचें।',
  },
  'Jupiter|Ketu': {
    en: 'Spiritual wisdom and deep study, with a natural pull toward simplicity and release. Stay connected to practical responsibilities.',
    hi: 'आध्यात्मिक ज्ञान और गहन अध्ययन, सरलता व विरक्ति की सहज प्रवृत्ति। व्यावहारिक जिम्मेदारियों से जुड़े रहें।',
  },
  'Venus|Saturn': {
    en: 'Loyal, committed love and disciplined artistry; lasting value built slowly. Avoid emotional coldness or martyr-like sacrifice.',
    hi: 'निष्ठावान प्रेम और अनुशासित कला; स्थायी मूल्य धीरे बनते हैं। भावनात्मक ठंडेपन या स्वयं को कुर्बान करने से बचें।',
  },
  'Venus|Rahu': {
    en: 'Magnetic charm, artistic innovation and attraction to the foreign or glamorous. Keep relationships honest and spending conscious.',
    hi: 'चुंबकीय आकर्षण, कलात्मक नवाचार और विदेशी/चमक-दमक की ओर खिंचाव। रिश्ते ईमानदार और खर्च सजग रखें।',
  },
  'Venus|Ketu': {
    en: 'Refined detachment: spiritual or experimental art, and a need for space in love. Warmth grows when you express care rather than withdraw.',
    hi: 'परिष्कृत विरक्ति: आध्यात्मिक या प्रयोगधर्मी कला, और प्रेम में स्थान की आवश्यकता। दूरी बनाने के बजाय परवाह व्यक्त करने से ऊष्मा बढ़ती है।',
  },
  'Saturn|Rahu': {
    en: 'Heavy ambition meeting structure: systemic change, technology or foreign institutions. Move slowly, stay ethical and avoid shortcuts.',
    hi: 'संरचना से टकराती भारी महत्वाकांक्षा: व्यवस्थागत बदलाव, तकनीक या विदेशी संस्थान। धीरे बढ़ें, नैतिक रहें और शॉर्टकट से बचें।',
  },
  'Saturn|Ketu': {
    en: 'Deep discipline joined with detachment: research, spiritual endurance and mastery of detail. Avoid isolation and rigid thinking.',
    hi: 'वैराग्य के साथ गहरा अनुशासन: शोध, आध्यात्मिक तप और सूक्ष्मता में निपुणता। एकांत और कठोर सोच से बचें।',
  },
  'Rahu|Ketu': {
    en: 'The karmic axis: strong pull between worldly innovation and inner detachment. Balance ambition with reflection and avoid extremes.',
    hi: 'कर्म-अक्ष: सांसारिक नवाचार और आंतरिक विरक्ति के बीच तीव्र खिंचाव। महत्वाकांक्षा को चिंतन से संतुलित करें और अतियों से बचें।',
  },
};

export interface YutiPairReading {
  planets: [PlanetKey, PlanetKey];
  meaning: BiText;
}

export interface LalKitabYuti {
  house: number;
  planets: PlanetKey[];
  /** One reading per pair inside the house (a 3-planet yuti shows its 3 pairs). */
  pairs: YutiPairReading[];
}

/** Two or more planets in the same Lal Kitab fixed house form a yuti. */
export function detectYutis(planets: Array<{ planet: PlanetKey; house: number }>): LalKitabYuti[] {
  const byHouse: Record<number, PlanetKey[]> = {};
  for (const item of planets) {
    if (!item.house) continue;
    (byHouse[item.house] ||= []).push(item.planet);
  }
  const yutis: LalKitabYuti[] = [];
  for (const house of Object.keys(byHouse)
    .map(Number)
    .sort((a, b) => a - b)) {
    const list = Array.from(new Set(byHouse[house])).sort(
      (a, b) => LK_PLANET_ORDER.indexOf(a) - LK_PLANET_ORDER.indexOf(b)
    );
    if (list.length < 2) continue;
    const pairs: YutiPairReading[] = [];
    for (let i = 0; i < list.length; i++) {
      for (let j = i + 1; j < list.length; j++) {
        const a = list[i];
        const b = list[j];
        pairs.push({
          planets: [a, b],
          meaning: YUTI_MEANINGS[pairKeyOf(a, b)] || {
            en: 'A combined planetary influence — read both planets together with their house themes.',
            hi: 'संयुक्त ग्रह प्रभाव — दोनों ग्रहों को भाव के विषय के साथ मिलाकर पढ़ें।',
          },
        });
      }
    }
    yutis.push({ house, planets: list, pairs });
  }
  return yutis;
}

/** Convenience for tests and UI keys. */
export function yutiKey(a: PlanetKey, b: PlanetKey): string {
  return pairKeyOf(a, b);
}

export interface LalKitabVarshphal {
  age: number;
  yearHouse: number;
  houseTheme: BiText;
  occupants: PlanetKey[];
  yearLord: PlanetKey;
  yearLordSource: 'occupant' | 'house-ruler';
  yearLordStatus: LalKitabPlanetRow['status'] | null;
  guidance: BiText;
  nextYears: Array<{ age: number; house: number; theme: BiText; occupants: PlanetKey[] }>;
}

export interface LalKitabDebt {
  name: BiText;
  trigger: BiText;
  suggestion: BiText;
}

// ---------------------------------------------------------
// Kaalsarp Yoga — 12 traditional types, named by Rahu's house
// (Ketu sits opposite at house + 6). All 7 classical planets must
// lie on one side of the Rahu–Ketu axis for the full yoga.
// ---------------------------------------------------------
export interface KaalsarpType {
  id: string;
  name: BiText;
  rahuHouse: number;
  ketuHouse: number;
  effects: BiText;
  remedy: BiText;
}

export const KAALSARP_TYPES: KaalsarpType[] = [
  {
    id: 'anant',
    name: { en: 'Anant', hi: 'अनंत' },
    rahuHouse: 1,
    ketuHouse: 7,
    effects: {
      en: 'Rahu in the 1st and Ketu in the 7th put the focus on self, health and partnerships. Traditional readings describe a strong personality, carefully chosen partnerships and lessons in patience.',
      hi: 'राहु प्रथम व केतु सप्तम भाव में — ध्यान स्वयं, स्वास्थ्य व साझेदारी पर रहता है। परंपरा में तेज व्यक्तित्व, सोच-समझकर चुनी साझेदारी व धैर्य के पाठ बताए गए हैं।',
    },
    remedy: {
      en: 'Keep promises to your partner, stay humble, respect parents, and follow simple grounding routines such as exercise and morning sunlight.',
      hi: 'जीवनसाथी से वादे निभाएं, विनम्र रहें, माता-पिता का सम्मान करें और नियमित व्यायाम व प्रातःकालीन धूप अपनाएं।',
    },
  },
  {
    id: 'kulik',
    name: { en: 'Kulik', hi: 'कुलिक' },
    rahuHouse: 2,
    ketuHouse: 8,
    effects: {
      en: 'Rahu in the 2nd and Ketu in the 8th highlight family, speech and money. The chart may show fluctuating savings, blunt speech and sudden changes that teach detachment.',
      hi: 'राहु द्वितीय व केतु अष्टम भाव में — परिवार, वाणी व धन पर प्रभाव। बचत में उतार-चढ़ाव, स्पष्ट वाणी व अचानक बदलाव वैराग्य सिखाते हैं।',
    },
    remedy: {
      en: 'Speak truthfully and gently, avoid secret loans, keep family meals regular, and donate food or help a needy family.',
      hi: 'सत्य व मृदु वाणी बोलें, गुप्त कर्ज़ से बचें, परिवार के साथ नियमित भोजन करें और जरूरतमंद परिवार की सहायता करें।',
    },
  },
  {
    id: 'vasuki',
    name: { en: 'Vasuki', hi: 'वासुकि' },
    rahuHouse: 3,
    ketuHouse: 9,
    effects: {
      en: 'Rahu in the 3rd and Ketu in the 9th link courage, siblings and beliefs. Traditional texts mention strong willpower, ups and downs with siblings, and fortune built through self-effort.',
      hi: 'राहु तृतीय व केतु नवम भाव में — साहस, भाई-बहन व आस्था से संबंध। परंपरा में दृढ़ इच्छाशक्ति, भाई-बहनों के साथ उतार-चढ़ाव व पुरुषार्थ से भाग्य निर्माण बताया गया है।',
    },
    remedy: {
      en: 'Stay sincere with siblings, avoid unnecessary risk-taking, respect teachers and elders, and serve society in a small regular way.',
      hi: 'भाई-बहनों के प्रति सच्चे रहें, अनावश्यक जोखिम से बचें, गुरुजनों का सम्मान करें और नियमित रूप से समाज सेवा करें।',
    },
  },
  {
    id: 'shankhpal',
    name: { en: 'Shankhpal', hi: 'शंखपाल' },
    rahuHouse: 4,
    ketuHouse: 10,
    effects: {
      en: 'Rahu in the 4th and Ketu in the 10th connect home, mother and career. The chart may show emotional restlessness at home while career demands steady, patient effort.',
      hi: 'राहु चतुर्थ व केतु दशम भाव में — घर, माता व करियर का संबंध। घर में मानसिक बेचैनी और करियर में धैर्यपूर्ण निरंतर प्रयास की स्थिति बन सकती है।',
    },
    remedy: {
      en: 'Spend quality time with mother and elders, keep the home clean and calm, avoid impulsive job changes, and plant a tree at home.',
      hi: 'माता व बड़ों के साथ समय बिताएं, घर स्वच्छ व शांत रखें, बिना सोचे नौकरी न बदलें और घर पर पौधा लगाएं।',
    },
  },
  {
    id: 'padam',
    name: { en: 'Padam', hi: 'पदम' },
    rahuHouse: 5,
    ketuHouse: 11,
    effects: {
      en: 'Rahu in the 5th and Ketu in the 11th touch education, children and gains. Traditional readings mention creative talent, concern for children’s progress, and gains through friends and networks.',
      hi: 'राहु पंचम व केतु एकादश भाव में — शिक्षा, संतान व लाभ से जुड़ाव। परंपरा में रचनात्मक प्रतिभा, संतान की प्रगति की चिंता व मित्रों-नेटवर्क से लाभ बताया गया है।',
    },
    remedy: {
      en: 'Give time to children or students, support a school or library, keep friendships transparent, and avoid shortcuts in studies or investments.',
      hi: 'बच्चों/विद्यार्थियों को समय दें, किसी विद्यालय या पुस्तकालय की सहायता करें, मित्रता पारदर्शी रखें और पढ़ाई व निवेश में शॉर्टकट से बचें।',
    },
  },
  {
    id: 'mahapadam',
    name: { en: 'Mahapadam', hi: 'महापदम' },
    rahuHouse: 6,
    ketuHouse: 12,
    effects: {
      en: 'Rahu in the 6th and Ketu in the 12th relate to service, debts and expenses. The chart may show success in service or healing work, with lessons in managing expenses and sleep.',
      hi: 'राहु षष्ठ व केतु द्वादश भाव में — सेवा, ऋण व खर्च से संबंध। सेवा या चिकित्सा क्षेत्र में सफलता व खर्च तथा नींद के प्रबंधन के पाठ दिखते हैं।',
    },
    remedy: {
      en: 'Keep accounts clear, avoid unnecessary borrowing, sleep on time, and do small acts of selfless service.',
      hi: 'हिसाब स्पष्ट रखें, अनावश्यक कर्ज़ से बचें, समय पर सोएं और निःस्वार्थ सेवा के छोटे कार्य करें।',
    },
  },
  {
    id: 'takshak',
    name: { en: 'Takshak', hi: 'तक्षक' },
    rahuHouse: 7,
    ketuHouse: 1,
    effects: {
      en: 'Rahu in the 7th and Ketu in the 1st centre on marriage, business and partnership. Traditional readings describe strong focus on relationships, with lessons in trust, patience and give-and-take.',
      hi: 'राहु सप्तम व केतु प्रथम भाव में — विवाह, व्यापार व साझेदारी पर केंद्रित। परंपरा में रिश्तों पर गहरा ध्यान, विश्वास, धैर्य व संतुलन के पाठ बताए गए हैं।',
    },
    remedy: {
      en: 'Listen before reacting, keep business agreements in writing, spend quality time with your partner, and avoid suspicion or secrecy.',
      hi: 'प्रतिक्रिया से पहले सुनें, व्यापारिक समझौते लिखित रखें, जीवनसाथी के साथ समय बिताएं और संदेह या गोपनीयता से बचें।',
    },
  },
  {
    id: 'karkotak',
    name: { en: 'Karkotak', hi: 'कर्कोटक' },
    rahuHouse: 8,
    ketuHouse: 2,
    effects: {
      en: 'Rahu in the 8th and Ketu in the 2nd connect transformation, inheritance and family wealth. The chart may show sudden changes in money matters and a natural pull toward research or deeper subjects.',
      hi: 'राहु अष्टम व केतु द्वितीय भाव में — रूपांतरण, पैतृक संपत्ति व पारिवारिक धन से संबंध। धन के मामलों में अचानक बदलाव और गहन शोध/रहस्य विद्या में रुचि दिख सकती है।',
    },
    remedy: {
      en: 'Avoid risky speculation, keep financial documents organised, respect family traditions, and practise meditation for emotional steadiness.',
      hi: 'जोखिम भरे सट्टे से बचें, वित्तीय दस्तावेज व्यवस्थित रखें, पारिवारिक परंपराओं का सम्मान करें और ध्यान/मेडिटेशन करें।',
    },
  },
  {
    id: 'shankhchood',
    name: { en: 'Shankhchood', hi: 'शंखचूड़' },
    rahuHouse: 9,
    ketuHouse: 3,
    effects: {
      en: 'Rahu in the 9th and Ketu in the 3rd relate to dharma, father, teachers and courage. Traditional texts mention a questioning mind, long-distance or foreign connections, and fortune through ethical effort.',
      hi: 'राहु नवम व केतु तृतीय भाव में — धर्म, पिता, गुरु व साहस से संबंध। परंपरा में प्रश्न करने वाला मन, दूरस्थ/विदेशी संपर्क व नैतिक पुरुषार्थ से भाग्य बताया गया है।',
    },
    remedy: {
      en: 'Respect father and teachers, avoid arguments over beliefs, read a little scripture or philosophy daily, and keep travel plans well organised.',
      hi: 'पिता/गुरुजनों का सम्मान करें, आस्था पर बहस से बचें, रोज़ थोड़ा धार्मिक या दार्शनिक पठन करें और यात्रा की योजना सुव्यवस्थित रखें।',
    },
  },
  {
    id: 'ghatak',
    name: { en: 'Ghatak', hi: 'घातक' },
    rahuHouse: 10,
    ketuHouse: 4,
    effects: {
      en: 'Rahu in the 10th and Ketu in the 4th focus on career, public life and home. The chart may show early career struggles followed by steady rise, with emotional peace depending on a calm home.',
      hi: 'राहु दशम व केतु चतुर्थ भाव में — करियर, सार्वजनिक जीवन व घर पर ध्यान। शुरुआती संघर्ष के बाद धीमी चढ़ाई दिख सकती है और मानसिक शांति शांत घर पर निर्भर रहती है।',
    },
    remedy: {
      en: 'Work with discipline and humility, avoid office politics, keep the workplace and home clutter-free, and honour mother and elder women.',
      hi: 'अनुशासन व विनम्रता से कार्य करें, दफ्तर की राजनीति से बचें, कार्यस्थल व घर अव्यवस्था-मुक्त रखें और माता/वरिष्ठ महिलाओं का सम्मान करें।',
    },
  },
  {
    id: 'vishdhar',
    name: { en: 'Vishdhar', hi: 'विषधर' },
    rahuHouse: 11,
    ketuHouse: 5,
    effects: {
      en: 'Rahu in the 11th and Ketu in the 5th link income, friends, children and creativity. Traditional readings mention gains through large networks, along with lessons in choosing friends wisely.',
      hi: 'राहु एकादश व केतु पंचम भाव में — आय, मित्र, संतान व रचनात्मकता से संबंध। परंपरा में बड़े नेटवर्क से लाभ और मित्रों के सही चयन के पाठ बताए गए हैं।',
    },
    remedy: {
      en: 'Choose friends with care, avoid get-rich-quick schemes, spend time on creative hobbies, and share gains with family and the needy.',
      hi: 'मित्र सोच-समझकर चुनें, जल्दी पैसा बनाने की योजनाओं से बचें, रचनात्मक शौक पर समय दें और लाभ परिवार व जरूरतमंदों में बांटें।',
    },
  },
  {
    id: 'sheshnaag',
    name: { en: 'Sheshnaag', hi: 'शेषनाग' },
    rahuHouse: 12,
    ketuHouse: 6,
    effects: {
      en: 'Rahu in the 12th and Ketu in the 6th relate to expenses, foreign lands, spirituality and service. The chart may show a reflective inner life, distant connections, and growth through service and healing.',
      hi: 'राहु द्वादश व केतु षष्ठ भाव में — खर्च, विदेश, आध्यात्मिकता व सेवा से संबंध। गहन आंतरिक जीवन, दूरस्थ/विदेशी संपर्क और सेवा-चिकित्सा से विकास दिख सकता है।',
    },
    remedy: {
      en: 'Sleep on time, keep expenses tracked, help stray animals or the ill, and spend a few silent minutes in meditation or prayer daily.',
      hi: 'समय पर सोएं, खर्च का हिसाब रखें, बेसहारा पशु या रोगियों की सेवा करें और रोज़ कुछ मिनट ध्यान या प्रार्थना में बिताएं।',
    },
  },
];

export interface KaalsarpResult {
  present: boolean; // full Kaalsarp Yoga: all 7 classical planets on one side
  partial: boolean; // 6 of 7 on one side (Ardha/partial in some traditions)
  type: KaalsarpType | null; // set when the full yoga is present
  rahuHouse: number;
  ketuHouse: number;
  side: 'rahu-to-ketu' | 'ketu-to-rahu' | 'split';
  rahuSideCount: number;
  ketuSideCount: number;
  outside: PlanetKey[]; // planets on the minority side
  note: BiText;
}

const norm360 = (deg: number) => ((deg % 360) + 360) % 360;

export type KaalsarpPlanet = Pick<PlanetPlacement, 'planet' | 'siderealLon' | 'house'>;

export function detectKaalsarp(planets: KaalsarpPlanet[]): KaalsarpResult {
  const rahu = planets.find((p) => p.planet === 'Rahu');
  const ketu = planets.find((p) => p.planet === 'Ketu');
  const classical = planets.filter((p) => p.planet !== 'Rahu' && p.planet !== 'Ketu');

  if (!rahu || !ketu || classical.length === 0) {
    return {
      present: false,
      partial: false,
      type: null,
      rahuHouse: 0,
      ketuHouse: 0,
      side: 'split',
      rahuSideCount: 0,
      ketuSideCount: 0,
      outside: [],
      note: {
        en: 'Rahu/Ketu placement is unavailable, so Kaalsarp Yoga could not be checked.',
        hi: 'राहु/केतु की स्थिति उपलब्ध नहीं है, इसलिए कालसर्प योग की जाँच नहीं हो सकी।',
      },
    };
  }

  const rahuSide = classical.filter((p) => {
    const rel = norm360(p.siderealLon - rahu.siderealLon);
    return rel >= 0 && rel < 180;
  });
  const ketuSide = classical.filter((p) => {
    const rel = norm360(p.siderealLon - rahu.siderealLon);
    return rel >= 180 && rel < 360;
  });

  const total = classical.length;
  const present = total >= 7 && (rahuSide.length === total || ketuSide.length === total);
  const majority = Math.max(rahuSide.length, ketuSide.length);
  const partial = !present && total >= 7 && majority === total - 1;
  const side: KaalsarpResult['side'] = present
    ? rahuSide.length === total
      ? 'rahu-to-ketu'
      : 'ketu-to-rahu'
    : 'split';
  const minority = rahuSide.length >= ketuSide.length ? ketuSide : rahuSide;
  const mappedType = KAALSARP_TYPES.find((t) => t.rahuHouse === rahu.house) ?? null;
  const type = present ? mappedType : null;
  const rahuHouse = rahu.house;
  const ketuHouse = ketu.house;

  const note: BiText = present
    ? {
        en: `All 7 classical planets lie between Rahu (house ${rahuHouse}) and Ketu (house ${ketuHouse}) — the ${mappedType ? mappedType.name.en : 'Kaalsarp'} alignment in tradition. Read it as a pattern of intense focus, not a curse.`,
        hi: `सभी 7 शास्त्रीय ग्रह राहु (भाव ${rahuHouse}) और केतु (भाव ${ketuHouse}) के बीच एक ही ओर हैं — परंपरा में यह ${mappedType ? mappedType.name.hi : 'कालसर्प'} कालसर्प संरेखण कहलाता है। इसे श्राप नहीं, बल्कि गहन एकाग्रता का संकेत मानें।`,
      }
    : partial
    ? {
        en: `${majority} of ${total} planets lie on one side of the Rahu–Ketu axis — some traditions call this Ardha (partial) Kaalsarp, but the full yoga is not formed.`,
        hi: `${total} में से ${majority} ग्रह राहु–केतु अक्ष की एक ही ओर हैं — कुछ परंपराएँ इसे अर्ध (आंशिक) कालसर्प कहती हैं, पर पूर्ण योग नहीं बनता।`,
      }
    : {
        en: `Planets are spread on both sides of the Rahu–Ketu axis, so Kaalsarp Yoga is not formed (${rahuSide.length} on the Rahu side, ${ketuSide.length} on the Ketu side).`,
        hi: `ग्रह राहु–केतु अक्ष के दोनों ओर फैले हैं, इसलिए कालसर्प योग नहीं बनता (राहु ओर ${rahuSide.length}, केतु ओर ${ketuSide.length})।`,
      };

  return {
    present,
    partial,
    type,
    rahuHouse,
    ketuHouse,
    side,
    rahuSideCount: rahuSide.length,
    ketuSideCount: ketuSide.length,
    outside: present ? [] : minority.map((p) => p.planet),
    note,
  };
}

export interface LalKitabAnalysis {
  houseOccupants: Record<number, PlanetKey[]>;
  rows: LalKitabPlanetRow[];
  sleepingPlanets: PlanetKey[];
  debts: LalKitabDebt[];
  varshphal: LalKitabVarshphal;
  varshphalNote: BiText;
  yutis: LalKitabYuti[];
  kaalSarp: KaalsarpResult;
  age: number;
}

const ZERO_COST_REMEDIES: Record<PlanetKey, { remedy: BiText; caution: BiText }> = {
  Sun: {
    remedy: {
      en: 'Offer plain water to the rising Sun in a copper vessel; respect father/mentors and keep east corners bright.',
      hi: 'उगते सूर्य को तांबे के लोटे से जल अर्पित करें; पिता व गुरु का सम्मान करें और पूर्व दिशा स्वच्छ व प्रकाशित रखें।',
    },
    caution: {
      en: 'Avoid accepting free favors unfairly or leaving morning promises broken.',
      hi: 'अनुचित मुफ्त लाभ लेने व सुबह के वादे तोड़ने से बचें।',
    },
  },
  Moon: {
    remedy: {
      en: 'Respect mother & elders, store drinking water in a clean corner, and avoid wasting water.',
      hi: 'माता व बड़ों का सम्मान करें, स्वच्छ स्थान पर पीने का जल रखें और जल की बर्बादी से बचें।',
    },
    caution: {
      en: 'Keep anger/impulsive mood swings calm on Monday evenings; avoid stagnant water inside home.',
      hi: 'सोमवार शाम क्रोध/उत्तेजना से बचें और घर में रुका हुआ पानी न रहने दें।',
    },
  },
  Mars: {
    remedy: {
      en: 'Stay grounded with regular exercise, keep patience with siblings, and donate sweet food occasionally.',
      hi: 'नियमित व्यायाम करें, भाई-बहनों से मधुर व्यवहार रखें और कभी-कभी मीठा भोजन दान करें।',
    },
    caution: {
      en: 'Avoid unnecessary arguments or keeping rusted sharp tools around living areas.',
      hi: 'अनावश्यक बहस से बचें और रहने के कमरे में जंग लगे नुकीले औज़ार न रखें।',
    },
  },
  Mercury: {
    remedy: {
      en: 'Keep speech truthful, organize books/workspace, water green plants, and care for younger siblings.',
      hi: 'सत्य व मधुर बोलें, पुस्तकें/कार्यस्थल व्यवस्थित रखें, हरे पौधों को जल दें।',
    },
    caution: {
      en: 'Avoid broken electronics, dusty corners, or hasty verbal commitments.',
      hi: 'खराब इलेक्ट्रॉनिक्स, धूलभरे कोनों व जल्दबाजी के वादों से बचें।',
    },
  },
  Jupiter: {
    remedy: {
      en: 'Apply a light saffron/turmeric tilak, honor teachers/knowledge, and share wisdom without arrogance.',
      hi: 'केसर/हल्दी का हल्का तिलक लगाएं, शिक्षकों का सम्मान करें और विनम्रता से ज्ञान साझा करें।',
    },
    caution: {
      en: 'Avoid disrespecting elders or cluttering the northeast study/prayer space.',
      hi: 'बड़ों के अनादर और ईशान कोण (उत्तर-पूर्व) में अव्यवस्था से बचें।',
    },
  },
  Venus: {
    remedy: {
      en: 'Maintain clean clothes, neat bedroom hygiene, fresh fragrance, and respectful harmony in relationships.',
      hi: 'स्वच्छ वस्त्र, व्यवस्थित शयनकक्ष, हल्की सुगंध और रिश्तों में सम्मानपूर्ण सामंजस्य रखें।',
    },
    caution: {
      en: 'Avoid torn/dirty clothes or careless spending on impulse status items.',
      hi: 'फटे/मैले कपड़ों और दिखावे के बेवजह खर्च से बचें।',
    },
  },
  Saturn: {
    remedy: {
      en: 'Treat workers and helpers with dignity, keep discipline in routines, and serve simple food to those in need.',
      hi: 'कामगारों व सहायकों से सम्मानपूर्वक व्यवहार करें, दिनचर्या अनुशासित रखें और जरूरतमंद को भोजन कराएं।',
    },
    caution: {
      en: 'Avoid shortcuts, hoarding unused scrap/iron, or harshness toward juniors.',
      hi: 'शॉर्टकट, बेकार कबाड़ जमा करने व कनिष्ठों के प्रति कठोरता से बचें।',
    },
  },
  Rahu: {
    remedy: {
      en: 'Keep bathrooms dry & clean, declutter rooftop/storage spaces, and practice mindful digital detox.',
      hi: 'बाथरूम स्वच्छ व सूखा रखें, छत/स्टोर का कबाड़ हटाएं और डिजिटल स्क्रीन समय संतुलित रखें।',
    },
    caution: {
      en: 'Avoid deceit, electrical clutter, or obsessive speculation.',
      hi: 'छल, उलझे हुए तार/खराब गैजेट और अत्यधिक सट्टेबाजी से बचें।',
    },
  },
  Ketu: {
    remedy: {
      en: 'Practice gratitude, meditation/breathwork, and kindness toward stray animals (dogs/birds).',
      hi: 'कृतज्ञता, ध्यान/प्राणायाम करें और बेसहारा पशु-पक्षियों (कुत्ते/पक्षी) के प्रति दया रखें।',
    },
    caution: {
      en: 'Avoid isolating completely or ignoring practical responsibilities.',
      hi: 'अत्यधिक एकांत या व्यावहारिक जिम्मेदारियों की अनदेखी से बचें।',
    },
  },
};

export function analyzeLalKitab(kundali: KundaliData, birthDateStr: string): LalKitabAnalysis {
  const houseOccupants: Record<number, PlanetKey[]> = {};
  for (let h = 1; h <= 12; h++) houseOccupants[h] = [];

  for (const p of kundali.planets) {
    houseOccupants[p.house].push(p.planet);
  }

  const sleepingPlanets: PlanetKey[] = [];
  const rows: LalKitabPlanetRow[] = kundali.planets.map((p) => {
    const isPakka = PAKKA_GHAR[p.planet].includes(p.house);
    const aspectedByOther = (LK_ASPECTS[p.house] || []).some((srcH) => houseOccupants[srcH].length > 0);
    const coTenant = houseOccupants[p.house].length > 1;
    const isSleeping = !coTenant && !aspectedByOther;
    if (isSleeping) sleepingPlanets.push(p.planet);

    let status: LalKitabPlanetRow['status'] = 'Active';
    if (LK_EXALT_HOUSE[p.planet] === p.house) status = 'Exalted';
    else if (LK_DEBIL_HOUSE[p.planet] === p.house) status = 'Debilitated';
    else if (isPakka) status = 'Pakka Ghar';
    else if (isSleeping) status = 'Sleeping';

    return {
      planet: p.planet,
      house: p.house,
      isPakkaGhar: isPakka,
      status,
      remedy: ZERO_COST_REMEDIES[p.planet].remedy,
      caution: ZERO_COST_REMEDIES[p.planet].caution,
    };
  });

  // Classic Lal Kitab Rin (karmic debt) indicators — traditional checks only.
  // Every suggestion is a free, behavioural or seasonal habit.
  const debts: LalKitabDebt[] = [];
  const houseOf = (pl: PlanetKey): number | undefined => kundali.planets.find((x) => x.planet === pl)?.house;
  const sharesHouse = (a: PlanetKey, b: PlanetKey): boolean => {
    const ha = houseOf(a);
    return ha !== undefined && ha === houseOf(b);
  };
  const sharesHouseWithAny = (a: PlanetKey, partners: PlanetKey[]): boolean =>
    partners.some((b) => sharesHouse(a, b));

  // 1. Pitra Rin — Jupiter in 2/5/9/12 sharing a house with Venus, Mercury, Rahu or Saturn.
  const jupiterHouse = houseOf('Jupiter');
  if (
    jupiterHouse !== undefined &&
    [2, 5, 9, 12].includes(jupiterHouse) &&
    sharesHouseWithAny('Jupiter', ['Venus', 'Mercury', 'Rahu', 'Saturn'])
  ) {
    debts.push({
      name: { en: 'Pitra Rin (Ancestral Indicator)', hi: 'पितृ ऋण (पैतृक संकेत)' },
      trigger: {
        en: 'Jupiter occupies house 2, 5, 9 or 12 together with Venus, Mercury, Rahu or Saturn.',
        hi: 'बृहस्पति भाव 2, 5, 9 या 12 में शुक्र, बुध, राहु या शनि के साथ स्थित हैं।',
      },
      suggestion: {
        en: 'Honour parents, teachers and elders in daily conduct; keep family traditions respectfully; tend a tree or feed birds in memory of ancestors.',
        hi: 'माता-पिता, गुरुजनों व बड़ों का आचरण से सम्मान करें; पारिवारिक परंपराएँ आदर से निभाएं; पूर्वजों की स्मृति में पौधा लगाएं या पक्षियों को दाना डालें।',
      },
    });
  }

  // 2. Matra Rin — Moon and Ketu together in one house.
  if (sharesHouse('Moon', 'Ketu')) {
    debts.push({
      name: { en: 'Matra Rin (Mother-line Indicator)', hi: 'मातृ ऋण संकेत' },
      trigger: {
        en: `Moon and Ketu share house ${houseOf('Moon')} (home, mother and emotional security).`,
        hi: `चंद्र और केतु भाव ${houseOf('Moon')} (घर, माता व भावनात्मक सुरक्षा) में साथ स्थित हैं।`,
      },
      suggestion: {
        en: 'Care for mother and maternal figures with time and patience; keep water clean and stored mindfully; make space for quiet emotional check-ins.',
        hi: 'माता व मातृ-तुल्य जनों को समय व धैर्य दें; जल स्वच्छ रखें व संभालकर रखें; भावनाओं को समझने के लिए शांत समय निकालें।',
      },
    });
  }

  // 3. Stri Rin — Venus with Sun or Rahu in one house.
  if (sharesHouseWithAny('Venus', ['Sun', 'Rahu'])) {
    debts.push({
      name: { en: 'Stri Rin (Relationship Indicator)', hi: 'स्त्री ऋण संकेत' },
      trigger: {
        en: `Venus shares house ${houseOf('Venus')} with ${sharesHouse('Venus', 'Sun') ? 'the Sun' : 'Rahu'}.`,
        hi: `शुक्र भाव ${houseOf('Venus')} में ${sharesHouse('Venus', 'Sun') ? 'सूर्य' : 'राहु'} के साथ स्थित हैं।`,
      },
      suggestion: {
        en: 'Treat partners and women with respect, fairness and transparency; share household work; avoid showy or careless spending.',
        hi: 'जीवनसाथी व महिलाओं के प्रति सम्मान, न्याय व पारदर्शिता रखें; घर का काम बाँटें; दिखावे या बिना सोचे खर्च से बचें।',
      },
    });
  }

  // 4. Zalimana Rin — Saturn with Mars or Sun in one house.
  if (sharesHouseWithAny('Saturn', ['Mars', 'Sun'])) {
    debts.push({
      name: { en: 'Zalimana Rin (Fairness Indicator)', hi: 'ज़ालिमाना ऋण (न्याय संकेत)' },
      trigger: {
        en: `Saturn shares house ${houseOf('Saturn')} with ${sharesHouse('Saturn', 'Mars') ? 'Mars' : 'the Sun'}.`,
        hi: `शनि भाव ${houseOf('Saturn')} में ${sharesHouse('Saturn', 'Mars') ? 'मंगल' : 'सूर्य'} के साथ स्थित हैं।`,
      },
      suggestion: {
        en: 'Be fair to workers, helpers and those who depend on you; avoid shortcuts, harsh speech and angry disputes; keep agreements and papers clear.',
        hi: 'कामगारों, सहायकों व आश्रितों के साथ न्याय करें; शॉर्टकट, कठोर वाणी व क्रोध के विवाद से बचें; समझौते व कागज़ स्पष्ट रखें।',
      },
    });
  }

  // Varshphal quick running age calculation
  const birthYear = Number(birthDateStr.split('-')[0]) || 2000;
  const nowYear = new Date().getFullYear();
  const age = Math.max(1, nowYear - birthYear + 1);
  const yearCycleHouse = ((age - 1) % 12) + 1;
  const rulerOfHouse = kundali.planets.filter((p) => p.house === yearCycleHouse).map((p) => p.planet);

  const varshphalNote: BiText =
    rulerOfHouse.length > 0
      ? {
          en: `Running Year #${age} highlights House ${yearCycleHouse} (planets: ${rulerOfHouse.join(', ')}). Focus on steady discipline and the zero-cost habits for those planets.`,
          hi: `चलता वर्ष #${age} भाव ${yearCycleHouse} को सक्रिय कर रहा है (ग्रह: ${rulerOfHouse.join(', ')})। इन ग्रहों से जुड़े सरल दैनिक नियमों पर ध्यान दें।`,
        }
      : {
          en: `Running Year #${age} highlights House ${yearCycleHouse} (empty in natal placement — judged by its overall theme and house habits).`,
          hi: `चलता वर्ष #${age} भाव ${yearCycleHouse} को सक्रिय कर रहा है (जन्मकुंडली में रिक्त — इसके सामान्य विषय और व्यवहारिक आदतों पर ध्यान दें)।`,
        };

  // Varshphal: running year, year lord, theme, simple guidance and next three years.
  const occupants = [...(houseOccupants[yearCycleHouse] || [])];
  const yearLord: PlanetKey = occupants[0] ?? LK_HOUSE_RULER[yearCycleHouse];
  const yearLordSource: LalKitabVarshphal['yearLordSource'] = occupants.length ? 'occupant' : 'house-ruler';
  const yearLordStatus = rows.find((r) => r.planet === yearLord)?.status ?? null;
  const houseTheme = LK_HOUSE_THEMES[yearCycleHouse];
  const lordHabit = ZERO_COST_REMEDIES[yearLord].remedy;
  const guidance: BiText =
    occupants.length > 0
      ? {
          en: `Year ${age} activates House ${yearCycleHouse} — ${houseTheme.en}. ${occupants.join(', ')} occupy this house, so ${yearLord} (${yearLordStatus ?? 'Active'}) is the year lord. Work with these themes consciously; a simple habit: ${lordHabit.en}`,
          hi: `वर्ष ${age} भाव ${yearCycleHouse} को सक्रिय करता है — ${houseTheme.hi}। इस भाव में ${occupants.join(', ')} हैं, इसलिए ${yearLord} वर्षेश हैं। इन विषयों पर सचेत रहकर काम करें; एक सरल आदत: ${lordHabit.hi}`,
        }
      : {
          en: `Year ${age} activates House ${yearCycleHouse} — ${houseTheme.en}. No natal planet sits here, so the house ruler ${yearLord} guides the year. Keep this area of life steady and practical; a simple habit: ${lordHabit.en}`,
          hi: `वर्ष ${age} भाव ${yearCycleHouse} को सक्रिय करता है — ${houseTheme.hi}। यहाँ जन्म का कोई ग्रह नहीं है, इसलिए भाव-स्वामी ${yearLord} वर्ष का मार्गदर्शन करते हैं। जीवन के इस क्षेत्र को स्थिर व व्यावहारिक रखें; एक सरल आदत: ${lordHabit.hi}`,
        };

  const nextYears = [1, 2, 3].map((offset) => {
    const a = age + offset;
    const h = ((a - 1) % 12) + 1;
    return {
      age: a,
      house: h,
      theme: LK_HOUSE_THEMES[h],
      occupants: [...(houseOccupants[h] || [])],
    };
  });

  const varshphal: LalKitabVarshphal = {
    age,
    yearHouse: yearCycleHouse,
    houseTheme,
    occupants,
    yearLord,
    yearLordSource,
    yearLordStatus,
    guidance,
    nextYears,
  };

  const yutis = detectYutis(kundali.planets);
  const kaalSarp = detectKaalsarp(kundali.planets);

  return { houseOccupants, rows, sleepingPlanets, debts, varshphal, varshphalNote, yutis, kaalSarp, age };
}
