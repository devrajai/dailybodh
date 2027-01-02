import { useEffect, useMemo, useState } from 'react';
import { CalendarDays, Loader2, Sparkles, Star } from 'lucide-react';
import type { Lang } from '../engines/types';
import { formatDateDDMMYY, shiftDateStr } from '../engines/date';
import {
  RASHIFAL_YEARS,
  getDailyRashifal,
  getMonthlyRashifal,
  getWeeklyRashifal,
  getYearlyRashifal,
  loadRashifalMonthly,
  loadRashifalWeekly,
  loadRashifalYear,
  loadRashifalYearly,
  rashiName,
  type DailyRashifal,
  type RashifalMonthlyFile,
  type RashifalWeeklyFile,
  type RashifalYear,
  type RashifalYearlyFile,
  type WeeklyRashifal,
} from '../engines/almanac';
import { RASHIS } from '../engines/vedic';

interface RashifalViewProps {
  /** Today's date in the active profile's time zone (YYYY-MM-DD). */
  dateStr: string;
  /** Active profile's Moon sign (0..11) — highlighted and selected by default. */
  moonRashi: number;
  lang: Lang;
}

type Period = 'today' | 'tomorrow' | 'weekly' | 'monthly' | 'yearly';

const PERIODS: Array<{ id: Period; en: string; hi: string }> = [
  { id: 'today', en: 'Today', hi: 'आज' },
  { id: 'tomorrow', en: 'Tomorrow', hi: 'कल' },
  { id: 'weekly', en: 'Weekly', hi: 'साप्ताहिक' },
  { id: 'monthly', en: 'Monthly', hi: 'मासिक' },
  { id: 'yearly', en: 'Yearly', hi: 'वार्षिक' },
];

const BAND_STYLES: Record<string, string> = {
  Excellent: 'bg-[var(--good-soft)] text-[var(--good)]',
  Good: 'bg-[var(--good-soft)] text-[var(--good)]',
  Average: 'bg-[var(--indigo-soft)] text-[var(--indigo)]',
  Mixed: 'bg-[var(--warn-soft)] text-[var(--warn)]',
  Challenging: 'bg-[var(--bad-soft)] text-[var(--bad)]',
};

const MONTHS_EN = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
const MONTHS_HI = [
  'जनवरी', 'फ़रवरी', 'मार्च', 'अप्रैल', 'मई', 'जून',
  'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर',
];

function monthLabel(monthKey: string, lang: Lang): string {
  const [y, m] = monthKey.split('-').map(Number);
  if (!y || !m || m < 1 || m > 12) return monthKey;
  return `${(lang === 'hi' ? MONTHS_HI : MONTHS_EN)[m - 1]} ${y}`;
}

function EntryBody({
  entry,
  selected,
  moonRashi,
  lang,
  label,
  sublabel,
}: {
  entry: DailyRashifal;
  selected: number;
  moonRashi: number;
  lang: Lang;
  label: string;
  sublabel: string;
}) {
  const hi = lang === 'hi';
  const bandCls = BAND_STYLES[entry.band] || BAND_STYLES.Average;
  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div
            className="w-11 h-11 rounded-xl bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center text-xl shrink-0"
            aria-hidden="true"
          >
            {RASHIS[selected].symbol}
          </div>
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wide text-[var(--text-muted)]">{label}</div>
            <h2 className="text-lg font-bold leading-tight">{rashiName(selected, lang)}</h2>
            <div className="text-[11px] text-[var(--text-muted)] mt-0.5">{sublabel}</div>
            {selected === moonRashi && (
              <span className="inline-block mt-1 text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full bg-[var(--good-soft)] text-[var(--good)]">
                {hi ? 'आपकी चंद्र राशि' : 'Your Moon sign'}
              </span>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${bandCls}`}>{entry.bandText}</span>
          <span className="text-xs font-semibold text-[var(--text-muted)]">
            {hi ? `स्कोर ${entry.score.toFixed(1)}/10` : `Score ${entry.score.toFixed(1)}/10`}
          </span>
        </div>
      </div>

      <p className="text-base sm:text-lg font-bold">{entry.headline}</p>

      {(entry.favourable.length > 0 || entry.caution.length > 0) && (
        <div className="flex flex-col sm:flex-row gap-2 sm:gap-6 text-xs">
          {entry.favourable.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-semibold text-[var(--good)]">{hi ? 'अनुकूल:' : 'Favourable:'}</span>
              {entry.favourable.map((p) => (
                <span key={p} className="px-2 py-0.5 rounded-full bg-[var(--good-soft)] text-[var(--good)] font-medium">
                  {p}
                </span>
              ))}
            </div>
          )}
          {entry.caution.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-semibold text-[var(--warn)]">{hi ? 'सावधानी:' : 'Care with:'}</span>
              {entry.caution.map((p) => (
                <span key={p} className="px-2 py-0.5 rounded-full bg-[var(--warn-soft)] text-[var(--warn)] font-medium">
                  {p}
                </span>
              ))}
            </div>
          )}
        </div>
      )}
    </>
  );
}

function WeeklyBody({
  entry,
  selected,
  moonRashi,
  lang,
}: {
  entry: WeeklyRashifal;
  selected: number;
  moonRashi: number;
  lang: Lang;
}) {
  const hi = lang === 'hi';
  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div
            className="w-11 h-11 rounded-xl bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center text-xl shrink-0"
            aria-hidden="true"
          >
            {RASHIS[selected].symbol}
          </div>
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wide text-[var(--text-muted)]">
              {hi ? 'साप्ताहिक संकेत' : 'Weekly reading'}
            </div>
            <h2 className="text-lg font-bold leading-tight">{rashiName(selected, lang)}</h2>
            <div className="text-[11px] text-[var(--text-muted)] mt-0.5">
              {formatDateDDMMYY(entry.weekStart)} – {formatDateDDMMYY(entry.weekEnd)}
            </div>
            {selected === moonRashi && (
              <span className="inline-block mt-1 text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full bg-[var(--good-soft)] text-[var(--good)]">
                {hi ? 'आपकी चंद्र राशि' : 'Your Moon sign'}
              </span>
            )}
          </div>
        </div>
        <span
          className={`px-2.5 py-1 rounded-full text-xs font-bold ${
            entry.sadeSati ? 'bg-[var(--warn-soft)] text-[var(--warn)]' : 'bg-[var(--good-soft)] text-[var(--good)]'
          }`}
        >
          {entry.sadeSati
            ? hi
              ? `साढ़े साती · शनि ${entry.saturnHouse}वें भाव में`
              : `Sade Sati · Saturn in house ${entry.saturnHouse}`
            : hi
              ? 'साढ़े साती सक्रिय नहीं'
              : 'Sade Sati not active'}
        </span>
      </div>

      <p className="text-xs leading-relaxed text-[var(--text-muted)] bg-[var(--bg-muted)] rounded-xl px-3 py-2">
        {entry.sadeSatiText}
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {entry.categories.map((c) => (
          <div key={c.key} className="rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-3 space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-bold">{c.label}</span>
              <span
                className="flex items-center gap-0.5"
                aria-label={hi ? `5 में से ${c.stars} सितारे` : `${c.stars} out of 5 stars`}
              >
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`w-3.5 h-3.5 ${i < c.stars ? 'text-[var(--accent)]' : 'text-[var(--border)]'}`}
                    fill={i < c.stars ? 'currentColor' : 'none'}
                    aria-hidden="true"
                  />
                ))}
              </span>
            </div>
            <div className="text-[11px] font-semibold text-[var(--text-muted)]">
              {hi ? `संकेत स्कोर ${c.score > 0 ? '+' : ''}${c.score}` : `Signal score ${c.score > 0 ? '+' : ''}${c.score}`}
            </div>
            <p className="text-xs leading-relaxed text-[var(--text)]">{c.why}</p>
          </div>
        ))}
      </div>
    </>
  );
}

/**
 * Rashifal for all 12 Moon signs across five horizons. Daily files are cached
 * by year (2026-2028); weekly, monthly and yearly packs are lazily fetched the
 * first time their tab is opened. Traditional transit indication only.
 */
export function RashifalView({ dateStr, moonRashi, lang }: RashifalViewProps) {
  const hi = lang === 'hi';
  const [period, setPeriod] = useState<Period>('today');
  const [selected, setSelected] = useState<number>(moonRashi);
  const [retryTick, setRetryTick] = useState(0);
  const [dailyData, setDailyData] = useState<{ year: number; data: RashifalYear | null } | null>(null);
  const [weekly, setWeekly] = useState<RashifalWeeklyFile | null | undefined>(undefined);
  const [monthly, setMonthly] = useState<RashifalMonthlyFile | null | undefined>(undefined);
  const [yearly, setYearly] = useState<RashifalYearlyFile | null | undefined>(undefined);

  useEffect(() => {
    setSelected(moonRashi);
  }, [moonRashi]);

  const tomorrowStr = useMemo(() => shiftDateStr(dateStr, 1), [dateStr]);
  const dailyDate = period === 'today' ? dateStr : period === 'tomorrow' ? tomorrowStr : null;
  const dailyYear = dailyDate ? Number(dailyDate.slice(0, 4)) : 0;
  const dailySupported = !!dailyDate && RASHIFAL_YEARS.includes(dailyYear);

  useEffect(() => {
    if (!dailyDate || !dailySupported) return;
    let alive = true;
    loadRashifalYear(dailyYear).then((d) => {
      if (alive && d) setDailyData({ year: dailyYear, data: d });
      else if (alive && d === null) setDailyData({ year: dailyYear, data: null });
    });
    return () => {
      alive = false;
    };
  }, [dailyDate, dailyYear, dailySupported, retryTick]);

  useEffect(() => {
    if (period !== 'weekly' || weekly !== undefined) return;
    let alive = true;
    loadRashifalWeekly().then((d) => {
      if (alive) setWeekly(d);
    });
    return () => {
      alive = false;
    };
  }, [period, weekly, retryTick]);

  useEffect(() => {
    if (period !== 'monthly' || monthly !== undefined) return;
    let alive = true;
    loadRashifalMonthly().then((d) => {
      if (alive) setMonthly(d);
    });
    return () => {
      alive = false;
    };
  }, [period, monthly, retryTick]);

  useEffect(() => {
    if (period !== 'yearly' || yearly !== undefined) return;
    let alive = true;
    loadRashifalYearly().then((d) => {
      if (alive) setYearly(d);
    });
    return () => {
      alive = false;
    };
  }, [period, yearly, retryTick]);

  const dailyEntry = useMemo(
    () =>
      dailyDate && dailySupported
        ? getDailyRashifal(dailyData?.year === dailyYear ? dailyData.data : null, dailyDate, selected, lang)
        : null,
    [dailyDate, dailySupported, dailyData, dailyYear, selected, lang]
  );
  const dailyLoading = !!dailyDate && dailySupported && dailyData?.year !== dailyYear;

  const weeklyEntry = useMemo(
    () => (weekly ? getWeeklyRashifal(weekly, dateStr, selected, lang) : null),
    [weekly, dateStr, selected, lang]
  );
  const monthlyEntry = useMemo(
    () => (monthly ? getMonthlyRashifal(monthly, dateStr, selected, lang) : null),
    [monthly, dateStr, selected, lang]
  );
  const yearlyEntry = useMemo(
    () => (yearly ? getYearlyRashifal(yearly, dateStr, selected, lang) : null),
    [yearly, dateStr, selected, lang]
  );

  const retry = () => {
    if (period === 'weekly') setWeekly(undefined);
    else if (period === 'monthly') setMonthly(undefined);
    else if (period === 'yearly') setYearly(undefined);
    else setDailyData(null);
    setRetryTick((t) => t + 1);
  };

  const loadingTodayStyle = hi ? 'आज का राशिफल लोड हो रहा है…' : "Loading today's rashifal…";
  const loadingLabel = (p: Period): string => {
    if (p === 'today') return loadingTodayStyle;
    if (p === 'tomorrow') return hi ? 'कल का राशिफल लोड हो रहा है…' : "Loading tomorrow's rashifal…";
    if (p === 'weekly') return hi ? 'साप्ताहिक राशिफल लोड हो रहा है…' : 'Loading weekly rashifal…';
    if (p === 'monthly') return hi ? 'मासिक राशिफल लोड हो रहा है…' : 'Loading monthly rashifal…';
    return hi ? 'वार्षिक राशिफल लोड हो रहा है…' : 'Loading yearly rashifal…';
  };

  const periodLabel = (p: Period) => PERIODS.find((x) => x.id === p)!;

  const renderPeriodReading = () => {
    if (period === 'today' || period === 'tomorrow') {
      if (!dailyDate) return null;
      if (!dailySupported) {
        return (
          <p className="text-sm text-[var(--text-muted)] leading-relaxed">
            {hi
              ? `ऑफ़लाइन राशिफल पैक केवल ${RASHIFAL_YEARS[0]}–${RASHIFAL_YEARS[RASHIFAL_YEARS.length - 1]} के लिए उपलब्ध है। ${dailyYear} के लिए फ़ाइल नहीं है।`
              : `The offline rashifal pack covers ${RASHIFAL_YEARS[0]}–${RASHIFAL_YEARS[RASHIFAL_YEARS.length - 1]}. No ${dailyYear} file is shipped yet.`}
          </p>
        );
      }
      if (dailyLoading) {
        return (
          <div role="status" className="flex items-center gap-2.5 text-sm text-[var(--text-muted)] py-4">
            <Loader2 className="w-4 h-4 animate-spin text-[var(--accent)]" aria-hidden="true" />
            {loadingLabel(period)}
          </div>
        );
      }
      if (!dailyEntry) {
        return (
          <div className="space-y-3">
            <p className="text-sm text-[var(--text-muted)] leading-relaxed">
              {hi
                ? 'इस तिथि के लिए राशिफल उपलब्ध नहीं है (फ़ाइल डाउनलोड नहीं हो सकी या दिन सीमा से बाहर है)। ऑनलाइन होने पर एक बार फिर खोलें।'
                : 'This reading could not be loaded (the year file is not downloaded yet or the date is outside it). Try again once while online so it caches for offline use.'}
            </p>
            <button type="button" className="btn-secondary text-xs py-1.5 px-3" onClick={retry}>
              {hi ? 'फिर कोशिश करें' : 'Try again'}
            </button>
          </div>
        );
      }
      return (
        <EntryBody
          entry={dailyEntry}
          selected={selected}
          moonRashi={moonRashi}
          lang={lang}
          label={period === 'today' ? (hi ? 'आज का संकेत' : "Today's reading") : hi ? 'कल का संकेत' : "Tomorrow's reading"}
          sublabel={formatDateDDMMYY(dailyDate)}
        />
      );
    }

    if (period === 'weekly') {
      if (weekly === undefined) {
        return (
          <div role="status" className="flex items-center gap-2.5 text-sm text-[var(--text-muted)] py-4">
            <Loader2 className="w-4 h-4 animate-spin text-[var(--accent)]" aria-hidden="true" />
            {loadingLabel('weekly')}
          </div>
        );
      }
      if (weekly === null) {
        return (
          <div className="space-y-3">
            <p className="text-sm text-[var(--text-muted)] leading-relaxed">
              {hi
                ? 'साप्ताहिक राशिफल लोड नहीं हो सका। ऑनलाइन होने पर फिर कोशिश करें।'
                : 'The weekly rashifal could not be loaded. Try again while online so it caches for offline use.'}
            </p>
            <button type="button" className="btn-secondary text-xs py-1.5 px-3" onClick={retry}>
              {hi ? 'फिर कोशिश करें' : 'Try again'}
            </button>
          </div>
        );
      }
      if (!weeklyEntry) {
        return (
          <p className="text-sm text-[var(--text-muted)] leading-relaxed">
            {hi
              ? `साप्ताहिक पैक ${formatDateDDMMYY(weekly.from)} – ${formatDateDDMMYY(weekly.to)} तक कवर करता है। इस सप्ताह की प्रविष्टि नहीं मिली।`
              : `The weekly pack covers ${formatDateDDMMYY(weekly.from)} – ${formatDateDDMMYY(weekly.to)}. No entry was found for this week.`}
          </p>
        );
      }
      return <WeeklyBody entry={weeklyEntry} selected={selected} moonRashi={moonRashi} lang={lang} />;
    }

    if (period === 'monthly') {
      if (monthly === undefined) {
        return (
          <div role="status" className="flex items-center gap-2.5 text-sm text-[var(--text-muted)] py-4">
            <Loader2 className="w-4 h-4 animate-spin text-[var(--accent)]" aria-hidden="true" />
            {loadingLabel('monthly')}
          </div>
        );
      }
      if (monthly === null) {
        return (
          <div className="space-y-3">
            <p className="text-sm text-[var(--text-muted)] leading-relaxed">
              {hi
                ? 'मासिक राशिफल लोड नहीं हो सका। ऑनलाइन होने पर फिर कोशिश करें।'
                : 'The monthly rashifal could not be loaded. Try again while online so it caches for offline use.'}
            </p>
            <button type="button" className="btn-secondary text-xs py-1.5 px-3" onClick={retry}>
              {hi ? 'फिर कोशिश करें' : 'Try again'}
            </button>
          </div>
        );
      }
      if (!monthlyEntry) {
        const keys = Object.keys(monthly.months || {}).sort();
        return (
          <p className="text-sm text-[var(--text-muted)] leading-relaxed">
            {hi
              ? `मासिक पैक ${monthLabel(keys[0] || '', 'hi')} – ${monthLabel(keys[keys.length - 1] || '', 'hi')} तक कवर करता है। इस माह की प्रविष्टि नहीं मिली।`
              : `The monthly pack covers ${monthLabel(keys[0] || '', 'en')} – ${monthLabel(keys[keys.length - 1] || '', 'en')}. No entry was found for this month.`}
          </p>
        );
      }
      return (
        <EntryBody
          entry={monthlyEntry}
          selected={selected}
          moonRashi={moonRashi}
          lang={lang}
          label={hi ? 'मासिक संकेत' : 'Monthly reading'}
          sublabel={monthLabel(dateStr.slice(0, 7), lang)}
        />
      );
    }

    // yearly
    if (yearly === undefined) {
      return (
        <div role="status" className="flex items-center gap-2.5 text-sm text-[var(--text-muted)] py-4">
          <Loader2 className="w-4 h-4 animate-spin text-[var(--accent)]" aria-hidden="true" />
          {loadingLabel('yearly')}
        </div>
      );
    }
    if (yearly === null) {
      return (
        <div className="space-y-3">
          <p className="text-sm text-[var(--text-muted)] leading-relaxed">
            {hi
              ? 'वार्षिक राशिफल लोड नहीं हो सका। ऑनलाइन होने पर फिर कोशिश करें।'
              : 'The yearly rashifal could not be loaded. Try again while online so it caches for offline use.'}
          </p>
          <button type="button" className="btn-secondary text-xs py-1.5 px-3" onClick={retry}>
            {hi ? 'फिर कोशिश करें' : 'Try again'}
          </button>
        </div>
      );
    }
    if (!yearlyEntry) {
      const keys = Object.keys(yearly.years || {}).sort();
      return (
        <p className="text-sm text-[var(--text-muted)] leading-relaxed">
          {hi
            ? `वार्षिक पैक ${keys[0] || ''} – ${keys[keys.length - 1] || ''} तक कवर करता है। इस वर्ष की प्रविष्टि नहीं मिली।`
            : `The yearly pack covers ${keys[0] || ''} – ${keys[keys.length - 1] || ''}. No entry was found for this year.`}
        </p>
      );
    }
    return (
      <EntryBody
        entry={yearlyEntry}
        selected={selected}
        moonRashi={moonRashi}
        lang={lang}
        label={hi ? 'वार्षिक संकेत' : 'Yearly reading'}
        sublabel={dateStr.slice(0, 4)}
      />
    );
  };

  return (
    <div className="space-y-5">
      <section className="surface-card p-5 sm:p-6 space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-xl bg-[var(--accent-soft)] text-[var(--accent)] shrink-0">
              <Sparkles className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h1 className="font-display text-xl sm:text-2xl font-bold">
                {hi ? 'राशिफल व होरोस्कोप' : 'Rashifal & Horoscope'}
              </h1>
              <p className="text-xs text-[var(--text-muted)] mt-1">
                {formatDateDDMMYY(dateStr)} · {hi ? 'चंद्र राशि के अनुसार' : 'By Moon sign (Chandra rashi)'}
              </p>
            </div>
          </div>
          <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-[var(--accent-soft)] text-[var(--accent)]">
            {RASHIFAL_YEARS[0]}–{RASHIFAL_YEARS[RASHIFAL_YEARS.length - 1]} {hi ? 'ऑफ़लाइन पैक' : 'offline pack'}
          </span>
        </div>
        <p className="text-sm text-[var(--text-muted)] leading-relaxed">
          {hi
            ? 'यह संकेत आपकी चंद्र राशि (जन्म के समय चंद्रमा की राशि) के गोचर पर आधारित है — सूर्य राशि पर नहीं। दिन, सप्ताह, माह और वर्ष की समझ के लिए पढ़ें, अंतिम निर्णय के लिए नहीं।'
            : 'Read for your Moon sign (the rashi the Moon occupied at birth), not your Sun sign. Daily, weekly, monthly and yearly transit indicators for timing and reflection — not a verdict.'}
        </p>
        <div
          role="tablist"
          aria-label={hi ? 'राशिफल अवधि' : 'Rashifal period'}
          className="flex flex-wrap gap-1.5 pt-1"
        >
          {PERIODS.map((p) => {
            const active = period === p.id;
            return (
              <button
                key={p.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setPeriod(p.id)}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold border transition cursor-pointer ${
                  active
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                    : 'border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--text)] hover:border-[var(--accent)]'
                }`}
              >
                {hi ? p.hi : p.en}
              </button>
            );
          })}
        </div>
      </section>

      <section className="surface-card p-4 sm:p-5 space-y-3" aria-label={hi ? 'राशि चुनें' : 'Choose a rashi'}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-bold">
            {hi ? 'अपनी चंद्र राशि चुनें' : 'Choose your Moon sign'}
          </h2>
          <span className="text-[11px] font-semibold text-[var(--text-muted)]">
            {hi ? 'आपकी प्रोफ़ाइल की राशि' : 'Your profile'}: {rashiName(moonRashi, lang)}
          </span>
        </div>
        <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-2">
          {RASHIS.map((r) => {
            const active = selected === r.index;
            return (
              <button
                key={r.index}
                type="button"
                aria-pressed={active}
                onClick={() => setSelected(r.index)}
                className={`flex items-center justify-center gap-1.5 rounded-xl border px-2 py-2 text-xs font-semibold transition cursor-pointer ${
                  active
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                    : 'border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--text)] hover:border-[var(--accent)]'
                }`}
              >
                <span aria-hidden="true">{r.symbol}</span>
                <span className="truncate">{rashiName(r.index, lang)}</span>
                {r.index === moonRashi && (
                  <span
                    className="w-1.5 h-1.5 rounded-full bg-[var(--accent)] shrink-0"
                    title={hi ? 'आपकी चंद्र राशि' : 'Your Moon sign'}
                  />
                )}
              </button>
            );
          })}
        </div>
      </section>

      <section className="surface-card p-5 space-y-3" aria-live="polite">
        <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-[var(--text-muted)]">
          <CalendarDays className="w-3.5 h-3.5" aria-hidden="true" />
          {periodLabel(period)[hi ? 'hi' : 'en']}
          {period === 'weekly' && weeklyEntry && (
            <span className="normal-case font-semibold">
              · {formatDateDDMMYY(weeklyEntry.weekStart)} – {formatDateDDMMYY(weeklyEntry.weekEnd)}
            </span>
          )}
        </div>
        {renderPeriodReading()}
        <p className="text-[11px] text-[var(--text-muted)] leading-relaxed pt-1">
          {hi
            ? 'चंद्र राशि के गोचर पर आधारित सांकेतिक संकेत — समय की समझ के लिए, कोई निर्णय नहीं।'
            : 'Indicative transit read for your Moon sign — timing and reflection, not a verdict.'}
        </p>
      </section>
    </div>
  );
}
