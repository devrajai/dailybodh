import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  LK_PLANET_IDS,
  cleanLessonTitle,
  filterLessons,
  houseCountsForSeries,
  lessonDate,
  loadLalKitabLibrary,
  resetLalKitabLibraryCache,
  seriesCounts,
  seriesLabel,
  youtubeUrl,
  type LkLibrary,
  type LkLesson,
} from './lalkitab-gyan';

const lib = JSON.parse(
  fs.readFileSync(fileURLToPath(new URL('../../public/data/lalkitab-lessons.json', import.meta.url)), 'utf8')
) as LkLibrary;

const sampleLesson: LkLesson = {
  n: 1,
  d: '2021-10-07',
  t: 'Learn Lal kitab Jyotish step by step Class -1',
  u: 'https://www.youtube.com/watch?v=8NLralxAXbU',
  s: 'course',
  pl: [],
};

describe('bundled Lal Kitab Gyan Kosh index', () => {
  it('ships all bundled lessons with unique serials and the 14 series', () => {
    expect(lib.count).toBe(lib.lessons.length);
    expect(lib.count).toBeGreaterThanOrEqual(493);
    expect(lib.series).toHaveLength(14);
    expect(new Set(lib.lessons.map((l) => l.n)).size).toBe(lib.count);
    expect(lib.lessons.map((l) => l.n).sort((a, b) => a - b)).toEqual(
      Array.from({ length: lib.count }, (_, i) => i + 1)
    );
    for (const l of lib.lessons) {
      expect(l.t.length).toBeGreaterThan(3);
      expect(youtubeUrl(l.u), `lesson #${l.n}`).not.toBeNull();
      expect(typeof l.s).toBe('string');
      expect(Array.isArray(l.pl)).toBe(true);
      if (l.h !== undefined) expect(l.h >= 1 && l.h <= 12).toBe(true);
    }
  });

  it('never bundles transcripts, gists or inverted keyword indexes', () => {
    // The app index is titles + links + our own tags only (third-party words stay out).
    for (const l of lib.lessons) {
      expect(Object.keys(l).sort()).toEqual(
        expect.arrayContaining(['n', 'd', 't', 'u', 's', 'pl'])
      );
      expect(l).not.toHaveProperty('gist');
      expect(l).not.toHaveProperty('g');
      expect(l).not.toHaveProperty('keys');
    }
    const text = JSON.stringify(lib);
    expect(text).not.toContain('"gist"');
    expect(text).not.toContain('"keys"');
    expect(text).not.toContain('"titles"');
  });

  it('classifies every planet series across all 12 houses and all 12 Kaalsarp types', () => {
    const counts = seriesCounts(lib);
    expect(Object.values(counts).reduce((a, b) => a + b, 0)).toBe(lib.lessons.length);
    expect(counts.course).toBe(10);
    expect(counts.kaalsarp).toBe(12);
    const ks = lib.lessons.filter((l) => l.s === 'kaalsarp');
    expect(new Set(ks.map((l) => l.ks)).size).toBe(12);
    expect(ks.map((l) => l.h).sort((a, b) => a! - b!)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
    for (const planet of LK_PLANET_IDS) {
      const hc = houseCountsForSeries(lib, planet);
      for (let h = 1; h <= 12; h++) {
        expect(hc[h], `${planet} in house ${h}`).toBeGreaterThan(0);
      }
    }
  });
});

describe('filterLessons', () => {
  it('filters by series and house', () => {
    const sun5 = filterLessons(lib, { series: 'sun', house: 5 });
    expect(sun5.length).toBeGreaterThan(0);
    for (const l of sun5) {
      expect(l.s).toBe('sun');
      expect(l.h).toBe(5);
    }
    expect(sun5.some((l) => /sun.*5|5th house/i.test(l.t) || /सूर्य/.test(l.t))).toBe(true);

    const ks6 = filterLessons(lib, { series: 'kaalsarp', house: 6 });
    expect(ks6.map((l) => l.ks)).toContain('mahapadam');
  });

  it('searches English, Hindi and aliases, requiring every token', () => {
    const en = filterLessons(lib, { query: 'surya' });
    expect(en.length).toBeGreaterThan(0);
    const hi = filterLessons(lib, { query: 'सूर्य' });
    expect(hi.length).toBeGreaterThan(0);
    expect(hi.some((l) => l.t.includes('सूर्य'))).toBe(true);

    const house = filterLessons(lib, { query: '5th house' });
    expect(house.length).toBeGreaterThan(0);
    expect(house.every((l) => l.h === 5 || /5th/i.test(l.t))).toBe(true);

    const hindiHouse = filterLessons(lib, { query: 'खाना 10' });
    expect(hindiHouse.length).toBeGreaterThan(0);
    expect(hindiHouse.some((l) => l.h === 10)).toBe(true);

    const anant = filterLessons(lib, { series: 'kaalsarp', query: 'anant' });
    expect(anant[0].ks).toBe('anant');
    expect(filterLessons(lib, { query: 'anant zzzzz' })).toHaveLength(0);

    const yuti = filterLessons(lib, { query: 'yuti' });
    expect(yuti.length).toBeGreaterThan(20);
    expect(yuti.every((l) => /yuti|युति|युतिय|conjunction/i.test(l.t) || l.s === 'yuti')).toBe(true);
  });

  it('ranks title matches first and keeps source order without a query', () => {
    const sun = filterLessons(lib, { query: 'sun' });
    expect(sun.length).toBeGreaterThan(5);
    expect(sun[0].t.toLowerCase()).toContain('sun');
    expect(filterLessons(lib)).toEqual(lib.lessons);
    expect(filterLessons(lib, { series: 'all' }).length).toBe(lib.lessons.length);
    expect(filterLessons(lib, { house: 13 })).toEqual(lib.lessons);
  });

  it('returns nothing for an impossible combination', () => {
    // House 12 tagged lessons exist for every planet, but course lessons have no house.
    expect(filterLessons(lib, { series: 'course', house: 1 })).toHaveLength(0);
    expect(filterLessons(lib, { series: 'course', query: 'kaalsarp' })).toHaveLength(0);
  });
});

describe('display helpers', () => {
  it('cleans upload boilerplate from titles without losing the meaningful part', () => {
    expect(cleanLessonTitle('Complete analysis of Sun in 5th house || Red Book || By Rahul Bhatnagar, Class 5')).toBe(
      'Complete analysis of Sun in 5th house'
    );
    expect(
      cleanLessonTitle(
        "सूर्य खराब के लक्षण व उपाय || Symptoms of bad sun & it's remedies || Lal Kitab || By-Rahul Bhatnagar"
      )
    ).toBe("सूर्य खराब के लक्षण व उपाय · Symptoms of bad sun & it's remedies");
    const ketu = cleanLessonTitle(
      'Ketu in 10th house/ केतु खाना नंबर-10/दसवें भाव में केतु /Lal kitab/By-:Rahul Bhatnagar, Class-114'
    );
    expect(ketu).toContain('Ketu in 10th house');
    expect(ketu).not.toContain('Rahul');
    expect(ketu).not.toContain('By-');
    expect(cleanLessonTitle('Learn Lal kitab Jyotish step by step Class -1')).toBe(
      'Learn Lal kitab Jyotish step by step Class -1'
    );
    expect(cleanLessonTitle('')).toBe('');
    for (const l of lib.lessons) {
      const cleaned = cleanLessonTitle(l.t);
      expect(cleaned.length, `lesson #${l.n}`).toBeGreaterThan(0);
      expect(cleaned.toLowerCase()).not.toContain('rahul bhatnagar');
    }
  });

  it('formats dates as DD/MM/YY and leaves missing dates blank', () => {
    expect(lessonDate('2023-04-22')).toBe('22/04/23');
    expect(lessonDate('')).toBe('');
    expect(lessonDate('not-a-date')).toBe('');
  });

  it('labels series in English and Hindi', () => {
    expect(seriesLabel(lib, 'kaalsarp', 'en')).toBe('Kaalsarp Yoga');
    expect(seriesLabel(lib, 'kaalsarp', 'hi')).toBe('कालसर्प योग');
    expect(seriesLabel(lib, 'sun', 'hi')).toBe('सूर्य');
    expect(seriesLabel(null, 'sun', 'en')).toBe('sun');
  });

  it('only returns canonical https YouTube links', () => {
    expect(youtubeUrl('https://www.youtube.com/watch?v=8NLralxAXbU')).toBe(
      'https://www.youtube.com/watch?v=8NLralxAXbU'
    );
    expect(youtubeUrl('https://youtu.be/8NLralxAXbU?t=12')).toBe(
      'https://www.youtube.com/watch?v=8NLralxAXbU'
    );
    expect(youtubeUrl('https://m.youtube.com/watch?v=8NLralxAXbU&list=PL1')).toBe(
      'https://www.youtube.com/watch?v=8NLralxAXbU'
    );
    expect(youtubeUrl('8NLralxAXbU')).toBe('https://www.youtube.com/watch?v=8NLralxAXbU');
    expect(youtubeUrl('https://www.youtube.com/shorts/8NLralxAXbU')).toBe(
      'https://www.youtube.com/watch?v=8NLralxAXbU'
    );
    expect(youtubeUrl('javascript:alert(1)')).toBeNull();
    expect(youtubeUrl('https://evil.example/watch?v=8NLralxAXbU')).toBeNull();
    expect(youtubeUrl('https://youtube.com.evil.example/watch?v=8NLralxAXbU')).toBeNull();
    expect(youtubeUrl('https://www.youtube.com/watch?v=short')).toBeNull();
    expect(youtubeUrl('')).toBeNull();
    expect(youtubeUrl(null)).toBeNull();
  });
});

describe('loadLalKitabLibrary', () => {
  afterEach(() => {
    resetLalKitabLibraryCache();
    vi.unstubAllGlobals();
  });

  it('fetches once and reuses the cached library', async () => {
    resetLalKitabLibraryCache();
    const fetchMock = vi.fn((_input: RequestInfo | URL) =>
      Promise.resolve({
        ok: true,
        json: async () => ({ count: 1, series: [], lessons: [sampleLesson] }),
      } as unknown as Response)
    );
    vi.stubGlobal('fetch', fetchMock);
    const first = await loadLalKitabLibrary();
    const second = await loadLalKitabLibrary();
    expect(first?.lessons[0].t).toBe(sampleLesson.t);
    expect(second).toBe(first);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(String(fetchMock.mock.calls[0][0])).toContain('data/lalkitab-lessons.json');
  });

  it('returns null on failure and allows a later retry', async () => {
    resetLalKitabLibraryCache();
    vi.stubGlobal('fetch', vi.fn(() => Promise.resolve({ ok: false, status: 404 } as unknown as Response)));
    expect(await loadLalKitabLibrary()).toBeNull();

    vi.stubGlobal(
      'fetch',
      vi.fn(() =>
        Promise.resolve({
          ok: true,
          json: async () => ({ count: 1, series: [], lessons: [sampleLesson] }),
        } as unknown as Response)
      )
    );
    const retried = await loadLalKitabLibrary();
    expect(retried?.lessons).toHaveLength(1);

    resetLalKitabLibraryCache();
    vi.stubGlobal('fetch', vi.fn(() => Promise.reject(new Error('offline'))));
    expect(await loadLalKitabLibrary()).toBeNull();
  });
});
