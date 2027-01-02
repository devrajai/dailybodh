// Single source of truth for the Modules hub and the "17 modules" counter used
// on the Bento home. Entries are plain data so the hub, the home and the
// searchable catalogue can never drift apart.
import {
  ArrowUpDown,
  BookOpen,
  Briefcase,
  Calendar,
  Clock,
  Compass,
  Flame,
  Gem,
  GraduationCap,
  Hand,
  Hash,
  HeartHandshake,
  Home,
  Library,
  Moon,
  MoonStar,
  ShieldCheck,
  Smartphone,
  Star,
  Sun,
  Users,
} from 'lucide-react';
import type { ActiveTab } from '../engines/types';

export interface BiLabel {
  en: string;
  hi: string;
}

export type ModuleAction =
  | { kind: 'tab'; tab: ActiveTab; view?: string }
  | { kind: 'muhurat' }
  | { kind: 'privacy' }
  | { kind: 'install' };

export interface ModuleEntry {
  id: string;
  icon: typeof Home;
  tone: 'amber' | 'rose' | 'teal' | 'violet' | 'indigo' | 'green' | 'sky' | 'slate';
  name: BiLabel;
  desc: BiLabel;
  action: ModuleAction;
}

export interface ModuleGroup {
  id: string;
  label: BiLabel;
  items: ModuleEntry[];
}

export const MODULE_GROUPS: ModuleGroup[] = [
  {
    id: 'jyotish',
    label: { en: 'Jyotish', hi: 'ज्योतिष' },
    items: [
      {
        id: 'panchang',
        icon: Calendar,
        tone: 'amber',
        name: { en: 'Panchang', hi: 'पंचांग' },
        desc: {
          en: 'Tithi, nakshatra, yoga, karana, sunrise, Rahu Kaal & Choghadiya',
          hi: 'तिथि, नक्षत्र, योग, करण, सूर्योदय, राहुकाल व चौघड़िया',
        },
        action: { kind: 'tab', tab: 'panchang' },
      },
      {
        id: 'rashifal',
        icon: Star,
        tone: 'rose',
        name: { en: 'Daily Rashifal', hi: 'दैनिक राशिफल' },
        desc: {
          en: 'Today, tomorrow, weekly, monthly & yearly Moon-sign reading — 2026–2028',
          hi: 'आज, कल, साप्ताहिक, मासिक व वार्षिक चंद्र-राशि राशिफल — 2026–2028',
        },
        action: { kind: 'tab', tab: 'rashifal' },
      },
      {
        id: 'kundali',
        icon: Sun,
        tone: 'teal',
        name: { en: 'Kundali', hi: 'कुंडली' },
        desc: {
          en: 'D1 chart, D9 Navamsa, Vimshottari dasha, yogas & 36-point match',
          hi: 'D1 कुंडली, D9 नवमांश, विंशोत्तरी दशा, योग व 36 गुण मिलान',
        },
        action: { kind: 'tab', tab: 'kundali' },
      },
      {
        id: 'life',
        icon: Briefcase,
        tone: 'teal',
        name: { en: 'Life Areas', hi: 'जीवन क्षेत्र' },
        desc: {
          en: 'Career, business, marriage, health, foreign settlement & love reflections',
          hi: 'करियर, व्यापार, विवाह, स्वास्थ्य, विदेश निवास व प्रेम पर पारंपरिक संकेत',
        },
        action: { kind: 'tab', tab: 'life' },
      },
      {
        id: 'transit',
        icon: ArrowUpDown,
        tone: 'indigo',
        name: { en: 'Gochar & Sade Sati', hi: 'गोचर व साढ़े साती' },
        desc: {
          en: 'Personalised Sade Sati, Kantaka, Ashtama and upcoming sign changes',
          hi: 'व्यक्तिगत साढ़े साती, कंटक, अष्टम व आगामी राशि परिवर्तन',
        },
        action: { kind: 'tab', tab: 'transit' },
      },
      {
        id: 'muhurat',
        icon: Clock,
        tone: 'sky',
        name: { en: 'Muhurat finder', hi: 'मुहूर्त खोजक' },
        desc: {
          en: '7 purposes · daytime windows that avoid Rahu Kaal',
          hi: '7 उद्देश्य · राहुकाल से बची दिन की शुभ अवधियाँ',
        },
        action: { kind: 'muhurat' },
      },
      {
        id: 'eclipse',
        icon: Moon,
        tone: 'slate',
        name: { en: 'Eclipse & Sutak', hi: 'ग्रहण व सूतक' },
        desc: {
          en: 'Solar & lunar grahan calendar with IST times',
          hi: 'सूर्य व चंद्र ग्रहण कैलेंडर, IST समय सहित',
        },
        action: { kind: 'tab', tab: 'eclipse' },
      },
    ],
  },
  {
    id: 'upay-learn',
    label: { en: 'Upay & Learning', hi: 'उपाय व ज्ञान' },
    items: [
      {
        id: 'upay',
        icon: Flame,
        tone: 'amber',
        name: { en: 'Upay & Mantras', hi: 'उपाय व मंत्र' },
        desc: {
          en: 'Remedies for health, money, marriage, career & obstacles; 11 mantras and 7 puja guides',
          hi: 'स्वास्थ्य, धन, विवाह, करियर व बाधाओं के उपाय; 11 मंत्र और 7 पूजा विधियाँ',
        },
        action: { kind: 'tab', tab: 'upay' },
      },
      {
        id: 'gems',
        icon: Gem,
        tone: 'rose',
        name: { en: 'Gems & Rudraksha', hi: 'रत्न व रुद्राक्ष' },
        desc: {
          en: 'Traditional gemstone and rudraksha suggestions from Lagna lord and active dasha',
          hi: 'लग्नेश व सक्रिय दशा से पारंपरिक रत्न और रुद्राक्ष सुझाव',
        },
        action: { kind: 'tab', tab: 'gems' },
      },
      {
        id: 'learn',
        icon: GraduationCap,
        tone: 'violet',
        name: { en: 'Jyotish Guide', hi: 'ज्योतिष मार्गदर्शिका' },
        desc: {
          en: 'Doshas, 30 Jyotish basics (rashis, grahas, bhavas) and 17 classical texts',
          hi: 'दोष, 30 ज्योतिष मूल बातें (राशि, ग्रह, भाव) व 17 शास्त्र ग्रंथ',
        },
        action: { kind: 'tab', tab: 'learn' },
      },
      {
        id: 'moon-sign',
        icon: MoonStar,
        tone: 'sky',
        name: { en: 'Moon Sign & Naming', hi: 'चंद्र राशि व नामकरण' },
        desc: {
          en: 'Moon sign calculator with birth nakshatra, pada and traditional naming syllables',
          hi: 'जन्म नक्षत्र, पद व पारंपरिक नामकरण अक्षरों सहित चंद्र राशि कैलकुलेटर',
        },
        action: { kind: 'tab', tab: 'moon-sign' },
      },
    ],
  },
  {
    id: 'lalkitab',
    label: { en: 'Lal Kitab & Numerology', hi: 'लाल किताब व अंकशास्त्र' },
    items: [
      {
        id: 'lalkitab',
        icon: BookOpen,
        tone: 'rose',
        name: { en: 'Lal Kitab', hi: 'लाल किताब' },
        desc: {
          en: 'Fixed-Aries chart, Varshphal, yuti readings, Rin check & zero-cost upays',
          hi: 'स्थिर-मेष कुंडली, वर्षफल, युति, ऋण जाँच व निःशुल्क उपाय',
        },
        action: { kind: 'tab', tab: 'lalkitab' },
      },
      {
        id: 'gyan-kosh',
        icon: Library,
        tone: 'violet',
        name: { en: 'Gyan Kosh', hi: 'ज्ञान कोश' },
        desc: {
          en: 'Indexed Lal Kitab lessons by planet, house & topic — no transcripts stored',
          hi: 'ग्रह, भाव व विषय से लाल किताब पाठों की सूची — ट्रांसक्रिप्ट संग्रहीत नहीं',
        },
        action: { kind: 'tab', tab: 'lalkitab', view: 'gyan' },
      },
      {
        id: 'numerology',
        icon: Hash,
        tone: 'sky',
        name: { en: 'Numerology', hi: 'अंकशास्त्र' },
        desc: {
          en: 'Moolank, Bhagyank, Naamank, Lo Shu grid & number checker',
          hi: 'मूलांक, भाग्यांक, नामांक, लो शु ग्रिड व अंक जाँच',
        },
        action: { kind: 'tab', tab: 'numerology' },
      },
    ],
  },
  {
    id: 'guidance',
    label: { en: 'Home, Hand & Guidance', hi: 'गृह, हस्त व मार्गदर्शन' },
    items: [
      {
        id: 'vastu',
        icon: Compass,
        tone: 'green',
        name: { en: 'Vastu', hi: 'वास्तु' },
        desc: {
          en: '9-zone interactive home plan, harmony score, remedies & compass',
          hi: '9-क्षेत्र इंटरैक्टिव गृह योजना, सामंजस्य स्कोर, उपाय व कम्पास',
        },
        action: { kind: 'tab', tab: 'vastu' },
      },
      {
        id: 'palmistry',
        icon: Hand,
        tone: 'violet',
        name: { en: 'Palmistry', hi: 'हस्तरेखा' },
        desc: {
          en: 'Hand shape, life/head/heart/fate lines and mounts — default reading guide',
          hi: 'हथेली आकार, जीवन/मस्तिष्क/हृदय/भाग्य रेखाएँ व पर्वत — मार्गदर्शक',
        },
        action: { kind: 'tab', tab: 'palmistry' },
      },
      {
        id: 'sukhi',
        icon: HeartHandshake,
        tone: 'indigo',
        name: { en: 'Sukhi AI', hi: 'सुखी AI' },
        desc: {
          en: 'Guided 5-year report, zero-cost upay plan & private healing companion',
          hi: '5 वर्षीय मार्गदर्शक रिपोर्ट, निःशुल्क उपाय योजना व निजी संवाद साथी',
        },
        action: { kind: 'tab', tab: 'sukhi' },
      },
      {
        id: 'profiles',
        icon: Users,
        tone: 'teal',
        name: { en: 'Profiles & Backup', hi: 'प्रोफ़ाइल व बैकअप' },
        desc: {
          en: 'Family birth profiles, full offline backup & restore',
          hi: 'परिवार की जन्म प्रोफ़ाइलें, पूर्ण ऑफ़लाइन बैकअप व पुनर्स्थापना',
        },
        action: { kind: 'tab', tab: 'profiles' },
      },
      {
        id: 'privacy',
        icon: ShieldCheck,
        tone: 'green',
        name: { en: 'Privacy & Security', hi: 'गोपनीयता व सुरक्षा' },
        desc: {
          en: 'Auto-erase, Private Session, PIN lock, backup & wipe data',
          hi: 'ऑटो-मिटाना, निजी सत्र, PIN लॉक, बैकअप व डेटा मिटाना',
        },
        action: { kind: 'privacy' },
      },
      {
        id: 'install',
        icon: Smartphone,
        tone: 'amber',
        name: { en: 'Install App', hi: 'ऐप इंस्टॉल करें' },
        desc: {
          en: 'Add to Home Screen — works offline, no store, no account',
          hi: 'होम स्क्रीन पर जोड़ें — ऑफ़लाइन काम करे, कोई स्टोर या खाता नहीं',
        },
        action: { kind: 'install' },
      },
    ],
  },
];

/** Feature modules shown on the home tiles (excludes Profiles, Privacy and Install shortcuts). */
const NON_MODULE_IDS = new Set(['profiles', 'privacy', 'install']);
export const MODULE_COUNT = MODULE_GROUPS.reduce(
  (sum, group) => sum + group.items.filter((item) => !NON_MODULE_IDS.has(item.id)).length,
  0
);
