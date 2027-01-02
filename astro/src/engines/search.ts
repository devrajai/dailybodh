// Offline-capable search over the Bodh knowledge index (public-domain
// scriptures, astrology lessons, Sukhi Q&A and glossary) plus app shortcuts.
// The index is fetched once from public/data/search-index.json and cached by
// the service worker — no server, no search API.
export type KnowledgeKind = 'passage' | 'lesson' | 'qa' | 'glossary';

export interface KnowledgeEntry {
  t: string; // title
  s: string; // snippet
  tab: string; // legacy tab id (scriptures, lessons, sukhi, jyotish)
  k: KnowledgeKind;
  w: string[]; // search keywords
}

let cachedIndex: KnowledgeEntry[] | null = null;
let pending: Promise<KnowledgeEntry[]> | null = null;

export function loadKnowledgeIndex(): Promise<KnowledgeEntry[]> {
  if (cachedIndex) return Promise.resolve(cachedIndex);
  if (pending) return pending;
  pending = fetch(`${import.meta.env.BASE_URL}data/search-index.json`)
    .then((res) => (res.ok ? (res.json() as Promise<{ entries?: KnowledgeEntry[] }>) : null))
    .catch(() => null)
    .then((data) => {
      const entries = Array.isArray(data?.entries) ? data!.entries : [];
      if (entries.length) cachedIndex = entries;
      pending = null;
      return entries;
    });
  return pending;
}

const escapeRegExp = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Rank knowledge entries against a query. Every token must match somewhere
 * (title, keywords or snippet); title matches weigh most, then keywords.
 */
export function searchKnowledge(entries: KnowledgeEntry[], query: string, limit = 24): KnowledgeEntry[] {
  const q = query.trim().toLowerCase();
  if (q.length < 2) return [];
  const tokens = Array.from(new Set(q.split(/\s+/).filter(Boolean)));
  const scored: Array<{ e: KnowledgeEntry; score: number }> = [];

  for (const e of entries) {
    const title = (e.t || '').toLowerCase();
    const snippet = (e.s || '').toLowerCase();
    const words = (e.w || []).map((w) => w.toLowerCase());
    let score = 0;
    let all = true;
    for (const tok of tokens) {
      let ts = 0;
      if (title.startsWith(tok)) ts += 70;
      else if (new RegExp(`\\b${escapeRegExp(tok)}`).test(title)) ts += 45;
      else if (title.includes(tok)) ts += 30;
      if (words.includes(tok)) ts += 28;
      else if (words.some((w) => w.startsWith(tok))) ts += 16;
      if (snippet.includes(tok)) ts += 8;
      if (ts === 0) {
        all = false;
        break;
      }
      score += ts;
    }
    if (!all) continue;
    if (title.includes(q)) score += 30;
    if (words.includes(q)) score += 20;
    scored.push({ e, score });
  }

  scored.sort((a, b) => b.score - a.score || a.e.t.length - b.e.t.length);
  return scored.slice(0, limit).map((x) => x.e);
}

export function knowledgeKindLabel(kind: KnowledgeKind, lang: 'en' | 'hi'): string {
  const labels: Record<KnowledgeKind, { en: string; hi: string }> = {
    passage: { en: 'Scripture', hi: 'शास्त्र' },
    lesson: { en: 'Lesson', hi: 'पाठ' },
    qa: { en: 'Q&A', hi: 'प्रश्नोत्तर' },
    glossary: { en: 'Glossary', hi: 'शब्दकोश' },
  };
  const l = labels[kind] || labels.passage;
  return lang === 'hi' ? l.hi : l.en;
}

import type { ActiveTab } from './types';

export interface AppShortcut {
  id: string;
  tab: ActiveTab;
  /** Optional sub-view to open inside the tab (e.g. Lal Kitab's Gyan Kosh). */
  view?: 'gyan';
  en: string;
  hi: string;
  descEn: string;
  descHi: string;
  kw: string;
}

export const APP_SHORTCUTS: AppShortcut[] = [
  { id: 'sukhi-report', tab: 'sukhi', en: 'Sukhi AI — 5-Year Life, Love & Healing Report', hi: 'सुखी AI — 5 वर्षीय जीवन, प्रेम व उपचार रिपोर्ट', descEn: 'Year-by-year roadmap, Heart Map, purpose, routines & zero-cost remedies', descHi: 'वर्ष-दर-वर्ष योजना, हृदय मानचित्र, उद्देश्य, दिनचर्या व निःशुल्क उपाय', kw: 'sukhi report healing love heart map 5 year five year roadmap दशा' },
  { id: 'sukhi-chat', tab: 'sukhi', en: 'Sukhi Sathi — Talk & Heal Companion', hi: 'सुखी साथी — बात व उपचार साथी', descEn: 'Private rule-based chat for anxiety, boundaries, grief, sleep & courage', descHi: 'चिंता, सीमाएँ, शोक, नींद व साहस के लिए निजी संवाद साथी', kw: 'sukhi sathi chat talk heal anxiety help helpline mental health साथी' },
  { id: 'kundali', tab: 'kundali', en: 'Kundali — D1 & D9 Birth Chart', hi: 'कुंडली — D1 व D9 जन्म कुंडली', descEn: 'Live ephemeris, North/South charts, planets, Vimshottari dasha, yogas, Sade Sati', descHi: 'सटीक ग्रह गणना, उत्तर/दक्षिण कुंडली, दशा, योग व साढ़े साती', kw: 'kundali kundli birth chart kundali lagna dasha vimshottari sadesati manglik kaal sarp yoga d1 d9 navamsha कुंडली लग्न दशा' },
  { id: 'gun-milan', tab: 'kundali', en: 'Ashtakoot Gun Milan — 36-Point Match', hi: 'अष्टकूट गुण मिलान — 36 अंक', descEn: 'Match two charts / Moon signs with eight koots and Nadi–Bhakoot checks', descHi: 'दो कुंडलियों/चंद्र राशियों का आठ कूट व नाड़ी–भकूट सहित मिलान', kw: 'gun milan kundali matching match compatibility marriage ashtakoot nadi bhakoot मिलान विवाह गुण' },
  { id: 'panchang', tab: 'panchang', en: 'Daily Panchang, Choghadiya & Hora', hi: 'दैनिक पंचांग, चौघड़िया व होरा', descEn: 'Tithi, nakshatra, yoga, karana, sunrise, Rahu Kaal, festivals & muhurat', descHi: 'तिथि, नक्षत्र, योग, करण, सूर्योदय, राहुकाल, पर्व व मुहूर्त', kw: 'panchang tithi nakshatra yoga karana rahu kaal choghadiya hora sunset sunrise muhurat festival त्योहार पर्व पंचांग राहुकाल' },
  { id: 'rashifal', tab: 'rashifal', en: 'Rashifal & Horoscope (Moon Sign)', hi: 'राशिफल व होरोस्कोप (चंद्र राशि)', descEn: 'Today, tomorrow, weekly, monthly and yearly transit readings for all 12 Moon signs, 2026–2028', descHi: 'सभी 12 चंद्र राशियों के लिए आज, कल, साप्ताहिक, मासिक व वार्षिक गोचर संकेत, 2026–2028', kw: 'rashifal horoscope daily weekly monthly yearly tomorrow rashi moon sign today राशिफल राशि आज कल साप्ताहिक मासिक वार्षिक' },
  { id: 'life-areas', tab: 'life', en: 'Life Areas — Career, Business, Marriage, Health & More', hi: 'जीवन क्षेत्र — करियर, व्यापार, विवाह, स्वास्थ्य व अन्य', descEn: 'Traditional house-based reflections for career, business, marriage, health, foreign settlement and love', descHi: 'करियर, व्यापार, विवाह, स्वास्थ्य, विदेश निवास व प्रेम पर पारंपरिक भाव-आधारित संकेत', kw: 'life areas career business marriage health foreign settlement love prediction guidance जीवन करियर व्यापार विवाह स्वास्थ्य विदेश प्रेम' },
  { id: 'gems', tab: 'gems', en: 'Gems & Rudraksha Suggestions', hi: 'रत्न व रुद्राक्ष सुझाव', descEn: 'Traditional gemstone and rudraksha suggestions from Lagna lord and active dasha', descHi: 'लग्नेश व सक्रिय दशा से पारंपरिक रत्न व रुद्राक्ष सुझाव', kw: 'gems gemstone rudraksha ruby pearl coral emerald sapphire neelam pukhraj manikya moti upay ratna रत्न रुद्राक्ष नीलम पुखराज माणिक्य मोती' },
  { id: 'upay', tab: 'upay', en: 'Upay, Mantras & Puja Guides', hi: 'उपाय, मंत्र व पूजा विधि', descEn: 'Traditional remedies for health, money, marriage, career and obstacles, plus mantras and pujas with steps', descHi: 'स्वास्थ्य, धन, विवाह, करियर व बाधाओं के उपाय, मंत्र और चरणबद्ध पूजा विधि', kw: 'upay remedy remedies mantra puja havan daan health money marriage career obstacles मंत्र पूजा उपाय हवन दान रुद्राभिषेक' },
  { id: 'learn', tab: 'learn', en: 'Jyotish Guide — Doshas, Basics & Shastra', hi: 'ज्योतिष मार्गदर्शिका — दोष, मूल बातें व शास्त्र', descEn: 'Doshas explained, 30 Jyotish basics on rashis, grahas and bhavas, and 17 classical texts', descHi: 'दोषों की व्याख्या, राशि-ग्रह-भाव की 30 मूल बातें और 17 शास्त्र ग्रंथ', kw: 'jyotish guide learn dosha doshas manglik kaalsarp sadesati shastra bphs jyotish basics राशि ग्रह भाव शास्त्र दोष मांगलिक कालसर्प' },
  { id: 'moon-sign', tab: 'moon-sign', en: 'Moon Sign & Naamakaran Calculator', hi: 'चंद्र राशि व नामकरण कैलकुलेटर', descEn: 'Find Moon sign, birth nakshatra, pada and traditional naming syllables offline', descHi: 'चंद्र राशि, जन्म नक्षत्र, पद और पारंपरिक नामकरण अक्षर ऑफ़लाइन जानें', kw: 'moon sign calculator naamakaran naming syllable nakshatra pada rashi baby name चंद्र राशि नामकरण नक्षत्र पद नाम' },
  { id: 'eclipse', tab: 'eclipse', en: 'Eclipse — Solar & Lunar Grahan', hi: 'ग्रहण — सूर्य व चंद्र ग्रहण', descEn: 'Upcoming solar and lunar eclipses with IST times and alignment', descHi: 'आगामी सूर्य व चंद्र ग्रहण, IST समय व संरेखण सहित', kw: 'eclipse grahan solar lunar surya chandra JPL DE421 ग्रहण सूर्य चंद्र' },
  { id: 'transit', tab: 'transit', en: 'Transit — Sign Changes Ahead (Gochar)', hi: 'गोचर — आगामी राशि परिवर्तन', descEn: 'When each planet changes zodiac sign over the next 24 months', descHi: 'अगले 24 महीनों में प्रत्येक ग्रह का राशि परिवर्तन', kw: 'transit gochar ingress sign change planetary position graha गोचर राशि परिवर्तन' },
  { id: 'lalkitab', tab: 'lalkitab', en: 'Lal Kitab — Houses, Rin & Upays', hi: 'लाल किताब — भाव, ऋण व उपाय', descEn: 'Fixed-Aries chart, sleeping planets, debts, 12 Kaalsarp types and practical remedies', descHi: 'स्थिर-मेष कुंडली, सोये ग्रह, ऋण, 12 कालसर्प प्रकार व व्यावहारिक उपाय', kw: 'lal kitab lalkitab rin soya hua upay remedy varshphal kaalsarp kaal sarp 12 types लाल किताब ऋण उपाय कालसर्प' },
  { id: 'lalkitab-gyan', tab: 'lalkitab', view: 'gyan', en: 'Lal Kitab Gyan Kosh — Free Lessons', hi: 'लाल किताब ज्ञान कोश — निःशुल्क पाठ', descEn: 'Offline index of the Red Book video course — filter by planet, house, yuti, Kaalsarp and remedies', descHi: 'रेड बुक वीडियो कोर्स की ऑफ़लाइन सूची — ग्रह, भाव, युति, कालसर्प व उपाय से खोजें', kw: 'lal kitab gyan kosh course lessons red book kaalsarp kaal sarp yuti conjunction library videos planets houses लाल किताब ज्ञान कोश पाठ कोर्स' },
  { id: 'numerology', tab: 'numerology', en: 'Numerology & Lo Shu Grid', hi: 'अंकशास्त्र व लो शु ग्रिड', descEn: 'Mulank, Bhagyank, Chaldean & Pythagorean name, Lo Shu planes, number checker', descHi: 'मूलांक, भाग्यांक, नाम अंक, लो शु ग्रिड व मोबाइल/नाम जाँच', kw: 'numerology mulank bhagyank loshu lo shu grid name mobile number kua अंकशास्त्र मूलांक भाग्यांक' },
  { id: 'palmistry', tab: 'palmistry', en: 'Guided Palmistry (Hastarekha)', hi: 'हस्तरेखा मार्गदर्शन', descEn: 'Interactive palm map, lines, mounts and private local photo overlay', descHi: 'इंटरैक्टिव हथेली मानचित्र, रेखाएँ, पर्वत व निजी फोटो ओवरले', kw: 'palmistry hastarekha hand palm lines mounts हस्तरेखा हाथ' },
  { id: 'vastu', tab: 'vastu', en: 'Vastu Shastra Planner & Compass', hi: 'वास्तु शास्त्र प्लानर व कम्पास', descEn: '9-zone room planner, harmony score, remedies and live compass', descHi: '9-दिशा कमरा योजना, सामंजस्य स्कोर, उपाय व कम्पास', kw: 'vastu shastra compass direction home house room planner वास्तु दिशा कम्पास' },
  { id: 'profiles', tab: 'profiles', en: 'Profiles, Backup & Restore', hi: 'प्रोफ़ाइल, बैकअप व पुनर्स्थापना', descEn: 'Family birth profiles, full offline backup and import', descHi: 'परिवार की जन्म प्रोफ़ाइलें, पूर्ण ऑफलाइन बैकअप व इम्पोर्ट', kw: 'profile backup export import restore data save प्रोफ़ाइल बैकअप' },
  { id: 'modules', tab: 'modules', en: 'All Modules — Tools & Guides', hi: 'सभी मॉड्यूल — उपकरण व मार्गदर्शन', descEn: 'Browse every DailyBodh tool grouped by Jyotish, Lal Kitab, Numerology, Home & Guidance', descHi: 'ज्योतिष, लाल किताब, अंकशास्त्र, गृह व मार्गदर्शन में सभी उपकरण एक सूची में', kw: 'modules all tools list hub menu index मॉड्यूल सूची उपकरण' },
  { id: 'dashboard', tab: 'dashboard', en: 'Overview — Today at a Glance', hi: 'सारांश — आज एक नज़र में', descEn: "Today's panchang, festival, rashifal, active dasha and all modules", descHi: 'आज का पंचांग, पर्व, राशिफल, सक्रिय दशा व सभी मॉड्यूल', kw: 'home dashboard overview today आज सारांश' },
];

export function searchShortcuts(query: string, lang: 'en' | 'hi', limit = 5): AppShortcut[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const tokens = q.split(/\s+/).filter(Boolean);
  return APP_SHORTCUTS.map((s) => {
    const hay = `${s.en} ${s.hi} ${s.descEn} ${s.descHi} ${s.kw}`.toLowerCase();
    let score = 0;
    for (const tok of tokens) {
      if (!hay.includes(tok)) return { s, score: 0 };
      const label = (lang === 'hi' ? s.hi : s.en).toLowerCase();
      score += label.includes(tok) ? 10 : 4;
    }
    return { s, score };
  })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((x) => x.s);
}
