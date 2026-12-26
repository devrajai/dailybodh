import { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Calendar,
  Compass,
  Hand,
  Hash,
  HeartHandshake,
  Home,
  Languages,
  Moon,
  Sun,
  SunMedium,
  Users, Sparkles } from 'lucide-react';
import type { ActiveTab, BirthProfile, Lang } from './engines/types';
import { calculateKundali, calculatePanchang } from './engines/vedic';
import { analyzeLalKitab } from './engines/lalkitab';
import { calculateNumerology } from './engines/numerology';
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
import { KundaliView } from './views/KundaliView';
import { PanchangView } from './views/PanchangView';
import { EclipseView } from './views/EclipseView';
import { TransitView } from './views/TransitView';
import { LalKitabView } from './views/LalKitabView';
import { NumerologyView } from './views/NumerologyView';
import { PalmistryView } from './views/PalmistryView';
import { VastuView } from './views/VastuView';
import { SukhiView } from './views/SukhiView';
import { ProfilesView } from './views/ProfilesView';
import { ToastContainer, type ToastItem } from './components/Toast';

export default function App() {
  const [profiles, setProfiles] = useState<BirthProfile[]>(() => loadProfiles());
  const [activeId, setActiveId] = useState<string>(() => loadActiveProfileId());
  const [lang, setLang] = useState<Lang>(() => loadLang());
  const [theme, setTheme] = useState<'light' | 'dark'>(() => loadTheme());
  const [tab, setTab] = useState<ActiveTab>('dashboard');
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    saveTheme(theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = lang;
    saveLang(lang);
  }, [lang]);

  const toast = (message: string, tone: ToastItem['tone'] = 'info') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  };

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
  const todayStr = new Date().toISOString().slice(0, 10);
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
    const url = `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const NAV_GROUPS: Array<{ id: string; en: string; hi: string; ids: ActiveTab[] }> = [
    { id: 'today', en: 'Today', hi: 'आज', ids: ['dashboard', 'panchang', 'eclipse', 'transit'] },
    { id: 'chart', en: 'Your chart', hi: 'आपकी कुंडली', ids: ['kundali', 'lalkitab', 'numerology', 'palmistry', 'vastu'] },
    { id: 'ask', en: 'Ask', hi: 'पूछें', ids: ['sukhi'] },
    { id: 'you', en: 'You', hi: 'आप', ids: ['profiles'] },
  ];

  const navItems: Array<{ id: ActiveTab; icon: typeof Home; en: string; hi: string }> = [
    { id: 'dashboard', icon: Home, en: 'Overview', hi: 'सारांश' },
    { id: 'sukhi', icon: HeartHandshake, en: 'Sukhi AI', hi: 'सुखी AI' },
    { id: 'kundali', icon: Sun, en: 'Kundali', hi: 'कुंडली' },
    { id: 'panchang', icon: Calendar, en: 'Panchang', hi: 'पंचांग' },
    { id: 'eclipse', icon: Moon, en: 'Eclipse', hi: 'ग्रहण' },
    { id: 'transit', icon: ArrowUpDown, en: 'Transit', hi: 'गोचर' },
    { id: 'lalkitab', icon: BookOpen, en: 'Lal Kitab', hi: 'लाल किताब' },
    { id: 'numerology', icon: Hash, en: 'Numerology', hi: 'अंकशास्त्र' },
    { id: 'palmistry', icon: Hand, en: 'Palmistry', hi: 'हस्तरेखा' },
    { id: 'vastu', icon: Compass, en: 'Vastu', hi: 'वास्तु' },
    { id: 'profiles', icon: Users, en: 'Profiles', hi: 'प्रोफ़ाइल' },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Header */}
      <header className="sticky top-0 z-40 backdrop-blur-md bg-[var(--bg)]/90 border-b border-[var(--border)] no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <button
            onClick={() => setTab('dashboard')}
            className="flex items-center gap-2.5 cursor-pointer shrink-0"
          >
            <img src={`${import.meta.env.BASE_URL}favicon.svg`} alt="DailyBodh Astro" className="w-8 h-8 rounded-lg shadow-sm" />
            <div className="text-left leading-tight">
              <div className="font-display font-bold text-base sm:text-lg tracking-tight">DailyBodh Astro</div>
              <div className="text-[10px] font-semibold text-[var(--accent)] tracking-wide uppercase">
                {lang === 'hi' ? 'निःशुल्क • ऑफलाइन' : 'Free • Zero-API'}
              </div>
            </div>
          </button>

          <div className="flex items-center gap-2">
            <select
              aria-label="Active profile"
              className="hidden sm:block input-field py-1.5 px-2.5 text-xs font-semibold w-auto max-w-[170px]"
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

            <button
              onClick={() => setLang((l) => (l === 'en' ? 'hi' : 'en'))}
              className="btn-secondary py-1.5 px-2.5 text-xs"
              title="Toggle English / Hindi"
            >
              <Languages className="w-4 h-4" />
              <span>{lang === 'en' ? 'हिन्दी' : 'EN'}</span>
            </button>

            <button
              onClick={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
              className="btn-secondary py-1.5 px-2.5"
              aria-label="Toggle theme"
            >
              {theme === 'light' ? <Moon className="w-4 h-4" /> : <SunMedium className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Navigation Strip — grouped, like the docs site. Nine flat items was a wall;
            three named groups with the same items is easier to scan. */}
        <nav className="max-w-7xl mx-auto px-4 sm:px-6 pb-2.5 overflow-x-auto no-scrollbar">
          <div className="flex gap-4 w-max sm:w-auto items-end">
            {NAV_GROUPS.map((g) => (
              <div key={g.id} className="flex flex-col gap-1">
                <span className="text-[10px] uppercase tracking-wider font-bold text-[var(--text-muted)] opacity-70 px-1">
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
                        onClick={() => setTab(item.id)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition
                          ${active
                            ? 'bg-[var(--accent)] text-white shadow-sm'
                            : 'text-[var(--text-muted)] hover:bg-[var(--bg-muted)] hover:text-[var(--text)]'
                          }`}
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

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {tab === 'dashboard' && (
          <DashboardView
            profile={activeProfile}
            kundali={kundali}
            numerology={numerology}
            panchang={panchang}
            lalKitab={lalKitab}
            lang={lang}
            onNavigate={setTab}
            onShareWhatsApp={handleShareWhatsApp}
          />
        )}
        {tab === 'eclipse' && <EclipseView lang={lang} />}
        {tab === 'transit' && <TransitView lang={lang} />}

        {tab === 'sukhi' && (
          <SukhiView
            activeProfile={activeProfile}
            lang={lang}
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
            defaultCityName={activeProfile.cityName}
            defaultLat={activeProfile.lat}
            defaultLon={activeProfile.lon}
            defaultTz={activeProfile.tzOffsetMin}
            lang={lang}
          />
        )}
        {tab === 'lalkitab' && (
          <LalKitabView profile={activeProfile} kundali={kundali} lalKitab={lalKitab} lang={lang} />
        )}
        {tab === 'numerology' && (
          <NumerologyView
            profile={activeProfile}
            numerology={numerology}
            lang={lang}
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
          />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-[var(--border)] bg-[var(--bg-muted)]/60 py-6 mt-8 no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 text-center space-y-2 text-xs text-[var(--text-muted)]">
          <p className="font-semibold text-[var(--text)]">
            DailyBodh Astro — 100% Free • Zero Paid APIs • Zero Server • All Calculations Run On-Device
          </p>
          <p className="max-w-3xl mx-auto leading-relaxed">
            {lang === 'hi'
              ? 'अस्वीकरण: सभी कुंडली, पंचांग, लाल किताब, अंकशास्त्र, हस्तरेखा व वास्तु निष्कर्ष पारंपरिक सांस्कृतिक मार्गदर्शन व शैक्षिक उद्देश्य के लिए हैं। यह चिकित्सा, कानूनी या वित्तीय सलाह का विकल्प नहीं है। आपका डेटा कभी भी इस डिवाइस से बाहर नहीं जाता।'
              : 'Disclaimer: All Astrology, Panchang, Lal Kitab, Numerology, Palmistry, and Vastu outputs are provided for traditional cultural reflection and educational guidance only — not medical, legal, or guaranteed financial advice. Your data never leaves your browser.'}
          </p>
        </div>
      </footer>


      {/* Sukhi floating button - same place as the docs site: bottom right, above the
          fold, always reachable. The nav already has a Sukhi tab; this is the shortcut
          people look for when they are scrolled deep in another view. */}
      {tab !== 'sukhi' && (
        <button
          type="button"
          onClick={() => setTab('sukhi')}
          aria-label={lang === 'hi' ? 'सुखी AI खोलें' : 'Open Sukhi AI'}
          className="fixed right-5 bottom-6 z-40 w-14 h-14 rounded-full shadow-lg
                     flex items-center justify-center text-white no-print
                     transition-transform hover:scale-105 active:scale-95"
          style={{
            background: 'linear-gradient(145deg, #7c4dff, #5b21b6)',
            boxShadow: '0 6px 20px rgba(91,33,182,.42)'
          }}
        >
          <Sparkles className="w-6 h-6" />
        </button>
      )}

      <ToastContainer toasts={toasts} />
    </div>
  );
}
