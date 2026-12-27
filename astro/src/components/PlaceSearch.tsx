import { useEffect, useMemo, useState } from 'react';
import { Loader2, MapPin, Search } from 'lucide-react';
import type { Lang } from '../engines/types';
import {
  listPlaceStates,
  loadPlacesManifest,
  placeSearchHint,
  searchPlaces,
  type PlaceHit,
  type PlacesManifest,
} from '../engines/places';

interface PlaceSearchProps {
  lang: Lang;
  onSelect: (place: PlaceHit) => void;
}

/**
 * Optional deep search over the GeoNames India gazetteer (558k villages and
 * towns). Shards load on demand from the legacy Daily Bodh data folder and are
 * cached by the service worker, so nothing is bundled and no API is called.
 */
export function PlaceSearch({ lang, onSelect }: PlaceSearchProps) {
  const [manifest, setManifest] = useState<PlacesManifest | null>(null);
  const [checked, setChecked] = useState(false);
  const [stateCode, setStateCode] = useState('');
  const [query, setQuery] = useState('');
  const [hits, setHits] = useState<PlaceHit[]>([]);
  const [searching, setSearching] = useState(false);
  const [searched, setSearched] = useState(false);

  useEffect(() => {
    let alive = true;
    loadPlacesManifest().then((m) => {
      if (!alive) return;
      setManifest(m);
      setChecked(true);
    });
    return () => {
      alive = false;
    };
  }, []);

  const states = useMemo(() => listPlaceStates(manifest), [manifest]);
  const selectedState = states.find((s) => s.code === stateCode);

  useEffect(() => {
    if (!manifest || !stateCode || query.trim().length < 2) {
      setHits([]);
      setSearched(false);
      setSearching(false);
      return;
    }
    let alive = true;
    setSearching(true);
    const timer = setTimeout(() => {
      searchPlaces(manifest, stateCode, query)
        .then((res) => {
          if (!alive) return;
          setHits(res);
          setSearched(true);
          setSearching(false);
        })
        .catch(() => {
          if (!alive) return;
          setHits([]);
          setSearched(true);
          setSearching(false);
        });
    }, 180);
    return () => {
      alive = false;
      clearTimeout(timer);
    };
  }, [manifest, stateCode, query]);

  if (checked && !manifest) {
    return (
      <p className="text-xs text-[var(--text-muted)] leading-relaxed">
        {lang === 'hi'
          ? 'गाँव/कस्बा निर्देशिका अभी लोड नहीं हो सकी (पहली बार इंटरनेट चाहिए)। ऊपर दिए मुख्य शहरों का उपयोग करें या बाद में पुनः प्रयास करें।'
          : 'Town directory could not be loaded (needs internet once). Use the main cities above, or try again later.'}
      </p>
    );
  }

  return (
    <div className="space-y-2.5">
      <p className="text-[11px] text-[var(--text-muted)]">{placeSearchHint(lang)}</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <select
          className="input-field text-sm"
          value={stateCode}
          onChange={(e) => {
            setStateCode(e.target.value);
            setHits([]);
            setSearched(false);
          }}
          aria-label={lang === 'hi' ? 'राज्य चुनें' : 'Select state'}
        >
          <option value="">{lang === 'hi' ? 'राज्य / केंद्रशासित प्रदेश चुनें…' : 'Select State / UT…'}</option>
          {states.map((s) => (
            <option key={s.code} value={s.code}>
              {s.name} ({s.count.toLocaleString('en-IN')})
            </option>
          ))}
        </select>
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] pointer-events-none" />
          <input
            type="text"
            className="input-field text-sm pl-9"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            disabled={!stateCode}
            placeholder={lang === 'hi' ? 'गाँव / कस्बा / शहर (2+ अक्षर)' : 'Village / town / city (2+ letters)'}
            aria-label={lang === 'hi' ? 'गाँव या कस्बा खोजें' : 'Search village or town'}
          />
        </div>
      </div>

      {stateCode && query.trim().length < 2 && selectedState && (
        <p className="text-[11px] text-[var(--text-muted)]">
          {lang === 'hi'
            ? `${selectedState.name}: ${selectedState.count.toLocaleString('en-IN')} स्थान। कम से कम 2 अक्षर लिखें।`
            : `${selectedState.name}: ${selectedState.count.toLocaleString('en-IN')} places. Type at least 2 letters.`}
        </p>
      )}

      {searching && (
        <p className="text-xs text-[var(--text-muted)] inline-flex items-center gap-1.5">
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
          {lang === 'hi' ? 'खोज रहे हैं…' : 'Searching…'}
        </p>
      )}

      {hits.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-56 overflow-y-auto pr-1">
          {hits.map((h, i) => (
            <button
              type="button"
              key={`${h.name}-${h.lat}-${h.lon}-${i}`}
              onClick={() => onSelect(h)}
              className="flex items-start gap-2 text-left px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] hover:border-[var(--accent)] transition cursor-pointer"
            >
              <MapPin className="w-3.5 h-3.5 text-[var(--accent)] shrink-0 mt-0.5" />
              <span className="min-w-0">
                <span className="block text-sm font-semibold truncate">{h.name}</span>
                <span className="block text-[11px] text-[var(--text-muted)]">
                  {h.state} · {h.lat.toFixed(2)}°, {h.lon.toFixed(2)}°
                </span>
              </span>
            </button>
          ))}
        </div>
      )}

      {searched && !searching && hits.length === 0 && (
        <p className="text-xs text-[var(--text-muted)]">
          {lang === 'hi'
            ? 'इस राज्य में कोई मेल नहीं मिला। छोटा नाम या कम अक्षर आज़माएँ।'
            : 'No match in this state. Try fewer letters or a shorter name.'}
        </p>
      )}
    </div>
  );
}
