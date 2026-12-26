/* Reads the data files that already exist in the docs site.
 *
 * WHY THIS AND NOT A NEW ENGINE
 *   The docs site computes eclipses, transits, muhurat windows and the rest from JSON
 *   files that are already published. Writing a second engine in TypeScript would mean
 *   two implementations of the same rule - which is exactly how the Sade Sati bug
 *   happened. So this fetches the existing data instead.
 *
 * PATH
 *   The astro app is served at the repo root (/dailybodh/) and the docs site at
 *   /dailybodh/bodh/. So the data lives one directory across from the app's base.
 */
const BASE = (import.meta.env.BASE_URL || '/').replace(/\/$/, '');
const DOCS_DATA = `${BASE}/bodh/data`;

export interface Eclipse {
  date: string;
  time: string;
  lat: number;
  sep: number;
  central: boolean;
}

export interface EclipseFile {
  note: string;
  source: string;
  solar: Eclipse[];
  lunar: Eclipse[];
}

export async function fetchEclipses(): Promise<EclipseFile | null> {
  try {
    const r = await fetch(`${DOCS_DATA}/eclipses.json`);
    if (!r.ok) return null;
    return (await r.json()) as EclipseFile;
  } catch {
    return null;
  }
}

/* Convert the stored UTC time to IST and format dd/mm/yyyy hh:mm. */
export function toIST(date: string, time: string): string {
  const d = new Date(`${date}T${time}:00Z`);
  if (isNaN(d.getTime())) return '';
  const ist = new Date(d.getTime() + 5.5 * 3600 * 1000);
  const dd = String(ist.getUTCDate()).padStart(2, '0');
  const mm = String(ist.getUTCMonth() + 1).padStart(2, '0');
  const hh = String(ist.getUTCHours()).padStart(2, '0');
  const mi = String(ist.getUTCMinutes()).padStart(2, '0');
  return `${dd}/${mm}/${ist.getUTCFullYear()} ${hh}:${mi}`;
}

/* --- transits ------------------------------------------------------------ */

export interface Ephemeris {
  from: string;
  days: number;
  bodies: string[];
  lon: string;          // base64, 2 bytes per body per day, centidegrees
}

export async function fetchEphemeris(): Promise<Ephemeris | null> {
  try {
    const r = await fetch(`${DOCS_DATA}/ephemeris.json`);
    if (!r.ok) return null;
    return (await r.json()) as Ephemeris;
  } catch {
    return null;
  }
}

const SIGNS = ['Aries','Taurus','Gemini','Cancer','Leo','Virgo',
               'Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'];
export { SIGNS };

/* Decode one body's longitudes out of the packed string. */
export function decodeLongitudes(eph: Ephemeris, body: string): number[] {
  const j = eph.bodies.indexOf(body);
  if (j < 0) return [];
  const raw = atob(eph.lon);
  const n = eph.bodies.length;
  const out: number[] = [];
  for (let i = 0; i < eph.days; i++) {
    const k = (i * n + j) * 2;
    const lo = raw.charCodeAt(k) | (raw.charCodeAt(k + 1) << 8);
    out.push(lo / 100);
  }
  return out;
}

export interface Ingress { date: Date; from: string; to: string; }

/* Days where a planet's sign index steps. */
export function ingresses(lons: number[], start: Date, months: number): Ingress[] {
  const out: Ingress[] = [];
  const limit = months * 30.44;
  for (let i = 1; i < lons.length && i < limit; i++) {
    const a = Math.floor(lons[i - 1] / 30), b = Math.floor(lons[i] / 30);
    if (a !== b) {
      out.push({ date: new Date(start.getTime() + i * 86400000), from: SIGNS[a], to: SIGNS[b] });
    }
  }
  return out;
}
