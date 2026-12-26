import { useEffect, useState } from 'react';
import { Compass, RotateCcw, CheckCircle2, AlertTriangle } from 'lucide-react';
import type { Lang } from '../engines/types';
import {
  DEFAULT_VASTU_PLAN,
  ROOM_OPTIONS,
  VASTU_GRID,
  ZONE_META,
  evaluateVastu,
  type RoomType,
  type VastuZone,
} from '../engines/vastu';

export function VastuView({ lang, onToast }: { lang: Lang; onToast: (msg: string, tone?: 'good' | 'info' | 'warn') => void }) {
  const [plan, setPlan] = useState<Record<VastuZone, RoomType>>(DEFAULT_VASTU_PLAN);
  const [heading, setHeading] = useState(0);
  const [compassActive, setCompassActive] = useState(false);

  const evaluation = evaluateVastu(plan);

  useEffect(() => {
    if (!compassActive) return;
    const handler = (e: DeviceOrientationEvent) => {
      const ev = e as DeviceOrientationEvent & { webkitCompassHeading?: number };
      const deg = typeof ev.webkitCompassHeading === 'number'
        ? ev.webkitCompassHeading
        : typeof e.alpha === 'number'
        ? (360 - e.alpha) % 360
        : null;
      if (deg !== null) setHeading(Math.round(deg));
    };
    window.addEventListener('deviceorientation', handler, true);
    return () => window.removeEventListener('deviceorientation', handler, true);
  }, [compassActive]);

  const toggleLiveCompass = async () => {
    if (compassActive) {
      setCompassActive(false);
      return;
    }
    const devOri = window.DeviceOrientationEvent as unknown as { requestPermission?: () => Promise<string> } | undefined;
    if (!devOri) {
      onToast(lang === 'hi' ? 'सेंसर उपलब्ध नहीं — मैनुअल डायल उपयोग करें।' : 'Compass sensor unavailable — use the manual dial below.', 'warn');
      return;
    }
    try {
      if (typeof devOri.requestPermission === 'function') {
        const res = await devOri.requestPermission();
        if (res !== 'granted') {
          onToast(lang === 'hi' ? 'कम्पास अनुमति अस्वीकृत।' : 'Compass permission denied.', 'warn');
          return;
        }
      }
      setCompassActive(true);
      onToast(lang === 'hi' ? 'लाइव कम्पास सक्रिय!' : 'Live compass active!', 'good');
    } catch {
      onToast(lang === 'hi' ? 'मैनुअल डायल उपयोग करें।' : 'Use the manual dial on this device.', 'info');
    }
  };

  const directionLabel = (deg: number) => {
    const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
    return dirs[Math.round((((deg % 360) + 360) % 360) / 45) % 8];
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold flex items-center gap-2">
            <Compass className="w-6 h-6 text-[var(--accent)]" />
            {lang === 'hi' ? 'वास्तु शास्त्र प्लानर व कम्पास' : 'Vastu Shastra Planner & Compass'}
          </h1>
          <p className="text-sm text-[var(--text-muted)] mt-1">
            {lang === 'hi'
              ? '9-क्षेत्र वास्तु पुरुष मंडल में कमरे चुनें और बिना तोड़फोड़ (किराएदार अनुकूल) उपाय पाएं।'
              : 'Assign rooms inside the 9-zone mandala and get instant renter-friendly, no-demolition balance tips.'}
          </p>
        </div>
        <button onClick={() => setPlan(DEFAULT_VASTU_PLAN)} className="btn-secondary no-print">
          <RotateCcw className="w-4 h-4" />
          {lang === 'hi' ? 'आदर्श लेआउट' : 'Load Ideal Demo'}
        </button>
      </div>

      {/* Harmony Score + Compass */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="surface-card p-5 flex flex-col justify-between">
          <div>
            <div className="text-xs font-bold uppercase text-[var(--text-muted)]">
              {lang === 'hi' ? 'वास्तु सामंजस्य स्कोर' : 'Vastu Harmony Score'}
            </div>
            <div className="text-5xl font-extrabold text-[var(--accent)] mt-2">{evaluation.score}/100</div>
            <p className="text-sm text-[var(--text-muted)] mt-2 leading-relaxed">
              {lang === 'hi' ? evaluation.summary.hi : evaluation.summary.en}
            </p>
          </div>
          <div className="w-full h-3 rounded-full bg-[var(--bg-muted)] overflow-hidden mt-4">
            <div
              className="h-full transition-all duration-300"
              style={{
                width: `${evaluation.score}%`,
                background: evaluation.score >= 80 ? 'var(--good)' : evaluation.score >= 60 ? 'var(--accent)' : 'var(--bad)',
              }}
            />
          </div>
        </div>

        <div className="lg:col-span-2 surface-card p-5 flex flex-col sm:flex-row items-center gap-6">
          <div className="relative w-36 h-36 shrink-0 flex items-center justify-center rounded-full border-4 border-[var(--accent)]/40 bg-[var(--bg-muted)]">
            <div
              className="absolute inset-2 rounded-full transition-transform duration-150"
              style={{ transform: `rotate(${-heading}deg)` }}
            >
              <span className="absolute top-0 left-1/2 -translate-x-1/2 text-xs font-extrabold text-[var(--bad)]">N</span>
              <span className="absolute bottom-0 left-1/2 -translate-x-1/2 text-xs font-bold text-[var(--text-muted)]">S</span>
              <span className="absolute right-1 top-1/2 -translate-y-1/2 text-xs font-bold text-[var(--text-muted)]">E</span>
              <span className="absolute left-1 top-1/2 -translate-y-1/2 text-xs font-bold text-[var(--text-muted)]">W</span>
            </div>
            <div className="text-center">
              <div className="text-xl font-extrabold text-[var(--accent)]">{directionLabel(heading)}</div>
              <div className="text-[11px] font-mono text-[var(--text-muted)]">{heading}°</div>
            </div>
          </div>
          <div className="flex-1 space-y-3 w-full">
            <div className="font-bold text-base">
              {lang === 'hi' ? 'डिजिटल दिशा कम्पास' : 'Direction Compass'}
            </div>
            <input
              type="range"
              min={0}
              max={359}
              value={heading}
              onChange={(e) => setHeading(Number(e.target.value))}
              className="w-full accent-[var(--accent)]"
            />
            <div className="flex flex-wrap gap-2">
              <button onClick={toggleLiveCompass} className={compassActive ? 'btn-primary text-xs' : 'btn-secondary text-xs'}>
                <Compass className="w-3.5 h-3.5" />
                {compassActive
                  ? lang === 'hi' ? 'लाइव सेंसर रोकें' : 'Stop Live Sensor'
                  : lang === 'hi' ? 'फोन कम्पास चालू करें' : 'Enable Phone Compass'}
              </button>
              <span className="text-xs text-[var(--text-muted)] self-center">
                {lang === 'hi' ? 'या स्लाइडर घुमाकर दिशा सेट करें' : 'Or drag dial manually'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 3x3 Interactive Vastu Purusha Mandala */}
      <div className="surface-card p-5 space-y-4">
        <h2 className="font-bold text-lg">{lang === 'hi' ? '9-क्षेत्र वास्तु ग्रिड (उत्तर ऊपर)' : '9-Zone Vastu Grid (North at Top)'}</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {VASTU_GRID.map((zone) => {
            const meta = ZONE_META[zone];
            const report = evaluation.reports.find((r) => r.zone === zone)!;
            const borderCls =
              report.status === 'ideal'
                ? 'border-[var(--good)]/50 bg-[var(--good-soft)]/30'
                : report.status === 'remedy'
                ? 'border-[var(--bad)]/50 bg-[var(--bad-soft)]/30'
                : 'border-[var(--border)] bg-[var(--bg-muted)]/50';
            return (
              <div key={zone} className={`p-3.5 rounded-xl border-2 space-y-2 ${borderCls}`}>
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-bold text-sm">
                      {zone} • {lang === 'hi' ? meta.label.hi : meta.label.en}
                    </div>
                    <div className="text-[11px] text-[var(--text-muted)]">
                      {lang === 'hi' ? `${meta.sanskrit.hi} • ${meta.element.hi}` : `${meta.sanskrit.en} • ${meta.element.en}`}
                    </div>
                  </div>
                  {report.status === 'ideal' ? (
                    <CheckCircle2 className="w-4 h-4 text-[var(--good)] shrink-0" />
                  ) : report.status === 'remedy' ? (
                    <AlertTriangle className="w-4 h-4 text-[var(--bad)] shrink-0" />
                  ) : null}
                </div>
                <select
                  className="input-field text-xs py-1.5"
                  value={plan[zone]}
                  onChange={(e) => setPlan((prev) => ({ ...prev, [zone]: e.target.value as RoomType }))}
                >
                  {ROOM_OPTIONS.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.emoji} {lang === 'hi' ? r.label.hi : r.label.en}
                    </option>
                  ))}
                </select>
                <p className="text-[11px] leading-snug text-[var(--text-muted)]">
                  {lang === 'hi' ? report.remedy.hi : report.remedy.en}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
