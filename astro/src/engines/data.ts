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
