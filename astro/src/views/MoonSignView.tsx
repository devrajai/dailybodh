import { useMemo, useState } from 'react';
import { Info, MapPin, MoonStar, Sparkles } from 'lucide-react';
import type { BirthProfile, Lang } from '../engines/types';
import { CITIES } from '../engines/cities';
import {
  NAKSHATRAS,
  PLANET_INFO,
  RASHIS,
  calculateKundali,
  formatDeg,
} from '../engines/vedic';
import { namakaranPadas, namakaranSyllable } from '../engines/almanac';

interface MoonSignViewProps {
  profile: BirthProfile;
  lang: Lang;
}

const GANA_HI: Record<string, string> = { Deva: 'देव', Manushya: 'मनुष्य', Rakshasa: 'राक्षस' };
const NADI_HI: Record<string, string> = { Adi: 'आदि', Madhya: 'मध्य', Antya: 'अन्त्य' };

/**
 * Moon-sign calculator with birth nakshatra, pada and the traditional
 * Namakaran starting syllables. Uses the same on-device ephemeris as the
 * Kundali module and starts from the active profile's birth details.
 */
export function MoonSignView({ profile, lang }: MoonSignViewProps) {
  const hi = lang === 'hi';
  const [date, setDate] = useState(profile.date);
  const [time, setTime] = useState(profile.time);
  const [cityQuery, setCityQuery] = useState(profile.cityName);
  const [geo, setGeo] = useState({
    cityName: profile.cityName,
    lat: profile.lat,
    lon: profile.lon,
    tzOffsetMin: profile.tzOffsetMin,
  });

  const filteredCities = CITIES.filter(
    (c) =>
      c.name.toLowerCase().includes(cityQuery.toLowerCase()) ||
      c.hi.includes(cityQuery) ||
      c.state.toLowerCase().includes(cityQuery.toLowerCase())
  ).slice(0, 6);

  const selectCity = (name: string) => {
    const found = CITIES.find((c) => c.name === name);
    if (!found) return;
    setCityQuery(found.name);
    setGeo({
      cityName: found.name,
      lat: found.lat,
      lon: found.lon,
      tzOffsetMin: found.tzOffsetMin,
    });
  };

  const valid = /^\d{4}-\d{2}-\d{2}$/.test(date) && /^\d{2}:\d{2}$/.test(time);

  const kundali = useMemo(() => {
    if (!valid) return null;
    try {
      return calculateKundali({
        id: 'moon-sign-preview',
        name: 'Moon preview',
        date,
        time,
        cityName: geo.cityName,
        lat: geo.lat,
        lon: geo.lon,
        tzOffsetMin: geo.tzOffsetMin,
        gender: 'other',
        ayanamsa: profile.ayanamsa,
        createdAt: profile.createdAt,
      });
    } catch {
      return null;
    }
  }, [valid, date, time, geo, profile.ayanamsa, profile.createdAt]);

  const moonPl = kundali?.planets.find((p) => p.planet === 'Moon') ?? null;
  const moonRashi = moonPl ? RASHIS[moonPl.rashi] : null;
  const nak = moonPl ? NAKSHATRAS[moonPl.nakshatraIndex] : null;
  const padas = moonPl ? namakaranPadas(moonPl.nakshatraIndex) : [];
  const syllable = moonPl ? namakaranSyllable(moonPl.nakshatraIndex, moonPl.pada) : '';
  const cityPicked = cityQuery.trim().toLowerCase() === geo.cityName.toLowerCase();

  return (
    <div className="space-y-5">
      <section className="surface-card p-5 sm:p-6 space-y-2">
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-xl bg-[var(--accent-soft)] text-[var(--accent)] shrink-0">
            <MoonStar className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h1 className="font-display text-xl sm:text-2xl font-bold">
              {hi ? 'चंद्र राशि व नामकरण' : 'Moon Sign & Naamakaran'}
            </h1>
            <p className="text-xs text-[var(--text-muted)] mt-1">
              {hi
                ? 'जन्म विवरण से चंद्र राशि, नक्षत्र, पद और पारंपरिक नामकरण अक्षर'
                : 'Moon sign, birth nakshatra, pada and traditional naming syllables from birth details'}
            </p>
          </div>
        </div>
        <p className="text-sm text-[var(--text-muted)] leading-relaxed">
          {hi
            ? 'जन्म तिथि, समय और स्थान बदलकर तुरंत चंद्र राशि देखें। गणना आपके डिवाइस पर ऑफ़लाइन होती है; कोई डेटा सहेजा या भेजा नहीं जाता।'
            : 'Change the birth date, time or city to calculate the Moon sign instantly. Everything runs offline on your device; nothing is saved or sent.'}
        </p>
      </section>

      <section className="surface-card p-4 sm:p-5 space-y-4" aria-label={hi ? 'जन्म विवरण' : 'Birth details'}>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="moon-date" className="block text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)] mb-1">
              {hi ? 'जन्म तिथि' : 'Date of birth'}
            </label>
            <input
              id="moon-date"
              type="date"
              className="input-field"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="moon-time" className="block text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)] mb-1">
              {hi ? 'जन्म समय (24 घंटे)' : 'Time of birth (24h)'}
            </label>
            <input
              id="moon-time"
              type="time"
              className="input-field"
              value={time}
              onChange={(e) => setTime(e.target.value)}
            />
          </div>
        </div>

        <div>
          <label htmlFor="moon-city" className="block text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)] mb-1 flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
            {hi ? 'जन्म नगर (ऑफ़लाइन खोज)' : 'Birth city (offline search)'}
          </label>
          <input
            id="moon-city"
            type="text"
            className="input-field"
            value={cityQuery}
            onChange={(e) => setCityQuery(e.target.value)}
            placeholder={hi ? 'शहर खोजें (दिल्ली, मुंबई, जयपुर...)' : 'Search city (Delhi, Mumbai, Jaipur...)'}
          />
          <div className="flex flex-wrap gap-1.5 mt-2">
            {filteredCities.map((c) => (
              <button
                key={c.name}
                type="button"
                aria-pressed={geo.cityName === c.name}
                onClick={() => selectCity(c.name)}
                className={`text-xs px-2.5 py-1 rounded-full border cursor-pointer transition ${
                  geo.cityName === c.name
                    ? 'bg-[var(--accent)] text-white border-[var(--accent)]'
                    : 'bg-[var(--bg-muted)] border-[var(--border)] hover:border-[var(--accent)]'
                }`}
              >
                {hi ? c.hi : c.name}
              </button>
            ))}
          </div>
          <p className="text-[11px] text-[var(--text-muted)] mt-2">
            {cityPicked
              ? hi
                ? `गणना हेतु निर्देशांक: ${geo.cityName} (${geo.lat.toFixed(2)}°, ${geo.lon.toFixed(2)}°, UTC${geo.tzOffsetMin >= 0 ? '+' : ''}${(geo.tzOffsetMin / 60).toFixed(1)}h) · अयनांश ${profile.ayanamsa.toUpperCase()}`
                : `Using coordinates for ${geo.cityName} (${geo.lat.toFixed(2)}°, ${geo.lon.toFixed(2)}°, UTC${geo.tzOffsetMin >= 0 ? '+' : ''}${(geo.tzOffsetMin / 60).toFixed(1)}h) · ${profile.ayanamsa.toUpperCase()} ayanamsa`
              : hi
                ? `सुझाव से शहर चुनें; अभी ${geo.cityName} के निर्देशांक उपयोग हो रहे हैं।`
                : `Pick a city from the suggestions; currently using coordinates for ${geo.cityName}.`}
          </p>
        </div>

        {!valid && (
          <p className="text-sm text-[var(--warn)]">
            {hi ? 'कृपया सही जन्म तिथि और समय भरें।' : 'Please enter a valid birth date and time.'}
          </p>
        )}
      </section>

      {kundali && moonPl && moonRashi && nak && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4" aria-live="polite">
          <section className="surface-card p-5 space-y-3">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
              <h2 className="font-bold text-base">{hi ? 'आपकी चंद्र राशि' : 'Your Moon sign'}</h2>
            </div>
            <div className="flex items-start gap-3">
              <div
                className="w-14 h-14 rounded-2xl bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center text-3xl shrink-0"
                aria-hidden="true"
              >
                {moonRashi.symbol}
              </div>
              <div>
                <h3 className="font-display text-2xl font-bold leading-tight">{moonRashi[lang]}</h3>
                <p className="text-xs text-[var(--text-muted)] mt-0.5">
                  {hi ? `संस्कृत: ${moonRashi.sanskrit}` : `Sanskrit: ${moonRashi.sanskrit}`} ·{' '}
                  {hi ? 'स्वामी' : 'Lord'}: {PLANET_INFO[moonRashi.lord][lang]}
                </p>
                <p className="text-xs text-[var(--text-muted)] mt-0.5">
                  {hi ? 'तत्व' : 'Element'}: {moonRashi.element[lang]} · {formatDeg(moonPl.degInSign)}
                </p>
              </div>
            </div>
            <dl className="grid grid-cols-2 gap-2 text-xs">
              <div className="rounded-xl bg-[var(--bg-muted)] p-2.5">
                <dt className="text-[10px] font-bold uppercase tracking-wide text-[var(--text-muted)]">
                  {hi ? 'जन्म नक्षत्र' : 'Birth nakshatra'}
                </dt>
                <dd className="mt-0.5 font-semibold">{nak[lang]}</dd>
              </div>
              <div className="rounded-xl bg-[var(--bg-muted)] p-2.5">
                <dt className="text-[10px] font-bold uppercase tracking-wide text-[var(--text-muted)]">
                  {hi ? 'चरण (पद)' : 'Pada'}
                </dt>
                <dd className="mt-0.5 font-semibold">{moonPl.pada} / 4</dd>
              </div>
              <div className="rounded-xl bg-[var(--bg-muted)] p-2.5">
                <dt className="text-[10px] font-bold uppercase tracking-wide text-[var(--text-muted)]">
                  {hi ? 'नक्षत्र स्वामी' : 'Nakshatra lord'}
                </dt>
                <dd className="mt-0.5 font-semibold">{PLANET_INFO[nak.lord][lang]}</dd>
              </div>
              <div className="rounded-xl bg-[var(--bg-muted)] p-2.5">
                <dt className="text-[10px] font-bold uppercase tracking-wide text-[var(--text-muted)]">
                  {hi ? 'गण / नाड़ी' : 'Gana / Nadi'}
                </dt>
                <dd className="mt-0.5 font-semibold">
                  {hi ? GANA_HI[nak.gana] : nak.gana} · {hi ? NADI_HI[nak.nadi] : nak.nadi}
                </dd>
              </div>
            </dl>
            <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
              {hi
                ? `लग्न: ${RASHIS[kundali.lagnaRashi].hi} · सूर्य राशि: ${RASHIS[kundali.sunRashi].hi}। चंद्र राशि वह राशि है जिसमें जन्म के समय चंद्रमा था — राशिफल इसी से पढ़ा जाता है।`
                : `Lagna: ${RASHIS[kundali.lagnaRashi].en} · Sun sign: ${RASHIS[kundali.sunRashi].en}. The Moon sign is the rashi the Moon occupied at birth — rashifal is read from this, not the Sun sign.`}
            </p>
          </section>

          <section className="surface-card p-5 space-y-3">
            <div className="flex items-center gap-2">
              <MoonStar className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
              <h2 className="font-bold text-base">{hi ? 'नामकरण अक्षर' : 'Naamakaran syllables'}</h2>
            </div>
            <p className="text-xs leading-relaxed text-[var(--text-muted)]">
              {hi
                ? 'परंपरा में जन्म नक्षत्र के चरण के अनुसार शिशु के नाम का आरंभिक अक्षर चुना जाता है।'
                : 'Traditionally a child\'s name begins with the syllable attached to the birth nakshatra pada.'}
            </p>
            <div className="rounded-2xl bg-[var(--accent-soft)] px-4 py-3">
              <div className="text-[10px] font-bold uppercase tracking-wide text-[var(--accent)]">
                {hi ? 'आपके पद का अक्षर' : 'Syllable for your pada'}
              </div>
              <div className="font-display text-3xl font-bold text-[var(--accent)] leading-tight">
                {syllable || '—'}
              </div>
              <div className="text-[11px] text-[var(--text-muted)]">
                {nak[lang]} · {hi ? `पद ${moonPl.pada}` : `Pada ${moonPl.pada}`}
              </div>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {padas.map((syl, i) => {
                const active = i + 1 === moonPl.pada;
                return (
                  <div
                    key={i}
                    className={`rounded-xl border px-2 py-2 text-center ${
                      active
                        ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                        : 'border-[var(--border)] bg-[var(--bg-elevated)]'
                    }`}
                  >
                    <div className="text-[10px] font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                      {hi ? `पद ${i + 1}` : `Pada ${i + 1}`}
                    </div>
                    <div className="font-bold text-base">{syl}</div>
                  </div>
                );
              })}
            </div>
            <p className="text-[11px] leading-relaxed text-[var(--text-muted)] flex items-start gap-1.5">
              <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
              {hi
                ? 'क्षेत्रीय व पारिवारिक परंपराएँ भिन्न हो सकती हैं; कुल पुरोहित या परिवार की परंपरा को प्राथमिकता दें।'
                : 'Regional and family traditions differ — a family priest\'s instruction or family custom takes precedence.'}
            </p>
          </section>
        </div>
      )}
    </div>
  );
}
