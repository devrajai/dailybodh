import { useEffect, useState } from 'react';
import { fetchEclipses, toIST, type EclipseFile } from '../engines/data';

export function EclipseView({ lang }: { lang: string }) {
  const [data, setData] = useState<EclipseFile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchEclipses().then((d) => { setData(d); setLoading(false); });
  }, []);

  const hi = lang === 'hi';

  if (loading) return <p className="text-sm text-[var(--text-muted)]">…</p>;
  if (!data) {
    return (
      <div className="card p-4 text-sm text-[var(--text-muted)]">
        {hi ? 'ग्रहण डेटा लोड नहीं हो सका।' : 'Eclipse data could not be loaded.'}
      </div>
    );
  }

  const now = new Date();
  const ahead = (list: typeof data.solar) => list.filter((e) => new Date(e.date) >= now).slice(0, 8);

  const table = (rows: typeof data.solar, label: string) => (
    <div>
      <h4 className="text-sm font-bold mt-4 mb-2">{label}</h4>
      {rows.length === 0 ? (
        <p className="text-xs text-[var(--text-muted)]">
          {hi ? 'इस अवधि में कोई नहीं।' : 'None in the computed range.'}
        </p>
      ) : (
        <table className="w-full text-xs">
          <tbody>
            {rows.map((e) => (
              <tr key={e.date + e.time} className="border-b border-[var(--border)]">
                <td className="py-1.5 pr-2 whitespace-nowrap">{toIST(e.date, e.time)} IST</td>
                <td className="py-1.5 pr-2">{e.central ? (hi ? 'केंद्रीय' : 'Central') : (hi ? 'आंशिक' : 'Partial')}</td>
                <td className="py-1.5 text-right text-[var(--text-muted)]">{e.lat > 0 ? '+' : ''}{e.lat}°</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );

  return (
    <div className="card p-4">
      <h3 className="text-base font-bold mb-1">{hi ? 'आगामी ग्रहण' : 'Eclipses ahead'}</h3>
      <p className="text-xs text-[var(--text-muted)] mb-3">
        {hi
          ? 'JPL DE421 से गणना। समय IST में। अक्षांश चंद्रमा का क्रांतिवृत्तीय अक्षांश है — शून्य के जितना करीब, ग्रहण उतना केंद्रीय।'
          : 'Computed from JPL DE421. Times in IST. Latitude is the Moon’s ecliptic latitude at alignment — the closer to zero, the more central the event.'}
      </p>
      {table(ahead(data.solar), hi ? 'सूर्य ग्रहण' : 'Solar')}
      {table(ahead(data.lunar), hi ? 'चंद्र ग्रहण' : 'Lunar')}
      <p className="mt-4 text-[11px] text-[var(--text-muted)] leading-relaxed p-2 rounded-lg bg-[var(--bg-muted)]">
        {hi
          ? '"केंद्रीय" का अर्थ है कि संरेखण ज्यामितीय रूप से करीब है — यह नहीं कि वह आपके शहर से दिखेगा।'
          : '"Central" here means the alignment is geometrically close, not that the eclipse is visible from your city.'}
      </p>
    </div>
  );
}
