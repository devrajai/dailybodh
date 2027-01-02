import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
  Moon,
  Sparkles,
  Star,
  Sunrise,
  Sunset,
} from 'lucide-react';
import { CITIES } from '../engines/cities';
import type { Lang } from '../engines/types';
import {
  NAKSHATRAS,
  PANCHANG_YOGAS,
  PLANET_INFO,
  RASHIS,
  calculatePanchang,
  formatTimeInTz,
  type ChoghadiyaSlot,
} from '../engines/vedic';
import { formatDateDDMMYY, localDateStr, shiftDateStr } from '../engines/date';
import {
  FESTIVAL_RANGE,
  festivalKindLabel,
  festivalsOn,
  upcomingFestivals,
  type Festival,
} from '../engines/almanac';
import { PlaceSearch } from '../components/PlaceSearch';
import type { PlaceHit } from '../engines/places';
import {
  MUHURAT_PURPOSES,
  findMuhurats,
  windowNote,
  type MuhuratPurpose,
  type MuhuratSearchResult,
  type MuhuratTier,
} from '../engines/muhurat';

interface PanchangViewProps {
  defaultCityName: string;
  defaultLat: number;
  defaultLon: number;
  defaultTz: number;
  lang: Lang;
}

function minutesInTz(date: Date, tzOffsetMin: number): number {
  const shifted = new Date(date.getTime() + tzOffsetMin * 60000);
  return shifted.getUTCHours() * 60 + shifted.getUTCMinutes();
}

function slotQualityClass(quality: ChoghadiyaSlot['quality']): string {
  if (quality === 'best' || quality === 'good') return 'bg-[var(--good-soft)] border-[var(--good)]/30 text-[var(--good)]';
  if (quality === 'avoid') return 'bg-[var(--bad-soft)] border-[var(--bad)]/30 text-[var(--bad)]';
  return 'bg-[var(--warn-soft)] border-[var(--warn)]/30 text-[var(--warn)]';
}

export function PanchangView({ defaultCityName, defaultLat, defaultLon, defaultTz, lang }: PanchangViewProps) {
  const [dateStr, setDateStr] = useState(() => localDateStr(new Date(), defaultTz));
  const [cityName, setCityName] = useState(defaultCityName);
  const [lat, setLat] = useState(defaultLat);
  const [lon, setLon] = useState(defaultLon);
  const [tzOffsetMin, setTzOffsetMin] = useState(defaultTz);
  const [showPlaceSearch, setShowPlaceSearch] = useState(false);
  const [muhuratPurpose, setMuhuratPurpose] = useState<MuhuratPurpose>('general');
  const [muhuratDays, setMuhuratDays] = useState(21);
  const [muhuratResult, setMuhuratResult] = useState<MuhuratSearchResult | null>(null);

  const panchang = useMemo(
    () => calculatePanchang(dateStr, lat, lon, tzOffsetMin, cityName),
    [dateStr, lat, lon, tzOffsetMin, cityName]
  );

  const todayStr = localDateStr(new Date(), tzOffsetMin);
  const isToday = dateStr === todayStr;
  const cityKnown = CITIES.some((c) => c.name === cityName);

  const nowMinutes = useMemo(() => {
    const n = new Date();
    return ((n.getUTCHours() * 60 + n.getUTCMinutes() + tzOffsetMin) % 1440 + 1440) % 1440;
  }, [tzOffsetMin]);

  const activeSlot = (slot: ChoghadiyaSlot) =>
    isToday && nowMinutes >= minutesInTz(slot.start, tzOffsetMin) && nowMinutes < minutesInTz(slot.end, tzOffsetMin);

  const handleCityChange = (name: string) => {
    const found = CITIES.find((c) => c.name === name);
    if (!found) return;
    setCityName(found.name);
    setLat(found.lat);
    setLon(found.lon);
    setTzOffsetMin(found.tzOffsetMin);
  };

  const handlePlaceSelect = (place: PlaceHit) => {
    setCityName(place.name);
    setLat(place.lat);
    setLon(place.lon);
    setTzOffsetMin(place.tzOffsetMin);
    setShowPlaceSearch(false);
  };

  // Any change to the inputs makes earlier Muhurat results stale.
  useEffect(() => {
    setMuhuratResult(null);
  }, [muhuratPurpose, muhuratDays, cityName, lat, lon, tzOffsetMin]);

  const runMuhuratSearch = () => {
    setMuhuratResult(
      findMuhurats({
        purpose: muhuratPurpose,
        lat,
        lon,
        tzOffsetMin,
        cityName,
        days: muhuratDays,
        now: new Date(),
      })
    );
  };

  const selectedPurpose = MUHURAT_PURPOSES.find((p) => p.id === muhuratPurpose) || MUHURAT_PURPOSES[0];
  const tierLabel = (tier: MuhuratTier) =>
    lang === 'hi'
      ? ({ best: 'श्रेष्ठ', good: 'शुभ', consider: 'विचारणीय' } as const)[tier]
      : ({ best: 'Best', good: 'Good', consider: 'Consider' } as const)[tier];
  const tierClass = (tier: MuhuratTier) =>
    tier === 'best'
      ? 'bg-[var(--good-soft)] text-[var(--good)]'
      : tier === 'good'
      ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
      : 'bg-[var(--warn-soft)] text-[var(--warn)]';

  const viewMuhuratDay = (nextDate: string) => {
    setDateStr(nextDate);
    if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const endLabel = (end: Date) => {
    const endDay = localDateStr(end, tzOffsetMin);
    return `${formatTimeInTz(end, tzOffsetMin)}${endDay !== dateStr ? ` (+1)` : ''}`;
  };

  const todayFestivals = festivalsOn(dateStr);
  const upcoming = upcomingFestivals(dateStr, 31, 8);

  const limbs = [
    { k: lang === 'hi' ? 'वार' : 'Vara', v: lang === 'hi' ? panchang.weekday.hi : panchang.weekday.en },
    {
      k: lang === 'hi' ? 'तिथि' : 'Tithi',
      v: `${lang === 'hi' ? panchang.paksha.hi : panchang.paksha.en} • ${lang === 'hi' ? panchang.tithiName.hi : panchang.tithiName.en}`,
      end: panchang.tithiEnd,
    },
    {
      k: lang === 'hi' ? 'नक्षत्र' : 'Nakshatra',
      v: `${lang === 'hi' ? NAKSHATRAS[panchang.nakshatraIndex].hi : NAKSHATRAS[panchang.nakshatraIndex].en} (${
        lang === 'hi' ? PLANET_INFO[panchang.nakshatraLord].hi : panchang.nakshatraLord
      })`,
      end: panchang.nakshatraEnd,
    },
    {
      k: lang === 'hi' ? 'योग' : 'Yoga',
      v: `${lang === 'hi' ? PANCHANG_YOGAS[panchang.yogaIndex].hi : PANCHANG_YOGAS[panchang.yogaIndex].en}${
        panchang.yogaGood ? '' : ` ⚠`
      }`,
      end: panchang.yogaEnd,
    },
    {
      k: lang === 'hi' ? 'करण' : 'Karana',
      v: lang === 'hi' ? panchang.karana.hi : panchang.karana.en,
      end: panchang.karanaEnd,
    },
  ];

  const renderChoghadiya = (slots: ChoghadiyaSlot[]) => (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
      {slots.map((slot, i) => {
        const live = activeSlot(slot);
        return (
          <div
            key={i}
            className={`p-3.5 rounded-xl border ${slotQualityClass(slot.quality)} ${live ? 'ring-2 ring-[var(--accent)]' : ''}`}
          >
            <div className="flex items-center justify-between font-bold text-sm">
              <span>
                {lang === 'hi' ? slot.name.hi : slot.name.en}
                {live && (
                  <span className="ml-1.5 text-[10px] font-bold uppercase tracking-wide opacity-80">
                    {lang === 'hi' ? 'अभी' : 'now'}
                  </span>
                )}
              </span>
              <span className="text-[11px] opacity-80">
                {lang === 'hi' ? PLANET_INFO[slot.ruler].hi : slot.ruler}
              </span>
            </div>
            <div className="text-xs font-semibold mt-1 opacity-90">
              {formatTimeInTz(slot.start, tzOffsetMin)} – {formatTimeInTz(slot.end, tzOffsetMin)}
            </div>
          </div>
        );
      })}
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold flex items-center gap-2">
            <Calendar className="w-6 h-6 text-[var(--accent)]" />
            {lang === 'hi' ? 'दैनिक पंचांग व चौघड़िया' : 'Daily Panchang & Choghadiya'}
          </h1>
          <p className="text-sm text-[var(--text-muted)] mt-1">
            {lang === 'hi'
              ? 'आपके स्थान के अनुसार सूर्योदय, तिथि, नक्षत्र, राहुकाल, पर्व और शुभ मुहूर्त — पूर्णतः ऑफलाइन।'
              : 'Live sunrise-based Tithi, Nakshatra, Yoga, Karana, Rahu Kaal, festivals and muhurat — 100% offline.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 no-print">
          <div className="inline-flex items-center rounded-xl border border-[var(--border)] overflow-hidden bg-[var(--bg-elevated)]">
            <button
              type="button"
              onClick={() => setDateStr((d) => shiftDateStr(d, -1))}
              className="px-2.5 py-2 hover:bg-[var(--bg-muted)] cursor-pointer"
              aria-label={lang === 'hi' ? 'पिछला दिन' : 'Previous day'}
              title={lang === 'hi' ? 'पिछला दिन' : 'Previous day'}
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <input
              type="date"
              className="bg-transparent px-1.5 py-1.5 text-sm outline-none w-[136px]"
              value={dateStr}
              onChange={(e) => e.target.value && setDateStr(e.target.value)}
              aria-label={lang === 'hi' ? 'तिथि चुनें' : 'Choose date'}
            />
            <button
              type="button"
              onClick={() => setDateStr((d) => shiftDateStr(d, 1))}
              className="px-2.5 py-2 hover:bg-[var(--bg-muted)] cursor-pointer"
              aria-label={lang === 'hi' ? 'अगला दिन' : 'Next day'}
              title={lang === 'hi' ? 'अगला दिन' : 'Next day'}
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
          <button
            type="button"
            onClick={() => setDateStr(localDateStr(new Date(), tzOffsetMin))}
            disabled={isToday}
            className="btn-secondary py-2 px-3 text-xs disabled:opacity-50"
          >
            {lang === 'hi' ? 'आज' : 'Today'}
          </button>
          <select
            className="input-field w-auto"
            value={cityName}
            onChange={(e) => handleCityChange(e.target.value)}
            aria-label={lang === 'hi' ? 'शहर चुनें' : 'Choose city'}
          >
            {!cityKnown && <option value={cityName}>{cityName}</option>}
            {CITIES.map((c) => (
              <option key={c.name} value={c.name}>
                {lang === 'hi' ? `${c.hi} (${c.name})` : c.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Selected date + deep place search */}
      <div className="surface-card p-3.5 sm:p-4 space-y-3 no-print">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs sm:text-sm font-semibold flex items-center gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1.5 text-[var(--accent)]">
              <Calendar className="w-4 h-4" />
              {formatDateDDMMYY(dateStr)}
            </span>
            <span className="text-[var(--text-muted)]">
              • {lang === 'hi' ? panchang.weekday.hi : panchang.weekday.en} • {cityName}
            </span>
            {panchang.panchak && (
              <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-[var(--warn-soft)] text-[var(--warn)]">
                {lang === 'hi' ? 'पंचक' : 'Panchak'}
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={() => setShowPlaceSearch((v) => !v)}
            className="btn-secondary text-xs py-1.5 px-3"
            aria-expanded={showPlaceSearch}
          >
            <MapPin className="w-3.5 h-3.5" />
            {lang === 'hi' ? 'अपना गाँव / कस्बा खोजें' : 'Find my town / village'}
          </button>
        </div>
        {showPlaceSearch && (
          <div className="pt-1 border-t border-[var(--border)]">
            <PlaceSearch lang={lang} onSelect={handlePlaceSelect} />
          </div>
        )}
      </div>

      {/* Sun & Moon times + Signs */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="surface-card p-4">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)]">
            <Sunrise className="w-4 h-4" />
            {lang === 'hi' ? 'सूर्योदय' : 'Sunrise'}
          </div>
          <div className="text-lg sm:text-xl font-bold mt-1">{formatTimeInTz(panchang.sunrise, tzOffsetMin)}</div>
        </div>
        <div className="surface-card p-4">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--indigo)]">
            <Sunset className="w-4 h-4" />
            {lang === 'hi' ? 'सूर्यास्त' : 'Sunset'}
          </div>
          <div className="text-lg sm:text-xl font-bold mt-1">{formatTimeInTz(panchang.sunset, tzOffsetMin)}</div>
        </div>
        <div className="surface-card p-4">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text-muted)]">
            <Moon className="w-4 h-4" />
            {lang === 'hi' ? 'चंद्रोदय' : 'Moonrise'}
          </div>
          <div className="text-lg sm:text-xl font-bold mt-1">
            {panchang.moonrise ? formatTimeInTz(panchang.moonrise, tzOffsetMin) : '—'}
          </div>
        </div>
        <div className="surface-card p-4">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text-muted)]">
            <Moon className="w-4 h-4" />
            {lang === 'hi' ? 'चंद्रास्त' : 'Moonset'}
          </div>
          <div className="text-lg sm:text-xl font-bold mt-1">
            {panchang.moonset ? formatTimeInTz(panchang.moonset, tzOffsetMin) : '—'}
          </div>
        </div>
        <div className="surface-card p-4">
          <div className="text-xs font-semibold text-[var(--text-muted)]">{lang === 'hi' ? 'चंद्र राशि' : 'Moon Sign'}</div>
          <div className="text-lg font-bold mt-1">
            {RASHIS[panchang.moonRashi].symbol} {lang === 'hi' ? RASHIS[panchang.moonRashi].hi : RASHIS[panchang.moonRashi].en}
          </div>
        </div>
        <div className="surface-card p-4">
          <div className="text-xs font-semibold text-[var(--text-muted)]">{lang === 'hi' ? 'सूर्य राशि' : 'Sun Sign'}</div>
          <div className="text-lg font-bold mt-1">
            {RASHIS[panchang.sunRashi].symbol} {lang === 'hi' ? RASHIS[panchang.sunRashi].hi : RASHIS[panchang.sunRashi].en}
          </div>
        </div>
      </div>

      {/* 5 Limbs (Panch-Anga) with end times */}
      <div className="surface-card p-5">
        <div className="flex items-center justify-between gap-2 mb-3">
          <h2 className="font-bold text-base">{lang === 'hi' ? 'पंचांग के पाँच अंग व समाप्ति समय' : 'Panchang Limbs & End Times'}</h2>
          <span className="text-[11px] text-[var(--text-muted)]">
            {lang === 'hi' ? 'समय' : 'Timings'} {formatDateDDMMYY(panchang.dateStr)}
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {limbs.map((item) => (
            <div key={item.k} className="surface-muted p-3.5">
              <div className="text-[11px] font-bold uppercase tracking-wide text-[var(--accent)]">{item.k}</div>
              <div className="text-sm font-bold mt-1">{item.v}</div>
              {item.end && (
                <div className="text-xs text-[var(--text-muted)] mt-1.5">
                  {lang === 'hi' ? 'समाप्ति:' : 'Ends:'}{' '}
                  <span className="font-semibold text-[var(--text)]">{endLabel(item.end)}</span>
                </div>
              )}
            </div>
          ))}
        </div>
        <p className="text-[11px] text-[var(--text-muted)] mt-3">
          {lang === 'hi'
            ? 'तिथि, नक्षत्र, योग व करण के समाप्ति समय सूर्योदय से गणना किए गए हैं; (+1) का अर्थ अगले दिन।'
            : 'Tithi, Nakshatra, Yoga and Karana end times are measured from sunrise; “(+1)” means after midnight.'}
        </p>
      </div>

      {/* Festivals for this date + upcoming */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="surface-card p-5">
          <h2 className="font-bold text-base flex items-center gap-2">
            <Star className="w-4 h-4 text-[var(--accent)]" />
            {lang === 'hi' ? `इस दिन के पर्व व व्रत — ${formatDateDDMMYY(dateStr)}` : `Festivals & Observances — ${formatDateDDMMYY(dateStr)}`}
          </h2>
          {todayFestivals.length > 0 ? (
            <ul className="mt-3 space-y-2">
              {todayFestivals.map((f, i) => (
                <li key={`${f.d}-${f.n}-${i}`} className="flex items-start justify-between gap-3 surface-muted px-3 py-2.5">
                  <span className="text-sm font-bold">{f.n}</span>
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[var(--accent-soft)] text-[var(--accent)] shrink-0">
                    {festivalKindLabel(f.k, lang)}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-[var(--text-muted)] mt-2">
              {lang === 'hi' ? 'इस तिथि पर कोई प्रमुख पर्व या व्रत नहीं है।' : 'No major festival or observance on this date.'}
            </p>
          )}
          <p className="text-[11px] text-[var(--text-muted)] mt-3">
            {lang === 'hi'
              ? `पर्व सूची ${FESTIVAL_RANGE.from}–${FESTIVAL_RANGE.to} (${FESTIVAL_RANGE.location} पंचांग आधारित)।`
              : `Festival list covers ${FESTIVAL_RANGE.from}–${FESTIVAL_RANGE.to} (computed for ${FESTIVAL_RANGE.location}).`}
          </p>
        </div>

        <div className="surface-card p-5">
          <h2 className="font-bold text-base">
            {lang === 'hi' ? 'आगामी 30 दिन के पर्व' : 'Upcoming Festivals (next 30 days)'}
          </h2>
          {upcoming.length > 0 ? (
            <div className="flex flex-wrap gap-2 mt-3">
              {upcoming.map((f: Festival, i: number) => (
                <button
                  key={`${f.d}-${f.n}-${i}`}
                  type="button"
                  onClick={() => setDateStr(f.d)}
                  className="text-left px-3 py-2 rounded-xl surface-muted hover:border-[var(--accent)] border border-transparent transition cursor-pointer"
                  title={lang === 'hi' ? 'इस दिन का पंचांग देखें' : 'View panchang for this day'}
                >
                  <span className="block text-[11px] font-bold text-[var(--accent)]">{formatDateDDMMYY(f.d)}</span>
                  <span className="block text-xs font-semibold">{f.n}</span>
                  <span className="block text-[10px] text-[var(--text-muted)]">{festivalKindLabel(f.k, lang)}</span>
                </button>
              ))}
            </div>
          ) : (
            <p className="text-sm text-[var(--text-muted)] mt-2">
              {lang === 'hi' ? 'आगामी 30 दिनों में कोई पर्व नहीं।' : 'No listed festivals in the next 30 days.'}
            </p>
          )}
        </div>
      </div>

      {/* Muhurat vs Caution Timings */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="surface-card p-5 border-l-4 border-l-[var(--good)]">
          <h2 className="font-bold text-base flex items-center gap-2 text-[var(--good)]">
            <Sparkles className="w-4 h-4" />
            {lang === 'hi' ? 'शुभ मुहूर्त (अभिजीत)' : 'Auspicious Abhijit Muhurat'}
          </h2>
          <p className="text-2xl font-extrabold mt-2">
            {formatTimeInTz(panchang.abhijit.start, tzOffsetMin)} – {formatTimeInTz(panchang.abhijit.end, tzOffsetMin)}
          </p>
          <p className="text-xs text-[var(--text-muted)] mt-1">
            {lang === 'hi'
              ? 'नए शुभ कार्य, महत्वपूर्ण बैठक व संकल्प हेतु दोपहर का सर्वोत्तम समय।'
              : 'Traditional midday golden window for starting important tasks and meetings.'}
          </p>
        </div>

        <div className="surface-card p-5 border-l-4 border-l-[var(--bad)] space-y-2">
          <h2 className="font-bold text-base flex items-center gap-2 text-[var(--bad)]">
            <AlertTriangle className="w-4 h-4" />
            {lang === 'hi' ? 'वर्ज्य / अशुभ समय' : 'Inauspicious Windows to Avoid'}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
            <div className="surface-muted p-2.5">
              <div className="font-bold">{lang === 'hi' ? 'राहुकाल' : 'Rahu Kaal'}</div>
              <div className="text-[var(--text-muted)] mt-0.5">{formatTimeInTz(panchang.rahuKaal.start, tzOffsetMin)} – {formatTimeInTz(panchang.rahuKaal.end, tzOffsetMin)}</div>
            </div>
            <div className="surface-muted p-2.5">
              <div className="font-bold">{lang === 'hi' ? 'यमगण्ड' : 'Yamaganda'}</div>
              <div className="text-[var(--text-muted)] mt-0.5">{formatTimeInTz(panchang.yamaganda.start, tzOffsetMin)} – {formatTimeInTz(panchang.yamaganda.end, tzOffsetMin)}</div>
            </div>
            <div className="surface-muted p-2.5">
              <div className="font-bold">{lang === 'hi' ? 'गुलिक काल' : 'Gulika Kaal'}</div>
              <div className="text-[var(--text-muted)] mt-0.5">{formatTimeInTz(panchang.gulikaKaal.start, tzOffsetMin)} – {formatTimeInTz(panchang.gulikaKaal.end, tzOffsetMin)}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Offline Muhurat Finder */}
      <div id="muhurat-finder" className="surface-card p-5 space-y-4 scroll-mt-24">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-3">
          <div>
            <h2 className="font-bold text-lg flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[var(--accent)]" />
              {lang === 'hi' ? 'शुभ मुहूर्त खोजें (ऑफ़लाइन)' : 'Find a Shubh Muhurat (offline)'}
            </h2>
            <p className="text-xs text-[var(--text-muted)] mt-1 leading-relaxed max-w-2xl">
              {lang === 'hi'
                ? 'आगामी दिनों में तिथि, नक्षत्र, वार, योग, पंचक, चौघड़िया व अभिजीत के आधार पर शुभ दिन व समय खोजें। राहुकाल से बचने वाली अवधियाँ ही दिखाई जाती हैं।'
                : 'Scan the coming days using Tithi, Nakshatra, weekday, Yoga, Panchak, Choghadiya and Abhijit. Only windows clear of Rahu Kaal are shown.'}
            </p>
          </div>
          <div className="flex flex-wrap items-end gap-2 no-print">
            <label className="text-[11px] font-semibold text-[var(--text-muted)]">
              <span className="block mb-1">{lang === 'hi' ? 'उद्देश्य' : 'Purpose'}</span>
              <select
                className="input-field w-auto"
                value={muhuratPurpose}
                onChange={(e) => setMuhuratPurpose(e.target.value as MuhuratPurpose)}
                aria-label={lang === 'hi' ? 'मुहूर्त का उद्देश्य' : 'Muhurat purpose'}
              >
                {MUHURAT_PURPOSES.map((p) => (
                  <option key={p.id} value={p.id}>
                    {lang === 'hi' ? p.label.hi : p.label.en}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-[11px] font-semibold text-[var(--text-muted)]">
              <span className="block mb-1">{lang === 'hi' ? 'अवधि' : 'Scan'}</span>
              <select
                className="input-field w-auto"
                value={muhuratDays}
                onChange={(e) => setMuhuratDays(Number(e.target.value))}
                aria-label={lang === 'hi' ? 'कितने दिन देखें' : 'Days to scan'}
              >
                <option value={21}>{lang === 'hi' ? '21 दिन' : '21 days'}</option>
                <option value={30}>{lang === 'hi' ? '30 दिन' : '30 days'}</option>
              </select>
            </label>
            <button type="button" onClick={runMuhuratSearch} className="btn-primary">
              <Sparkles className="w-4 h-4" />
              {lang === 'hi' ? 'मुहूर्त खोजें' : 'Find Muhurats'}
            </button>
          </div>
        </div>

        <p className="text-xs text-[var(--text-muted)] surface-muted rounded-xl px-3 py-2">
          {lang === 'hi' ? selectedPurpose.hint.hi : selectedPurpose.hint.en}
        </p>

        {muhuratResult && (
          <div className="space-y-3">
            {muhuratResult.results.length === 0 ? (
              <p className="text-sm text-[var(--text-muted)]">
                {lang === 'hi'
                  ? 'इस अवधि में कोई स्पष्ट शुभ दिन नहीं मिला — अवधि बढ़ाकर या दूसरा उद्देश्य चुनकर देखें।'
                  : 'No clear muhurat day found in this window — try a longer scan or another purpose.'}
              </p>
            ) : (
              <>
                <div className="text-xs font-semibold text-[var(--text-muted)] flex flex-wrap items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5" />
                  {lang === 'hi'
                    ? `${formatDateDDMMYY(muhuratResult.startDate)} से ${muhuratResult.daysScanned} दिनों में शीर्ष ${muhuratResult.results.length} दिन — ${cityName}`
                    : `Top ${muhuratResult.results.length} of the next ${muhuratResult.daysScanned} days from ${formatDateDDMMYY(muhuratResult.startDate)} — ${cityName}`}
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                  {muhuratResult.results.map((r, idx) => (
                    <div key={r.dateStr} className="surface-muted p-4 space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="w-7 h-7 shrink-0 rounded-full bg-[var(--accent)] text-white text-xs font-bold flex items-center justify-center">
                            {idx + 1}
                          </span>
                          <div className="min-w-0">
                            <div className="font-bold text-base leading-tight">
                              {formatDateDDMMYY(r.dateStr)} · {lang === 'hi' ? r.weekday.hi : r.weekday.en.replace(/\s*\(.*\)$/, '')}
                            </div>
                            <div className="text-[11px] text-[var(--text-muted)] mt-0.5">
                              {lang === 'hi'
                                ? `${r.paksha.hi} • ${r.tithiName.hi} • ${r.nakshatraName.hi} नक्षत्र`
                                : `${r.paksha.en} • ${r.tithiName.en} • ${r.nakshatraName.en} nakshatra`}
                            </div>
                          </div>
                        </div>
                        <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full shrink-0 ${tierClass(r.tier)}`}>
                          {tierLabel(r.tier)} · {r.score}
                        </span>
                      </div>

                      <div className="space-y-1.5">
                        {r.windows.map((w, wi) => (
                          <div
                            key={`${wi}-${w.start.toISOString()}`}
                            className="flex flex-wrap items-center justify-between gap-1.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border)] px-3 py-2"
                          >
                            <span className="text-sm font-bold flex items-center gap-1.5">
                              <Clock className="w-3.5 h-3.5 text-[var(--accent)]" />
                              {formatTimeInTz(w.start, tzOffsetMin)} – {formatTimeInTz(w.end, tzOffsetMin)}
                            </span>
                            <span className="text-[11px] text-[var(--text-muted)]">
                              {lang === 'hi' ? windowNote(w).hi : windowNote(w).en}
                              {(w.overlapsYamaganda || w.overlapsGulika) && (
                                <span className="block text-[10px] text-[var(--warn)]">
                                  {w.overlapsYamaganda && w.overlapsGulika
                                    ? lang === 'hi'
                                      ? 'यमगण्ड व गुलिक से ओवरलैप'
                                      : 'overlaps Yamaganda & Gulika'
                                    : w.overlapsYamaganda
                                    ? lang === 'hi'
                                      ? 'यमगण्ड से ओवरलैप'
                                      : 'overlaps Yamaganda'
                                    : lang === 'hi'
                                    ? 'गुलिक से ओवरलैप'
                                    : 'overlaps Gulika'}
                                </span>
                              )}
                            </span>
                          </div>
                        ))}
                      </div>

                      <div className="space-y-1 text-xs leading-relaxed">
                        {r.reasons.slice(0, 3).map((reason, ri) => (
                          <div key={`r-${ri}`} className="flex items-start gap-1.5 text-[var(--text-muted)]">
                            <span className="text-[var(--good)] font-bold shrink-0">✓</span>
                            <span>{lang === 'hi' ? reason.hi : reason.en}</span>
                          </div>
                        ))}
                        {r.cautions.slice(0, 2).map((caution, ci) => (
                          <div key={`c-${ci}`} className="flex items-start gap-1.5 text-[var(--warn)]">
                            <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                            <span>{lang === 'hi' ? caution.hi : caution.en}</span>
                          </div>
                        ))}
                      </div>

                      <button
                        type="button"
                        onClick={() => viewMuhuratDay(r.dateStr)}
                        className="btn-secondary text-xs py-1.5 px-3"
                      >
                        <Calendar className="w-3.5 h-3.5" />
                        {lang === 'hi' ? 'इस दिन का पंचांग देखें' : 'View this day’s Panchang'}
                      </button>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        )}

        <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
          {lang === 'hi'
            ? 'यह पारंपरिक पंचांग-आधारित मार्गदर्शन है, कोई निश्चित परिणाम या धार्मिक आदेश नहीं। बड़े संस्कारों (विवाह, गृह प्रवेश) की तिथि स्थानीय पंडित/पंचांग से पुष्टि करें।'
            : 'This is traditional Panchang-based guidance, not a guaranteed outcome or a religious ruling. For major ceremonies (marriage, Griha Pravesh), confirm the date with a local pandit or regional Panchang.'}
        </p>
      </div>

      {/* Day Choghadiya */}
      <div className="surface-card p-5">
        <h2 className="font-bold text-base flex items-center gap-2 mb-3">
          <Clock className="w-4 h-4 text-[var(--accent)]" />
          {lang === 'hi' ? 'दिन का चौघड़िया (सूर्योदय से सूर्यास्त)' : 'Daytime Choghadiya (Sunrise to Sunset)'}
        </h2>
        {renderChoghadiya(panchang.dayChoghadiya)}
      </div>

      {/* Night Choghadiya */}
      <div className="surface-card p-5">
        <h2 className="font-bold text-base flex items-center gap-2 mb-3">
          <Moon className="w-4 h-4 text-[var(--indigo)]" />
          {lang === 'hi' ? 'रात्रि चौघड़िया (सूर्यास्त से अगले सूर्योदय)' : 'Night Choghadiya (Sunset to Next Sunrise)'}
        </h2>
        {renderChoghadiya(panchang.nightChoghadiya)}
      </div>

      {/* Hora (24 planetary hours) */}
      <div className="surface-card p-5">
        <h2 className="font-bold text-base flex items-center gap-2 mb-1">
          <Sunrise className="w-4 h-4 text-[var(--accent)]" />
          {lang === 'hi' ? 'होरा (24 ग्रहीय घंटे)' : 'Hora (24 Planetary Hours)'}
        </h2>
        <p className="text-xs text-[var(--text-muted)] mb-3">
          {lang === 'hi'
            ? `दिन का पहला होरा ${panchang.weekday.hi} के स्वामी का; प्रत्येक होरा सूर्योदय से अगले सूर्योदय तक बराबर 24 भागों में।`
            : `The first hora belongs to the weekday lord (${panchang.weekday.en}); each hora is an equal 1/24th from sunrise to next sunrise.`}
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-2">
          {panchang.hora.map((h, i) => {
            const live = activeSlot({ start: h.start, end: h.end } as ChoghadiyaSlot);
            return (
              <div
                key={i}
                className={`px-3 py-2 rounded-xl border text-xs ${
                  live
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                    : 'border-[var(--border)] bg-[var(--bg-elevated)]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold">
                    {i + 1}. {lang === 'hi' ? PLANET_INFO[h.lord].hi : h.lord}
                  </span>
                  {live && (
                    <span className="text-[10px] font-bold text-[var(--accent)] uppercase">
                      {lang === 'hi' ? 'अभी' : 'now'}
                    </span>
                  )}
                </div>
                <div className="text-[11px] text-[var(--text-muted)] mt-0.5">
                  {formatTimeInTz(h.start, tzOffsetMin)} – {formatTimeInTz(h.end, tzOffsetMin)}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
