import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ChevronRight,
  Clock,
  Compass,
  Hand,
  LayoutGrid,
  Lock,
  Moon,
  Plus,
  Printer,
  Search,
  Share2,
  Smartphone,
  Sparkles,
  Star,
  Sunrise,
  Sunset,
  Wifi,
  WifiOff,
} from 'lucide-react';
import type { ActiveTab, BirthProfile, Lang, PlanetKey } from '../engines/types';
import {
  NAKSHATRAS,
  PLANET_INFO,
  RASHIS,
  formatTimeInTz,
  type KundaliData,
  type PanchangData,
} from '../engines/vedic';
import type { NumerologyResult } from '../engines/numerology';
import type { LalKitabAnalysis } from '../engines/lalkitab';
import { formatDateDDMMYY } from '../engines/date';
import { festivalsOn, upcomingFestivals, festivalKindLabel } from '../engines/almanac';
import {
  RASHIFAL_YEARS,
  getDailyRashifal,
  loadRashifalYear,
  rashiName,
  type DailyRashifal,
} from '../engines/almanac';
import { findDayWindows, MUHURAT_PURPOSES, windowNote, type MuhuratWindow } from '../engines/muhurat';
import { evaluateVastu, DEFAULT_VASTU_PLAN } from '../engines/vastu';
import { generatePalmReading, DEFAULT_PALM_SELECTION } from '../engines/palmistry';
import {
  loadLalKitabLibrary,
  seriesCounts,
  seriesLabel,
  type LkLibrary,
} from '../engines/lalkitab-gyan';
import { fetchEclipses, toIST, type EclipseFile } from '../engines/data';
import { retentionText } from '../engines/privacy';
import { MODULE_COUNT } from '../components/ModuleCatalog';

interface DashboardViewProps {
  profile: BirthProfile;
  kundali: KundaliData;
  numerology: NumerologyResult;
  panchang: PanchangData;
  lalKitab: LalKitabAnalysis;
  lang: Lang;
  onNavigate: (tab: ActiveTab, view?: string) => void;
  onShareWhatsApp: (text: string) => void;
  /** Inactivity window (days) shown in the privacy strip, 0 = until manual wipe. */
  retentionDays?: number;
  privateMode?: boolean;
  installed?: boolean;
  onOpenSearch?: () => void;
  onOpenPrivacy?: () => void;
  onAddProfile?: () => void;
  onOpenMuhurat?: () => void;
  onInstall?: () => void;
}

const T = (lang: Lang, en: string, hi: string) => (lang === 'hi' ? hi : en);

function tzLabel(offsetMin: number): string {
  if (offsetMin === 330) return 'IST';
  const sign = offsetMin >= 0 ? '+' : '−';
  const abs = Math.abs(offsetMin);
  const h = Math.floor(abs / 60);
  const m = abs % 60;
  return `UTC${sign}${h}${m ? `:${String(m).padStart(2, '0')}` : ''}`;
}

function planetLabel(p: PlanetKey, lang: Lang): string {
  return PLANET_INFO[p]?.[lang] ?? p;
}

const LK_STATUS: Record<string, { en: string; hi: string }> = {
  Exalted: { en: 'Exalted', hi: 'उच्च' },
  Debilitated: { en: 'Debilitated', hi: 'नीच' },
  'Pakka Ghar': { en: 'Pakka Ghar', hi: 'पक्का घर' },
  Sleeping: { en: 'Sleeping', hi: 'सोया हुआ' },
  Active: { en: 'Active', hi: 'सक्रिय' },
};

/** The Vastu and Palmistry tiles preview the starter selections these tools open with. */
const STARTER_VASTU = evaluateVastu(DEFAULT_VASTU_PLAN);
const STARTER_PALM = generatePalmReading(DEFAULT_PALM_SELECTION);

function useOnline(): boolean {
  const [online, setOnline] = useState<boolean>(() =>
    typeof navigator === 'undefined' ? true : navigator.onLine !== false
  );
  useEffect(() => {
    const up = () => setOnline(true);
    const down = () => setOnline(false);
    window.addEventListener('online', up);
    window.addEventListener('offline', down);
    setOnline(navigator.onLine !== false);
    return () => {
      window.removeEventListener('online', up);
      window.removeEventListener('offline', down);
    };
  }, []);
  return online;
}

interface EclipseItem {
  date: string;
  time: string;
  kind: 'solar' | 'lunar';
  central: boolean;
}

export function DashboardView({
  profile,
  kundali,
  numerology,
  panchang,
  lalKitab,
  lang,
  onNavigate,
  onShareWhatsApp,
  retentionDays = 3,
  privateMode = false,
  installed = false,
  onOpenSearch,
  onOpenPrivacy,
  onAddProfile,
  onOpenMuhurat,
  onInstall,
}: DashboardViewProps) {
  const online = useOnline();
  const todayStr = panchang.dateStr;
  const moonRashi = kundali.moonRashi;
  const moonPl = kundali.planets.find((p) => p.planet === 'Moon');
  const todayFestivals = festivalsOn(todayStr);
  const upcoming = upcomingFestivals(todayStr, 30, 3);

  const sunrise = formatTimeInTz(panchang.sunrise, profile.tzOffsetMin);
  const sunset = formatTimeInTz(panchang.sunset, profile.tzOffsetMin);
  const rahuStart = formatTimeInTz(panchang.rahuKaal.start, profile.tzOffsetMin);
  const rahuEnd = formatTimeInTz(panchang.rahuKaal.end, profile.tzOffsetMin);

  // Today's rashifal for the active Moon sign (compact yearly file, lazy-cached).
  const [rashi, setRashi] = useState<DailyRashifal | null | undefined>(undefined);
  const rashifalYear = Number(todayStr.slice(0, 4));
  useEffect(() => {
    let alive = true;
    if (!RASHIFAL_YEARS.includes(rashifalYear)) {
      setRashi(null);
      return;
    }
    loadRashifalYear(rashifalYear).then((data) => {
      if (!alive) return;
      setRashi(getDailyRashifal(data, todayStr, moonRashi, lang));
    });
    return () => {
      alive = false;
    };
  }, [todayStr, moonRashi, lang, rashifalYear]);

  // Gyan Kosh index count (index only — never transcripts).
  const [gyan, setGyan] = useState<LkLibrary | null | undefined>(undefined);
  useEffect(() => {
    let alive = true;
    loadLalKitabLibrary().then((lib) => {
      if (alive) setGyan(lib);
    });
    return () => {
      alive = false;
    };
  }, []);
  const topSeries = useMemo(() => {
    if (!gyan) return [];
    return Object.entries(seriesCounts(gyan))
      .sort((a, b) => b[1] - a[1])
      .slice(0, 2)
      .map(([id, count]) => ({ id, count, label: seriesLabel(gyan, id, lang) }));
  }, [gyan, lang]);
  const gyanCount = gyan ? gyan.count || gyan.lessons.length : null;

  // Next eclipse after today from the offline JPL calendar.
  const [eclipses, setEclipses] = useState<EclipseFile | null | undefined>(undefined);
  useEffect(() => {
    let alive = true;
    fetchEclipses().then((data) => {
      if (alive) setEclipses(data);
    });
    return () => {
      alive = false;
    };
  }, []);
  const eclipseInfo = useMemo(() => {
    if (!eclipses) return { next: null as EclipseItem | null, total: 0, years: '' };
    const list: EclipseItem[] = [
      ...eclipses.solar.map((e) => ({ date: e.date, time: e.time, kind: 'solar' as const, central: !!e.central })),
      ...eclipses.lunar.map((e) => ({ date: e.date, time: e.time, kind: 'lunar' as const, central: !!e.central })),
    ].sort((a, b) => `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`));
    const ys = list.map((e) => Number(e.date.slice(0, 4))).filter(Number.isFinite);
    return {
      next: list.find((e) => e.date >= todayStr) || null,
      total: list.length,
      years: ys.length ? `${Math.min(...ys)}–${Math.max(...ys)}` : '',
    };
  }, [eclipses, todayStr]);

  // Today's daytime muhurat windows (good Choghadiya + Abhijit, Rahu Kaal cut out).
  const muhurat = useMemo(() => {
    const windows: MuhuratWindow[] = findDayWindows(panchang);
    const now = Date.now();
    const active = windows.filter((w) => w.start.getTime() <= now && now < w.end.getTime());
    const current = active.find((w) => w.source === 'abhijit') || active.find((w) => w.quality === 'best') || active[0] || null;
    const next =
      windows
        .filter((w) => w.start.getTime() > now)
        .sort((a, b) => a.start.getTime() - b.start.getTime())[0] || null;
    return { current, next };
  }, [panchang]);

  // Kundali tile helpers
  const occupiedHouses = useMemo(() => new Set(kundali.planets.map((p) => p.house)), [kundali.planets]);
  const dashaLabel = kundali.currentMahadasha
    ? `${planetLabel(kundali.currentMahadasha.lord, lang)}${
        kundali.currentAntardasha ? `–${planetLabel(kundali.currentAntardasha.lord, lang)}` : ''
      }`
    : T(lang, '—', '—');

  // Sade Sati tile helpers
  const sade = kundali.sadeSati;
  const sadeStep = !sade.active
    ? -1
    : sade.phase.en.startsWith('Rising')
      ? 0
      : sade.phase.en.startsWith('Peak')
        ? 1
        : 2;
  const saturnSign = RASHIS[sade.transitSaturnRashi][lang];

  // Lal Kitab Varshphal tile helpers
  const varsh = lalKitab.varshphal;
  const varshOccupants = varsh.occupants.map((p) => planetLabel(p, lang)).join(' + ');
  const varshStatus = varsh.yearLordStatus ? LK_STATUS[varsh.yearLordStatus]?.[lang] ?? varsh.yearLordStatus : '';
  const varshTitle = varsh.occupants.length
    ? T(lang, `House ${varsh.yearHouse} · ${varshOccupants}`, `भाव ${varsh.yearHouse} · ${varshOccupants}`)
    : T(
        lang,
        `House ${varsh.yearHouse} · Year lord ${planetLabel(varsh.yearLord, lang)}`,
        `भाव ${varsh.yearHouse} · वर्षेश ${planetLabel(varsh.yearLord, lang)}`
      );

  const shareSummary =
    lang === 'hi'
      ? `✨ DailyBodh Astro — ${profile.name} का सार\nलग्न: ${RASHIS[kundali.lagnaRashi].hi}\nचंद्र राशि: ${RASHIS[kundali.moonRashi].hi}\nमूलांक: ${numerology.mulank} | भाग्यांक: ${numerology.bhagyank}\nदशा: ${kundali.currentMahadasha ? PLANET_INFO[kundali.currentMahadasha.lord].hi : '-'}\nआज की तिथि: ${panchang.paksha.hi} ${panchang.tithiName.hi}`
      : `✨ DailyBodh Astro — ${profile.name}'s Life Snapshot\nLagna: ${RASHIS[kundali.lagnaRashi].en}\nMoon Sign: ${RASHIS[kundali.moonRashi].en}\nMulank: ${numerology.mulank} | Bhagyank: ${numerology.bhagyank}\nActive Dasha: ${kundali.currentMahadasha?.lord || '-'}\nToday's Tithi: ${panchang.paksha.en} ${panchang.tithiName.en}`;

  const bandClass =
    rashi?.band === 'Excellent' || rashi?.band === 'Good'
      ? 'tile-chip-good'
      : rashi?.band === 'Challenging'
        ? 'tile-chip-danger'
        : 'tile-chip-warn';

  const searchShortcut = onOpenSearch ?? (() => {});
  const openMuhurat = onOpenMuhurat ?? (() => onNavigate('panchang'));
  const openNewProfile = onAddProfile ?? (() => onNavigate('profiles'));
  const openPrivacy = onOpenPrivacy ?? (() => onNavigate('profiles'));
  const openInstall = onInstall ?? (() => {});

  return (
    <div className="bento-wrap">
      {/* Top strip: date/city, offline status, search */}
      <div className="bento-top">
        <span className="bento-meta">
          {panchang.weekday[lang]} · {formatDateDDMMYY(todayStr)} · {panchang.cityName}
        </span>
        <div className="flex items-center gap-1.5">
          <span className={`bento-status ${online ? '' : 'is-offline'}`}>
            {online ? <Wifi className="w-3.5 h-3.5" aria-hidden="true" /> : <WifiOff className="w-3.5 h-3.5" aria-hidden="true" />}
            {online ? T(lang, 'Offline-ready', 'ऑफ़लाइन तैयार') : T(lang, 'Offline', 'ऑफ़लाइन')}
          </span>
          <button
            type="button"
            onClick={searchShortcut}
            className="bento-icon-btn"
            aria-label={T(lang, 'Search modules, lessons, cities', 'मॉड्यूल, पाठ, शहर खोजें')}
          >
            <Search className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <h1 className="bento-greeting">
        {lang === 'hi' ? `नमस्ते, ${profile.name} 👋` : `Welcome, ${profile.name} 👋`}
      </h1>
      <p className="bento-lede">
        {panchang.paksha[lang]} {panchang.tithiName[lang]} · {NAKSHATRAS[panchang.nakshatraIndex][lang]}{' '}
        {T(lang, 'nakshatra', 'नक्षत्र')} · {T(lang, 'Rahu Kaal', 'राहुकाल')} {rahuStart}–{rahuEnd}
      </p>

      <button type="button" className="bento-search" onClick={searchShortcut}>
        <Search className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span className="bento-search-text">
          {T(lang, 'Search modules, lessons, cities…', 'मॉड्यूल, पाठ, शहर खोजें…')}
        </span>
        <span className="tile-chip bento-search-count">
          {lang === 'hi' ? `${MODULE_COUNT} मॉड्यूल` : `${MODULE_COUNT} modules`}
        </span>
      </button>

      <div className="quick-strip no-scrollbar">
        <button type="button" className="quick-pill" onClick={openMuhurat}>
          <Clock className="w-3.5 h-3.5" aria-hidden="true" />
          {T(lang, 'Find Muhurat', 'मुहूर्त खोजें')}
        </button>
        <button type="button" className="quick-pill" onClick={openNewProfile}>
          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          {T(lang, 'New Profile', 'नई प्रोफ़ाइल')}
        </button>
        <button type="button" className="quick-pill" onClick={openInstall}>
          <Smartphone className="w-3.5 h-3.5" aria-hidden="true" />
          {T(lang, 'Install App', 'ऐप इंस्टॉल करें')}
        </button>
        <button type="button" className="quick-pill" onClick={() => onNavigate('sukhi')}>
          <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
          {T(lang, 'Ask Sukhi', 'सुखी से पूछें')}
        </button>
      </div>

      <div className="privacy-strip bento-privacy">
        <Lock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>
          {privateMode
            ? T(lang, 'Private Session · clears when this tab closes', 'निजी सत्र · टैब बंद होते ही मिट जाएगा')
            : retentionText(retentionDays, lang)}
        </span>
        <button type="button" onClick={openPrivacy}>
          {T(lang, 'Privacy', 'गोपनीयता')}
        </button>
      </div>

      {/* Bento tile grid */}
      <div className="bento">
        {/* Panchang — full width */}
        <button type="button" className="btile t-panchang bt-span-2" onClick={() => onNavigate('panchang')}>
          <div className="between">
            <span className="bt-label">{T(lang, "Today's Panchang", 'आज का पंचांग')}</span>
            <span className="tile-chip">
              {panchang.cityName} · {tzLabel(profile.tzOffsetMin)}
            </span>
          </div>
          <div className="bt-title bt-title-lg">
            {panchang.paksha[lang]} {panchang.tithiName[lang]} · {NAKSHATRAS[panchang.nakshatraIndex][lang]}
          </div>
          <div className="bt-sub">
            {panchang.weekday[lang]} · {T(lang, 'Sunrise', 'सूर्योदय')} {sunrise} · {T(lang, 'Sunset', 'सूर्यास्त')} {sunset}
          </div>
          <div className="bt-row">
            <span className="tile-chip">
              <Sunrise className="w-3 h-3" aria-hidden="true" /> {T(lang, 'Sunrise', 'सूर्योदय')} {sunrise}
            </span>
            <span className="tile-chip">
              <Sunset className="w-3 h-3" aria-hidden="true" /> {T(lang, 'Sunset', 'सूर्यास्त')} {sunset}
            </span>
            <span className="tile-chip">
              <AlertTriangle className="w-3 h-3" aria-hidden="true" /> {T(lang, 'Rahu Kaal', 'राहुकाल')} {rahuStart}–{rahuEnd}
            </span>
            {todayFestivals.slice(0, 3).map((f, i) => (
              <span key={`${f.d}-${f.n}-${i}`} className="tile-chip">
                <Star className="w-3 h-3" aria-hidden="true" /> {f.n} · {formatDateDDMMYY(todayStr)}
                <span className="opacity-70"> · {festivalKindLabel(f.k, lang)}</span>
              </span>
            ))}
            {todayFestivals.length === 0 &&
              upcoming.slice(0, 1).map((f, i) => (
                <span key={`${f.d}-${f.n}-${i}`} className="tile-chip">
                  <Star className="w-3 h-3" aria-hidden="true" /> {T(lang, 'Coming up', 'आगामी')}: {f.n} ·{' '}
                  {formatDateDDMMYY(f.d)}
                </span>
              ))}
          </div>
        </button>

        {/* Daily Rashifal (Moon sign) */}
        <button type="button" className="btile t-rashi" onClick={() => onNavigate('rashifal')}>
          <div className="between">
            <span className="bt-label">{T(lang, 'Aaj ka Rashifal', 'आज का राशिफल')}</span>
            <span className="rashi-glyph" aria-hidden="true">
              {RASHIS[moonRashi].symbol}
            </span>
          </div>
          <div className="bt-title">{rashiName(moonRashi, lang)}</div>
          {rashi ? (
            <>
              <div className="bt-sub">{rashi.headline}</div>
              <div className="bt-row">
                <span className={`tile-chip ${bandClass}`}>
                  {rashi.bandText} · {rashi.score.toFixed(1)}/10
                </span>
                {rashi.favourable.length > 0 && (
                  <span className="tile-chip">
                    <span className="font-extrabold">{T(lang, 'Favourable:', 'अनुकूल:')}</span>{' '}
                    {rashi.favourable.join(', ')}
                  </span>
                )}
                {rashi.caution.length > 0 && (
                  <span className="tile-chip">
                    <span className="font-extrabold">{T(lang, 'Care with:', 'सावधानी:')}</span>{' '}
                    {rashi.caution.join(', ')}
                  </span>
                )}
              </div>
            </>
          ) : (
            <div className="bt-sub">
              {rashi === undefined
                ? T(lang, 'Loading today’s reading…', 'आज का पाठ लोड हो रहा है…')
                : T(lang, 'No rashifal entry in the offline pack for this date.', 'इस तिथि के लिए ऑफ़लाइन पैक में राशिफल नहीं है।')}
            </div>
          )}
        </button>

        {/* Sade Sati */}
        <button type="button" className="btile t-sade" onClick={() => onNavigate('transit')}>
          <span className="bt-label">
            {T(lang, `Sade Sati · ${RASHIS[moonRashi][lang]} Moon`, `साढ़े साती · ${RASHIS[moonRashi][lang]} चंद्र`)}
          </span>
          <div className={`bt-title ${sade.active ? 'txt-rose' : 'txt-good'}`}>
            {sade.phase[lang]}
          </div>
          <div className="bt-sub">
            {sade.active
              ? T(
                  lang,
                  `Shani is transiting ${saturnSign} — phase ${sadeStep + 1} of 3 around your Moon sign.`,
                  `शनि ${saturnSign} में गोचर कर रहे हैं — आपकी चंद्र राशि से साढ़े साती का चरण ${sadeStep + 1}/3।`
                )
              : T(
                  lang,
                  `Shani is transiting ${saturnSign}, outside the Sade Sati houses from your Moon sign.`,
                  `शनि ${saturnSign} में गोचर कर रहे हैं, जो आपकी चंद्र राशि से साढ़े साती के भावों से बाहर है।`
                )}
          </div>
          <div className="sade-steps" aria-hidden="true">
            {[0, 1, 2].map((i) => (
              <i key={i} className={sadeStep === i ? 'on' : ''} />
            ))}
          </div>
          <div className="bt-row">
            <span className="tile-chip">
              {T(lang, 'Saturn in', 'शनि')} {saturnSign}
            </span>
          </div>
        </button>

        {/* Kundali */}
        <button type="button" className="btile t-kundali" onClick={() => onNavigate('kundali')}>
          <span className="bt-label">{T(lang, 'Kundali', 'कुंडली')}</span>
          <div className="bt-title">
            {RASHIS[kundali.lagnaRashi][lang]} {T(lang, 'Lagna', 'लग्न')}
          </div>
          <div className="bt-sub">
            {T(lang, 'Moon', 'चंद्र')} {RASHIS[moonRashi][lang]}
            {moonPl ? ` · ${NAKSHATRAS[moonPl.nakshatraIndex][lang]} (${T(lang, 'Pada', 'पद')} ${moonPl.pada})` : ''}
            <br />
            {T(lang, 'Dasha', 'दशा')}: {dashaLabel}
          </div>
          <div className="bt-row">
            <span className="tile-chip">
              {kundali.yogas.length} {T(lang, 'yogas', 'योग')}
            </span>
            <span className="tile-chip">D1 · D9</span>
          </div>
          <div
            className="mini-grid"
            aria-hidden="true"
            title={T(lang, 'Houses with planets highlighted', 'ग्रहों वाले भाव चिह्नित')}
          >
            {Array.from({ length: 12 }, (_, i) => (
              <i key={i} className={occupiedHouses.has(i + 1) ? 'on' : ''} />
            ))}
          </div>
        </button>

        {/* Next Muhurat */}
        <button type="button" className="btile t-muhurat" onClick={openMuhurat}>
          <span className="bt-label">{T(lang, 'Next Muhurat', 'अगला मुहूर्त')}</span>
          {muhurat.current ? (
            <>
              <div className="bt-title">
                {muhurat.current.label[lang]} {T(lang, 'now', 'अभी')}
              </div>
              <div className="bt-sub">
                {T(lang, 'Till', 'अब तक')} {formatTimeInTz(muhurat.current.end, profile.tzOffsetMin)} ·{' '}
                {windowNote(muhurat.current)[lang]}
              </div>
              <div className="bt-row">
                <span className="tile-chip tile-chip-good">{T(lang, 'Active now', 'अभी सक्रिय')}</span>
              </div>
            </>
          ) : muhurat.next ? (
            <>
              <div className="big-num txt-saffron">
                {formatTimeInTz(muhurat.next.start, profile.tzOffsetMin)}
              </div>
              <div className="bt-sub">
                {muhurat.next.label[lang]} · {T(lang, 'till', 'अब तक')}{' '}
                {formatTimeInTz(muhurat.next.end, profile.tzOffsetMin)} · {windowNote(muhurat.next)[lang]}
              </div>
              <div className="bt-row">
                <span className="tile-chip">
                  {MUHURAT_PURPOSES.length} {T(lang, 'purposes', 'उद्देश्य')}
                </span>
                {muhurat.next.overlapsYamaganda && (
                  <span className="tile-chip tile-chip-warn">{T(lang, 'Overlaps Yamaganda', 'यमगण्ड ओवरलैप')}</span>
                )}
                {muhurat.next.overlapsGulika && !muhurat.next.overlapsYamaganda && (
                  <span className="tile-chip tile-chip-warn">{T(lang, 'Overlaps Gulika', 'गुलिक ओवरलैप')}</span>
                )}
              </div>
            </>
          ) : (
            <>
              <div className="bt-title">{T(lang, 'None left today', 'आज की अवधि समाप्त')}</div>
              <div className="bt-sub">
                {T(
                  lang,
                  'Open the offline finder to scan the next 30 days for a shubh muhurat.',
                  'अगले 30 दिनों के शुभ मुहूर्त खोजने के लिए ऑफ़लाइन फाइंडर खोलें।'
                )}
              </div>
              <div className="bt-row">
                <span className="tile-chip">
                  {MUHURAT_PURPOSES.length} {T(lang, 'purposes', 'उद्देश्य')}
                </span>
              </div>
            </>
          )}
        </button>

        {/* Lal Kitab Varshphal — full width */}
        <button type="button" className="btile t-lalkitab bt-span-2" onClick={() => onNavigate('lalkitab')}>
          <div className="between">
            <span className="bt-label">{T(lang, 'Lal Kitab Varshphal', 'लाल किताब वर्षफल')}</span>
            <span className="tile-chip">
              {T(lang, 'Year', 'वर्ष')} #{varsh.age}
            </span>
          </div>
          <div className="bt-title">{varshTitle}</div>
          <div className="bt-sub">
            {varsh.houseTheme[lang]} · {T(lang, 'Year lord', 'वर्षेश')} {planetLabel(varsh.yearLord, lang)}
            {varshStatus ? ` (${varshStatus})` : ''}
          </div>
          <div className="bt-row">
            <span className="tile-chip">
              {lalKitab.yutis.length} {T(lang, 'yutis', 'युति')}
            </span>
            <span className="tile-chip">
              {T(lang, 'Rin', 'ऋण')}: {lalKitab.debts.length}
            </span>
            <span className="tile-chip">
              {lalKitab.sleepingPlanets.length} {T(lang, 'sleeping', 'सोये ग्रह')}
            </span>
          </div>
        </button>

        {/* Numerology */}
        <button type="button" className="btile t-numerology" onClick={() => onNavigate('numerology')}>
          <span className="bt-label">{T(lang, 'Numerology', 'अंकशास्त्र')}</span>
          <div className="big-num txt-teal">
            {numerology.mulank} · {numerology.bhagyank} · {numerology.nameChaldean.reduced}
          </div>
          <div className="bt-sub">
            {T(lang, 'Moolank · Bhagyank · Naamank (Chaldean).', 'मूलांक · भाग्यांक · नामांक (कैल्डियन)।')}{' '}
            {T(lang, 'Personal day', 'व्यक्तिगत दिन')} {numerology.personalDay}
          </div>
          <div className="bt-row">
            <span className="tile-chip tile-chip-warn">
              {numerology.missingNumbers.length > 0
                ? `${T(lang, 'Lo Shu missing', 'लो शु में अनुपस्थित')} ${numerology.missingNumbers.join(', ')}`
                : T(lang, 'Lo Shu complete', 'लो शु पूर्ण')}
            </span>
            <span className="tile-chip">
              {T(lang, 'Kua', 'कुआ')} {numerology.kua}
            </span>
          </div>
        </button>

        {/* Vastu */}
        <button type="button" className="btile t-vastu" onClick={() => onNavigate('vastu')}>
          <span className="bt-label">{T(lang, 'Vastu · Starter plan', 'वास्तु · आरंभिक योजना')}</span>
          <div className="big-num txt-good">{STARTER_VASTU.score}%</div>
          <div className="bt-sub">{STARTER_VASTU.summary[lang]}</div>
          <div className="bt-row">
            <span className="tile-chip">
              {STARTER_VASTU.reports.length} {T(lang, 'zones', 'क्षेत्र')}
            </span>
            <span className="tile-chip">{T(lang, 'tap to tune', 'बदलकर देखें')}</span>
          </div>
        </button>

        {/* Palmistry */}
        <button type="button" className="btile t-palm" onClick={() => onNavigate('palmistry')}>
          <span className="bt-label">{T(lang, 'Palmistry', 'हस्तरेखा')}</span>
          <div className="bt-title flex items-center gap-1.5">
            <Hand className="w-4 h-4 shrink-0" aria-hidden="true" />
            {STARTER_PALM.archetype[lang]}
          </div>
          <div className="bt-sub bt-clamp-3">{STARTER_PALM.sections[1]?.summary[lang] ?? STARTER_PALM.guidance[lang]}</div>
          <div className="bt-row">
            <span className="tile-chip">
              {STARTER_PALM.sections.length} {T(lang, 'sections', 'खंड')}
            </span>
            <span className="tile-chip">{T(lang, 'starter guide', 'आरंभिक मार्गदर्शन')}</span>
          </div>
        </button>

        {/* Gyan Kosh */}
        <button type="button" className="btile t-gyan" onClick={() => onNavigate('lalkitab', 'gyan')}>
          <span className="bt-label">{T(lang, 'Gyan Kosh', 'ज्ञान कोश')}</span>
          <div className="big-num txt-indigo">{gyanCount === null ? '…' : (gyanCount ?? '…')}</div>
          <div className="bt-sub">
            {gyan
              ? T(
                  lang,
                  `Lal Kitab lessons · ${gyan.series.length} series. Index only — no transcripts stored.`,
                  `लाल किताब पाठ · ${gyan.series.length} श्रृंखलाएँ। केवल सूची — ट्रांसक्रिप्ट संग्रहीत नहीं।`
                )
              : gyan === undefined
                ? T(lang, 'Loading the lesson index…', 'पाठ सूची लोड हो रही है…')
                : T(lang, 'Lesson index unavailable right now.', 'पाठ सूची अभी उपलब्ध नहीं है।')}
          </div>
          {topSeries.length > 0 && (
            <div className="bt-row">
              {topSeries.map((s) => (
                <span key={s.id} className="tile-chip">
                  {s.label} {s.count}
                </span>
              ))}
            </div>
          )}
        </button>

        {/* Sukhi AI — full width */}
        <button type="button" className="btile t-sukhi bt-span-2" onClick={() => onNavigate('sukhi')}>
          <div className="between">
            <span className="bt-label">{T(lang, 'Sukhi AI · Offline guide', 'सुखी AI · ऑफ़लाइन मार्गदर्शक')}</span>
            <span className="tile-chip">Zero API</span>
          </div>
          <div className="bt-title">
            {T(lang, '5-year life, love & healing report', '5 वर्षीय जीवन, प्रेम व उपचार रिपोर्ट')}
          </div>
          <div className="bt-sub">
            {T(
              lang,
              'Year-by-year roadmap, Heart Map, daily routines and a private healing companion — generated on-device from your chart, with a zero-cost upay plan.',
              'वर्ष-दर-वर्ष योजना, हृदय मानचित्र, दिनचर्या और निजी संवाद साथी — आपकी कुंडली से डिवाइस पर ही, निःशुल्क उपाय योजना सहित।'
            )}
          </div>
          <div className="bt-row">
            <span className="tile-chip">
              {T(lang, 'Generate report', 'रिपोर्ट बनाएँ')} <ChevronRight className="w-3 h-3" aria-hidden="true" />
            </span>
            <span className="tile-chip">{T(lang, 'Safe share', 'सुरक्षित साझा')}</span>
            <span className="tile-chip">{T(lang, 'Stored on this device', 'इसी डिवाइस पर')}</span>
          </div>
        </button>

        {/* Eclipse */}
        <button type="button" className="btile t-eclipse" onClick={() => onNavigate('eclipse')}>
          <span className="bt-label">{T(lang, 'Eclipse & Sutak', 'ग्रहण व सूतक')}</span>
          <div className="bt-title flex items-center gap-1.5">
            <Moon className="w-4 h-4 shrink-0" aria-hidden="true" />
            {eclipseInfo.next
              ? formatDateDDMMYY(eclipseInfo.next.date)
              : eclipses === undefined
                ? '…'
                : '—'}
          </div>
          <div className="bt-sub">
            {eclipseInfo.next
              ? `${eclipseInfo.next.kind === 'solar' ? T(lang, 'Solar eclipse', 'सूर्य ग्रहण') : T(lang, 'Lunar eclipse', 'चंद्र ग्रहण')}${
                  eclipseInfo.next.kind === 'solar' && eclipseInfo.next.central ? T(lang, ' · central', ' · केंद्रीय') : ''
                } · ${toIST(eclipseInfo.next.date, eclipseInfo.next.time)} IST`
              : eclipses === undefined
                ? T(lang, 'Loading grahan calendar…', 'ग्रहण कैलेंडर लोड हो रहा है…')
                : T(lang, 'Grahan calendar is unavailable right now.', 'ग्रहण कैलेंडर अभी उपलब्ध नहीं है।')}
          </div>
          {eclipseInfo.total > 0 && (
            <div className="bt-row">
              <span className="tile-chip">
                {eclipseInfo.total} {T(lang, 'grahan tracked', 'ग्रहण')}
                {eclipseInfo.years ? ` · ${eclipseInfo.years}` : ''}
              </span>
            </div>
          )}
        </button>

        {/* Install & offline */}
        <button type="button" className="btile t-install" onClick={openInstall}>
          <span className="bt-label">{T(lang, 'Install & offline', 'इंस्टॉल व ऑफ़लाइन')}</span>
          <div className="bt-title flex items-center gap-1.5">
            <Smartphone className="w-4 h-4 shrink-0" aria-hidden="true" />
            {installed
              ? T(lang, 'Installed', 'इंस्टॉल है')
              : T(lang, 'Add to Home Screen', 'होम स्क्रीन पर जोड़ें')}
          </div>
          <div className="bt-sub">
            {installed
              ? T(lang, 'Running as an app · works offline, free forever.', 'ऐप की तरह चल रहा है · ऑफ़लाइन काम करता है, हमेशा निःशुल्क।')
              : T(lang, 'Works offline · free forever · no store, no account.', 'ऑफ़लाइन काम करता है · हमेशा निःशुल्क · कोई स्टोर या खाता नहीं।')}
          </div>
        </button>
      </div>

      {/* Quick extras kept from the classic home: share summary + print */}
      <div className="bento-foot no-print">
        <button type="button" className="btn-secondary text-xs py-1.5 px-3" onClick={() => onShareWhatsApp(shareSummary)}>
          <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
          {T(lang, 'Share summary', 'सारांश साझा करें')}
        </button>
        <button type="button" className="btn-secondary text-xs py-1.5 px-3" onClick={() => window.print()}>
          <Printer className="w-3.5 h-3.5" aria-hidden="true" />
          {T(lang, 'Print / Save PDF', 'प्रिंट / PDF सहेजें')}
        </button>
        <button type="button" className="btn-secondary text-xs py-1.5 px-3" onClick={() => onNavigate('modules')}>
          <LayoutGrid className="w-3.5 h-3.5" aria-hidden="true" />
          {T(lang, 'All modules', 'सभी मॉड्यूल')}
        </button>
      </div>
      <p className="bento-note">
        <Compass className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        {T(
          lang,
          '100% free · zero API · zero server — every number on this grid is calculated on your device from your saved profile. Traditional guidance, not a verdict.',
          '100% निःशुल्क · कोई API नहीं · कोई सर्वर नहीं — इस ग्रिड का हर आंकड़ा आपके डिवाइस पर आपकी प्रोफ़ाइल से गणना किया गया है। पारंपरिक मार्गदर्शन, कोई अंतिम निर्णय नहीं।'
        )}
      </p>
    </div>
  );
}
