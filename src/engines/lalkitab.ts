import type { BiText, PlanetKey } from './types';
import type { KundaliData } from './vedic';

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

export interface LalKitabAnalysis {
  houseOccupants: Record<number, PlanetKey[]>;
  rows: LalKitabPlanetRow[];
  sleepingPlanets: PlanetKey[];
  debts: LalKitabDebt[];
  varshphalNote: BiText;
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

  return { houseOccupants, rows, sleepingPlanets, debts, varshphalNote, age };
}
