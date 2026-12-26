import { useState } from 'react';
import { CITIES } from '../engines/cities';
import type { AyanamsaType, BirthProfile, Gender, Lang } from '../engines/types';
import { Save, MapPin } from 'lucide-react';

interface ProfileFormProps {
  initial?: BirthProfile | null;
  lang: Lang;
  onSave: (profile: BirthProfile) => void;
  onCancel?: () => void;
}

export function ProfileForm({ initial, lang, onSave, onCancel }: ProfileFormProps) {
  const [name, setName] = useState(initial?.name || '');
  const [date, setDate] = useState(initial?.date || '1996-08-15');
  const [time, setTime] = useState(initial?.time || '09:30');
  const [cityQuery, setCityQuery] = useState(initial?.cityName || 'New Delhi');
  const [lat, setLat] = useState(initial?.lat ?? 28.6139);
  const [lon, setLon] = useState(initial?.lon ?? 77.209);
  const [tzOffsetMin, setTzOffsetMin] = useState(initial?.tzOffsetMin ?? 330);
  const [gender, setGender] = useState<Gender>(initial?.gender || 'male');
  const [ayanamsa, setAyanamsa] = useState<AyanamsaType>(initial?.ayanamsa || 'lahiri');
  const [showCustomGeo, setShowCustomGeo] = useState(false);

  const filteredCities = CITIES.filter(
    (c) =>
      c.name.toLowerCase().includes(cityQuery.toLowerCase()) ||
      c.hi.includes(cityQuery) ||
      c.state.toLowerCase().includes(cityQuery.toLowerCase())
  ).slice(0, 6);

  const selectCity = (cityName: string) => {
    const found = CITIES.find((c) => c.name === cityName);
    if (!found) return;
    setCityQuery(found.name);
    setLat(found.lat);
    setLon(found.lon);
    setTzOffsetMin(found.tzOffsetMin);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onSave({
      id: initial?.id || `p_${Date.now()}`,
      name: name.trim(),
      date,
      time,
      cityName: cityQuery.trim() || 'Custom',
      lat: Number(lat) || 28.6139,
      lon: Number(lon) || 77.209,
      tzOffsetMin: Number(tzOffsetMin) || 330,
      gender,
      ayanamsa,
      createdAt: initial?.createdAt || new Date().toISOString(),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)] mb-1">
            {lang === 'hi' ? 'पूरा नाम' : 'Full Name'}
          </label>
          <input
            type="text"
            required
            className="input-field"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={lang === 'hi' ? 'उदा. आरव शर्मा' : 'e.g. Aarav Sharma'}
          />
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)] mb-1">
            {lang === 'hi' ? 'लिंग (कुआ अंक हेतु)' : 'Gender (for Kua Number)'}
          </label>
          <select className="input-field" value={gender} onChange={(e) => setGender(e.target.value as Gender)}>
            <option value="male">{lang === 'hi' ? 'पुरुष' : 'Male'}</option>
            <option value="female">{lang === 'hi' ? 'महिला' : 'Female'}</option>
            <option value="other">{lang === 'hi' ? 'अन्य' : 'Other'}</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)] mb-1">
            {lang === 'hi' ? 'जन्म तिथि' : 'Date of Birth'}
          </label>
          <input type="date" required className="input-field" value={date} onChange={(e) => setDate(e.target.value)} />
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)] mb-1">
            {lang === 'hi' ? 'जन्म समय (24 घंटे)' : 'Time of Birth (24h)'}
          </label>
          <input type="time" required className="input-field" value={time} onChange={(e) => setTime(e.target.value)} />
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)] mb-1 flex items-center gap-1">
          <MapPin className="w-3.5 h-3.5" />
          {lang === 'hi' ? 'जन्म स्थान (ऑफलाइन खोज)' : 'Birth City (Offline Search)'}
        </label>
        <input
          type="text"
          className="input-field"
          value={cityQuery}
          onChange={(e) => setCityQuery(e.target.value)}
          placeholder={lang === 'hi' ? 'शहर खोजें (दिल्ली, मुंबई, जयपुर...)' : 'Search city (Delhi, Mumbai, Jaipur...)'}
        />
        <div className="flex flex-wrap gap-1.5 mt-2">
          {filteredCities.map((c) => (
            <button
              type="button"
              key={c.name}
              onClick={() => selectCity(c.name)}
              className={`text-xs px-2.5 py-1 rounded-full border cursor-pointer transition ${
                cityQuery === c.name
                  ? 'bg-[var(--accent)] text-white border-[var(--accent)]'
                  : 'bg-[var(--bg-muted)] border-[var(--border)] hover:border-[var(--accent)]'
              }`}
            >
              {lang === 'hi' ? c.hi : c.name}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setShowCustomGeo((v) => !v)}
            className="text-xs px-2.5 py-1 rounded-full border border-dashed border-[var(--border)] text-[var(--text-muted)] hover:border-[var(--accent)] cursor-pointer"
          >
            {lang === 'hi' ? 'कस्टम अक्षांश/देशांतर' : 'Custom Lat/Lon/TZ'}
          </button>
        </div>
      </div>

      {showCustomGeo && (
        <div className="grid grid-cols-3 gap-3 p-3 surface-muted">
          <div>
            <label className="block text-[11px] font-semibold text-[var(--text-muted)] mb-1">Lat</label>
            <input type="number" step="0.0001" className="input-field text-sm" value={lat} onChange={(e) => setLat(Number(e.target.value))} />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-[var(--text-muted)] mb-1">Lon</label>
            <input type="number" step="0.0001" className="input-field text-sm" value={lon} onChange={(e) => setLon(Number(e.target.value))} />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-[var(--text-muted)] mb-1">TZ (min)</label>
            <input type="number" className="input-field text-sm" value={tzOffsetMin} onChange={(e) => setTzOffsetMin(Number(e.target.value))} />
          </div>
        </div>
      )}

      <div>
        <label className="block text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)] mb-1">
          {lang === 'hi' ? 'अयनांश पद्धति' : 'Ayanamsa System'}
        </label>
        <div className="flex flex-wrap gap-2">
          {(['lahiri', 'raman', 'kp'] as AyanamsaType[]).map((ay) => (
            <button
              type="button"
              key={ay}
              onClick={() => setAyanamsa(ay)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer capitalize ${
                ayanamsa === ay
                  ? 'bg-[var(--accent-soft)] text-[var(--accent)] border-[var(--accent)]'
                  : 'bg-[var(--bg-elevated)] border-[var(--border)] text-[var(--text-muted)]'
              }`}
            >
              {ay === 'lahiri' ? (lang === 'hi' ? 'लाहिड़ी (मानक)' : 'Lahiri (Default)') : ay.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-2 pt-2">
        <button type="submit" className="btn-primary">
          <Save className="w-4 h-4" />
          {lang === 'hi' ? 'प्रोफ़ाइल सहेजें' : 'Save Profile'}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} className="btn-secondary">
            {lang === 'hi' ? 'रद्द करें' : 'Cancel'}
          </button>
        )}
      </div>
    </form>
  );
}
