import { useState } from 'react';
import { Hand, Upload, Trash2, ShieldCheck } from 'lucide-react';
import type { Lang } from '../engines/types';
import {
  DEFAULT_PALM_SELECTION,
  PALM_OPTIONS,
  generatePalmReading,
  type PalmSelection,
} from '../engines/palmistry';
import { PalmMapSvg } from '../components/PalmMapSvg';

export function PalmistryView({ lang }: { lang: Lang }) {
  const [selection, setSelection] = useState<PalmSelection>(DEFAULT_PALM_SELECTION);
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [photoOpacity, setPhotoOpacity] = useState(0.45);

  const reading = generatePalmReading(selection);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setPhotoUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const fields: Array<{ key: keyof Omit<PalmSelection, 'dominantHand'>; title: string }> = [
    { key: 'handShape', title: lang === 'hi' ? 'हथेली का आकार (तत्व)' : 'Hand Shape (Element)' },
    { key: 'lifeLine', title: lang === 'hi' ? 'जीवन रेखा' : 'Life Line' },
    { key: 'headLine', title: lang === 'hi' ? 'मस्तिष्क रेखा' : 'Head Line' },
    { key: 'heartLine', title: lang === 'hi' ? 'हृदय रेखा' : 'Heart Line' },
    { key: 'fateLine', title: lang === 'hi' ? 'भाग्य रेखा' : 'Fate Line' },
    { key: 'mountHighlight', title: lang === 'hi' ? 'सबसे उन्नत पर्वत' : 'Most Prominent Mount' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold flex items-center gap-2">
          <Hand className="w-6 h-6 text-[var(--accent)]" />
          {lang === 'hi' ? 'निर्देशित हस्तरेखा विज्ञान (Offline Palmistry)' : 'Guided Interactive Palmistry'}
        </h1>
        <p className="text-sm text-[var(--text-muted)] mt-1">
          {lang === 'hi'
            ? 'अपनी हथेली की रेखाएँ चुनें या केवल तुलना के लिए निजी फोटो ओवरले जोड़ें — कोई फोटो कहीं अपलोड नहीं होती।'
            : 'Match the visible traits on your palm using the live SVG map. Optional photo overlay stays 100% inside your browser memory.'}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Live SVG Palm Map */}
        <div className="lg:col-span-5 surface-card p-5 space-y-4 lg:sticky lg:top-24">
          <div className="flex items-center justify-center gap-2">
            {(['right', 'left'] as const).map((h) => (
              <button
                key={h}
                onClick={() => setSelection((s) => ({ ...s, dominantHand: h }))}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                  selection.dominantHand === h
                    ? 'bg-[var(--accent)] text-white border-[var(--accent)]'
                    : 'border-[var(--border)]'
                }`}
              >
                {h === 'right' ? (lang === 'hi' ? 'दाहिना हाथ' : 'Right Hand') : (lang === 'hi' ? 'बायाँ हाथ' : 'Left Hand')}
              </button>
            ))}
          </div>

          <PalmMapSvg selection={selection} lang={lang} photoUrl={photoUrl} photoOpacity={photoOpacity} />

          {/* Optional Local Photo Underlay */}
          <div className="surface-muted p-3 space-y-2 no-print">
            <div className="flex items-center justify-between gap-2">
              <label className="btn-secondary text-xs cursor-pointer flex-1">
                <Upload className="w-3.5 h-3.5" />
                {lang === 'hi' ? 'निजी फोटो गाइड (वैकल्पिक)' : 'Overlay Local Photo'}
                <input type="file" accept="image/*" className="hidden" onChange={handlePhotoUpload} />
              </label>
              {photoUrl && (
                <button onClick={() => setPhotoUrl(null)} className="btn-secondary text-xs p-2" title="Clear photo">
                  <Trash2 className="w-3.5 h-3.5 text-[var(--bad)]" />
                </button>
              )}
            </div>
            {photoUrl && (
              <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
                <span>{lang === 'hi' ? 'पारदर्शिता' : 'Opacity'}</span>
                <input
                  type="range"
                  min={0.1}
                  max={0.9}
                  step={0.05}
                  value={photoOpacity}
                  onChange={(e) => setPhotoOpacity(Number(e.target.value))}
                  className="flex-1 accent-[var(--accent)]"
                />
              </div>
            )}
            <p className="text-[11px] text-[var(--text-muted)] flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-[var(--good)] shrink-0" />
              {lang === 'hi' ? '100% ऑफलाइन — फोटो कभी भी सर्वर पर नहीं भेजी जाती।' : 'Photo stays on-device and is never uploaded.'}
            </p>
          </div>
        </div>

        {/* Right: Trait Pickers + Deterministic Reading */}
        <div className="lg:col-span-7 space-y-5">
          <div className="surface-card p-5 space-y-4">
            {fields.map((f) => (
              <div key={f.key}>
                <div className="text-xs font-bold uppercase tracking-wide text-[var(--accent)] mb-2">{f.title}</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {PALM_OPTIONS[f.key].map((opt) => {
                    const active = selection[f.key] === opt.value;
                    return (
                      <button
                        key={opt.value}
                        onClick={() => setSelection((prev) => ({ ...prev, [f.key]: opt.value }))}
                        className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                          active
                            ? 'bg-[var(--accent-soft)] border-[var(--accent)]'
                            : 'bg-[var(--bg-elevated)] border-[var(--border)] hover:border-[var(--accent)]/60'
                        }`}
                      >
                        <div className="font-bold text-sm">{lang === 'hi' ? opt.label.hi : opt.label.en}</div>
                        <div className="text-[11px] text-[var(--text-muted)] mt-0.5">{lang === 'hi' ? opt.hint.hi : opt.hint.en}</div>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          <div className="surface-card p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] pb-3">
              <div>
                <div className="text-xs font-bold uppercase text-[var(--text-muted)]">
                  {lang === 'hi' ? 'आपका हस्तरेखा व्यक्तित्व' : 'Your Palm Archetype'}
                </div>
                <h2 className="font-display text-2xl font-bold text-[var(--accent)]">
                  {lang === 'hi' ? reading.archetype.hi : reading.archetype.en}
                </h2>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {reading.sections.map((sec) => (
                <div key={sec.title.en} className="surface-muted p-4 space-y-1">
                  <div className="font-bold text-sm">{lang === 'hi' ? sec.title.hi : sec.title.en}</div>
                  <p className="text-xs text-[var(--text-muted)] leading-relaxed">{lang === 'hi' ? sec.summary.hi : sec.summary.en}</p>
                </div>
              ))}
            </div>
            <p className="text-xs italic text-[var(--text-muted)]">
              {lang === 'hi' ? reading.guidance.hi : reading.guidance.en}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
