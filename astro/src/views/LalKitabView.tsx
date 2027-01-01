import { useEffect, useState } from 'react';
import { BookOpen, AlertTriangle, ShieldCheck, Printer, GraduationCap } from 'lucide-react';
import type { BirthProfile, Lang } from '../engines/types';
import { PLANET_INFO, type KundaliData } from '../engines/vedic';
import type { LalKitabAnalysis } from '../engines/lalkitab';
import { VedicChartSvg } from '../components/VedicChartSvg';
import { LalKitabGyan, type GyanSeed } from '../components/LalKitabGyan';

export type LalKitabViewMode = 'chart' | 'gyan';

interface LalKitabViewProps {
  profile: BirthProfile;
  kundali: KundaliData;
  lalKitab: LalKitabAnalysis;
  lang: Lang;
  /** Controlled mode (owned by App so ?view=gyan and search shortcuts work). */
  view?: LalKitabViewMode;
  onViewChange?: (view: LalKitabViewMode) => void;
}

function initialMode(): LalKitabViewMode {
  try {
    if (typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('view') === 'gyan') {
      return 'gyan';
    }
  } catch {}
  return 'chart';
}

export function LalKitabView({ profile, kundali, lalKitab, lang, view, onViewChange }: LalKitabViewProps) {
  const [filter, setFilter] = useState<'all' | 'focus'>('all');
  const [internalMode, setInternalMode] = useState<LalKitabViewMode>(initialMode);
  const [gyanSeed, setGyanSeed] = useState<GyanSeed | null>(null);
  const mode = view ?? internalMode;

  // Leaving the Gyan Kosh clears any pre-applied filter, so the next open starts clean.
  useEffect(() => {
    if (mode === 'chart') setGyanSeed(null);
  }, [mode]);

  const openMode = (next: LalKitabViewMode, seed: GyanSeed | null = null) => {
    setInternalMode(next);
    setGyanSeed(next === 'gyan' ? seed : null);
    onViewChange?.(next);
  };

  const visibleRows =
    filter === 'focus'
      ? lalKitab.rows.filter((r) => r.status === 'Debilitated' || r.status === 'Sleeping')
      : lalKitab.rows;
  const ks = lalKitab.kaalSarp;

  const modeBtn = (active: boolean) =>
    `inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
      active ? 'bg-[var(--accent)] text-white shadow-sm' : 'text-[var(--text-muted)] hover:text-[var(--text)]'
    }`;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold flex items-center gap-2">
              {mode === 'gyan' ? (
                <GraduationCap className="w-6 h-6 text-[var(--accent)]" />
              ) : (
                <BookOpen className="w-6 h-6 text-[var(--accent)]" />
              )}
              {mode === 'gyan'
                ? lang === 'hi'
                  ? 'लाल किताब ज्ञान कोश'
                  : 'Lal Kitab Gyan Kosh'
                : lang === 'hi'
                ? 'लाल किताब विश्लेषण व उपाय'
                : 'Lal Kitab Analysis & Upays'}
            </h1>
            <p className="text-sm text-[var(--text-muted)] mt-1">
              {mode === 'gyan'
                ? lang === 'hi'
                  ? '493 निःशुल्क पाठ — ग्रह, भाव, युति, कालसर्प व उपाय (ऑफ़लाइन सूची)'
                  : '493 free lessons — planets, houses, yuti, Kaalsarp & upays (offline index)'
                : lang === 'hi'
                ? `${profile.name} • स्थिर मेष भाव चक्र (वर्षफल आयु: ${lalKitab.age}वाँ वर्ष)`
                : `${profile.name} • Fixed-Aries House System (Running Age: Year ${lalKitab.age})`}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 no-print">
            <div
              role="group"
              aria-label={lang === 'hi' ? 'लाल किताब दृश्य चुनें' : 'Choose Lal Kitab view'}
              className="inline-flex items-center gap-1 p-1 rounded-xl bg-[var(--bg-muted)] border border-[var(--border)]"
            >
              <button
                type="button"
                aria-pressed={mode === 'chart'}
                onClick={() => openMode('chart')}
                className={modeBtn(mode === 'chart')}
              >
                <BookOpen className="w-3.5 h-3.5" />
                {lang === 'hi' ? 'कुंडली व उपाय' : 'Chart & Upays'}
              </button>
              <button
                type="button"
                aria-pressed={mode === 'gyan'}
                onClick={() => openMode('gyan')}
                className={modeBtn(mode === 'gyan')}
              >
                <GraduationCap className="w-3.5 h-3.5" />
                {lang === 'hi' ? 'ज्ञान कोश' : 'Gyan Kosh'}
              </button>
            </div>
            {mode === 'chart' && (
              <button onClick={() => window.print()} className="btn-secondary">
                <Printer className="w-4 h-4" />
                PDF
              </button>
            )}
          </div>
        </div>
      </div>

      {mode === 'gyan' ? (
        <LalKitabGyan lang={lang} seed={gyanSeed} />
      ) : (
        <>
          {/* Chart + Varshphal + Debts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="surface-card p-5">
              <VedicChartSvg
                style="north"
                lang={lang}
                title={lang === 'hi' ? 'लाल किताब भाव कुंडली (मेष स्थिर)' : 'Lal Kitab Fixed-Aries Chart'}
                lagnaRashi={0}
                placements={kundali.planets}
                fixedLalKitab
              />
              <p className="text-xs text-[var(--text-muted)] mt-3 leading-relaxed text-center">
                {lang === 'hi'
                  ? 'लाल किताब में भाव 1 हमेशा मेष (1) से गिना जाता है, जबकि ग्रह उसी भाव में रहते हैं जहाँ जन्म कुंडली में हैं।'
                  : 'In Lal Kitab, House 1 is always fixed as Aries (1) while planets occupy their natal house positions.'}
              </p>
            </div>

            <div className="space-y-4">
              <div className="surface-card p-5 space-y-2">
                <div className="text-xs font-bold uppercase text-[var(--accent)]">
                  {lang === 'hi' ? `वर्षफल संकेत (आयु ${lalKitab.age})` : `Varshphal Snapshot (Age ${lalKitab.age})`}
                </div>
                <p className="text-sm leading-relaxed">
                  {lang === 'hi' ? lalKitab.varshphalNote.hi : lalKitab.varshphalNote.en}
                </p>
              </div>

              <div className="surface-card p-5 space-y-2">
                <div className="text-xs font-bold uppercase text-[var(--indigo)]">
                  {lang === 'hi' ? 'सोये हुए ग्रह (Sleeping Planets)' : 'Sleeping Planets (Soya Hua)'}
                </div>
                {lalKitab.sleepingPlanets.length === 0 ? (
                  <p className="text-sm text-[var(--good)] font-medium">
                    {lang === 'hi' ? 'कोई भी ग्रह पूर्णतः सोया नहीं है।' : 'No planets are marked sleeping in this chart.'}
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {lalKitab.sleepingPlanets.map((pl) => (
                      <span key={pl} className="px-3 py-1 rounded-full text-xs font-bold bg-[var(--warn-soft)] text-[var(--warn)]">
                        {lang === 'hi' ? PLANET_INFO[pl].hi : pl}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="surface-card p-5 space-y-3">
                <div className="text-xs font-bold uppercase text-[var(--bad)] flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  {lang === 'hi' ? 'प्रमुख ऋण संकेत (Rin Checks)' : 'Karmic Debt (Rin) Indicators'}
                </div>
                {lalKitab.debts.length === 0 ? (
                  <p className="text-sm text-[var(--good)]">
                    {lang === 'hi' ? 'प्रमुख सूचीबद्ध ऋण संकेत सक्रिय नहीं हैं।' : 'No major classical Rin triggers detected.'}
                  </p>
                ) : (
                  lalKitab.debts.map((debt, idx) => (
                    <div key={idx} className="surface-muted p-3 text-xs space-y-1">
                      <div className="font-bold text-sm">{lang === 'hi' ? debt.name.hi : debt.name.en}</div>
                      <div className="text-[var(--text-muted)]">{lang === 'hi' ? debt.trigger.hi : debt.trigger.en}</div>
                      <div className="text-[var(--good)] font-medium">✓ {lang === 'hi' ? debt.suggestion.hi : debt.suggestion.en}</div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Kaalsarp Yoga — 12-type detection */}
          <div className="surface-card p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-bold text-lg flex items-center gap-2 flex-wrap">
                <AlertTriangle
                  className={`w-5 h-5 ${ks.present || ks.partial ? 'text-[var(--warn)]' : 'text-[var(--good)]'}`}
                />
                {lang === 'hi' ? 'कालसर्प योग (12 प्रकार)' : 'Kaalsarp Yoga (12 Types)'}
                {ks.type && (
                  <span className="text-xs font-bold uppercase px-2 py-0.5 rounded-full bg-[var(--warn-soft)] text-[var(--warn)]">
                    {lang === 'hi' ? `${ks.type.name.hi} कालसर्प` : `${ks.type.name.en} Kaalsarp`}
                  </span>
                )}
              </h2>
              <button
                type="button"
                onClick={() =>
                  openMode('gyan', {
                    series: 'kaalsarp',
                    ...(ks.present && ks.type ? { query: ks.type.name.en } : {}),
                  })
                }
                className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent)] hover:underline cursor-pointer no-print"
              >
                <GraduationCap className="w-4 h-4" />
                {lang === 'hi' ? 'कालसर्प पाठ देखें' : 'Kaalsarp lessons'}
              </button>
            </div>

            <p className={`text-sm leading-relaxed ${ks.present ? 'text-[var(--warn)] font-medium' : ''}`}>
              {lang === 'hi' ? ks.note.hi : ks.note.en}
            </p>

            {ks.present && ks.type && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="surface-muted p-3.5 text-xs space-y-1">
                  <div className="font-bold text-[var(--warn)] uppercase text-[10px] tracking-wide">
                    {lang === 'hi' ? 'पारंपरिक प्रभाव' : 'Traditional reading'}
                  </div>
                  <p className="leading-relaxed">{lang === 'hi' ? ks.type.effects.hi : ks.type.effects.en}</p>
                </div>
                <div className="surface-muted p-3.5 text-xs space-y-1">
                  <div className="font-bold text-[var(--good)] uppercase text-[10px] tracking-wide">
                    {lang === 'hi' ? 'सरल उपाय' : 'Simple remedy'}
                  </div>
                  <p className="leading-relaxed">{lang === 'hi' ? ks.type.remedy.hi : ks.type.remedy.en}</p>
                </div>
              </div>
            )}

            {ks.partial && (
              <p className="text-xs text-[var(--text-muted)]">
                {lang === 'hi'
                  ? `राहु भाव ${ks.rahuHouse} में, केतु भाव ${ks.ketuHouse} में — दूसरी ओर के ग्रह: ${ks.outside.map((p) => PLANET_INFO[p].hi).join(', ')}।`
                  : `Rahu in house ${ks.rahuHouse}, Ketu in house ${ks.ketuHouse} — planets on the other side: ${ks.outside.join(', ')}.`}
              </p>
            )}

            {!ks.present && !ks.partial && ks.rahuHouse > 0 && (
              <p className="text-xs text-[var(--text-muted)]">
                {lang === 'hi'
                  ? `राहु भाव ${ks.rahuHouse}, केतु भाव ${ks.ketuHouse} • राहु ओर ${ks.rahuSideCount} / केतु ओर ${ks.ketuSideCount} ग्रह`
                  : `Rahu in house ${ks.rahuHouse}, Ketu in house ${ks.ketuHouse} • ${ks.rahuSideCount} on the Rahu side / ${ks.ketuSideCount} on the Ketu side`}
              </p>
            )}

            <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
              {lang === 'hi'
                ? 'कालसर्प केवल एक पारंपरिक संरेखण है — इसे भय या श्राप के रूप में न देखें; उपाय सरल सकारात्मक आदतें हैं।'
                : 'Kaalsarp is a traditional planetary alignment — not a curse or a reason for fear; the remedies above are simple positive habits.'}
            </p>
          </div>

          {/* Zero-Cost Remedies Table */}
          <div className="surface-card p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h2 className="font-bold text-lg flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-[var(--good)]" />
                {lang === 'hi' ? 'निःशुल्क, व्यावहारिक उपाय (Zero-Cost Upays)' : 'Zero-Cost Practical Remedies & Cautions'}
              </h2>
              <div className="flex gap-2 no-print">
                <button
                  onClick={() => setFilter('all')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                    filter === 'all' ? 'bg-[var(--accent)] text-white border-[var(--accent)]' : 'border-[var(--border)]'
                  }`}
                >
                  {lang === 'hi' ? 'सभी 9 ग्रह' : 'All 9 Planets'}
                </button>
                <button
                  onClick={() => setFilter('focus')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                    filter === 'focus' ? 'bg-[var(--accent)] text-white border-[var(--accent)]' : 'border-[var(--border)]'
                  }`}
                >
                  {lang === 'hi' ? 'प्राथमिक ध्यान' : 'Priority Only'}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {visibleRows.map((row) => (
                <div key={row.planet} className="surface-muted p-4 space-y-2 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-bold" style={{ color: PLANET_INFO[row.planet].color }}>
                        {lang === 'hi' ? `${PLANET_INFO[row.planet].hi} (भाव ${row.house})` : `${row.planet} (House ${row.house})`}
                      </span>
                      <span
                        className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                          row.status === 'Exalted' || row.status === 'Pakka Ghar'
                            ? 'bg-[var(--good-soft)] text-[var(--good)]'
                            : row.status === 'Debilitated' || row.status === 'Sleeping'
                            ? 'bg-[var(--warn-soft)] text-[var(--warn)]'
                            : 'bg-[var(--indigo-soft)] text-[var(--indigo)]'
                        }`}
                      >
                        {row.status}
                      </span>
                    </div>
                    <p className="text-xs leading-relaxed mt-2">
                      <strong className="text-[var(--good)]">{lang === 'hi' ? 'करें:' : 'Do:'}</strong>{' '}
                      {lang === 'hi' ? row.remedy.hi : row.remedy.en}
                    </p>
                  </div>
                  <div className="border-t border-[var(--border)] pt-2 space-y-2">
                    <p className="text-xs text-[var(--text-muted)]">
                      <strong className="text-[var(--bad)]">{lang === 'hi' ? 'बचें:' : 'Avoid:'}</strong>{' '}
                      {lang === 'hi' ? row.caution.hi : row.caution.en}
                    </p>
                    <button
                      type="button"
                      onClick={() => openMode('gyan', { series: row.planet.toLowerCase() })}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--accent)] hover:underline cursor-pointer no-print"
                    >
                      <GraduationCap className="w-3.5 h-3.5" />
                      {lang === 'hi' ? `${PLANET_INFO[row.planet].hi} के पाठ` : `${row.planet} lessons`}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
