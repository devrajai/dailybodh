import { ArrowRight, Calendar, Compass, Hand, Hash, BookOpen, Share2, ShieldCheck, Sparkles, Star, Sun, Printer, HeartHandshake } from 'lucide-react';
import type { ActiveTab, BirthProfile, Lang } from '../engines/types';
import { NAKSHATRAS, PLANET_INFO, RASHIS, formatTimeInTz, type KundaliData, type PanchangData } from '../engines/vedic';
import type { NumerologyResult } from '../engines/numerology';
import type { LalKitabAnalysis } from '../engines/lalkitab';
import { formatDateDDMMYY } from '../engines/date';
import { festivalsOn, upcomingFestivals, festivalKindLabel } from '../engines/almanac';
import { DailyRashifalCard } from '../components/DailyRashifalCard';

interface DashboardViewProps {
  profile: BirthProfile;
  kundali: KundaliData;
  numerology: NumerologyResult;
  panchang: PanchangData;
  lalKitab: LalKitabAnalysis;
  lang: Lang;
  onNavigate: (tab: ActiveTab) => void;
  onShareWhatsApp: (text: string) => void;
}

export function DashboardView({
  profile,
  kundali,
  numerology,
  panchang,
  lalKitab,
  lang,
  onNavigate,
  onShareWhatsApp,
}: DashboardViewProps) {
  const moonPl = kundali.planets.find((p) => p.planet === 'Moon')!;
  const todayStr = panchang.dateStr;
  const todayFestivals = festivalsOn(todayStr);
  const upcoming = upcomingFestivals(todayStr, 30, 6);
  const shareSummary =
    lang === 'hi'
      ? `✨ DailyBodh Astro — ${profile.name} का सार\nलग्न: ${RASHIS[kundali.lagnaRashi].hi}\nचंद्र राशि: ${RASHIS[kundali.moonRashi].hi} (${NAKSHATRAS[moonPl.nakshatraIndex].hi})\nमूलांक: ${numerology.mulank} | भाग्यांक: ${numerology.bhagyank}\nदशा: ${kundali.currentMahadasha ? PLANET_INFO[kundali.currentMahadasha.lord].hi : '-'}\nआज की तिथि: ${panchang.paksha.hi} ${panchang.tithiName.hi}`
      : `✨ DailyBodh Astro — ${profile.name}'s Life Snapshot\nLagna: ${RASHIS[kundali.lagnaRashi].en}\nMoon Sign: ${RASHIS[kundali.moonRashi].en} (${NAKSHATRAS[moonPl.nakshatraIndex].en})\nMulank: ${numerology.mulank} | Bhagyank: ${numerology.bhagyank}\nActive Dasha: ${kundali.currentMahadasha?.lord || '-'}\nToday's Tithi: ${panchang.paksha.en} ${panchang.tithiName.en}`;

  const modules: Array<{ id: ActiveTab; icon: typeof Sun; title: string; subtitle: string; badge: string }> = [
    {
      id: 'sukhi',
      icon: HeartHandshake,
      title: lang === 'hi' ? 'सुखी AI — 5 वर्षीय जीवन, प्रेम व उपचार' : 'Sukhi AI — 5-Year Life, Love & Healing',
      subtitle: lang === 'hi' ? 'विस्तृत वर्ष-दर-वर्ष रिपोर्ट, हृदय मानचित्र, संवाद स्क्रिप्ट और सुखी साथी से बातचीत' : 'Detailed year-by-year report, Heart Map, communication scripts & a healing companion to talk to',
      badge: lang === 'hi' ? 'नया · निःशुल्क' : 'New · 100% Free',
    },
    {
      id: 'kundali',
      icon: Sun,
      title: lang === 'hi' ? 'कुंडली व गुण मिलान' : 'Kundali & Match',
      subtitle: lang === 'hi' ? 'D1 लग्न, D9 नवमांश, विंशोत्तरी दशा व 36 गुण मिलान' : 'D1, D9 Navamsha, Vimshottari Dasha & 36-point match',
      badge: lang === 'hi' ? 'सटीक गणित' : 'Live Ephemeris',
    },
    {
      id: 'panchang',
      icon: Calendar,
      title: lang === 'hi' ? 'दैनिक पंचांग' : 'Daily Panchang',
      subtitle: lang === 'hi' ? 'तिथि, नक्षत्र, राहुकाल, अभिजीत मुहूर्त व चौघड़िया' : 'Tithi, Nakshatra, Rahu Kaal, Abhijit & Choghadiya',
      badge: lang === 'hi' ? 'दैनिक मार्गदर्शन' : 'Daily Return',
    },
    {
      id: 'lalkitab',
      icon: BookOpen,
      title: lang === 'hi' ? 'लाल किताब' : 'Lal Kitab',
      subtitle: lang === 'hi' ? 'स्थिर मेष भाव, सोये ग्रह, ऋण व निःशुल्क उपाय' : 'Fixed-Aries chart, sleeping planets, Rin & zero-cost upays',
      badge: lang === 'hi' ? 'सरल उपाय' : 'Zero-Cost Upay',
    },
    {
      id: 'numerology',
      icon: Hash,
      title: lang === 'hi' ? 'अंकशास्त्र व लो शु ग्रिड' : 'Numerology & Lo Shu',
      subtitle: lang === 'hi' ? 'कैल्डियन + पाइथागोरस, राज योग व मोबाइल जाँच' : 'Chaldean + Pythagorean, Planes & Mobile/Name checker',
      badge: lang === 'hi' ? 'दोहरी पद्धति' : 'Dual System',
    },
    {
      id: 'palmistry',
      icon: Hand,
      title: lang === 'hi' ? 'हस्तरेखा (Palmistry)' : 'Guided Palmistry',
      subtitle: lang === 'hi' ? 'इंटरैक्टिव हथेली मैप + निजी फोटो गाइड ओवरले' : 'Interactive palm map + private local photo overlay',
      badge: lang === 'hi' ? '100% निजी' : 'Offline Guide',
    },
    {
      id: 'vastu',
      icon: Compass,
      title: lang === 'hi' ? 'वास्तु व कम्पास' : 'Vastu & Compass',
      subtitle: lang === 'hi' ? '9-क्षेत्र योजना, स्कोर व बिना तोड़फोड़ उपाय' : '9-zone floor planner, harmony score & live compass',
      badge: lang === 'hi' ? 'किराएदार अनुकूल' : 'No-Demolition',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <section className="surface-card mandala-bg p-5 sm:p-8 relative overflow-hidden">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-[var(--accent-soft)] text-[var(--accent)]">
              <ShieldCheck className="w-3.5 h-3.5" />
              {lang === 'hi'
                ? '100% निःशुल्क • कोई API नहीं • कोई सर्वर नहीं • पूर्ण गोपनीयता'
                : '100% Free • No API • No Server • Private On-Device Math'}
            </div>
            <h1 className="font-display text-2xl sm:text-4xl font-bold tracking-tight">
              {lang === 'hi' ? 'नमस्ते' : 'Welcome'}
            </h1>
            <p className="text-sm sm:text-base text-[var(--text-muted)] leading-relaxed">
              {lang === 'hi'
                ? 'ज्योतिष (कुंडली व पंचांग), लाल किताब, अंकशास्त्र (लो शु ग्रिड), हस्तरेखा और वास्तु शास्त्र — एक ही जन्म-प्रोफ़ाइल से जुड़े सभी 5 शास्त्र, बिना लॉगिन और बिना किसी शुल्क के।'
                : 'Vedic Astrology, Daily Panchang, Lal Kitab, Numerology (Lo Shu Grid), Guided Palmistry, and Vastu Shastra — unified from a single local profile with zero signup and zero cost.'}
            </p>
            <div className="flex flex-wrap gap-2.5 pt-1 no-print">
              <button onClick={() => onNavigate('kundali')} className="btn-primary">
                <Sparkles className="w-4 h-4" />
                {lang === 'hi' ? 'मेरी कुंडली देखें' : 'Open Full Kundali'}
              </button>
              <button onClick={() => onNavigate('sukhi')} className="btn-primary">
                <HeartHandshake className="w-4 h-4" />
                {lang === 'hi' ? 'सुखी AI — 5 वर्षीय योजना' : 'Sukhi AI — 5-Year Plan'}
              </button>
              <button onClick={() => onShareWhatsApp(shareSummary)} className="btn-secondary">
                <Share2 className="w-4 h-4" />
                {lang === 'hi' ? 'व्हाट्सऐप शेयर' : 'Share Summary'}
              </button>
              <button onClick={() => window.print()} className="btn-secondary">
                <Printer className="w-4 h-4" />
                {lang === 'hi' ? 'PDF प्रिंट करें' : 'Print / Save PDF'}
              </button>
            </div>
          </div>

          {/* Unified Quick Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-3 min-w-[260px]">
            <div className="surface-muted p-3.5">
              <div className="text-[11px] font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                {lang === 'hi' ? 'लग्न / राशि' : 'Lagna / Moon'}
              </div>
              <div className="text-base font-bold mt-1">
                {RASHIS[kundali.lagnaRashi].symbol}{' '}
                {lang === 'hi' ? RASHIS[kundali.lagnaRashi].hi : RASHIS[kundali.lagnaRashi].en}
              </div>
              <div className="text-xs text-[var(--text-muted)]">
                {lang === 'hi' ? `चंद्र: ${RASHIS[kundali.moonRashi].hi}` : `Moon: ${RASHIS[kundali.moonRashi].en}`}
              </div>
            </div>
            <div className="surface-muted p-3.5">
              <div className="text-[11px] font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                {lang === 'hi' ? 'वर्तमान दशा' : 'Active Dasha'}
              </div>
              <div className="text-base font-bold mt-1">
                {kundali.currentMahadasha
                  ? lang === 'hi'
                    ? PLANET_INFO[kundali.currentMahadasha.lord].hi
                    : kundali.currentMahadasha.lord
                  : '—'}
              </div>
              <div className="text-xs text-[var(--text-muted)]">
                {kundali.currentAntardasha
                  ? lang === 'hi'
                    ? `अंतर्दशा: ${PLANET_INFO[kundali.currentAntardasha.lord].hi}`
                    : `AD: ${kundali.currentAntardasha.lord}`
                  : ''}
              </div>
            </div>
            <div className="surface-muted p-3.5">
              <div className="text-[11px] font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                {lang === 'hi' ? 'मूलांक / भाग्यांक' : 'Driver / Destiny'}
              </div>
              <div className="text-base font-bold mt-1">
                {numerology.mulank} / {numerology.bhagyank}
              </div>
              <div className="text-xs text-[var(--text-muted)]">
                {lang === 'hi' ? `व्यक्तिगत दिन: ${numerology.personalDay}` : `Personal Day: ${numerology.personalDay}`}
              </div>
            </div>
            <div className="surface-muted p-3.5">
              <div className="text-[11px] font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                {lang === 'hi' ? 'साढ़े साती' : 'Sade Sati'}
              </div>
              <div className={`text-sm font-bold mt-1 ${kundali.sadeSati.active ? 'text-[var(--warn)]' : 'text-[var(--good)]'}`}>
                {lang === 'hi' ? kundali.sadeSati.phase.hi : kundali.sadeSati.phase.en}
              </div>
              <div className="text-xs text-[var(--text-muted)]">
                {lang === 'hi' ? `शनि गोचर: ${RASHIS[kundali.sadeSati.transitSaturnRashi].hi}` : `Saturn: ${RASHIS[kundali.sadeSati.transitSaturnRashi].en}`}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Today's Panchang Strip */}
      <section className="surface-card p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]">
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
              {lang === 'hi'
                ? `आज का पंचांग • ${formatDateDDMMYY(todayStr)} • ${panchang.cityName}`
                : `Today's Panchang • ${formatDateDDMMYY(todayStr)} • ${panchang.cityName}`}
            </div>
            <div className="text-base sm:text-lg font-bold mt-0.5">
              {lang === 'hi' ? panchang.weekday.hi : panchang.weekday.en} — {lang === 'hi' ? panchang.paksha.hi : panchang.paksha.en}{' '}
              {lang === 'hi' ? panchang.tithiName.hi : panchang.tithiName.en}
            </div>
            <div className="text-xs text-[var(--text-muted)] mt-0.5">
              {lang === 'hi'
                ? `नक्षत्र: ${NAKSHATRAS[panchang.nakshatraIndex].hi} • सूर्योदय: ${formatTimeInTz(panchang.sunrise, profile.tzOffsetMin)} • राहुकाल: ${formatTimeInTz(panchang.rahuKaal.start, profile.tzOffsetMin)} – ${formatTimeInTz(panchang.rahuKaal.end, profile.tzOffsetMin)}`
                : `Nakshatra: ${NAKSHATRAS[panchang.nakshatraIndex].en} • Sunrise: ${formatTimeInTz(panchang.sunrise, profile.tzOffsetMin)} • Rahu Kaal: ${formatTimeInTz(panchang.rahuKaal.start, profile.tzOffsetMin)} – ${formatTimeInTz(panchang.rahuKaal.end, profile.tzOffsetMin)}`}
            </div>
            {todayFestivals.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 mt-2">
                <Star className="w-3.5 h-3.5 text-[var(--accent)]" />
                {todayFestivals.map((f, i) => (
                  <span
                    key={`${f.d}-${f.n}-${i}`}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[var(--accent-soft)] text-[var(--accent)]"
                  >
                    {f.n}
                    <span className="opacity-70">• {festivalKindLabel(f.k, lang)}</span>
                  </span>
                ))}
              </div>
            )}
            {todayFestivals.length === 0 && upcoming.length > 0 && (
              <div className="text-[11px] text-[var(--text-muted)] mt-1.5">
                {lang === 'hi' ? 'आगामी पर्व: ' : 'Coming up: '}
                {upcoming.slice(0, 3).map((f, i) => (
                  <span key={`${f.d}-${f.n}-${i}`}>
                    {i > 0 ? ' · ' : ''}
                    {f.n} ({formatDateDDMMYY(f.d)})
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
        <button onClick={() => onNavigate('panchang')} className="btn-secondary shrink-0 no-print">
          {lang === 'hi' ? 'पूर्ण पंचांग' : 'Full Panchang'}
          <ArrowRight className="w-4 h-4" />
        </button>
      </section>

      {/* Daily Moon-sign Rashifal (lazy-fetched compact year file) */}
      <DailyRashifalCard dateStr={todayStr} rashiIdx={kundali.moonRashi} lang={lang} />

      {/* Module Directory */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {modules.map((m) => {
          const Icon = m.icon;
          return (
            <button
              key={m.id}
              onClick={() => onNavigate(m.id)}
              className="surface-card p-5 text-left group hover:border-[var(--accent)] transition cursor-pointer flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="p-2.5 rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]">
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[var(--indigo-soft)] text-[var(--indigo)]">
                    {m.badge}
                  </span>
                </div>
                <h2 className="text-lg font-bold group-hover:text-[var(--accent)] transition">{m.title}</h2>
                <p className="text-sm text-[var(--text-muted)] mt-1 leading-relaxed">{m.subtitle}</p>
              </div>
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)]">
                {lang === 'hi' ? 'खोलें' : 'Explore'}
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition" />
              </div>
            </button>
          );
        })}
      </section>

      {/* Cross-Discipline Synthesis */}
      <section className="surface-card p-5 sm:p-6 space-y-4">
        <h2 className="font-display text-xl font-bold">
          {lang === 'hi' ? 'संयुक्त जीवन सार (सभी शास्त्रों का समन्वय)' : 'Unified Life Snapshot (Cross-Discipline)'}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="surface-muted p-4 space-y-1.5">
            <div className="text-xs font-bold uppercase text-[var(--accent)]">
              {lang === 'hi' ? 'वैदिक ज्योतिष' : 'Vedic Chart'}
            </div>
            <p className="text-sm text-[var(--text-muted)]">
              {lang === 'hi'
                ? `${RASHIS[kundali.lagnaRashi].hi} लग्न व ${NAKSHATRAS[moonPl.nakshatraIndex].hi} नक्षत्र (पद ${moonPl.pada})। ${kundali.yogas.length} प्रमुख योग/संकेत सक्रिय हैं।`
                : `${RASHIS[kundali.lagnaRashi].en} Lagna with Moon in ${NAKSHATRAS[moonPl.nakshatraIndex].en} (Pada ${moonPl.pada}). ${kundali.yogas.length} key yogas/indicators detected.`}
            </p>
          </div>
          <div className="surface-muted p-4 space-y-1.5">
            <div className="text-xs font-bold uppercase text-[var(--accent)]">
              {lang === 'hi' ? 'लाल किताब वर्षफल' : 'Lal Kitab Year'}
            </div>
            <p className="text-sm text-[var(--text-muted)]">
              {lang === 'hi' ? lalKitab.varshphalNote.hi : lalKitab.varshphalNote.en}
            </p>
          </div>
          <div className="surface-muted p-4 space-y-1.5">
            <div className="text-xs font-bold uppercase text-[var(--accent)]">
              {lang === 'hi' ? 'लो शु ग्रिड संतुलन' : 'Lo Shu Balance'}
            </div>
            <p className="text-sm text-[var(--text-muted)]">
              {numerology.missingNumbers.length > 0
                ? lang === 'hi'
                  ? `अनुपस्थित अंक: ${numerology.missingNumbers.join(', ')}। वर्तमान वर्ष अंक: ${numerology.personalYear}।`
                  : `Missing numbers: ${numerology.missingNumbers.join(', ')}. Personal Year: ${numerology.personalYear}.`
                : lang === 'hi'
                ? 'सभी 9 अंक लो शु ग्रिड में उपस्थित हैं!'
                : 'All 9 digits are present in your Lo Shu Grid!'}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
