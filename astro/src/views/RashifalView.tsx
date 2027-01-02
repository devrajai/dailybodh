import { useEffect, useMemo, useState } from 'react';
import { Loader2, Sparkles } from 'lucide-react';
import type { Lang } from '../engines/types';
import { formatDateDDMMYY } from '../engines/date';
import {
  RASHIFAL_YEARS,
  getDailyRashifal,
  loadRashifalYear,
  rashiName,
  type RashifalYear,
} from '../engines/almanac';
import { RASHIS } from '../engines/vedic';

interface RashifalViewProps {
  /** Today's date in the active profile's time zone (YYYY-MM-DD). */
  dateStr: string;
  /** Active profile's Moon sign (0..11) — highlighted and selected by default. */
  moonRashi: number;
  lang: Lang;
}

const BAND_STYLES: Record<string, string> = {
  Excellent: 'bg-[var(--good-soft)] text-[var(--good)]',
  Good: 'bg-[var(--good-soft)] text-[var(--good)]',
  Average: 'bg-[var(--indigo-soft)] text-[var(--indigo)]',
  Mixed: 'bg-[var(--warn-soft)] text-[var(--warn)]',
  Challenging: 'bg-[var(--bad-soft)] text-[var(--bad)]',
};

/**
 * Daily Rashifal for all 12 Moon signs from the lazily-fetched yearly file
 * (same cached data the home tile uses). Works offline once the year file is
 * in the service-worker cache; traditional transit indication only.
 */
export function RashifalView({ dateStr, moonRashi, lang }: RashifalViewProps) {
  const hi = lang === 'hi';
  const year = Number(dateStr.slice(0, 4));
  const supported = RASHIFAL_YEARS.includes(year);
  const [selected, setSelected] = useState<number>(moonRashi);
  const [data, setData] = useState<RashifalYear | null | undefined>(undefined);

  useEffect(() => {
    setSelected(moonRashi);
  }, [moonRashi]);

  useEffect(() => {
    let alive = true;
    if (!supported) {
      setData(null);
      return;
    }
    setData(undefined);
    loadRashifalYear(year).then((d) => {
      if (alive) setData(d);
    });
    return () => {
      alive = false;
    };
  }, [year, supported]);

  const entry = useMemo(
    () => getDailyRashifal(data ?? null, dateStr, selected, lang),
    [data, dateStr, selected, lang]
  );

  const loading = data === undefined && supported;
  const sign = rashiName(selected, lang);
  const bandCls = entry ? BAND_STYLES[entry.band] || BAND_STYLES.Average : BAND_STYLES.Average;

  return (
    <div className="space-y-5">
      <section className="surface-card p-5 sm:p-6 space-y-2">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-xl bg-[var(--accent-soft)] text-[var(--accent)] shrink-0">
              <Sparkles className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h1 className="font-display text-xl sm:text-2xl font-bold">
                {hi ? 'आज का राशिफल' : "Today's Rashifal"}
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
            ? 'यह संकेत आपकी चंद्र राशि (जन्म के समय चंद्रमा की राशि) के गोचर पर आधारित है — सूर्य राशि पर नहीं। दिन की समझ के लिए पढ़ें, अंतिम निर्णय के लिए नहीं।'
            : 'Read for your Moon sign (the rashi the Moon occupied at birth), not your Sun sign. A transit-based indication for timing and reflection — not a verdict.'}
        </p>
      </section>

      <section className="surface-card p-4 sm:p-5 space-y-3" aria-label={hi ? 'राशि चुनें' : 'Choose a rashi'}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-bold">{hi ? 'अपनी चंद्र राशि चुनें' : 'Choose your Moon sign'}</h2>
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
        {loading ? (
          <div role="status" className="flex items-center gap-2.5 text-sm text-[var(--text-muted)] py-4">
            <Loader2 className="w-4 h-4 animate-spin text-[var(--accent)]" aria-hidden="true" />
            {hi ? 'आज का राशिफल लोड हो रहा है…' : "Loading today's rashifal…"}
          </div>
        ) : !supported ? (
          <p className="text-sm text-[var(--text-muted)] leading-relaxed">
            {hi
              ? `ऑफ़लाइन राशिफल पैक केवल ${RASHIFAL_YEARS[0]}–${RASHIFAL_YEARS[RASHIFAL_YEARS.length - 1]} के लिए उपलब्ध है। ${year} के लिए फ़ाइल नहीं है।`
              : `The offline rashifal pack covers ${RASHIFAL_YEARS[0]}–${RASHIFAL_YEARS[RASHIFAL_YEARS.length - 1]}. No ${year} file is shipped yet.`}
          </p>
        ) : !entry ? (
          <p className="text-sm text-[var(--text-muted)] leading-relaxed">
            {hi
              ? 'इस तिथि के लिए राशिफल उपलब्ध नहीं है (फ़ाइल डाउनलोड नहीं हो सकी या दिन सीमा से बाहर है)। ऑनलाइन होने पर एक बार फिर खोलें।'
              : "Today's reading could not be loaded (the year file is not downloaded yet or the date is outside it). Try again once while online so it caches for offline use."}
          </p>
        ) : (
          <>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="w-11 h-11 rounded-xl bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center text-xl shrink-0" aria-hidden="true">
                  {RASHIS[selected].symbol}
                </div>
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                    {hi ? 'चंद्र राशि' : 'Moon sign'}
                  </div>
                  <h2 className="text-lg font-bold leading-tight">{sign}</h2>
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

            <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
              {hi
                ? 'चंद्र राशि के गोचर पर आधारित सांकेतिक संकेत — समय की समझ के लिए, कोई निर्णय नहीं।'
                : 'Indicative transit read for your Moon sign — timing, not a verdict.'}
            </p>
          </>
        )}
      </section>
    </div>
  );
}
