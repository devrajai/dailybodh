import { useEffect, useMemo, useState } from 'react';
import { GraduationCap, Loader2, PlayCircle, RotateCcw, Search, X } from 'lucide-react';
import type { Lang } from '../engines/types';
import {
  cleanLessonTitle,
  filterLessons,
  houseCountsForSeries,
  lessonDate,
  loadLalKitabLibrary,
  seriesCounts,
  seriesLabel,
  youtubeUrl,
  type LkLibrary,
} from '../engines/lalkitab-gyan';

export interface GyanSeed {
  series?: string;
  house?: number;
  query?: string;
}

interface LalKitabGyanProps {
  lang: Lang;
  seed?: GyanSeed | null;
}

const PAGE_SIZE = 24;

const chipClass = (active: boolean) =>
  `px-2.5 py-1 rounded-full text-xs font-semibold border transition cursor-pointer ${
    active
      ? 'bg-[var(--accent)] text-white border-[var(--accent)]'
      : 'border-[var(--border)] text-[var(--text-muted)] hover:bg-[var(--bg-muted)] hover:text-[var(--text)]'
  }`;

export function LalKitabGyan({ lang, seed }: LalKitabGyanProps) {
  const [lib, setLib] = useState<LkLibrary | null>(null);
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [retryKey, setRetryKey] = useState(0);
  const [series, setSeries] = useState<string>(seed?.series || 'all');
  const [house, setHouse] = useState<number | undefined>(seed?.house);
  const [query, setQuery] = useState(seed?.query || '');
  const [limit, setLimit] = useState(PAGE_SIZE);

  // Load the 493-lesson index lazily; the service worker caches it after the first open.
  useEffect(() => {
    let alive = true;
    setState('loading');
    loadLalKitabLibrary().then((data) => {
      if (!alive) return;
      if (data) {
        setLib(data);
        setState('ready');
      } else {
        setState('error');
      }
    });
    return () => {
      alive = false;
    };
  }, [retryKey]);

  // A card in the chart view can open the library pre-filtered (planet / Kaalsarp).
  useEffect(() => {
    if (!seed) return;
    setSeries(seed.series || 'all');
    setHouse(seed.house);
    setQuery(seed.query || '');
  }, [seed]);

  useEffect(() => {
    setLimit(PAGE_SIZE);
  }, [series, house, query]);

  const counts = useMemo(() => (lib ? seriesCounts(lib) : {}), [lib]);
  const houseCounts = useMemo(() => (lib ? houseCountsForSeries(lib, series) : {}), [lib, series]);
  const showHouses = useMemo(() => Object.values(houseCounts).some((n) => n > 0), [houseCounts]);
  const filtered = useMemo(
    () => (lib ? filterLessons(lib, { series, house, query }) : []),
    [lib, series, house, query]
  );

  if (state === 'loading') {
    return (
      <div
        role="status"
        aria-live="polite"
        className="surface-card p-10 flex flex-col items-center justify-center gap-3 text-sm text-[var(--text-muted)]"
      >
        <Loader2 className="w-6 h-6 animate-spin text-[var(--accent)]" />
        <span>{lang === 'hi' ? 'ज्ञान कोश लोड हो रहा है…' : 'Loading the lesson index…'}</span>
      </div>
    );
  }

  if (state === 'error' || !lib) {
    return (
      <div className="surface-card p-6 sm:p-8 text-center space-y-3">
        <p className="text-sm text-[var(--text-muted)] max-w-xl mx-auto leading-relaxed">
          {lang === 'hi'
            ? 'ज्ञान कोश लोड नहीं हो सका। पहली बार खोलने पर इंटरनेट आवश्यक है; इसके बाद यह ऑफ़लाइन उपलब्ध रहेगा।'
            : 'The lesson index could not load. The first open needs internet; after that it is cached for offline use.'}
        </p>
        <button type="button" onClick={() => setRetryKey((k) => k + 1)} className="btn-secondary text-xs">
          <RotateCcw className="w-3.5 h-3.5" />
          {lang === 'hi' ? 'पुनः प्रयास करें' : 'Try again'}
        </button>
      </div>
    );
  }

  const trimmedQ = query.trim();
  const hasFilters = series !== 'all' || !!house || trimmedQ.length > 0;
  const resetFilters = () => {
    setSeries('all');
    setHouse(undefined);
    setQuery('');
  };
  const visible = filtered.slice(0, limit);

  return (
    <div className="space-y-4">
      <div className="surface-muted p-3.5 flex items-start gap-3 text-xs leading-relaxed text-[var(--text-muted)]">
        <GraduationCap className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" />
        <p>
          {lang === 'hi'
            ? `${lib.count} निःशुल्क लाल किताब (Red Book) वीडियो पाठों की ऑफ़लाइन सूची — शीर्षक, ग्रह, भाव व विषय से खोजें। सूची व खोज बिना इंटरनेट काम करती हैं; वीडियो YouTube पर देखने के लिए इंटरनेट चाहिए। यहाँ किसी का प्रतिलिपि पाठ संग्रहीत नहीं है।`
            : `${lib.count} free Lal Kitab (Red Book) video lessons indexed by title, planet, house and topic. Browsing and search work offline; watching on YouTube needs internet. No transcripts are reproduced here.`}
        </p>
      </div>

      <div className="surface-card p-4 sm:p-5 space-y-4">
        {/* Search */}
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              lang === 'hi'
                ? 'पाठ खोजें — ग्रह, भाव, युति, कालसर्प, उपाय…'
                : 'Search lessons — planet, house, yuti, Kaalsarp, remedy…'
            }
            aria-label={lang === 'hi' ? 'लाल किताब पाठ खोजें' : 'Search Lal Kitab lessons'}
            className="input-field w-full pl-9 pr-9 py-2 text-sm"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label={lang === 'hi' ? 'खोज साफ़ करें' : 'Clear search'}
              className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded-lg hover:bg-[var(--bg-muted)] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Series chips */}
        <div className="flex flex-wrap gap-1.5" role="group" aria-label={lang === 'hi' ? 'श्रेणी चुनें' : 'Filter by series'}>
          <button
            type="button"
            aria-pressed={series === 'all'}
            onClick={() => {
              setSeries('all');
              setHouse(undefined);
            }}
            className={chipClass(series === 'all')}
          >
            {lang === 'hi' ? 'सभी' : 'All'} <span className="opacity-70">{lib.lessons.length}</span>
          </button>
          {lib.series.map((s) => (
            <button
              key={s.id}
              type="button"
              aria-pressed={series === s.id}
              onClick={() => {
                setSeries(s.id);
                setHouse(undefined);
              }}
              className={chipClass(series === s.id)}
            >
              {lang === 'hi' ? s.hi : s.en} <span className="opacity-70">{counts[s.id] || 0}</span>
            </button>
          ))}
        </div>

        {/* House filter (shown when the current series has house-tagged lessons) */}
        {showHouses && (
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label={lang === 'hi' ? 'भाव से छानें' : 'Filter by house'}>
            <span className="text-[11px] font-bold uppercase tracking-wide text-[var(--text-muted)] mr-1">
              {lang === 'hi' ? 'भाव' : 'House'}
            </span>
            <button
              type="button"
              aria-pressed={!house}
              onClick={() => setHouse(undefined)}
              className={chipClass(!house)}
            >
              {lang === 'hi' ? 'सभी भाव' : 'All houses'}
            </button>
            {Array.from({ length: 12 }, (_, i) => i + 1).map((h) => {
              const n = houseCounts[h] || 0;
              return (
                <button
                  key={h}
                  type="button"
                  disabled={n === 0}
                  aria-pressed={house === h}
                  onClick={() => setHouse(house === h ? undefined : h)}
                  className={`${chipClass(house === h)} ${n === 0 ? 'opacity-35 cursor-not-allowed' : ''}`}
                  title={n === 0 ? (lang === 'hi' ? 'इस श्रेणी में इस भाव के पाठ नहीं' : 'No lessons for this house in this series') : undefined}
                >
                  {h}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Result summary */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
        <p className="text-xs font-semibold text-[var(--text-muted)]" aria-live="polite">
          {lang === 'hi'
            ? `${filtered.length} में से ${visible.length} पाठ दिख रहे हैं`
            : `Showing ${visible.length} of ${filtered.length} lessons`}
        </p>
        {hasFilters && (
          <button
            type="button"
            onClick={resetFilters}
            className="text-xs font-semibold text-[var(--accent)] hover:underline cursor-pointer inline-flex items-center gap-1"
          >
            <X className="w-3.5 h-3.5" />
            {lang === 'hi' ? 'फ़िल्टर हटाएँ' : 'Clear filters'}
          </button>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="surface-card p-8 text-center space-y-3">
          <p className="text-sm text-[var(--text-muted)]">
            {lang === 'hi'
              ? 'इन फ़िल्टरों से कोई पाठ नहीं मिला। खोज छोटी करें या फ़िल्टर हटाएँ।'
              : 'No lessons match these filters. Try a shorter search or clear the filters.'}
          </p>
          <button type="button" onClick={resetFilters} className="btn-secondary text-xs">
            {lang === 'hi' ? 'फ़िल्टर हटाएँ' : 'Clear filters'}
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-2.5">
            {visible.map((l) => {
              const title = cleanLessonTitle(l.t);
              const url = youtubeUrl(l.u);
              const date = lessonDate(l.d);
              return (
                <article key={`${l.u}-${l.n}`} className="surface-muted p-3.5 flex items-start gap-3">
                  <span
                    aria-hidden="true"
                    className="shrink-0 min-w-9 h-9 px-1.5 rounded-lg bg-[var(--accent-soft)] text-[var(--accent)] text-xs font-bold flex items-center justify-center"
                  >
                    #{l.n}
                  </span>
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <h3 className="text-sm font-semibold leading-snug">{title}</h3>
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                      <span className="px-2 py-0.5 rounded-full bg-[var(--indigo-soft)] text-[var(--indigo)] font-semibold">
                        {seriesLabel(lib, l.s, lang)}
                      </span>
                      {l.h && (
                        <span className="px-2 py-0.5 rounded-full bg-[var(--bg)] border border-[var(--border)] font-semibold">
                          {lang === 'hi' ? `भाव ${l.h}` : `House ${l.h}`}
                        </span>
                      )}
                      {date && <span className="text-[var(--text-muted)]">{date}</span>}
                    </div>
                  </div>
                  {url && (
                    <a
                      href={url}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`${title} — ${lang === 'hi' ? 'YouTube पर देखें' : 'watch on YouTube'}`}
                      title={lang === 'hi' ? 'YouTube पर देखें (इंटरनेट आवश्यक)' : 'Watch on YouTube (needs internet)'}
                      className="shrink-0 inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent)] hover:underline mt-1"
                    >
                      <PlayCircle className="w-4 h-4" />
                      <span className="hidden sm:inline">YouTube</span>
                    </a>
                  )}
                </article>
              );
            })}
          </div>

          {limit < filtered.length && (
            <div className="flex justify-center pt-1">
              <button type="button" onClick={() => setLimit((n) => n + PAGE_SIZE)} className="btn-secondary text-xs">
                {lang === 'hi'
                  ? `और पाठ दिखाएँ (${filtered.length - limit} शेष)`
                  : `Load more lessons (${filtered.length - limit} left)`}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
