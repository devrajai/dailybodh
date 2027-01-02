import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import {
  FESTIVAL_RANGE,
  festivalKindLabel,
  festivalsInMonth,
  festivalsOn,
  getDailyRashifal,
  getMonthlyRashifal,
  getWeeklyRashifal,
  getYearlyRashifal,
  namakaranPadas,
  namakaranSyllable,
  rashiName,
  translateRashifalHeadline,
  upcomingFestivals,
  type RashifalMonthlyFile,
  type RashifalWeeklyFile,
  type RashifalYear,
  type RashifalYearlyFile,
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

describe('weekly, monthly and yearly rashifal packs', () => {
  const weekly = JSON.parse(
    fs.readFileSync(fileURLToPath(new URL('../../public/data/rashifal/weekly.json', import.meta.url)), 'utf8')
  ) as RashifalWeeklyFile;
  const monthly = JSON.parse(
    fs.readFileSync(fileURLToPath(new URL('../../public/data/rashifal/monthly.json', import.meta.url)), 'utf8')
  ) as RashifalMonthlyFile;
  const yearly = JSON.parse(
    fs.readFileSync(fileURLToPath(new URL('../../public/data/rashifal/yearly.json', import.meta.url)), 'utf8')
  ) as RashifalYearlyFile;

  it('ships 53 weekly entries with 5 categories for each of the 12 signs', () => {
    expect(weekly.weeks).toHaveLength(53);
    expect(weekly.weeks[0].w).toBe('2026-12-28');
    expect(weekly.weeks[weekly.weeks.length - 1].e).toBe('2028-01-02');
    for (let i = 1; i < weekly.weeks.length; i++) {
      expect(weekly.weeks[i].w > weekly.weeks[i - 1].w).toBe(true);
    }
    const first = weekly.weeks[0];
    expect(first.signs).toHaveLength(12);
    for (const sign of first.signs) {
      expect(['Overall', 'Love', 'Finance', 'Career', 'Health'].every((k) => k in sign.c)).toBe(true);
      for (const k of Object.keys(sign.c)) {
        const [stars, score] = sign.c[k as keyof typeof sign.c];
        expect(stars).toBeGreaterThanOrEqual(1);
        expect(stars).toBeLessThanOrEqual(5);
        expect(Number.isFinite(score)).toBe(true);
      }
    }
    expect(Object.keys(weekly.sadeSati).sort()).toEqual(['1', '12', '2']);
  });

  it('returns a localised weekly reading with area labels and translated transit reasons', () => {
    const en = getWeeklyRashifal(weekly, '2026-12-29', 4, 'en')!;
    expect(en).not.toBeNull();
    expect(en.weekStart).toBe('2026-12-28');
    expect(en.weekEnd).toBe('2027-01-03');
    expect(en.categories.map((c) => c.key)).toEqual(['Overall', 'Love', 'Finance', 'Career', 'Health']);
    expect(en.categories.map((c) => c.label)).toEqual(['Overall', 'Love', 'Finance', 'Career', 'Health']);
    expect(en.categories[0].why).toBe('Saturn transits your 8th house');
    expect(en.sadeSati).toBe(false);
    expect(en.sadeSatiText).toContain('Saturn is not');

    const hi = getWeeklyRashifal(weekly, '2026-12-29', 4, 'hi')!;
    expect(hi.categories[0].label).toBe('कुल मिलाकर');
    expect(hi.categories[0].why).toBe('शनि आपके 8वें भाव में गोचर कर रहे हैं');

    // Aries is in Sade Sati in this week (Saturn in the 12th from Moon).
    const sadeEn = getWeeklyRashifal(weekly, '2026-12-29', 0, 'en')!;
    expect(sadeEn.sadeSati).toBe(true);
    expect(sadeEn.saturnHouse).toBe(12);
    expect(sadeEn.sadeSatiText).toContain('12th from your Moon');
    const sadeHi = getWeeklyRashifal(weekly, '2026-12-29', 0, 'hi')!;
    expect(sadeHi.sadeSatiText).toContain('12वें भाव');
  });

  it('returns null for weekly dates or signs outside the shipped pack', () => {
    expect(getWeeklyRashifal(weekly, '2026-12-27', 0, 'en')).toBeNull();
    expect(getWeeklyRashifal(weekly, '2028-01-03', 0, 'en')).toBeNull();
    expect(getWeeklyRashifal(weekly, '2026-12-29', 12, 'en')).toBeNull();
    expect(getWeeklyRashifal(weekly, '2026-12-29', -1, 'en')).toBeNull();
    expect(getWeeklyRashifal(null, '2026-12-29', 0, 'en')).toBeNull();
  });

  it('ships 72 monthly entries (2026-01..2031-12) and 6 yearly entries (2026..2031)', () => {
    const months = Object.keys(monthly.months).sort();
    expect(months).toHaveLength(72);
    expect(months[0]).toBe('2026-01');
    expect(months[months.length - 1]).toBe('2031-12');
    for (const m of months) expect(monthly.months[m]).toHaveLength(12);

    const years = Object.keys(yearly.years).sort();
    expect(years).toEqual(['2026', '2027', '2028', '2029', '2030', '2031']);
    for (const y of years) expect(yearly.years[y]).toHaveLength(12);
  });

  it('formats monthly and yearly readings in both languages', () => {
    const mEn = getMonthlyRashifal(monthly, '2027-01-15', 4, 'en')!;
    expect(mEn).not.toBeNull();
    expect(Number.isFinite(mEn.score)).toBe(true);
    expect(mEn.bandText.length).toBeGreaterThan(0);
    expect(mEn.headline.length).toBeGreaterThan(0);
    const mHi = getMonthlyRashifal(monthly, '2027-01-15', 4, 'hi')!;
    expect(mHi.headline).toMatch(/[\u0900-\u097F]/);
    expect(mHi.bandText).toMatch(/[\u0900-\u097F]/);

    const yEn = getYearlyRashifal(yearly, '2027-06-01', 0, 'en')!;
    expect(yEn).not.toBeNull();
    expect(yEn.headline.length).toBeGreaterThan(0);
    const yHi = getYearlyRashifal(yearly, '2027-06-01', 0, 'hi')!;
    expect(yHi.headline).toMatch(/[\u0900-\u097F]/);

    expect(getMonthlyRashifal(monthly, '2032-01-01', 0, 'en')).toBeNull();
    expect(getMonthlyRashifal(monthly, '2027-01-15', 12, 'en')).toBeNull();
    expect(getYearlyRashifal(yearly, '2032-06-01', 0, 'en')).toBeNull();
    expect(getYearlyRashifal(yearly, '2027-06-01', -1, 'en')).toBeNull();
    expect(getYearlyRashifal(null, '2027-06-01', 0, 'en')).toBeNull();
  });
});

describe('namakaran syllables', () => {
  it('provides four starting syllables for all 27 nakshatras', () => {
    expect(namakaranPadas(0)).toEqual(['Chu', 'Che', 'Cho', 'La']);
    expect(namakaranPadas(26)).toEqual(['De', 'Do', 'Cha', 'Chi']);
    for (let i = 0; i < 27; i++) {
      const padas = namakaranPadas(i);
      expect(padas).toHaveLength(4);
      expect(padas.every((s) => typeof s === 'string' && s.length > 0)).toBe(true);
    }
    expect(namakaranPadas(27)).toEqual([]);
    expect(namakaranPadas(-1)).toEqual([]);
  });

  it('returns the syllable for the exact pada and clamps out-of-range padas', () => {
    expect(namakaranSyllable(0, 1)).toBe('Chu');
    expect(namakaranSyllable(0, 4)).toBe('La');
    expect(namakaranSyllable(0, 0)).toBe('Chu');
    expect(namakaranSyllable(0, 9)).toBe('La');
    expect(namakaranSyllable(99, 1)).toBe('');
  });
});
