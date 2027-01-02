import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpDown,
  BookOpen,
  Briefcase,
  Calendar,
  Compass,
  Flame,
  Gem,
  GraduationCap,
  Hand,
  Hash,
  HeartHandshake,
  Home,
  Languages,
  LayoutGrid,
  Loader2,
  Lock,
  Moon,
  MoonStar,
  Search,
  Sparkles,
  Star,
  Sun,
  SunMedium,
  User,
  Users } from 'lucide-react';
import type { ActiveTab, BirthProfile, Lang } from './engines/types';
import { calculateKundali, calculatePanchang } from './engines/vedic';
import { analyzeLalKitab } from './engines/lalkitab';
import { calculateNumerology } from './engines/numerology';
import { localDateStr } from './engines/date';
import {
  DEFAULT_PROFILE,
  loadActiveProfileId,
  loadLang,
  loadProfiles,
  loadTheme,
  saveActiveProfileId,
  saveLang,
  saveProfiles,
  saveTheme,
} from './engines/storage';
import { DashboardView } from './views/DashboardView';
import { ModulesView } from './views/ModulesView';
import { ToastContainer, type ToastItem } from './components/Toast';
import { SearchDialog } from './components/SearchDialog';
import { LockScreen } from './components/LockScreen';
import { PwaNotices, requestInstall, useInstallPrompt } from './components/PwaStatus';
import {
  bootPrivacy,
  hasPin,
  loadPrivacySettings,
  redactShareText,
  touchActivity,
  verifyPin,
  wipeAllData,
  type PrivacyBootResult,
  type PrivacySettings,
} from './engines/privacy';

// Secondary tabs are code-split so the first paint only ships the dashboard.
const EclipseView = lazy(() => import('./views/EclipseView').then((m) => ({ default: m.EclipseView })));
const TransitView = lazy(() => import('./views/TransitView').then((m) => ({ default: m.TransitView })));
const KundaliView = lazy(() => import('./views/KundaliView').then((m) => ({ default: m.KundaliView })));
const PanchangView = lazy(() => import('./views/PanchangView').then((m) => ({ default: m.PanchangView })));
const LalKitabView = lazy(() => import('./views/LalKitabView').then((m) => ({ default: m.LalKitabView })));
const NumerologyView = lazy(() => import('./views/NumerologyView').then((m) => ({ default: m.NumerologyView })));
const PalmistryView = lazy(() => import('./views/PalmistryView').then((m) => ({ default: m.PalmistryView })));
const VastuView = lazy(() => import('./views/VastuView').then((m) => ({ default: m.VastuView })));
const SukhiView = lazy(() => import('./views/SukhiView').then((m) => ({ default: m.SukhiView })));
const ProfilesView = lazy(() => import('./views/ProfilesView').then((m) => ({ default: m.ProfilesView })));
const RashifalView = lazy(() => import('./views/RashifalView').then((m) => ({ default: m.RashifalView })));
const LifeAreasView = lazy(() => import('./views/LifeAreasView').then((m) => ({ default: m.LifeAreasView })));
const GemsView = lazy(() => import('./views/GemsView').then((m) => ({ default: m.GemsView })));
const UpayView = lazy(() => import('./views/UpayView').then((m) => ({ default: m.UpayView })));
const LearnView = lazy(() => import('./views/LearnView').then((m) => ({ default: m.LearnView })));
const MoonSignView = lazy(() => import('./views/MoonSignView').then((m) => ({ default: m.MoonSignView })));

const VALID_TABS: ActiveTab[] = [
  'dashboard',
  'modules',
  'rashifal',
  'sukhi',
  'kundali',
  'panchang',
  'eclipse',
  'transit',
  'lalkitab',
  'numerology',
  'palmistry',
  'vastu',
  'profiles',
  'life',
  'gems',
  'upay',
  'learn',
  'moon-sign',
];

function tabFromUrl(): ActiveTab {
  try {
    const t = new URLSearchParams(window.location.search).get('tab');
    if (t && (VALID_TABS as string[]).includes(t)) return t as ActiveTab;
  } catch {}
  return 'dashboard';
}

type LalKitabMode = 'chart' | 'gyan';

function lalKitabViewFromUrl(): LalKitabMode {
  try {
    return new URLSearchParams(window.location.search).get('view') === 'gyan' ? 'gyan' : 'chart';
  } catch {
    return 'chart';
  }
}

export default function App() {
  // Privacy boots first: if the inactivity window has elapsed (auto-erase) or
  // "clear on exit" is on in a new session, old personal data is wiped before
  // anything reads it. bootResult tells the UI whether data was auto-erased.
  const [bootResult] = useState<PrivacyBootResult>(() => bootPrivacy());
  const [privacy, setPrivacy] = useState<PrivacySettings>(() => loadPrivacySettings());
  const [locked, setLocked] = useState<boolean>(() => hasPin());
  const [epoch, setEpoch] = useState(0);
  const [profiles, setProfiles] = useState<BirthProfile[]>(() => loadProfiles());
  const [activeId, setActiveId] = useState<string>(() => loadActiveProfileId());
  const [lang, setLang] = useState<Lang>(() => loadLang());
  const [theme, setTheme] = useState<'light' | 'dark'>(() => loadTheme());
  const [tab, setTab] = useState<ActiveTab>(() => tabFromUrl());
  const [lalKitabView, setLalKitabView] = useState<LalKitabMode>(() => lalKitabViewFromUrl());
  const [searchOpen, setSearchOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [scrollTarget, setScrollTarget] = useState<string | null>(null);
  const [pendingNewProfile, setPendingNewProfile] = useState(false);
  const install = useInstallPrompt();

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    saveTheme(theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = lang;
    saveLang(lang);
  }, [lang]);

  // Auto-lock after a period of inactivity when a PIN is set.
  useEffect(() => {
    if (!privacy.pinHash || locked || !privacy.autoLockMinutes) return;
    let last = Date.now();
    const bump = () => {
      last = Date.now();
    };
    const events: Array<keyof WindowEventMap> = ['pointerdown', 'keydown', 'touchstart', 'mousemove', 'scroll'];
    for (const ev of events) window.addEventListener(ev, bump, { passive: true });
    const timer = window.setInterval(() => {
      if (Date.now() - last >= privacy.autoLockMinutes * 60000) setLocked(true);
    }, 10000);
    return () => {
      for (const ev of events) window.removeEventListener(ev, bump);
      window.clearInterval(timer);
    };
  }, [privacy.pinHash, privacy.autoLockMinutes, locked]);

  // Keep the inactivity timestamp fresh while the app is actively used. The
  // engine throttles writes to once a minute, so pointer/keyboard/scroll bursts
  // are cheap. Also refresh when returning to a backgrounded tab.
  useEffect(() => {
    const bump = () => {
      touchActivity();
    };
    const events: Array<keyof WindowEventMap> = ['pointerdown', 'keydown', 'touchstart', 'scroll'];
    for (const ev of events) window.addEventListener(ev, bump, { passive: true });
    const onVisibility = () => {
      if (document.visibilityState === 'visible') bump();
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      for (const ev of events) window.removeEventListener(ev, bump);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  // Keep ?tab= (and Lal Kitab's ?view=gyan) in the URL in sync so refresh /
  // installed-app shortcuts reopen the same module (local history only — no network).
  const changeTab = useCallback((next: ActiveTab, view?: string) => {
    setTab(next);
    setScrollTarget(null);
    const nextLalKitab: LalKitabMode = next === 'lalkitab' && view === 'gyan' ? 'gyan' : 'chart';
    if (next === 'lalkitab') setLalKitabView(nextLalKitab);
    try {
      const url = new URL(window.location.href);
      if (next === 'dashboard') url.searchParams.delete('tab');
      else url.searchParams.set('tab', next);
      if (next === 'lalkitab' && nextLalKitab === 'gyan') url.searchParams.set('view', 'gyan');
      else url.searchParams.delete('view');
      window.history.replaceState(null, '', url.toString());
    } catch {}
    window.scrollTo(0, 0);
  }, []);

  const changeLalKitabView = useCallback((view: LalKitabMode) => {
    setLalKitabView(view);
    try {
      const url = new URL(window.location.href);
      if (view === 'gyan') url.searchParams.set('view', 'gyan');
      else url.searchParams.delete('view');
      window.history.replaceState(null, '', url.toString());
    } catch {}
  }, []);

  // Global keyboard shortcut: Ctrl/⌘+K or "/" opens unified search.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      const typing =
        !!el &&
        (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT' || el.isContentEditable);
      if (e.key.toLowerCase() === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setSearchOpen(true);
        return;
      }
      if (e.key === '/' && !typing && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const closeSearch = useCallback(() => setSearchOpen(false), []);

  const toast = (message: string, tone: ToastItem['tone'] = 'info') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  };

  // Tell the visitor when old personal data was erased because the inactivity
  // window had elapsed, so data disappearing never feels like a bug.
  useEffect(() => {
    if (!bootResult.autoErased) return;
    const days = bootResult.retentionDays;
    toast(
      lang === 'hi'
        ? `${days} दिन से अधिक न खोलने पर पुराना सहेजा डेटा अपने-आप मिटा दिया गया। सेटिंग्स व PIN सुरक्षित हैं।`
        : `Old saved data was auto-erased after ${days} ${days === 1 ? 'day' : 'days'} of inactivity. Settings and PIN were kept.`,
      'info'
    );
    // Runs once for the boot result captured before the first render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // After a cross-tab jump, wait for a lazily-loaded view to mount its anchor
  // (e.g. #muhurat-finder, #privacy-heading) and scroll to it.
  useEffect(() => {
    if (!scrollTarget) return;
    let cancelled = false;
    let tries = 0;
    let timer: number | undefined;
    const tick = () => {
      if (cancelled) return;
      const el = document.getElementById(scrollTarget);
      if (el) {
        try {
          el.scrollIntoView?.({ behavior: 'smooth', block: 'start' });
        } catch {}
        setScrollTarget(null);
        return;
      }
      if (tries++ < 80) timer = window.setTimeout(tick, 50);
      else setScrollTarget(null);
    };
    timer = window.setTimeout(tick, 0);
    return () => {
      cancelled = true;
      if (timer) window.clearTimeout(timer);
    };
  }, [scrollTarget, tab]);

  const activeProfile = useMemo(
    () => profiles.find((p) => p.id === activeId) || profiles[0] || DEFAULT_PROFILE,
    [profiles, activeId]
  );

  // Instant pure-TS calculations — zero network, zero API keys
  const kundali = useMemo(() => calculateKundali(activeProfile), [activeProfile]);
  const lalKitab = useMemo(() => analyzeLalKitab(kundali, activeProfile.date), [kundali, activeProfile.date]);
  const numerology = useMemo(
    () => calculateNumerology(activeProfile.name, activeProfile.date, activeProfile.gender),
    [activeProfile.name, activeProfile.date, activeProfile.gender]
  );
  // "Today" is the calendar date in the active profile's city time zone, not UTC.
  const todayStr = localDateStr(new Date(), activeProfile.tzOffsetMin);
  const panchang = useMemo(
    () =>
      calculatePanchang(
        todayStr,
        activeProfile.lat,
        activeProfile.lon,
        activeProfile.tzOffsetMin,
        activeProfile.cityName
      ),
    [todayStr, activeProfile.lat, activeProfile.lon, activeProfile.tzOffsetMin, activeProfile.cityName]
  );

  const handleSaveProfile = (p: BirthProfile) => {
    setProfiles((prev) => {
      const exists = prev.some((x) => x.id === p.id);
      const next = exists ? prev.map((x) => (x.id === p.id ? p : x)) : [p, ...prev];
      saveProfiles(next);
      return next;
    });
    setActiveId(p.id);
    saveActiveProfileId(p.id);
    toast(lang === 'hi' ? `${p.name} की प्रोफ़ाइल सहेजी गई` : `Saved profile: ${p.name}`, 'good');
  };

  const handleDeleteProfile = (id: string) => {
    setProfiles((prev) => {
      const next = prev.filter((x) => x.id !== id);
      saveProfiles(next);
      if (activeId === id && next[0]) {
        setActiveId(next[0].id);
        saveActiveProfileId(next[0].id);
      }
      return next;
    });
    toast(lang === 'hi' ? 'प्रोफ़ाइल हटाई गई' : 'Profile removed', 'info');
  };

  const handleImportAll = (list: BirthProfile[]) => {
    setProfiles(list);
    saveProfiles(list);
    setActiveId(list[0].id);
    saveActiveProfileId(list[0].id);
  };

  const handleShareWhatsApp = (text: string) => {
    const safe = privacy.safeShare ? redactShareText(text, activeProfile.name, lang) : text;
    const url = `https://wa.me/?text=${encodeURIComponent(safe)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handlePrivacyChange = (next: PrivacySettings) => {
    setPrivacy(next);
    if (!next.pinHash) setLocked(false);
  };

  const handleWipe = () => {
    setProfiles([DEFAULT_PROFILE]);
    setActiveId(DEFAULT_PROFILE.id);
    setEpoch((e) => e + 1);
  };

  const handleUnlock = () => setLocked(false);

  const handleEraseFromLock = () => {
    wipeAllData();
    setProfiles([DEFAULT_PROFILE]);
    setActiveId(DEFAULT_PROFILE.id);
    setPrivacy(loadPrivacySettings());
    setLocked(false);
    setEpoch((e) => e + 1);
  };

  const handleOpenSearch = () => setSearchOpen(true);

  const handleOpenMuhurat = () => {
    changeTab('panchang');
    setScrollTarget('muhurat-finder');
  };

  const handleOpenPrivacy = () => {
    changeTab('profiles');
    setScrollTarget('privacy-heading');
  };

  const handleNewProfile = () => {
    setPendingNewProfile(true);
    changeTab('profiles');
  };

  const handleStartNewHandled = () => setPendingNewProfile(false);

  const handleInstallApp = async () => {
    if (install.installed) {
      toast(
        lang === 'hi'
          ? 'DailyBodh इस डिवाइस पर पहले से इंस्टॉल है।'
          : 'DailyBodh is already installed on this device.',
        'info'
      );
      return;
    }
    const result = await requestInstall();
    if (result === 'accepted') {
      toast(
        lang === 'hi' ? 'DailyBodh इंस्टॉल हो रहा है…' : 'Installing DailyBodh…',
        'good'
      );
    } else if (result === 'unavailable') {
      toast(
        install.iosAvailable
          ? lang === 'hi'
            ? 'iPhone/iPad पर: Share बटन दबाएँ, फिर “Add to Home Screen” चुनें।'
            : 'On iPhone/iPad: tap Share, then “Add to Home Screen”.'
          : lang === 'hi'
            ? 'ब्राउज़र मेन्यू से “Install app” या “Add to Home Screen” चुनें।'
            : 'Open your browser menu and choose “Install app” or “Add to Home Screen”.',
        'info'
      );
    }
  };

  // While locked, the rest of the app is not mounted at all — no profile names,
  // charts, reports or chat content exist in the page for someone else to read.
  if (locked && privacy.pinHash) {
    return (
      <LockScreen
        lang={lang}
        onLangToggle={() => setLang((l) => (l === 'en' ? 'hi' : 'en'))}
        onSubmit={verifyPin}
        onUnlocked={handleUnlock}
        onErase={handleEraseFromLock}
      />
    );
  }

  const NAV_GROUPS: Array<{ id: string; en: string; hi: string; ids: ActiveTab[] }> = [
    { id: 'today', en: 'Today', hi: 'आज', ids: ['dashboard', 'modules', 'panchang', 'rashifal', 'eclipse', 'transit'] },
    { id: 'chart', en: 'Your chart', hi: 'आपकी कुंडली', ids: ['kundali', 'life', 'lalkitab', 'numerology', 'palmistry', 'vastu'] },
    { id: 'guide', en: 'Guide', hi: 'मार्गदर्शन', ids: ['upay', 'gems', 'learn', 'moon-sign'] },
    { id: 'ask', en: 'Ask', hi: 'पूछें', ids: ['sukhi'] },
    { id: 'you', en: 'You', hi: 'आप', ids: ['profiles'] },
  ];

  const navItems: Array<{ id: ActiveTab; icon: typeof Home; en: string; hi: string }> = [
    { id: 'dashboard', icon: Home, en: 'Overview', hi: 'सारांश' },
    { id: 'modules', icon: LayoutGrid, en: 'Modules', hi: 'मॉड्यूल' },
    { id: 'sukhi', icon: HeartHandshake, en: 'Sukhi AI', hi: 'सुखी AI' },
    { id: 'kundali', icon: Sun, en: 'Kundali', hi: 'कुंडली' },
    { id: 'life', icon: Briefcase, en: 'Life Areas', hi: 'जीवन क्षेत्र' },
    { id: 'panchang', icon: Calendar, en: 'Panchang', hi: 'पंचांग' },
    { id: 'rashifal', icon: Star, en: 'Rashifal', hi: 'राशिफल' },
    { id: 'eclipse', icon: Moon, en: 'Eclipse', hi: 'ग्रहण' },
    { id: 'transit', icon: ArrowUpDown, en: 'Transit', hi: 'गोचर' },
    { id: 'lalkitab', icon: BookOpen, en: 'Lal Kitab', hi: 'लाल किताब' },
    { id: 'numerology', icon: Hash, en: 'Numerology', hi: 'अंकशास्त्र' },
    { id: 'palmistry', icon: Hand, en: 'Palmistry', hi: 'हस्तरेखा' },
    { id: 'vastu', icon: Compass, en: 'Vastu', hi: 'वास्तु' },
    { id: 'upay', icon: Flame, en: 'Upay', hi: 'उपाय' },
    { id: 'gems', icon: Gem, en: 'Gems', hi: 'रत्न' },
    { id: 'learn', icon: GraduationCap, en: 'Guide', hi: 'मार्गदर्शिका' },
    { id: 'moon-sign', icon: MoonStar, en: 'Moon Sign', hi: 'चंद्र राशि' },
    { id: 'profiles', icon: Users, en: 'Profiles', hi: 'प्रोफ़ाइल' },
  ];

  const MODULE_TABS: ActiveTab[] = [
    'modules',
    'panchang',
    'rashifal',
    'kundali',
    'life',
    'transit',
    'eclipse',
    'lalkitab',
    'numerology',
    'palmistry',
    'vastu',
    'upay',
    'gems',
    'learn',
    'moon-sign',
  ];

  const bottomNavItems: Array<{
    id: string;
    target: ActiveTab;
    icon: typeof Home;
    en: string;
    hi: string;
    active: boolean;
    center?: boolean;
  }> = [
    { id: 'home', target: 'dashboard', icon: Home, en: 'Home', hi: 'होम', active: tab === 'dashboard' },
    {
      id: 'modules',
      target: 'modules',
      icon: LayoutGrid,
      en: 'Modules',
      hi: 'मॉड्यूल',
      active: MODULE_TABS.includes(tab),
    },
    { id: 'ask', target: 'sukhi', icon: Sparkles, en: 'Ask', hi: 'पूछें', active: tab === 'sukhi', center: true },
    { id: 'you', target: 'profiles', icon: User, en: 'You', hi: 'आप', active: tab === 'profiles' },
  ];

  const profileSelect = (extraClass: string) => (
    <select
      aria-label={lang === 'hi' ? 'सक्रिय प्रोफ़ाइल' : 'Active profile'}
      className={`input-field py-1.5 px-2.5 text-xs font-semibold ${extraClass}`}
      value={activeProfile.id}
      onChange={(e) => {
        setActiveId(e.target.value);
        saveActiveProfileId(e.target.value);
        toast(lang === 'hi' ? 'प्रोफ़ाइल बदली गई' : 'Switched active profile', 'info');
      }}
    >
      {profiles.map((p) => (
        <option key={p.id} value={p.id}>
          {p.name}
        </option>
      ))}
    </select>
  );

  const languageToggle = () => (
    <button
      onClick={() => setLang((l) => (l === 'en' ? 'hi' : 'en'))}
      className="btn-secondary py-1.5 px-2.5 text-xs"
      title="Toggle English / Hindi"
      aria-label={lang === 'en' ? 'Switch to Hindi' : 'Switch to English'}
    >
      <Languages className="w-4 h-4" />
      <span>{lang === 'en' ? 'हिन्दी' : 'EN'}</span>
    </button>
  );

  const themeToggle = () => (
    <button
      onClick={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
      className="btn-secondary py-1.5 px-2.5"
      aria-label={theme === 'light' ? (lang === 'hi' ? 'डार्क मोड चालू करें' : 'Switch to dark theme') : lang === 'hi' ? 'लाइट मोड चालू करें' : 'Switch to light theme'}
    >
      {theme === 'light' ? <Moon className="w-4 h-4" /> : <SunMedium className="w-4 h-4" />}
    </button>
  );

  return (
    <div className="min-h-screen flex flex-col">
      <a href="#main-content" className="skip-link no-print">
        {lang === 'hi' ? 'मुख्य सामग्री पर जाएँ' : 'Skip to main content'}
      </a>

      {/* Top Header */}
      <header className="dh-header sticky top-0 z-40 border-b border-[var(--border)] no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-2">
          <button
            onClick={() => changeTab('dashboard')}
            className="flex items-center gap-2 sm:gap-2.5 cursor-pointer shrink-0"
            aria-label={lang === 'hi' ? 'DailyBodh Astro — सारांश' : 'DailyBodh Astro — Overview'}
          >
            <img src={`${import.meta.env.BASE_URL}favicon.svg`} alt="" className="w-8 h-8 rounded-lg shadow-sm" />
            <div className="text-left leading-tight">
              <div className="font-display font-bold text-sm sm:text-lg tracking-tight">DailyBodh Astro</div>
              <div className="hidden sm:block text-[10px] font-semibold text-white/80 tracking-wide uppercase">
                {lang === 'hi' ? 'निःशुल्क • ऑफ़लाइन' : 'Free • Offline-first'}
              </div>
            </div>
          </button>

          {/* Desktop controls */}
          <div className="hidden sm:flex items-center gap-2">
            {profileSelect('w-auto max-w-[170px]')}
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="btn-secondary py-1.5 px-2.5 text-xs"
              title={lang === 'hi' ? 'खोजें (Ctrl+K)' : 'Search (Ctrl+K)'}
              aria-label={lang === 'hi' ? 'खोजें' : 'Search'}
            >
              <Search className="w-4 h-4" />
              <span>{lang === 'hi' ? 'खोजें' : 'Search'}</span>
              <kbd className="hidden lg:inline text-[10px] font-mono opacity-60 border border-[var(--border)] rounded px-1">/</kbd>
            </button>
            {privacy.pinHash && (
              <button
                type="button"
                onClick={() => setLocked(true)}
                className="btn-secondary py-1.5 px-2.5"
                title={lang === 'hi' ? 'ऐप लॉक करें' : 'Lock app'}
                aria-label={lang === 'hi' ? 'ऐप लॉक करें' : 'Lock app'}
              >
                <Lock className="w-4 h-4" />
              </button>
            )}
            {languageToggle()}
            {themeToggle()}
          </div>

          {/* Mobile controls */}
          <div className="flex sm:hidden items-center gap-1.5">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="btn-secondary py-1.5 px-2.5"
              aria-label={lang === 'hi' ? 'खोजें' : 'Search'}
            >
              <Search className="w-4 h-4" />
            </button>
            {privacy.pinHash && (
              <button
                type="button"
                onClick={() => setLocked(true)}
                className="btn-secondary py-1.5 px-2.5"
                aria-label={lang === 'hi' ? 'ऐप लॉक करें' : 'Lock app'}
              >
                <Lock className="w-4 h-4" />
              </button>
            )}
            {languageToggle()}
            {themeToggle()}
          </div>
        </div>

        {/* Mobile profile selector row */}
        <div className="sm:hidden px-4 pb-2 flex items-center gap-2">
          <span className="text-[11px] font-semibold text-white/80 shrink-0">
            {lang === 'hi' ? 'प्रोफ़ाइल:' : 'Profile:'}
          </span>
          {profileSelect('flex-1 min-w-0')}
        </div>

        {/* Navigation Strip — grouped, like the docs site. Eleven flat items was a wall;
            four named groups with the same items is easier to scan. */}
        <nav
          aria-label={lang === 'hi' ? 'मुख्य मॉड्यूल' : 'Main modules'}
          className="max-w-7xl mx-auto px-4 sm:px-6 pb-2.5 overflow-x-auto no-scrollbar"
        >
          <div className="flex gap-4 w-max sm:w-auto items-end">
            {NAV_GROUPS.map((g) => (
              <div key={g.id} role="group" aria-label={lang === 'hi' ? g.hi : g.en} className="flex flex-col gap-1">
                <span
                  aria-hidden="true"
                  className="text-[10px] uppercase tracking-wider font-bold text-white/65 px-1"
                >
                  {lang === 'hi' ? g.hi : g.en}
                </span>
                <div className="flex gap-1.5">
                  {g.ids.map((id) => {
                    const item = navItems.find((n) => n.id === id);
                    if (!item) return null;
                    const Icon = item.icon;
                    const active = tab === item.id;
                    return (
                      <button
                        key={item.id}
                        onClick={() => changeTab(item.id)}
                        aria-current={active ? 'page' : undefined}
                        className={`dh-chip cursor-pointer ${active ? 'dh-chip-active' : 'dh-chip-idle'}`}
                      >
                        <Icon className="w-4 h-4" />
                        {lang === 'hi' ? item.hi : item.en}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </nav>
      </header>

      <PwaNotices lang={lang} />

      {/* Main Content */}
      <main
        key={epoch}
        id="main-content"
        tabIndex={-1}
        className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 pt-6 sm:pt-8 pb-28 sm:pb-8"
      >
        {tab === 'dashboard' && (
          <DashboardView
            profile={activeProfile}
            kundali={kundali}
            numerology={numerology}
            panchang={panchang}
            lalKitab={lalKitab}
            lang={lang}
            onNavigate={changeTab}
            onShareWhatsApp={handleShareWhatsApp}
            retentionDays={privacy.retentionDays}
            privateMode={privacy.privateMode}
            installed={install.installed}
            onOpenSearch={handleOpenSearch}
            onOpenPrivacy={handleOpenPrivacy}
            onAddProfile={handleNewProfile}
            onOpenMuhurat={handleOpenMuhurat}
            onInstall={handleInstallApp}
          />
        )}
        {tab === 'modules' && (
          <ModulesView
            lang={lang}
            onNavigate={changeTab}
            onOpenMuhurat={handleOpenMuhurat}
            onOpenPrivacy={handleOpenPrivacy}
            onInstall={handleInstallApp}
          />
        )}
        <Suspense
          fallback={
            <div
              role="status"
              aria-live="polite"
              className="surface-card p-10 flex flex-col items-center justify-center gap-3 text-sm text-[var(--text-muted)]"
            >
              <Loader2 className="w-6 h-6 animate-spin text-[var(--accent)]" />
              <span>{lang === 'hi' ? 'लोड हो रहा है…' : 'Loading module…'}</span>
            </div>
          }
        >
          {tab === 'eclipse' && <EclipseView lang={lang} />}
          {tab === 'rashifal' && (
            <RashifalView dateStr={todayStr} moonRashi={kundali.moonRashi} lang={lang} />
          )}
          {tab === 'life' && (
            <LifeAreasView profile={activeProfile} kundali={kundali} lang={lang} onNavigate={changeTab} />
          )}
          {tab === 'gems' && <GemsView kundali={kundali} lang={lang} onNavigate={changeTab} />}
          {tab === 'upay' && <UpayView lang={lang} />}
          {tab === 'learn' && <LearnView lang={lang} />}
          {tab === 'moon-sign' && <MoonSignView key={activeProfile.id} profile={activeProfile} lang={lang} />}
          {tab === 'transit' && <TransitView lang={lang} profile={activeProfile} kundali={kundali} />}
          {tab === 'sukhi' && (
            <SukhiView
              activeProfile={activeProfile}
              lang={lang}
              safeShare={privacy.safeShare}
              onToast={toast}
              onShareWhatsApp={handleShareWhatsApp}
            />
          )}
          {tab === 'kundali' && (
            <KundaliView
              profile={activeProfile}
              kundali={kundali}
              allProfiles={profiles}
              lang={lang}
              onShareWhatsApp={handleShareWhatsApp}
            />
          )}
          {tab === 'panchang' && (
            <PanchangView
              key={activeProfile.id}
              defaultCityName={activeProfile.cityName}
              defaultLat={activeProfile.lat}
              defaultLon={activeProfile.lon}
              defaultTz={activeProfile.tzOffsetMin}
              lang={lang}
            />
          )}
          {tab === 'lalkitab' && (
            <LalKitabView
              profile={activeProfile}
              kundali={kundali}
              lalKitab={lalKitab}
              lang={lang}
              view={lalKitabView}
              onViewChange={changeLalKitabView}
            />
          )}
          {tab === 'numerology' && (
            <NumerologyView
              profile={activeProfile}
              numerology={numerology}
              lang={lang}
              safeShare={privacy.safeShare}
              onShareWhatsApp={handleShareWhatsApp}
              onToast={toast}
            />
          )}
          {tab === 'palmistry' && <PalmistryView lang={lang} />}
          {tab === 'vastu' && <VastuView lang={lang} onToast={toast} />}
          {tab === 'profiles' && (
            <ProfilesView
              profiles={profiles}
              activeId={activeProfile.id}
              lang={lang}
              onSelect={(id) => {
                setActiveId(id);
                saveActiveProfileId(id);
                toast(lang === 'hi' ? 'प्रोफ़ाइल सक्रिय हुई' : 'Active profile updated', 'good');
              }}
              onSaveProfile={handleSaveProfile}
              onDeleteProfile={handleDeleteProfile}
              onImportAll={handleImportAll}
              onToast={toast}
              onPrivacyChange={handlePrivacyChange}
              onLockNow={() => setLocked(true)}
              onWipe={handleWipe}
              startNew={pendingNewProfile}
              onStartNewHandled={handleStartNewHandled}
            />
          )}
        </Suspense>
      </main>

      {/* Footer */}
      <footer className="border-t border-[var(--border)] bg-[var(--bg-muted)]/60 py-6 mt-8 no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 text-center space-y-2 text-xs text-[var(--text-muted)]">
          <p className="font-semibold text-[var(--text)]">
            DailyBodh Astro — 100% Free • Zero Paid APIs • Zero Server • All Calculations Run On-Device
          </p>
          <p className="max-w-3xl mx-auto leading-relaxed">
            {lang === 'hi'
              ? 'अस्वीकरण: सभी कुंडली, पंचांग, राशिफल, जीवन क्षेत्र, रत्न-रुद्राक्ष, उपाय-मंत्र, लाल किताब, अंकशास्त्र, हस्तरेखा व वास्तु निष्कर्ष पारंपरिक सांस्कृतिक मार्गदर्शन व शैक्षिक उद्देश्य के लिए हैं। यह चिकित्सा, कानूनी या वित्तीय सलाह का विकल्प नहीं है। आपका डेटा कभी भी इस डिवाइस से बाहर नहीं जाता।'
              : 'Disclaimer: All Astrology, Rashifal, Life Areas, Gems & Rudraksha, Upay, Panchang, Lal Kitab, Numerology, Palmistry, and Vastu outputs are provided for traditional cultural reflection and educational guidance only — not medical, legal, or guaranteed financial advice. Your data never leaves your browser.'}
          </p>
          <p className="pt-1">
            <a
              href={`${import.meta.env.BASE_URL}bodh/`}
              className="font-semibold text-[var(--accent)] hover:underline"
            >
              {lang === 'hi' ? 'बोध लाइब्रेरी — निःशुल्क शास्त्र, पाठ व प्रश्नोत्तर' : 'Bodh Library — free scriptures, lessons & Q&A'}
            </a>
          </p>
        </div>
      </footer>

      {/* Mobile bottom tabs (warm Bento style): Home · Modules · Ask · You */}
      <nav
        aria-label={lang === 'hi' ? 'मुख्य टैब' : 'Main tabs'}
        className="bottom-nav sm:hidden no-print"
      >
        {bottomNavItems.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => changeTab(item.target)}
              aria-current={item.active ? 'page' : undefined}
              className={`nav-item ${item.active ? 'active' : ''} ${item.center ? 'center' : ''}`}
            >
              <span className={`nav-ic ${item.center ? 'center' : ''}`} aria-hidden="true">
                <Icon className={item.center ? 'w-5 h-5' : 'w-[19px] h-[19px]'} />
              </span>
              <span>{lang === 'hi' ? item.hi : item.en}</span>
            </button>
          );
        })}
      </nav>

      {/* Sukhi floating button - same place as the docs site: bottom right, above the
          fold, always reachable. The nav already has a Sukhi tab; this is the shortcut
          people look for when they are scrolled deep in another view. On phones it
          sits above the bottom tab bar. */}
      {tab !== 'sukhi' && (
        <button
          type="button"
          onClick={() => changeTab('sukhi')}
          aria-label={lang === 'hi' ? 'सुखी AI खोलें' : 'Open Sukhi AI'}
          className="fixed right-4 bottom-24 sm:right-5 sm:bottom-6 z-40 h-14 px-4 rounded-full shadow-lg
                     flex items-center justify-center gap-2 text-white font-bold text-sm whitespace-nowrap no-print
                     transition-transform hover:scale-105 active:scale-95"
          style={{
            background: 'linear-gradient(145deg, #7c4dff, #5b21b6)',
            boxShadow: '0 6px 20px rgba(91,33,182,.42)'
          }}
        >
          <Sparkles className="w-5 h-5 shrink-0" aria-hidden="true" />
          <span>{lang === 'hi' ? 'सुखी AI' : 'Sukhi AI'}</span>
        </button>
      )}

      <SearchDialog open={searchOpen} onClose={closeSearch} lang={lang} onNavigate={changeTab} />
      <ToastContainer toasts={toasts} />
    </div>
  );
}
