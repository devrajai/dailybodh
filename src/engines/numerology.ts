import type { BiText, Gender } from './types';

export type NumSystem = 'chaldean' | 'pythagorean';

const CHALDEAN_MAP: Record<string, number> = {
  A: 1, I: 1, J: 1, Q: 1, Y: 1,
  B: 2, K: 2, R: 2,
  C: 3, G: 3, L: 3, S: 3,
  D: 4, M: 4, T: 4,
  E: 5, H: 5, N: 5, X: 5,
  U: 6, V: 6, W: 6,
  O: 7, Z: 7,
  F: 8, P: 8,
};

const PYTHAGOREAN_MAP: Record<string, number> = {
  A: 1, J: 1, S: 1,
  B: 2, K: 2, T: 2,
  C: 3, L: 3, U: 3,
  D: 4, M: 4, V: 4,
  E: 5, N: 5, W: 5,
  F: 6, O: 6, X: 6,
  G: 7, P: 7, Y: 7,
  H: 8, Q: 8, Z: 8,
  I: 9, R: 9,
};

const VOWELS = new Set(['A', 'E', 'I', 'O', 'U']);

export function reduceToSingle(n: number, keepMaster = false): number {
  let x = Math.abs(Math.floor(n));
  while (x > 9) {
    if (keepMaster && (x === 11 || x === 22 || x === 33)) return x;
    x = String(x)
      .split('')
      .reduce((acc, ch) => acc + Number(ch), 0);
  }
  return x;
}

export function sumName(name: string, system: NumSystem): { compound: number; reduced: number; vowelSum: number; consonantSum: number } {
  const map = system === 'chaldean' ? CHALDEAN_MAP : PYTHAGOREAN_MAP;
  const clean = name.toUpperCase().replace(/[^A-Z]/g, '');
  let total = 0;
  let vowelSum = 0;
  let consonantSum = 0;
  for (const ch of clean) {
    const val = map[ch] || 0;
    total += val;
    if (VOWELS.has(ch)) vowelSum += val;
    else consonantSum += val;
  }
  return {
    compound: total,
    reduced: total === 0 ? 0 : reduceToSingle(total, true),
    vowelSum: vowelSum === 0 ? 0 : reduceToSingle(vowelSum, true),
    consonantSum: consonantSum === 0 ? 0 : reduceToSingle(consonantSum, true),
  };
}

export const NUMBER_MEANINGS: Record<number, { ruler: BiText; keyword: BiText; traits: BiText; luckyColor: BiText; remedy: BiText }> = {
  1: {
    ruler: { en: 'Sun', hi: 'सूर्य' },
    keyword: { en: 'Leadership & Independence', hi: 'नेतृत्व व आत्मनिर्भरता' },
    traits: { en: 'Ambitious, pioneering, decisive, natural initiator.', hi: 'महत्वाकांक्षी, स्वतंत्र, निर्णायक और नेतृत्वकर्ता।' },
    luckyColor: { en: 'Gold, Amber, Orange', hi: 'सुनहरा, केसरिया, नारंगी' },
    remedy: { en: 'Keep a small Sun-facing desk or wear warm cream/amber accents; honor promises.', hi: 'पूर्व दिशा में प्रकाश रखें, क्रीम/सुनहरे रंग अपनाएं और वादे पूरे करें।' },
  },
  2: {
    ruler: { en: 'Moon', hi: 'चंद्र' },
    keyword: { en: 'Intuition & Harmony', hi: 'अंतर्ज्ञान व सामंजस्य' },
    traits: { en: 'Empathetic, cooperative, sensitive, diplomatic peacemaker.', hi: 'संवेदनशील, सहयोगी, कल्पनाशील और मधुर स्वभाव।' },
    luckyColor: { en: 'White, Silver, Pastel Green', hi: 'सफेद, चांदी, हल्का हरा' },
    remedy: { en: 'Use silver/white accessories and stay calm during emotional decisions.', hi: 'सफेद/चांदी के रंग रखें और भावनात्मक निर्णयों में संयम बरतें।' },
  },
  3: {
    ruler: { en: 'Jupiter', hi: 'गुरु' },
    keyword: { en: 'Wisdom & Expression', hi: 'ज्ञान व अभिव्यक्ति' },
    traits: { en: 'Creative, optimistic, articulate, eager to learn and teach.', hi: 'रचनात्मक, आशावादी, वाक्पटु और ज्ञानप्रिय।' },
    luckyColor: { en: 'Yellow, Saffron, Violet', hi: 'पीला, केसरिया, बैंगनी' },
    remedy: { en: 'Keep wooden desk elements/books tidy; mentor or journal weekly.', hi: 'पुस्तकें व्यवस्थित रखें, लकड़ी की वस्तुएं शुभ व सप्ताह में लेखन करें।' },
  },
  4: {
    ruler: { en: 'Rahu (Uranus)', hi: 'राहु' },
    keyword: { en: 'Structure & Persistence', hi: 'अनुशासन व दृढ़ता' },
    traits: { en: 'Practical, hard-working, unconventional thinker, builder.', hi: 'व्यावहारिक, मेहनती, अलग सोच और व्यवस्था-निर्माता।' },
    luckyColor: { en: 'Electric Blue, Grey, Earthy Green', hi: 'नीला, धूसर, हल्का हरा' },
    remedy: { en: 'Follow daily checklists, keep a small indoor plant, and avoid clutter.', hi: 'दैनिक कार्यसूची बनाएं, छोटा हरा पौधा रखें और अव्यवस्था हटाएं।' },
  },
  5: {
    ruler: { en: 'Mercury', hi: 'बुध' },
    keyword: { en: 'Freedom & Balance', hi: 'स्वतंत्रता व संतुलन' },
    traits: { en: 'Adaptable, witty, commercial-minded, loves movement.', hi: 'लचीला, चतुर, व्यापारिक समझ और परिवर्तनशील।' },
    luckyColor: { en: 'Emerald Green, White, Light Grey', hi: 'हरा, सफेद, हल्का धूसर' },
    remedy: { en: 'Add green accents, practice grounding routines, and finish tasks before switching.', hi: 'हरे रंग का उपयोग करें और नया शुरू करने से पहले पुराना कार्य पूरा करें।' },
  },
  6: {
    ruler: { en: 'Venus', hi: 'शुक्र' },
    keyword: { en: 'Care, Beauty & Responsibility', hi: 'स्नेह, सौंदर्य व जिम्मेदारी' },
    traits: { en: 'Nurturing, artistic, family-oriented, loves comfort and fairness.', hi: 'कलाप्रिय, पारिवारिक, सहयोगी और सौंदर्यबोध से युक्त।' },
    luckyColor: { en: 'White, Pink, Sky Blue', hi: 'सफेद, गुलाबी, आसमानी' },
    remedy: { en: 'Keep home aesthetically tidy and spend quality time with loved ones.', hi: 'घर को सुंदर व स्वच्छ रखें और परिवार को नियमित समय दें।' },
  },
  7: {
    ruler: { en: 'Ketu (Neptune)', hi: 'केतु' },
    keyword: { en: 'Research & Spirituality', hi: 'शोध व अध्यात्म' },
    traits: { en: 'Analytical, introspective, truth-seeker, deep intuition.', hi: 'विश्लेषणात्मक, अंतर्मुखी, सत्य-खोजी और गूढ़ चिंतक।' },
    luckyColor: { en: 'Light Blue, Off-White, Silver', hi: 'हल्का नीला, क्रीम, चांदी' },
    remedy: { en: 'Dedicate 10 minutes daily to quiet reflection, journaling, or reading.', hi: 'प्रतिदिन 10 मिनट ध्यान, चिंतन या अध्ययन को दें।' },
  },
  8: {
    ruler: { en: 'Saturn', hi: 'शनि' },
    keyword: { en: 'Karma, Finance & Mastery', hi: 'कर्म, वित्त व स्थिरता' },
    traits: { en: 'Ambitious, resilient, strategic, excels through steady effort.', hi: 'धैर्यवान, रणनीतिक, अनुशासित और निरंतर परिश्रम से सफल।' },
    luckyColor: { en: 'Navy Blue, Charcoal, Deep Teal', hi: 'गहरा नीला, चारकोल, गहरा फिरोजी' },
    remedy: { en: 'Build long-term savings habits, stay punctual, and treat staff kindly.', hi: 'दीर्घकालिक बचत करें, समय के पाबंद रहें और सहयोगियों का सम्मान करें।' },
  },
  9: {
    ruler: { en: 'Mars', hi: 'मंगल' },
    keyword: { en: 'Courage & Humanitarianism', hi: 'साहस व परोपकार' },
    traits: { en: 'Passionate, generous, protective, big-picture vision.', hi: 'ऊर्जावान, उदार, साहसी और बड़े दृष्टिकोण वाला।' },
    luckyColor: { en: 'Crimson, Coral, Saffron', hi: 'लाल, मूंगा, केसरिया' },
    remedy: { en: 'Channel energy into sports or volunteering; avoid rushing into conflicts.', hi: 'ऊर्जा को खेल या सेवा में लगाएं और विवादों में जल्दबाजी से बचें।' },
  },
};

export interface LoShuPlane {
  name: BiText;
  digits: [number, number, number];
  present: boolean;
  note: BiText;
}

export interface NumerologyResult {
  mulank: number; // Driver / Psychic
  bhagyank: number; // Conductor / Life Path
  kua: number;
  personalYear: number;
  personalMonth: number;
  personalDay: number;
  nameChaldean: ReturnType<typeof sumName>;
  namePythagorean: ReturnType<typeof sumName>;
  loShuCounts: Record<number, number>; // 1..9
  missingNumbers: number[];
  repeatedNumbers: Array<{ num: number; count: number }>;
  planes: LoShuPlane[];
  compatibilityNote: BiText;
}

export const LO_SHU_LAYOUT = [
  [4, 9, 2],
  [3, 5, 7],
  [8, 1, 6],
];

const PLANES_DEF: Array<{ name: BiText; digits: [number, number, number]; note: BiText }> = [
  { name: { en: 'Mental Plane (4-9-2)', hi: 'मानसिक योग (4-9-2)' }, digits: [4, 9, 2], note: { en: 'Strong memory, sharp intellect, analytical thinking.', hi: 'तीक्ष्ण बुद्धि, स्मरण शक्ति और विश्लेषणात्मक सोच।' } },
  { name: { en: 'Emotional Plane (3-5-7)', hi: 'भावनात्मक योग (3-5-7)' }, digits: [3, 5, 7], note: { en: 'Deep empathy, intuition, and artistic sensitivity.', hi: 'गहरी संवेदना, अंतर्ज्ञान और कलात्मक भाव।' } },
  { name: { en: 'Practical Plane (8-1-6)', hi: 'व्यावहारिक योग (8-1-6)' }, digits: [8, 1, 6], note: { en: 'Grounded execution, business realism, reliability.', hi: 'व्यावहारिक कार्यक्षमता और ठोस निर्णय।' } },
  { name: { en: 'Thought Plane (4-3-8)', hi: 'विचार योग (4-3-8)' }, digits: [4, 3, 8], note: { en: 'Strategic planner, structured imagination.', hi: 'रणनीतिक योजना और संगठित कल्पना।' } },
  { name: { en: 'Will Plane (9-5-1)', hi: 'इच्छा शक्ति योग (9-5-1)' }, digits: [9, 5, 1], note: { en: 'High determination, resilience, finishes goals.', hi: 'मजबूत इच्छाशक्ति और लक्ष्य तक पहुँचने का संकल्प।' } },
  { name: { en: 'Action Plane (2-7-6)', hi: 'कर्म योग (2-7-6)' }, digits: [2, 7, 6], note: { en: 'Swift action, sports/field adaptability.', hi: 'त्वरित क्रियान्वयन और सक्रियता।' } },
  { name: { en: 'Golden Raj Yog (4-5-6)', hi: 'गोल्डन राज योग (4-5-6)' }, digits: [4, 5, 6], note: { en: 'Classic success, prosperity, and steady growth alignment.', hi: 'सफलता, समृद्धि और निरंतर प्रगति का शुभ संयोग।' } },
  { name: { en: 'Silver Raj Yog (2-5-8)', hi: 'सिल्वर राज योग (2-5-8)' }, digits: [2, 5, 8], note: { en: 'Property, stability, and earth-element balance.', hi: 'संपत्ति, स्थिरता और पृथ्वी तत्व का संतुलन।' } },
];

// Friendly planet groups (Sun/Moon/Mars/Jupiter vs Venus/Mercury/Saturn)
const FRIEND_PAIR: Record<number, number[]> = {
  1: [1, 2, 3, 5, 9],
  2: [1, 2, 3, 5],
  3: [1, 2, 3, 5, 7, 9],
  4: [1, 5, 6, 7],
  5: [1, 2, 3, 5, 6],
  6: [4, 5, 6, 7, 8],
  7: [1, 3, 4, 5, 6],
  8: [3, 5, 6, 8],
  9: [1, 2, 3, 5, 9],
};

export function calculateNumerology(name: string, dateStr: string, gender: Gender): NumerologyResult {
  const [yStr, mStr, dStr] = dateStr.split('-');
  const y = Number(yStr) || 2000;
  const m = Number(mStr) || 1;
  const d = Number(dStr) || 1;

  const mulank = reduceToSingle(d);
  const bhagyank = reduceToSingle(`${d}${m}${y}`.split('').reduce((a, c) => a + Number(c), 0));

  // Kua number formula
  const yearSum = reduceToSingle(y);
  let kua = gender === 'female' ? reduceToSingle(yearSum + 4) : reduceToSingle(11 - yearSum);
  if (kua === 5) kua = gender === 'female' ? 8 : 2;

  // Lo Shu counts from DOB digits + Mulank (if two-digit day) + Bhagyank + Kua
  const counts: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0, 9: 0 };
  const dobDigits = `${String(d).padStart(2, '0')}${String(m).padStart(2, '0')}${y}`;
  for (const ch of dobDigits) {
    const n = Number(ch);
    if (n >= 1 && n <= 9) counts[n] += 1;
  }
  if (d > 9) counts[mulank] += 1;
  counts[bhagyank] += 1;

  const missingNumbers = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((n) => counts[n] === 0);
  const repeatedNumbers = [1, 2, 3, 4, 5, 6, 7, 8, 9]
    .filter((n) => counts[n] >= 2)
    .map((n) => ({ num: n, count: counts[n] }));

  const planes: LoShuPlane[] = PLANES_DEF.map((p) => ({
    ...p,
    present: p.digits.every((digit) => counts[digit] > 0),
  }));

  // Personal Year / Month / Day
  const now = new Date();
  const personalYear = reduceToSingle(d + m + reduceToSingle(now.getFullYear()));
  const personalMonth = reduceToSingle(personalYear + (now.getMonth() + 1));
  const personalDay = reduceToSingle(personalMonth + now.getDate());

  const nameChaldean = sumName(name, 'chaldean');
  const namePythagorean = sumName(name, 'pythagorean');

  const isFriendly = FRIEND_PAIR[mulank]?.includes(bhagyank);
  const compatibilityNote: BiText = isFriendly
    ? {
        en: `Driver (${mulank}) and Conductor (${bhagyank}) work harmoniously — natural alignment between inner nature and life direction.`,
        hi: `मूलांक (${mulank}) और भाग्यांक (${bhagyank}) में उत्तम सामंजस्य है — स्वभाव और जीवन दिशा एक-दूसरे के सहायक हैं।`,
      }
    : {
        en: `Driver (${mulank}) and Conductor (${bhagyank}) bring contrasting lessons — balancing patience with flexibility unlocks steady progress.`,
        hi: `मूलांक (${mulank}) और भाग्यांक (${bhagyank}) भिन्न ऊर्जा देते हैं — धैर्य और लचीलेपन के संतुलन से निरंतर प्रगति मिलेगी।`,
      };

  return {
    mulank,
    bhagyank,
    kua,
    personalYear,
    personalMonth,
    personalDay,
    nameChaldean,
    namePythagorean,
    loShuCounts: counts,
    missingNumbers,
    repeatedNumbers,
    planes,
    compatibilityNote,
  };
}

export function checkNumberCompatibility(input: string, driver: number, conductor: number): {
  compound: number;
  reduced: number;
  status: 'lucky' | 'neutral' | 'challenging';
  note: BiText;
} {
  const digits = input.replace(/\D/g, '');
  const compound = digits.split('').reduce((a, c) => a + Number(c), 0);
  const reduced = compound === 0 ? 0 : reduceToSingle(compound);
  if (reduced === 0) {
    return { compound: 0, reduced: 0, status: 'neutral', note: { en: 'Enter digits to check.', hi: 'जाँच के लिए अंक लिखें।' } };
  }
  const f1 = FRIEND_PAIR[driver]?.includes(reduced);
  const f2 = FRIEND_PAIR[conductor]?.includes(reduced);
  if (f1 && f2) {
    return {
      compound,
      reduced,
      status: 'lucky',
      note: {
        en: `Harmonious with both Mulank ${driver} and Bhagyank ${conductor}.`,
        hi: `मूलांक ${driver} और भाग्यांक ${conductor} दोनों के साथ अत्यंत शुभ।`,
      },
    };
  }
  if (f1 || f2) {
    return {
      compound,
      reduced,
      status: 'neutral',
      note: {
        en: `Moderately supportive (aligns with ${f1 ? `Mulank ${driver}` : `Bhagyank ${conductor}`}).`,
        hi: `मध्यम व सामान्य रूप से अनुकूल (${f1 ? `मूलांक ${driver}` : `भाग्यांक ${conductor}`} से मित्रता)।`,
      },
    };
  }
  return {
    compound,
    reduced,
    status: 'challenging',
    note: {
      en: `Contrasting vibration against Mulank ${driver} & Bhagyank ${conductor} — consider balanced alternatives if choosing anew.`,
      hi: `मूलांक ${driver} व भाग्यांक ${conductor} से भिन्न ऊर्जा — नया चयन करते समय वैकल्पिक अंक देखें।`,
    },
  };
}
