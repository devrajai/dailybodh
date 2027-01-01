import { describe, expect, it } from 'vitest';
import { KAALSARP_TYPES, analyzeLalKitab, detectKaalsarp, type KaalsarpPlanet } from './lalkitab';
import type { PlanetKey } from './types';
import type { KundaliData } from './vedic';

const CLASSICAL: PlanetKey[] = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'];

function axisChart(rahuHouse: number, side: 'rahu' | 'ketu'): KaalsarpPlanet[] {
  const ketuHouse = ((rahuHouse + 5) % 12) + 1;
  const start = side === 'rahu' ? 15 : 195;
  const classical: KaalsarpPlanet[] = CLASSICAL.map((planet, i) => ({
    planet,
    siderealLon: start + i * 10, // 15..75 (Rahu side) or 195..255 (Ketu side)
    house: ((rahuHouse - 1 + (i % 12)) % 12) + 1,
  }));
  return [
    { planet: 'Rahu', siderealLon: 0, house: rahuHouse },
    ...classical,
    { planet: 'Ketu', siderealLon: 180, house: ketuHouse },
  ];
}

describe('Kaalsarp Yoga detection', () => {
  it('detects the full yoga when all 7 classical planets lie on one side of the Rahu–Ketu axis', () => {
    const rahuSide = detectKaalsarp(axisChart(1, 'rahu'));
    expect(rahuSide.present).toBe(true);
    expect(rahuSide.partial).toBe(false);
    expect(rahuSide.side).toBe('rahu-to-ketu');
    expect(rahuSide.rahuSideCount).toBe(7);
    expect(rahuSide.ketuSideCount).toBe(0);
    expect(rahuSide.type?.id).toBe('anant');
    expect(rahuSide.rahuHouse).toBe(1);
    expect(rahuSide.ketuHouse).toBe(7);
    expect(rahuSide.note.en).toContain('Anant');
    expect(rahuSide.outside).toEqual([]);

    const ketuSide = detectKaalsarp(axisChart(5, 'ketu'));
    expect(ketuSide.present).toBe(true);
    expect(ketuSide.side).toBe('ketu-to-rahu');
    expect(ketuSide.rahuSideCount).toBe(0);
    expect(ketuSide.ketuSideCount).toBe(7);
    expect(ketuSide.type?.id).toBe('padam');
    expect(ketuSide.rahuHouse).toBe(5);
    expect(ketuSide.ketuHouse).toBe(11);
  });

  it('maps Rahu’s house to all 12 traditional names with the opposite Ketu house', () => {
    expect(KAALSARP_TYPES.map((t) => t.id)).toEqual([
      'anant',
      'kulik',
      'vasuki',
      'shankhpal',
      'padam',
      'mahapadam',
      'takshak',
      'karkotak',
      'shankhchood',
      'ghatak',
      'vishdhar',
      'sheshnaag',
    ]);
    for (let rahuHouse = 1; rahuHouse <= 12; rahuHouse++) {
      const res = detectKaalsarp(axisChart(rahuHouse, 'rahu'));
      const expectedKetu = ((rahuHouse + 5) % 12) + 1;
      expect(res.present).toBe(true);
      expect(res.type?.rahuHouse).toBe(rahuHouse);
      expect(res.type?.ketuHouse).toBe(expectedKetu);
      expect(res.rahuHouse).toBe(rahuHouse);
      expect(res.ketuHouse).toBe(expectedKetu);
      expect(res.type?.effects.en.length).toBeGreaterThan(20);
      expect(res.type?.effects.hi.length).toBeGreaterThan(20);
      expect(res.type?.remedy.en.length).toBeGreaterThan(20);
      expect(res.type?.remedy.hi.length).toBeGreaterThan(20);
    }
  });

  it('does not form the yoga when planets are split across both sides', () => {
    const planets: KaalsarpPlanet[] = [
      { planet: 'Rahu', siderealLon: 0, house: 2 },
      { planet: 'Ketu', siderealLon: 180, house: 8 },
      { planet: 'Sun', siderealLon: 20, house: 3 },
      { planet: 'Moon', siderealLon: 40, house: 4 },
      { planet: 'Mars', siderealLon: 60, house: 5 },
      { planet: 'Mercury', siderealLon: 80, house: 6 },
      { planet: 'Jupiter', siderealLon: 200, house: 7 },
      { planet: 'Venus', siderealLon: 220, house: 9 },
      { planet: 'Saturn', siderealLon: 240, house: 10 },
    ];
    const res = detectKaalsarp(planets);
    expect(res.present).toBe(false);
    expect(res.partial).toBe(false);
    expect(res.type).toBeNull();
    expect(res.side).toBe('split');
    expect(res.rahuSideCount).toBe(4);
    expect(res.ketuSideCount).toBe(3);
    expect(res.outside).toEqual(['Jupiter', 'Venus', 'Saturn']);
    expect(res.note.en).toContain('not formed');
    expect(res.note.hi).toContain('नहीं बनता');
  });

  it('flags a 6-of-7 near miss as partial only (never as the full yoga)', () => {
    const planets: KaalsarpPlanet[] = [
      { planet: 'Rahu', siderealLon: 0, house: 3 },
      { planet: 'Ketu', siderealLon: 180, house: 9 },
      { planet: 'Sun', siderealLon: 20, house: 4 },
      { planet: 'Moon', siderealLon: 40, house: 5 },
      { planet: 'Mars', siderealLon: 60, house: 6 },
      { planet: 'Mercury', siderealLon: 80, house: 7 },
      { planet: 'Jupiter', siderealLon: 100, house: 8 },
      { planet: 'Venus', siderealLon: 120, house: 10 },
      { planet: 'Saturn', siderealLon: 250, house: 11 },
    ];
    const res = detectKaalsarp(planets);
    expect(res.present).toBe(false);
    expect(res.partial).toBe(true);
    expect(res.type).toBeNull();
    expect(res.rahuSideCount).toBe(6);
    expect(res.ketuSideCount).toBe(1);
    expect(res.outside).toEqual(['Saturn']);
    expect(res.note.en).toContain('Ardha');
    expect(res.note.hi).toContain('अर्ध');
  });

  it('handles the Rahu/Ketu axis crossing 0° Aries correctly', () => {
    // Rahu at 350°, Ketu at 170°: the Rahu→Ketu arc runs 350°→360°→170°.
    const planets: KaalsarpPlanet[] = [
      { planet: 'Rahu', siderealLon: 350, house: 12 },
      { planet: 'Ketu', siderealLon: 170, house: 6 },
      { planet: 'Sun', siderealLon: 355, house: 12 },
      { planet: 'Moon', siderealLon: 10, house: 1 },
      { planet: 'Mars', siderealLon: 40, house: 2 },
      { planet: 'Mercury', siderealLon: 80, house: 3 },
      { planet: 'Jupiter', siderealLon: 110, house: 4 },
      { planet: 'Venus', siderealLon: 140, house: 5 },
      { planet: 'Saturn', siderealLon: 160, house: 6 },
    ];
    const res = detectKaalsarp(planets);
    expect(res.present).toBe(true);
    expect(res.side).toBe('rahu-to-ketu');
    expect(res.type?.id).toBe('sheshnaag');
  });

  it('returns a safe empty result when Rahu/Ketu are missing', () => {
    const res = detectKaalsarp([]);
    expect(res.present).toBe(false);
    expect(res.partial).toBe(false);
    expect(res.type).toBeNull();
    expect(res.rahuHouse).toBe(0);
    expect(res.note.en).toContain('unavailable');
  });

  it('is included in analyzeLalKitab with rows for every input planet', () => {
    const planets = axisChart(4, 'rahu');
    const kundali = { planets } as unknown as KundaliData;
    const analysis = analyzeLalKitab(kundali, '1996-08-15');
    expect(analysis.rows).toHaveLength(9);
    expect(analysis.kaalSarp.present).toBe(true);
    expect(analysis.kaalSarp.type?.id).toBe('shankhpal');
    expect(analysis.age).toBeGreaterThan(1);
  });
});
