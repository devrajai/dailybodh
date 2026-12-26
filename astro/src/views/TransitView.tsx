import { useEffect, useState } from 'react';
import { fetchEphemeris, decodeLongitudes, ingresses, type Ephemeris, type Ingress } from '../engines/data';

const ORDER = ['Saturn', 'Jupiter', 'Rahu', 'Mars', 'Venus', 'Mercury', 'Sun'];

export function TransitView({ lang }: { lang: string }) {
  const [data, setData] = useState<{ body: string; rows: Ingress[] }[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchEphemeris().then((eph) => {
      if (!eph) { setLoading(false); return; }
      const start = new Date(`${eph.from}T00:00:00Z`);
      const offset = Math.max(0, Math.floor((Date.now() - start.getTime()) / 86400000));
      const out: { body: string; rows: Ingress[] }[] = [];
      for (const body of ORDER) {
        const lons = decodeLongitudes(eph, body);
        if (!lons.length) continue;
        const rows = ingresses(lons.slice(offset), new Date(), 24).slice(0, 5);
        if (rows.length) out.push({ body, rows });
      }
      setData(out);
      setLoading(false);
    });
  }, []);

  const hi = lang === 'hi';
  if (loading) return <p className="text-sm text-[var(--text-muted)]">…</p>;
  if (!data.length) {
    return <div className="card p-4 text-sm text-[var(--text-muted)]">
      {hi ? 'राशि परिवर्तन डेटा लोड नहीं हो सका।' : 'Transit data could not be loaded.'}
    </div>;
  }

  return (
    <div className="card p-4">
      <h3 className="text-base font-bold mb-1">{hi ? 'आगामी राशि परिवर्तन' : 'Sign changes ahead'}</h3>
      <p className="text-xs text-[var(--text-muted)] mb-3">
        {hi
          ? 'अगले 24 महीनों में कौन सा ग्रह कब नई राशि में प्रवेश करेगा। तारीख दिन तक सही है, घंटा नहीं — ephemeris दैनिक है।'
          : 'When each planet enters a new sign, next 24 months. The date is exact to the day; the hour is not, because the ephemeris is daily.'}
      </p>
      {data.map(({ body, rows }) => (
        <div key={body} className="mb-3">
          <h4 className="text-sm font-bold mb-1">{body}</h4>
          <table className="w-full text-xs">
            <tbody>
              {rows.map((r) => {
                const d = r.date;
                const dd = String(d.getDate()).padStart(2, '0');
                const mm = String(d.getMonth() + 1).padStart(2, '0');
                return (
                  <tr key={dd + mm + d.getFullYear() + r.to} className="border-b border-[var(--border)]">
                    <td className="py-1.5 pr-2 whitespace-nowrap">{dd}/{mm}/{d.getFullYear()}</td>
                    <td className="py-1.5">{r.from} → <strong>{r.to}</strong></td>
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
  );
}
