import { useMemo, useState } from 'react';
import { Calendar, Clock, MapPin, Sparkles, User, Heart, ChevronDown, ShieldCheck, Loader2 } from 'lucide-react';
import { CITIES } from '../engines/cities';
import type { AyanamsaType, Gender, Lang } from '../engines/types';
import type { RelationshipStatus, SukhiInput } from '../engines/sukhiTypes';
import { resolveSukhiPlace } from '../engines/sukhi';
import { fmtDisplayDate, fmtDisplayTime } from '../engines/sukhiContent';

export interface SukhiFormInitial {
  name: string;
  date: string;
  time: string;
  cityName: string;
  gender: Gender;
  ayanamsa: AyanamsaType;
  relationshipStatus: RelationshipStatus;
  cityResolved?: boolean;
}

interface SukhiReportFormProps {
  lang: Lang;
  initial?: SukhiFormInitial | null;
  onGenerate: (input: SukhiInput) => void;
  onCancel?: () => void;
}

const POPULAR = ['New Delhi', 'Mumbai', 'Bengaluru', 'Ahmedabad', 'Vadodara', 'Pune', 'Jaipur', 'Lucknow', 'Kolkata', 'Chennai', 'Hyderabad', 'Surat'];

const STATUS_OPTIONS: Array<{ id: RelationshipStatus; en: string; hi: string; emoji: string }> = [
  { id: 'single', en: 'Single', hi: 'एकल', emoji: '🌱' },
  { id: 'committed', en: 'In a relationship', hi: 'रिश्ते में', emoji: '💞' },
  { id: 'complicated', en: 'It is complicated', hi: 'उलझा हुआ', emoji: '🌀' },
  { id: 'prefer-not', en: 'Prefer not to say', hi: 'न बताना', emoji: '🤍' },
];

export function SukhiReportForm({ lang, initial, onGenerate, onCancel }: SukhiReportFormProps) {
  const [name, setName] = useState(initial?.name && initial.name !== 'Seeker' && initial.name !== 'साधक' ? initial.name : '');
  const [date, setDate] = useState(initial?.date || '1996-08-15');
  const [time, setTime] = useState(initial?.time || '09:30');
  const [cityQuery, setCityQuery] = useState(initial?.cityName || 'New Delhi');
  const [pickedCity, setPickedCity] = useState<string | null>(initial?.cityName || null);
  const [status, setStatus] = useState<RelationshipStatus>(initial?.relationshipStatus || 'prefer-not');
  const [gender, setGender] = useState<Gender>(initial?.gender || 'male');
  const [ayanamsa, setAyanamsa] = useState<AyanamsaType>(initial?.ayanamsa || 'lahiri');
  const [showMore, setShowMore] = useState(false);
  const [error, setError] = useState('');
  const [working, setWorking] = useState(false);

  const t = (en: string, hi: string) => (lang === 'hi' ? hi : en);

  const suggestions = useMemo(() => {
    const q = cityQuery.trim().toLowerCase();
    if (!q) {
      return POPULAR.map((n) => CITIES.find((c) => c.name === n)).filter(Boolean).slice(0, 8) as typeof CITIES;
    }
    const starts = CITIES.filter((c) => c.name.toLowerCase().startsWith(q) || c.hi.startsWith(cityQuery.trim()));
    const contains = CITIES.filter(
      (c) =>
        !starts.includes(c) &&
        (c.name.toLowerCase().includes(q) || c.hi.includes(cityQuery.trim()) || c.state.toLowerCase().includes(q))
    );
    return [...starts, ...contains].slice(0, 7);
  }, [cityQuery]);

  const matchedCity = useMemo(() => {
    const q = cityQuery.trim().toLowerCase();
    if (!q) return null;
    return (
      CITIES.find((c) => c.name === pickedCity) ||
      CITIES.find((c) => c.name.toLowerCase() === q || c.hi === cityQuery.trim()) ||
      (q.length >= 3 ? CITIES.find((c) => c.name.toLowerCase().includes(q)) || null : null)
    );
  }, [cityQuery, pickedCity]);

  const pickCity = (cityName: string) => {
    setCityQuery(cityName);
    setPickedCity(cityName);
    setError('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!date || !time) {
      setError(t('Please add your date and time of birth.', 'कृपया जन्म तिथि और समय भरें।'));
      return;
    }
    if (!matchedCity) {
      setError(
        t(
          'Please choose a city from the suggestions — the nearest big city works well.',
          'कृपया सुझावों में से शहर चुनें — सबसे नज़दीकी बड़ा शहर भी अच्छा परिणाम देता है।'
        )
      );
      return;
    }
    setWorking(true);
    // Small delay so the user sees the button respond; everything is local & instant.
    window.setTimeout(() => {
      const place = resolveSukhiPlace(matchedCity.name, date, time);
      const finalName = name.trim() || t('Seeker', 'साधक');
      onGenerate({
        name: finalName,
        date,
        time,
        cityName: place.cityName,
        lat: place.lat,
        lon: place.lon,
        tzOffsetMin: place.tzOffsetMin,
        gender,
        ayanamsa,
        relationshipStatus: status,
      });
      setWorking(false);
    }, 260);
  };

  return (
    <form onSubmit={handleSubmit} className="surface-card p-5 sm:p-7 space-y-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-xl sm:text-2xl font-bold flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[var(--accent)]" />
            {t('Your simple window to Sukhi', 'सुखी की सरल खिड़की')}
          </h2>
          <p className="text-sm text-[var(--text-muted)] mt-1">
            {t(
              'Add your birth details once — get a detailed 5-year life, love & healing plan plus a companion to talk to.',
              'एक बार जन्म विवरण भरें — विस्तृत 5 वर्षीय जीवन, प्रेम व उपचार योजना और बात करने का साथी पाएँ।'
            )}
          </p>
        </div>
        <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full bg-[var(--good-soft)] text-[var(--good)] whitespace-nowrap">
          <ShieldCheck className="w-3.5 h-3.5" />
          {t('100% Free', '100% निःशुल्क')}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="sm:col-span-2">
          <label className="block text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)] mb-1 flex items-center gap-1.5">
            <User className="w-3.5 h-3.5" />
            {t('Name (optional)', 'नाम (वैकल्पिक)')}
          </label>
          <input
            type="text"
            className="input-field"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={t('e.g. Raj, Priya, Aarav…', 'जैसे राज, प्रिया, आरव…')}
            maxLength={60}
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)] mb-1 flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5" />
            {t('Date of birth', 'जन्म तिथि')}
          </label>
          <input
            type="date"
            required
            className="input-field"
            value={date}
            min="1900-01-01"
            max="2100-12-31"
            onChange={(e) => setDate(e.target.value)}
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)] mb-1 flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5" />
            {t('Time of birth', 'जन्म समय')}
          </label>
          <input type="time" required className="input-field" value={time} onChange={(e) => setTime(e.target.value)} />
          <p className="text-[11px] text-[var(--text-muted)] mt-1">
            {time && date && /^\d{4}-\d{2}-\d{2}$/.test(date) && /^\d{2}:\d{2}/.test(time) && (
              <span className="font-semibold text-[var(--indigo)] mr-1.5">
                {fmtDisplayDate(date, lang)} · {fmtDisplayTime(time, lang)} ·
              </span>
            )}
            {t('Enter as written on your birth certificate / horoscope. If unsure, use 12:00 PM.', 'जैसा जन्म प्रमाणपत्र/कुंडली में लिखा हो वही समय भरें। निश्चित न हो तो दोपहर 12:00 बजे रखें।')}
          </p>
        </div>

        <div className="sm:col-span-2">
          <label className="block text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)] mb-1 flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5" />
            {t('Place of birth', 'जन्म स्थान')}
          </label>
          <input
            type="text"
            className="input-field"
            value={cityQuery}
            onChange={(e) => {
              setCityQuery(e.target.value);
              setPickedCity(null);
              setError('');
            }}
            placeholder={t('Search city or town (offline list)', 'शहर या गाँव खोजें (ऑफलाइन सूची)')}
            autoComplete="off"
          />
          <div className="flex flex-wrap gap-1.5 mt-2">
            {suggestions.map((c) => {
              const active = matchedCity?.name === c.name;
              return (
                <button
                  type="button"
                  key={c.name}
                  onClick={() => pickCity(c.name)}
                  className={`text-xs px-2.5 py-1 rounded-full border cursor-pointer transition ${
                    active
                      ? 'bg-[var(--accent)] text-white border-[var(--accent)]'
                      : 'bg-[var(--bg-muted)] border-[var(--border)] hover:border-[var(--accent)]'
                  }`}
                >
                  {lang === 'hi' ? c.hi : c.name}
                  <span className="opacity-60"> · {c.state}</span>
                </button>
              );
            })}
            {cityQuery.trim().length > 1 && suggestions.length === 0 && !matchedCity && (
              <span className="text-xs text-[var(--warn)]">
                {t('Not in list — choose the nearest big city above or type another.', 'सूची में नहीं — ऊपर से नज़दीकी बड़ा शहर चुनें या दूसरा लिखें।')}
              </span>
            )}
          </div>
          {matchedCity && (
            <p className="text-[11px] text-[var(--good)] mt-2 font-medium">
              ✓ {lang === 'hi' ? `${matchedCity.hi}, ${matchedCity.state}` : `${matchedCity.name}, ${matchedCity.state}`} ·{' '}
              {t(`time zone auto-detected (${matchedCity.tz || 'Asia/Kolkata'})`, `समय क्षेत्र स्वतः पहचाना गया (${matchedCity.tz || 'Asia/Kolkata'})`)}
            </p>
          )}
        </div>

        <div className="sm:col-span-2">
          <label className="block text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)] mb-1.5 flex items-center gap-1.5">
            <Heart className="w-3.5 h-3.5" />
            {t('Where is your heart right now? (optional)', 'अभी आपका हृदय कहाँ है? (वैकल्पिक)')}
          </label>
          <div className="flex flex-wrap gap-2">
            {STATUS_OPTIONS.map((opt) => {
              const active = status === opt.id;
              return (
                <button
                  type="button"
                  key={opt.id}
                  onClick={() => setStatus(opt.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs sm:text-sm font-semibold border cursor-pointer transition ${
                    active
                      ? 'bg-[var(--accent-soft)] text-[var(--accent)] border-[var(--accent)]'
                      : 'bg-[var(--bg-elevated)] border-[var(--border)] text-[var(--text-muted)] hover:border-[var(--accent)]'
                  }`}
                >
                  <span className="mr-1">{opt.emoji}</span>
                  {lang === 'hi' ? opt.hi : opt.en}
                </button>
              );
            })}
          </div>
          <p className="text-[11px] text-[var(--text-muted)] mt-1.5">
            {t('Used only to personalise the love & communication sections.', 'केवल प्रेम व संवाद भागों को व्यक्तिगत बनाने के लिए उपयोग होता है।')}
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={() => setShowMore((v) => !v)}
        className="text-xs font-semibold text-[var(--text-muted)] inline-flex items-center gap-1 cursor-pointer hover:text-[var(--accent)]"
      >
        <ChevronDown className={`w-3.5 h-3.5 transition ${showMore ? 'rotate-180' : ''}`} />
        {t('More options (gender, ayanamsa)', 'अधिक विकल्प (लिंग, अयनांश)')}
      </button>

      {showMore && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 surface-muted p-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)] mb-1">
              {t('Gender', 'लिंग')}
            </label>
            <select className="input-field" value={gender} onChange={(e) => setGender(e.target.value as Gender)}>
              <option value="male">{t('Male', 'पुरुष')}</option>
              <option value="female">{t('Female', 'महिला')}</option>
              <option value="other">{t('Other', 'अन्य')}</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)] mb-1">
              {t('Ayanamsa (sidereal offset)', 'अयनांश')}
            </label>
            <div className="flex gap-2">
              {(['lahiri', 'raman', 'kp'] as AyanamsaType[]).map((ay) => (
                <button
                  type="button"
                  key={ay}
                  onClick={() => setAyanamsa(ay)}
                  className={`flex-1 px-2 py-2 rounded-lg text-xs font-semibold border cursor-pointer uppercase ${
                    ayanamsa === ay
                      ? 'bg-[var(--accent-soft)] text-[var(--accent)] border-[var(--accent)]'
                      : 'bg-[var(--bg-elevated)] border-[var(--border)] text-[var(--text-muted)]'
                  }`}
                >
                  {ay === 'lahiri' ? t('Lahiri', 'लाहिड़ी') : ay}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {error && (
        <div className="text-xs font-semibold text-[var(--bad)] bg-[var(--bad-soft)] rounded-xl px-3 py-2">
          {error}
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-3">
        <button type="submit" disabled={working} className="btn-primary flex-1 py-3 text-base disabled:opacity-70">
          {working ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
          {working
            ? t('Reading your stars…', 'आपकी कुंडली पढ़ी जा रही है…')
            : t('Generate my free 5-year report', 'मेरी निःशुल्क 5 वर्षीय रिपोर्ट बनाएँ')}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} className="btn-secondary py-3">
            {t('Cancel', 'रद्द करें')}
          </button>
        )}
      </div>

      <p className="text-[11px] text-[var(--text-muted)] flex items-start gap-1.5 leading-relaxed">
        <ShieldCheck className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[var(--good)]" />
        {t(
          'No login, no payment, no server. Everything is calculated on this device and saved only in your browser. For reflection and self-growth, not a substitute for medical or financial advice.',
          'न लॉगिन, न भुगतान, न सर्वर। सब कुछ इसी डिवाइस पर गणना होकर केवल आपके ब्राउज़र में सहेजा जाता है। यह आत्म-चिंतन व विकास के लिए है, चिकित्सकीय या वित्तीय सलाह का विकल्प नहीं।'
        )}
      </p>
    </form>
  );
}
