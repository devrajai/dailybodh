import type { BiText } from './types';

export interface PalmSelection {
  handShape: 'earth' | 'air' | 'fire' | 'water';
  dominantHand: 'right' | 'left';
  lifeLine: 'long_deep' | 'short_faint' | 'wide_curve' | 'chained';
  headLine: 'straight_long' | 'curved_sloping' | 'short_clear' | 'forked';
  heartLine: 'jupiter_end' | 'saturn_end' | 'straight_deep' | 'curved_branch';
  fateLine: 'strong_full' | 'starts_middle' | 'faint_broken' | 'absent';
  mountHighlight: 'jupiter' | 'saturn' | 'apollo' | 'mercury' | 'venus' | 'moon';
}

export const DEFAULT_PALM_SELECTION: PalmSelection = {
  handShape: 'earth',
  dominantHand: 'right',
  lifeLine: 'long_deep',
  headLine: 'straight_long',
  heartLine: 'jupiter_end',
  fateLine: 'strong_full',
  mountHighlight: 'jupiter',
};

export interface PalmTraitOption {
  value: string;
  label: BiText;
  hint: BiText;
}

export const PALM_OPTIONS: Record<keyof Omit<PalmSelection, 'dominantHand'>, PalmTraitOption[]> = {
  handShape: [
    { value: 'earth', label: { en: 'Earth Hand', hi: 'पृथ्वी हथेली' }, hint: { en: 'Square palm, shorter fingers', hi: 'चौकोर हथेली, छोटी उंगलियाँ' } },
    { value: 'air', label: { en: 'Air Hand', hi: 'वायु हथेली' }, hint: { en: 'Square palm, longer fingers', hi: 'चौकोर हथेली, लंबी उंगलियाँ' } },
    { value: 'fire', label: { en: 'Fire Hand', hi: 'अग्नि हथेली' }, hint: { en: 'Long palm, shorter fingers', hi: 'लंबी हथेली, छोटी उंगलियाँ' } },
    { value: 'water', label: { en: 'Water Hand', hi: 'जल हथेली' }, hint: { en: 'Long palm, longer fingers', hi: 'लंबी हथेली, लंबी उंगलियाँ' } },
  ],
  lifeLine: [
    { value: 'long_deep', label: { en: 'Long & Deep', hi: 'लंबी व गहरी' }, hint: { en: 'Clear unbroken arc around thumb', hi: 'अंगूठे के चारों ओर स्पष्ट रेखा' } },
    { value: 'wide_curve', label: { en: 'Wide Sweeping Curve', hi: 'चौड़ा घुमाव' }, hint: { en: 'Curves far outward into palm', hi: 'हथेली के मध्य तक फैली हुई' } },
    { value: 'short_faint', label: { en: 'Shorter / Light', hi: 'छोटी / हल्की' }, hint: { en: 'Subtle or ends mid-way', hi: 'हल्की या मध्य में समाप्त' } },
    { value: 'chained', label: { en: 'Chained / Wavy', hi: 'जंजीरनुमा / लहरदार' }, hint: { en: 'Small overlaps or fluctuations', hi: 'छोटे जोड़ या उतार-चढ़ाव' } },
  ],
  headLine: [
    { value: 'straight_long', label: { en: 'Straight & Long', hi: 'सीधी व लंबी' }, hint: { en: 'Runs fairly flat across palm', hi: 'हथेली में सीधी फैली हुई' } },
    { value: 'curved_sloping', label: { en: 'Curved / Sloping Down', hi: 'झुकी हुई / घुमावदार' }, hint: { en: 'Slopes toward Moon mount', hi: 'चंद्र पर्वत की ओर झुकी हुई' } },
    { value: 'short_clear', label: { en: 'Short & Clear', hi: 'छोटी व स्पष्ट' }, hint: { en: 'Crisp line stopping mid-palm', hi: 'हथेली के मध्य तक स्पष्ट' } },
    { value: 'forked', label: { en: 'Forked End (Writer Fork)', hi: 'द्विशाखित अंत' }, hint: { en: 'Splits into two branches at end', hi: 'अंत में दो शाखाओं में बंटी' } },
  ],
  heartLine: [
    { value: 'jupiter_end', label: { en: 'Ends under Index (Jupiter)', hi: 'तर्जनी (गुरु) के नीचे समाप्त' }, hint: { en: 'High sweeping curve', hi: 'ऊँचा व घुमावदार अंत' } },
    { value: 'saturn_end', label: { en: 'Ends under Middle (Saturn)', hi: 'मध्यमा (शनि) के नीचे समाप्त' }, hint: { en: 'Stops near center fingers', hi: 'मध्य उंगली के पास समाप्त' } },
    { value: 'straight_deep', label: { en: 'Straight & Deep', hi: 'सीधी व गहरी' }, hint: { en: 'Steady flat emotional line', hi: 'स्थिर और गहरी हृदय रेखा' } },
    { value: 'curved_branch', label: { en: 'Feathered / Branched', hi: 'शाखायुक्त / कोमल' }, hint: { en: 'Small upward or downward branches', hi: 'ऊपर-नीचे छोटी शाखाएँ' } },
  ],
  fateLine: [
    { value: 'strong_full', label: { en: 'Strong & Continuous', hi: 'स्पष्ट व अखंड' }, hint: { en: 'Clear vertical line from base', hi: 'मणिबंध से शनि पर्वत तक' } },
    { value: 'starts_middle', label: { en: 'Starts Mid-Palm', hi: 'मध्य से प्रारंभ' }, hint: { en: 'Rises after Head/Life zone', hi: 'मस्तिष्क या आयु क्षेत्र से उदित' } },
    { value: 'faint_broken', label: { en: 'Faint or Shifted', hi: 'हल्की या टूटी हुई' }, hint: { en: 'Breaks indicating career pivots', hi: 'करियर बदलाव दर्शाने वाले अंतराल' } },
    { value: 'absent', label: { en: 'Minimal / Absent', hi: 'अत्यंत हल्की / अनुपस्थित' }, hint: { en: 'Very light or hard to spot', hi: 'मुश्किल से दिखने वाली' } },
  ],
  mountHighlight: [
    { value: 'jupiter', label: { en: 'Jupiter (Below Index)', hi: 'गुरु पर्वत (तर्जनी के नीचे)' }, hint: { en: 'Ambition, wisdom, leadership', hi: 'महत्वाकांक्षा, ज्ञान, नेतृत्व' } },
    { value: 'saturn', label: { en: 'Saturn (Below Middle)', hi: 'शनि पर्वत (मध्यमा के नीचे)' }, hint: { en: 'Discipline, patience, depth', hi: 'अनुशासन, धैर्य, गंभीरता' } },
    { value: 'apollo', label: { en: 'Sun/Apollo (Below Ring)', hi: 'सूर्य पर्वत (अनामिका के नीचे)' }, hint: { en: 'Creativity, fame, warmth', hi: 'रचनात्मकता, यश, तेज' } },
    { value: 'mercury', label: { en: 'Mercury (Below Pinky)', hi: 'बुध पर्वत (कनिष्ठा के नीचे)' }, hint: { en: 'Business, speech, agility', hi: 'व्यापार, वाणी, चतुरता' } },
    { value: 'venus', label: { en: 'Venus (Thumb Base)', hi: 'शुक्र पर्वत (अंगूठे के नीचे)' }, hint: { en: 'Love, energy, artistry', hi: 'प्रेम, ऊर्जा, सौंदर्य' } },
    { value: 'moon', label: { en: 'Moon (Outer Lower Palm)', hi: 'चंद्र पर्वत (बाहरी निचला भाग)' }, hint: { en: 'Imagination, travel, intuition', hi: 'कल्पना, यात्रा, अंतर्ज्ञान' } },
  ],
};

export interface PalmReadingSection {
  title: BiText;
  summary: BiText;
}

export function generatePalmReading(sel: PalmSelection): {
  archetype: BiText;
  sections: PalmReadingSection[];
  guidance: BiText;
} {
  const shapeMap: Record<PalmSelection['handShape'], { arch: BiText; text: BiText }> = {
    earth: {
      arch: { en: 'Grounded Builder', hi: 'व्यावहारिक निर्माता' },
      text: {
        en: 'Earth hands reflect steady hands-on problem solvers who value honesty, reliability, and tangible results.',
        hi: 'पृथ्वी हथेली स्थिर, विश्वसनीय और व्यावहारिक सोच का प्रतीक है जो ठोस परिणाम पसंद करती है।',
      },
    },
    air: {
      arch: { en: 'Analytical Communicator', hi: 'विश्लेषणात्मक विचारक' },
      text: {
        en: 'Air hands indicate curious minds that thrive on ideas, communication, technology, and structured learning.',
        hi: 'वायु हथेली जिज्ञासु मस्तिष्क, संवाद कौशल और तार्किक सीखने की प्रवृत्ति दर्शाती है।',
      },
    },
    fire: {
      arch: { en: 'Dynamic Initiator', hi: 'ऊर्जावान नेतृत्वकर्ता' },
      text: {
        en: 'Fire hands represent passion, spontaneity, courage, and an instinct to take bold action.',
        hi: 'अग्नि हथेली उत्साह, साहस और तेजी से पहल करने के स्वभाव का संकेत है।',
      },
    },
    water: {
      arch: { en: 'Intuitive Creative', hi: 'संवेदनशील रचनाकार' },
      text: {
        en: 'Water hands denote deep emotional intelligence, artistic sensibility, empathy, and vivid imagination.',
        hi: 'जल हथेली गहरी संवेदनशीलता, कलात्मक रुचि और तीव्र अंतर्ज्ञान का प्रतीक है।',
      },
    },
  };

  const lifeMap: Record<PalmSelection['lifeLine'], BiText> = {
    long_deep: {
      en: 'Steady vitality, strong bounce-back capacity, and consistent grounding habits.',
      hi: 'स्थिर जीवन-ऊर्जा, अच्छी पुनरुत्थान क्षमता और संतुलित दिनचर्या।',
    },
    wide_curve: {
      en: 'Expansive energy, enthusiasm for travel, people, and active physical engagement.',
      hi: 'विस्तृत ऊर्जा, यात्रा व नए अनुभवों के प्रति उत्साह।',
    },
    short_faint: {
      en: 'Note: In modern palmistry, a short life line does NOT mean short life — it signals periodic pacing and need for mindful rest.',
      hi: 'नोट: छोटी जीवन रेखा का अर्थ कम आयु नहीं होता — यह आराम और ऊर्जा-संतुलन की आवश्यकता दर्शाती है।',
    },
    chained: {
      en: 'Sensitive nervous energy and periods of shifting routines — sleep, hydration, and breathwork help enormously.',
      hi: 'संवेदनशील ऊर्जा व बदलती दिनचर्या — नियमित नींद, जल और प्राणायाम से विशेष लाभ मिलता है।',
    },
  };

  const headMap: Record<PalmSelection['headLine'], BiText> = {
    straight_long: {
      en: 'Logical, structured thinker suited to planning, finance, engineering, or methodical leadership.',
      hi: 'तार्किक व सुव्यवस्थित सोच — योजना, वित्त, तकनीक या प्रबंधन में सहायक।',
    },
    curved_sloping: {
      en: 'Rich imagination and creative vision; thrives in storytelling, design, media, or counseling.',
      hi: 'गहरी कल्पनाशीलता व सृजनशीलता — कला, डिजाइन, लेखन व परामर्श में उत्कृष्ट।',
    },
    short_clear: {
      en: 'Fast, instinctive decision-maker who prefers crisp action over endless overthinking.',
      hi: 'तेज व स्पष्ट निर्णय क्षमता — अधिक सोचने की बजाय तुरंत कार्य करना पसंद करते हैं।',
    },
    forked: {
      en: 'Balanced dual gift: can combine analytical realism with creative communication (often called the "writer\'s fork").',
      hi: 'तर्क और कल्पना का दुर्लभ संगम — विश्लेषण और अभिव्यक्ति दोनों में दक्ष।',
    },
  };

  const heartMap: Record<PalmSelection['heartLine'], BiText> = {
    jupiter_end: {
      en: 'Idealistic and loyal in relationships — seeks deep mutual respect and shared values.',
      hi: 'संबंधों में आदर्शवादी व निष्ठावान — आपसी सम्मान व मूल्यों को प्राथमिकता देते हैं।',
    },
    saturn_end: {
      en: 'Independent and selective emotionally — takes time to trust, then stays remarkably steady.',
      hi: 'भावनाओं में संतुलित व स्वतंत्र — धीरे-धीरे विश्वास करते हैं और फिर दृढ़ रहते हैं।',
    },
    straight_deep: {
      en: 'Practical, direct communicator who values consistency and actions over dramatic words.',
      hi: 'सीधा व व्यावहारिक भावनात्मक स्वभाव — शब्दों से अधिक कर्म को महत्व देते हैं।',
    },
    curved_branch: {
      en: 'Warm, expressive, and socially adaptable — connects easily with diverse personalities.',
      hi: 'मिलनसार व स्नेही स्वभाव — विभिन्न प्रकार के लोगों से सहज जुड़ाव बनाते हैं।',
    },
  };

  const fateMap: Record<PalmSelection['fateLine'], BiText> = {
    strong_full: {
      en: 'Clear sense of long-term direction and strong work ethic from early adulthood.',
      hi: 'स्पष्ट दीर्घकालिक लक्ष्य और प्रारंभ से ही मजबूत कार्यनिष्ठा।',
    },
    starts_middle: {
      en: 'Self-made trajectory — major career momentum builds strongly through personal choices after age 25–30.',
      hi: 'स्व-निर्मित प्रगति — 25–30 वर्ष के बाद स्वयं के निर्णयों से विशेष गति।',
    },
    faint_broken: {
      en: 'Multi-phase career path featuring meaningful pivots, reinvention, and adaptability.',
      hi: 'बहु-आयामी करियर मार्ग — महत्वपूर्ण बदलावों और नई सीख के साथ विकास।',
    },
    absent: {
      en: 'Highly flexible, free-spirited path — you define success on your own terms rather than rigid scripts.',
      hi: 'स्वतंत्र व लचीला जीवन-मार्ग — आप अपनी शर्तों पर सफलता की परिभाषा गढ़ते हैं।',
    },
  };

  const mountMap: Record<PalmSelection['mountHighlight'], BiText> = {
    jupiter: { en: 'Prominent Jupiter mount boosts confidence, mentoring, teaching, and leadership drive.', hi: 'उन्नत गुरु पर्वत आत्मविश्वास, मार्गदर्शन व नेतृत्व क्षमता बढ़ाता है।' },
    saturn: { en: 'Strong Saturn mount gives seriousness, patience, research depth, and long-term mastery.', hi: 'प्रबल शनि पर्वत धैर्य, गंभीरता, शोध और स्थिरता देता है।' },
    apollo: { en: 'Strong Sun mount reflects charisma, creative recognition, and joyful self-expression.', hi: 'उन्नत सूर्य पर्वत आकर्षण, रचनात्मक सम्मान और आत्म-अभिव्यक्ति दर्शाता है।' },
    mercury: { en: 'Strong Mercury mount favors business acumen, persuasion, languages, and sharp wit.', hi: 'प्रबल बुध पर्वत व्यापारिक समझ, वाक्पटुता और भाषा कौशल बढ़ाता है।' },
    venus: { en: 'Full Venus mount brings warmth, vitality, appreciation for beauty, and strong social magnetism.', hi: 'उन्नत शुक्र पर्वत प्रेम, जीवंतता, कला-प्रेम व सामाजिक आकर्षण देता है।' },
    moon: { en: 'Developed Moon mount enhances intuition, travel interest, imagination, and emotional depth.', hi: 'विकसित चंद्र पर्वत अंतर्ज्ञान, कल्पनाशीलता व यात्रा रुचि को बढ़ाता है।' },
  };

  return {
    archetype: shapeMap[sel.handShape].arch,
    sections: [
      { title: { en: 'Hand Element & Core Nature', hi: 'हथेली तत्व व मूल स्वभाव' }, summary: shapeMap[sel.handShape].text },
      { title: { en: 'Life Line (Vitality & Energy)', hi: 'जीवन रेखा (ऊर्जा व संतुलन)' }, summary: lifeMap[sel.lifeLine] },
      { title: { en: 'Head Line (Mindset & Decisions)', hi: 'मस्तिष्क रेखा (सोच व निर्णय)' }, summary: headMap[sel.headLine] },
      { title: { en: 'Heart Line (Emotions & Bonds)', hi: 'हृदय रेखा (भावनाएँ व संबंध)' }, summary: heartMap[sel.heartLine] },
      { title: { en: 'Fate Line (Career Trajectory)', hi: 'भाग्य रेखा (करियर व दिशा)' }, summary: fateMap[sel.fateLine] },
      { title: { en: 'Highlighted Mount', hi: 'प्रमुख पर्वत' }, summary: mountMap[sel.mountHighlight] },
    ],
    guidance:
      sel.dominantHand === 'right'
        ? {
            en: 'Reading based on your active/dominant right hand (reflects conscious choices and evolving path). Compare with your non-dominant hand to see innate tendencies.',
            hi: 'यह विश्लेषण आपके प्रमुख दाहिने हाथ पर आधारित है (वर्तमान कर्म व विकासशील दिशा)। जन्मजात प्रवृत्तियों के लिए बाएँ हाथ से तुलना करें।',
          }
        : {
            en: 'Reading based on your dominant left hand (active path). Remember: palm lines evolve subtly with habits, mindset, and daily choices.',
            hi: 'यह विश्लेषण आपके प्रमुख बाएँ हाथ पर आधारित है। याद रखें: आदतों, सोच और कर्मों के साथ रेखाओं में सूक्ष्म परिवर्तन होते हैं।',
          },
  };
}
