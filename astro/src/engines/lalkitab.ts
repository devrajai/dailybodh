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
  varshphalNote: BiText;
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

  // Classic Lal Kitab Rin (karmic debt) indicators
  const debts: LalKitabDebt[] = [];
  const hasAny = (houses: number[], planets: PlanetKey[]) =>
    planets.some((pl) => {
      const found = kundali.planets.find((x) => x.planet === pl);
      return found && houses.includes(found.house);
    });

  if (hasAny([2, 5, 9, 12], ['Venus', 'Mercury', 'Rahu'])) {
    debts.push({
      name: { en: 'Pitra Rin (Ancestral Indicator)', hi: 'पितृ ऋण (पैतृक संकेत)' },
      trigger: {
        en: 'Venus, Mercury, or Rahu occupies houses 2, 5, 9, or 12.',
        hi: 'शुक्र, बुध या राहु भाव 2, 5, 9 या 12 में स्थित हैं।',
      },
      suggestion: {
        en: 'Honor elders, keep family traditions respectful, and plant/tend a tree in memory of ancestors.',
        hi: 'बड़ों का सम्मान करें, पारिवारिक मर्यादा निभाएं और पूर्वजों की स्मृति में पौधा लगाएं।',
      },
    });
  }
  if (hasAny([4], ['Ketu'])) {
    debts.push({
      name: { en: 'Matri Rin (Mother-line Indicator)', hi: 'मातृ ऋण संकेत' },
      trigger: {
        en: 'Ketu sits in the 4th house (home/mother).',
        hi: 'केतु चतुर्थ भाव (घर/माता) में स्थित हैं।',
      },
      suggestion: {
        en: 'Serve motherly figures kindly and avoid emotional neglect at home.',
        hi: 'माता व मातृ-तुल्य जनों की सेवा करें और घर में भावनात्मक उपेक्षा से बचें।',
      },
    });
  }
  if (hasAny([2, 7], ['Sun', 'Moon', 'Rahu'])) {
    debts.push({
      name: { en: 'Stri Rin (Relationship Indicator)', hi: 'स्त्री ऋण संकेत' },
      trigger: {
        en: 'Sun, Moon, or Rahu occupies house 2 or 7.',
        hi: 'सूर्य, चंद्र या राहु भाव 2 या 7 में स्थित हैं।',
      },
      suggestion: {
        en: 'Prioritize respect, fairness, and transparency in marriage and partnerships.',
        hi: 'दांपत्य व साझेदारी में सम्मान, न्याय और पारदर्शिता को प्राथमिकता दें।',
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

  const kaalSarp = detectKaalsarp(kundali.planets);

  return { houseOccupants, rows, sleepingPlanets, debts, varshphalNote, kaalSarp, age };
}
