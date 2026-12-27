import { useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';
import type { Lang } from '../engines/types';
import { formatDateDDMMYY } from '../engines/date';
import {
  RASHIFAL_YEARS,
  getDailyRashifal,
  loadRashifalYear,
  rashiName,
  type DailyRashifal,
} from '../engines/almanac';

interface DailyRashifalCardProps {
  dateStr: string;
  rashiIdx: number; // Moon sign 0..11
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
 * Daily Moon-sign rashifal. The compact yearly file (~320 KB) is fetched only
 * when this card mounts and is cached by the service worker for offline use.
 * Renders nothing when the year is outside the shipped 2026–2028 range or the
 * file is not reachable (e.g. first visit while offline).
 */
export function DailyRashifalCard({ dateStr, rashiIdx, lang }: DailyRashifalCardProps) {
  const [entry, setEntry] = useState<DailyRashifal | null>(null);
  const year = Number(dateStr.slice(0, 4));

  useEffect(() => {
    let alive = true;
    if (!Number.isFinite(year) || !RASHIFAL_YEARS.includes(year)) {
      setEntry(null);
      return;
    }
    loadRashifalYear(year).then((data) => {
      if (!alive) return;
      setEntry(getDailyRashifal(data, dateStr, rashiIdx, lang));
    });
    return () => {
      alive = false;
    };
  }, [dateStr, rashiIdx, lang, year]);

  if (!entry) return null;

  const sign = rashiName(rashiIdx, lang);
  const bandCls = BAND_STYLES[entry.band] || BAND_STYLES.Average;

  return (
    <section className="surface-card p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
              {lang === 'hi'
                ? `आज का राशिफल • ${sign} (चंद्र राशि) • ${formatDateDDMMYY(dateStr)}`
                : `Today's Rashifal • ${sign} (Moon sign) • ${formatDateDDMMYY(dateStr)}`}
            </div>
            <div className="text-base sm:text-lg font-bold mt-0.5">{entry.headline}</div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${bandCls}`}>{entry.bandText}</span>
          <span className="text-xs font-semibold text-[var(--text-muted)]">
            {lang === 'hi' ? `स्कोर ${entry.score.toFixed(1)}/10` : `Score ${entry.score.toFixed(1)}/10`}
          </span>
        </div>
      </div>

      {(entry.favourable.length > 0 || entry.caution.length > 0) && (
        <div className="flex flex-col sm:flex-row gap-2 sm:gap-6 mt-3 text-xs">
          {entry.favourable.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-semibold text-[var(--good)]">
                {lang === 'hi' ? 'अनुकूल:' : 'Favourable:'}
              </span>
              {entry.favourable.map((p) => (
                <span key={p} className="px-2 py-0.5 rounded-full bg-[var(--good-soft)] text-[var(--good)] font-medium">
                  {p}
                </span>
              ))}
            </div>
          )}
          {entry.caution.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-semibold text-[var(--warn)]">
                {lang === 'hi' ? 'सावधानी:' : 'Care with:'}
              </span>
              {entry.caution.map((p) => (
                <span key={p} className="px-2 py-0.5 rounded-full bg-[var(--warn-soft)] text-[var(--warn)] font-medium">
                  {p}
                </span>
              ))}
            </div>
          )}
        </div>
      )}

      <p className="text-[11px] text-[var(--text-muted)] mt-3">
        {lang === 'hi'
          ? 'चंद्र राशि के गोचर पर आधारित सांकेतिक संकेत — समय की समझ के लिए, कोई निर्णय नहीं।'
          : 'Indicative transit read for your Moon sign — timing, not a verdict.'}
      </p>
    </section>
  );
}
