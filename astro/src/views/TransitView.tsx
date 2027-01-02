import { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, Info, Sparkles } from 'lucide-react';
import { decodeLongitudes, fetchEphemeris, ingresses, type Ephemeris, type Ingress } from '../engines/data';
import {
  TRANSIT_BODIES,
  TRANSIT_SIGNS_EN,
  TRANSIT_SIGNS_HI,
  analyzePersonalTransit,
  type PersonalTransitAlert,
} from '../engines/transit';
import type { BirthProfile, Lang } from '../engines/types';
import type { KundaliData } from '../engines/vedic';

const ORDER = ['Saturn', 'Jupiter', 'Rahu', 'Mars', 'Venus', 'Mercury', 'Sun'];

const BODY_HI: Record<string, string> = {
  Saturn: 'शनि',
  Jupiter: 'गुरु',
  Rahu: 'राहु',
  Ketu: 'केतु',
  Mars: 'मंगल',
  Venus: 'शुक्र',
  Mercury: 'बुध',
  Sun: 'सूर्य',
};

const bodyLabel = (body: string, hi: boolean) => (hi ? BODY_HI[body] || body : body);

function toneClass(tone: PersonalTransitAlert['tone']): string {
  if (tone === 'positive') return 'border-[var(--good)] bg-[var(--good-soft)]/40';
  if (tone === 'caution') return 'border-[var(--warn)] bg-[var(--warn-soft)]/50';
  if (tone === 'info') return 'border-[var(--indigo)] bg-[var(--indigo-soft)]/50';
  return 'border-[var(--border)] bg-[var(--bg-muted)]';
}

function ToneIcon({ tone }: { tone: PersonalTransitAlert['tone'] }) {
  if (tone === 'positive') return <Sparkles className="w-4 h-4 text-[var(--good)] shrink-0 mt-0.5" />;
  if (tone === 'caution') return <AlertTriangle className="w-4 h-4 text-[var(--warn)] shrink-0 mt-0.5" />;
  return <Info className="w-4 h-4 text-[var(--indigo)] shrink-0 mt-0.5" />;
}

interface TransitViewProps {
  lang: Lang | string;
  profile?: BirthProfile;
  kundali?: KundaliData;
}

export function TransitView({ lang, profile, kundali }: TransitViewProps) {
  const [eph, setEph] = useState<Ephemeris | null>(null);
  const [loading, setLoading] = useState(true);
  const hi = lang === 'hi';

  useEffect(() => {
    let alive = true;
    fetchEphemeris().then((data) => {
      if (!alive) return;
      setEph(data);
      setLoading(false);
    });
    return () => {
      alive = false;
    };
  }, []);

  // Upcoming sign-change table (existing behaviour, using the daily ephemeris).
  const ingressRows = useMemo(() => {
    if (!eph) return [] as { body: string; rows: Ingress[] }[];
    const start = new Date(`${eph.from}T00:00:00Z`);
    const offset = Math.max(0, Math.floor((Date.now() - start.getTime()) / 86400000));
    const out: { body: string; rows: Ingress[] }[] = [];
    for (const body of ORDER) {
      const lons = decodeLongitudes(eph, body);
      if (!lons.length) continue;
      const rows = ingresses(lons.slice(offset), new Date(), 24).slice(0, 5);
      if (rows.length) out.push({ body, rows });
    }
    return out;
  }, [eph]);

  // Personalised Gochar from the natal Moon and Lagna.
  const personal = useMemo(() => {
    if (!eph || !kundali) return null;
    const lons: Record<string, number[]> = {};
    for (const body of TRANSIT_BODIES) lons[body] = decodeLongitudes(eph, body);
    return analyzePersonalTransit({
      from: eph.from,
      lons,
      now: new Date(),
      moonRashi: kundali.moonRashi,
      lagnaRashi: kundali.lagnaRashi,
    });
  }, [eph, kundali]);

  if (loading) return <p className="text-sm text-[var(--text-muted)]">…</p>;
  if (!eph || !ingressRows.length) {
    return (
      <div className="card p-4 text-sm text-[var(--text-muted)]">
        {hi ? 'राशि परिवर्तन डेटा लोड नहीं हो सका।' : 'Transit data could not be loaded.'}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {personal && kundali && (
        <div className="card p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h2 className="text-base font-bold flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[var(--accent)]" />
                {hi ? 'आपके लिए व्यक्तिगत गोचर' : 'Personalised Transits for You'}
                {profile && <span className="text-[var(--text-muted)] font-semibold">— {profile.name}</span>}
              </h2>
              <p className="text-xs text-[var(--text-muted)] mt-1 leading-relaxed">
                {hi
                  ? `जन्म चंद्र राशि ${TRANSIT_SIGNS_HI[kundali.moonRashi]} व लग्न ${TRANSIT_SIGNS_HI[kundali.lagnaRashi]} के आधार पर शनि, गुरु व राहु-केतु का गोचर। पारंपरिक मार्गदर्शन — भय का कारण नहीं।`
                  : `Saturn, Jupiter and the Rahu–Ketu axis read from your natal Moon (${TRANSIT_SIGNS_EN[kundali.moonRashi]}) and Lagna (${TRANSIT_SIGNS_EN[kundali.lagnaRashi]}). Traditional guidance — not a reason for fear.`}
              </p>
            </div>
            <span className="text-[10px] font-bold uppercase tracking-wide px-2 py-1 rounded-full bg-[var(--accent-soft)] text-[var(--accent)]">
              {hi ? 'साढ़े साती व गोचर' : 'Sade Sati & Gochar'}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {personal.alerts.map((alert) => (
              <div key={alert.id} className={`p-4 rounded-xl border ${toneClass(alert.tone)}`}>
                <div className="flex items-start gap-2.5">
                  <ToneIcon tone={alert.tone} />
                  <div className="min-w-0">
                    <h3 className="font-bold text-sm leading-snug">{hi ? alert.title.hi : alert.title.en}</h3>
                    <p className="text-xs text-[var(--text-muted)] leading-relaxed mt-1">
                      {hi ? alert.detail.hi : alert.detail.en}
                    </p>
                    {alert.timing && (
                      <p className="text-[11px] text-[var(--text-muted)] mt-2 font-medium">
                        {hi ? alert.timing.hi : alert.timing.en}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {personal.snapshots.length > 0 && (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-[var(--bg-muted)] text-[var(--text-muted)] uppercase text-[10px]">
                  <tr>
                    <th className="px-3 py-2">{hi ? 'ग्रह' : 'Planet'}</th>
                    <th className="px-3 py-2">{hi ? 'वर्तमान राशि' : 'Current sign'}</th>
                    <th className="px-3 py-2">{hi ? 'चंद्र से भाव' : 'House from Moon'}</th>
                    <th className="px-3 py-2">{hi ? 'लग्न से भाव' : 'House from Lagna'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border)]">
                  {personal.snapshots.map((row) => (
                    <tr key={row.body}>
                      <td className="px-3 py-1.5 font-semibold">{bodyLabel(row.body, hi)}</td>
                      <td className="px-3 py-1.5">
                        {hi ? TRANSIT_SIGNS_HI[row.sign] : TRANSIT_SIGNS_EN[row.sign]}
                      </td>
                      <td className="px-3 py-1.5">{row.houseFromMoon}</td>
                      <td className="px-3 py-1.5">{row.houseFromLagna}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      <div className="card p-4">
        <h3 className="text-base font-bold mb-1">{hi ? 'आगामी राशि परिवर्तन' : 'Sign changes ahead'}</h3>
        <p className="text-xs text-[var(--text-muted)] mb-3">
          {hi
            ? 'अगले 24 महीनों में कौन सा ग्रह कब नई राशि में प्रवेश करेगा। तारीख दिन तक सही है, घंटा नहीं — ephemeris दैनिक है।'
            : 'When each planet enters a new sign, next 24 months. The date is exact to the day; the hour is not, because the ephemeris is daily.'}
        </p>
        {ingressRows.map(({ body, rows }) => (
          <div key={body} className="mb-3">
            <h4 className="text-sm font-bold mb-1">{bodyLabel(body, hi)}</h4>
            <table className="w-full text-xs">
              <tbody>
                {rows.map((r) => {
                  const d = r.date;
                  const dd = String(d.getDate()).padStart(2, '0');
                  const mm = String(d.getMonth() + 1).padStart(2, '0');
                  const sign = (name: string) => {
                    const idx = TRANSIT_SIGNS_EN.indexOf(name);
                    return hi && idx >= 0 ? TRANSIT_SIGNS_HI[idx] : name;
                  };
                  return (
                    <tr key={dd + mm + d.getFullYear() + r.to} className="border-b border-[var(--border)]">
                      <td className="py-1.5 pr-2 whitespace-nowrap">{dd}/{mm}/{String(d.getFullYear()).slice(-2)}</td>
                      <td className="py-1.5">{sign(r.from)} → <strong>{sign(r.to)}</strong></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ))}
        <p className="mt-2 text-[11px] text-[var(--text-muted)] leading-relaxed p-2 rounded-lg bg-[var(--bg-muted)]">
          {hi
            ? 'राहु उलटी दिशा में चलता है, इसलिए उसकी तारीखें उलटी पढ़ी जाती हैं। यह खगोल है, भविष्यवाणी नहीं।'
            : 'Rahu moves backwards through the signs, so its dates read right to left. This is astronomy, not a forecast.'}
        </p>
      </div>
    </div>
  );
}
