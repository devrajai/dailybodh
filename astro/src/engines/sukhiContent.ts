import { B, tx, type ElementKey } from './sukhiData';
import type { BiText } from './types';

// =====================================================================
// SUKHI AI — Healing, love-language & communication content
// =====================================================================

export interface LoveLanguageDef {
  id: 'words' | 'time' | 'service' | 'touch' | 'gifts';
  name: BiText;
  essence: BiText;
  need: BiText;
  hurt: BiText;
  ask: BiText;
  give: BiText;
}

export const LOVE_LANGUAGES: Record<LoveLanguageDef['id'], LoveLanguageDef> = {
  words: {
    id: 'words',
    name: B('Words of Affirmation', 'प्रशंसा के शब्द'),
    essence: B('You feel loved when words confirm your worth — sincere praise, encouragement, "I am proud of you", "you matter to me".', 'जब शब्द आपके मूल्य की पुष्टि करते हैं तब आप प्रेम महसूस करते हैं — सच्ची प्रशंसा, प्रोत्साहन, "मुझे तुम पर गर्व है", "तुम मेरे लिए मायने रखते हो"।'),
    need: B('Specific, spoken appreciation — not just assumed love.', 'विशिष्ट, कही गई सराहना — केवल अनुमानित प्रेम नहीं।'),
    hurt: B('Harsh criticism, sarcasm, being taken for granted or compared with others.', 'कठोर आलोचना, व्यंग्य, अनदेखी या दूसरों से तुलना।'),
    ask: B('"I feel most loved when you tell me specifically what you appreciate about me — it can be one sentence."', '"मुझे सबसे अधिक प्रेम तब महसूस होता है जब आप स्पष्ट बताएँ कि आप मुझमें क्या सराहते हैं — एक वाक्य भी काफी है।"'),
    give: B('Leave a voice note of genuine praise today and thank them for one specific effort.', 'आज सच्ची प्रशंसा का वॉइस नोट भेजें और उनके एक विशिष्ट प्रयास के लिए धन्यवाद दें।'),
  },
  time: {
    id: 'time',
    name: B('Quality Time', 'साथ बिताया समय'),
    essence: B('You feel loved when attention is undivided — phones away, eyes on you, shared moments and real conversations.', 'जब ध्यान पूरा और अविभाजित हो तब आप प्रेम महसूस करते हैं — फ़ोन दूर, नज़रें आप पर, साझा पल और सच्ची बातचीत।'),
    need: B('Focused, distraction-free presence — not leftover time.', 'एकाग्र, बिना ध्यान-भटकाव वाली उपस्थिति — बचा हुआ समय नहीं।'),
    hurt: B('Half-listening, constant scrolling, cancelled plans and feeling like an afterthought.', 'आधा सुनना, लगातार स्क्रॉलिंग, स्थगित योजनाएँ और उपेक्षित महसूस होना।'),
    ask: B('"Could we keep 20 minutes phone-free time just for us? That makes me feel close to you."', '"क्या हम 20 मिनट फ़ोन-मुक्त समय केवल अपने लिए रख सकते हैं? इससे मुझे आपके करीब महसूस होता है।"'),
    give: B('Plan a 20-minute walk or chai break with your phone in another room.', '20 मिनट की सैर या चाय का समय तय करें, फ़ोन दूसरे कमरे में रखें।'),
  },
  service: {
    id: 'service',
    name: B('Acts of Service', 'सेवा के कार्य'),
    essence: B('You feel loved when effort is shown through actions — helping without being asked, easing your load, remembering small needs.', 'जब प्रयास कार्यों से दिखता है तब आप प्रेम महसूस करते हैं — बिना कहे मदद, बोझ हल्का करना, छोटी ज़रूरतें याद रखना।'),
    need: B('Thoughtful help that reduces your load — not grand gestures once a year.', 'सोच-समझकर की गई मदद जो आपका बोझ घटाए — साल में एक बार की भव्य भेंट नहीं।'),
    hurt: B('Promises without action, watching you struggle and not helping, being told "just ask".', 'कर्म बिना वादे, संघर्ष देखकर भी मदद न करना, "बोलो तो सही" कहना।'),
    ask: B('"I feel cared for when you help me with one small task without me having to ask twice."', '"जब आप दो बार कहे बिना एक छोटे काम में मदद करते हैं, तब मुझे देखभाल महसूस होती है।"'),
    give: B('Quietly take one responsibility off someone\'s plate today.', 'आज किसी की ज़िम्मेदारी का एक काम चुपचाप अपने हाथ में लें।'),
  },
  touch: {
    id: 'touch',
    name: B('Physical Touch', 'शारीरिक सान्निध्य'),
    essence: B('You feel loved through warm, safe physical presence — a long hug, holding hands, a reassuring hand on the shoulder.', 'जब सुरक्षित और गर्म शारीरिक उपस्थिति मिलती है तब आप प्रेम महसूस करते हैं — लंबा आलिंगन, हाथ थामना, कंधे पर भरोसे का हाथ।'),
    need: B('Consent-respecting, affectionate touch — especially during stress.', 'सहमति का सम्मान करने वाला स्नेहिल स्पर्श — विशेषकर तनाव के समय।'),
    hurt: B('Being pushed away, cold body language, long silences without warmth.', 'दूर धकेला जाना, ठंडा शारीरिक व्यवहार, गर्माहट रहित लंबा मौन।'),
    ask: B('"A long hug would really help me right now — can we sit close for a few minutes?"', '"अभी एक लंबा आलिंगन मेरी बहुत मदद करेगा — क्या हम कुछ मिनट पास बैठ सकते हैं?"'),
    give: B('Offer a hug or hold a hand today and ask, "Is this okay?"', 'आज आलिंगन या हाथ थामकर पूछें, "क्या यह ठीक है?"'),
  },
  gifts: {
    id: 'gifts',
    name: B('Thoughtful Gifts', 'सार्थक उपहार'),
    essence: B('You feel loved when someone shows they remembered you — a small, thoughtful token that says "I noticed".', 'जब कोई दिखाए कि उसने आपको याद रखा तब आप प्रेम महसूस करते हैं — छोटा, सार्थक प्रतीक जो कहे "मैंने ध्यान दिया"।'),
    need: B('Meaning behind the gift — proof you were thought of, not its price.', 'उपहार के पीछे का भाव — आपके बारे में सोचा जाना, कीमत नहीं।'),
    hurt: B('Forgetting occasions, last-minute generic gifts, feeling invisible.', 'मौकों को भूल जाना, अंतिम समय पर सामान्य उपहार, अनदेखा महसूस होना।'),
    ask: B('"Small surprises that show you remembered me mean more to me than expensive things."', '"छोटे आश्चर्य जो दिखाएँ कि आपने मुझे याद रखा, मेरे लिए कीमती चीज़ों से अधिक मायने रखते हैं।"'),
    give: B('Give a handwritten note or their favourite snack — the thought is the gift.', 'हस्तलिखित पर्ची या पसंदीदा नाश्ता दें — भाव ही उपहार है।'),
  },
};

export const PRIMARY_BY_VENUS_RASHI: LoveLanguageDef['id'][] = [
  'words', 'touch', 'words', 'time', 'words', 'service',
  'time', 'touch', 'time', 'service', 'words', 'touch',
];

export function secondaryLanguage(primary: LoveLanguageDef['id'], element: ElementKey): LoveLanguageDef['id'] {
  const base: Record<ElementKey, LoveLanguageDef['id']> = {
    fire: 'words',
    earth: 'service',
    air: 'time',
    water: 'touch',
  };
  let sec = base[element];
  if (sec === primary) sec = primary === 'gifts' ? 'time' : 'gifts';
  return sec;
}

// ---------------------------------------------------------------------
export const GANA_GUIDE: Record<'Deva' | 'Manushya' | 'Rakshasa', BiText> = {
  Deva: B(
    'Deva gana gives a gentle, faith-filled and idealistic heart. You trust easily and heal through beauty, prayer and kindness — remember to keep one grounded boundary when trusting.',
    'देव गण कोमल, श्रद्धामय और आदर्शवादी हृदय देता है। आप सहज विश्वास करते हैं और सौंदर्य, प्रार्थना व दया से जुड़ते हैं — विश्वास करते समय एक ज़मीनी सीमा याद रखें।'
  ),
  Manushya: B(
    'Manushya gana gives a balanced, relational and practical heart. You value fairness and effort in relationships and heal through honest dialogue and shared responsibility.',
    'मनुष्य गण संतुलित, संबंध-प्रधान और व्यावहारिक हृदय देता है। आप रिश्तों में न्याय और प्रयास को महत्व देते हैं और ईमानदार संवाद व साझा ज़िम्मेदारी से जुड़ते हैं।'
  ),
  Rakshasa: B(
    'Rakshasa gana gives an intense, protective and transformative heart. You feel deeply and guard what is yours — your growth lies in channelling intensity into creativity and honest conversation.',
    'राक्षस गण तीव्र, रक्षात्मक और रूपांतरकारी हृदय देता है। आप गहराई से महसूस करते हैं और अपने लोगों की रक्षा करते हैं — आपका विकास तीव्रता को रचनात्मकता और ईमानदार संवाद में लगाने में है।'
  ),
};

export interface CommScript {
  situation: BiText;
  script: BiText;
}

export const COMM_SCRIPTS: CommScript[] = [
  {
    situation: B('Expressing a need without blaming', 'आरोप लगाए बिना आवश्यकता कहना'),
    script: B(
      '"When ___ happened, I felt ___. What I need is ___. Would you be willing to ___?" — say it calmly, once, and let the other person respond.',
      '"जब ___ हुआ, तब मुझे ___ महसूस हुआ। मुझे ___ की ज़रूरत है। क्या आप ___ कर सकेंगे?" — शांति से, एक बार कहें और सामने वाले को उत्तर देने दें।'
    ),
  },
  {
    situation: B('Saying "no" lovingly', 'प्रेम से "ना" कहना'),
    script: B(
      '"I care about you, and I cannot do this right now. I can help with ___ instead." A clear no protects the relationship from hidden resentment.',
      '"मैं आपकी परवाह करता/करती हूँ, और अभी मैं यह नहीं कर सकता/सकती। इसके बदले मैं ___ में मदद कर सकता/सकती हूँ।" स्पष्ट ना रिश्ते को छिपी नाराज़गी से बचाता है।'
    ),
  },
  {
    situation: B('Setting a boundary with a parent or relative', 'माता-पिता या रिश्तेदार से सीमा तय करना'),
    script: B(
      '"I love you and I need to make my own decision about ___. I will share the result with you, but I am not discussing it repeatedly." Repeat the same sentence calmly if pushed.',
      '"मैं आपसे प्रेम करता/करती हूँ और ___ के बारे में मुझे अपना निर्णय स्वयं लेना है। परिणाम मैं आपको बताऊँगा/बताऊँगी, पर इस पर बार-बार चर्चा नहीं करूँगा/करूँगी।" दबाव पड़ने पर वही वाक्य शांति से दोहराएँ।'
    ),
  },
  {
    situation: B('Asking for space during a heated moment', 'गरम बहस में थोड़ा समय माँगना'),
    script: B(
      '"I am getting overwhelmed and I do not want to say something I regret. I need 30 minutes to breathe; I will come back and we will finish this talk." Then return on time.',
      '"मैं अभिभूत हो रहा/रही हूँ और ऐसा कुछ नहीं कहना चाहता/चाहती जिसका पछतावा हो। मुझे साँस लेने के लिए 30 मिनट चाहिए; मैं लौटकर यह बातचीत पूरी करूँगा/करूँगी।" फिर समय पर लौटें।'
    ),
  },
  {
    situation: B('Apologising sincerely', 'सच्चे मन से क्षमा माँगना'),
    script: B(
      '"I am sorry for ___. I understand it made you feel ___. I will change ___ so it does not repeat." No "but" after the apology — let the repair stand.',
      '"___ के लिए मुझे खेद है। मैं समझता/समझती हूँ कि इससे आपको ___ महसूस हुआ। मैं ___ बदलूँगा/बदलूँगी ताकि यह दोहराए नहीं।" क्षमा के बाद कोई "लेकिन" नहीं — सुधार को खड़े रहने दें।'
    ),
  },
  {
    situation: B('Receiving criticism without collapsing', 'आलोचना को सुने बिना टूटे'),
    script: B(
      '"Let me make sure I understand — you are saying ___. What would help you most is ___? I will think about it and reply by evening." You can accept the feedback without accepting the label.',
      '"पहले मैं समझना चाहता/चाहती हूँ — आप कह रहे हैं ___। आपके लिए सबसे सहायक क्या होगा ___? मैं इस पर सोचकर शाम तक उत्तर दूँगा/दूँगी।" आप लेबल स्वीकार किए बिना सुझाव स्वीकार कर सकते हैं।'
    ),
  },
  {
    situation: B('Checking in when a partner or friend is distant', 'साथी या मित्र के दूर होने पर पूछना'),
    script: B(
      '"I noticed we have not really talked in two days and I miss you. I am not blaming you — are you okay, and is there something you need from me?" Ask once; do not interrogate.',
      '"मैंने देखा कि हमने दो दिन से दिल से बात नहीं की और मुझे आपकी कमी खल रही है। मैं आपको दोष नहीं दे रहा/रही — आप ठीक हैं, और क्या आपको मुझसे कुछ चाहिए?" एक बार पूछें; पूछताछ न करें।'
    ),
  },
  {
    situation: B('Asking for help with your mental health', 'मानसिक स्वास्थ्य में मदद माँगना'),
    script: B(
      '"I have been feeling low for a while. I am not asking you to fix it — I just need you to listen for ten minutes, or come with me to talk to someone." Sharing is strength.',
      '"मैं कुछ समय से मन से कमज़ोर महसूस कर रहा/रही हूँ। मैं आपसे इसे ठीक करने को नहीं कह रहा/रही — मुझे केवल दस मिनट सुनने की ज़रूरत है, या किसी से बात करने के लिए मेरे साथ चलें।" साझा करना शक्ति है।'
    ),
  },
  {
    situation: B('Positive reinforcement that builds intimacy', 'निकटता बढ़ाने वाली सकारात्मक बातचीत'),
    script: B(
      '"I really appreciated when you ___. It made me feel ___. I would love more of that." Specific praise is water for a relationship.',
      '"जब आपने ___ किया तब मुझे बहुत अच्छा लगा। इससे मुझे ___ महसूस हुआ। मुझे ऐसा और चाहिए।" विशिष्ट प्रशंसा रिश्ते के लिए जल है।'
    ),
  },
  {
    situation: B('Talking to yourself like someone you love', 'स्वयं से प्रेम करने वाले की तरह बात करना'),
    script: B(
      'When the inner critic says "I am not enough", answer gently: "I am hurting right now, and I am still learning. What would I say to a dear friend in my place?" Then do one small kind act.',
      'जब भीतर की आलोचक आवाज़ कहे "मैं पर्याप्त नहीं हूँ", तब कोमलता से उत्तर दें: "मैं अभी आहत हूँ, और मैं सीख रहा/रही हूँ। मैं अपने प्रिय मित्र से इस स्थिति में क्या कहता/कहती?" फिर एक छोटा दयालु कार्य करें।'
    ),
  },
];

export const LISTENING_TIPS: BiText[] = [
  B('Listen to understand, not to reply. After someone speaks, reflect back one line: "So you felt ___ because ___."', 'समझने के लिए सुनें, उत्तर देने के लिए नहीं। किसी के बोलने के बाद एक पंक्ति में दोहराएँ: "यानी आपको ___ महसूस हुआ क्योंकि ___।"'),
  B('Ask "Do you want my advice, or do you just want me to listen?" before jumping to solutions.', 'समाधान देने से पहले पूछें "आपको मेरी सलाह चाहिए, या बस मुझे सुनना है?"'),
  B('Pause 2 seconds before answering. The pause invites the whole truth.', 'उत्तर देने से पहले 2 सेकंड रुकें। यह ठहराव पूरी सच्चाई को आमंत्रित करता है।'),
  B('Name the feeling of the other person: "That sounds really heavy." Validation is not agreement; it is presence.', 'सामने वाले की भावना को नाम दें: "यह बहुत भारी लगता है।" स्वीकृति सहमति नहीं, उपस्थिति है।'),
];

export const SELF_LOVE_PRACTICES: BiText[] = [
  B('Speak to yourself in the second person: "You worked hard today, and you deserve rest."', 'स्वयं से "तुम" कहकर बात करें: "तुमने आज मेहनत की, और तुम आराम के हक़दार हो।"'),
  B('Keep a "I did this" list instead of only a to-do list. Write three things you handled today.', 'केवल "करना है" सूची के बजाय "मैंने यह किया" सूची रखें। आज संभाली तीन चीज़ें लिखें।'),
  B('Protect one hour a week that belongs to nobody else — your "sacred hour" for rest or play.', 'सप्ताह में एक घंटा केवल अपने लिए रखें — आराम या खेल के लिए आपका "पवित्र समय"।'),
  B('When you make a mistake, repair instead of punish: "I made a mistake. What can I learn and do next?"', 'गलती होने पर स्वयं को दंडित करने के बजाय सुधारें: "मुझसे गलती हुई। मैं क्या सीखकर आगे क्या कर सकता/सकती हूँ?"'),
  B('Feed your body like someone you love: water, real food, movement, sunlight, sleep at a regular hour.', 'अपने शरीर को प्रिय व्यक्ति की तरह संभालें: जल, सात्विक भोजन, गति, धूप, नियमित समय पर नींद।'),
  B('Keep a "wins jar" — notes of kind things you did, compliments received, and small moments of joy.', '"जीत का जार" रखें — अपने अच्छे कामों, मिली प्रशंसा और छोटे आनंद के पलों की पर्चियाँ।'),
];

export const INNER_CHILD_PRACTICES: Array<{ prompt: BiText; practice: BiText }> = [
  {
    prompt: B('What did little-me need most from adults that I did not receive?', 'छोटे मैं को बड़ों से सबसे अधिक क्या चाहिए था जो मुझे नहीं मिला?'),
    practice: B('Write a short letter from today\'s you to little-you, ending with: "I am here now. I will take care of you."', 'आज के "मैं" की ओर से छोटे "मैं" को छोटा पत्र लिखें, अंत में: "मैं अब यहाँ हूँ। मैं तुम्हारा ध्यान रखूँगा/रखूँगी।"'),
  },
  {
    prompt: B('What is one phrase I heard growing up that I still repeat to myself?', 'बचपन में सुनी कौन सी बात मैं आज भी स्वयं से दोहराता/दोहराती हूँ?'),
    practice: B('Write the old sentence on paper, cross it out, and write a truer, kinder sentence underneath. Read the new one aloud five times.', 'पुराना वाक्य कागज़ पर लिखें, काट दें, और नीचे अधिक सच्चा व कोमल वाक्य लिखें। नया वाक्य पाँच बार ज़ोर से पढ़ें।'),
  },
  {
    prompt: B('When do I feel most like a scared child even though I am grown up?', 'बड़े होकर भी मैं कब सबसे अधिक भयभीत बच्चे जैसा महसूस करता/करती हूँ?'),
    practice: B('In that moment, place a hand on your heart and say: "This is an old feeling, not today\'s danger. I am safe in this moment." Then name five things you see.', 'उस क्षण अपने हृदय पर हाथ रखें और कहें: "यह पुरानी भावना है, आज का ख़तरा नहीं। मैं इस पल सुरक्षित हूँ।" फिर दिखाई देने वाली पाँच चीज़ों के नाम लें।'),
  },
  {
    prompt: B('What did I love doing as a child that I have stopped doing?', 'बचपन में मुझे क्या करना अच्छा लगता था जो मैंने छोड़ दिया?'),
    practice: B('Do a ten-minute, imperfect version of it this week — draw badly, sing off-key, run without a goal. Play is medicine.', 'इस सप्ताह उसका दस मिनट का, बिना पूर्णता का संस्करण करें — बेढंगा चित्र बनाएँ, सुर से बाहर गाएँ, बिना लक्ष्य दौड़ें। खेल ही औषधि है।'),
  },
  {
    prompt: B('Who do I need to forgive — and is it someone else or myself?', 'मुझे किसे क्षमा करना है — कोई और या स्वयं को?'),
    practice: B('Write an unsent letter to that person or to yourself. Forgiveness does not mean approving what happened; it means releasing the weight you carry.', 'उस व्यक्ति या स्वयं को बिना भेजा पत्र लिखें। क्षमा का अर्थ हुए को स्वीकार करना नहीं; इसका अर्थ है अपने भीतर का बोझ छोड़ना।'),
  },
];

export const BREATHING_PRACTICES: Array<{ name: BiText; how: BiText; best: BiText }> = [
  {
    name: B('Box Breathing (4-4-4-4)', 'बॉक्स श्वास (4-4-4-4)'),
    how: B('Inhale 4 seconds, hold 4, exhale 4, hold 4. Repeat 6 rounds.', '4 सेकंड साँस लें, 4 रोकें, 4 छोड़ें, 4 रोकें। 6 बार दोहराएँ।'),
    best: B('Before a difficult conversation or when anxiety spikes.', 'कठिन बातचीत से पहले या चिंता बढ़ने पर।'),
  },
  {
    name: B('4-7-8 Relaxing Breath', '4-7-8 शांत श्वास'),
    how: B('Inhale 4 seconds, hold 7, exhale slowly for 8. Repeat 4 rounds.', '4 सेकंड साँस लें, 7 रोकें, 8 सेकंड में धीरे छोड़ें। 4 बार दोहराएँ।'),
    best: B('At night when the mind will not stop, or after an argument.', 'रात में मन न रुके या बहस के बाद।'),
  },
  {
    name: B('Bhramari (Humming Bee Breath)', 'भ्रामरी प्राणायाम'),
    how: B('Close eyes gently, cover ears with thumbs, inhale through nose, exhale with a soft humming sound. 5 rounds.', 'आँखें बंद करें, अंगूठों से कान ढकें, नाक से साँस लें, मधुर गुनगुनाहट के साथ छोड़ें। 5 बार।'),
    best: B('When the head is noisy with overthinking or anger.', 'अति-चिंतन या क्रोध से मन भारी हो तो।'),
  },
  {
    name: B('Nadi Shodhana (Alternate Nostril)', 'नाड़ी शोधन'),
    how: B('Breathe in through the left nostril, out through the right; then in right, out left. That is one round. Do 9 rounds.', 'बाएँ नथुने से साँस लें, दाएँ से छोड़ें; फिर दाएँ से लें, बाएँ से छोड़ें। यह एक चक्र है। 9 चक्र करें।'),
    best: B('Morning sadhana for steady mood and clear thinking.', 'सुबह साधना में स्थिर मन और स्पष्ट सोच के लिए।'),
  },
];

export const DAILY_ROUTINE: BiText[] = [
  B('Wake up and drink a glass of water; avoid the phone for the first 20 minutes.', 'जागकर एक गिलास पानी पिएँ; पहले 20 मिनट फ़ोन से दूर रहें।'),
  B('Get 10 minutes of morning sunlight and do gentle stretching.', 'सुबह 10 मिनट धूप लें और हल्का खिंचाव व्यायाम करें।'),
  B('Eat one meal without screens; chew slowly and thank the food.', 'एक भोजन बिना स्क्रीन के करें; धीरे चबाएँ और भोजन के लिए कृतज्ञता मनाएँ।'),
  B('Do one "frog" task — the small thing you keep postponing — first.', 'सबसे पहले एक "मेंढक" कार्य करें — वह छोटा काम जिसे आप टालते रहते हैं।'),
  B('Walk 15–20 minutes daily, ideally amidst trees or open sky.', 'रोज़ 15–20 मिनट टहलें, संभव हो तो पेड़ों या खुले आकाश के नीचे।'),
  B('Keep a digital sunset 45 minutes before sleep; charge the phone outside the bedroom.', 'सोने से 45 मिनट पहले डिजिटल सूर्यास्त करें; फ़ोन बेडरूम के बाहर चार्ज करें।'),
  B('Write three gratitudes and one feeling you allowed yourself to feel today.', 'तीन कृतज्ञताएँ और आज महसूस की गई एक भावना लिखें।'),
  B('Sleep at a fixed time; rest is not a reward, it is a foundation.', 'निश्चित समय पर सोएँ; विश्राम पुरस्कार नहीं, नींव है।'),
];

export const JOURNAL_PROMPTS: BiText[] = [
  B('What emotion have I been avoiding this week, and what is it trying to tell me?', 'इस सप्ताह मैं किस भावना से बच रहा/रही हूँ, और वह मुझे क्या बताना चाहती है?'),
  B('Where did I say yes when my heart said no? What would an honest no have looked like?', 'कहाँ मैंने हृदय के ना के बावजूद हाँ कहा? ईमानदार ना कैसा दिखता?'),
  B('Who or what truly fills my energy, and who or what drains it?', 'कौन या क्या सच में मेरी ऊर्जा भरता है, और कौन या क्या उसे खींचता है?'),
  B('What is one belief about myself that I inherited and no longer need to carry?', 'स्वयं के बारे में कौन सी मान्यता मुझे विरासत में मिली जिसे अब ढोने की ज़रूरत नहीं?'),
  B('If I spoke to myself with the kindness I give my best friend, what would I say right now?', 'जो दया मैं अपने प्रिय मित्र को देता/देती हूँ, वही यदि स्वयं को दूँ तो अभी क्या कहूँ?'),
  B('What are three small signs that I am growing, even if slowly?', 'तीन छोटे संकेत क्या हैं जो दिखाते हैं कि मैं धीरे-धीरे ही सही, आगे बढ़ रहा/रही हूँ?'),
];

export const UNIVERSAL_REMEDIES: Array<{ title: BiText; why: BiText; how: BiText }> = [
  {
    title: B('Truthful speech (Satya) for one week', 'एक सप्ताह सत्य वाणी (सत्य)'),
    why: B('Clears misunderstandings and builds inner steadiness. Miscommunication is the root of most relationship pain.', 'गलतफ़हमियाँ साफ़ होती हैं और भीतर स्थिरता बनती है। अधिकांश संबंध-दुखों की जड़ गलत संवाद है।'),
    how: B('Speak one kind, honest sentence you have been avoiding each day. Avoid gossip, exaggeration and empty promises.', 'हर दिन एक दयालु, ईमानदार वाक्य कहें जिससे आप बच रहे थे। गपशप, अतिशयोक्ति और खोखले वादों से बचें।'),
  },
  {
    title: B('Seva — 20 minutes of selfless service', 'सेवा — 20 मिनट निःस्वार्थ सेवा'),
    why: B('Shifts attention from "what I lack" to "what I can give", reducing anxiety and building self-worth.', '"मेरे पास क्या नहीं" से "मैं क्या दे सकता हूँ" की ओर ध्यान मुड़ता है, जिससे चिंता घटती है और आत्म-मूल्य बढ़ता है।'),
    how: B('Feed someone, teach a child for free, help an elder, or clean a shared space — no photograph, no announcement.', 'किसी को भोजन दें, बच्चे को निःशुल्क पढ़ाएँ, बुज़ुर्ग की मदद करें या साझा जगह साफ़ करें — बिना फ़ोटो, बिना प्रचार।'),
  },
  {
    title: B('Digital fast for one evening a week', 'सप्ताह में एक शाम डिजिटल उपवास'),
    why: B('Quiets comparison, FOMO and the nervous system so your own voice becomes audible.', 'तुलना, FOMO और तंत्रिका तंत्र को शांत करता है ताकि आपकी अपनी आवाज़ सुनाई दे।'),
    how: B('Choose a fixed 3-hour window; inform people you live with; replace scrolling with a walk, music or journaling.', 'निश्चित 3 घंटे तय करें; घरवालों को बताएँ; स्क्रॉलिंग की जगह सैर, संगीत या डायरी रखें।'),
  },
  {
    title: B('Repair a strained relationship with one honest message', 'एक ईमानदार संदेश से टूटा रिश्ता जोड़ना'),
    why: B('Many relationships fade from silence, not hatred. A small sincere check-in releases old weight.', 'कई रिश्ते नफ़रत से नहीं, मौन से ठंडे पड़ते हैं। छोटा सच्चा संदेश पुराना बोझ हल्का करता है।'),
    how: B('Send a no-expectation message: "You crossed my mind today. I hope you are well." Do not demand a reply.', 'बिना अपेक्षा संदेश भेजें: "आज आपका ख़्याल आया। आशा है आप कुशल हैं।" उत्तर की माँग न करें।'),
  },
  {
    title: B('Gratitude for what already works', 'जो पहले से सही है उसके लिए कृतज्ञता'),
    why: B('The mind naturally scans for threats; gratitude balances the nervous system and builds contentment.', 'मन स्वाभाविक रूप से ख़तरे ढूँढता है; कृतज्ञता तंत्रिका तंत्र को संतुलित कर संतोष बढ़ाती है।'),
    how: B('Before sleep, name three specific things that went well today and why.', 'सोने से पहले आज की तीन विशिष्ट अच्छी बातें और उनका कारण बताएँ।'),
  },
];

export const HELPLINES: Array<{ name: string; number: string; note: BiText }> = [
  { name: 'Tele-MANAS (India, 24×7, free)', number: '14416', note: B('Government of India mental-health helpline in multiple languages.', 'भारत सरकार का मानसिक स्वास्थ्य हेल्पलाइन, कई भाषाओं में।') },
  { name: 'KIRAN Helpline', number: '1800-599-0019', note: B('24×7 toll-free counselling and referral.', '24×7 निःशुल्क परामर्श व रेफरल।') },
  { name: 'AASRA', number: '+91-9820466726', note: B('Confidential emotional support for people in distress.', 'संकट में लोगों के लिए गोपनीय भावनात्मक सहारा।') },
  { name: 'Emergency', number: '112', note: B('If there is immediate danger to life, call 112 (India) or your local emergency number.', 'यदि जीवन पर तत्काल ख़तरा हो तो 112 (भारत) या अपना स्थानीय आपातकालीन नंबर डायल करें।') },
];

export const CHAT_STARTERS: BiText[] = [
  B('I feel anxious and overwhelmed', 'मुझे चिंता और बेचैनी हो रही है'),
  B('I am too hard on myself', 'मैं स्वयं के साथ बहुत कठोर हूँ'),
  B('I cannot say no to people', 'मैं लोगों को ना नहीं कह पाता/पाती'),
  B('My partner feels distant', 'मेरा साथी दूर-दूर महसूस होता है'),
  B('My childhood still hurts me', 'बचपन की बातें आज भी चुभती हैं'),
  B('I keep comparing myself with others', 'मैं स्वयं की तुलना दूसरों से करता रहता/रहती हूँ'),
  B('Help me heal and love myself', 'मुझे स्वयं से प्रेम करना सिखाइए'),
  B('How do I handle a tough conversation?', 'कठिन बातचीत कैसे संभालूँ?'),
];

export function fmtDisplayDate(dateStr: string, lang: 'en' | 'hi'): string {
  const parts = dateStr.split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) return dateStr;
  const [y, m, d] = parts;
  const dd = String(d).padStart(2, '0');
  const mm = String(m).padStart(2, '0');
  const yy = String(y).slice(-2);
  return lang === 'hi' ? `${dd}/${mm}/${yy}` : `${dd}/${mm}/${yy}`;
}

export function fmtDisplayTime(timeStr: string, lang: 'en' | 'hi'): string {
  const [hRaw, mRaw] = timeStr.split(':');
  const h = Number(hRaw);
  const m = Number(mRaw);
  if (Number.isNaN(h) || Number.isNaN(m)) return timeStr;
  const ampm = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${String(h12).padStart(2, '0')}:${String(m).padStart(2, '0')} ${ampm}`;
}

export { B, tx };
