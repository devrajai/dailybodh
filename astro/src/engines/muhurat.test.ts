import { describe, expect, it } from 'vitest';
import { calculatePanchang } from './vedic';
import {
  FORBIDDEN_NAKSHATRAS,
  MUHURAT_PURPOSES,
  findDayWindows,
  findMuhurats,
  windowNote,
  type MuhuratPurpose,
} from './muhurat';

const DELHI = { lat: 28.6139, lon: 77.209, tzOffsetMin: 330, cityName: 'Delhi' };

const overlaps = (aStart: Date, aEnd: Date, bStart: Date, bEnd: Date) =>
  aStart.getTime() < bEnd.getTime() && bStart.getTime() < aEnd.getTime();

describe('Muhurat purpose catalogue', () => {
  it('offers seven purposes with bilingual labels and picks', () => {
    expect(MUHURAT_PURPOSES.map((p) => p.id)).toEqual([
      'general',
      'marriage',
      'grihaPravesh',
      'business',
      'travel',
      'education',
      'vehicle',
    ]);
    for (const p of MUHURAT_PURPOSES) {
      expect(p.label.en.length).toBeGreaterThan(3);
      expect(p.label.hi.length).toBeGreaterThan(2);
      expect(p.hint.en.length).toBeGreaterThan(10);
      expect(p.weekdays.length).toBeGreaterThan(0);
      for (const d of p.weekdays) {
        expect(d).not.toBe(0); // Sunday is not in the favourable set
        expect(d).not.toBe(2); // Tuesday
        expect(d).not.toBe(6); // Saturday
      }
      expect(p.tithis.length).toBeGreaterThan(3);
      expect(p.nakshatras.length).toBeGreaterThan(5);
      for (const n of p.nakshatras) {
        expect(FORBIDDEN_NAKSHATRAS).not.toContain(n);
      }
    }
  });
});

describe('Muhurat daytime windows', () => {
  it('keeps only daytime good Choghadiya / Abhijit windows clear of Rahu Kaal', () => {
    const p = calculatePanchang('2026-01-01', DELHI.lat, DELHI.lon, DELHI.tzOffsetMin, DELHI.cityName);
    const windows = findDayWindows(p);
    expect(windows.length).toBeGreaterThan(0);
    for (const w of windows) {
      expect(w.start.getTime()).toBeGreaterThanOrEqual(p.sunrise.getTime());
      expect(w.end.getTime()).toBeLessThanOrEqual(p.sunset.getTime());
      expect(w.end.getTime() - w.start.getTime()).toBeGreaterThanOrEqual(15 * 60000);
      expect(overlaps(w.start, w.end, p.rahuKaal.start, p.rahuKaal.end)).toBe(false);
      expect(['best', 'good']).toContain(w.quality);
      expect(['choghadiya', 'abhijit']).toContain(w.source);
      expect(w.label.en.length).toBeGreaterThan(0);
      expect(w.label.hi.length).toBeGreaterThan(0);
      expect(windowNote(w).en.length).toBeGreaterThan(4);
      expect(windowNote(w).hi.length).toBeGreaterThan(3);
    }
    // No Abhijit window on Wednesdays (2026-01-07 is a Wednesday).
    const wed = calculatePanchang('2026-01-07', DELHI.lat, DELHI.lon, DELHI.tzOffsetMin, DELHI.cityName);
    expect(wed.weekday.en).toContain('Wednesday');
    expect(findDayWindows(wed).some((w) => w.source === 'abhijit')).toBe(false);
  });
});

describe('findMuhurats', () => {
  it('returns ranked, non-empty results within the scanned date range', () => {
    const res = findMuhurats({ ...DELHI, purpose: 'general', startDateStr: '2026-01-01', days: 30 });
    expect(res.purpose).toBe('general');
    expect(res.startDate).toBe('2026-01-01');
    expect(res.daysScanned).toBe(30);
    expect(res.results.length).toBeGreaterThan(0);
    expect(res.results.length).toBeLessThanOrEqual(6);

    const dates = res.results.map((r) => r.dateStr);
    expect(new Set(dates).size).toBe(dates.length);
    for (const r of res.results) {
      expect(r.dateStr >= '2026-01-01' && r.dateStr <= '2026-01-30').toBe(true);
      expect([1, 3, 4, 5]).toContain(r.weekdayIndex);
      expect(r.score).toBeGreaterThanOrEqual(0);
      expect(r.tier).toBe(r.score >= 85 ? 'best' : r.score >= 60 ? 'good' : 'consider');
      expect(r.reasons.length).toBeGreaterThan(0);
      expect(r.reasons.every((x) => x.en.length > 5 && x.hi.length > 3)).toBe(true);
      expect(r.cautions.every((x) => x.en.length > 5 && x.hi.length > 3)).toBe(true);
      expect(r.windows.length).toBeGreaterThan(0);
      expect(r.windows.length).toBeLessThanOrEqual(3);
      for (const w of r.windows) {
        expect(overlaps(w.start, w.end, r.rahuKaal.start, r.rahuKaal.end)).toBe(false);
        expect(w.start.getTime()).toBeGreaterThanOrEqual(r.sunrise.getTime());
        expect(w.end.getTime()).toBeLessThanOrEqual(r.sunset.getTime());
      }
      expect(r.nakshatraName.en.length).toBeGreaterThan(2);
      expect(r.tithiName.en.length).toBeGreaterThan(2);
      expect(r.paksha.en.length).toBeGreaterThan(2);
    }
    const scores = res.results.map((r) => r.score);
    expect([...scores].sort((a, b) => b - a)).toEqual(scores);
    // Every selected day avoids Rikta/Amavasya when the 30-day scan finds options.
    for (const r of res.results) {
      const within = ((r.tithiIndex - 1) % 15) + 1;
      expect([4, 9, 14]).not.toContain(within);
      expect(r.tithiIndex).not.toBe(30);
    }
  });

  it('is deterministic for the same input and handles a single day', () => {
    const a = findMuhurats({ ...DELHI, purpose: 'marriage', startDateStr: '2026-02-01', days: 21 });
    const b = findMuhurats({ ...DELHI, purpose: 'marriage', startDateStr: '2026-02-01', days: 21 });
    expect(a.results.map((r) => [r.dateStr, r.score])).toEqual(b.results.map((r) => [r.dateStr, r.score]));

    const one = findMuhurats({ ...DELHI, purpose: 'general', startDateStr: '2026-01-01', days: 1 });
    expect(one.daysScanned).toBe(1);
    for (const r of one.results) expect(r.dateStr).toBe('2026-01-01');
  });

  it('produces results for every purpose over a 45-day scan and caps days at 45', () => {
    const purposes: MuhuratPurpose[] = [
      'general',
      'marriage',
      'grihaPravesh',
      'business',
      'travel',
      'education',
      'vehicle',
    ];
    for (const purpose of purposes) {
      const res = findMuhurats({ ...DELHI, purpose, startDateStr: '2026-03-01', days: 45 });
      expect(res.results.length, purpose).toBeGreaterThan(0);
      for (const r of res.results) {
        expect(r.weekdayIndex, purpose).toBeGreaterThan(0);
        expect(r.windows.length).toBeGreaterThan(0);
      }
    }
    const cap = findMuhurats({ ...DELHI, purpose: 'general', startDateStr: '2026-03-01', days: 90 });
    expect(cap.daysScanned).toBe(45);
  });

  it('prefers marriage-friendly nakshatras when strict days exist', () => {
    const res = findMuhurats({ ...DELHI, purpose: 'marriage', startDateStr: '2026-01-01', days: 45 });
    expect(res.results.length).toBeGreaterThan(0);
    const def = MUHURAT_PURPOSES.find((p) => p.id === 'marriage')!;
    const familiar = res.results.filter((r) => def.nakshatras.includes(r.nakshatraIndex));
    expect(familiar.length).toBeGreaterThan(0);
    expect(familiar.every((r) => r.panchak === false)).toBe(true);
  });

  it('falls back gracefully (never throws) for unusual coordinates and month boundaries', () => {
    const res = findMuhurats({
      purpose: 'travel',
      lat: 77.2,
      lon: 28.6,
      tzOffsetMin: 0,
      cityName: 'Test',
      startDateStr: '2026-12-25',
      days: 21,
    });
    expect(res.results.length).toBeGreaterThan(0);
    for (const r of res.results) {
      expect(r.dateStr >= '2026-12-25' && r.dateStr <= '2027-01-14').toBe(true);
    }
  });
});
