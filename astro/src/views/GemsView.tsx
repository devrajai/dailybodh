import { useMemo } from 'react';
import { Gem, Info, ShieldAlert, Sparkles } from 'lucide-react';
import type { ActiveTab, Lang } from '../engines/types';
import { PLANET_INFO, type KundaliData } from '../engines/vedic';
import { recommendGems, type GemRecommendation, type GemsReport } from '../engines/gems';

interface GemsViewProps {
  kundali: KundaliData;
  lang: Lang;
  onNavigate?: (tab: ActiveTab) => void;
}

function GemCard({ rec, lang }: { rec: GemRecommendation; lang: Lang }) {
  const hi = lang === 'hi';
  const info = rec.info;
  return (
    <article className="surface-card p-5 space-y-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <span className="inline-block text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full bg-[var(--accent-soft)] text-[var(--accent)]">
            {rec.roleLabel[lang]}
          </span>
          <h3 className="font-bold text-lg leading-tight mt-1.5">{info.gem[lang]}</h3>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">
            {hi ? 'ग्रह' : 'Planet'}: {PLANET_INFO[rec.planet].hi} ({PLANET_INFO[rec.planet].en})
          </p>
        </div>
        <span
          className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
            info.sensitive
              ? 'bg-[var(--warn-soft)] text-[var(--warn)]'
              : 'bg-[var(--good-soft)] text-[var(--good)]'
          }`}
          aria-hidden="true"
        >
          <Gem className="w-5 h-5" />
        </span>
      </div>

      <p className="text-sm leading-relaxed">{rec.reason[lang]}</p>

      <dl className="grid grid-cols-2 gap-2 text-xs">
        <div className="rounded-xl bg-[var(--bg-muted)] p-2.5">
          <dt className="text-[10px] font-bold uppercase tracking-wide text-[var(--text-muted)]">
            {hi ? 'धातु' : 'Metal'}
          </dt>
          <dd className="mt-0.5 font-semibold">{info.metal[lang]}</dd>
        </div>
        <div className="rounded-xl bg-[var(--bg-muted)] p-2.5">
          <dt className="text-[10px] font-bold uppercase tracking-wide text-[var(--text-muted)]">
            {hi ? 'अंगुली' : 'Finger'}
          </dt>
          <dd className="mt-0.5 font-semibold">{info.finger[lang]}</dd>
        </div>
        <div className="rounded-xl bg-[var(--bg-muted)] p-2.5">
          <dt className="text-[10px] font-bold uppercase tracking-wide text-[var(--text-muted)]">
            {hi ? 'दिन / समय' : 'Day / time'}
          </dt>
          <dd className="mt-0.5 font-semibold">{info.day[lang]}</dd>
        </div>
        <div className="rounded-xl bg-[var(--bg-muted)] p-2.5">
          <dt className="text-[10px] font-bold uppercase tracking-wide text-[var(--text-muted)]">
            {hi ? 'मंत्र' : 'Mantra'}
          </dt>
          <dd className="mt-0.5 font-semibold break-words">{info.mantra}</dd>
        </div>
      </dl>

      <p className="text-xs leading-relaxed text-[var(--text-muted)]">{info.care[lang]}</p>
      {info.sensitive && (
        <p className="text-xs font-semibold text-[var(--warn)] flex items-start gap-1.5">
          <ShieldAlert className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
          {hi
            ? 'संवेदनशील रत्न — योग्य ज्योतिषी की सलाह और परीक्षण अवधि के बिना न पहनें।'
            : 'Sensitive stone — do not wear without a qualified astrologer\'s guidance and a trial period.'}
        </p>
      )}
    </article>
  );
}

function ReportBody({ report, lang, onNavigate }: { report: GemsReport; lang: Lang; onNavigate?: (tab: ActiveTab) => void }) {
  const hi = lang === 'hi';
  const recs = [report.primary, report.dasha, report.support].filter(Boolean) as GemRecommendation[];
  return (
    <>
      <section className="surface-card p-5 sm:p-6 space-y-2">
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-xl bg-[var(--accent-soft)] text-[var(--accent)] shrink-0">
            <Gem className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h1 className="font-display text-xl sm:text-2xl font-bold">
              {hi ? 'रत्न व रुद्राक्ष' : 'Gems & Rudraksha'}
            </h1>
            <p className="text-xs text-[var(--text-muted)] mt-1">
              {hi
                ? 'लग्नेश, सक्रिय दशा और कुंडली की जरूरतों से पारंपरिक सुझाव'
                : 'Traditional suggestions from your Lagna lord, active dasha and chart support needs'}
            </p>
          </div>
        </div>
        <p className="text-sm text-[var(--text-muted)] leading-relaxed">{report.note[lang]}</p>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {recs.map((rec) => (
          <GemCard key={`${rec.role}-${rec.planet}`} rec={rec} lang={lang} />
        ))}
      </div>

      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
          <h2 className="font-bold text-base">{hi ? 'रुद्राक्ष सुझाव' : 'Rudraksha suggestions'}</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {report.rudrakshas.map((r) => (
            <article key={r.info.mukhi} className="surface-card p-4 space-y-2">
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="font-bold text-sm">
                  {hi ? `${r.info.mukhi} मुखी रुद्राक्ष` : `${r.info.mukhi}-Mukhi Rudraksha`}
                </h3>
                <span className="text-lg font-display font-bold text-[var(--accent)]" aria-hidden="true">
                  {r.info.mukhi}
                </span>
              </div>
              <p className="text-xs font-semibold">{r.info.deity[lang]}</p>
              <p className="text-xs leading-relaxed text-[var(--text-muted)]">{r.info.focus[lang]}</p>
              <p className="text-xs leading-relaxed">{r.reason[lang]}</p>
            </article>
          ))}
        </div>
      </section>

      <section
        role="note"
        className="rounded-2xl border border-[var(--warn)]/40 bg-[var(--warn-soft)] p-4 space-y-2"
      >
        <h2 className="text-sm font-bold text-[var(--warn)] flex items-center gap-1.5">
          <ShieldAlert className="w-4 h-4" aria-hidden="true" />
          {hi ? 'जरूरी सावधानियाँ' : 'Important cautions'}
        </h2>
        <ul className="space-y-1.5 text-xs leading-relaxed text-[var(--warn)] list-disc pl-4">
          {report.cautions.map((c, i) => (
            <li key={i}>{c[lang]}</li>
          ))}
        </ul>
      </section>

      <section className="surface-card p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <p className="text-xs text-[var(--text-muted)] leading-relaxed flex items-start gap-1.5">
          <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
          {hi
            ? 'रत्न के साथ मंत्र, दान, अनुशासन और सेवा को परंपरा में समान या अधिक महत्व दिया गया है।'
            : 'In tradition, mantra, donation, discipline and service are considered equal or greater than any stone.'}
        </p>
        {onNavigate && (
          <button type="button" className="btn-secondary text-xs py-1.5 px-3 shrink-0" onClick={() => onNavigate('upay')}>
            {hi ? 'उपाय व मंत्र देखें' : 'Open Upay & Mantras'}
          </button>
        )}
      </section>
    </>
  );
}

/**
 * Gemstone and rudraksha suggestions generated on-device from the active
 * chart. The report is computed with a transparent traditional rule table.
 */
export function GemsView({ kundali, lang, onNavigate }: GemsViewProps) {
  const report = useMemo(() => recommendGems(kundali), [kundali]);
  return (
    <div className="space-y-5">
      <ReportBody report={report} lang={lang} onNavigate={onNavigate} />
    </div>
  );
}
