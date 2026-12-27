// Town / village lookup built on the 558,000-place GeoNames gazetteer
// (CC BY 4.0) that the legacy Daily Bodh site already ships under
// `docs/data/places/`. In production that folder is published at
// `${BASE}bodh/data/places/`, so the React app can lazy-load one small shard
// per search without bundling 19 MB and without any API call.
import type { Lang } from './types';

export interface PlaceChunkRef {
  p: string; // normalised name prefix
  f: string; // shard file name
  n: number; // row count
}

export interface PlacesState {
  code: string;
  name: string;
  count: number;
  chunks: PlaceChunkRef[];
}

export interface PlacesManifest {
  source?: string;
  total?: number;
  states: Record<string, { name: string; count: number; chunks: PlaceChunkRef[] }>;
}

export interface PlaceHit {
  name: string;
  lat: number;
  lon: number;
  state: string;
  stateCode: string;
  tzOffsetMin: number;
}

export const INDIA_TZ_OFFSET_MIN = 330;

const placesBase = () => `${import.meta.env.BASE_URL}bodh/data/places/`;

let manifestPromise: Promise<PlacesManifest | null> | null = null;
const chunkCache = new Map<string, Promise<Array<[string, number, number]> | null>>();

export function loadPlacesManifest(): Promise<PlacesManifest | null> {
  if (!manifestPromise) {
    manifestPromise = fetch(`${placesBase()}manifest.json`)
      .then((res) => (res.ok ? (res.json() as Promise<PlacesManifest>) : null))
      .catch(() => null)
      .then((m) => {
        if (!m || !m.states) {
          manifestPromise = null; // allow a retry when back online
          return null;
        }
        return m;
      });
  }
  return manifestPromise;
}

/** Indian states & UTs that have a usable place directory, A→Z. */
export function listPlaceStates(manifest: PlacesManifest | null): PlacesState[] {
  if (!manifest) return [];
  return Object.entries(manifest.states)
    .filter(([code, s]) => code !== '' && code !== '00' && !/^\d+$/.test(s.name) && s.count > 0 && s.chunks.length > 0)
    .map(([code, s]) => ({ code, name: s.name, count: s.count, chunks: s.chunks }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

export function normalisePlaceQuery(query: string): string {
  return query.toLowerCase().replace(/[^a-z0-9]/g, '');
}

/** Longest matching prefix chunk for a state (same scheme as the legacy site). */
export function findPlaceChunk(state: PlacesState, query: string): PlaceChunkRef | null {
  const q = normalisePlaceQuery(query);
  if (q.length < 2) return null;
  const byPrefix = new Map<string, PlaceChunkRef>();
  for (const chunk of state.chunks) byPrefix.set(chunk.p, chunk);
  for (let len = Math.min(4, q.length); len >= 1; len--) {
    const hit = byPrefix.get(q.slice(0, len));
    if (hit) return hit;
  }
  return null;
}

function loadChunk(file: string): Promise<Array<[string, number, number]> | null> {
  const cached = chunkCache.get(file);
  if (cached) return cached;
  const promise = fetch(`${placesBase()}${file}`)
    .then((res) => (res.ok ? (res.json() as Promise<Array<[string, number, number]>>) : null))
    .catch(() => null)
    .then((rows) => {
      if (!rows) {
        chunkCache.delete(file);
        return null;
      }
      return rows;
    });
  chunkCache.set(file, promise);
  return promise;
}

/** Filter the loaded shard in memory (case-insensitive substring, max `limit`). */
export function filterPlaceRows(
  rows: Array<[string, number, number]>,
  query: string,
  state: { code: string; name: string },
  limit = 20
): PlaceHit[] {
  const q = query.trim().toLowerCase();
  if (q.length < 2) return [];
  const hits: PlaceHit[] = [];
  for (const row of rows) {
    const name = row[0];
    if (!name || typeof row[1] !== 'number' || typeof row[2] !== 'number') continue;
    if (name.toLowerCase().includes(q)) {
      hits.push({
        name,
        lat: row[1],
        lon: row[2],
        state: state.name,
        stateCode: state.code,
        tzOffsetMin: INDIA_TZ_OFFSET_MIN,
      });
      if (hits.length >= limit) break;
    }
  }
  return hits;
}

/** Search one state's shards for towns/villages matching `query`. */
export async function searchPlaces(
  manifest: PlacesManifest | null,
  stateCode: string,
  query: string,
  limit = 20
): Promise<PlaceHit[]> {
  if (!manifest) return [];
  const states = listPlaceStates(manifest);
  const state = states.find((s) => s.code === stateCode);
  if (!state || query.trim().length < 2) return [];
  const chunk = findPlaceChunk(state, query);
  if (!chunk) return [];
  const rows = await loadChunk(chunk.f);
  if (!rows) return [];
  return filterPlaceRows(rows, query, state, limit);
}

export function placeSearchHint(lang: Lang): string {
  return lang === 'hi'
    ? 'भारत के 5.5 लाख+ गाँव/कस्बों में से खोजें — GeoNames (CC BY 4.0)'
    : 'Search any of India’s 5.5 lakh+ towns & villages — GeoNames (CC BY 4.0)';
}
