import { useState } from 'react';
import { Hash, Download, Share2, CheckCircle2 } from 'lucide-react';
import type { BirthProfile, Lang } from '../engines/types';
import { shareCardIdentity } from '../engines/privacy';
import {
  LO_SHU_LAYOUT,
  NUMBER_MEANINGS,
  calculateNumerology,
  checkNumberCompatibility,
  type NumSystem,
  type NumerologyResult,
} from '../engines/numerology';

interface NumerologyViewProps {
  profile: BirthProfile;
  numerology: NumerologyResult;
  lang: Lang;
  safeShare?: boolean;
  onShareWhatsApp: (text: string) => void;
  onToast: (msg: string, tone?: 'good' | 'info' | 'warn') => void;
}

export function NumerologyView({
  profile,
  numerology,
  lang,
  safeShare = false,
  onShareWhatsApp,
  onToast,
}: NumerologyViewProps) {
  const [system, setSystem] = useState<NumSystem>('chaldean');
  const [customName, setCustomName] = useState(profile.name);
  const [mobileInput, setMobileInput] = useState('9876543210');

  const liveNum = calculateNumerology(customName || profile.name, profile.date, profile.gender);
  const activeNameScore = system === 'chaldean' ? liveNum.nameChaldean : liveNum.namePythagorean;
  const mobileCompat = checkNumberCompatibility(mobileInput, numerology.mulank, numerology.bhagyank);

  const downloadStoryCard = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1350;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const identity = shareCardIdentity(profile.name, profile.date, safeShare, lang);

    const grad = ctx.createLinearGradient(0, 0, 1080, 1350);
    grad.addColorStop(0, '#1C1917');
    grad.addColorStop(0.55, '#312E81');
    grad.addColorStop(1, '#C2640E');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1080, 1350);

    ctx.strokeStyle = 'rgba(254, 243, 199, 0.35)';
    ctx.lineWidth = 4;
    ctx.strokeRect(48, 48, 984, 1254);

    ctx.fillStyle = '#FEF3C7';
    ctx.font = 'bold 42px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('DAILYBODH ASTRO', 540, 140);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 58px sans-serif';
    ctx.fillText(identity.name, 540, 230);

    ctx.font = '32px sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    ctx.fillText(`${identity.birthLine} • ${system.toUpperCase()} NUMEROLOGY`, 540, 286);

    // Driver / Destiny / Kua boxes
    const cards = [
      { label: 'MULANK', val: String(numerology.mulank) },
      { label: 'BHAGYANK', val: String(numerology.bhagyank) },
      { label: 'KUA', val: String(numerology.kua) },
    ];
    cards.forEach((c, i) => {
      const x = 130 + i * 285;
      ctx.fillStyle = 'rgba(255,255,255,0.14)';
      ctx.fillRect(x, 355, 250, 180);
      ctx.fillStyle = '#FEF3C7';
      ctx.font = 'bold 88px sans-serif';
      ctx.fillText(c.val, x + 125, 455);
      ctx.font = 'bold 26px sans-serif';
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText(c.label, x + 125, 505);
    });

    // Lo Shu Grid
    ctx.font = 'bold 34px sans-serif';
    ctx.fillStyle = '#FEF3C7';
    ctx.fillText('LO SHU GRID', 540, 620);

    LO_SHU_LAYOUT.forEach((row, r) => {
      row.forEach((digit, c) => {
        const x = 270 + c * 185;
        const y = 660 + r * 160;
        const count = numerology.loShuCounts[digit];
        ctx.fillStyle = count > 0 ? 'rgba(254, 243, 199, 0.22)' : 'rgba(255,255,255,0.06)';
        ctx.fillRect(x, y, 165, 140);
        ctx.strokeStyle = count > 0 ? '#FBBF24' : 'rgba(255,255,255,0.2)';
        ctx.lineWidth = 3;
        ctx.strokeRect(x, y, 165, 140);
        ctx.fillStyle = count > 0 ? '#FFFFFF' : 'rgba(255,255,255,0.35)';
        ctx.font = 'bold 54px sans-serif';
        ctx.fillText(count > 0 ? String(digit).repeat(Math.min(count, 4)) : `(${digit})`, x + 82, y + 88);
      });
    });

    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.font = '28px sans-serif';
    ctx.fillText(`Personal Year: ${numerology.personalYear}  |  Name Number: ${activeNameScore.reduced} (${activeNameScore.compound})`, 540, 1215);
    ctx.fillStyle = '#FEF3C7';
    ctx.font = '24px sans-serif';
    ctx.fillText(safeShare ? '100% Free & Private • Name hidden' : '100% Free & Private • DailyBodh Astro', 540, 1268);

    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = safeShare
      ? `dailybodh-numerology${lang === 'hi' ? '-hi' : ''}.png`
      : `dailybodh-numerology-${profile.name.trim().toLowerCase().replace(/\s+/g, '-') || 'profile'}.png`;
    a.click();
    onToast(lang === 'hi' ? 'न्यूमरोलॉजी कार्ड डाउनलोड हो गया!' : 'Numerology card downloaded!', 'good');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold flex items-center gap-2">
            <Hash className="w-6 h-6 text-[var(--accent)]" />
            {lang === 'hi' ? 'अंकशास्त्र व लो शु ग्रिड' : 'Numerology & Lo Shu Grid'}
          </h1>
          <p className="text-sm text-[var(--text-muted)] mt-1">
            {lang === 'hi'
              ? 'कैल्डियन व पाइथागोरस पद्धति, राज योग प्लेन, नाम सुधार व मोबाइल नंबर जाँच।'
              : 'Dual Chaldean & Pythagorean systems, Lo Shu Planes, Name Sandbox & Mobile/Vehicle Checker.'}
          </p>
        </div>
        <div className="flex flex-wrap gap-2 no-print">
          <button onClick={downloadStoryCard} className="btn-primary">
            <Download className="w-4 h-4" />
            {lang === 'hi' ? 'स्टोरी कार्ड' : 'Download Card'}
          </button>
          <button
            onClick={() =>
              onShareWhatsApp(
                `🔢 DailyBodh Numerology — ${safeShare ? (lang === 'hi' ? 'मैं' : 'Me') : profile.name}\nMulank: ${numerology.mulank} | Bhagyank: ${numerology.bhagyank} | Kua: ${numerology.kua}\nMissing: ${numerology.missingNumbers.join(', ') || 'None'}\nPersonal Year: ${numerology.personalYear}`
              )
            }
            className="btn-secondary"
          >
            <Share2 className="w-4 h-4" />
            {lang === 'hi' ? 'शेयर' : 'Share'}
          </button>
        </div>
      </div>

      {/* Core Numbers */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          { k: lang === 'hi' ? 'मूलांक (Driver)' : 'Mulank (Driver)', v: numerology.mulank },
          { k: lang === 'hi' ? 'भाग्यांक (Destiny)' : 'Bhagyank (Destiny)', v: numerology.bhagyank },
          { k: lang === 'hi' ? 'कुआ अंक' : 'Kua Number', v: numerology.kua },
          { k: lang === 'hi' ? 'व्यक्तिगत वर्ष' : 'Personal Year', v: numerology.personalYear },
          { k: lang === 'hi' ? 'व्यक्तिगत माह' : 'Personal Month', v: numerology.personalMonth },
          { k: lang === 'hi' ? 'व्यक्तिगत दिन' : 'Personal Day', v: numerology.personalDay },
        ].map((item) => (
          <div key={item.k} className="surface-card p-4 text-center">
            <div className="text-[11px] font-semibold text-[var(--text-muted)]">{item.k}</div>
            <div className="text-3xl font-extrabold text-[var(--accent)] mt-1">{item.v}</div>
          </div>
        ))}
      </div>

      {/* Lo Shu Grid + Planes */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="surface-card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-lg">{lang === 'hi' ? 'लो शु ग्रिड (3×3)' : 'Lo Shu Grid (3×3)'}</h2>
            <span className="text-xs font-semibold text-[var(--text-muted)]">{profile.date}</span>
          </div>
          <div className="grid grid-cols-3 gap-2.5 max-w-[340px] mx-auto">
            {LO_SHU_LAYOUT.flat().map((digit) => {
              const count = numerology.loShuCounts[digit];
              return (
                <div
                  key={digit}
                  className={`aspect-square rounded-2xl border-2 flex flex-col items-center justify-center transition ${
                    count > 0
                      ? 'bg-[var(--accent-soft)] border-[var(--accent)]'
                      : 'bg-[var(--bg-muted)] border-dashed border-[var(--border)] opacity-60'
                  }`}
                >
                  <span className={`text-2xl sm:text-3xl font-extrabold ${count > 0 ? 'text-[var(--accent)]' : 'text-[var(--text-muted)]'}`}>
                    {count > 0 ? String(digit).repeat(Math.min(count, 4)) : digit}
                  </span>
                  <span className="text-[10px] font-semibold text-[var(--text-muted)] mt-1">
                    {count > 0 ? `×${count}` : lang === 'hi' ? 'अनुपस्थित' : 'Missing'}
                  </span>
                </div>
              );
            })}
          </div>
          <p className="text-xs text-[var(--text-muted)] leading-relaxed text-center">
            {lang === 'hi' ? numerology.compatibilityNote.hi : numerology.compatibilityNote.en}
          </p>
        </div>

        <div className="surface-card p-5 space-y-3">
          <h2 className="font-bold text-lg">{lang === 'hi' ? 'योग व रेखाएँ (Arrows / Planes)' : 'Lo Shu Planes & Raj Yogs'}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {numerology.planes.map((plane) => (
              <div
                key={plane.name.en}
                className={`p-3 rounded-xl border text-xs ${
                  plane.present
                    ? 'bg-[var(--good-soft)] border-[var(--good)]/40'
                    : 'bg-[var(--bg-muted)] border-[var(--border)] opacity-65'
                }`}
              >
                <div className="font-bold flex items-center gap-1.5">
                  {plane.present && <CheckCircle2 className="w-3.5 h-3.5 text-[var(--good)]" />}
                  {lang === 'hi' ? plane.name.hi : plane.name.en}
                </div>
                <p className="text-[var(--text-muted)] mt-1">{lang === 'hi' ? plane.note.hi : plane.note.en}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Live Name Sandbox + Mobile/Vehicle Compatibility */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="surface-card p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-bold text-base">{lang === 'hi' ? 'नाम अंक सैंडबॉक्स' : 'Live Name Correction Sandbox'}</h2>
            <div className="flex gap-1.5">
              {(['chaldean', 'pythagorean'] as NumSystem[]).map((s) => (
                <button
                  key={s}
                  onClick={() => setSystem(s)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold border cursor-pointer capitalize ${
                    system === s ? 'bg-[var(--accent)] text-white border-[var(--accent)]' : 'border-[var(--border)]'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
          <input
            type="text"
            className="input-field"
            value={customName}
            onChange={(e) => setCustomName(e.target.value)}
            placeholder={lang === 'hi' ? 'कोई भी स्पेलिंग टेस्ट करें...' : 'Type any spelling to preview live score...'}
          />
          <div className="grid grid-cols-3 gap-2.5 text-center">
            <div className="surface-muted p-3">
              <div className="text-[11px] text-[var(--text-muted)]">{lang === 'hi' ? 'यौगिक (Total)' : 'Compound'}</div>
              <div className="text-xl font-bold">{activeNameScore.compound}</div>
            </div>
            <div className="surface-muted p-3">
              <div className="text-[11px] text-[var(--text-muted)]">{lang === 'hi' ? 'नामांक' : 'Reduced'}</div>
              <div className="text-xl font-bold text-[var(--accent)]">{activeNameScore.reduced}</div>
            </div>
            <div className="surface-muted p-3">
              <div className="text-[11px] text-[var(--text-muted)]">{lang === 'hi' ? 'आत्मा/स्वर' : 'Soul Urge'}</div>
              <div className="text-xl font-bold">{activeNameScore.vowelSum}</div>
            </div>
          </div>
        </div>

        <div className="surface-card p-5 space-y-4">
          <h2 className="font-bold text-base">
            {lang === 'hi' ? 'मोबाइल / वाहन / मकान नंबर जाँच' : 'Mobile / Vehicle / House Checker'}
          </h2>
          <input
            type="text"
            className="input-field"
            value={mobileInput}
            onChange={(e) => setMobileInput(e.target.value)}
            placeholder={lang === 'hi' ? 'उदा. 9876543210 या DL01AB1234' : 'e.g. 9876543210 or 402'}
          />
          <div
            className={`p-4 rounded-xl border ${
              mobileCompat.status === 'lucky'
                ? 'bg-[var(--good-soft)] border-[var(--good)]/40'
                : mobileCompat.status === 'challenging'
                ? 'bg-[var(--warn-soft)] border-[var(--warn)]/40'
                : 'bg-[var(--bg-muted)] border-[var(--border)]'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold uppercase">{mobileCompat.status}</span>
              <span className="font-bold">
                {mobileCompat.compound} → {mobileCompat.reduced}
              </span>
            </div>
            <p className="text-xs text-[var(--text-muted)] mt-1">
              {lang === 'hi' ? mobileCompat.note.hi : mobileCompat.note.en}
            </p>
          </div>
        </div>
      </div>

      {/* Missing Numbers Remedies */}
      {numerology.missingNumbers.length > 0 && (
        <div className="surface-card p-5 space-y-3">
          <h2 className="font-bold text-base">
            {lang === 'hi' ? 'अनुपस्थित अंक व सरल संतुलन उपाय' : 'Missing Lo Shu Numbers & Simple Balances'}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {numerology.missingNumbers.map((n) => {
              const info = NUMBER_MEANINGS[n];
              return (
                <div key={n} className="surface-muted p-4 space-y-1">
                  <div className="font-bold text-sm text-[var(--accent)]">
                    #{n} — {lang === 'hi' ? `${info.ruler.hi} (${info.keyword.hi})` : `${info.ruler.en} (${info.keyword.en})`}
                  </div>
                  <p className="text-xs text-[var(--text-muted)]">{lang === 'hi' ? info.remedy.hi : info.remedy.en}</p>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
