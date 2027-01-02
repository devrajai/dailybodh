import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import {
  APP_SHORTCUTS,
  knowledgeKindLabel,
  searchKnowledge,
  searchShortcuts,
  type KnowledgeEntry,
} from './search';

describe('app module shortcuts', () => {
  it('has unique ids and covers every tab', () => {
    const ids = APP_SHORTCUTS.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    const tabs = new Set(APP_SHORTCUTS.map((s) => s.tab));
    for (const t of ['dashboard', 'sukhi', 'kundali', 'panchang', 'eclipse', 'transit', 'lalkitab', 'numerology', 'palmistry', 'vastu', 'profiles', 'life', 'gems', 'upay', 'learn', 'moon-sign']) {
      expect(tabs.has(t as never)).toBe(true);
    }
  });

  it('finds modules in English and Hindi', () => {
    expect(searchShortcuts('panchang', 'en')[0].id).toBe('panchang');
    expect(searchShortcuts('rashifal', 'en').some((s) => s.id === 'rashifal')).toBe(true);
    expect(searchShortcuts('कुंडली', 'hi').some((s) => s.tab === 'kundali')).toBe(true);
    expect(searchShortcuts('gun milan', 'en').some((s) => s.id === 'gun-milan')).toBe(true);
    expect(searchShortcuts('grahan', 'hi')[0].tab).toBe('eclipse');
    expect(searchShortcuts('gochar', 'en')[0].tab).toBe('transit');
    expect(searchShortcuts('zz', 'en')).toHaveLength(0);
    expect(searchShortcuts('', 'en')).toHaveLength(0);
  });

  it('finds the new life-area, gem, upay, guide and moon-sign shortcuts', () => {
    expect(searchShortcuts('career', 'en').some((s) => s.tab === 'life')).toBe(true);
    expect(searchShortcuts('foreign settlement', 'en').some((s) => s.tab === 'life')).toBe(true);
    expect(searchShortcuts('rudraksha', 'en').some((s) => s.tab === 'gems')).toBe(true);
    expect(searchShortcuts('नीलम', 'hi').some((s) => s.tab === 'gems')).toBe(true);
    expect(searchShortcuts('mantra', 'en').some((s) => s.tab === 'upay')).toBe(true);
    expect(searchShortcuts('उपाय', 'hi').some((s) => s.tab === 'upay')).toBe(true);
    expect(searchShortcuts('dosha', 'en').some((s) => s.tab === 'learn')).toBe(true);
    expect(searchShortcuts('शास्त्र', 'hi').some((s) => s.tab === 'learn')).toBe(true);
    expect(searchShortcuts('naamakaran', 'en').some((s) => s.tab === 'moon-sign')).toBe(true);
    expect(searchShortcuts('नामकरण', 'hi').some((s) => s.tab === 'moon-sign')).toBe(true);
    expect(searchShortcuts('weekly', 'en').some((s) => s.id === 'rashifal')).toBe(true);
  });

  it('offers the Lal Kitab Gyan Kosh shortcut with its sub-view', () => {
    const hits = searchShortcuts('gyan kosh', 'en');
    expect(hits.some((s) => s.id === 'lalkitab-gyan')).toBe(true);
    const gyan = hits.find((s) => s.id === 'lalkitab-gyan')!;
    expect(gyan.tab).toBe('lalkitab');
    expect(gyan.view).toBe('gyan');
    expect(searchShortcuts('ज्ञान कोश', 'hi').some((s) => s.id === 'lalkitab-gyan')).toBe(true);
    expect(searchShortcuts('kaalsarp', 'en').some((s) => s.tab === 'lalkitab')).toBe(true);
    expect(searchShortcuts('कालसर्प', 'hi').some((s) => s.tab === 'lalkitab')).toBe(true);
  });
});

describe('knowledge search', () => {
  const entries: KnowledgeEntry[] = [
    { t: 'Bhagavad Gita 2.47', s: 'You have a right to action alone, never to its fruits.', tab: 'scriptures', k: 'passage', w: ['karma', 'karmayoga', 'duty', 'gita'] },
    { t: 'What is Manglik Dosha?', s: 'Manglik is formed when Mars is placed in specific houses.', tab: 'jyotish', k: 'qa', w: ['manglik', 'mangal dosha', 'mars'] },
    { t: 'Lesson 3: Houses of the chart', s: 'The twelve houses describe areas of life.', tab: 'lessons', k: 'lesson', w: ['houses', 'bhava', 'kundali'] },
    { t: 'Karma', s: 'Glossary entry for karma.', tab: 'jyotish', k: 'glossary', w: ['karma'] },
    { t: 'Karma Yoga', s: 'The path of selfless action.', tab: 'lessons', k: 'lesson', w: ['karma', 'action'] },
    { t: 'Sleep and rest', s: 'Wind down before bed.', tab: 'sukhi', k: 'qa', w: ['sleep', 'anxiety'] },
  ];

  it('ranks title matches above snippet-only matches', () => {
    const res = searchKnowledge(entries, 'karma');
    expect(res.length).toBeGreaterThan(0);
    // "Karma" (exact title + keyword) should be first, "Karma Yoga" near the top
    expect(res[0].t).toBe('Karma');
    expect(res.map((e) => e.t)).toContain('Karma Yoga');
    expect(res.map((e) => e.t)).toContain('Bhagavad Gita 2.47');
  });

  it('requires every token to match', () => {
    const res = searchKnowledge(entries, 'manglik mars');
    expect(res.map((e) => e.t)).toEqual(['What is Manglik Dosha?']);
    expect(searchKnowledge(entries, 'manglik sleep')).toHaveLength(0);
  });

  it('matches keywords and snippets, and honours the limit', () => {
    const res = searchKnowledge(entries, 'bhava');
    expect(res[0].t).toBe('Lesson 3: Houses of the chart');
    expect(searchKnowledge(entries, 'karma', 2)).toHaveLength(2);
    expect(searchKnowledge(entries, 'a')).toHaveLength(0);
    expect(searchKnowledge(entries, '')).toHaveLength(0);
  });

  it('labels kinds in both languages', () => {
    expect(knowledgeKindLabel('passage', 'en')).toBe('Scripture');
    expect(knowledgeKindLabel('qa', 'hi')).toBe('प्रश्नोत्तर');
    expect(knowledgeKindLabel('glossary', 'en')).toBe('Glossary');
  });

  it('ships the bundled index with all four content kinds', () => {
    const idx = JSON.parse(
      fs.readFileSync(fileURLToPath(new URL('../../public/data/search-index.json', import.meta.url)), 'utf8')
    ) as { entries: KnowledgeEntry[] };
    expect(idx.entries.length).toBeGreaterThan(1500);
    const kinds = new Set(idx.entries.map((e) => e.k));
    expect([...kinds].sort()).toEqual(['glossary', 'lesson', 'passage', 'qa']);
    const hits = searchKnowledge(idx.entries, 'karma', 10);
    expect(hits.length).toBeGreaterThan(0);
    expect(hits.length).toBeLessThanOrEqual(10);
    for (const h of hits) {
      expect(h.t.length).toBeGreaterThan(0);
      expect(['scriptures', 'lessons', 'sukhi', 'jyotish']).toContain(h.tab);
    }
  });
});
