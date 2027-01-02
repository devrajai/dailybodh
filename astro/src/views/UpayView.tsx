import { useEffect, useState } from 'react';
import { Flame, Loader2, ShieldAlert } from 'lucide-react';
import type { Lang } from '../engines/types';
import {
  UPAY_SAFETY_NOTE,
  UPAY_TABS,
  loadUpay,
  upayTitle,
  type UpayFile,
  type UpayMantra,
  type UpayPuja,
  type UpayRemedy,
} from '../engines/guidance';

interface UpayViewProps {
  lang: Lang;
}

type TabId = 'remedies' | 'mantras' | 'pujas';

function PracticeCard({
  item,
  lang,
  isPuja,
}: {
  item: UpayRemedy | UpayPuja;
  lang: Lang;
  isPuja?: boolean;
}) {
  const hi = lang === 'hi';
  const text = hi && item.textHi ? item.textHi : item.textEn;
  return (
    <article className="surface-card p-4 sm:p-5 space-y-3">
      <div>
        <h3 className="font-bold text-base leading-snug">{upayTitle(item, lang)}</h3>
        <p className="text-xs text-[var(--text-muted)] mt-1 leading-relaxed">{text}</p>
      </div>
      <p className="text-sm leading-relaxed">{item.s2 || item.s1}</p>
      {item.detail && (
        <p className="text-xs leading-relaxed text-[var(--text-muted)]">{item.detail}</p>
      )}
      {item.samagri.length > 0 && (
        <div className="space-y-1.5">
          <h4 className="text-xs font-bold uppercase tracking-wide text-[var(--text-muted)]">
            {hi ? 'सामग्री' : 'What you need'}
          </h4>
          <ul className="flex flex-wrap gap-1.5">
            {item.samagri.map((s, i) => (
              <li
                key={i}
                className="text-[11px] px-2 py-1 rounded-lg bg-[var(--bg-muted)] border border-[var(--border)]"
              >
                {s}
              </li>
            ))}
          </ul>
        </div>
      )}
      {item.steps.length > 0 && (
        <div className="space-y-1.5">
          <h4 className="text-xs font-bold uppercase tracking-wide text-[var(--text-muted)]">
            {isPuja ? (hi ? 'पूजा विधि' : 'How to do it') : hi ? 'विधि' : 'Steps'}
          </h4>
          <ol className="space-y-1.5 text-xs leading-relaxed list-decimal pl-4">
            {item.steps.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ol>
        </div>
      )}
      {item.tags.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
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
    </article>
  );
}

function MantraCard({ item, lang }: { item: UpayMantra; lang: Lang }) {
  const hi = lang === 'hi';
  const meaning = hi && item.meaningHi ? item.meaningHi : item.meaningEn;
  return (
    <article className="surface-card p-4 sm:p-5 space-y-3">
      <h3 className="font-bold text-base leading-snug">{item.s1}</h3>
      <p className="text-lg leading-relaxed font-semibold whitespace-pre-line text-[var(--accent)]">
        {item.text}
      </p>
      {item.translit && (
        <p className="text-xs italic text-[var(--text-muted)] whitespace-pre-line">{item.translit}</p>
      )}
      {meaning && (
        <div className="space-y-1">
          <h4 className="text-xs font-bold uppercase tracking-wide text-[var(--text-muted)]">
            {hi ? 'अर्थ' : 'Meaning'}
          </h4>
          <p className="text-sm leading-relaxed">{meaning}</p>
        </div>
      )}
      {item.s2 && <p className="text-xs leading-relaxed text-[var(--text-muted)]">{item.s2}</p>}
      {item.detail && <p className="text-xs leading-relaxed text-[var(--text-muted)]">{item.detail}</p>}
      {item.tags.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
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
    </article>
  );
}

/**
 * Offline reference library of traditional remedies (upay), mantras and puja
 * guides. The JSON pack is fetched lazily the first time this view opens and
 * then served from the service-worker cache. Offered as tradition, never as a
 * substitute for medical, legal or financial care.
 */
export function UpayView({ lang }: UpayViewProps) {
  const hi = lang === 'hi';
  const [tab, setTab] = useState<TabId>('remedies');
  const [data, setData] = useState<UpayFile | null | undefined>(undefined);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let alive = true;
    setData(undefined);
    loadUpay().then((d) => {
      if (alive) setData(d);
    });
    return () => {
      alive = false;
    };
  }, [attempt]);

  const counts: Record<TabId, number> = {
    remedies: data?.remedies.length ?? 0,
    mantras: data?.mantras.length ?? 0,
    pujas: data?.pujas.length ?? 0,
  };

  return (
    <div className="space-y-5">
      <section className="surface-card p-5 sm:p-6 space-y-2">
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-xl bg-[var(--accent-soft)] text-[var(--accent)] shrink-0">
            <Flame className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h1 className="font-display text-xl sm:text-2xl font-bold">
              {hi ? 'उपाय, मंत्र व पूजा' : 'Upay, Mantras & Puja'}
            </h1>
            <p className="text-xs text-[var(--text-muted)] mt-1">
              {hi
                ? 'पारंपरिक उपाय, 11 मंत्र और घर पर पूजा की सरल विधियाँ'
                : 'Traditional remedies, 11 mantras and simple home puja guides'}
            </p>
          </div>
        </div>
        <p className="text-sm text-[var(--text-muted)] leading-relaxed">
          {hi
            ? 'स्वास्थ्य, धन, विवाह, करियर, शिक्षा व बाधाओं के पारंपरिक उपाय; साथ में मंत्र और पूजा की चरणबद्ध विधि। सब कुछ ऑफ़लाइन।'
            : 'Traditional remedies for health, money, marriage, career, education and obstacles, plus mantras and step-by-step puja guides — all offline.'}
        </p>
      </section>

      <div
        role="note"
        className="rounded-2xl border border-[var(--warn)]/40 bg-[var(--warn-soft)] p-4 flex items-start gap-2.5"
      >
        <ShieldAlert className="w-4 h-4 text-[var(--warn)] shrink-0 mt-0.5" aria-hidden="true" />
        <p className="text-xs leading-relaxed text-[var(--warn)]">{UPAY_SAFETY_NOTE[lang]}</p>
      </div>

      <div
        role="tablist"
        aria-label={hi ? 'उपाय श्रेणियाँ' : 'Upay sections'}
        className="flex flex-wrap gap-1.5"
      >
        {UPAY_TABS.map((t) => {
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
          {hi ? 'उपाय, मंत्र व पूजा मार्गदर्शन लोड हो रहा है…' : 'Loading remedies, mantras and puja guides…'}
        </div>
      ) : data === null ? (
        <div className="surface-card p-6 space-y-3">
          <p className="text-sm text-[var(--text-muted)] leading-relaxed">
            {hi
              ? 'उपाय पैक लोड नहीं हो सका। ऑनलाइन होने पर एक बार खोलें ताकि यह ऑफ़लाइन के लिए सहेजा जा सके।'
              : 'The upay pack could not be loaded. Open this once while online so it caches for offline use.'}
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
        <div className="space-y-3" role="tabpanel">
          {tab === 'remedies' && data.remedies.map((r) => <PracticeCard key={r.id} item={r} lang={lang} />)}
          {tab === 'mantras' && data.mantras.map((m) => <MantraCard key={m.id} item={m} lang={lang} />)}
          {tab === 'pujas' &&
            data.pujas.map((p) => <PracticeCard key={p.id} item={p} lang={lang} isPuja />)}
          {hi && (
            <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
              नोट: सामग्री सूची और विधि के चरण मूल अंग्रेज़ी संदर्भ से दिखाए गए हैं; शीर्षक और सारांश हिन्दी में हैं।
            </p>
          )}
          {data.note && (
            <p className="text-[11px] text-[var(--text-muted)] leading-relaxed border-t border-[var(--border)] pt-3">
              {data.note}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
