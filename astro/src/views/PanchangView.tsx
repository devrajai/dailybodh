import { useState } from 'react';
import { Calendar, Clock, Sunrise, Sunset, AlertTriangle, Sparkles } from 'lucide-react';
import { CITIES } from '../engines/cities';
import type { Lang } from '../engines/types';
import { NAKSHATRAS, PANCHANG_YOGAS, PLANET_INFO, RASHIS, calculatePanchang, formatTimeInTz } from '../engines/vedic';

interface PanchangViewProps {
  defaultCityName: string;
  defaultLat: number;
  defaultLon: number;
  defaultTz: number;
  lang: Lang;
}

export function PanchangView({ defaultCityName, defaultLat, defaultLon, defaultTz, lang }: PanchangViewProps) {
  const todayStr = new Date().toISOString().slice(0, 10);
  const [dateStr, setDateStr] = useState(todayStr);
  const [cityName, setCityName] = useState(defaultCityName);
  const [lat, setLat] = useState(defaultLat);
  const [lon, setLon] = useState(defaultLon);
  const [tzOffsetMin, setTzOffsetMin] = useState(defaultTz);

  const panchang = calculatePanchang(dateStr, lat, lon, tzOffsetMin, cityName);

  const handleCityChange = (name: string) => {
    const found = CITIES.find((c) => c.name === name);
    if (!found) return;
    setCityName(found.name);
    setLat(found.lat);
    setLon(found.lon);
    setTzOffsetMin(found.tzOffsetMin);
  };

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
              ? 'आपके स्थान के अनुसार सूर्योदय, तिथि, नक्षत्र, राहुकाल और शुभ मुहूर्त — पूर्णतः ऑफलाइन।'
              : 'Live sunrise-based Tithi, Nakshatra, Yoga, Karana, Rahu Kaal, and Choghadiya — 100% offline.'}
          </p>
        </div>
        <div className="flex flex-wrap gap-2 no-print">
          <input type="date" className="input-field w-auto" value={dateStr} onChange={(e) => setDateStr(e.target.value)} />
          <select className="input-field w-auto" value={cityName} onChange={(e) => handleCityChange(e.target.value)}>
            {CITIES.map((c) => (
              <option key={c.name} value={c.name}>
                {lang === 'hi' ? `${c.hi} (${c.name})` : c.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Sun times + Core 5 Angas */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="surface-card p-4">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)]">
            <Sunrise className="w-4 h-4" />
            {lang === 'hi' ? 'सूर्योदय' : 'Sunrise'}
          </div>
          <div className="text-xl font-bold mt-1">{formatTimeInTz(panchang.sunrise, tzOffsetMin)}</div>
        </div>
        <div className="surface-card p-4">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--indigo)]">
            <Sunset className="w-4 h-4" />
            {lang === 'hi' ? 'सूर्यास्त' : 'Sunset'}
          </div>
          <div className="text-xl font-bold mt-1">{formatTimeInTz(panchang.sunset, tzOffsetMin)}</div>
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

      {/* 5 Limbs (Panch-Anga) */}
      <div className="surface-card p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {[
          { k: lang === 'hi' ? 'वार' : 'Vara', v: lang === 'hi' ? panchang.weekday.hi : panchang.weekday.en },
          { k: lang === 'hi' ? 'तिथि' : 'Tithi', v: `${lang === 'hi' ? panchang.paksha.hi : panchang.paksha.en} • ${lang === 'hi' ? panchang.tithiName.hi : panchang.tithiName.en}` },
          { k: lang === 'hi' ? 'नक्षत्र' : 'Nakshatra', v: `${lang === 'hi' ? NAKSHATRAS[panchang.nakshatraIndex].hi : NAKSHATRAS[panchang.nakshatraIndex].en} (${lang === 'hi' ? PLANET_INFO[panchang.nakshatraLord].hi : panchang.nakshatraLord})` },
          { k: lang === 'hi' ? 'योग' : 'Yoga', v: lang === 'hi' ? PANCHANG_YOGAS[panchang.yogaIndex].hi : PANCHANG_YOGAS[panchang.yogaIndex].en },
          { k: lang === 'hi' ? 'करण' : 'Karana', v: lang === 'hi' ? panchang.karana.hi : panchang.karana.en },
        ].map((item) => (
          <div key={item.k} className="surface-muted p-3.5">
            <div className="text-[11px] font-bold uppercase tracking-wide text-[var(--accent)]">{item.k}</div>
            <div className="text-sm font-bold mt-1">{item.v}</div>
          </div>
        ))}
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

      {/* Day Choghadiya */}
      <div className="surface-card p-5">
        <h2 className="font-bold text-base flex items-center gap-2 mb-3">
          <Clock className="w-4 h-4 text-[var(--accent)]" />
          {lang === 'hi' ? 'दिन का चौघड़िया (8 प्रहर)' : 'Daytime Choghadiya (8 Slots)'}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {panchang.dayChoghadiya.map((slot, i) => {
            const cls =
              slot.quality === 'best' || slot.quality === 'good'
                ? 'bg-[var(--good-soft)] border-[var(--good)]/30 text-[var(--good)]'
                : slot.quality === 'avoid'
                ? 'bg-[var(--bad-soft)] border-[var(--bad)]/30 text-[var(--bad)]'
                : 'bg-[var(--warn-soft)] border-[var(--warn)]/30 text-[var(--warn)]';
            return (
              <div key={i} className={`p-3.5 rounded-xl border ${cls}`}>
                <div className="flex items-center justify-between font-bold text-sm">
                  <span>{lang === 'hi' ? slot.name.hi : slot.name.en}</span>
                  <span className="text-[11px] opacity-80">{lang === 'hi' ? PLANET_INFO[slot.ruler].hi : slot.ruler}</span>
                </div>
                <div className="text-xs font-semibold mt-1 opacity-90">
                  {formatTimeInTz(slot.start, tzOffsetMin)} – {formatTimeInTz(slot.end, tzOffsetMin)}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
