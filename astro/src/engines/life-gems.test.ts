import { describe, expect, it } from 'vitest';
import { analyzeLifeAreas, lifeAreaToneLabel, type LifeAreaKey } from './lifeAreas';
import { GEMS, RUDRAKSHAS, gemRoleTitle, recommendGems } from './gems';
import { RASHIS, calculateKundali } from './vedic';
import { DEFAULT_PROFILE } from './storage';
import type { PlanetKey } from './types';

const kundali = calculateKundali(DEFAULT_PROFILE);
const PLANETS: PlanetKey[] = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu'];

describe('life area analysis', () => {
  it('returns six areas in a stable order with bilingual non-empty fields', () => {
    const report = analyzeLifeAreas(kundali);
    expect(report.areas.map((a) => a.key)).toEqual<LifeAreaKey[]>([
      'career',
      'business',
      'marriage',
      'health',
      'foreign',
      'love',
    ]);
    expect(report.areas).toHaveLength(6);
    for (const area of report.areas) {
      expect(['supportive', 'balanced', 'patient']).toContain(area.tone);
      expect(area.toneText.en).toBe(lifeAreaToneLabel(area.tone, 'en'));
      expect(area.toneText.hi).toBe(lifeAreaToneLabel(area.tone, 'hi'));
      expect(area.title.en.length).toBeGreaterThan(0);
      expect(area.title.hi).toMatch(/[\u0900-\u097F]/);
      expect(area.summary.en.length).toBeGreaterThan(20);
      expect(area.summary.hi).toMatch(/[\u0900-\u097F]/);
      expect(area.supports.length).toBeGreaterThanOrEqual(1);
      expect(area.cautions.length).toBeGreaterThanOrEqual(1);
      for (const s of [...area.supports, ...area.cautions]) {
        expect(s.en.length).toBeGreaterThan(5);
        expect(s.hi).toMatch(/[\u0900-\u097F]/);
      }
      expect(area.dasha.en).toContain('Current period');
      expect(area.dasha.hi).toMatch(/[\u0900-\u097F]/);
      expect(area.guidance).toHaveLength(3);
      for (const g of area.guidance) {
        expect(g.en.length).toBeGreaterThan(10);
        expect(g.hi).toMatch(/[\u0900-\u097F]/);
      }
    }
    expect(report.note.en).toContain('not prediction');
    expect(report.note.hi).toMatch(/[\u0900-\u097F]/);
    expect(report.dashaLine.en).toContain('Vimshottari');
    expect(report.dashaLine.hi).toMatch(/[\u0900-\u097F]/);
  });

  it('cites the chart houses and lords it actually used', () => {
    const report = analyzeLifeAreas(kundali);
    const career = report.areas.find((a) => a.key === 'career')!;
    expect(career.summary.en).toMatch(/10th lord [A-Za-z]+ sits in house \d+/);
    expect(career.summary.hi).toContain('भाव का स्वामी');
    const health = report.areas.find((a) => a.key === 'health')!;
    expect(health.summary.en).toContain('This is not a medical assessment');
    expect(health.guidance.some((g) => g.en.includes('medical treatment'))).toBe(true);
    if (kundali.currentMahadasha) {
      expect(report.dashaLine.en).toContain(kundali.currentMahadasha.lord);
      expect(career.dasha.en).toContain('Current period');
    }
  });

  it('is deterministic and handles a missing dasha gracefully', () => {
    expect(analyzeLifeAreas(kundali)).toEqual(analyzeLifeAreas(kundali));
    const noDasha = analyzeLifeAreas({ ...kundali, currentMahadasha: null, currentAntardasha: null });
    expect(noDasha.dashaLine.en).toContain('unavailable');
    expect(noDasha.areas[0].dasha.en).toContain('active dasha is not available');
    expect(noDasha.areas[0].dasha.hi).toMatch(/[\u0900-\u097F]/);
  });

  it('labels tones in both languages', () => {
    expect(lifeAreaToneLabel('supportive', 'en')).toBe('Supportive base');
    expect(lifeAreaToneLabel('balanced', 'en')).toBe('Mixed / balanced');
    expect(lifeAreaToneLabel('patient', 'en')).toBe('Go steady');
    expect(lifeAreaToneLabel('patient', 'hi')).toMatch(/[\u0900-\u097F]/);
  });
});

describe('gem and rudraksha suggestions', () => {
  it('defines the nine gemstones and fourteen rudrakshas', () => {
    expect(Object.keys(GEMS).sort()).toEqual([...PLANETS].sort());
    for (const p of PLANETS) {
      const g = GEMS[p];
      expect(g.planet).toBe(p);
      expect(g.gem.en.length).toBeGreaterThan(0);
      expect(g.gem.hi).toMatch(/[\u0900-\u097F]/);
      expect(g.metal.hi).toMatch(/[\u0900-\u097F]/);
      expect(g.finger.hi).toMatch(/[\u0900-\u097F]/);
      expect(g.day.hi).toMatch(/[\u0900-\u097F]/);
      expect(g.mantra).toMatch(/^Om /);
      expect(g.care.hi).toMatch(/[\u0900-\u097F]/);
    }
    expect(PLANETS.filter((p) => GEMS[p].sensitive).sort()).toEqual(['Ketu', 'Rahu', 'Saturn']);

    expect(RUDRAKSHAS.map((r) => r.mukhi)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14]);
    for (const r of RUDRAKSHAS) {
      expect(r.deity.en.length).toBeGreaterThan(0);
      expect(r.deity.hi).toMatch(/[\u0900-\u097F]/);
      expect(r.focus.hi).toMatch(/[\u0900-\u097F]/);
      if (r.planet) expect(PLANETS).toContain(r.planet);
    }
  });

  it('recommends from the Lagna lord, active dasha and a support planet', () => {
    const report = recommendGems(kundali);
    const lagnaLord = RASHIS[kundali.lagnaRashi].lord;
    expect(report.lagnaLord).toBe(lagnaLord);
    expect(report.primary.role).toBe('lagna');
    expect(report.primary.planet).toBe(lagnaLord);
    expect(report.primary.info).toBe(GEMS[lagnaLord]);
    expect(report.primary.reason.en).toContain(RASHIS[kundali.lagnaRashi].en);
    expect(report.primary.reason.hi).toMatch(/[\u0900-\u097F]/);

    const mdLord = kundali.currentMahadasha?.lord ?? null;
    expect(report.dashaLord).toBe(mdLord);
    if (mdLord && mdLord !== lagnaLord) {
      expect(report.dasha).not.toBeNull();
      expect(report.dasha!.planet).toBe(mdLord);
      expect(report.dasha!.role).toBe('dasha');
    } else {
      expect(report.dasha).toBeNull();
    }
    if (report.support) {
      expect(report.support.role).toBe('support');
      expect(report.support.planet).not.toBe(lagnaLord);
      expect(report.support.planet).not.toBe(mdLord);
      expect(report.support.info).toBe(GEMS[report.support.planet]);
      expect(report.support.reason.en).toContain('qualified astrologer');
    }
    expect(report.supportPlanet).toBe(report.support?.planet ?? null);
  });

  it('includes the 5-mukhi rudraksha plus unique planet-linked beads', () => {
    const report = recommendGems(kundali);
    expect(report.rudrakshas.length).toBeGreaterThanOrEqual(1);
    expect(report.rudrakshas.length).toBeLessThanOrEqual(4);
    expect(report.rudrakshas[0].info.mukhi).toBe(5);
    const mukhis = report.rudrakshas.map((r) => r.info.mukhi);
    expect(new Set(mukhis).size).toBe(mukhis.length);
    for (const r of report.rudrakshas) {
      expect(r.reason.en.length).toBeGreaterThan(5);
      expect(r.reason.hi).toMatch(/[\u0900-\u097F]/);
    }
  });

  it('always carries bilingual cautions and a note, including for a missing dasha', () => {
    for (const k of [kundali, { ...kundali, currentMahadasha: null, currentAntardasha: null }]) {
      const report = recommendGems(k);
      expect(report.cautions).toHaveLength(4);
      for (const c of report.cautions) {
        expect(c.en.length).toBeGreaterThan(20);
        expect(c.hi).toMatch(/[\u0900-\u097F]/);
      }
      expect(report.cautions[1].en).toContain('Blue Sapphire');
      expect(report.note.en).toContain('not a prescription');
      expect(report.note.hi).toMatch(/[\u0900-\u097F]/);
    }
    const noDasha = recommendGems({ ...kundali, currentMahadasha: null, currentAntardasha: null });
    expect(noDasha.dasha).toBeNull();
    expect(noDasha.dashaLord).toBeNull();
  });

  it('labels gem roles in both languages', () => {
    expect(gemRoleTitle('lagna', 'en')).toBe('Lagna lord');
    expect(gemRoleTitle('dasha', 'hi')).toBe('सक्रिय दशा स्वामी');
    expect(gemRoleTitle('support', 'en')).toBe('Planet needing support');
    expect(gemRoleTitle('support', 'hi')).toMatch(/[\u0900-\u097F]/);
  });
});
