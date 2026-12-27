import { describe, expect, it } from 'vitest';
import { calculateNumerology, reduceToSingle, checkNumberCompatibility } from './numerology';
import { CITIES } from './cities';
import {
  filterPlaceRows,
  findPlaceChunk,
  listPlaceStates,
  normalisePlaceQuery,
  type PlacesManifest,
} from './places';

describe('numerology engine', () => {
  it('reduces numbers with master-number support', () => {
    expect(reduceToSingle(1996)).toBe(7); // 1+9+9+6 = 25 -> 7
    expect(reduceToSingle(11, true)).toBe(11);
    expect(reduceToSingle(22, true)).toBe(22);
    expect(reduceToSingle(11, false)).toBe(2);
  });

  it('is deterministic for the same input', () => {
    const a = calculateNumerology('Asha Sharma', '1994-07-19', 'female');
    const b = calculateNumerology('Asha Sharma', '1994-07-19', 'female');
    expect(a).toEqual(b);
    expect(Array.isArray(a.missingNumbers)).toBe(true);
  });

  it('classifies a number against driver and conductor', () => {
    // 9+8+7+6+5 = 35 -> 8
    expect(checkNumberCompatibility('98765', 6, 8)).toMatchObject({ compound: 35, reduced: 8, status: 'lucky' });
    expect(checkNumberCompatibility('98765', 5, 6).status).toBe('neutral');
    expect(checkNumberCompatibility('98765', 1, 2).status).toBe('challenging');
    expect(checkNumberCompatibility('', 1, 2)).toMatchObject({ compound: 0, reduced: 0, status: 'neutral' });
  });
});

describe('place lookup helpers', () => {
  const manifest: PlacesManifest = {
    source: 'test',
    total: 6,
    states: {
      '36': {
        name: 'Uttar Pradesh',
        count: 4,
        chunks: [
          { p: 'va', f: 'up-va.json', n: 3 },
          { p: 'var', f: 'up-var.json', n: 2 },
        ],
      },
      '07': { name: 'Delhi', count: 1, chunks: [{ p: 'ne', f: 'dl-ne.json', n: 1 }] },
      '': { name: 'unknown', count: 1, chunks: [{ p: 'xx', f: 'x.json', n: 1 }] },
    },
  };

  it('lists Indian states alphabetically, skipping nameless buckets', () => {
    const states = listPlaceStates(manifest);
    expect(states.map((s) => s.name)).toEqual(['Delhi', 'Uttar Pradesh']);
    expect(listPlaceStates(null)).toEqual([]);
  });

  it('normalises queries and picks the longest prefix chunk', () => {
    expect(normalisePlaceQuery('Varanasi-221')).toBe('varanasi221');
    const up = listPlaceStates(manifest).find((s) => s.code === '36')!;
    expect(findPlaceChunk(up, 'Varanasi')?.f).toBe('up-var.json');
    expect(findPlaceChunk(up, 'Vapi')?.f).toBe('up-va.json');
    expect(findPlaceChunk(up, 'V')).toBeNull(); // too short
    expect(findPlaceChunk(up, 'zzzz')).toBeNull();
  });

  it('filters shard rows by case-insensitive substring with a limit', () => {
    const rows: Array<[string, number, number]> = [
      ['Varanasi', 25.3176, 82.9739],
      ['Vapi', 20.3893, 72.9106],
      ['Varanasi Cantonment', 25.33, 82.98],
      ['Mumbai', 19.076, 72.8777],
    ];
    const upState = { code: '36', name: 'Uttar Pradesh' };
    const hits = filterPlaceRows(rows, 'varanasi', upState, 10);
    expect(hits.map((h) => h.name)).toEqual(['Varanasi', 'Varanasi Cantonment']);
    expect(hits[0]).toMatchObject({ state: 'Uttar Pradesh', stateCode: '36', tzOffsetMin: 330 });
    expect(filterPlaceRows(rows, 'varanasi', upState, 1)).toHaveLength(1);
    expect(filterPlaceRows(rows, 'v', upState)).toHaveLength(0);
  });

  it('bundles main cities with valid coordinates and time zones', () => {
    expect(CITIES.length).toBeGreaterThan(30);
    for (const c of CITIES) {
      expect(Number.isFinite(c.lat) && Number.isFinite(c.lon)).toBe(true);
      expect(c.lat).toBeGreaterThanOrEqual(-90);
      expect(c.lat).toBeLessThanOrEqual(90);
      expect(c.lon).toBeGreaterThanOrEqual(-180);
      expect(c.lon).toBeLessThanOrEqual(180);
      expect(c.tzOffsetMin).toBeGreaterThanOrEqual(-720);
      expect(c.tzOffsetMin).toBeLessThanOrEqual(840);
    }
    const delhi = CITIES.find((c) => c.name === 'New Delhi')!;
    expect(delhi).toMatchObject({ lat: 28.6139, lon: 77.209, tzOffsetMin: 330 });
  });
});
