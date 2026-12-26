import type { Lang } from './types';
import { COMM_SCRIPTS, HELPLINES } from './sukhiContent';
import { rashiElement } from './sukhiData';
import type { SukhiReport } from './sukhiTypes';

// =====================================================================
// SUKHI SATHI — Offline, rule-based emotional & communication companion
// No LLM, no API, no network. Deterministic, bilingual, privacy-first.
// =====================================================================

export interface SukhiChatContext {
  report?: SukhiReport | null;
  lang: Lang;
}

export interface SukhiChatReply {
  text: string;
  practices?: string[];
  tryAsking?: string[];
  helpline?: boolean;
  crisis?: boolean;
}

const FOLLOWUPS: Record<string, { en: string; hi: string }> = {
  calm: { en: 'Help me calm down right now', hi: 'अभी मुझे शांत होने में मदद करें' },
  selflove: { en: 'How do I stop being so hard on myself?', hi: 'स्वयं के साथ कठोर होना कैसे रोकूँ?' },
  boundary: { en: 'Help me say no without guilt', hi: 'बिना अपराधबोध के ना कहना सिखाइए' },
  talk: { en: 'Give me a script for a tough conversation', hi: 'कठिन बातचीत के लिए शब्द दीजिए' },
  innerchild: { en: 'Guide me through an inner-child exercise', hi: 'मुझे इनर-चाइल्ड अभ्यास कराइए' },
  sleep: { en: 'I cannot sleep, help me wind down', hi: 'नींद नहीं आ रही, सुलाइए' },
  meaning: { en: 'What does my report say about this year?', hi: 'मेरी रिपोर्ट इस वर्ष के बारे में क्या कहती है?' },
  heal: { en: 'Give me a simple daily healing routine', hi: 'रोज़ की सरल उपचार दिनचर्या बताइए' },
  love: { en: 'How do I feel safe in a relationship again?', hi: 'रिश्ते में फिर सुरक्षित कैसे महसूस करूँ?' },
  anger: { en: 'How do I control my anger?', hi: 'अपने क्रोध को कैसे संभालूँ?' },
  lonely: { en: 'I feel lonely even around people', hi: 'लोगों के बीच भी अकेला महसूस होता है' },
  career: { en: 'I feel stuck in my career', hi: 'करियर में अटका हुआ महसूस होता है' },
};

function chips(lang: Lang, ids: string[]): string[] {
  return ids.map((id) => (lang === 'hi' ? FOLLOWUPS[id].hi : FOLLOWUPS[id].en));
}

const L = (lang: Lang, en: string, hi: string): string => (lang === 'hi' ? hi : en);

function hasWord(text: string, words: string[]): boolean {
  return words.some((w) => {
    if (/^[a-z0-9 ']+$/.test(w)) {
      const esc = w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+');
      return new RegExp(`(^|[^a-z])${esc}([^a-z]|$)`, 'i').test(text);
    }
    return text.includes(w);
  });
}

// ---- personalization from the user's Sukhi report (optional)
function firstName(ctx: SukhiChatContext): string {
  const n = ctx.report?.input.name?.trim();
  if (!n) return '';
  return n.split(/\s+/)[0];
}

function callName(ctx: SukhiChatContext): string {
  const n = firstName(ctx);
  if (!n) return '';
  return ctx.lang === 'hi' ? `${n}, ` : `${n}, `;
}

function personalMoonNote(ctx: SukhiChatContext): string {
  const r = ctx.report;
  if (!r) return '';
  const k = r.kundali;
  const moon = k.planets.find((p) => p.planet === 'Moon');
  if (!moon) return '';
  const rashi = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'][moon.rashi];
  const rashiHi = ['मेष', 'वृषभ', 'मिथुन', 'कर्क', 'सिंह', 'कन्या', 'तुला', 'वृश्चिक', 'धनु', 'मकर', 'कुंभ', 'मीन'][moon.rashi];
  const el = rashiElement(moon.rashi);
  const elWord = el === 'fire' ? 'fiery' : el === 'earth' ? 'grounded' : el === 'air' ? 'airy' : 'deep-water';
  const elWordHi = el === 'fire' ? 'अग्नि' : el === 'earth' ? 'पृथ्वी' : el === 'air' ? 'वायु' : 'गहरे जल';
  return L(
    ctx.lang,
    `From your report, your Moon in ${rashi} gives you a ${elWord} mind — honour that rhythm while you care for yourself.`,
    `आपकी रिपोर्ट के अनुसार ${rashiHi} राशि का चंद्र आपको ${elWordHi} प्रकृति वाला मन देता है — अपनी देखभाल करते हुए इस लय का सम्मान करें।`
  );
}

function currentYearPlan(ctx: SukhiChatContext) {
  const r = ctx.report;
  if (!r) return null;
  return r.years.find((y) => y.isCurrent) ?? r.years[0] ?? null;
}

export function greetingFor(ctx: SukhiChatContext): string {
  const r = ctx.report;
  const name = firstName(ctx);
  if (ctx.lang === 'hi') {
    if (r) {
      const moonHi = r.birth.moonRashi.hi;
      return `नमस्ते ${name || 'दोस्त'} 🙏 मैं सुखी हूँ — आपकी ऑफलाइन साथी। आपकी ${moonHi} राशि और ${r.heart.loveLanguage.primaryName.hi} प्रेम-भाषा मुझे याद है। आज मन में क्या है? आप जो भी महसूस कर रहे हैं, यहाँ बिना निर्णय के कह सकते हैं।`;
    }
    return 'नमस्ते 🙏 मैं सुखी हूँ — आपकी ऑफलाइन, निःशुल्क साथी। आप मन की बात, रिश्तों की उलझन, बचपन के घाव या संवाद की कठिनाई यहाँ खुलकर कह सकते हैं। सब कुछ आपके फ़ोन में ही रहता है।';
  }
  if (r) {
    return `Namaste ${name || 'friend'} 🙏 I am Sukhi, your offline companion. I remember your ${r.birth.moonRashi.en} Moon and ${r.heart.loveLanguage.primaryName.en} love language. What is on your heart today? You can say anything here without judgement.`;
  }
  return 'Namaste 🙏 I am Sukhi — your free, offline companion. You can talk here about feelings, relationships, childhood wounds, self-love or a difficult conversation you need to have. Nothing leaves your phone.';
}

// ---------------------------------------------------------------------
// Main reply engine
// ---------------------------------------------------------------------
export function replyToSukhi(message: string, ctx: SukhiChatContext): SukhiChatReply {
  const reply = replyToSukhiInner(message, ctx);
  // Keep English replies starting with a capital letter when there is no name prefix.
  if (ctx.lang === 'en' && reply.text && /^[a-z]/.test(reply.text)) {
    return { ...reply, text: reply.text.charAt(0).toUpperCase() + reply.text.slice(1) };
  }
  return reply;
}

function replyToSukhiInner(message: string, ctx: SukhiChatContext): SukhiChatReply {
  const raw = message.trim();
  const text = raw.toLowerCase().replace(/[’]/g, "'").replace(/\s+/g, ' ');
  const lang = ctx.lang;
  const r = ctx.report;
  const namePrefix = callName(ctx);

  // 1) CRISIS — always first
  if (
    hasWord(text, [
      'suicide', 'suicidal', 'kill myself', 'end my life', 'end it all', 'want to die', 'wanna die', 'don\'t want to live', 'dont want to live',
      'self harm', 'self-harm', 'hurt myself', 'cut myself', 'no reason to live', 'better off dead', 'ending my life', 'take my life',
      'आत्महत्या', 'खुदकुशी', 'जान देना', 'मरना चाहता', 'मरना चाहती', 'खुद को खत्म', 'खुद को नुकसान', 'जीना नहीं चाहता', 'जीना नहीं चाहती', 'आत्म-हत्या',
      'આત્મહત્યા', 'મરી જવું', 'જીવવું નથી', 'ખુદને નુકસાન',
    ])
  ) {
    const crisisText = L(
      lang,
      `I am really glad you told me, and I am taking this seriously. Please do not stay alone with this feeling right now. If you might act on these thoughts, call your local emergency number (112 in India) or Tele-MANAS 14416 immediately, or ask someone nearby to take you to the nearest emergency room. Move away from anything you could use to hurt yourself, and tell one trusted person: "I am not safe alone right now." You deserve real human support — a counsellor, doctor or someone you trust. Will you make one call right now? I can stay with you while you choose whom to call.`,
      `आपने मुझे बताया, यह बहुत साहस की बात है — और मैं इसे गंभीरता से ले रहा/रही हूँ। कृपया अभी इस भावना के साथ अकेले मत रहिए। यदि आपको स्वयं को नुकसान पहुँचाने के विचार आ रहे हैं, तो तुरंत स्थानीय आपातकालीन नंबर (भारत में 112) या टेली-मानस 14416 पर कॉल करें, या पास के किसी व्यक्ति से निकटतम आपातकालीन कक्ष तक ले जाने को कहें। जिस चीज़ से स्वयं को नुकसान पहुँचा सकते हैं उससे दूर हो जाइए, और किसी विश्वसनीय व्यक्ति से कहिए: "मैं अभी अकेला/अकेली सुरक्षित नहीं हूँ।" आप वास्तविक मानवीय सहारे के हक़दार हैं — परामर्शदाता, डॉक्टर या कोई अपना। क्या आप अभी एक कॉल करेंगे? किसे कॉल करना है यह तय करने तक मैं आपके साथ हूँ।`
    );
    return {
      text: crisisText,
      helpline: true,
      crisis: true,
      practices: [
        L(lang, 'Move away from anything harmful and stay near another person.', 'किसी भी हानिकारक चीज़ से दूर हो जाइए और किसी अन्य व्यक्ति के पास रहिए।'),
        L(lang, 'Call 112 (emergency) or Tele-MANAS 14416 — right now, not later.', '112 (आपातकाल) या टेली-मानस 14416 पर कॉल करें — अभी, बाद में नहीं।'),
        L(lang, 'Take slow breaths: in 4, hold 4, out 6 — repeat until help answers.', 'धीमी साँसें लें: 4 गिनकर अंदर, 4 रोकें, 6 में बाहर — मदद आने तक दोहराएँ।'),
      ],
      tryAsking: chips(lang, ['calm']),
    };
  }

  // 2) Greetings
  if (/^(hi+|hii+|hello+|hey+|namaste|namaskar|kem cho|kemcho|jai shri krishna|jai shree krishna|radhe radhe|good (morning|afternoon|evening)|नमस्ते|नमस्कार|हेलो|હેલો|નમસ્તે)[\s!,.🙏]*$/i.test(text)) {
    return {
      text: greetingFor(ctx),
      tryAsking: chips(lang, r ? ['meaning', 'heal', 'talk'] : ['calm', 'selflove', 'boundary']),
    };
  }
  if (hasWord(text, ['thank you', 'thanks', 'thank u', 'dhanyavad', 'धन्यवाद', 'शुक्रिया', 'આભાર']) && text.length < 40) {
    return {
      text: L(
        lang,
        `You are welcome, ${namePrefix || 'friend'} 🌸 The fact that you reached out and stayed with yourself today matters. Remember: one small kind action for yourself before sleep tonight. I am here whenever you want to talk again.`,
        `स्वागत है, ${namePrefix || 'दोस्त'} 🌸 आज आपने मदद माँगी और स्वयं के साथ टिके — यह मायने रखता है। याद रखें: सोने से पहले स्वयं के लिए एक छोटा दयालु काम ज़रूर करें। जब भी मन करे, बात करने के लिए मैं यहाँ हूँ।`
      ),
      tryAsking: chips(lang, ['calm', 'heal']),
    };
  }

  // 3) Who are you / what can you do
  if (hasWord(text, ['who are you', 'what can you do', 'what are you', 'how do you work', 'are you a bot', 'are you real', 'are you ai', 'तुम कौन', 'आप कौन', 'क्या कर सकते', 'क्या कर सकती'])) {
    return {
      text: L(
        lang,
        'I am Sukhi — a free, offline self-reflection companion built into DailyBodh Astro. I am not a chatbot on a server and not a therapist: I do not send your words anywhere. I combine your Sukhi report (Moon sign, love language, current dasha and 5-year plan) with time-tested healing and communication practices to help you understand feelings, set boundaries, heal childhood wounds and speak with clarity. For deep or long-lasting distress, a real counsellor is always better — I will point you to helplines whenever needed.',
        'मैं सुखी हूँ — DailyBodh Astro में बना निःशुल्क, ऑफलाइन आत्म-चिंतन साथी। मैं किसी सर्वर पर चलने वाला चैटबॉट या चिकित्सक नहीं हूँ: आपके शब्द कहीं नहीं भेजे जाते। मैं आपकी सुखी रिपोर्ट (चंद्र राशि, प्रेम-भाषा, वर्तमान दशा और 5 वर्षीय योजना) को कालजयी उपचार व संवाद अभ्यासों से जोड़कर भावनाएँ समझने, सीमाएँ बनाने, बचपन के घाव भरने और स्पष्ट बोलने में मदद करता/करती हूँ। गहरे या लंबे समय तक चलने वाले कष्ट में सच्चा परामर्शदाता हमेशा बेहतर है — ज़रूरत पर मैं हेल्पलाइन भी बताऊँगा/बताऊँगी।'
      ),
      tryAsking: chips(lang, ['calm', 'selflove', 'talk']),
    };
  }

  // 3.6) Explicit chart / report questions — answered early so they are not
  //      misread as emotional or relationship messages.
  const chartWords = [
    'report', 'kundli', 'kundali', 'horoscope', 'rashi', 'nakshatra', 'dasha', 'antardasha',
    'transit', 'sade sati', 'manglik', 'my chart', 'कुंडली', 'रिपोर्ट', 'राशि', 'नक्षत्र', 'दशा',
    'गोचर', 'साढ़े साती', 'मांगलिक', 'राशिफल', 'भविष्यफल', 'કુંડળી', 'રિપોર્ટ', 'રાશિ', 'દશા', 'ભવિષ્ય',
  ];
  if (hasWord(text, chartWords)) {
    if (!r) {
      return {
        text: L(
          lang,
          'I would love to read it with you — right now I do not have your chart in this chat. Open the "5-Year Report" tab above, enter your date of birth, time and place, and tap "Generate my free 5-year report". Once it is generated, come back here and ask me about your year, love life or career; I will use your actual Moon sign, dasha and roadmap. Until then, I am still here to listen.',
          'मैं इसे आपके साथ पढ़ना चाहूँगा/चाहूँगी — अभी इस चैट में आपकी कुंडली नहीं है। ऊपर "5 वर्षीय रिपोर्ट" टैब खोलें, जन्म तिथि, समय और स्थान भरें, और "मेरी निःशुल्क 5 वर्षीय रिपोर्ट बनाएँ" दबाएँ। रिपोर्ट बनने के बाद यहाँ लौटकर वर्ष, प्रेम या करियर के बारे में पूछें; मैं आपकी वास्तविक चंद्र राशि, दशा और रोडमैप का उपयोग करूँगा/करूँगी। तब तक भी मैं आपकी बात सुनने के लिए यहाँ हूँ।'
        ),
        tryAsking: chips(lang, ['calm', 'selflove', 'heal']),
      };
    }
    const yp = currentYearPlan(ctx);
    const loveFocus = hasWord(text, ['love', 'relationship', 'partner', 'marriage', 'married', 'प्रेम', 'प्यार', 'रिश्ता', 'रिश्ते', 'शादी', 'विवाह', 'પ્રેમ', 'સાથી', 'લગ્ન']);
    const careerFocus = hasWord(text, ['career', 'work', 'job', 'money', 'finance', 'business', 'करियर', 'काम', 'नौकरी', 'पैसा', 'धन', 'व्यवसाय', 'નોકરી', 'પૈસા']);
    if (loveFocus) {
      return {
        text: L(
          lang,
          `Here is your Heart Map, ${firstName(ctx)}: ${r.heart.headline.en}. ${r.heart.venusLove.en} Your primary love language is ${r.heart.loveLanguage.primaryName.en}, with ${r.heart.loveLanguage.secondaryName.en} close second — ${r.heart.loveLanguage.essence.en} What you need most: ${r.heart.loveLanguage.need.en} Partnership karma: ${r.heart.seventhHouse.analysis.en} ${r.heart.currentLoveChapter.en} ${yp ? `For ${yp.label}: ${yp.love.en}` : ''} Remember, this is a mirror for reflection, not a fixed verdict.`,
          `यह आपका हृदय मानचित्र है, ${firstName(ctx)}: ${r.heart.headline.hi}। ${r.heart.venusLove.hi} आपकी प्रमुख प्रेम-भाषा ${r.heart.loveLanguage.primaryName.hi} है और ${r.heart.loveLanguage.secondaryName.hi} उसके बाद — ${r.heart.loveLanguage.essence.hi} आपको सबसे अधिक क्या चाहिए: ${r.heart.loveLanguage.need.hi} साझेदारी कर्म: ${r.heart.seventhHouse.analysis.hi} ${r.heart.currentLoveChapter.hi} ${yp ? `${yp.label} के लिए: ${yp.love.hi}` : ''} याद रखें, यह चिंतन का दर्पण है, अंतिम फ़ैसला नहीं।`
        ),
        practices: [
          L(lang, `This year's key action: ${yp ? yp.increase[0].en : r.purpose.studyAdvice.en}`, `इस वर्ष का मुख्य कर्म: ${yp ? yp.increase[0].hi : r.purpose.studyAdvice.hi}`),
          L(lang, `Say this to your partner: ${r.heart.loveLanguage.ask.en}`, `साथी से यह कहें: ${r.heart.loveLanguage.ask.hi}`),
        ],
        tryAsking: chips(lang, ['talk', 'boundary', 'selflove']),
      };
    }
    if (careerFocus) {
      return {
        text: L(
          lang,
          `Here is your Purpose & Career Map, ${firstName(ctx)}: ${r.purpose.analysis.en} ${r.purpose.purposeSentence.en} Fields that suit your chart: ${r.purpose.careerFields.map((f) => f.en).join(', ')}. ${r.purpose.wealthNote.en} ${r.purpose.studyAdvice.en} ${yp ? `For ${yp.label}: ${yp.career.en}` : ''} Remember, this is a mirror for reflection, not a fixed verdict — your effort shapes the year.`,
          `यह आपका उद्देश्य व करियर मानचित्र है, ${firstName(ctx)}: ${r.purpose.analysis.hi} ${r.purpose.purposeSentence.hi} आपकी कुंडली के अनुकूल क्षेत्र: ${r.purpose.careerFields.map((f) => f.hi).join(', ')}। ${r.purpose.wealthNote.hi} ${r.purpose.studyAdvice.hi} ${yp ? `${yp.label} के लिए: ${yp.career.hi}` : ''} याद रखें, यह चिंतन का दर्पण है, अंतिम फ़ैसला नहीं — वर्ष को आपका प्रयास आकार देता है।`
        ),
        practices: [
          L(lang, `This year's key action: ${yp ? yp.increase[0].en : r.purpose.careerFields[0].en}`, `इस वर्ष का मुख्य कर्म: ${yp ? yp.increase[0].hi : r.purpose.careerFields[0].hi}`),
          L(lang, `This year's reminder: ${yp ? yp.avoid[0].en : r.purpose.studyAdvice.en}`, `इस वर्ष की सावधानी: ${yp ? yp.avoid[0].hi : r.purpose.studyAdvice.hi}`),
        ],
        tryAsking: chips(lang, ['meaning', 'calm', 'boundary']),
      };
    }
    return {
      text: L(
        lang,
        `Here is what your chart says, ${firstName(ctx)}: you have a ${r.birth.moonRashi.en} Moon in ${r.birth.nakshatra.en}, and you are in ${r.birth.currentDasha.en}. ${r.snapshot.oneLine.en} ${yp ? `For ${yp.label}, your roadmap theme is "${yp.theme.en}" with a transit strength of ${yp.transitStrength}/10 and overall outcome ${yp.outcomeScore}/10. ${yp.summary.en} Focus phrase: "${yp.focusPhrase.en}"` : ''} Remember, this is a mirror for reflection, not a fixed verdict — your choices shape the year.`,
        `आपकी कुंडली कहती है, ${firstName(ctx)}: आपकी ${r.birth.moonRashi.hi} राशि और ${r.birth.nakshatra.hi} नक्षत्र है, और आप ${r.birth.currentDasha.hi} में हैं। ${r.snapshot.oneLine.hi} ${yp ? `${yp.label} के लिए आपकी रोडमैप थीम "${yp.theme.hi}" है, गोचर बल ${yp.transitStrength}/10 और कुल वर्ष फल ${yp.outcomeScore}/10। ${yp.summary.hi} फोकस वाक्य: "${yp.focusPhrase.hi}"` : ''} याद रखें, यह चिंतन का दर्पण है, अंतिम फ़ैसला नहीं — वर्ष को आपके चुनाव आकार देते हैं।`
      ),
      practices: yp
        ? [
            L(lang, `This year's key action: ${yp.increase[0].en}`, `इस वर्ष का मुख्य कर्म: ${yp.increase[0].hi}`),
            L(lang, `This year's reminder: ${yp.avoid[0].en}`, `इस वर्ष की सावधानी: ${yp.avoid[0].hi}`),
          ]
        : undefined,
      tryAsking: chips(lang, ['heal', 'love', 'career']),
    };
  }

  // 3.5) Simple "help me calm down" request
  if (hasWord(text, ['calm down', 'calm me', 'help me calm', 'want to relax', 'cannot relax', "can't relax", 'shaant hona', 'शांत होना', 'शांत कर', 'शांत होने', 'શાંત થવું', 'શાંત કર'])) {
    return {
      text: L(
        lang,
        `${namePrefix}let us slow everything down for two minutes. You do not have to solve anything right now — only let your body feel a little safer. Sit down, drop your shoulders, and follow the breath. If your mind wanders, that is completely fine; gently come back to the next exhale.`,
        `${namePrefix}चलिए दो मिनट के लिए सब कुछ धीमा करते हैं। अभी कुछ सुलझाने की ज़रूरत नहीं — बस शरीर को थोड़ा सुरक्षित महसूस करने दें। बैठ जाइए, कंधे ढीले छोड़िए और साँस का पीछा कीजिए। मन भटके तो बिल्कुल ठीक है; कोमलता से अगले निःश्वास पर लौट आइए।`
      ),
      practices: [
        L(lang, 'Long exhale: breathe in for 4, out for 6–8. Repeat 8 rounds — the long exhale is the brake pedal of your nervous system.', 'लंबा निःश्वास: 4 में अंदर, 6–8 में बाहर। 8 बार दोहराएँ — लंबा निःश्वास तंत्रिका तंत्र का ब्रेक है।'),
        L(lang, '5-4-3-2-1 grounding: 5 things you see, 4 you feel, 3 you hear, 2 you smell, 1 you taste.', '5-4-3-2-1 स्थिरता: दिखती 5 चीज़ें, महसूस होती 4, सुनाई देती 3, सूँघी जा सकने वाली 2, चखी जा सकने वाली 1।'),
        L(lang, 'Unclench your jaw, drop your tongue from the roof of your mouth, and press your feet into the floor.', 'जबड़ा ढीला छोड़ें, जीभ तालु से हटाएँ और पैरों को ज़मीन पर दबाएँ।'),
        L(lang, 'Sip warm water slowly and step away from the screen for five minutes.', 'गुनगुना पानी धीरे-धीरे पिएँ और पाँच मिनट स्क्रीन से दूर हटें।'),
      ],
      tryAsking: chips(lang, ['heal', 'sleep', 'selflove']),
    };
  }

  // 4) Panic / acute overwhelm → grounding
  if (
    hasWord(text, ['panic', 'panic attack', 'cant breathe', "can't breathe", 'cannot breathe', 'heart racing', 'heart is racing', 'shaking', 'chest tight', 'chest is tight', 'freaking out', 'breakdown', 'overwhelmed', 'ghabrahat', 'घबराहट', 'साँस नहीं', 'दिल तेज़', 'काँप', 'छाती में', 'ગભરાટ']) ||
    hasWord(text, ['anxiety attack'])
  ) {
    return {
      text: L(
        lang,
        `I hear you — your body has gone into fight-or-flight and it feels frightening, but this wave will pass. You are safe in this moment. Let us bring your nervous system down first, one slow breath at a time. ${namePrefix ? namePrefix + 'you are' : 'You are'} not dying and you are not going crazy — it is a surge of stress chemicals, and it peaks and falls.`,
        `मैं समझ रहा/रही हूँ — आपका शरीर लड़ो-या-भागो की स्थिति में आ गया है और यह डरावना लगता है, पर यह लहर बीत जाएगी। इस पल आप सुरक्षित हैं। पहले तंत्रिका तंत्र को शांत करें, एक-एक धीमी साँस के साथ। ${namePrefix}आप मर नहीं रहे और पागल नहीं हो रहे — यह तनाव-रसायनों का उछाल है, जो चढ़ता है और उतरता है।`
      ),
      practices: [
        L(lang, '5-4-3-2-1: name 5 things you see, 4 you can touch, 3 you hear, 2 you smell, 1 you taste.', '5-4-3-2-1: सामने दिखती 5 चीज़ें, छू सकने वाली 4, सुनाई देती 3, सूँघ सकने वाली 2, चख सकने वाली 1 — नाम लें।'),
        L(lang, 'Box breath: in 4, hold 4, out 4, hold 4 — six rounds, shoulders soft.', 'बॉक्स श्वास: 4 में अंदर, 4 रोकें, 4 में बाहर, 4 रोकें — छह चक्र, कंधे ढीले।'),
        L(lang, 'Slow exhale: breathe in 4, out 6–8. A longer exhale tells the heart it is safe.', 'लंबी साँस छोड़ें: 4 में अंदर, 6–8 में बाहर। लंबा निःश्वास हृदय को सुरक्षा का संकेत देता है।',),
        L(lang, 'Press your feet into the floor and splash cool water on your face or wrists.', 'पैरों को ज़मीन पर दबाएँ और चेहरे या कलाइयों पर ठंडा पानी डालें।'),
      ],
      tryAsking: chips(lang, ['calm', 'sleep']),
    };
  }

  // 5) Boundaries / people-pleasing
  if (
    hasWord(text, ['boundary', 'boundaries', 'say no', 'saying no', 'cant say no', "can't say no", 'cannot say no', 'people pleaser', 'people pleasing', 'people-pleasing', 'taken for granted', 'take advantage of me', 'cannot refuse', 'always say yes', 'ना कह', 'ना नहीं कह', 'मना नहीं कर', 'मना कर', 'सीमा', 'लोग बोलते', 'फ़र्ज़', 'બંધન', 'ના નહીં કહી શકતા', 'ના નહીં કહી શકતી', 'ના કહેવું'])
  ) {
    return {
      text: L(
        lang,
        `${namePrefix}saying no is not being selfish — it is telling the truth about your limits before resentment starts speaking for you. People who love a healthy version of you can handle a kind, clear "no". Start with a small boundary this week, not the biggest one. And notice: the guilt you feel after saying no is often just an old learning, not proof you did something wrong.`,
        `${namePrefix}ना कहना स्वार्थ नहीं है — यह आपकी सीमा के बारे में सच बोलना है, इससे पहले कि नाराज़गी आपकी ओर से बोलने लगे। जो लोग आपके स्वस्थ रूप से प्रेम करते हैं, वे दयालु और स्पष्ट "ना" सँभाल सकते हैं। इस सप्ताह सबसे बड़ी सीमा नहीं, एक छोटी सीमा से शुरू करें। और ध्यान दें: ना कहने के बाद का अपराधबोध अक्सर पुरानी सीख है, इसका प्रमाण नहीं कि आपने कुछ गलत किया।`
      ),
      practices: [
        L(lang, 'Script: "I care about you, and I cannot do this right now. I can help with ___ instead."', 'वाक्य: "मैं आपकी परवाह करता/करती हूँ, और अभी यह नहीं कर सकता/सकती। इसके बदले ___ में मदद कर सकता/सकती हूँ।"'),
        L(lang, 'Buy time before every yes: "Let me check and tell you by tonight."', 'हर हाँ से पहले समय लें: "मैं देखकर आज रात तक बता दूँगा/दूँगी।"'),
        L(lang, 'This week say one small "no" — a plan you do not want, a favour you cannot carry.', 'इस सप्ताह एक छोटा "ना" कहें — ऐसी योजना या मदद जो आप नहीं उठा सकते।'),
        L(lang, 'Ask yourself: "Whose disappointment am I more afraid of than my own exhaustion?" Write the answer.', 'स्वयं से पूछें: "मैं अपनी थकान से अधिक किसकी निराशा से डरता/डरती हूँ?" उत्तर लिखें।'),
      ],
      tryAsking: chips(lang, ['talk', 'selflove', 'innerchild']),
    };
  }

  // 6) Childhood / inner child / parents
  if (
    hasWord(text, ['childhood', 'inner child', 'inner-child', 'इनर-चाइल्ड', 'इनर चाइल्ड', 'भीतर का बच्चा', 'भीतर के बच्चे', 'आंतरिक बच्चा', 'as a child', 'when i was a kid', 'my parents', 'my father', 'my mother', 'my dad', 'my mom', 'my mum', 'trauma', 'traumatic', 'childhood wounds', 'hit me', 'beat me', 'ignored me', 'abandoned me', 'never loved me', 'bacpan', 'बचपन', 'माता-पिता', 'पिता', 'मां', 'माँ', 'पापा', 'मम्मी', 'बचपन के घाव', 'બાળપણ', 'માતા-પિતા', 'બાળપણના ઘા'])
  ) {
    const prompt = r?.healing.innerChild[0];
    return {
      text: L(
        lang,
        `${namePrefix}thank you for trusting me with something this tender. What happened to you as a child was not your fault, and the fact that you still feel it does not mean you are weak — it means you were not given what every child needs: safety, being believed, and a voice. Healing does not require you to confront anyone today. It starts with your adult self turning toward little-you and saying: "I see you. I am here now. I will take care of you." ${r ? r.healing.theme.en : ''}`,
        `${namePrefix}इतनी कोमल बात मुझे सौंपने के लिए धन्यवाद। बचपन में आपके साथ जो हुआ, वह आपकी गलती नहीं थी, और आज भी उसका दर्द होना कमज़ोरी नहीं — इसका अर्थ है कि आपको वह नहीं मिला जो हर बच्चे को चाहिए: सुरक्षा, विश्वास और आवाज़। उपचार के लिए आज किसी से टकराव ज़रूरी नहीं। यह तब शुरू होता है जब आपका वयस्क स्वयं छोटे-आप की ओर मुड़कर कहे: "मैं तुम्हें देखता/देखती हूँ। मैं अब यहाँ हूँ। मैं तुम्हारा ध्यान रखूँगा/रखूँगी।" ${r ? r.healing.theme.hi : ''}`
      ),
      practices: [
        prompt
          ? L(lang, `Prompt: ${prompt.prompt.en} — ${prompt.practice.en}`, `प्रश्न: ${prompt.prompt.hi} — ${prompt.practice.hi}`)
          : L(lang, 'Write a short letter to little-you, ending with: "I am here now. I will take care of you."', 'छोटे-आप को छोटा पत्र लिखें, अंत में: "मैं अब यहाँ हूँ। मैं तुम्हारा ध्यान रखूँगा/रखूँगी।"'),
        L(lang, 'When an old fear rises, put a hand on your heart: "This is an old feeling, not today\'s danger."', 'पुराना भय उठे तो हृदय पर हाथ रखें: "यह पुरानी भावना है, आज का ख़तरा नहीं।"'),
        L(lang, 'Do one ten-minute playful thing you loved as a child this week — imperfectly.', 'इस सप्ताह बचपन की एक पसंदीदा चीज़ दस मिनट, बिना पूर्णता के करें।'),
      ],
      helpline: true,
      tryAsking: chips(lang, ['heal', 'selflove', 'boundary']),
    };
  }

  // 7) Relationship — sub-intents
  const relWords = ['relationship', 'partner', 'boyfriend', 'girlfriend', 'husband', 'wife', 'fiance', 'fiancé', 'marriage', 'married', 'breakup', 'broke up', 'broken up', 'divorce', 'my ex', 'crush', 'dating', 'single', 'love life', 'soulmate', 'he left me', 'she left me', 'cheated', 'cheating', 'affair', 'रिश्ता', 'रिश्ते', 'रिश्तों', 'प्रेम में', 'प्यार में', 'प्यार कब', 'प्रेम कब', 'प्रेम के बारे', 'प्यार के बारे', 'साथी', 'पति', 'पत्नी', 'बॉयफ्रेंड', 'गर्लफ्रेंड', 'मंगेतर', 'शादी', 'ब्रेकअप', 'तलाक', 'पूर्व', 'धोखा', 'साथ छोड़', 'રિશ્તો', 'પ્રેમ', 'પતિ', 'પત્ની', 'બ્રેકઅપ'];
  if (hasWord(text, relWords)) {
    const langPrimary = r ? r.heart.loveLanguage.primaryName : null;
    const isBreakup = hasWord(text, ['breakup', 'broke up', 'broken up', 'divorce', 'left me', 'dumped', 'my ex', 'separated', 'ब्रेकअप', 'तलाक', 'छोड़ गया', 'छोड़ गई', 'अलग हो', 'બ્રેકઅપ']);
    const isTrust = hasWord(text, ['cheated', 'cheating', 'affair', 'lied', 'lying', 'betray', 'trust', 'secret', 'hiding', 'धोखा', 'झूठ', 'विश्वास', 'છેતરપિંડી']);
    const isDistant = hasWord(text, ['distant', 'ignoring me', 'ignores me', 'cold', 'not replying', 'not responding', 'no time for me', 'busy', 'dry text', 'doesn\'t talk', 'does not talk', 'not talking', 'दूर', 'ठंडा', 'जवाब नहीं', 'समय नहीं', 'बात नहीं', 'दૂર', 'જવાબ નથી']);
    const isLonging = hasWord(text, ['single', 'crush', 'when will i get', 'not getting any', 'no one loves me', 'nobody loves me', 'want love', 'find love', 'सिंगल', 'क्रश', 'प्यार कब', 'कोई पसंद नहीं']);

    if (isBreakup) {
      return {
        text: L(
          lang,
          `${namePrefix}I am sorry — a breakup is a real loss, and grieving it does not mean you are weak or "too much". Your mind may keep replaying the last conversations because it is trying to make sense of the pain. You do not need to decide anything about the future today; today only needs to be survived gently. ${langPrimary ? `Your love language is ${langPrimary.en}, so grief will hit hardest where you felt most seen — give that care to yourself now.` : ''}`,
          `${namePrefix}मुझे खेद है — ब्रेकअप एक वास्तविक क्षति है, और उसका शोक करना कमज़ोरी या "बहुत ज़्यादा" होना नहीं। मन पिछली बातचीत को बार-बार दोहराता है क्योंकि वह दर्द को समझना चाहता है। आज भविष्य के बारे में कुछ तय करने की ज़रूरत नहीं; आज को केवल कोमलता से पार करना है। ${langPrimary ? `आपकी प्रेम-भाषा ${langPrimary.hi} है, इसलिए जहाँ आपने स्वयं को सबसे अधिक देखा हुआ महसूस किया, वहाँ चोट गहरी लगेगी — वह देखभाल अब स्वयं को दें।` : ''}`
        ),
        practices: [
          L(lang, 'No-contact for 30 days where possible — not to punish anyone, but to let your nervous system settle.', 'जहाँ संभव हो 30 दिन का नो-कॉन्टैक्ट रखें — किसी को सज़ा देने के लिए नहीं, अपने तंत्रिका तंत्र को शांत होने के लिए।'),
          L(lang, 'Write the unsent letter — everything you wish you had said — then keep it in a drawer.', 'बिना भेजा पत्र लिखें — जो कहना चाहते थे सब — फिर उसे दराज़ में रखें।'),
          L(lang, 'Each day do one "return to life" act: a walk, a call to a friend, cooking one good meal.', 'हर दिन जीवन की ओर एक कदम: सैर, मित्र को कॉल, एक अच्छा भोजन।'),
          L(lang, 'Do not make permanent conclusions about yourself at 2 a.m. Grief speaks loudest at night.', 'रात 2 बजे स्वयं के बारे में स्थायी निष्कर्ष न निकालें। शोक रात में सबसे तेज़ बोलता है।'),
        ],
        helpline: true,
        tryAsking: chips(lang, ['selflove', 'heal', 'sleep']),
      };
    }
    if (isTrust) {
      return {
        text: L(
          lang,
          `${namePrefix}when trust is shaken, the pain is real — and so is the confusion. Before deciding whether to stay or leave, separate two questions: "What actually happened?" and "What do I need to feel safe again — and is the other person genuinely willing to build it?" Checking phones or replaying scenes is your mind trying to feel safe; it rarely gives the calm you want. You are allowed to ask for transparency, time and consistent actions — and you are allowed to leave if those do not come.`,
          `${namePrefix}जब विश्वास हिलता है तो दर्द सच्चा होता है — और उलझन भी। रुकने या जाने का निर्णय लेने से पहले दो प्रश्न अलग करें: "वास्तव में हुआ क्या?" और "फिर से सुरक्षित महसूस करने के लिए मुझे क्या चाहिए — और क्या सामने वाला सच में इसे बनाने को तैयार है?" फ़ोन जाँचना या दृश्य दोहराना मन की सुरक्षा की कोशिश है; इससे वह शांति शायद ही मिलती है। आप पारदर्शिता, समय और निरंतर कर्म माँग सकते हैं — और यदि वे न मिलें तो जाने का निर्णय भी आपका अधिकार है।`
        ),
        practices: [
          L(lang, 'Use one calm sentence: "I need to know the truth, and after that I need actions, not promises."', 'एक शांत वाक्य कहें: "मुझे सच जानना है, और उसके बाद वादे नहीं, कर्म चाहिए।"'),
          L(lang, 'Give yourself a 48-hour pause before any final decision; write what you want in a journal first.', 'अंतिम निर्णय से पहले 48 घंटे रुकें; पहले डायरी में लिखें कि आप क्या चाहते हैं।'),
          L(lang, 'Talk to one wise person outside the relationship — secrecy keeps shame alive.', 'रिश्ते से बाहर एक समझदार व्यक्ति से बात करें — गोपनीयता शर्म को जीवित रखती है।'),
        ],
        helpline: true,
        tryAsking: chips(lang, ['boundary', 'talk', 'selflove']),
      };
    }
    if (isLonging) {
      const yearPlan = currentYearPlan(ctx);
      return {
        text: L(
          lang,
          `${namePrefix}wanting love is human, not needy. The wait feels long especially when it seems everyone else has found someone. Your job is not to become "worthy" of love — you already are — but to become available to the right kind of connection: clear about your needs, honest about your boundaries, and gentle with yourself while you wait. ${yearPlan ? `Your ${yearPlan.label} roadmap says: "${yearPlan.love.en}" ${yearPlan.focusPhrase.en}` : 'Say yes to one new social space this month — classes, groups or community service are better than dating apps for a steady bond.'}`,
          `${namePrefix}प्रेम की चाह मानवीय है, लाचारी नहीं। प्रतीक्षा लंबी लगती है, खासकर जब लगे कि सबको कोई मिल गया है। आपका काम प्रेम के "योग्य" बनना नहीं — आप पहले से हैं — बल्कि सही प्रकार के जुड़ाव के लिए उपलब्ध होना है: अपनी आवश्यकताओं में स्पष्ट, सीमाओं में ईमानदार, और प्रतीक्षा में स्वयं के प्रति कोमल। ${yearPlan ? `आपकी ${yearPlan.label} रोडमैप कहती है: "${yearPlan.love.hi}" ${yearPlan.focusPhrase.hi}` : 'इस माह एक नए सामाजिक स्थान को हाँ कहें — स्थिर बंधन के लिए कक्षाएँ, समूह या सामुदायिक सेवा डेटिंग ऐप्स से बेहतर हैं।'}`
        ),
        practices: [
          L(lang, 'Write the five qualities that truly matter to you in a partner — values, not looks.', 'साथी में सच में मायने रखने वाली पाँच बातें लिखें — दिखावट नहीं, मूल्य।'),
          L(lang, 'Say yes to one new social space this month where you meet people repeatedly.', 'इस माह एक नए सामाजिक स्थान को हाँ कहें जहाँ लोग बार-बार मिलते हों।'),
          L(lang, 'Give yourself the love you are waiting for: one kind date with yourself every week.', 'जिस प्रेम की प्रतीक्षा है वह पहले स्वयं को दें: हर सप्ताह स्वयं के साथ एक सुंदर समय।'),
        ],
        tryAsking: chips(lang, ['meaning', 'selflove', 'heal']),
      };
    }
    // Default: distant / general relationship
    return {
      text: L(
        lang,
        `${namePrefix}${isDistant ? 'distance in a relationship feels louder than words — your mind fills the silence with worst-case stories.' : 'relationships hurt most when we feel unseen, and they heal when two people feel safe enough to speak honestly.'} Before you confront anyone, slow down and ask: "Am I reacting to today\'s event or to an old fear of being left?" Both are valid, but they need different conversations. ${langPrimary ? `You feel most loved through ${langPrimary.en} — tell your partner that specifically; most people love in their own language and miss yours.` : ''}`,
        `${namePrefix}${isDistant ? 'रिश्ते की दूरी शब्दों से तेज़ सुनाई देती है — मन खामोशी को सबसे बुरी कहानियों से भर देता है।' : 'रिश्ते तब सबसे अधिक चुभते हैं जब हम अनदेखा महसूस करते हैं, और तब भरते हैं जब दो लोग ईमानदारी से बोलने लायक सुरक्षित महसूस करते हैं।'} किसी से बात करने से पहले रुकें और पूछें: "मैं आज की घटना पर प्रतिक्रिया दे रहा/रही हूँ या छोड़े जाने के पुराने भय पर?" दोनों वैध हैं, पर उनकी बातचीत अलग होती है। ${langPrimary ? `आप ${langPrimary.hi} से सबसे अधिक प्रेम महसूस करते हैं — यह स्पष्ट रूप से साथी को बताएँ; लोग अपनी भाषा में प्रेम करते हैं और आपकी भाषा चूक जाते हैं।` : ''}`
      ),
      practices: [
        L(lang, `Check-in script: "${COMM_SCRIPTS[6].script.en}"`, `पूछने का तरीका: "${COMM_SCRIPTS[6].script.hi}"`),
        L(lang, 'Use the formula: "When ___ happened, I felt ___. What I need is ___. Would you be willing to ___?"', 'सूत्र अपनाएँ: "जब ___ हुआ, मुझे ___ महसूस हुआ। मुझे ___ चाहिए। क्या आप ___ कर सकेंगे?"'),
        L(lang, 'Ask one genuine question about their inner world today and listen without fixing.', 'आज साथी से उनके मन की एक सच्ची बात पूछें और बिना सुधारे सुनें।'),
        L(lang, 'Say one specific appreciation daily for the next seven days and watch what shifts.', 'अगले सात दिन रोज़ एक विशिष्ट प्रशंसा कहें और बदलाव देखें।'),
      ],
      tryAsking: chips(lang, ['talk', 'boundary', 'love']),
    };
  }

  // 8) Anger
  if (hasWord(text, ['angry', 'anger', 'rage', 'furious', 'irritated', 'frustrated', 'frustration', 'gussa', 'गुस्सा', 'क्रोध', 'नाराज़गी', 'ગુસ્સો'])) {
    return {
      text: L(
        lang,
        `${namePrefix}anger is not a bad emotion — it is a guard dog standing in front of something that matters to you: a boundary crossed, a value disrespected, or an old wound touched. The goal is not to swallow it, but to hear its message and choose your response. Fire cooled by one breath becomes strength; fire thrown becomes regret. And anger often hides hurt underneath — ask yourself: "What am I actually hurt about?"`,
        `${namePrefix}क्रोध बुरी भावना नहीं है — यह उस चीज़ की रक्षा करने वाला प्रहरी है जो आपके लिए महत्वपूर्ण है: टूटी सीमा, अनादरित मूल्य या छुआ पुराना घाव। उद्देश्य इसे निगलना नहीं, बल्कि इसका संदेश सुनकर उत्तर चुनना है। एक साँस से ठंडी हुई अग्नि शक्ति बनती है; फेंकी गई अग्नि पछतावा। और क्रोध के नीचे अक्सर चोट छिपी होती है — पूछें: "मैं वास्तव में किस बात से आहत हूँ?"`
      ),
      practices: [
        L(lang, 'Physical release first: 20 fast steps, 10 slow breaths, or squeeze a pillow for 30 seconds.', 'पहले शारीरिक निकास: 20 तेज़ कदम, 10 धीमी साँसें, या 30 सेकंड तक तकिया दबाएँ।'),
        L(lang, 'Do not send the message for 20 minutes. Write it in notes instead, then reread.', '20 मिनट तक संदेश न भेजें। उसे नोट्स में लिखें, फिर दोबारा पढ़ें।'),
        L(lang, 'Complete the sentence on paper: "I am angry because I needed ___ and instead got ___."', 'कागज़ पर वाक्य पूरा करें: "मुझे गुस्सा है क्योंकि मुझे ___ चाहिए था और मिला ___।"'),
        L(lang, 'Later, say the boundary calmly: "I will not continue this conversation while voices are raised."', 'बाद में शांति से सीमा कहें: "आवाज़ें ऊँची होने पर मैं यह बातचीत जारी नहीं रखूँगा/रखूँगी।"'),
      ],
      tryAsking: chips(lang, ['calm', 'talk', 'boundary']),
    };
  }

  // 9) Healing / self-love plan (explicit)
  if (
    hasWord(text, ['self love', 'self-love', 'selflove', 'heal myself', 'healing', 'heal me', 'help me heal', 'love myself', 'khud se pyar', 'khud se pyaar', 'स्वयं से प्रेम', 'खुद से प्यार', 'खुद से प्रेम', 'खुद को प्यार', 'उपचार', 'स्वयं को ठीक', 'સ્વયંને પ્રેમ', 'સાજા થવું']) ||
    hasWord(text, ['heal'])
  ) {
    const inner = r?.healing.innerChild[0];
    return {
      text: L(
        lang,
        `${namePrefix}healing is not becoming a new person — it is coming home to yourself piece by piece. It happens in small, repeatable acts of honesty and kindness, not in one big breakthrough. Start with these three gentle anchors today; consistency matters more than intensity. ${r ? r.healing.theme.en : 'You are allowed to take up space, to rest without earning it, and to speak kindly to yourself even before you fully believe it.'}`,
        `${namePrefix}उपचार कोई नया व्यक्ति बनना नहीं — टुकड़े-टुकड़े स्वयं तक लौटना है। यह एक बड़ी सिद्धि में नहीं, रोज़ दोहराए जाने वाले छोटे ईमानदार और दयालु कामों में होता है। आज इन तीन कोमल आधारों से शुरू करें; निरंतरता तीव्रता से अधिक मायने रखती है। ${r ? r.healing.theme.hi : 'आपके पास जगह लेने का, बिना कमाए आराम करने का, और पूरी तरह विश्वास होने से पहले भी स्वयं से कोमलता से बोलने का अधिकार है।'}`
      ),
      practices: [
        ...(r ? r.healing.selfLove.slice(0, 2).map((s) => L(lang, s.en, s.hi)) : [
          L(lang, 'Speak to yourself in the second person: "You worked hard today, and you deserve rest."', 'स्वयं से "तुम" कहकर बात करें: "तुमने आज मेहनत की, और तुम आराम के हक़दार हो।"'),
          L(lang, 'Write an "I did this" list of three things you handled today.', 'आज संभाली तीन चीज़ों की "मैंने यह किया" सूची लिखें।'),
        ]),
        inner
          ? L(lang, inner.practice.en, inner.practice.hi)
          : L(lang, 'Keep one "sacred hour" a week that belongs only to you.', 'सप्ताह में एक "पवित्र घंटा" केवल अपने लिए रखें।'),
        ...(r ? [r.healing.breathing[0]].map((b) => L(lang, `${b.name.en}: ${b.how.en}`, `${b.name.hi}: ${b.how.hi}`)) : [
          L(lang, 'Box breathing: in 4, hold 4, out 4, hold 4 — six rounds.', 'बॉक्स श्वास: 4 अंदर, 4 रोकें, 4 बाहर, 4 रोकें — छह चक्र।'),
        ]),
      ],
      tryAsking: chips(lang, ['innerchild', 'selflove', 'heal']),
    };
  }

  // 10) Self-worth / self-criticism / comparison
  if (
    hasWord(text, ['not good enough', 'not enough', 'hate myself', 'hate my', 'worthless', 'useless', 'failure', 'failed', 'loser', 'ugly', 'stupid', 'hard on myself', 'self doubt', 'self-doubt', 'low confidence', 'no confidence', 'confidence', 'compare', 'comparing', 'comparison', 'jealous', 'jealousy', 'everyone is doing better', 'behind everyone', 'imposter', 'मैं अच्छा नहीं', 'अच्छी नहीं', 'खुद से नफरत', 'बेकार', 'असफल', 'कमज़ोर', 'आत्मविश्वास', 'तुलना', 'जलन', 'अपूर्ण', 'हीन', 'कठोर', 'स्वयं को कम', 'આત્મવિશ્વાસ', 'તુલના', 'નકામું'])
  ) {
    return {
      text: L(
        lang,
        `${namePrefix}that inner voice criticising you is not the truth — it is usually the voice of an old fear or someone whose approval you once needed. You would never say those words to a friend; you do not have to say them to yourself either. Comparison is especially cruel because you compare your behind-the-scenes with everyone else's highlight reel. Your only real competition is the you of yesterday. ${personalMoonNote(ctx)}`,
        `${namePrefix}वह भीतर की आलोचक आवाज़ सच नहीं है — यह अक्सर किसी पुराने भय या ऐसे व्यक्ति की आवाज़ है जिसकी स्वीकृति आपको कभी चाहिए थी। जो शब्द आप किसी मित्र से कभी नहीं कहते, वे स्वयं से कहने की ज़रूरत नहीं। तुलना विशेष रूप से क्रूर है क्योंकि आप अपने पर्दे के पीछे को दूसरों की सजी हुई झलक से तुलना करते हैं। आपकी असली प्रतिस्पर्धा केवल कल वाले आप से है। ${personalMoonNote(ctx)}`
      ),
      practices: [
        L(lang, 'The friend test: what would you say to your dearest friend in this exact situation? Say that to yourself, out loud.', 'मित्र-परीक्षण: इसी स्थिति में आप अपने प्रिय मित्र से क्या कहते? वही स्वयं से, ज़ोर से कहें।'),
        L(lang, 'Write three things you did this week that took courage — however small.', 'इस सप्ताह साहस से किए तीन काम लिखें — चाहे कितने भी छोटे हों।'),
        L(lang, 'Take a 24-hour break from the feed or person that triggers comparison.', 'जो फ़ीड या व्यक्ति तुलना भड़काता है, उससे 24 घंटे का विराम लें।'),
        L(lang, 'Replace "I am not enough" with "I am still learning, and I am allowed to be a work in progress."', '"मैं पर्याप्त नहीं हूँ" को बदलें: "मैं अभी सीख रहा/रही हूँ, और मुझे बनते रहने का अधिकार है।"'),
      ],
      tryAsking: chips(lang, ['selflove', 'innerchild', 'heal']),
    };
  }

  // 11) Loneliness
  if (hasWord(text, ['lonely', 'loneliness', 'alone', 'no friends', 'no one to talk', 'nobody to talk', 'no one cares', 'nobody cares', 'left out', 'isolated', 'अकेला', 'अकेली', 'अकेलापन', 'तन्हा', 'कोई नहीं', 'अकेले', 'એકલું', 'એકલી', 'એકલાપણું'])) {
    return {
      text: L(
        lang,
        `${namePrefix}loneliness is painful, and it is also a signal — not proof that something is wrong with you, but that your heart is asking for real connection. Even in a crowded room we can feel unseen when conversations stay on the surface. Start tiny: one honest message to one person today, or one place where the same people gather every week. And in this moment, I am here listening to you — you are not invisible.`,
        `${namePrefix}अकेलापन दुखद है, और यह एक संकेत भी है — यह प्रमाण नहीं कि आपमें कुछ गड़बड़ है, बल्कि यह कि आपका हृदय सच्चे जुड़ाव की माँग कर रहा है। भीड़ में भी हम अनदेखा महसूस कर सकते हैं जब बातचीत सतह पर रहती है। छोटी शुरुआत करें: आज एक ईमानदार संदेश किसी एक को, या एक ऐसी जगह जहाँ हर सप्ताह वही लोग मिलते हैं। और इस पल मैं यहाँ आपको सुन रहा/रही हूँ — आप अदृश्य नहीं हैं।`
      ),
      practices: [
        L(lang, 'Send one real message today: "I was thinking of you — how have you been?"', 'आज एक सच्चा संदेश भेजें: "तुम्हारा ख़्याल आया — कैसे हो?"'),
        L(lang, 'Join one repeated gathering this week: a class, a walking group, a seva or hobby group.', 'इस सप्ताह एक नियमित समूह से जुड़ें: कक्षा, वॉकिंग ग्रुप, सेवा या शौक समूह।'),
        L(lang, 'Spend 15 minutes in nature or a public park; being among people gently lifts loneliness.', '15 मिनट प्रकृति या सार्वजनिक पार्क में बिताएँ; लोगों के बीच होना अकेलेपन को हल्का करता है।'),
        L(lang, 'Write: "The person I most want to hear from is ___" — then be that person to someone else today.', 'लिखें: "जिसकी आवाज़ मैं सबसे अधिक सुनना चाहता/चाहती हूँ वह ___ है" — फिर आज किसी और के लिए वह व्यक्ति बनें।'),
      ],
      helpline: true,
      tryAsking: chips(lang, ['heal', 'talk', 'selflove']),
    };
  }

  // 12) Guilt / shame / regret
  if (hasWord(text, ['guilt', 'guilty', 'shame', 'ashamed', 'regret', 'my fault', 'i ruined', 'i messed up', 'i hurt', 'forgive myself', 'अपराध', 'अपराधबोध', 'शर्म', 'पछतावा', 'मेरी गलती', 'गलती हो गई', 'દોષ', 'શરમ', 'પસ્તાવો'])) {
    return {
      text: L(
        lang,
        `${namePrefix}guilt says "I did something wrong"; shame says "I am wrong". Guilt can guide repair; shame only asks you to hide. You are allowed to have made a mistake and still be a good person. The way out is not endless self-punishment — it is honest repair where possible, learning, and then letting yourself move forward. Ask: "What can I repair, and what must I simply forgive myself for?"`,
        `${namePrefix}अपराधबोध कहता है "मैंने कुछ गलत किया"; शर्म कहती है "मैं ही गलत हूँ"। अपराधबोध सुधार की दिशा दिखा सकता है; शर्म केवल छिपने को कहती है। आपसे गलती हुई हो और आप फिर भी अच्छे व्यक्ति हों — यह संभव है। बाहर निकलने का रास्ता अनंत आत्म-दंड नहीं — जहाँ संभव हो ईमानदार सुधार, सीख, और फिर स्वयं को आगे बढ़ने देना है। पूछें: "मैं क्या सुधार सकता/सकती हूँ, और किस बात को केवल क्षमा करना है?"`
      ),
      practices: [
        L(lang, 'Write the repair sentence: "I am sorry for ___. I understand it made you feel ___. I will change ___."', 'सुधार का वाक्य लिखें: "___ के लिए मुझे खेद है। मैं समझता/समझती हूँ कि इससे आपको ___ महसूस हुआ। मैं ___ बदलूँगा/बदलूँगी।"'),
        L(lang, 'Separate facts from labels: write what happened in plain words, without "I am ___".', 'तथ्य और लेबल अलग करें: जो हुआ उसे सरल शब्दों में लिखें, "मैं ___ हूँ" के बिना।'),
        L(lang, 'One act of repair or amends today if the person is safe and willing; otherwise an unsent letter.', 'आज सुधार का एक कदम उठाएँ यदि सामने वाला सुरक्षित और तैयार हो; अन्यथा बिना भेजा पत्र लिखें।'),
        L(lang, 'Say: "I am human, I am learning, and I choose to do better — starting now."', 'कहें: "मैं मानव हूँ, सीख रहा/रही हूँ, और बेहतर करने का चुनाव करता/करती हूँ — अभी से।"'),
      ],
      tryAsking: chips(lang, ['selflove', 'heal', 'calm']),
    };
  }

  // 13) Sleep / burnout / tiredness
  if (hasWord(text, ['sleep', 'insomnia', 'cant sleep', "can't sleep", 'not able to sleep', 'sleepless', 'tired', 'exhausted', 'burnout', 'burnt out', 'no energy', 'drained', 'नींद', 'सो नहीं', 'थका', 'थकी', 'थकान', 'बर्नआउट', 'ऊर्जा नहीं', 'ઊંઘ', 'થાક'])) {
    return {
      text: L(
        lang,
        `${namePrefix}your body is not lazy — it is running on empty and asking for rest, not more discipline. When the mind is tired, every problem looks bigger and every feeling feels more urgent. Tonight, let the goal be calm rather than perfect sleep. Put the phone away 45 minutes before bed, dim the lights, and let your breathing slow down. If sleeplessness or exhaustion has lasted more than three weeks, please get a medical check-up.`,
        `${namePrefix}आपका शरीर आलसी नहीं है — वह खाली टंकी पर चल रहा है और अधिक अनुशासन नहीं, विश्राम माँग रहा है। थके मन को हर समस्या बड़ी और हर भावना तीव्र लगती है। आज रात लक्ष्य पूर्ण नींद नहीं, शांति रखें। सोने से 45 मिनट पहले फ़ोन दूर रखें, रोशनी मंद करें और साँसें धीमी होने दें। यदि अनिद्रा या थकान तीन सप्ताह से अधिक रही है, तो कृपया चिकित्सकीय जाँच कराएँ।`
      ),
      practices: [
        L(lang, '4-7-8 breath: in 4, hold 7, out 8 — four slow rounds, body heavy in the bed.', '4-7-8 श्वास: 4 में अंदर, 7 रोकें, 8 में बाहर — चार धीमे चक्र, शरीर बिस्तर में भारी छोड़ दें।'),
        L(lang, 'Park tomorrow on paper: write your top three tasks so the mind stops rehearsing them.', 'कल के काम कागज़ पर रखें: तीन मुख्य काम लिखें ताकि मन दोहराना बंद करे।'),
        L(lang, 'No screens 45 minutes before bed; charge the phone outside the bedroom.', 'सोने से 45 मिनट पहले स्क्रीन बंद; फ़ोन बेडरूम के बाहर चार्ज करें।'),
        L(lang, 'Drink water, get 10 minutes of morning sunlight, and take one real rest today without guilt.', 'जल पिएँ, सुबह 10 मिनट धूप लें, और आज बिना अपराधबोध एक सच्चा विश्राम लें।'),
      ],
      tryAsking: chips(lang, ['calm', 'heal', 'career']),
    };
  }

  // 14) Sadness / depression / heaviness
  if (hasWord(text, ['depressed', 'depression', 'sad', 'unhappy', 'crying', 'cry', 'cried', 'hopeless', 'empty', 'numb', 'low', 'heartbroken', 'no motivation', 'feel like giving up', 'giving up', 'उदास', 'दुखी', 'रोना', 'रो रहा', 'रो रही', 'खाली', 'निराश', 'हताश', 'मन नहीं', 'દુઃખી', 'ઉદાસ', 'રડવું', 'ખાલી'])) {
    return {
      text: L(
        lang,
        `${namePrefix}I am sorry it feels this heavy. You do not have to explain it perfectly or justify why you are sad — sometimes the heart is just tired of holding everything together. Please remember: this feeling is a weather system, not your permanent climate. You do not have to fix your whole life today; just do one small thing that keeps you tethered: water, sunlight, one human voice. ${personalMoonNote(ctx)}`,
        `${namePrefix}मुझे खेद है कि मन इतना भारी है। आपको इसे पूरी तरह समझाने या उदासी का कारण सिद्ध करने की ज़रूरत नहीं — कभी-कभी हृदय सब कुछ सँभालते-सँभालते थक जाता है। याद रखें: यह भावना मौसम है, आपकी स्थायी जलवायु नहीं। आज पूरा जीवन ठीक करने की ज़रूरत नहीं; बस एक छोटा काम करें जो आपको जोड़े रखे: पानी, धूप, किसी एक मानवीय आवाज़। ${personalMoonNote(ctx)}`
      ),
      practices: [
        L(lang, 'Get 10 minutes of sunlight and drink a glass of water now — body first, thoughts later.', 'अभी 10 मिनट धूप लें और एक गिलास पानी पिएँ — पहले शरीर, विचार बाद में।'),
        L(lang, 'Send one honest message to one safe person: "I am having a heavy day. Can we talk?"', 'किसी सुरक्षित व्यक्ति को एक ईमानदार संदेश: "आज मन भारी है। क्या बात कर सकते हैं?"'),
        L(lang, 'Do the smallest version of one thing: one dish washed, five minutes of walking, one page read.', 'एक चीज़ का सबसे छोटा संस्करण करें: एक बर्तन, पाँच मिनट की सैर, एक पन्ना।'),
        L(lang, 'Write one sentence: "Right now I feel ___, and I need ___." Read it as if a friend said it.', 'एक वाक्य लिखें: "अभी मुझे ___ महसूस हो रहा है, और मुझे ___ चाहिए।" उसे मित्र की बात की तरह पढ़ें।'),
      ],
      helpline: true,
      tryAsking: chips(lang, ['calm', 'sleep', 'heal']),
    };
  }

  // 15) Anxiety / overthinking / stress / worry
  if (hasWord(text, ['anxious', 'anxiety', 'overthinking', 'overthink', 'worry', 'worried', 'stress', 'stressed', 'tension', 'nervous', 'restless', 'fear', 'afraid', 'scared', 'what if', 'chinta', 'ghabrahat', 'चिंता', 'तनाव', 'घबराहट', 'डर', 'फ़िक्र', 'सोचता रहता', 'सोचती रहती', 'ચિંતા', 'તણાવ', 'ડર', 'વિચાર'])) {
    return {
      text: L(
        lang,
        `${namePrefix}anxiety is your mind trying to protect you by rehearsing every possible future — it is exhausting because it never gets to finish. You are not your thoughts; you are the one noticing them. Let us move the worry out of your head and onto paper, where it becomes manageable. Ask about each worry: "Is this in my control right now?" If yes, one small step; if no, set it down for today. ${personalMoonNote(ctx)}`,
        `${namePrefix}चिंता आपके मन की रक्षा की कोशिश है — वह हर संभावित भविष्य का अभ्यास करता रहता है और कभी पूरा नहीं होता, इसलिए थकाता है। आप अपने विचार नहीं हैं; आप वह हैं जो उन्हें देख रहा/रही है। चलिए चिंता को सिर से निकालकर कागज़ पर लाते हैं, जहाँ वह सँभालने योग्य हो जाती है। हर चिंता से पूछें: "क्या यह अभी मेरे नियंत्रण में है?" हाँ तो एक छोटा कदम; नहीं तो आज के लिए उसे रख दें। ${personalMoonNote(ctx)}`
      ),
      practices: [
        L(lang, 'Brain-dump for 5 minutes: write every worry without judging, then circle the one you can act on today.', '5 मिनट ब्रेन-डंप: हर चिंता बिना जाँचे लिखें, फिर आज करने योग्य एक को घेरें।'),
        L(lang, 'Worry window: give worries 15 fixed minutes at 6 p.m.; outside that window say "Not now, we meet at 6."', 'चिंता-समय: शाम 6 बजे 15 निश्चित मिनट; उसके बाहर कहें "अभी नहीं, 6 बजे मिलेंगे।"'),
        L(lang, 'Box breath 4-4-4-4 for six rounds; longer exhale than inhale.', 'बॉक्स श्वास 4-4-4-4 छह चक्र; निःश्वास श्वास से लंबा रखें।'),
        L(lang, 'Name five things you can see and touch right now — return from future to present.', 'अभी दिखने और छूने वाली पाँच चीज़ों के नाम लें — भविष्य से वर्तमान में लौटें।'),
      ],
      helpline: true,
      tryAsking: chips(lang, ['calm', 'sleep', 'boundary']),
    };
  }

  // 16) Career / exam / money / purpose
  if (hasWord(text, ['career', 'job', 'work', 'boss', 'office', 'interview', 'promotion', 'business', 'startup', 'exam', 'study', 'studies', 'result', 'exam stress', 'money', 'salary', 'finance', 'debt', 'loan', 'purpose', 'future', 'naukri', 'kaam', 'padhai', 'paisa', 'नौकरी', 'काम', 'करियर', 'बॉस', 'परीक्षा', 'पढ़ाई', 'नतीजा', 'पैसा', 'धन', 'कर्ज़', 'उद्देश्य', 'भविष्य', 'નોકરી', 'કામ', 'પરીક્ષા', 'અભ્યાસ', 'પૈસા'])) {
    const yp = currentYearPlan(ctx);
    const isExam = hasWord(text, ['exam', 'study', 'studies', 'result', 'पढ़ाई', 'परीक्षा', 'नतीजा', 'અભ્યાસ', 'પરીક્ષા']);
    const isMoney = hasWord(text, ['money', 'salary', 'finance', 'debt', 'loan', 'paisa', 'पैसा', 'धन', 'कर्ज़', 'પૈસા']);
    return {
      text: L(
        lang,
        `${namePrefix}${isExam ? 'exams test preparation and nerves, not your worth. Break the syllabus into today-sized pieces and protect your sleep — a rested brain remembers more than a crammed one.' : isMoney ? 'money worry is heavy because it touches survival and dignity. Separate today\'s fear from the next right step: list what is actually due, what can wait, and who can advise you honestly.' : 'feeling stuck in work often means one of three things: you have outgrown the role, your effort is unseen, or your values are not matching the work. Clarity comes from naming which one it is.'} ${r ? r.purpose.purposeSentence.en : 'You do not need the whole map — just the next ten minutes of honest effort.'} ${yp ? `Your ${yp.label} roadmap gives ${yp.outcomeScore}/10 for the year. Career note: ${yp.career.en}` : ''}`,
        `${namePrefix}${isExam ? 'परीक्षा तैयारी और घबराहट की परीक्षा है, आपके मूल्य की नहीं। पाठ्यक्रम को आज के आकार के टुकड़ों में बाँटें और नींद बचाएँ — आराम किया मस्तिष्क रटे हुए से अधिक याद रखता है।' : isMoney ? 'धन की चिंता भारी है क्योंकि वह जीवन और गरिमा से जुड़ती है। आज का भय अगले सही कदम से अलग करें: सूची बनाएँ कि वास्तव में क्या देना है, क्या टाल सकते हैं, और कौन ईमानदार सलाह दे सकता है।' : 'काम में अटका महसूस होना अक्सर तीन में से एक बात है: भूमिका से आप आगे बढ़ गए हैं, आपका प्रयास अनदेखा है, या आपके मूल्य काम से मेल नहीं खाते। स्पष्टता तब आती है जब आप पहचानते हैं कि कौन सी।'} ${r ? r.purpose.purposeSentence.hi : 'पूरा नक्शा ज़रूरी नहीं — बस अगले दस मिनट की ईमानदार मेहनत।'} ${yp ? `आपकी ${yp.label} रोडमैप इस वर्ष ${yp.outcomeScore}/10 देती है। करियर संकेत: ${yp.career.hi}` : ''}`
      ),
      practices: [
        isExam
          ? L(lang, 'Pomodoro: 25 minutes one topic, 5 minutes stretch; phone in another room.', 'पोमोडोरो: 25 मिनट एक विषय, 5 मिनट खिंचाव; फ़ोन दूसरे कमरे में।')
          : L(lang, 'Pick the single next step that takes under 30 minutes and do it before noon.', '30 मिनट से कम लगने वाला अगला एक कदम चुनें और दोपहर से पहले पूरा करें।'),
        L(lang, 'Write three concrete wins from the last six months; your brain is forgetting your evidence.', 'पिछले छह महीनों की तीन ठोस उपलब्धियाँ लिखें; मन आपके प्रमाण भूल रहा है।'),
        L(lang, 'Ask one mentor or senior for one piece of honest feedback this week.', 'इस सप्ताह एक गुरु या वरिष्ठ से एक ईमानदार सुझाव माँगें।'),
        L(lang, 'Protect 7–8 hours of sleep and a 20-minute walk — clarity improves before effort does.', '7–8 घंटे नींद और 20 मिनट सैर की रक्षा करें — प्रयास से पहले स्पष्टता सुधरती है।'),
      ],
      tryAsking: chips(lang, ['meaning', 'calm', 'boundary']),
    };
  }

  // 17) Communication / tough conversation
  if (hasWord(text, ['communicate', 'communication', 'conversation', 'how to talk', 'how do i tell', 'how to tell', 'how to say', 'express', 'express myself', 'argument', 'fight', 'misunderstanding', 'conflict', 'assertive', 'assertion', 'speak up', 'बातचीत', 'संवाद', 'कैसे कहूँ', 'कैसे बताऊँ', 'झगड़ा', 'बहस', 'गलतफहमी', 'अभिव्यक्ति', 'વાતચીત', 'સંભાષણ', 'ઝગડો'])) {
    const p = r?.communication.scripts[0];
    const idx = hasWord(text, ['sorry', 'apolog', 'माफ़', 'क्षमा', 'માફી']) ? 4 : hasWord(text, ['no', 'refuse', 'ना', 'મના']) ? 1 : hasWord(text, ['space', 'break', 'pause', 'समय', 'रुक', 'વિરામ']) ? 3 : 0;
    return {
      text: L(
        lang,
        `${namePrefix}most conflicts are not about the topic — they are about feeling unheard. Before you speak, decide on one sentence that captures the real need underneath the emotion. Then use a soft start: "I feel… when… I need…" instead of "You always…". Speak one issue at a time, and pause to let the other person respond. ${r ? `Your communication watch-out: ${r.communication.watchOut.en}` : ''}`,
        `${namePrefix}अधिकांश झगड़े विषय पर नहीं होते — वे अनसुने महसूस होने पर होते हैं। बोलने से पहले एक वाक्य तय करें जो भावना के नीचे छिपी वास्तविक आवश्यकता कह दे। फिर कोमल शुरुआत करें: "मुझे… महसूस होता है जब… मुझे… चाहिए" — "तुम हमेशा…" नहीं। एक समय में एक मुद्दा कहें, और दूसरे को उत्तर देने के लिए रुकें। ${r ? `आपकी संवाद-चेतावनी: ${r.communication.watchOut.hi}` : ''}`
      ),
      practices: [
        L(lang, `Try this script: ${COMM_SCRIPTS[idx].script.en}`, `यह वाक्य आज़माएँ: ${COMM_SCRIPTS[idx].script.hi}`),
        ...(p ? [L(lang, `From your report: ${p.script.en}`, `आपकी रिपोर्ट से: ${p.script.hi}`)] : []),
        L(lang, 'Pause two seconds before answering and repeat back what you heard: "So you are saying…"', 'उत्तर देने से पहले दो सेकंड रुकें और सुनी बात दोहराएँ: "यानी तुम कह रहे हो…"'),
        L(lang, 'Choose the time deliberately — never start a heavy talk when either of you is tired or hungry.', 'समय सोचकर चुनें — थके या भूखे समय में गंभीर बात शुरू न करें।'),
      ],
      tryAsking: chips(lang, ['talk', 'boundary', 'love']),
    };
  }

  // 18) Forgiveness / letting go
  if (hasWord(text, ['forgive', 'forgiveness', 'letting go', 'let go', 'move on', 'moving on', 'can\'t forget', 'cannot forget', 'past', 'क्षमा', 'माफ़', 'भूल नहीं', 'आगे बढ़', 'छोड़ना', 'છોડવું', 'ભૂલી'])) {
    return {
      text: L(
        lang,
        `${namePrefix}forgiveness does not mean what happened was okay, and it does not require you to stay close to someone who hurt you. It means you stop carrying the weight for them. Letting go is not one decision; it is many small returns to the present whenever the mind pulls you back. You are allowed to keep the lesson and release the pain.`,
        `${namePrefix}क्षमा का अर्थ यह नहीं कि जो हुआ वह ठीक था, और इसका अर्थ उस व्यक्ति के करीब रहना भी नहीं जिसने चोट पहुँचाई। इसका अर्थ है कि आप उनका बोझ ढोना बंद करते हैं। छोड़ना एक निर्णय नहीं; मन जब भी पीछे खींचे, कई बार वर्तमान में लौटना है। आप सीख रख सकते हैं और दर्द छोड़ सकते हैं।`
      ),
      practices: [
        L(lang, 'Write an unsent letter, then write one sentence you learned from that chapter.', 'बिना भेजा पत्र लिखें, फिर उस अध्याय से सीखा एक वाक्य लिखें।'),
        L(lang, 'When the memory returns, say: "That happened then. I am here now, and I am safe."', 'याद लौटे तो कहें: "वह तब हुआ था। मैं अब यहाँ हूँ, और सुरक्षित हूँ।"'),
        L(lang, 'Replace "Why did they do this to me?" with "What do I need now to feel whole?"', '"उन्होंने मेरे साथ ऐसा क्यों किया?" की जगह पूछें: "अब पूर्ण महसूस करने के लिए मुझे क्या चाहिए?"'),
      ],
      tryAsking: chips(lang, ['innerchild', 'heal', 'calm']),
    };
  }

  // 19) General "this year / prediction" questions (explicit chart words are handled earlier)
  if (hasWord(text, ['my year', 'this year', 'prediction', 'इस वर्ष', 'इस साल', 'यह वर्ष', 'भविष्य', 'भविष्यफल', 'રાશિફળ', 'આ વર્ષ'])) {
    const yp = currentYearPlan(ctx);
    if (!r) {
      return {
        text: L(
          lang,
          'I would love to read it with you — right now I do not have your chart in this chat. Switch to the "5-Year Report" tab above, enter your date of birth, time and place, and tap "Generate my Sukhi report". Once it is generated, come back here and ask me about your year, love life or career; I will use your actual Moon sign, dasha and roadmap. Until then, I am still here to listen.',
          'मैं इसे आपके साथ पढ़ना चाहूँगा/चाहूँगी — अभी इस चैट में आपकी कुंडली नहीं है। ऊपर "5 वर्षीय रिपोर्ट" टैब पर जाएँ, जन्म तिथि, समय और स्थान भरें, और "मेरी सुखी रिपोर्ट बनाएँ" दबाएँ। रिपोर्ट बनने के बाद यहाँ लौटकर वर्ष, प्रेम या करियर के बारे में पूछें; मैं आपकी वास्तविक चंद्र राशि, दशा और रोडमैप का उपयोग करूँगा/करूँगी। तब तक भी मैं आपकी बात सुनने के लिए यहाँ हूँ।'
        ),
        tryAsking: chips(lang, ['calm', 'selflove', 'heal']),
      };
    }
    return {
      text: L(
        lang,
        `Here is what your chart says, ${firstName(ctx)}: you have a ${r.birth.moonRashi.en} Moon in ${r.birth.nakshatra.en}, and you are in ${r.birth.currentDasha.en}. ${r.snapshot.oneLine.en} ${yp ? `For ${yp.label}, your roadmap theme is "${yp.theme.en}" with a transit strength of ${yp.transitStrength}/10 and overall outcome ${yp.outcomeScore}/10. ${yp.summary.en} Focus phrase: "${yp.focusPhrase.en}"` : ''} Remember, this is a mirror for reflection, not a fixed verdict — your choices shape the year.`,
        `आपकी कुंडली कहती है, ${firstName(ctx)}: आपकी ${r.birth.moonRashi.hi} राशि और ${r.birth.nakshatra.hi} नक्षत्र है, और आप ${r.birth.currentDasha.hi} में हैं। ${r.snapshot.oneLine.hi} ${yp ? `${yp.label} के लिए आपकी रोडमैप थीम "${yp.theme.hi}" है, गोचर बल ${yp.transitStrength}/10 और कुल वर्ष फल ${yp.outcomeScore}/10। ${yp.summary.hi} फोकस वाक्य: "${yp.focusPhrase.hi}"` : ''} याद रखें, यह चिंतन का दर्पण है, अंतिम फ़ैसला नहीं — वर्ष को आपके चुनाव आकार देते हैं।`
      ),
      practices: yp
        ? [L(lang, `This year's key action: ${yp.increase[0].en}`, `इस वर्ष का मुख्य कर्म: ${yp.increase[0].hi}`), L(lang, `This year's reminder: ${yp.avoid[0].en}`, `इस वर्ष की सावधानी: ${yp.avoid[0].hi}`)]
        : undefined,
      tryAsking: chips(lang, ['heal', 'love', 'career']),
    };
  }

  // 20) Default reflective reply
  const genericPractices = r
    ? r.healing.selfLove.slice(0, 2).map((s) => L(lang, s.en, s.hi))
    : [
        L(lang, 'Take three slow breaths, with the exhale longer than the inhale.', 'तीन धीमी साँसें लें, निःश्वास श्वास से लंबा रखें।'),
        L(lang, 'Write one sentence: "Right now I feel ___, and what I need is ___."', 'एक वाक्य लिखें: "अभी मुझे ___ महसूस हो रहा है, और मुझे ___ चाहिए।"'),
      ];
  return {
    text: L(
      lang,
      `${namePrefix}thank you for sharing that with me. I hear that something is weighing on you, and you do not have to have the perfect words for it — just starting somewhere is enough. Tell me a little more: is this mostly about a feeling inside you, a relationship with someone, or a situation like work or studies? Whatever it is, we can take it one small step at a time. ${personalMoonNote(ctx)}`,
      `${namePrefix}मुझे बताने के लिए धन्यवाद। मैं समझ रहा/रही हूँ कि कुछ बात मन पर भारी है, और इसके लिए सही शब्द ज़रूरी नहीं — कहीं से शुरुआत करना ही काफी है। थोड़ा और बताइए: यह मुख्यतः भीतर की भावना है, किसी के साथ रिश्ता है, या काम-पढ़ाई जैसी स्थिति? जो भी हो, हम इसे एक-एक छोटे कदम में ले सकते हैं। ${personalMoonNote(ctx)}`
    ),
    practices: genericPractices,
    tryAsking: chips(lang, ['calm', 'selflove', 'talk']),
  };
}

export function getHelplines() {
  return HELPLINES;
}

// re-export helper used by views for consistent season styling
export function sukhilangLabel(lang: Lang): string {
  return lang === 'hi' ? 'हिन्दी' : 'English';
}
