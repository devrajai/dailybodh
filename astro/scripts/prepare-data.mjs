#!/usr/bin/env node
// Regenerates the offline datasets bundled/fetched by the Astro web app from the
// canonical generated data in ../docs/data (shared with the legacy site + APK).
//
//   cd astro && node scripts/prepare-data.mjs
//
// Outputs:
//   src/data/festivals.json         festival / observance list 2026-2031 (~50 KB, bundled)
//   src/data/rashifal-lang.json     English -> Hindi labels for the daily rashifal (~4 KB, bundled)
//   public/data/rashifal/YYYY.json  compact daily rashifal per year (lazy fetched, SW cached)
//   public/data/search-index.json   unified index over scripture, lessons, Q&A, glossary (lazy fetched)
//   public/data/lalkitab-lessons.json  Lal Kitab Gyan Kosh — 493 lesson titles/links with
//                                      series, planet, house and Kaalsarp-type tags (lazy fetched)
//
// Nothing here needs the network: everything is derived from files already in the repo.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const astroRoot = path.resolve(here, '..');
const docsData = path.resolve(astroRoot, '..', 'docs', 'data');
const srcData = path.join(astroRoot, 'src', 'data');
const publicData = path.join(astroRoot, 'public', 'data');
const rashifalOut = path.join(publicData, 'rashifal');

fs.mkdirSync(srcData, { recursive: true });
fs.mkdirSync(rashifalOut, { recursive: true });

const readJson = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));
const writeJson = (file, value) => {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(value));
};

// 1. Festivals -----------------------------------------------------------------
const festivals = readJson(path.join(docsData, 'festivals.json'));
writeJson(path.join(srcData, 'festivals.json'), {
  note: festivals.note,
  location: festivals.location,
  from: festivals.from,
  to: festivals.to,
  festivals: festivals.festivals.map((f) => ({ d: f.d, n: f.n, k: f.k })),
});
console.log(`festivals: ${festivals.festivals.length} entries (${festivals.from}-${festivals.to})`);

// 2. Daily rashifal labels (English keys -> Hindi) ------------------------------
const lang = readJson(path.join(docsData, 'rashifal-lang.json'));
const pickHi = (obj) => {
  const out = {};
  for (const [key, value] of Object.entries(obj || {})) {
    if (value && typeof value === 'object' && typeof value.hi === 'string') out[key] = value.hi;
  }
  return out;
};
writeJson(path.join(srcData, 'rashifal-lang.json'), {
  templates: pickHi(lang.templates),
  bands: pickHi(lang.bands),
  planets: pickHi(lang.planets),
  house: lang.house?.hi || 'भाव',
  signs: pickHi(lang.signs),
});
console.log(`rashifal labels: ${Object.keys(lang.templates || {}).length} templates, ${Object.keys(lang.bands || {}).length} bands`);

// 3. Compact daily rashifal per year -------------------------------------------
const BAND_ORDER = ['Excellent', 'Good', 'Average', 'Mixed', 'Challenging'];
let years = 0;
for (const file of fs.readdirSync(docsData).sort()) {
  const m = /^rashifal-daily-(\d{4})\.json$/.exec(file);
  if (!m) continue;
  const daily = readJson(path.join(docsData, file)).daily || {};
  const days = {};
  for (const [date, arr] of Object.entries(daily)) {
    days[date] = arr.map((e) => [
      e.s,
      Math.max(0, BAND_ORDER.indexOf(e.b)),
      e.h,
      (e.f || []).join(','),
      (e.c || []).join(','),
    ]);
  }
  const outFile = path.join(rashifalOut, `${m[1]}.json`);
  writeJson(outFile, { year: Number(m[1]), bands: BAND_ORDER, days });
  years++;
  console.log(`rashifal ${m[1]}: ${Object.keys(days).length} days, ${(fs.statSync(outFile).size / 1024).toFixed(0)} KB`);
}
if (!years) console.warn('WARNING: no rashifal-daily-*.json files found');

// 4. Unified search index -------------------------------------------------------
const searchIndex = readJson(path.join(docsData, 'search-index.json'));
writeJson(path.join(publicData, 'search-index.json'), {
  note: searchIndex.note,
  count: searchIndex.count,
  entries: (searchIndex.entries || []).map((e) => ({ t: e.t, s: e.s, tab: e.tab, k: e.k, w: e.w })),
});
console.log(`search index: ${(searchIndex.entries || []).length} entries`);

// 5. Lal Kitab lesson library (index of the free Red Book course) ---------------
// Source: docs/data/lalkitab-lessons.json (title, date, YouTube link only — the
// transcripts stay in the legacy docs site). We add a series / planet / house
// classification derived from the title so the app can browse and filter offline.
const PLANET_RULES = [
  ['sun', /(?:^|[^a-z])sun(?:[^a-z]|$)|सूर्य(?!वंश)|सुर्य|surya(?!vanshi)/i],
  ['moon', /\bmoon\b|चंद्र|चन्द्र|चांद|chandra/i],
  ['mars', /\bmars\b|मंगल|mangal/i],
  ['mercury', /\bmercury\b|बुध|budh/i],
  ['jupiter', /\bjupiter\b|बृहस्पत|गुरु|गुरू|brihaspati/i],
  ['venus', /\bvenus\b|शुक्र|shukra/i],
  ['saturn', /\bsaturn\b|शनि|शनी|shani/i],
  ['rahu', /\brahu\b|राहु/i],
  ['ketu', /\bketu\b|केतु/i],
];
const EN_ORDINAL_HOUSE = {
  first: 1, second: 2, third: 3, fourth: 4, fifth: 5, sixth: 6,
  seventh: 7, eighth: 8, ninth: 9, tenth: 10, eleventh: 11, twelfth: 12,
};
const HI_ORDINAL_HOUSE = [
  [/पहले|प्रथम/, 1], [/दूसरे|दुसरे|द्वितीय/, 2], [/तीसरे|तिसरे|तृतीय/, 3], [/चौथे|चतुर्थ/, 4],
  [/पांचवे|पाँचवे|पंचम/, 5], [/छठे|षष्ठ/, 6], [/सातवें|सातवे|सप्तम/, 7], [/आठवें|आठवे|अष्टम/, 8],
  [/नौवें|नौवे|नवम/, 9], [/दसवें|दसवे|दशम/, 10], [/ग्यारहवें|ग्यारहवे|एकादश/, 11], [/बारहवें|बारहवे|द्वादश/, 12],
];
// Kaalsarp type -> house of Rahu (Ketu sits opposite at house + 6). Used to tag
// the 12 Kaalsarp lessons so they show up when filtering by house and line up
// with the in-app Kaalsarp detector (src/engines/lalkitab.ts).
const KAALSARP_NAMES = [
  ['anant', /anant(?!\s*pad)|अनंत/i, 1],
  ['kulik', /kulik|कुलिक/i, 2],
  ['vasuki', /vasuki|वासुकि/i, 3],
  ['shankhpal', /shankh\s*pal|शंखपाल/i, 4],
  ['mahapadam', /mahapadam|महापदम/i, 6],
  ['padam', /पदम(?!\s*म)|\bpadam\b/i, 5],
  ['takshak', /takshak|तक्षक/i, 7],
  ['karkotak', /karkotak|कर्कोटक/i, 8],
  ['shankhchood', /shankh\s*choo?d|शंखचूड़|शंखचूड/i, 9],
  ['ghatak', /ghatak|घातक/i, 10],
  ['vishdhar', /vishdhar|विषधर/i, 11],
  ['sheshnaag', /shesh\s*naag|शेषनाग/i, 12],
];
const ALL_HOUSES_RE = /\ball\s+(?:the\s+)?(?:12\s+)?houses?\b|सभी\s*(?:12\s*)?(?:घरों|भावों|घर)|(?:^|\s)12\s*(?:घरों|भावों|houses?\b)/i;

function detectPlanets(title) {
  const found = [];
  for (const [id, re] of PLANET_RULES) {
    const m = title.match(re);
    if (m) found.push({ id, at: m.index ?? 0 });
  }
  // Preserve the order in which the planets appear in the title.
  return found.sort((a, b) => a.at - b.at).map((x) => x.id);
}

function detectHouse(title) {
  if (ALL_HOUSES_RE.test(title)) return undefined;
  let m;
  if ((m = /\b(1st|2nd|3rd|4th|5th|6th|7th|8th|9th|10th|11th|12th)\s*(?:house|bhav|bhava|ghar)/i.exec(title))) {
    return Number(m[1].replace(/\D/g, ''));
  }
  if ((m = /\b(first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth|eleventh|twelfth)\s+house\b/i.exec(title))) {
    return EN_ORDINAL_HOUSE[m[1].toLowerCase()];
  }
  if ((m = /\bhouse\s*(?:no\.?|number|#)?\s*[-:.]?\s*(\d{1,2})\b/i.exec(title))) {
    const n = Number(m[1]);
    if (n >= 1 && n <= 12) return n;
  }
  if ((m = /(?:खाना|खाने|घर|भाव)\s*(?:नंबर|नम्बर|संख्या)?\s*[-:.]?\s*(\d{1,2})\b/.exec(title))) {
    const n = Number(m[1]);
    if (n >= 1 && n <= 12) return n;
  }
  if ((m = /(\d{1,2})\s*(?:वें|वे|नंबर|नम्बर)?\s*(?:भाव|घर|खाना)(?!ों)/.exec(title))) {
    const n = Number(m[1]);
    if (n >= 1 && n <= 12) return n;
  }
  for (const [re, n] of HI_ORDINAL_HOUSE) {
    if (new RegExp(`(?:${re.source})\\s*(?:\\/\\s*)?(?:भाव|घर|खाना|लग्न)`).test(title) || new RegExp(`(?:भाव|घर|खाना)\\s*(?:में\\s*)?(?:${re.source})`).test(title)) {
      return n;
    }
  }
  if (/धन\s*भाव|धनभाव/.test(title)) return 2;
  if (/\bin\s+lagna\b|लग्न\s*(?:भाव\s*)?में|लग्न\s*भाव|प्रथम\s*\/\s*लग्न|लग्न\s*\/\s*वर्षफल/i.test(title)) return 1;
  return undefined;
}

function classifyLesson(title) {
  const t = title.replace(/\s+/g, ' ').trim();
  const planets = detectPlanets(t);
  const house = detectHouse(t);
  const has = (re) => re.test(t);

  if (has(/kaal\s*sarp|कालसर्प|काल सर्प/i)) {
    const entry = KAALSARP_NAMES.find(([, re]) => re.test(t));
    const ks = entry?.[0];
    const ksHouse = entry?.[2] ?? house;
    return { s: 'kaalsarp', pl: [], ...(ksHouse ? { h: ksHouse } : {}), ...(ks ? { ks } : {}) };
  }
  const yutiWord = has(/yuti|युति|युतिय|conjunction|combination|combin|\btogether\b|एक साथ/i);
  // Two named planets in one title are treated as a yuti; three or more only
  // when the title actually says yuti/conjunction (otherwise the first planet
  // is the subject, e.g. "आपका शुक्र सही में कैसा है? … सूर्य शनि से पहले है या बाद में?").
  if (planets.length >= 2 && (planets.length === 2 || yutiWord)) {
    return { s: 'yuti', pl: planets, ...(house ? { h: house } : {}) };
  }
  if (planets.length >= 1) {
    return { s: planets[0], pl: [planets[0]], ...(house ? { h: house } : {}) };
  }
  // No planet named in the title.
  if (yutiWord) return { s: 'yuti', pl: [], ...(house ? { h: house } : {}) };
  if (has(/remed|upay|उपाय|ilaj|ईलाज|इलाज|उपचार/i)) {
    return { s: 'upay', pl: [], ...(house ? { h: house } : {}) };
  }
  const cls = /\bclass\s*[-–]?\s*(\d+)/i.exec(t);
  if ((cls && Number(cls[1]) <= 8) || has(/learn lal|red book grammar|unique concept|planetary aspects|musnui|kismat ka grah|sacrifice of planets|ग्रहो की/i)) {
    return { s: 'course', pl: [], ...(house ? { h: house } : {}) };
  }
  return { s: 'special', pl: [], ...(house ? { h: house } : {}) };
}

const LK_SERIES = [
  { id: 'course', en: 'Basics & Course', hi: 'मूल बातें व कोर्स' },
  { id: 'sun', en: 'Sun', hi: 'सूर्य' },
  { id: 'moon', en: 'Moon', hi: 'चंद्र' },
  { id: 'mars', en: 'Mars', hi: 'मंगल' },
  { id: 'mercury', en: 'Mercury', hi: 'बुध' },
  { id: 'jupiter', en: 'Jupiter', hi: 'बृहस्पति' },
  { id: 'venus', en: 'Venus', hi: 'शुक्र' },
  { id: 'saturn', en: 'Saturn', hi: 'शनि' },
  { id: 'rahu', en: 'Rahu', hi: 'राहु' },
  { id: 'ketu', en: 'Ketu', hi: 'केतु' },
  { id: 'yuti', en: 'Planet Yuti (Combinations)', hi: 'ग्रह युतियाँ' },
  { id: 'kaalsarp', en: 'Kaalsarp Yoga', hi: 'कालसर्प योग' },
  { id: 'upay', en: 'Remedies (Upay)', hi: 'उपाय' },
  { id: 'special', en: 'Special Rules & Guides', hi: 'विशेष नियम व मार्गदर्शन' },
];
const lkSource = readJson(path.join(docsData, 'lalkitab-lessons.json'));
const lkLessons = (lkSource.lessons || []).map((l, i) => {
  const c = classifyLesson(l.t || '');
  return {
    n: i + 1,
    d: l.d || '',
    t: l.t || '',
    u: l.u || '',
    s: c.s,
    pl: c.pl,
    ...(c.h ? { h: c.h } : {}),
    ...(c.ks ? { ks: c.ks } : {}),
  };
});
writeJson(path.join(publicData, 'lalkitab-lessons.json'), {
  note: 'Offline index of the free Lal Kitab (Red Book) video course — lesson titles, dates, YouTube links and topic tags only; no transcripts.',
  source: 'Red Book Astrology (Lal Kitab) free course — Rahul Bhatnagar (YouTube)',
  count: lkLessons.length,
  series: LK_SERIES,
  lessons: lkLessons,
});
console.log(`lal kitab lessons: ${lkLessons.length} indexed (${LK_SERIES.length} series)`);

// 6. Weekly / monthly / yearly rashifal --------------------------------------
// Weekly readings come with five life areas and a Saturn/Sade Sati note per
// sign; monthly and yearly packs reuse the daily compact entry shape.
const PLANET_HI_PREP = {
  Sun: 'सूर्य', Moon: 'चंद्र', Mars: 'मंगल', Mercury: 'बुध', Jupiter: 'गुरु',
  Venus: 'शुक्र', Saturn: 'शनि', Rahu: 'राहु', Ketu: 'केतु',
};
const AREAS_HI = {
  Overall: lang.areas?.Overall?.hi || 'Overall',
  Love: lang.areas?.Love?.hi || 'Love',
  Finance: lang.areas?.Finance?.hi || 'Finance',
  Career: lang.areas?.Career?.hi || 'Career',
  Health: lang.areas?.Health?.hi || 'Health',
};
const weeklySrc = readJson(path.join(docsData, 'rashifal-weekly.json'));
const sadeSatiWeek = {};
for (const [key, val] of Object.entries(lang.sadesati || {})) {
  if (/12th from your Moon/.test(key)) sadeSatiWeek['12'] = { en: key, hi: val.hi || key };
  else if (/over your Moon/.test(key)) sadeSatiWeek['1'] = { en: key, hi: val.hi || key };
  else if (/2nd from your Moon/.test(key)) sadeSatiWeek['2'] = { en: key, hi: val.hi || key };
}
const weeklyOut = {
  from: weeklySrc.from,
  to: weeklySrc.to,
  note: weeklySrc.note,
  areas: AREAS_HI,
  sadeSati: sadeSatiWeek,
  weeks: (weeklySrc.weeks || []).map((w) => ({
    w: w.week,
    e: w.end,
    signs: (w.signs || []).map((s) => ({
      sh: s.saturnHouse,
      ss: !!s.sadeSati,
      c: Object.fromEntries(
        ['Overall', 'Love', 'Finance', 'Career', 'Health'].map((k) => {
          const c = s.cats?.[k] || { stars: 3, score: 0, why: '' };
          return [k, [c.stars, c.score, c.why]];
        })
      ),
    })),
  })),
};
writeJson(path.join(rashifalOut, 'weekly.json'), weeklyOut);
console.log(`rashifal weekly: ${weeklyOut.weeks.length} weeks (${weeklyOut.from}..${weeklyOut.to}), ${(fs.statSync(path.join(rashifalOut, 'weekly.json')).size / 1024).toFixed(0)} KB`);

const compactPeriodEntries = (entries) =>
  (entries || []).map((e) => [
    e.s,
    Math.max(0, BAND_ORDER.indexOf(e.b)),
    e.h,
    (e.f || []).join(','),
    (e.c || []).join(','),
  ]);
const monthlySrc = readJson(path.join(docsData, 'rashifal-monthly.json')).monthly || {};
const monthlyOut = {
  months: Object.fromEntries(Object.entries(monthlySrc).map(([m, arr]) => [m, compactPeriodEntries(arr)])),
};
writeJson(path.join(rashifalOut, 'monthly.json'), monthlyOut);
console.log(`rashifal monthly: ${Object.keys(monthlyOut.months).length} months (${(fs.statSync(path.join(rashifalOut, 'monthly.json')).size / 1024).toFixed(0)} KB)`);

const yearlySrc = readJson(path.join(docsData, 'rashifal-yearly.json')).yearly || {};
const yearlyOut = {
  years: Object.fromEntries(Object.entries(yearlySrc).map(([y, arr]) => [y, compactPeriodEntries(arr)])),
};
writeJson(path.join(rashifalOut, 'yearly.json'), yearlyOut);
console.log(`rashifal yearly: ${Object.keys(yearlyOut.years).length} years (${(fs.statSync(path.join(rashifalOut, 'yearly.json')).size / 1024).toFixed(0)} KB)`);

// 7. Namakaran (naming syllables) — small, bundled ----------------------------
const naamakaran = readJson(path.join(docsData, 'naamakaran.json'));
writeJson(path.join(srcData, 'naamakaran.json'), {
  note: naamakaran.note,
  order: naamakaran.order,
  padas: naamakaran.padas,
});
console.log(`namakaran: ${naamakaran.order?.length || 0} nakshatras`);

// 8. Upay, Mantras & Puja guide (lazy fetched) --------------------------------
const pickPack = (name) => readJson(path.join(docsData, name));
const remediesPack = pickPack('remedies.json');
const mantrasPack = pickPack('mantras.json');
const pujaPack = pickPack('puja.json');
const UPAY_TITLES_HI = {
  'rem-health': 'स्वास्थ्य व स्वस्थता',
  'rem-money': 'धन व कर्ज़',
  'rem-marriage': 'विवाह व विवाह में विलंब',
  'rem-career': 'करियर व कार्य',
  'rem-education': 'शिक्षा व अध्ययन',
  'rem-obstacles': 'बाधाएँ व सामान्य अवरोध',
  'puja-daily': 'घर पर दैनिक पूजा (नित्य पूजा)',
  'puja-aarti': 'आरती करना',
  'puja-ganesh': 'घर पर गणेश चतुर्थी पूजा',
  'puja-lakshmi': 'लक्ष्मी पूजा (दिवाली)',
  'puja-shiv': 'शिव पूजा व सरल रुद्राभिषेक',
  'puja-navratri': 'घर पर नवरात्रि / देवी पूजा',
  'puja-griha-pravesh': 'गृह प्रवेश',
};
const upayOut = {
  note: 'Traditional faith practices from the Daily Bodh reference packs — offered as tradition, not as treatment or a guarantee. Medicines, doctors, financial and legal advice always come first.',
  remedies: (remediesPack.items || []).map((it) => ({
    id: it.id,
    title: it.text,
    titleHi: UPAY_TITLES_HI[it.id] || it.text,
    textEn: it.translations?.en || '',
    textHi: it.translations?.hi || '',
    s1: it.summary_1line || '',
    s2: it.summary_2to3line || '',
    detail: it.bodh_3to4line || '',
    samagri: it.samagri || [],
    steps: it.steps || [],
    tags: it.tags || [],
  })),
  mantras: (mantrasPack.items || []).map((it) => ({
    id: it.id,
    text: it.text || '',
    translit: it.transliteration || '',
    meaningEn: it.translations?.en || '',
    meaningHi: it.translations?.hi || '',
    s1: it.summary_1line || '',
    s2: it.summary_2to3line || '',
    detail: it.bodh_3to4line || '',
    tags: it.tags || [],
  })),
  pujas: (pujaPack.items || []).map((it) => ({
    id: it.id,
    title: it.text,
    titleHi: UPAY_TITLES_HI[it.id] || it.text,
    textEn: it.translations?.en || '',
    textHi: it.translations?.hi || '',
    s1: it.summary_1line || '',
    s2: it.summary_2to3line || '',
    detail: it.bodh_3to4line || '',
    samagri: it.samagri || [],
    steps: it.steps || [],
    tags: it.tags || [],
  })),
};
writeJson(path.join(publicData, 'upay.json'), upayOut);
console.log(`upay: ${upayOut.remedies.length} remedies, ${upayOut.mantras.length} mantras, ${upayOut.pujas.length} pujas (${(fs.statSync(path.join(publicData, 'upay.json')).size / 1024).toFixed(0)} KB)`);

// 9. Learn library: doshas, jyotish basics, shastra (lazy fetched) -------------
const compactLearn = (file) => {
  const pack = readJson(path.join(docsData, file));
  return {
    title: pack.title || pack.packName || '',
    description: pack.description || pack.intro || '',
    items: (pack.items || []).map((it) => ({
      id: it.id,
      title: it.text,
      s1: it.summary_1line || '',
      s2: it.summary_2to3line || '',
      detail: it.bodh_3to4line || '',
      steps: it.steps || [],
      tags: it.tags || [],
    })),
  };
};
const learnOut = {
  note: 'Reference notes on classical Jyotish concepts, doshas and texts. Original source text is in English.',
  doshas: compactLearn('doshas.json'),
  jyotish: compactLearn('jyotish.json'),
  shastra: compactLearn('shastra.json'),
};
writeJson(path.join(publicData, 'learn.json'), learnOut);
console.log(`learn: ${learnOut.doshas.items.length} doshas, ${learnOut.jyotish.items.length} jyotish basics, ${learnOut.shastra.items.length} shastra texts (${(fs.statSync(path.join(publicData, 'learn.json')).size / 1024).toFixed(0)} KB)`);
