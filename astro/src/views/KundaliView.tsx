import { useMemo, useState } from 'react';
import { Heart, Printer, Share2, Sparkles, AlertTriangle, CheckCircle2 } from 'lucide-react';
import type { BirthProfile, Lang, PlanetKey } from '../engines/types';
import {
  NAKSHATRAS,
  PLANET_INFO,
  RASHIS,
  analyzeNavamsa,
  buildVimshottariTree,
  calculateGunMilan,
  calculateKundali,
  formatDeg,
  type KundaliData,
} from '../engines/vedic';
import { formatDateObjDDMMYY } from '../engines/date';
import { CITIES } from '../engines/cities';
import { VedicChartSvg } from '../components/VedicChartSvg';

const DASHA_THEME: Record<PlanetKey, { en: string; hi: string }> = {
  Sun: {
    en: 'Authority, vitality, father/mentors and clear direction — a period to act with integrity and visible responsibility.',
    hi: 'अधिकार, ऊर्जा, पिता/गुरुजन और स्पष्ट दिशा — ईमानदारी व उत्तरदायित्व के साथ कार्य करने का काल।',
  },
  Moon: {
    en: 'Mind, home, mother, nourishment and emotional bonds — a period to steady feelings and nurture relationships.',
    hi: 'मन, घर, माता, पोषण और भावनात्मक जुड़ाव — भावनाओं को स्थिर करने व रिश्तों को सहेजने का काल।',
  },
  Mars: {
    en: 'Courage, land/property, siblings, fitness and decisive action — channel energy into disciplined effort.',
    hi: 'साहस, भूमि/संपत्ति, भाई-बहन, स्वास्थ्य और निर्णायक कार्य — ऊर्जा को अनुशासित पुरुषार्थ में लगाएं।',
  },
  Mercury: {
    en: 'Learning, speech, commerce, writing and adaptability — a period for skills, networking and clear communication.',
    hi: 'शिक्षा, वाणी, व्यापार, लेखन और अनुकूलन — कौशल, संपर्क व स्पष्ट संवाद का काल।',
  },
  Jupiter: {
    en: 'Wisdom, teachers, children, dharma and steady growth — a period to learn, guide and build lasting trust.',
    hi: 'ज्ञान, गुरुजन, संतान, धर्म और स्थिर वृद्धि — सीखने, मार्गदर्शन करने व विश्वास बनाने का काल।',
  },
  Venus: {
    en: 'Relationships, comfort, creativity, beauty and agreements — a period to nurture love, art and thoughtful finances.',
    hi: 'रिश्ते, सुख-सुविधा, रचनात्मकता, सौंदर्य और समझौते — प्रेम, कला व सोच-समझकर धन प्रबंधन का काल।',
  },
  Saturn: {
    en: 'Discipline, service, patience and long-term maturity — rewards come through consistency, not shortcuts.',
    hi: 'अनुशासन, सेवा, धैर्य और दीर्घकालिक परिपक्वता — फल निरंतरता से मिलते हैं, शॉर्टकट से नहीं।',
  },
  Rahu: {
    en: 'Ambition, innovation, foreign links and unconventional change — stay ethical and avoid haste or obsession.',
    hi: 'महत्वाकांक्षा, नवाचार, विदेशी संपर्क और असामान्य बदलाव — नैतिक रहें, जल्दबाजी व अति-आसक्ति से बचें।',
  },
  Ketu: {
    en: 'Detachment, research, inner search and spiritual clarity — simplify, let go of excess and trust quiet practice.',
    hi: 'वैराग्य, शोध, आंतरिक खोज और आध्यात्मिक स्पष्टता — सरलता अपनाएं, अतिरेक छोड़ें और मौन साधना पर भरोसा रखें।',
  },
};

interface KundaliViewProps {
  profile: BirthProfile;
  kundali: KundaliData;
  allProfiles: BirthProfile[];
  lang: Lang;
  onShareWhatsApp: (text: string) => void;
}

export function KundaliView({ profile, kundali, allProfiles, lang, onShareWhatsApp }: KundaliViewProps) {
  const [chartStyle, setChartStyle] = useState<'north' | 'south'>('north');
  const [subTab, setSubTab] = useState<'charts' | 'dasha' | 'yogas' | 'match'>('charts');
  const [partnerDate, setPartnerDate] = useState('1998-04-22');
  const [partnerTime, setPartnerTime] = useState('11:15');
  const [partnerProfileId, setPartnerProfileId] = useState<string>('custom');
  const [partnerCity, setPartnerCity] = useState<string>(profile.cityName);
  const [selectedMd, setSelectedMd] = useState<number | null>(null);

  const moonPl = kundali.planets.find((p) => p.planet === 'Moon')!;
  const partnerCityKnown = CITIES.some((c) => c.name === partnerCity);
  const partnerCityInfo = CITIES.find((c) => c.name === partnerCity);

  const dashaTree = useMemo(
    () => buildVimshottariTree(moonPl.siderealLon, kundali.utcDate),
    [moonPl.siderealLon, kundali.utcDate]
  );
  const navamsa = useMemo(() => analyzeNavamsa(kundali), [kundali]);
  const nowMs = Date.now();
  const runningMdIdx = dashaTree.findIndex((m) => nowMs >= m.start.getTime() && nowMs < m.end.getTime());
  const upcomingMdIdx = dashaTree.findIndex((m) => nowMs < m.end.getTime());
  const activeMdIdx = selectedMd ?? (runningMdIdx >= 0 ? runningMdIdx : upcomingMdIdx >= 0 ? upcomingMdIdx : 0);
  const selectedMahadasha = dashaTree[activeMdIdx];

  const partnerKundali = (() => {
    const saved = allProfiles.find((p) => p.id === partnerProfileId);
    if (saved) return calculateKundali(saved);
    return calculateKundali({
      ...profile,
      id: 'partner-tmp',
      name: 'Partner',
      date: partnerDate || '1998-04-22',
      time: partnerTime || '12:00',
      cityName: partnerCityInfo?.name || partnerCity,
      lat: partnerCityInfo?.lat ?? profile.lat,
      lon: partnerCityInfo?.lon ?? profile.lon,
      tzOffsetMin: partnerCityInfo?.tzOffsetMin ?? profile.tzOffsetMin,
    });
  })();

  const partnerMoon = partnerKundali.planets.find((p) => p.planet === 'Moon')!;
  const gunMilan = calculateGunMilan({ moonLon: moonPl.siderealLon }, { moonLon: partnerMoon.siderealLon });

  const formatDate = (d: Date) => formatDateObjDDMMYY(d, profile.tzOffsetMin);
  const spanLabel = (start: Date, end: Date) => {
    const days = Math.max(1, Math.round((end.getTime() - start.getTime()) / 86400000));
    if (days >= 365) {
      const yrs = days / 365.2425;
      return lang === 'hi' ? `${yrs.toFixed(1)} वर्ष` : `${yrs.toFixed(1)} yrs`;
    }
    if (days >= 30) {
      const months = Math.max(1, Math.round(days / 30.44));
      return lang === 'hi' ? `${months} माह` : `${months} mo`;
    }
    return lang === 'hi' ? `${days} दिन` : `${days} d`;
  };
  const dignityLabel = (d: 'Exalted' | 'Own' | 'Debilitated' | 'Neutral') =>
    lang === 'hi'
      ? ({ Exalted: 'उच्च', Own: 'स्वराशि', Debilitated: 'नीच', Neutral: 'सम' } as const)[d]
      : d;

  const shareText =
    lang === 'hi'
      ? `🪐 ${profile.name} की कुंडली (DailyBodh Astro)\nलग्न: ${RASHIS[kundali.lagnaRashi].hi} (${formatDeg(kundali.lagnaDegInSign)})\nचंद्र राशि: ${RASHIS[kundali.moonRashi].hi}\nनक्षत्र: ${NAKSHATRAS[moonPl.nakshatraIndex].hi} (पद ${moonPl.pada})\nअयनांश: ${kundali.ayanamsaType.toUpperCase()} (${kundali.ayanamsaDeg.toFixed(2)}°)`
      : `🪐 ${profile.name}'s Kundali (DailyBodh Astro)\nLagna: ${RASHIS[kundali.lagnaRashi].en} (${formatDeg(kundali.lagnaDegInSign)})\nMoon Sign: ${RASHIS[kundali.moonRashi].en}\nNakshatra: ${NAKSHATRAS[moonPl.nakshatraIndex].en} (Pada ${moonPl.pada})\nAyanamsa: ${kundali.ayanamsaType.toUpperCase()} (${kundali.ayanamsaDeg.toFixed(2)}°)`;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold">
            {lang === 'hi' ? 'वैदिक जन्म कुंडली (D1 & D9)' : 'Vedic Kundali (D1 & D9)'}
          </h1>
          <p className="text-sm text-[var(--text-muted)] mt-1">
            {profile.name} • {profile.date} {profile.time} • {profile.cityName} •{' '}
            {kundali.ayanamsaType.toUpperCase()} ({kundali.ayanamsaDeg.toFixed(2)}°)
          </p>
        </div>
        <div className="flex flex-wrap gap-2 no-print">
          <button
            onClick={() => setChartStyle((s) => (s === 'north' ? 'south' : 'north'))}
            className="btn-secondary"
          >
            {chartStyle === 'north'
              ? lang === 'hi' ? 'दक्षिण भारतीय शैली' : 'Switch to South Chart'
              : lang === 'hi' ? 'उत्तर भारतीय शैली' : 'Switch to North Chart'}
          </button>
          <button onClick={() => onShareWhatsApp(shareText)} className="btn-secondary">
            <Share2 className="w-4 h-4" />
            {lang === 'hi' ? 'शेयर' : 'Share'}
          </button>
          <button onClick={() => window.print()} className="btn-primary">
            <Printer className="w-4 h-4" />
            PDF
          </button>
        </div>
      </div>

      {/* Sub-navigation */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1 no-print">
        {[
          { id: 'charts', label: lang === 'hi' ? 'लग्न व नवमांश' : 'Charts & Planets' },
          { id: 'dasha', label: lang === 'hi' ? 'विंशोत्तरी दशा' : 'Vimshottari Dasha' },
          { id: 'yogas', label: lang === 'hi' ? 'योग व दोष' : 'Yogas & Doshas' },
          { id: 'match', label: lang === 'hi' ? '36 गुण मिलान' : 'Gun Milan (36 pts)' },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setSubTab(t.id as typeof subTab)}
            className={`px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap border cursor-pointer transition ${
              subTab === t.id
                ? 'bg-[var(--accent)] text-white border-[var(--accent)]'
                : 'bg-[var(--bg-elevated)] border-[var(--border)] hover:border-[var(--accent)]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {subTab === 'charts' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="surface-card p-5">
              <VedicChartSvg
                style={chartStyle}
                lang={lang}
                title={lang === 'hi' ? 'लग्न कुंडली (D1)' : 'Lagna Chart (D1 Rashi)'}
                lagnaRashi={kundali.lagnaRashi}
                placements={kundali.planets}
              />
            </div>
            <div className="surface-card p-5">
              <VedicChartSvg
                style={chartStyle}
                lang={lang}
                title={lang === 'hi' ? 'नवमांश कुंडली (D9)' : 'Navamsha Chart (D9)'}
                lagnaRashi={kundali.d9LagnaRashi}
                placements={kundali.planets.map((p) => ({
                  planet: p.planet,
                  rashi: p.d9Rashi,
                  house: p.d9House,
                  retrograde: p.retrograde,
                  combust: p.combust,
                }))}
              />
            </div>
          </div>

          {/* Planetary Positions Table */}
          <div className="surface-card overflow-hidden">
            <div className="px-5 py-4 border-b border-[var(--border)]">
              <h2 className="font-bold text-base">
                {lang === 'hi' ? 'ग्रह स्थिति तालिका (निरयण)' : 'Planetary Positions (Sidereal)'}
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-[var(--bg-muted)] text-[var(--text-muted)] text-xs uppercase">
                  <tr>
                    <th className="px-4 py-3">{lang === 'hi' ? 'ग्रह' : 'Planet'}</th>
                    <th className="px-4 py-3">{lang === 'hi' ? 'राशि' : 'Sign (Rashi)'}</th>
                    <th className="px-4 py-3">{lang === 'hi' ? 'अंश' : 'Degree'}</th>
                    <th className="px-4 py-3">{lang === 'hi' ? 'भाव' : 'House'}</th>
                    <th className="px-4 py-3">{lang === 'hi' ? 'नक्षत्र (पद)' : 'Nakshatra (Pada)'}</th>
                    <th className="px-4 py-3">{lang === 'hi' ? 'नवमांश' : 'D9'}</th>
                    <th className="px-4 py-3">{lang === 'hi' ? 'अवस्था' : 'Status'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border)]">
                  <tr className="bg-[var(--accent-soft)]/35 font-medium">
                    <td className="px-4 py-2.5 font-bold text-[var(--accent)]">{lang === 'hi' ? 'लग्न' : 'Ascendant'}</td>
                    <td className="px-4 py-2.5">{RASHIS[kundali.lagnaRashi].symbol} {lang === 'hi' ? RASHIS[kundali.lagnaRashi].hi : RASHIS[kundali.lagnaRashi].en}</td>
                    <td className="px-4 py-2.5 font-mono text-xs">{formatDeg(kundali.lagnaDegInSign)}</td>
                    <td className="px-4 py-2.5">1</td>
                    <td className="px-4 py-2.5">{lang === 'hi' ? NAKSHATRAS[kundali.lagnaNakshatra].hi : NAKSHATRAS[kundali.lagnaNakshatra].en} ({kundali.lagnaPada})</td>
                    <td className="px-4 py-2.5">{lang === 'hi' ? RASHIS[kundali.d9LagnaRashi].hi : RASHIS[kundali.d9LagnaRashi].en}</td>
                    <td className="px-4 py-2.5">—</td>
                  </tr>
                  {kundali.planets.map((p) => {
                    const pInfo = PLANET_INFO[p.planet];
                    return (
                      <tr key={p.planet} className="hover:bg-[var(--bg-muted)]/50">
                        <td className="px-4 py-2.5 font-bold" style={{ color: pInfo.color }}>
                          {lang === 'hi' ? pInfo.hi : pInfo.en}
                          {p.retrograde && p.planet !== 'Rahu' && p.planet !== 'Ketu' && (
                            <span className="ml-1 text-[10px] px-1.5 py-0.5 rounded bg-[var(--warn-soft)] text-[var(--warn)]">R</span>
                          )}
                          {p.combust && (
                            <span className="ml-1 text-[10px] px-1.5 py-0.5 rounded bg-[var(--bad-soft)] text-[var(--bad)]">C</span>
                          )}
                        </td>
                        <td className="px-4 py-2.5">
                          {RASHIS[p.rashi].symbol} {lang === 'hi' ? RASHIS[p.rashi].hi : RASHIS[p.rashi].en}
                        </td>
                        <td className="px-4 py-2.5 font-mono text-xs">{formatDeg(p.degInSign)}</td>
                        <td className="px-4 py-2.5 font-semibold">{p.house}</td>
                        <td className="px-4 py-2.5">
                          {lang === 'hi' ? NAKSHATRAS[p.nakshatraIndex].hi : NAKSHATRAS[p.nakshatraIndex].en} ({p.pada})
                        </td>
                        <td className="px-4 py-2.5">
                          <span>{lang === 'hi' ? RASHIS[p.d9Rashi].hi : RASHIS[p.d9Rashi].en}</span>
                          {p.rashi === p.d9Rashi && (
                            <span className="ml-1.5 text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-[var(--accent-soft)] text-[var(--accent)]">
                              {lang === 'hi' ? 'वर्गोत्तम' : 'Vargottama'}
                            </span>
                          )}
                          <span className="block text-[10px] text-[var(--text-muted)] mt-0.5">
                            {dignityLabel(navamsa.d9Dignity[p.planet])}
                          </span>
                        </td>
                        <td className="px-4 py-2.5">
                          <span
                            className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                              p.dignity === 'Exalted' || p.dignity === 'Own'
                                ? 'bg-[var(--good-soft)] text-[var(--good)]'
                                : p.dignity === 'Debilitated'
                                ? 'bg-[var(--bad-soft)] text-[var(--bad)]'
                                : 'text-[var(--text-muted)]'
                            }`}
                          >
                            {dignityLabel(p.dignity)}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Navamsa (D9) notes — Vargottama and D9 dignity */}
          <div className="surface-card p-5 space-y-3">
            <h2 className="font-bold text-base flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[var(--accent)]" />
              {lang === 'hi' ? 'नवमांश (D9) संकेत — वर्गोत्तम व आंतरिक बल' : 'Navamsa (D9) Notes — Vargottama & Inner Strength'}
            </h2>
            <p className="text-xs text-[var(--text-muted)] leading-relaxed">
              {lang === 'hi'
                ? `D9 लग्न: ${RASHIS[navamsa.d9LagnaRashi].hi}${navamsa.vargottamaLagna ? ' (वर्गोत्तम लग्न)' : ''} • वर्गोत्तम ग्रह: ${
                    navamsa.vargottamaPlanets.length
                      ? navamsa.vargottamaPlanets.map((p) => PLANET_INFO[p].hi).join(', ')
                      : 'कोई नहीं'
                  }`
                : `D9 Lagna: ${RASHIS[navamsa.d9LagnaRashi].en}${navamsa.vargottamaLagna ? ' (Vargottama Lagna)' : ''} • Vargottama planets: ${
                    navamsa.vargottamaPlanets.length ? navamsa.vargottamaPlanets.join(', ') : 'none'
                  }`}
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {navamsa.notes.map((note, i) => (
                <div key={i} className="surface-muted p-3.5 text-xs leading-relaxed">
                  {lang === 'hi' ? note.hi : note.en}
                </div>
              ))}
            </div>
            <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
              {lang === 'hi'
                ? 'नवमांश (D9) को D1 के साथ पढ़ा जाता है — यह परिपक्वता, धर्म और आंतरिक बल दिखाता है, अकेले निर्णय का आधार नहीं।'
                : 'Navamsa (D9) is read together with D1 — it points to maturity, dharma and inner reserves, never a standalone verdict.'}
            </p>
          </div>
        </div>
      )}

      {subTab === 'dasha' && selectedMahadasha && (
        <div className="space-y-4">
          <div className="surface-card p-5">
            <h2 className="font-bold text-lg">
              {lang === 'hi' ? 'विंशोत्तरी महादशा चक्र (120 वर्ष)' : 'Vimshottari Mahadasha Timeline (120 Years)'}
            </h2>
            <p className="text-xs text-[var(--text-muted)] mt-1 mb-3 leading-relaxed">
              {lang === 'hi'
                ? 'जन्म के समय चंद्र के नक्षत्र से गणना; किसी भी महादशा पर क्लिक करके उसकी सभी 9 अंतर्दशाएँ देखें। तिथियाँ DD/MM/YY में।'
                : 'Computed from the Moon’s birth nakshatra; tap any Mahadasha to open all nine of its Antardashas. Dates are shown as DD/MM/YY.'}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {dashaTree.map((d, idx) => {
                const running = nowMs >= d.start.getTime() && nowMs < d.end.getTime();
                const selected = idx === activeMdIdx;
                return (
                  <button
                    key={`${d.lord}-${d.start.toISOString()}`}
                    type="button"
                    onClick={() => setSelectedMd(idx)}
                    aria-pressed={selected}
                    className={`text-left p-4 rounded-xl border transition cursor-pointer ${
                      selected
                        ? 'bg-[var(--accent-soft)] border-[var(--accent)] ring-2 ring-[var(--accent)]/25'
                        : 'bg-[var(--bg-muted)] border-[var(--border)] hover:border-[var(--accent)]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold" style={{ color: PLANET_INFO[d.lord].color }}>
                        {lang === 'hi' ? PLANET_INFO[d.lord].hi : d.lord}
                      </span>
                      <span className="flex items-center gap-1">
                        {running && (
                          <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-[var(--accent)] text-white">
                            {lang === 'hi' ? 'चालू' : 'Now'}
                          </span>
                        )}
                        {selected && !running && (
                          <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-[var(--indigo-soft)] text-[var(--indigo)]">
                            {lang === 'hi' ? 'चयनित' : 'Open'}
                          </span>
                        )}
                      </span>
                    </div>
                    <div className="text-xs text-[var(--text-muted)] mt-1">
                      {formatDate(d.start)} — {formatDate(d.end)}
                    </div>
                    <div className="text-[11px] font-semibold mt-1 text-[var(--text-muted)]">
                      {spanLabel(d.start, d.end)}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="surface-card p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wide text-[var(--accent)]">
                  {lang === 'hi' ? 'चयनित महादशा' : 'Selected Mahadasha'}
                </div>
                <h3 className="font-bold text-lg" style={{ color: PLANET_INFO[selectedMahadasha.lord].color }}>
                  {lang === 'hi'
                    ? `${PLANET_INFO[selectedMahadasha.lord].hi} महादशा`
                    : `${selectedMahadasha.lord} Mahadasha`}
                </h3>
                <div className="text-xs text-[var(--text-muted)] mt-1">
                  {formatDate(selectedMahadasha.start)} — {formatDate(selectedMahadasha.end)} • {spanLabel(selectedMahadasha.start, selectedMahadasha.end)}
                </div>
              </div>
              {nowMs >= selectedMahadasha.start.getTime() && nowMs < selectedMahadasha.end.getTime() && (
                <span className="text-[11px] font-bold uppercase px-2.5 py-1 rounded-full bg-[var(--accent)] text-white">
                  {lang === 'hi' ? 'अभी चल रही है' : 'Running now'}
                </span>
              )}
            </div>
            <p className="text-sm leading-relaxed mt-3 surface-muted p-3.5">
              {lang === 'hi' ? DASHA_THEME[selectedMahadasha.lord].hi : DASHA_THEME[selectedMahadasha.lord].en}
            </p>

            <h4 className="font-bold text-base mt-5 mb-1">
              {lang === 'hi'
                ? `अंतर्दशाएँ (${PLANET_INFO[selectedMahadasha.lord].hi} महादशा में)`
                : `Antardashas inside ${selectedMahadasha.lord} Mahadasha`}
            </h4>
            <p className="text-xs text-[var(--text-muted)] mb-3 leading-relaxed">
              {lang === 'hi'
                ? 'प्रत्येक महादशा नौ अंतर्दशाओं में बँटी है; जो अवधि आज चल रही है वह चिह्नित है। जन्म से पहले की अवधि नहीं दिखाई जाती।'
                : 'Each Mahadasha divides into nine Antardashas; the one running today is marked. Portions before birth are clipped and not shown.'}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {selectedMahadasha.antardashas.map((ad) => {
                const active = nowMs >= ad.start.getTime() && nowMs < ad.end.getTime();
                const pct = active
                  ? Math.min(100, Math.max(0, ((nowMs - ad.start.getTime()) / (ad.end.getTime() - ad.start.getTime())) * 100))
                  : 0;
                return (
                  <div
                    key={`${ad.lord}-${ad.start.toISOString()}`}
                    className={`p-3 rounded-lg border text-sm ${
                      active ? 'bg-[var(--indigo-soft)] border-[var(--indigo)]' : 'border-[var(--border)]'
                    }`}
                  >
                    <div className="font-bold flex items-center justify-between gap-2">
                      <span style={{ color: PLANET_INFO[ad.lord].color }}>
                        {lang === 'hi' ? PLANET_INFO[ad.lord].hi : ad.lord}
                        <span className="text-[var(--text-muted)] font-normal"> / {lang === 'hi' ? PLANET_INFO[selectedMahadasha.lord].hi : selectedMahadasha.lord}</span>
                      </span>
                      {active && <span className="text-[10px] text-[var(--accent)] font-bold">● {lang === 'hi' ? 'अभी' : 'NOW'}</span>}
                    </div>
                    <div className="text-xs text-[var(--text-muted)] mt-0.5">
                      {formatDate(ad.start)} – {formatDate(ad.end)}
                    </div>
                    <div className="text-[11px] text-[var(--text-muted)] mt-0.5">{spanLabel(ad.start, ad.end)}</div>
                    {active && (
                      <div className="mt-2">
                        <div className="h-1.5 rounded-full bg-[var(--bg-elevated)] overflow-hidden">
                          <div className="h-full bg-[var(--accent)]" style={{ width: `${pct.toFixed(0)}%` }} />
                        </div>
                        <div className="text-[10px] text-[var(--text-muted)] mt-1">
                          {lang === 'hi' ? `${pct.toFixed(0)}% पूर्ण` : `${pct.toFixed(0)}% elapsed`}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {subTab === 'yogas' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="surface-card p-4">
              <div className="text-xs font-semibold uppercase text-[var(--text-muted)]">
                {lang === 'hi' ? 'मांगलिक स्थिति' : 'Manglik Check'}
              </div>
              <div className={`text-lg font-bold mt-1 ${kundali.manglik.isManglik ? 'text-[var(--warn)]' : 'text-[var(--good)]'}`}>
                {kundali.manglik.isManglik
                  ? lang === 'hi' ? `हाँ (भाव ${kundali.manglik.marsHouse})` : `Indicator (House ${kundali.manglik.marsHouse})`
                  : lang === 'hi' ? 'नहीं' : 'Not Manglik'}
              </div>
              <p className="text-xs text-[var(--text-muted)] mt-1">
                {lang === 'hi'
                  ? `लग्न से: ${kundali.manglik.fromLagna ? 'हाँ' : 'नहीं'} • चंद्र से: ${kundali.manglik.fromMoon ? 'हाँ' : 'नहीं'}`
                  : `From Lagna: ${kundali.manglik.fromLagna ? 'Yes' : 'No'} • From Moon: ${kundali.manglik.fromMoon ? 'Yes' : 'No'}`}
              </p>
            </div>
            <div className="surface-card p-4">
              <div className="text-xs font-semibold uppercase text-[var(--text-muted)]">
                {lang === 'hi' ? 'कालसर्प योग' : 'Kaal Sarp Alignment'}
              </div>
              <div className={`text-lg font-bold mt-1 ${kundali.kaalSarp.present ? 'text-[var(--warn)]' : 'text-[var(--good)]'}`}>
                {kundali.kaalSarp.present
                  ? lang === 'hi' ? 'सक्रिय' : 'Present'
                  : lang === 'hi' ? 'नहीं है' : 'Absent'}
              </div>
              <p className="text-xs text-[var(--text-muted)] mt-1">
                {lang === 'hi' ? kundali.kaalSarp.note.hi : kundali.kaalSarp.note.en}
              </p>
            </div>
            <div className="surface-card p-4">
              <div className="text-xs font-semibold uppercase text-[var(--text-muted)]">
                {lang === 'hi' ? 'शनि साढ़े साती' : 'Live Sade Sati'}
              </div>
              <div className={`text-lg font-bold mt-1 ${kundali.sadeSati.active ? 'text-[var(--warn)]' : 'text-[var(--good)]'}`}>
                {lang === 'hi' ? kundali.sadeSati.phase.hi : kundali.sadeSati.phase.en}
              </div>
              <p className="text-xs text-[var(--text-muted)] mt-1">
                {lang === 'hi'
                  ? `वर्तमान शनि गोचर: ${RASHIS[kundali.sadeSati.transitSaturnRashi].hi}`
                  : `Transit Saturn in ${RASHIS[kundali.sadeSati.transitSaturnRashi].en}`}
              </p>
            </div>
          </div>

          <div className="surface-card p-5 space-y-3">
            <h3 className="font-bold text-base flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[var(--accent)]" />
              {lang === 'hi' ? 'प्रमुख योग व व्याख्या' : 'Detected Yogas & Indicators'}
            </h3>
            {kundali.yogas.length === 0 ? (
              <p className="text-sm text-[var(--text-muted)]">
                {lang === 'hi'
                  ? 'प्रमुख सूचीबद्ध योग अभी सक्रिय नहीं हैं — ग्रह स्थिति तालिका और दशा देखें।'
                  : 'No headline template yogas triggered — review planetary dignities and active Dasha.'}
              </p>
            ) : (
              kundali.yogas.map((y, idx) => (
                <div key={idx} className="surface-muted p-4 flex items-start gap-3">
                  {y.status === 'positive' ? (
                    <CheckCircle2 className="w-5 h-5 text-[var(--good)] shrink-0 mt-0.5" />
                  ) : (
                    <AlertTriangle className="w-5 h-5 text-[var(--warn)] shrink-0 mt-0.5" />
                  )}
                  <div>
                    <div className="font-bold text-sm">{lang === 'hi' ? y.name.hi : y.name.en}</div>
                    <p className="text-xs text-[var(--text-muted)] mt-0.5 leading-relaxed">
                      {lang === 'hi' ? y.description.hi : y.description.en}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {subTab === 'match' && (
        <div className="space-y-4">
          <div className="surface-card p-5 space-y-4">
            <div className="flex items-center gap-2">
              <Heart className="w-5 h-5 text-[#DC2626]" />
              <h2 className="font-bold text-lg">
                {lang === 'hi' ? 'अष्टकूट गुण मिलान (36 अंक)' : 'Ashtakoot Gun Milan (36 Points)'}
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[var(--text-muted)] mb-1">
                  {lang === 'hi' ? 'सहेजी गई प्रोफ़ाइल चुनें' : 'Saved Profile'}
                </label>
                <select className="input-field" value={partnerProfileId} onChange={(e) => setPartnerProfileId(e.target.value)}>
                  <option value="custom">{lang === 'hi' ? 'कस्टम जन्म विवरण लिखें' : 'Enter Custom Partner Details'}</option>
                  {allProfiles.map((p) => (
                    <option key={p.id} value={p.id}>{p.name} ({p.date})</option>
                  ))}
                </select>
              </div>
              {partnerProfileId === 'custom' && (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-[var(--text-muted)] mb-1">
                      {lang === 'hi' ? 'साथी की जन्म तिथि' : 'Partner Birth Date'}
                    </label>
                    <input type="date" className="input-field" value={partnerDate} onChange={(e) => setPartnerDate(e.target.value)} />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[var(--text-muted)] mb-1">
                      {lang === 'hi' ? 'साथी का जन्म समय' : 'Partner Birth Time'}
                    </label>
                    <input type="time" className="input-field" value={partnerTime} onChange={(e) => setPartnerTime(e.target.value)} />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[var(--text-muted)] mb-1">
                      {lang === 'hi' ? 'साथी का जन्म शहर' : 'Partner Birth City'}
                    </label>
                    <select className="input-field" value={partnerCity} onChange={(e) => setPartnerCity(e.target.value)}>
                      {!partnerCityKnown && <option value={partnerCity}>{partnerCity}</option>}
                      {CITIES.map((c) => (
                        <option key={c.name} value={c.name}>
                          {lang === 'hi' ? `${c.hi} (${c.name})` : c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </>
              )}
            </div>
            {partnerProfileId !== 'custom' && (() => {
              const saved = allProfiles.find((p) => p.id === partnerProfileId);
              if (!saved) return null;
              return (
                <p className="text-[11px] text-[var(--text-muted)]">
                  {lang === 'hi'
                    ? `साथी: ${saved.date} ${saved.time} • ${saved.cityName}`
                    : `Partner: ${saved.date} ${saved.time} • ${saved.cityName}`}
                </p>
              );
            })()}
            {partnerProfileId === 'custom' && (
              <p className="text-[11px] text-[var(--text-muted)]">
                {lang === 'hi'
                  ? 'चंद्र राशि व नक्षत्र केवल जन्म तिथि, समय और स्थान पर निर्भर करते हैं — इसलिए साथी का सही शहर चुनें।'
                  : 'Moon sign and nakshatra depend on the exact date, time and place — pick the partner’s real birth city for an accurate match.'}
              </p>
            )}

            <div className="surface-muted p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="text-xs font-semibold uppercase text-[var(--text-muted)]">
                  {lang === 'hi' ? 'कुल मिलान स्कोर' : 'Total Compatibility Score'}
                </div>
                <div className="text-3xl font-extrabold text-[var(--accent)] mt-0.5">
                  {gunMilan.total} / {gunMilan.maxTotal}
                </div>
                <div className="text-xs text-[var(--text-muted)] mt-1">
                  {lang === 'hi'
                    ? `${RASHIS[moonPl.rashi].hi} (${NAKSHATRAS[moonPl.nakshatraIndex].hi}) × ${RASHIS[partnerMoon.rashi].hi} (${NAKSHATRAS[partnerMoon.nakshatraIndex].hi})`
                    : `${RASHIS[moonPl.rashi].en} (${NAKSHATRAS[moonPl.nakshatraIndex].en}) × ${RASHIS[partnerMoon.rashi].en} (${NAKSHATRAS[partnerMoon.nakshatraIndex].en})`}
                </div>
              </div>
              <div className="text-left sm:text-right">
                <span
                  className={`inline-block px-3 py-1 rounded-full text-sm font-bold ${
                    gunMilan.tone === 'good'
                      ? 'bg-[var(--good-soft)] text-[var(--good)]'
                      : gunMilan.tone === 'warn'
                      ? 'bg-[var(--warn-soft)] text-[var(--warn)]'
                      : 'bg-[var(--bad-soft)] text-[var(--bad)]'
                  }`}
                >
                  {lang === 'hi' ? gunMilan.verdict.hi : gunMilan.verdict.en}
                </span>
                {(gunMilan.nadiDosha || gunMilan.bhakootDosha) && (
                  <p className="text-xs text-[var(--warn)] mt-1 font-medium">
                    {[
                      gunMilan.nadiDosha ? (lang === 'hi' ? 'नाड़ी दोष विचार' : 'Nadi Dosha check') : null,
                      gunMilan.bhakootDosha ? (lang === 'hi' ? 'भकूट विचार' : 'Bhakoot check') : null,
                    ]
                      .filter(Boolean)
                      .join(' • ')}
                  </p>
                )}
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-[var(--bg-muted)] text-xs uppercase text-[var(--text-muted)]">
                  <tr>
                    <th className="px-4 py-2.5">{lang === 'hi' ? 'कूट' : 'Koot'}</th>
                    <th className="px-4 py-2.5">{lang === 'hi' ? 'अंक' : 'Score'}</th>
                    <th className="px-4 py-2.5">{lang === 'hi' ? 'विवरण' : 'Details'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border)]">
                  {gunMilan.rows.map((r) => (
                    <tr key={r.koot.en}>
                      <td className="px-4 py-2 font-semibold">{lang === 'hi' ? r.koot.hi : r.koot.en}</td>
                      <td className="px-4 py-2 font-bold">
                        {r.score} / {r.max}
                      </td>
                      <td className="px-4 py-2 text-xs text-[var(--text-muted)]">{lang === 'hi' ? r.note.hi : r.note.en}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
