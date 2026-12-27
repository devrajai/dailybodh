import { describe, expect, it } from 'vitest';
import { calculateGunMilan, calculateKundali, calculatePanchang, formatTimeInTz } from './vedic';
import { DEFAULT_PROFILE } from './storage';
import {
  formatDateDDMMYY,
  formatDateObjDDMMYY,
  isValidDateStr,
  localDateStr,
  shiftDateStr,
} from './date';

describe('date helpers', () => {
  it('uses the given time zone for "today" instead of UTC', () => {
    // 20:00 UTC on 26 Dec = 01:30 IST on 27 Dec
    expect(localDateStr(new Date('2026-12-26T20:00:00Z'), 330)).toBe('2026-12-27');
    // 18:00 UTC on 26 Dec = 23:30 IST on 26 Dec (still the 26th)
    expect(localDateStr(new Date('2026-12-26T18:00:00Z'), 330)).toBe('2026-12-26');
    // 18:30 UTC on 26 Dec = 00:00 IST on 27 Dec
    expect(localDateStr(new Date('2026-12-26T18:30:00Z'), 330)).toBe('2026-12-27');
    // negative offsets: 02:00 UTC on 27 Dec = 21:00 EST on 26 Dec
    expect(localDateStr(new Date('2026-12-27T02:00:00Z'), -300)).toBe('2026-12-26');
  });

  it('shifts and formats dates as DD/MM/YY', () => {
    expect(shiftDateStr('2026-12-31', 1)).toBe('2027-01-01');
    expect(shiftDateStr('2026-03-01', -1)).toBe('2026-02-28');
    expect(shiftDateStr('2028-02-28', 1)).toBe('2028-02-29');
    expect(formatDateDDMMYY('2026-12-26')).toBe('26/12/26');
    expect(formatDateDDMMYY('2027-01-05')).toBe('05/01/27');
    expect(formatDateObjDDMMYY(new Date('2026-12-26T20:00:00Z'), 330)).toBe('27/12/26');
    expect(isValidDateStr('2026-12-26')).toBe(true);
    expect(isValidDateStr('not-a-date')).toBe(false);
  });
});

describe('daily Panchang', () => {
  const p = calculatePanchang('2026-12-26', 28.6139, 77.209, 330, 'New Delhi');

  it('places sunrise, sunset and the next sunrise in order', () => {
    expect(p.sunrise.getTime()).toBeLessThan(p.sunset.getTime());
    expect(p.sunset.getTime()).toBeLessThan(p.nextSunrise.getTime());
    const hours = (p.nextSunrise.getTime() - p.sunrise.getTime()) / 3600000;
    expect(hours).toBeGreaterThan(23);
    expect(hours).toBeLessThan(25);
  });

  it('fills all five limbs and end times after sunrise', () => {
    // 26 Dec 2026 is Shukla Paksha Dwadashi..? — just check valid ranges + ends
    expect(p.tithiIndex).toBeGreaterThanOrEqual(1);
    expect(p.tithiIndex).toBeLessThanOrEqual(30);
    expect(p.nakshatraIndex).toBeGreaterThanOrEqual(0);
    expect(p.nakshatraIndex).toBeLessThanOrEqual(26);
    for (const end of [p.tithiEnd, p.nakshatraEnd, p.yogaEnd, p.karanaEnd]) {
      expect(end.getTime()).toBeGreaterThan(p.sunrise.getTime());
      expect(end.getTime()).toBeLessThan(p.sunrise.getTime() + 40 * 3600000);
    }
    expect(p.tithiEnd.getTime()).toBeLessThan(p.sunrise.getTime() + 27 * 3600000);
    expect(p.nakshatraEnd.getTime()).toBeLessThan(p.sunrise.getTime() + 28 * 3600000);
    expect(p.panchak).toBe(p.nakshatraIndex >= 22);
  });

  it('builds 8 day slots, 8 night slots and 24 hora', () => {
    expect(p.dayChoghadiya).toHaveLength(8);
    expect(p.nightChoghadiya).toHaveLength(8);
    expect(p.hora).toHaveLength(24);
    expect(p.dayChoghadiya[0].start.getTime()).toBe(p.sunrise.getTime());
    expect(p.dayChoghadiya[7].end.getTime()).toBe(p.sunset.getTime());
    expect(p.nightChoghadiya[0].start.getTime()).toBe(p.sunset.getTime());
    expect(p.nightChoghadiya[7].end.getTime()).toBe(p.nextSunrise.getTime());
    // Sunday starts with Udveg by day and Shubh by night (26 Dec 2026 is Saturday -> Kaal / Labh)
    const dow = new Date(Date.UTC(2026, 11, 26)).getUTCDay();
    expect(dow).toBe(6);
    expect(p.dayChoghadiya[0].name.en).toBe('Kaal');
    expect(p.nightChoghadiya[0].name.en).toBe('Labh');
    // Saturday's first Hora belongs to Saturn
    expect(p.hora[0].lord).toBe('Saturn');
    expect(p.hora[23].end.getTime()).toBe(p.nextSunrise.getTime());
  });

  it('is deterministic and reports moonrise/moonset as valid dates or null', () => {
    const q = calculatePanchang('2026-12-26', 28.6139, 77.209, 330, 'New Delhi');
    expect(q.tithiEnd.getTime()).toBe(p.tithiEnd.getTime());
    expect(q.nakshatraEnd.getTime()).toBe(p.nakshatraEnd.getTime());
    if (p.moonrise) expect(Number.isNaN(p.moonrise.getTime())).toBe(false);
    if (p.moonset) expect(Number.isNaN(p.moonset.getTime())).toBe(false);
    expect(formatTimeInTz(p.sunrise, 330)).toMatch(/\d{1,2}:\d{2} (AM|PM)/);
  });

  it('matches the canonical legacy Panchang for 1 Jan 2026 (Delhi) within a few minutes', () => {
    const d = calculatePanchang('2026-01-01', 28.6139, 77.209, 330, 'New Delhi');
    const minutesIst = (date: Date) => {
      const x = new Date(date.getTime() + 330 * 60000);
      return x.getUTCHours() * 60 + x.getUTCMinutes();
    };
    // docs/data/panchang.json (kalagana): Trayodashi ends 22:24 IST, Rohini 22:49 IST,
    // sunrise 07:13, sunset 17:35. astronomy-engine agrees within ~2 minutes.
    expect(Math.abs(minutesIst(d.tithiEnd) - (22 * 60 + 24))).toBeLessThanOrEqual(3);
    expect(Math.abs(minutesIst(d.nakshatraEnd) - (22 * 60 + 49))).toBeLessThanOrEqual(3);
    expect(formatTimeInTz(d.sunrise, 330)).toBe('7:13 AM');
    expect(formatTimeInTz(d.sunset, 330)).toBe('5:35 PM');
    expect(d.tithiName.en).toBe('Trayodashi');
    expect(d.paksha.en).toBe('Shukla Paksha');
  });
});

describe('Kundali engine', () => {
  const k = calculateKundali(DEFAULT_PROFILE);

  it('casts all nine grahas with valid positions', () => {
    expect(k.planets).toHaveLength(9);
    for (const pl of k.planets) {
      expect(pl.rashi).toBeGreaterThanOrEqual(0);
      expect(pl.rashi).toBeLessThanOrEqual(11);
      expect(pl.house).toBeGreaterThanOrEqual(1);
      expect(pl.house).toBeLessThanOrEqual(12);
      expect(pl.nakshatraIndex).toBeGreaterThanOrEqual(0);
      expect(pl.nakshatraIndex).toBeLessThanOrEqual(26);
    }
    expect(k.lagnaRashi).toBeGreaterThanOrEqual(0);
    expect(k.lagnaRashi).toBeLessThanOrEqual(11);
    expect(k.dashas.length).toBeGreaterThan(0);
  });

  it('scores Gun Milan within 36 points and lists eight koots', () => {
    const moon = k.planets.find((x) => x.planet === 'Moon')!;
    const partner = calculateKundali({
      ...DEFAULT_PROFILE,
      id: 'partner-test',
      name: 'Partner',
      date: '1998-04-22',
      time: '11:15',
    });
    const pmoon = partner.planets.find((x) => x.planet === 'Moon')!;
    const g = calculateGunMilan({ moonLon: moon.siderealLon }, { moonLon: pmoon.siderealLon });
    expect(g.rows).toHaveLength(8);
    expect(g.maxTotal).toBe(36);
    expect(g.total).toBeGreaterThanOrEqual(0);
    expect(g.total).toBeLessThanOrEqual(36);
  });
});
