import { useEffect, useMemo, useState } from 'react';
import { GraduationCap, Loader2, Search } from 'lucide-react';
import type { Lang } from '../engines/types';
import {
  LEARN_TABS,
  loadLearn,
  type LearnFile,
  type LearnItem,
  type LearnSection,
} from '../engines/guidance';

interface LearnViewProps {
  lang: Lang;
}

type TabId = 'doshas' | 'jyotish' | 'shastra';

function LearnCard({ item, defaultOpen }: { item: LearnItem; defaultOpen?: boolean }) {
  return (
    <details className="surface-card p-4 group" open={defaultOpen}>
      <summary className="cursor-pointer list-none space-y-1">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-bold text-sm sm:text-base leading-snug">{item.title}</h3>
          <span
            className="text-[10px] font-semibold text-[var(--text-muted)] group-open:rotate-180 transition shrink-0"
            aria-hidden="true"
          >
            ▾
          </span>
        </div>
        {item.s1 && <p className="text-xs text-[var(--text-muted)] leading-relaxed">{item.s1}</p>}
      </summary>
      <div className="mt-3 space-y-2.5">
        {item.s2 && <p className="text-sm leading-relaxed">{item.s2}</p>}
        {item.detail && <p className="text-xs leading-relaxed text-[var(--text-muted)]">{item.detail}</p>}
        {item.steps && item.steps.length > 0 && (
          <ul className="space-y-1.5 text-xs leading-relaxed list-disc pl-4">
            {item.steps.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ul>
        )}
        {item.tags && item.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-1">
            {item.tags.map((t) => (
              <span
                key={t}
                className="text-[10px] font-semibold uppercase tracking-wide px-2 py-0.5 rounded-full bg-[var(--accent-soft)] text-[var(--accent)]"
              >
                {t}
              </span>
            ))}
          </div>
        )}
      </div>
    </details>
  );
}

/**
 * Reference library of doshas, Jyotish fundamentals and classical texts.
 * Fetches public/data/learn.json lazily once; source notes are in English.
 */
export function LearnView({ lang }: LearnViewProps) {
  const hi = lang === 'hi';
  const [tab, setTab] = useState<TabId>('doshas');
  const [data, setData] = useState<LearnFile | null | undefined>(undefined);
  const [attempt, setAttempt] = useState(0);
  const [query, setQuery] = useState('');

  useEffect(() => {
    let alive = true;
    setData(undefined);
    loadLearn().then((d) => {
      if (alive) setData(d);
    });
    return () => {
      alive = false;
    };
  }, [attempt]);

  const counts: Record<TabId, number> = {
    doshas: data?.doshas.items.length ?? 0,
    jyotish: data?.jyotish.items.length ?? 0,
    shastra: data?.shastra.items.length ?? 0,
  };

  const section: LearnSection | null = data ? data[tab] : null;
  const filtered = useMemo(() => {
    if (!section) return [];
    const q = query.trim().toLowerCase();
    if (!q) return section.items;
    return section.items.filter((it) =>
      `${it.title} ${it.s1} ${it.s2} ${it.detail} ${it.tags.join(' ')}`.toLowerCase().includes(q)
    );
  }, [section, query]);

  return (
    <div className="space-y-5">
      <section className="surface-card p-5 sm:p-6 space-y-2">
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-xl bg-[var(--accent-soft)] text-[var(--accent)] shrink-0">
            <GraduationCap className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h1 className="font-display text-xl sm:text-2xl font-bold">
              {hi ? 'ज्योतिष मार्गदर्शिका' : 'Jyotish Guide'}
            </h1>
            <p className="text-xs text-[var(--text-muted)] mt-1">
              {hi
                ? 'दोष, ज्योतिष की मूल बातें और शास्त्र ग्रंथ — 57 संदर्भ नोट्स'
                : 'Doshas, Jyotish fundamentals and classical texts — 57 reference notes'}
            </p>
          </div>
        </div>
        <p className="text-sm text-[var(--text-muted)] leading-relaxed">
          {hi
            ? 'कुंडली में दिखने वाले दोषों का संतुलित अर्थ, राशि-ग्रह-भाव की मूल बातें और प्रमुख शास्त्रों का परिचय। सब कुछ ऑफ़लाइन।'
            : 'Balanced explanations of the doshas you meet in a chart, the building blocks of rashis, grahas and bhavas, and the classical texts behind the tradition — all offline.'}
        </p>
        {hi && (
          <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
            संदर्भ नोट्स मूल अंग्रेज़ी स्रोत में हैं; शीर्षक व विवरण अंग्रेज़ी में दिखाए गए हैं।
          </p>
        )}
      </section>

      <div
        role="tablist"
        aria-label={hi ? 'ज्ञान अनुभाग' : 'Guide sections'}
        className="flex flex-wrap gap-1.5"
      >
        {LEARN_TABS.map((t) => {
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTab(t.id)}
              className={`rounded-xl px-3 py-2 text-xs font-semibold border transition cursor-pointer ${
                active
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                  : 'border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--text)] hover:border-[var(--accent)]'
              }`}
            >
              {t.label[lang]}
              {data ? ` (${counts[t.id]})` : ''}
            </button>
          );
        })}
      </div>

      {data === undefined ? (
        <div role="status" className="surface-card p-6 flex items-center gap-2.5 text-sm text-[var(--text-muted)]">
          <Loader2 className="w-4 h-4 animate-spin text-[var(--accent)]" aria-hidden="true" />
          {hi ? 'ज्योतिष मार्गदर्शिका लोड हो रही है…' : 'Loading the Jyotish guide…'}
        </div>
      ) : data === null ? (
        <div className="surface-card p-6 space-y-3">
          <p className="text-sm text-[var(--text-muted)] leading-relaxed">
            {hi
              ? 'मार्गदर्शिका लोड नहीं हो सकी। ऑनलाइन होने पर एक बार खोलें ताकि यह ऑफ़लाइन के लिए सहेजी जा सके।'
              : 'The guide could not be loaded. Open this once while online so it caches for offline use.'}
          </p>
          <button
            type="button"
            className="btn-secondary text-xs py-1.5 px-3"
            onClick={() => setAttempt((a) => a + 1)}
          >
            {hi ? 'फिर कोशिश करें' : 'Try again'}
          </button>
        </div>
      ) : (
        section && (
          <div className="space-y-3" role="tabpanel">
            <div className="surface-muted rounded-2xl p-4 space-y-1">
              <h2 className="text-sm font-bold">{section.title}</h2>
              <p className="text-xs leading-relaxed text-[var(--text-muted)]">{section.description}</p>
            </div>

            <div className="relative">
              <Search
                className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={hi ? 'इस अनुभाग में खोजें…' : 'Filter this section…'}
                aria-label={hi ? 'मार्गदर्शिका में खोजें' : 'Filter guide'}
                className="input-field pl-9"
              />
            </div>

            {filtered.length === 0 ? (
              <p className="text-sm text-[var(--text-muted)] py-2">
                {hi ? 'कोई मेल नहीं मिला।' : 'No matching note found.'}
              </p>
            ) : (
              <div className="space-y-2.5">
                {filtered.map((item, idx) => (
                  <LearnCard key={item.id} item={item} defaultOpen={idx === 0 && !query} />
                ))}
              </div>
            )}

            {data.note && (
              <p className="text-[11px] text-[var(--text-muted)] leading-relaxed border-t border-[var(--border)] pt-3">
                {data.note}
              </p>
            )}
          </div>
        )
      )}
    </div>
  );
}
