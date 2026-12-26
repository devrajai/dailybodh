import type { BiText, PlanetKey } from './types';

// =====================================================================
// SUKHI AI — Knowledge base (bilingual, original content, 100% offline)
// =====================================================================

export const B = (en: string, hi: string): BiText => ({ en, hi });
export const tx = (t: BiText, lang: 'en' | 'hi'): string => (lang === 'hi' ? t.hi : t.en);

export type ElementKey = 'fire' | 'earth' | 'air' | 'water';

export function rashiElement(rashiIdx: number): ElementKey {
  return (['fire', 'earth', 'air', 'water'] as ElementKey[])[rashiIdx % 4];
}

export interface PlanetGuide {
  key: BiText;
  life: BiText;
  love: BiText;
  career: BiText;
  health: BiText;
  gift: BiText;
  shadow: BiText;
  day: BiText;
  deity: BiText;
  mantra: string;
  remedy: BiText;
}

export const PLANET_GUIDE: Record<PlanetKey, PlanetGuide> = {
  Sun: {
    key: B('Identity & Soul-Purpose', 'पहचान व आत्म-उद्देश्य'),
    life: B(
      'Sun periods bring your sense of self, father/authority themes, recognition and leadership into focus. You are asked to stand in your own light without waiting for approval.',
      'सूर्य काल आपकी पहचान, पिता/अधिकार से जुड़े विषय, सम्मान और नेतृत्व को केंद्र में लाता है। आपको दूसरों की स्वीकृति की प्रतीक्षा किए बिना अपने प्रकाश में खड़े होना सिखाया जाता है।'
    ),
    love: B(
      'In love you show up protectively and loyally, and you need respect and appreciation. The lesson is to balance pride with warmth and let yourself be seen without armour.',
      'प्रेम में आप रक्षात्मक और निष्ठावान तरीके से साथ खड़े होते हैं, और आपको सम्मान व सराहना चाहिए। सीख यह है कि गर्व और गर्मजोशी में संतुलन बनाएँ तथा बिना कवच के स्वयं को देखने दें।'
    ),
    career: B(
      'Visibility, authority, government/leadership and taking ownership of your work grow. You shine when your role has meaning and a clear signature.',
      'दृश्यता, अधिकार, सरकारी/नेतृत्व भूमिकाएँ और कार्य की जिम्मेदारी लेना बढ़ता है। जब आपकी भूमिका में अर्थ और स्पष्ट पहचान होती है, तब आप चमकते हैं।'
    ),
    health: B(
      'Energy dips when you over-give or chase validation. Morning sunlight, regular routine and healthy boundaries with ego-battles restore vitality.',
      'अत्यधिक देने या स्वीकृति के पीछे भागने से ऊर्जा गिरती है। सुबह की धूप, नियमित दिनचर्या और अहं की लड़ाइयों से स्वस्थ सीमाएँ ऊर्जा लौटाती हैं।'
    ),
    gift: B('natural dignity, courage, generosity', 'स्वाभाविक गरिमा, साहस, उदारता'),
    shadow: B('sensitivity to criticism, need for validation', 'आलोचना के प्रति संवेदनशीलता, स्वीकृति की आवश्यकता'),
    day: B('Sunday', 'रविवार'),
    deity: B('Surya Dev', 'सूर्य देव'),
    mantra: 'Om Suryaya Namah',
    remedy: B(
      'Offer water to the rising sun in a copper vessel and speak one clear affirmation of self-worth before starting your day.',
      'उगते सूर्य को तांबे के पात्र से जल अर्पित करें और दिन शुरू करने से पहले आत्म-मूल्य का एक स्पष्ट संकल्प दोहराएँ।'
    ),
  },
  Moon: {
    key: B('Emotions & Inner Peace', 'भावनाएँ व आंतरिक शांति'),
    life: B(
      'Moon periods heighten feelings, memories, home, mother and intuition. Emotional healing and building inner safety become the main assignment.',
      'चंद्र काल भावनाओं, स्मृतियों, घर, माता और अंतर्ज्ञान को प्रबल करता है। भावनात्मक उपचार और आंतरिक सुरक्षा का निर्माण मुख्य कार्य बनता है।'
    ),
    love: B(
      'You love through care and presence, and emotional safety is non-negotiable. You sense a partner\'s mood quickly, so naming your own feelings keeps love balanced.',
      'आप देखभाल और उपस्थिति से प्रेम करते हैं, और भावनात्मक सुरक्षा आपके लिए अनिवार्य है। आप साथी का मन तुरंत भाँप लेते हैं, इसलिए अपनी भावनाएँ स्पष्ट कहना प्रेम को संतुलित रखता है।'
    ),
    career: B(
      'Care, healing, public-facing work, creativity, food/hospitality and anything that nurtures people flourish.',
      'देखभाल, उपचार, जनसंपर्क वाला कार्य, रचनात्मकता, भोजन/आतिथ्य और लोगों को संवारने वाला हर कार्य फलता-फूलता है।'
    ),
    health: B(
      'Sleep, hydration and emotional expression directly affect your body. Water, moonlight walks and journaling are natural medicines.',
      'नींद, जल और भावनाओं की अभिव्यक्ति आपके शरीर को सीधे प्रभावित करते हैं। जल, चाँदनी में टहलना और डायरी लिखना स्वाभाविक औषधि हैं।'
    ),
    gift: B('empathy, imagination, nurturing', 'सहानुभूति, कल्पना, पालन-पोषण'),
    shadow: B('mood swings, over-attachment, absorbing others\' feelings', 'मन का उतार-चढ़ाव, अति-लगाव, दूसरों की भावनाएँ सोख लेना'),
    day: B('Monday', 'सोमवार'),
    deity: B('Chandra Dev / Shiva', 'चंद्र देव / शिव'),
    mantra: 'Om Somaya Namah',
    remedy: B(
      'At night, write three unfelt feelings on a slip, offer them to water or the moon, and keep a calming bedtime ritual without screens.',
      'रात को तीन अनकही भावनाएँ कागज़ पर लिखें, उन्हें जल या चंद्रमा को अर्पित करें, और बिना स्क्रीन के शांत सोने की दिनचर्या अपनाएँ।'
    ),
  },
  Mars: {
    key: B('Courage & Right Action', 'साहस व सही कर्म'),
    life: B(
      'Mars periods ignite energy, ambition, conflict resolution and physical vitality. You learn to turn anger and restlessness into focused, right action.',
      'मंगल काल ऊर्जा, महत्वाकांक्षा, संघर्ष-समाधान और शारीरिक ओज जगाता है। आप क्रोध और बेचैनी को केंद्रित, सही कर्म में बदलना सीखते हैं।'
    ),
    love: B(
      'You love passionately and protectively. Pace, patience and soft words keep the fire warm instead of burning the bond.',
      'आप जुनून और रक्षा भाव से प्रेम करते हैं। गति, धैर्य और कोमल शब्द आग को जलाए रखते हैं, रिश्ते को जलाने के बजाय।'
    ),
    career: B(
      'Engineering, sports, defence, surgery, entrepreneurship and competitive fields get a boost. Initiative pays more than waiting.',
      'इंजीनियरिंग, खेल, रक्षा, सर्जरी, उद्यमिता और प्रतिस्पर्धी क्षेत्रों को बल मिलता है। प्रतीक्षा से अधिक पहल फल देती है।'
    ),
    health: B(
      'Heat, inflammation, injuries and burnout appear when you push too hard. Sweat, cooling foods and rest are preventive.',
      'अत्यधिक दबाव देने पर गर्मी, सूजन, चोट और थकान दिखती है। पसीना बहाना, शीतल भोजन और विश्राम बचाव हैं।'
    ),
    gift: B('courage, decisiveness, stamina', 'साहस, निर्णय क्षमता, सहनशक्ति'),
    shadow: B('impatience, sharp tongue, aggression', 'अधीरता, कटु वाणी, आक्रामकता'),
    day: B('Tuesday', 'मंगलवार'),
    deity: B('Hanuman / Kartikeya', 'हनुमान / कार्तिकेय'),
    mantra: 'Om Mangalaya Namah',
    remedy: B(
      'Channel energy into 20 minutes of exercise or Hanuman Chalisa, and take three slow breaths before replying when anger rises.',
      'ऊर्जा को 20 मिनट के व्यायाम या हनुमान चालीसा में लगाएँ, और क्रोध उठने पर उत्तर देने से पहले तीन धीमी साँसें लें।'
    ),
  },
  Mercury: {
    key: B('Intellect & Communication', 'बुद्धि व संवाद'),
    life: B(
      'Mercury periods sharpen learning, speaking, writing, trade and negotiation. Your voice matters — what you say and how you say it shapes your next chapter.',
      'बुध काल सीखने, बोलने, लिखने, व्यापार और वार्ता को तेज़ करता है। आपकी आवाज़ महत्वपूर्ण है — आप क्या और कैसे कहते हैं, वही अगला अध्याय तय करता है।'
    ),
    love: B(
      'You love through conversation, humour and understanding. Clarity and curiosity keep romance fresh; silence and assumptions create distance.',
      'आप बातचीत, हास्य और समझ से प्रेम करते हैं। स्पष्टता और जिज्ञासा प्रेम को ताज़ा रखती हैं; मौन और अनुमान दूरी बनाते हैं।'
    ),
    career: B(
      'Writing, teaching, commerce, analysis, media, accounting and technology thrive. Skills can be monetised quickly.',
      'लेखन, शिक्षण, व्यापार, विश्लेषण, मीडिया, लेखा और तकनीक फलती-फूलती है। कौशल शीघ्र आय में बदल सकते हैं।'
    ),
    health: B(
      'Nervous system, overthinking and screen fatigue need care. Digital sunset and slow breathing calm the mind.',
      'तंत्रिका तंत्र, अति-चिंतन और स्क्रीन थकान को देखभाल चाहिए। स्क्रीन का सूर्यास्त और धीमी साँसें मन को शांत करती हैं।'
    ),
    gift: B('wit, adaptability, fast learning', 'हाज़िरजवाबी, अनुकूलनशीलता, तेज़ सीखना'),
    shadow: B('overthinking, indecision, gossip', 'अति-चिंतन, अनिर्णय, गपशप'),
    day: B('Wednesday', 'बुधवार'),
    deity: B('Vishnu / Ganesha', 'विष्णु / गणेश'),
    mantra: 'Om Budhaya Namah',
    remedy: B(
      'Do a 3-line "brain dump" every morning to clear mental loops, and chant Om Budhaya Namah 11 times before important conversations.',
      'मानसिक लूप साफ़ करने के लिए हर सुबह तीन पंक्तियों का "ब्रेन डंप" करें, और महत्वपूर्ण बातचीत से पहले 11 बार ॐ बुधाय नमः जपें।'
    ),
  },
  Jupiter: {
    key: B('Wisdom & Grace', 'ज्ञान व कृपा'),
    life: B(
      'Jupiter periods expand knowledge, faith, mentors, family and fortune. You are guided to learn generously and then teach what you learn.',
      'गुरु काल ज्ञान, श्रद्धा, गुरुजन, परिवार और भाग्य का विस्तार करता है। आपको उदारता से सीखकर सीखे हुए को सिखाने का मार्गदर्शन मिलता है।'
    ),
    love: B(
      'You love through generosity, loyalty and big-hearted encouragement. Healthy boundaries keep your kindness from becoming self-sacrifice.',
      'आप उदारता, निष्ठा और बड़े दिल की प्रोत्साहना से प्रेम करते हैं। स्वस्थ सीमाएँ आपकी दयालुता को आत्म-बलिदान बनने से बचाती हैं।'
    ),
    career: B(
      'Education, finance, law, consulting, spiritual teaching and advisory roles expand. Mentors and credentials open doors.',
      'शिक्षा, वित्त, विधि, परामर्श, आध्यात्मिक शिक्षण और सलाहकार भूमिकाएँ बढ़ती हैं। गुरुजन और योग्यताएँ द्वार खोलते हैं।'
    ),
    health: B(
      'Liver, weight, sugar and overindulgence need watchfulness. Moderation and early mornings are medicine.',
      'यकृत, वज़न, शर्करा और अति-भोग पर ध्यान दें। संयम और सुबह जल्दी उठना औषधि है।'
    ),
    gift: B('wisdom, optimism, generosity', 'प्रज्ञा, आशावाद, उदारता'),
    shadow: B('overpromising, excess, ignoring red flags', 'अधिक वादे, अति, चेतावनी संकेतों की अनदेखी'),
    day: B('Thursday', 'गुरुवार'),
    deity: B('Brihaspati', 'बृहस्पति'),
    mantra: 'Om Gurave Namah',
    remedy: B(
      'On Thursday, feed or help someone in genuine need (food, books or time) and reconnect with a teacher or elder.',
      'गुरुवार को वास्तविक ज़रूरतमंद की सहायता करें (भोजन, पुस्तक या समय) और किसी शिक्षक या बुज़ुर्ग से पुनः जुड़ें।'
    ),
  },
  Venus: {
    key: B('Love, Art & Harmony', 'प्रेम, कला व सामंजस्य'),
    life: B(
      'Venus periods awaken love, beauty, relationships, creativity, comfort and finances. You learn to receive as gracefully as you give.',
      'शुक्र काल प्रेम, सौंदर्य, रिश्ते, रचनात्मकता, सुख और धन को जगाता है। आप जितनी सहजता से देते हैं, उतनी ही सहजता से लेना सीखते हैं।'
    ),
    love: B(
      'You love through warmth, romance, touch and beauty. Appreciation makes you bloom; neglect makes you quietly withdraw.',
      'आप गर्मजोशी, रोमांस, स्पर्श और सौंदर्य से प्रेम करते हैं। सराहना आपको खिलाती है; उपेक्षा आपको चुपचाप दूर कर देती है।'
    ),
    career: B(
      'Arts, design, media, fashion, beauty, hospitality, music and relationship-led work flourish. Aesthetic sense is a professional asset.',
      'कला, डिज़ाइन, मीडिया, फ़ैशन, सौंदर्य, आतिथ्य, संगीत और संबंध-आधारित कार्य फलते-फूलते हैं। सौंदर्यबोध एक पेशेवर संपत्ति है।'
    ),
    health: B(
      'Hormonal balance, sugar, sleep and self-care matter. Pleasure in moderation rejuvenates; excess drains.',
      'हार्मोनल संतुलन, शर्करा, नींद और आत्म-देखभाल महत्वपूर्ण हैं। संयमित सुख ताज़गी देता है; अति थकाती है।'
    ),
    gift: B('charm, creativity, harmony', 'आकर्षण, रचनात्मकता, सामंजस्य'),
    shadow: B('people-pleasing, indulgence, avoiding conflict', 'लोगों को खुश रखने की आदत, विलासिता, टकराव से बचना'),
    day: B('Friday', 'शुक्रवार'),
    deity: B('Lakshmi', 'लक्ष्मी'),
    mantra: 'Om Shukraya Namah',
    remedy: B(
      'Practice one act of self-care daily, write three things of beauty you already have, and donate clean clothes or cosmetics to someone who needs them.',
      'रोज़ एक आत्म-देखभाल का कार्य करें, पहले से मौजूद तीन सुंदर चीज़ों के लिए कृतज्ञता लिखें, और साफ़ कपड़े या श्रृंगार सामग्री ज़रूरतमंद को दें।'
    ),
  },
  Saturn: {
    key: B('Discipline & Maturity', 'अनुशासन व परिपक्वता'),
    life: B(
      'Saturn periods slow things down to build something lasting. Patience, consistency and responsibility are tested first, then rewarded with real authority.',
      'शनि काल स्थायी निर्माण के लिए गति धीमी करता है। धैर्य, निरंतरता और ज़िम्मेदारी की पहले परीक्षा होती है, फिर वास्तविक अधिकार का फल मिलता है।'
    ),
    love: B(
      'You love through commitment and reliability. You need time to trust and a partner who honours promises; cold silence is your warning sign.',
      'आप प्रतिबद्धता और भरोसे से प्रेम करते हैं। आपको विश्वास में समय लगता है और वह साथी चाहिए जो वचन निभाए; ठंडा मौन आपका चेतावनी संकेत है।'
    ),
    career: B(
      'Long-term structures, service, administration, law, sustainability and mastery of craft grow. Slow and steady becomes your advantage.',
      'दीर्घकालिक संरचनाएँ, सेवा, प्रशासन, विधि, स्थिरता और कारीगरी में निपुणता बढ़ती है। धीमा और स्थिर चलना आपकी शक्ति बनता है।'
    ),
    health: B(
      'Joints, back, teeth and fatigue ask for care. Movement, warmth and not isolating yourself keep the body strong.',
      'जोड़, कमर, दाँत और थकान देखभाल माँगते हैं। गति, गर्माहट और स्वयं को अलग न रखना शरीर को मज़बूत रखते हैं।'
    ),
    gift: B('perseverance, integrity, patience', 'दृढ़ता, सत्यनिष्ठा, धैर्य'),
    shadow: B('self-criticism, fear of failure, coldness', 'आत्म-आलोचना, असफलता का भय, रूखापन'),
    day: B('Saturday', 'शनिवार'),
    deity: B('Shani Dev / Hanuman', 'शनि देव / हनुमान'),
    mantra: 'Om Sham Shanicharaya Namah',
    remedy: B(
      'Serve the elderly, cleaners or labourers with genuine respect; finish one small task you usually postpone every Saturday.',
      'बुज़ुर्गों, सफ़ाईकर्मियों या श्रमिकों की सच्चे सम्मान से सेवा करें; हर शनिवार एक छोटा टाला हुआ काम पूरा करें।'
    ),
  },
  Rahu: {
    key: B('Ambition & Unconventional Growth', 'महत्वाकांक्षा व असामान्य विकास'),
    life: B(
      'Rahu periods bring sudden openings, foreign connections, technology and ambition alongside restlessness. Grounding turns obsession into focused achievement.',
      'राहु काल अचानक अवसर, विदेशी संपर्क, तकनीक और महत्वाकांक्षा के साथ बेचैनी लाता है। जमीन से जुड़े रहना जुनून को केंद्रित उपलब्धि में बदलता है।'
    ),
    love: B(
      'You love intensely and unconventionally. Honesty about your needs prevents illusion and keeps trust real.',
      'आप तीव्रता और अपरंपरागत ढंग से प्रेम करते हैं। अपनी आवश्यकताओं के बारे में ईमानदारी भ्रम रोकती है और विश्वास वास्तविक रखती है।'
    ),
    career: B(
      'Technology, data, foreign trade, media, research, AI and bold new ventures open up. Avoid shortcuts; build real skill.',
      'तकनीक, डेटा, विदेशी व्यापार, मीडिया, शोध, एआई और साहसिक नए उद्यम खुलते हैं। शॉर्टकट से बचें; वास्तविक कौशल बनाएँ।'
    ),
    health: B(
      'Sleep, anxiety and addictive patterns need awareness. Calming routines and digital limits protect the nervous system.',
      'नींद, चिंता और व्यसन के पैटर्न पर सजगता चाहिए। शांत दिनचर्या और डिजिटल सीमाएँ तंत्रिका तंत्र की रक्षा करते हैं।'
    ),
    gift: B('vision, adaptability, boldness', 'दूरदृष्टि, अनुकूलनशीलता, साहस'),
    shadow: B('obsession, confusion, shortcuts', 'जुनून, भ्रम, शॉर्टकट'),
    day: B('Saturday', 'शनिवार'),
    deity: B('Durga / Ganesha', 'दुर्गा / गणेश'),
    mantra: 'Om Raahave Namah',
    remedy: B(
      'Donate black sesame or a blanket to someone in need, keep a grounding routine, and avoid big decisions when anxious.',
      'काले तिल या कंबल किसी ज़रूरतमंद को दें, ज़मीनी दिनचर्या रखें, और चिंता के समय बड़े निर्णय टालें।'
    ),
  },
  Ketu: {
    key: B('Detachment & Inner Truth', 'वैराग्य व आंतरिक सत्य'),
    life: B(
      'Ketu periods turn you inward — spiritual growth, letting go, healing old karma and quiet clarity. Less noise, more meaning.',
      'केतु काल आपको भीतर की ओर मोड़ता है — आध्यात्मिक विकास, त्याग, पुराने कर्म का उपचार और मौन स्पष्टता। शोर कम, अर्थ अधिक।'
    ),
    love: B(
      'You love with soul depth but may pull away when overwhelmed. Honestly naming your need for space deepens intimacy instead of breaking it.',
      'आप आत्मा की गहराई से प्रेम करते हैं पर अभिभूत होने पर पीछे हट सकते हैं। अकेलेपन की ज़रूरत को ईमानदारी से कहना निकटता को तोड़ने के बजाय गहरा करता है।'
    ),
    career: B(
      'Research, healing, spirituality, coding, mysticism and specialised knowledge excel. Mastery over recognition motivates you.',
      'शोध, उपचार, आध्यात्मिकता, कोडिंग, रहस्यवाद और विशिष्ट ज्ञान उत्कृष्ट होता है। मान्यता से अधिक निपुणता आपको प्रेरित करती है।'
    ),
    health: B(
      'Unexplained fatigue, digestion and isolation are signals. Grounding food, routine and touch with nature help.',
      'अस्पष्ट थकान, पाचन और एकांत संकेत हैं। ज़मीनी भोजन, दिनचर्या और प्रकृति का स्पर्श सहायक हैं।'
    ),
    gift: B('intuition, non-attachment, insight', 'अंतर्ज्ञान, अनासक्ति, अंतर्दृष्टि'),
    shadow: B('withdrawal, self-doubt, numbness', 'पीछे हटना, आत्म-संदेह, संवेदनहीनता'),
    day: B('Tuesday', 'मंगलवार'),
    deity: B('Ganesha', 'गणेश'),
    mantra: 'Om Ketave Namah',
    remedy: B(
      'Spend 10 minutes in silence daily, feed a street dog or bird, and practice naming your feelings out loud in a journal.',
      'रोज़ 10 मिनट मौन में बिताएँ, गली के कुत्ते या पक्षी को भोजन दें, और डायरी में अपनी भावनाओं को नाम देने का अभ्यास करें।'
    ),
  },
};

export const ELEMENT_GUIDE: Record<
  ElementKey,
  {
    temperament: BiText;
    communication: BiText;
    loveNeed: BiText;
    stress: BiText;
    balance: string;
    balanceBi: BiText;
  }
> = {
  fire: {
    temperament: B(
      'Your inner nature is fire — enthusiastic, direct, courageous and fast to act. You lead from the front and inspire others with warmth.',
      'आपका आंतरिक स्वभाव अग्नि है — उत्साही, स्पष्टवक्ता, साहसी और तेज़ी से काम करने वाले। आप आगे बढ़कर नेतृत्व करते हैं और अपनी गर्माहट से दूसरों को प्रेरित करते हैं।'
    ),
    communication: B(
      'You speak directly and with feeling. Your gift is honesty; your practice is softening the edge and pausing before you reply.',
      'आप सीधे और भाव के साथ बोलते हैं। आपका वरदान ईमानदारी है; आपका अभ्यास है धार को कोमल करना और उत्तर देने से पहले रुकना।'
    ),
    loveNeed: B(
      'You need admiration, honest reassurance and a partner who matches your energy and respects your independence.',
      'आपको प्रशंसा, ईमानदार आश्वासन और ऐसा साथी चाहिए जो आपकी ऊर्जा का साथ दे और आपकी स्वतंत्रता का सम्मान करे।'
    ),
    stress: B(
      'When stressed you become restless, irritable or over-drive yourself. Slow exhales, water and walking calm the fire.',
      'तनाव में आप बेचैन, चिड़चिड़े या अत्यधिक परिश्रमी हो जाते हैं। धीमी साँसें, जल और टहलना अग्नि को शांत करते हैं।'
    ),
    balance: 'cooling breath, water, slower pace',
    balanceBi: B('cooling breath, water, slower pace', 'शीतल श्वास, जल, धीमी गति'),
  },
  earth: {
    temperament: B(
      'Your inner nature is earth — grounded, patient, practical and dependable. You build slowly and value what lasts.',
      'आपका आंतरिक स्वभाव पृथ्वी है — ज़मीनी, धैर्यवान, व्यावहारिक और भरोसेमंद। आप धीरे-धीरे बनाते हैं और स्थायी चीज़ों को महत्व देते हैं।'
    ),
    communication: B(
      'You speak thoughtfully and prefer actions over words. Remember to say the appreciation you show through doing.',
      'आप सोच-समझकर बोलते हैं और शब्दों से अधिक कर्म को महत्व देते हैं। जो सराहना आप काम से दिखाते हैं, उसे शब्दों में भी कहना याद रखें।'
    ),
    loveNeed: B(
      'You need consistency, physical security and patient loyalty. You open slowly, and once committed you are rock-solid.',
      'आपको निरंतरता, शारीरिक सुरक्षा और धैर्यपूर्ण निष्ठा चाहिए। आप धीरे-धीरे खुलते हैं, और प्रतिबद्ध होने पर अटल रहते हैं।'
    ),
    stress: B(
      'When stressed you overwork, over-eat or shut down. Music, gentle movement and letting one trusted person help restore you.',
      'तनाव में आप अत्यधिक काम करते हैं, अधिक खाते हैं या चुप हो जाते हैं। संगीत, हल्का व्यायाम और एक विश्वसनीय व्यक्ति से मदद लेना आपको सँभालता है।'
    ),
    balance: 'movement, sunlight, expressing feelings',
    balanceBi: B('movement, sunlight, expressing feelings', 'गति, धूप, भावनाएँ व्यक्त करना'),
  },
  air: {
    temperament: B(
      'Your inner nature is air — curious, social, adaptable and quick-witted. You connect ideas and people effortlessly.',
      'आपका आंतरिक स्वभाव वायु है — जिज्ञासु, सामाजिक, अनुकूलनशील और हाज़िरजवाब। आप विचारों और लोगों को सहजता से जोड़ते हैं।'
    ),
    communication: B(
      'You express easily with wit and humour. Your growth edge is listening fully and speaking from the heart, not only the head.',
      'आप हाज़िरजवाबी और हास्य से सहज अभिव्यक्ति करते हैं। आपकी विकास-दिशा है पूरा सुनना और केवल बुद्धि से नहीं, हृदय से बोलना।'
    ),
    loveNeed: B(
      'You need mental stimulation, friendship and breathing space. Routine without meaning feels like a cage.',
      'आपको मानसिक उत्तेजना, मित्रता और खुली साँस चाहिए। अर्थहीन दिनचर्या पिंजरे जैसी लगती है।'
    ),
    stress: B(
      'When stressed you overthink, scatter or distract yourself. Journaling, slow breathing and one thing at a time ground you.',
      'तनाव में आप अति-चिंतन, भटकाव या ध्यान हटाने की ओर जाते हैं। डायरी, धीमी साँसें और एक समय में एक काम आपको स्थिर करते हैं।'
    ),
    balance: 'journaling, slow breathing, nature time',
    balanceBi: B('journaling, slow breathing, nature time', 'डायरी, धीमी साँसें, प्रकृति में समय'),
  },
  water: {
    temperament: B(
      'Your inner nature is water — deep, intuitive, compassionate and imaginative. You feel before you think and remember how people made you feel.',
      'आपका आंतरिक स्वभाव जल है — गहरा, सहज-बोध वाला, करुणामय और कल्पनाशील। आप सोचने से पहले महसूस करते हैं और याद रखते हैं कि लोगों ने आपको कैसा महसूस कराया।'
    ),
    communication: B(
      'You sense undertones and speak gently. Practice saying the clear, direct sentence instead of hoping others will guess.',
      'आप भीतर की ध्वनि पकड़ते हैं और कोमलता से बोलते हैं। दूसरों के अनुमान लगाने की प्रतीक्षा के बजाय स्पष्ट, सीधा वाक्य कहने का अभ्यास करें।'
    ),
    loveNeed: B(
      'You need emotional safety, tenderness and deep trust. You give everything, so boundaries protect your heart.',
      'आपको भावनात्मक सुरक्षा, कोमलता और गहरा विश्वास चाहिए। आप सब कुछ देते हैं, इसलिए सीमाएँ आपके हृदय की रक्षा करती हैं।'
    ),
    stress: B(
      'When stressed you absorb others\' moods, cry quietly or withdraw. Water, creative expression and solitude recharge you.',
      'तनाव में आप दूसरों का मन सोख लेते हैं, चुपचाप रोते हैं या अलग हो जाते हैं। जल, रचनात्मक अभिव्यक्ति और एकांत आपको ऊर्जा देते हैं।'
    ),
    balance: 'solitude, art, clear boundaries',
    balanceBi: B('solitude, art, clear boundaries', 'एकांत, कला, स्पष्ट सीमाएँ'),
  },
};

export const RASHI_EMOTION: BiText[] = [
  B('You feel fast and fully — emotions arrive like fire, honest and urgent. You calm down by moving and acting, not by brooding.', 'आप तेज़ी से और पूरी तीव्रता से महसूस करते हैं — भावनाएँ अग्नि की तरह आती हैं, ईमानदार और तात्कालिक। आप घूमकर और काम करके शांत होते हैं, बैठकर सोचकर नहीं।'),
  B('You feel steady and deep; comfort, nature, good food and predictable routines soothe you. Sudden change unsettles you, so slow pleasure is medicine.', 'आप स्थिर और गहराई से महसूस करते हैं; सुख-सुविधा, प्रकृति, अच्छा भोजन और नियमित दिनचर्या आपको शांत करती है। अचानक बदलाव आपको अस्थिर करता है, इसलिए धीमा आनंद औषधि है।'),
  B('You feel through thoughts and words; naming emotions turns chaos into clarity. Boredom drains you and meaningful conversation restores you.', 'आप विचारों और शब्दों के माध्यम से महसूस करते हैं; भावनाओं को नाम देना अव्यवस्था को स्पष्टता में बदलता है। ऊब आपको थकाती है और अर्थपूर्ण बातचीत आपको सँभालती है।'),
  B('You feel like tides — deeply intuitive, caring and protective. Home, water, cooking and trusted people keep you safe.', 'आप ज्वार की तरह महसूस करते हैं — गहरे सहज-बोध वाले, देखभाल करने वाले और रक्षात्मक। घर, जल, रसोई और विश्वसनीय लोग आपको सुरक्षित रखते हैं।'),
  B('You feel with warmth, dignity and drama; appreciation and creative expression light you up. Criticism cuts deep, so praise yourself first.', 'आप गर्मजोशी, गरिमा और भावपूर्णता से महसूस करते हैं; सराहना और रचनात्मक अभिव्यक्ति आपको खिलाती है। आलोचना गहरी चोट देती है, इसलिए पहले स्वयं की प्रशंसा करें।'),
  B('You feel through analysing and serving; when anxious you try to fix everyone. Body-based rest and "good enough" calm your mind.', 'आप विश्लेषण और सेवा के माध्यम से महसूस करते हैं; चिंता में आप सबको ठीक करने लगते हैं। शरीर को आराम और "इतना पर्याप्त है" मन को शांत करते हैं।'),
  B('You feel through relationships and fairness; harmony heals you. Learning to state your own needs prevents quiet resentment.', 'आप रिश्तों और न्याय के माध्यम से महसूस करते हैं; सामंजस्य आपका उपचार है। अपनी आवश्यकताएँ स्पष्ट कहना चुपचाप जमा होती नाराज़गी रोकता है।'),
  B('You feel intensely and privately; you sense everything beneath the surface. Trust, privacy and expressive outlets like writing help you release.', 'आप तीव्रता और निजता में महसूस करते हैं; आप सतह के नीचे सब कुछ भाँप लेते हैं। विश्वास, एकांत और लेखन जैसे माध्यम आपको हल्का करते हैं।'),
  B('You feel through meaning, freedom and hope; learning, travel and faith lift your mood. Commit to a daily practice so feelings are not only philosophical.', 'आप अर्थ, स्वतंत्रता और आशा के माध्यम से महसूस करते हैं; सीखना, यात्रा और श्रद्धा मन को ऊपर उठाते हैं। भावनाएँ केवल दार्शनिक न रहें, इसलिए दैनिक अभ्यास अपनाएँ।'),
  B('You feel responsibly and quietly; you carry much alone. Play, rest and asking for help are your growth edges.', 'आप ज़िम्मेदारी और मौन से महसूस करते हैं; आप बहुत कुछ अकेले ढोते हैं। खेल, विश्राम और मदद माँगना आपकी विकास-दिशा है।'),
  B('You feel through ideas and community; you need space and authenticity. Letting one safe person see your softer side heals you.', 'आप विचारों और समुदाय के माध्यम से महसूस करते हैं; आपको स्वतंत्रता और सच्चाई चाहिए। किसी एक सुरक्षित व्यक्ति को अपना कोमल पक्ष दिखाना आपका उपचार है।'),
  B('You feel everything — boundless empathy and imagination. Solitude, art and a grounding daily rhythm protect your energy.', 'आप सब कुछ महसूस करते हैं — असीम सहानुभूति और कल्पना। एकांत, कला और ज़मीनी दैनिक लय आपकी ऊर्जा की रक्षा करते हैं।'),
];

export const RASHI_LOVE: BiText[] = [
  B('Venus in Aries loves with spark and chase — direct, exciting, quick to act. It thrives on honesty and shared adventure, and cools down when taken for granted.', 'शुक्र मेष में चमक और पीछा करने के भाव से प्रेम करता है — सीधा, रोमांचक, तेज़। यह ईमानदारी और साझा रोमांच से खिलता है, और अनदेखी पर ठंडा पड़ जाता है।'),
  B('Venus in Taurus loves through loyalty, touch and sensuous steadiness. It values consistency and calm, and blossoms with small everyday gestures.', 'शुक्र वृषभ में निष्ठा, स्पर्श और इंद्रिय-सुख की स्थिरता से प्रेम करता है। यह निरंतरता और शांति को महत्व देता है, और रोज़ के छोटे इशारों से खिलता है।'),
  B('Venus in Gemini loves through conversation, playfulness and curiosity. It needs mental spark and variety, and feels seen when truly listened to.', 'शुक्र मिथुन में बातचीत, चंचलता और जिज्ञासा से प्रेम करता है। इसे मानसिक चिंगारी और विविधता चाहिए, और सच में सुने जाने पर स्वयं को देखा हुआ महसूस करता है।'),
  B('Venus in Cancer loves softly and protectively; it seeks emotional safety and a home-like belonging. It gives deeply and needs to be held back.', 'शुक्र कर्क में कोमलता और रक्षा भाव से प्रेम करता है; यह भावनात्मक सुरक्षा और घर जैसी अपनत्व चाहता है। यह गहराई से देता है और प्रतिउत्तर में थामे जाने की ज़रूरत रखता है।'),
  B('Venus in Leo loves with pride and generosity; it wants to be chosen, celebrated and admired. Loyalty and romantic gestures win its heart.', 'शुक्र सिंह में गर्व और उदारता से प्रेम करता है; यह चुना जाना, सराहा जाना और सम्मानित होना चाहता है। निष्ठा और रोमांटिक इशारे इसका दिल जीतते हैं।'),
  B('Venus in Virgo loves through care and small acts of service; it notices details and shows love by helping. It needs reassurance that it is enough.', 'शुक्र कन्या में देखभाल और छोटे सेवा-भाव से प्रेम करता है; यह बारीकियाँ देखता है और मदद करके प्रेम दिखाता है। इसे आश्वासन चाहिए कि यह पर्याप्त है।'),
  B('Venus in Libra is innately romantic and partnership-oriented; it seeks harmony, beauty and equality. It flatters easily and should voice its own wishes.', 'शुक्र तुला में स्वाभाविक रूप से रोमांटिक और साझेदारी-प्रधान है; यह सामंजस्य, सौंदर्य और समानता चाहता है। यह सहज प्रसन्न करता है और अपनी इच्छाएँ भी कहनी चाहिए।'),
  B('Venus in Scorpio loves with intensity, depth and fierce loyalty; it seeks soul-level intimacy and truth. Trust once broken is hard to rebuild.', 'शुक्र वृश्चिक में तीव्रता, गहराई और प्रबल निष्ठा से प्रेम करता है; यह आत्मा-स्तर की निकटता और सच्चाई चाहता है। एक बार टूटा विश्वास फिर कठिनाई से बनता है।'),
  B('Venus in Sagittarius loves with adventure, laughter and honesty; it needs freedom and shared growth. Routine suffocates it, but sincere promises anchor it.', 'शुक्र धनु में रोमांच, हँसी और ईमानदारी से प्रेम करता है; इसे स्वतंत्रता और साझा विकास चाहिए। दिनचर्या इसे घुटन देती है, पर सच्चे वचन इसे स्थिर करते हैं।'),
  B('Venus in Capricorn loves with commitment, patience and quiet devotion; it shows love through responsibility. It opens slowly and values dependability.', 'शुक्र मकर में प्रतिबद्धता, धैर्य और मौन समर्पण से प्रेम करता है; यह ज़िम्मेदारी से प्रेम दिखाता है। यह धीरे खुलता है और भरोसेमंदी को महत्व देता है।'),
  B('Venus in Aquarius loves with friendship, acceptance and difference; it needs space and authenticity. It connects through ideas and stays loyal to the unique spark.', 'शुक्र कुंभ में मित्रता, स्वीकृति और भिन्नता से प्रेम करता है; इसे स्वतंत्रता और सच्चाई चाहिए। यह विचारों से जुड़ता है और अनोखी चिंगारी के प्रति निष्ठावान रहता है।'),
  B('Venus in Pisces loves unconditionally with romance and compassion; it feels others\' emotions. It needs gentle boundaries so it does not lose itself.', 'शुक्र मीन में रोमांस और करुणा के साथ निःशर्त प्रेम करता है; यह दूसरों की भावनाएँ महसूस करता है। इसे कोमल सीमाएँ चाहिए ताकि यह स्वयं को न खो दे।'),
];

export const HOUSE_THEME: BiText[] = [
  B('self, body, identity', 'स्वयं, शरीर, पहचान'),
  B('family, speech, savings, values', 'परिवार, वाणी, बचत, मूल्य'),
  B('courage, communication, siblings, skills', 'साहस, संवाद, भाई-बहन, कौशल'),
  B('home, mother, emotional foundation, property', 'घर, माता, भावनात्मक नींव, संपत्ति'),
  B('creativity, children, intelligence, romance, past merit', 'रचनात्मकता, संतान, बुद्धि, प्रेम, पूर्व पुण्य'),
  B('health, service, discipline, overcoming challenges, debts', 'स्वास्थ्य, सेवा, अनुशासन, चुनौतियों पर विजय, ऋण'),
  B('partnership, marriage, business, agreements, the public', 'साझेदारी, विवाह, व्यापार, समझौते, जनता'),
  B('transformation, hidden knowledge, joint finances, research, longevity', 'रूपांतरण, गूढ़ ज्ञान, साझा धन, शोध, आयु'),
  B('dharma, mentors, luck, long journeys, higher learning', 'धर्म, गुरुजन, भाग्य, लंबी यात्राएँ, उच्च शिक्षा'),
  B('career, karma, reputation, authority, social contribution', 'करियर, कर्म, प्रतिष्ठा, अधिकार, सामाजिक योगदान'),
  B('gains, network, aspirations, elder siblings, income', 'लाभ, नेटवर्क, आकांक्षाएँ, बड़े भाई-बहन, आय'),
  B('letting go, foreign lands, sleep, spirituality, expenses', 'त्याग, विदेश, नींद, आध्यात्मिकता, व्यय'),
];

export const HOUSE_CAREER: BiText[][] = [
  [B('Leadership & entrepreneurship', 'नेतृत्व व उद्यमिता'), B('Personal brand, sports or fitness', 'व्यक्तिगत ब्रांड, खेल या फिटनेस'), B('Independent healing or coaching practice', 'स्वतंत्र चिकित्सकीय या कोचिंग अभ्यास')],
  [B('Finance, banking, accounting', 'वित्त, बैंकिंग, लेखा'), B('Family business, food & hospitality', 'पारिवारिक व्यापार, भोजन व आतिथ्य'), B('Speech-driven work: teaching, sales, voice', 'वाणी-आधारित कार्य: शिक्षण, बिक्री, स्वर')],
  [B('Media, writing, journalism', 'मीडिया, लेखन, पत्रकारिता'), B('Design, marketing, sales', 'डिज़ाइन, विपणन, बिक्री'), B('Skill-based business, travel & logistics', 'कौशल-आधारित व्यापार, यात्रा व रसद')],
  [B('Real estate, interiors, construction', 'रियल एस्टेट, इंटीरियर, निर्माण'), B('Education, childcare, psychology', 'शिक्षा, शिशु देखभाल, मनोविज्ञान'), B('Hospitality, vehicles, agriculture', 'आतिथ्य, वाहन, कृषि')],
  [B('Teaching, counselling, creative arts', 'शिक्षण, परामर्श, रचनात्मक कला'), B('Advisory, consultancy, sports', 'सलाहकार, परामर्श, खेल'), B('Product innovation, films, startups', 'उत्पाद नवाचार, फिल्में, स्टार्टअप')],
  [B('Medicine, therapy, nutrition', 'चिकित्सा, थेरेपी, पोषण'), B('Law, civil services, compliance', 'विधि, सिविल सेवा, अनुपालन'), B('Service industry, HR, competitive sports', 'सेवा उद्योग, मानव संसाधन, प्रतिस्पर्धी खेल')],
  [B('Business, partnerships, sales, law', 'व्यापार, साझेदारी, बिक्री, विधि'), B('Relationship counselling, diplomacy', 'संबंध परामर्श, कूटनीति'), B('Design, fashion, client-facing work', 'डिज़ाइन, फ़ैशन, ग्राहक-मुखी कार्य')],
  [B('Research, data science, investigation', 'शोध, डेटा विज्ञान, अन्वेषण'), B('Insurance, taxation, surgery', 'बीमा, कराधान, सर्जरी'), B('Finance, aerospace, cyber security', 'वित्त, एयरोस्पेस, साइबर सुरक्षा')],
  [B('Academia, publishing, law, diplomacy', 'शिक्षण-जगत, प्रकाशन, विधि, कूटनीति'), B('Spiritual teaching, travel & tourism', 'आध्यात्मिक शिक्षण, यात्रा व पर्यटन'), B('Consulting, philosophy, foreign trade', 'परामर्श, दर्शन, विदेशी व्यापार')],
  [B('Management, civil services, leadership', 'प्रबंधन, सिविल सेवा, नेतृत्व'), B('Engineering, technology, architecture', 'इंजीनियरिंग, तकनीक, वास्तुकला'), B('Public life, defence, entrepreneurship', 'सार्वजनिक जीवन, रक्षा, उद्यमिता')],
  [B('Networking, e-commerce, social enterprise', 'नेटवर्किंग, ई-कॉमर्स, सामाजिक उद्यम'), B('Tech, large organisations, NGOs', 'तकनीक, बड़े संगठन, गैर-सरकारी संस्थाएँ'), B('Community business, product management', 'सामुदायिक व्यापार, उत्पाद प्रबंधन')],
  [B('Spiritual care, healing arts', 'आध्यात्मिक देखभाल, चिकित्सा कला'), B('Foreign MNCs, trade, imports/exports', 'विदेशी कंपनियाँ, व्यापार, आयात-निर्यात'), B('Hospital, pharma, photography, research', 'अस्पताल, औषधि, फोटोग्राफी, शोध')],
];
