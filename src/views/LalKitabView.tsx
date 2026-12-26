import { useState } from 'react';
import { BookOpen, AlertTriangle, ShieldCheck, Printer } from 'lucide-react';
import type { BirthProfile, Lang } from '../engines/types';
import { PLANET_INFO, type KundaliData } from '../engines/vedic';
import type { LalKitabAnalysis } from '../engines/lalkitab';
import { VedicChartSvg } from '../components/VedicChartSvg';

interface LalKitabViewProps {
  profile: BirthProfile;
  kundali: KundaliData;
  lalKitab: LalKitabAnalysis;
  lang: Lang;
}

export function LalKitabView({ profile, kundali, lalKitab, lang }: LalKitabViewProps) {
  const [filter, setFilter] = useState<'all' | 'focus'>('all');

  const visibleRows =
    filter === 'focus'
      ? lalKitab.rows.filter((r) => r.status === 'Debilitated' || r.status === 'Sleeping')
      : lalKitab.rows;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-[var(--accent)]" />
            {lang === 'hi' ? 'लाल किताब विश्लेषण व उपाय' : 'Lal Kitab Analysis & Upays'}
          </h1>
          <p className="text-sm text-[var(--text-muted)] mt-1">
            {lang === 'hi'
              ? `${profile.name} • स्थिर मेष भाव चक्र (वर्षफल आयु: ${lalKitab.age}वाँ वर्ष)`
              : `${profile.name} • Fixed-Aries House System (Running Age: Year ${lalKitab.age})`}
          </p>
        </div>
        <button onClick={() => window.print()} className="btn-secondary no-print">
          <Printer className="w-4 h-4" />
          PDF
        </button>
      </div>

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
              <p className="text-xs text-[var(--text-muted)] border-t border-[var(--border)] pt-2">
                <strong className="text-[var(--bad)]">{lang === 'hi' ? 'बचें:' : 'Avoid:'}</strong>{' '}
                {lang === 'hi' ? row.caution.hi : row.caution.en}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
