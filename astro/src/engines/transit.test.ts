import { describe, expect, it } from 'vitest';
import { analyzePersonalTransit, houseFrom, nextSignChangeIndex } from './transit';

const DAY = 86400000;

function days(n: number, sign: number): number[] {
  return Array.from({ length: n }, (_, i) => sign * 30 + ((i % 29) + 0.5));
}

function fill(n: number, sign: number): number[] {
  return Array.from({ length: n }, () => sign * 30 + 15);
}

function lons(overrides: Partial<Record<string, number[]>>, n = 60) {
  return {
    Saturn: fill(n, 11),
    Jupiter: fill(n, 5),
    Rahu: fill(n, 0),
    Ketu: fill(n, 6),
    Mars: fill(n, 1),
    Venus: fill(n, 2),
    Mercury: fill(n, 3),
    Sun: fill(n, 4),
    ...overrides,
  };
}

const at = (day: number) => new Date(Date.parse('2026-01-01T00:00:00Z') + day * DAY);

describe('personal transit engine', () => {
  it('counts whole-sign houses from a reference sign', () => {
    expect(houseFrom(11, 0)).toBe(12);
    expect(houseFrom(0, 0)).toBe(1);
    expect(houseFrom(1, 0)).toBe(2);
    expect(houseFrom(0, 11)).toBe(2);
    expect(houseFrom(5, 5)).toBe(1);
  });

  it('finds the next sign change index', () => {
    const arr = [...fill(5, 0), ...fill(4, 1)];
    expect(nextSignChangeIndex(arr, 0)).toBe(5);
    expect(nextSignChangeIndex(arr, 5)).toBeNull();
    expect(nextSignChangeIndex([], 0)).toBeNull();
  });

  it('detects active Sade Sati with rising/peak/setting phases and a window', () => {
    // Moon in Aries (0): Saturn in Pisces (11) is 12th → rising phase.
    const rising = analyzePersonalTransit({
      from: '2026-01-01',
      lons: lons({ Saturn: fill(60, 11) }),
      now: at(20),
      moonRashi: 0,
      lagnaRashi: 2,
    })!;
    expect(rising.sadeSati.active).toBe(true);
    expect(rising.sadeSati.phase).toBe('rising');
    expect(rising.sadeSati.saturnSign).toBe(11);
    expect(rising.sadeSati.houseFromMoon).toBe(12);
    expect(rising.sadeSati.windowKind).toBe('current');
    expect(rising.sadeSati.window?.start.toISOString().slice(0, 10)).toBe('2026-01-01');
    expect(rising.sadeSati.window?.end.toISOString().slice(0, 10)).toBe('2026-03-02');
    const alert = rising.alerts.find((a) => a.id === 'sadeSati')!;
    expect(alert.tone).toBe('caution');
    expect(alert.title.en).toContain('Rising');
    expect(alert.detail.en).toContain('Pisces');
    expect(alert.timing?.en).toMatch(/\d{2}\/\d{2}\/\d{2}/);
    expect(rising.alerts.some((a) => a.id === 'kantaka' || a.id === 'ashtama')).toBe(false);

    // Moon in Aries: Saturn in Aries is peak (1st), Taurus setting (2nd).
    const peak = analyzePersonalTransit({
      from: '2026-01-01',
      lons: lons({ Saturn: fill(60, 0) }),
      now: at(5),
      moonRashi: 0,
      lagnaRashi: 2,
    })!;
    expect(peak.sadeSati.phase).toBe('peak');
    const setting = analyzePersonalTransit({
      from: '2026-01-01',
      lons: lons({ Saturn: fill(60, 1) }),
      now: at(5),
      moonRashi: 0,
      lagnaRashi: 2,
    })!;
    expect(setting.sadeSati.phase).toBe('setting');
  });

  it('detects Kantaka (4th) and Ashtama (8th) Shani separately from Sade Sati', () => {
    // Moon in Aries: Cancer (3) is 4th; Scorpio (7) is 8th.
    const kantaka = analyzePersonalTransit({
      from: '2026-01-01',
      lons: lons({ Saturn: fill(60, 3) }),
      now: at(10),
      moonRashi: 0,
      lagnaRashi: 0,
    })!;
    expect(kantaka.sadeSati.active).toBe(false);
    expect(kantaka.alerts.some((a) => a.id === 'kantaka')).toBe(true);
    expect(kantaka.alerts.some((a) => a.id === 'ashtama')).toBe(false);
    const ks = kantaka.alerts.find((a) => a.id === 'sadeSati')!;
    expect(ks.tone).toBe('positive');

    const ashtama = analyzePersonalTransit({
      from: '2026-01-01',
      lons: lons({ Saturn: fill(60, 7) }),
      now: at(10),
      moonRashi: 0,
      lagnaRashi: 0,
    })!;
    expect(ashtama.sadeSati.active).toBe(false);
    expect(ashtama.alerts.some((a) => a.id === 'ashtama')).toBe(true);
    expect(ashtama.alerts.some((a) => a.id === 'kantaka')).toBe(false);
  });

  it('finds the next Sade Sati window inside the ephemeris when none is running', () => {
    // Moon in Cancer (3): Sade houses are Gemini(2), Cancer(3), Leo(4).
    // Saturn in Aries for 10 days, then Gemini for 30 days.
    const saturn = [...fill(10, 0), ...fill(30, 2), ...fill(20, 5)];
    const res = analyzePersonalTransit({
      from: '2026-01-01',
      lons: lons({ Saturn: saturn }, 60),
      now: at(2),
      moonRashi: 3,
      lagnaRashi: 3,
    })!;
    expect(res.sadeSati.active).toBe(false);
    expect(res.sadeSati.windowKind).toBe('next');
    expect(res.sadeSati.window?.start.toISOString().slice(0, 10)).toBe('2026-01-11');
    expect(res.sadeSati.window?.end.toISOString().slice(0, 10)).toBe('2026-02-10');
    const alert = res.alerts.find((a) => a.id === 'sadeSati')!;
    expect(alert.tone).toBe('info');
    expect(alert.timing?.en).toContain('11/01/26');
  });

  it('describes Jupiter gochar, sign-change timing and the Rahu–Ketu axis', () => {
    // Moon Aries (0): Jupiter in Gemini (2) is 3rd (not supportive); changes to Cancer (3) at day 20.
    const jup = [...fill(20, 2), ...fill(40, 3)];
    const res = analyzePersonalTransit({
      from: '2026-01-01',
      lons: lons({ Jupiter: jup }),
      now: at(5),
      moonRashi: 0,
      lagnaRashi: 1,
    })!;
    const jAlert = res.alerts.find((a) => a.id === 'jupiter')!;
    expect(jAlert.tone).toBe('neutral');
    expect(jAlert.detail.en).toContain('3rd house from Moon');
    expect(jAlert.timing?.en).toContain('21/01/26');

    // Jupiter in Taurus (1) is 2nd from Aries Moon → supportive.
    const supportive = analyzePersonalTransit({
      from: '2026-01-01',
      lons: lons({ Jupiter: fill(60, 1) }),
      now: at(5),
      moonRashi: 0,
      lagnaRashi: 1,
    })!;
    expect(supportive.alerts.find((a) => a.id === 'jupiter')?.tone).toBe('positive');

    const node = res.alerts.find((a) => a.id === 'rahuKetu')!;
    expect(node.detail.en).toContain('Aries');
    expect(node.detail.en).toContain('7th from Moon');
    expect(res.snapshots.map((s) => s.body)).toEqual([
      'Saturn',
      'Jupiter',
      'Rahu',
      'Ketu',
      'Mars',
      'Venus',
      'Mercury',
      'Sun',
    ]);
    // Lagna is Taurus (1): Jupiter in Gemini (2) is the 2nd house from Lagna.
    expect(res.snapshots.find((s) => s.body === 'Jupiter')?.houseFromLagna).toBe(2);
  });

  it('returns null for missing or out-of-range data', () => {
    expect(
      analyzePersonalTransit({
        from: '2026-01-01',
        lons: lons({ Saturn: [] }),
        now: at(5),
        moonRashi: 0,
        lagnaRashi: 0,
      })
    ).toBeNull();
    expect(
      analyzePersonalTransit({
        from: '2026-01-01',
        lons: lons({}, 30),
        now: at(100),
        moonRashi: 0,
        lagnaRashi: 0,
      })
    ).toBeNull();
    expect(
      analyzePersonalTransit({
        from: 'not-a-date',
        lons: lons({}),
        now: at(5),
        moonRashi: 0,
        lagnaRashi: 0,
      })
    ).toBeNull();
  });

  it('handles the final boundary of the ephemeris without crashing', () => {
    const res = analyzePersonalTransit({
      from: '2026-01-01',
      lons: lons({ Saturn: days(10, 11) }, 10),
      now: at(9),
      moonRashi: 0,
      lagnaRashi: 0,
    })!;
    expect(res.sadeSati.windowKind).toBe('current');
    expect(res.sadeSati.window?.end.toISOString().slice(0, 10)).toBe('2026-01-11');
  });
});
