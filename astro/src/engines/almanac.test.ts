import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import {
  FESTIVAL_RANGE,
  festivalKindLabel,
  festivalsInMonth,
  festivalsOn,
  getDailyRashifal,
  rashiName,
  translateRashifalHeadline,
  upcomingFestivals,
  type RashifalYear,
} from './almanac';

describe('festival almanac', () => {
  it('covers 2026–2031 with clean sorted entries', () => {
    expect(FESTIVAL_RANGE.from).toBe(2026);
    expect(FESTIVAL_RANGE.to).toBe(2031);
    expect(festivalKindLabel('festival', 'en')).toBe('Festival');
    expect(festivalKindLabel('festival', 'hi')).toBe('पर्व');
    expect(festivalKindLabel('observance', 'en')).toBe('Observance');
  });

  it('finds festivals on a date (Diwali 2026 = 8 Nov)', () => {
    const names = festivalsOn('2026-11-08').map((f) => f.n);
    expect(names).toContain('Diwali');
    expect(names).toContain('Lakshmi Puja');
    expect(festivalsOn('2026-01-01').map((f) => f.n)).toContain("New Year's Day");
  });

  it('lists upcoming festivals strictly after the date within the window', () => {
    const up = upcomingFestivals('2026-12-20', 30, 5);
    expect(up.length).toBeGreaterThan(0);
    expect(up.length).toBeLessThanOrEqual(5);
    expect(up.every((f) => f.d > '2026-12-20')).toBe(true);
    expect(up[0].n).toBe('Christmas');
    expect(up[0].d).toBe('2026-12-25');
    // sorted soonest first
    const dates = up.map((f) => f.d);
    expect(dates).toEqual([...dates].sort());
  });

  it('lists a month in date order', () => {
    const nov = festivalsInMonth('2026-11');
    expect(nov.length).toBeGreaterThan(5);
    expect(nov.every((f) => f.d.startsWith('2026-11-'))).toBe(true);
    expect(nov.some((f) => f.n === 'Diwali')).toBe(true);
  });

  it('returns nothing for a date outside the shipped range', () => {
    expect(festivalsOn('2040-01-01')).toHaveLength(0);
    expect(upcomingFestivals('2031-12-30', 30, 5)).toHaveLength(0);
  });
});

describe('daily rashifal', () => {
  const year2026 = JSON.parse(
    fs.readFileSync(fileURLToPath(new URL('../../public/data/rashifal/2026.json', import.meta.url)), 'utf8')
  ) as RashifalYear;

  it('ships the 2026 file with 365 days of 12 signs', () => {
    expect(year2026.year).toBe(2026);
    expect(Object.keys(year2026.days)).toHaveLength(365);
    for (const date of ['2026-01-01', '2026-12-26', '2026-12-31']) {
      expect(year2026.days[date]).toHaveLength(12);
    }
  });

  it('returns a complete entry for every sign in English', () => {
    for (let sign = 0; sign < 12; sign++) {
      const r = getDailyRashifal(year2026, '2026-12-26', sign, 'en');
      expect(r).not.toBeNull();
      expect(Number.isFinite(r!.score)).toBe(true);
      expect(r!.bandText.length).toBeGreaterThan(0);
      expect(r!.headline.length).toBeGreaterThan(0);
      expect(r!.favourable.every((p) => typeof p === 'string' && p.length > 0)).toBe(true);
    }
  });

  it('localises headline, band, planets and caution to Hindi', () => {
    const r = getDailyRashifal(year2026, '2026-12-26', 0, 'hi')!;
    expect(r).not.toBeNull();
    expect(r.bandText).toMatch(/[\u0900-\u097F]/);
    expect(r.headline).toMatch(/[\u0900-\u097F]/);
    if (r.caution.length) {
      expect(r.caution[0]).toMatch(/[\u0900-\u097F]/);
      expect(r.caution[0]).toContain('भाव');
    }
  });

  it('translates planet references including transit houses', () => {
    expect(translateRashifalHeadline('A supportive day (Moon, Mercury)')).toBe('एक सहायक दिन (चंद्रमा, बुध)');
    expect(translateRashifalHeadline('Mixed results')).toBe('मिश्रित परिणाम');
    expect(translateRashifalHeadline('A steady, balanced day (Jupiter, Venus)')).toBe('एक स्थिर, संतुलित दिन (गुरु, शुक्र)');
  });

  it('handles out-of-range dates and signs gracefully', () => {
    expect(getDailyRashifal(year2026, '2026-12-26', 12, 'en')).toBeNull();
    expect(getDailyRashifal(year2026, '2026-12-26', -1, 'en')).toBeNull();
    expect(getDailyRashifal(year2026, '2027-01-01', 0, 'en')).toBeNull();
    expect(getDailyRashifal(null, '2026-12-26', 0, 'en')).toBeNull();
    expect(rashiName(0, 'en')).toBe('Aries');
    expect(rashiName(0, 'hi')).toBe('मेष');
    expect(rashiName(11, 'hi')).toBe('मीन');
  });
});
