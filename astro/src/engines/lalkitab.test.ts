import { describe, expect, it } from 'vitest';
import {
  KAALSARP_TYPES,
  LK_HOUSE_THEMES,
  LK_PLANET_ORDER,
  YUTI_MEANINGS,
  analyzeLalKitab,
  detectKaalsarp,
  detectYutis,
  yutiKey,
  type KaalsarpPlanet,
} from './lalkitab';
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

function chartWith(houses: Partial<Record<PlanetKey, number>>): KundaliData {
  const planets = LK_PLANET_ORDER.filter((p) => houses[p] !== undefined).map((planet) => ({
    planet,
    house: houses[planet] as number,
    siderealLon: 0,
    rashi: 0,
    d9Rashi: 0,
  }));
  return { planets } as unknown as KundaliData;
}

describe('Lal Kitab Yuti (conjunctions)', () => {
  it('has an original bilingual reading for all 36 planet pairs', () => {
    let pairs = 0;
    for (let i = 0; i < LK_PLANET_ORDER.length; i++) {
      for (let j = i + 1; j < LK_PLANET_ORDER.length; j++) {
        const key = yutiKey(LK_PLANET_ORDER[i], LK_PLANET_ORDER[j]);
        const meaning = YUTI_MEANINGS[key];
        expect(meaning, key).toBeTruthy();
        expect(meaning.en.length).toBeGreaterThan(30);
        expect(meaning.hi.length).toBeGreaterThan(20);
        pairs++;
      }
    }
    expect(pairs).toBe(36);
    expect(Object.keys(YUTI_MEANINGS)).toHaveLength(36);
  });

  it('groups planets by house and emits one reading per pair', () => {
    const yutis = detectYutis([
      { planet: 'Jupiter', house: 2 },
      { planet: 'Venus', house: 2 },
      { planet: 'Rahu', house: 2 },
      { planet: 'Saturn', house: 7 },
      { planet: 'Mars', house: 7 },
      { planet: 'Moon', house: 4 },
    ]);
    expect(yutis).toHaveLength(2);
    expect(yutis[0].house).toBe(2);
    expect(yutis[0].planets).toEqual(['Jupiter', 'Venus', 'Rahu']);
    expect(yutis[0].pairs.map((p) => p.planets.join('+'))).toEqual([
      'Jupiter+Venus',
      'Jupiter+Rahu',
      'Venus+Rahu',
    ]);
    expect(yutis[1].house).toBe(7);
    expect(yutis[1].pairs).toHaveLength(1);
    expect(yutis[1].pairs[0].meaning.en).toMatch(/endurance|hard work/i);
  });

  it('returns no yutis when every planet sits alone, and exposes yutis on the analysis', () => {
    expect(
      detectYutis([
        { planet: 'Sun', house: 1 },
        { planet: 'Moon', house: 2 },
      ])
    ).toEqual([]);

    const analysis = analyzeLalKitab(chartWith({ Jupiter: 2, Venus: 2, Moon: 4, Ketu: 4 }), '1996-08-15');
    expect(analysis.yutis.map((y) => y.house)).toEqual([2, 4]);
    expect(analysis.yutis[0].pairs[0].meaning.en.length).toBeGreaterThan(30);
  });
});

describe('Lal Kitab Varshphal', () => {
  it('computes the running year, year lord, theme and next three years', () => {
    const analysis = analyzeLalKitab(
      chartWith({ Sun: 1, Moon: 2, Mars: 3, Mercury: 4, Jupiter: 5, Venus: 5, Saturn: 7, Rahu: 8, Ketu: 9 }),
      '1996-08-15'
    );
    const v = analysis.varshphal;
    const expectedAge = new Date().getFullYear() - 1996 + 1;
    expect(v.age).toBe(expectedAge);
    expect(v.age).toBe(analysis.age);
    expect(v.yearHouse).toBe(((expectedAge - 1) % 12) + 1);
    expect(v.houseTheme.en).toBe(LK_HOUSE_THEMES[v.yearHouse].en);
    expect(v.houseTheme.hi.length).toBeGreaterThan(4);
    expect(v.occupants).toEqual(analysis.houseOccupants[v.yearHouse]);
    if (v.occupants.length > 0) {
      expect(v.yearLordSource).toBe('occupant');
      expect(v.occupants).toContain(v.yearLord);
      expect(v.yearLordStatus).toBe(analysis.rows.find((r) => r.planet === v.yearLord)?.status);
    } else {
      expect(v.yearLordSource).toBe('house-ruler');
    }
    expect(v.guidance.en.length).toBeGreaterThan(40);
    expect(v.guidance.hi.length).toBeGreaterThan(30);
    expect(v.nextYears).toHaveLength(3);
    v.nextYears.forEach((yr, i) => {
      expect(yr.age).toBe(v.age + i + 1);
      expect(yr.house).toBe(((yr.age - 1) % 12) + 1);
      expect(yr.theme.en).toBe(LK_HOUSE_THEMES[yr.house].en);
    });
  });

  it('uses the fixed-house ruler when the year house is empty', () => {
    // 9 planets across 9 houses; the year house may still be occupied, so pick
    // a birth year where the running house is guaranteed empty.
    const occupied = new Set([1, 2, 3, 4, 5, 6, 7, 8, 9]);
    const emptyHouse = [10, 11, 12].find((h) => !occupied.has(h)) as number;
    const ageForEmpty = emptyHouse; // ((age - 1) % 12) + 1 === emptyHouse when age === emptyHouse
    const birthYear = new Date().getFullYear() + 1 - ageForEmpty;
    const analysis = analyzeLalKitab(
      chartWith({ Sun: 1, Moon: 2, Mars: 3, Mercury: 4, Jupiter: 5, Venus: 6, Saturn: 7, Rahu: 8, Ketu: 9 }),
      `${String(birthYear).padStart(4, '0')}-01-01`
    );
    expect(analysis.varshphal.age).toBe(ageForEmpty);
    expect(analysis.varshphal.yearHouse).toBe(emptyHouse);
    expect(analysis.varshphal.occupants).toEqual([]);
    expect(analysis.varshphal.yearLordSource).toBe('house-ruler');
    expect(analysis.varshphal.yearLord).toBeTruthy();
    expect(analysis.varshphal.guidance.en).toContain('No natal planet');
  });
});

describe('Lal Kitab Rin (karmic debt) indicators', () => {
  it('flags all four classical conjunction-based indicators', () => {
    const chart = chartWith({
      Jupiter: 2,
      Venus: 2,
      Sun: 2,
      Moon: 2,
      Ketu: 2,
      Saturn: 2,
      Mars: 2,
      Rahu: 8,
      Mercury: 4,
    });
    const names = analyzeLalKitab(chart, '1990-01-01').debts.map((d) => d.name.en);
    expect(names).toEqual([
      'Pitra Rin (Ancestral Indicator)',
      'Matra Rin (Mother-line Indicator)',
      'Stri Rin (Relationship Indicator)',
      'Zalimana Rin (Fairness Indicator)',
    ]);
  });

  it('does not flag debts when the relevant planets sit in separate houses', () => {
    const chart = chartWith({
      Sun: 1,
      Moon: 2,
      Mars: 3,
      Mercury: 4,
      Jupiter: 5,
      Venus: 6,
      Saturn: 7,
      Rahu: 8,
      Ketu: 9,
    });
    const analysis = analyzeLalKitab(chart, '1990-01-01');
    expect(analysis.debts).toEqual([]);
    for (const debt of analysis.debts) {
      expect(debt.suggestion.en.length).toBeGreaterThan(20);
      expect(debt.suggestion.hi.length).toBeGreaterThan(15);
    }
  });

  it('only flags Pitra Rin when Jupiter itself is in a 2/5/9/12 house', () => {
    // Jupiter in 7 with Venus in 7 is not a Pitra trigger.
    const noPitra = analyzeLalKitab(
      chartWith({ Jupiter: 7, Venus: 7, Sun: 1, Moon: 2, Mars: 3, Mercury: 4, Saturn: 8, Rahu: 9, Ketu: 10 }),
      '1990-01-01'
    );
    expect(noPitra.debts.map((d) => d.name.en)).not.toContain('Pitra Rin (Ancestral Indicator)');
    // Jupiter in 9 with Rahu in 9 is.
    const pitra = analyzeLalKitab(
      chartWith({ Jupiter: 9, Rahu: 9, Sun: 1, Moon: 2, Mars: 3, Mercury: 4, Venus: 6, Saturn: 8, Ketu: 10 }),
      '1990-01-01'
    );
    expect(pitra.debts.map((d) => d.name.en)).toContain('Pitra Rin (Ancestral Indicator)');
  });
});
