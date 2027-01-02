import { useMemo } from 'react';
import {
  Briefcase,
  CircleDollarSign,
  Gem,
  Heart,
  HeartHandshake,
  HeartPulse,
  Info,
  Plane,
} from 'lucide-react';
import type { ActiveTab, BirthProfile, Lang } from '../engines/types';
import { RASHIS, type KundaliData } from '../engines/vedic';
import {
  analyzeLifeAreas,
  type LifeAreaKey,
  type LifeAreaReading,
} from '../engines/lifeAreas';

interface LifeAreasViewProps {
  profile: BirthProfile;
  kundali: KundaliData;
  lang: Lang;
  onNavigate: (tab: ActiveTab) => void;
}

const AREA_ICONS: Record<LifeAreaKey, typeof Briefcase> = {
  career: Briefcase,
  business: CircleDollarSign,
  marriage: HeartHandshake,
  health: HeartPulse,
  foreign: Plane,
  love: Heart,
};

const TONE_STYLES: Record<LifeAreaReading['tone'], string> = {
  supportive: 'bg-[var(--good-soft)] text-[var(--good)]',
  balanced: 'bg-[var(--indigo-soft)] text-[var(--indigo)]',
  patient: 'bg-[var(--warn-soft)] text-[var(--warn)]',
};

/**
 * Six life-area reflections (career, business, marriage, health, foreign
 * settlement, love) derived by a transparent rule engine from the active
 * profile's chart. Every card names the houses and placements it used and
 * includes practical, non-fatalistic guidance.
 */
export function LifeAreasView({ profile, kundali, lang, onNavigate }: LifeAreasViewProps) {
  const hi = lang === 'hi';
  const report = useMemo(() => analyzeLifeAreas(kundali), [kundali]);
  const moonSign = RASHIS[kundali.moonRashi];

  const scrollTo = (key: LifeAreaKey) => {
    document.getElementById(`life-${key}`)?.scrollIntoView?.({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="space-y-5">
      <section className="surface-card p-5 sm:p-6 space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="font-display text-xl sm:text-2xl font-bold">
              {hi ? 'जीवन क्षेत्र' : 'Life Areas'}
            </h1>
            <p className="text-xs text-[var(--text-muted)] mt-1">
              {hi
                ? 'करियर · व्यापार · विवाह · स्वास्थ्य · विदेश निवास · प्रेम — आपकी कुंडली से पारंपरिक संकेत'
                : 'Career · Business · Marriage · Health · Foreign settlement · Love — traditional indications from your chart'}
            </p>
          </div>
          <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-[var(--accent-soft)] text-[var(--accent)]">
            {profile.name} · {hi ? RASHIS[kundali.lagnaRashi].hi : RASHIS[kundali.lagnaRashi].en} {hi ? 'लग्न' : 'Lagna'}
          </span>
        </div>
        <div className="flex flex-wrap gap-2 text-xs">
          <span className="px-2.5 py-1 rounded-lg bg-[var(--bg-muted)] border border-[var(--border)]">
            {hi ? 'चंद्र राशि' : 'Moon sign'}: <strong>{hi ? moonSign.hi : moonSign.en}</strong>
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-[var(--bg-muted)] border border-[var(--border)]">
            {report.dashaLine[lang]}
          </span>
        </div>
        <p className="text-xs leading-relaxed text-[var(--text-muted)] flex items-start gap-1.5">
          <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
          {report.note[lang]}
        </p>
        <div className="flex flex-wrap gap-1.5 pt-1">
          {report.areas.map((a) => (
            <button
              key={a.key}
              type="button"
              onClick={() => scrollTo(a.key)}
              className="rounded-full px-3 py-1 text-[11px] font-semibold bg-[var(--bg-muted)] border border-[var(--border)] hover:border-[var(--accent)] cursor-pointer"
            >
              {a.title[lang]}
            </button>
          ))}
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {report.areas.map((area) => {
          const Icon = AREA_ICONS[area.key];
          return (
            <article key={area.key} id={`life-${area.key}`} className="surface-card p-5 space-y-3 scroll-mt-24">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-2.5">
                  <span className="p-2 rounded-xl bg-[var(--accent-soft)] text-[var(--accent)] shrink-0" aria-hidden="true">
                    <Icon className="w-4 h-4" />
                  </span>
                  <div>
                    <h2 className="font-bold text-base leading-tight">{area.title[lang]}</h2>
                    <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
                      {hi ? 'पारंपरिक संकेत' : 'Traditional indication'}
                    </p>
                  </div>
                </div>
                <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold shrink-0 ${TONE_STYLES[area.tone]}`}>
                  {area.toneText[lang]}
                </span>
              </div>

              <p className="text-sm leading-relaxed">{area.summary[lang]}</p>

              {area.supports.length > 0 && (
                <div className="space-y-1.5">
                  <h3 className="text-[11px] font-bold uppercase tracking-wide text-[var(--good)]">
                    {hi ? 'अनुकूल संकेत' : 'Supportive factors'}
                  </h3>
                  <ul className="space-y-1.5 text-xs leading-relaxed">
                    {area.supports.map((s, i) => (
                      <li key={i} className="flex gap-2">
                        <span className="text-[var(--good)] font-bold shrink-0" aria-hidden="true">+</span>
                        <span>{s[lang]}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {area.cautions.length > 0 && (
                <div className="space-y-1.5">
                  <h3 className="text-[11px] font-bold uppercase tracking-wide text-[var(--warn)]">
                    {hi ? 'ध्यान देने योग्य' : 'Points to watch'}
                  </h3>
                  <ul className="space-y-1.5 text-xs leading-relaxed">
                    {area.cautions.map((s, i) => (
                      <li key={i} className="flex gap-2">
                        <span className="text-[var(--warn)] font-bold shrink-0" aria-hidden="true">!</span>
                        <span>{s[lang]}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <p className="text-xs leading-relaxed rounded-xl bg-[var(--bg-muted)] px-3 py-2">
                {area.dasha[lang]}
              </p>

              <div className="space-y-1.5">
                <h3 className="text-[11px] font-bold uppercase tracking-wide text-[var(--text-muted)]">
                  {hi ? 'व्यावहारिक मार्गदर्शन' : 'Practical guidance'}
                </h3>
                <ul className="space-y-1.5 text-xs leading-relaxed list-disc pl-4">
                  {area.guidance.map((g, i) => (
                    <li key={i}>{g[lang]}</li>
                  ))}
                </ul>
              </div>
            </article>
          );
        })}
      </div>

      <section className="surface-card p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-bold text-sm">
            {hi ? 'इन क्षेत्रों के पारंपरिक उपाय देखें' : 'Explore traditional support for these areas'}
          </h2>
          <p className="text-xs text-[var(--text-muted)] mt-1">
            {hi
              ? 'रत्न व रुद्राक्ष सुझाव, या उपाय, मंत्र व पूजा मार्गदर्शन।'
              : 'Gem & rudraksha suggestions, or remedies, mantras and puja guides.'}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn-secondary text-xs py-1.5 px-3" onClick={() => onNavigate('gems')}>
            <Gem className="w-4 h-4" aria-hidden="true" />
            {hi ? 'रत्न व रुद्राक्ष' : 'Gems & Rudraksha'}
          </button>
          <button type="button" className="btn-secondary text-xs py-1.5 px-3" onClick={() => onNavigate('upay')}>
            {hi ? 'उपाय व मंत्र' : 'Upay & Mantras'}
          </button>
        </div>
      </section>
    </div>
  );
}
