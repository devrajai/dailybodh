import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  LEARN_TABS,
  UPAY_SAFETY_NOTE,
  UPAY_TABS,
  loadLearn,
  loadUpay,
  resetGuidanceCaches,
  upayTitle,
  type LearnFile,
  type UpayFile,
} from './guidance';

const shippedUpay = JSON.parse(
  fs.readFileSync(fileURLToPath(new URL('../../public/data/upay.json', import.meta.url)), 'utf8')
) as UpayFile;
const shippedLearn = JSON.parse(
  fs.readFileSync(fileURLToPath(new URL('../../public/data/learn.json', import.meta.url)), 'utf8')
) as LearnFile;

const okJson = (data: unknown) =>
  Promise.resolve({ ok: true, status: 200, json: async () => data } as unknown as Response);

beforeEach(() => resetGuidanceCaches());
afterEach(() => {
  vi.unstubAllGlobals();
  resetGuidanceCaches();
});

describe('shipped upay and learn packs', () => {
  it('ships remedies, mantras and puja guides with Hindi titles and summaries', () => {
    expect(shippedUpay.remedies).toHaveLength(6);
    expect(shippedUpay.mantras).toHaveLength(11);
    expect(shippedUpay.pujas).toHaveLength(7);
    for (const r of shippedUpay.remedies) {
      expect(r.id).toBeTruthy();
      expect(r.title.length).toBeGreaterThan(0);
      expect(r.titleHi).toMatch(/[\u0900-\u097F]/);
      expect(r.textHi).toMatch(/[\u0900-\u097F]/);
      expect(r.s2.length).toBeGreaterThan(0);
      expect(r.steps.length).toBeGreaterThan(0);
    }
    for (const p of shippedUpay.pujas) {
      expect(p.titleHi).toMatch(/[\u0900-\u097F]/);
      expect(p.textHi).toMatch(/[\u0900-\u097F]/);
      expect(p.samagri.length).toBeGreaterThan(0);
      expect(p.steps.length).toBeGreaterThan(0);
    }
    for (const m of shippedUpay.mantras) {
      expect(m.text).toMatch(/[\u0900-\u097F]/);
      expect(m.translit.length).toBeGreaterThan(0);
      expect(m.meaningEn.length).toBeGreaterThan(0);
      expect(m.meaningHi).toMatch(/[\u0900-\u097F]/);
    }
  });

  it('ships doshas, Jyotish basics and classical text notes', () => {
    expect(shippedLearn.doshas.items).toHaveLength(10);
    expect(shippedLearn.jyotish.items).toHaveLength(30);
    expect(shippedLearn.shastra.items).toHaveLength(17);
    for (const section of [shippedLearn.doshas, shippedLearn.jyotish, shippedLearn.shastra]) {
      expect(section.title.length).toBeGreaterThan(0);
      expect(section.description.length).toBeGreaterThan(0);
      for (const item of section.items) {
        expect(item.id).toBeTruthy();
        expect(item.title.length).toBeGreaterThan(0);
        expect(item.s1.length).toBeGreaterThan(0);
        expect(item.s2.length).toBeGreaterThan(0);
      }
    }
  });
});

describe('guidance loaders', () => {
  it('loads upay.json once and caches the shared result', async () => {
    const fetchMock = vi.fn((_input: RequestInfo | URL) => okJson(shippedUpay));
    vi.stubGlobal('fetch', fetchMock);
    const [a, b] = await Promise.all([loadUpay(), loadUpay()]);
    expect(a).toBe(b);
    expect(a?.remedies).toHaveLength(6);
    const c = await loadUpay();
    expect(c).toBe(a);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(String(fetchMock.mock.calls[0][0])).toMatch(/data\/upay\.json$/);
  });

  it('returns null for a failed upay pack and retries on the next call', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({ ok: false, status: 503, json: async () => null } as unknown as Response)
      .mockImplementationOnce(() => okJson(shippedUpay));
    vi.stubGlobal('fetch', fetchMock);
    expect(await loadUpay()).toBeNull();
    const retried = await loadUpay();
    expect(retried?.mantras).toHaveLength(11);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('rejects a malformed upay response and allows a retry', async () => {
    const fetchMock = vi
      .fn()
      .mockImplementationOnce(() => okJson({ remedies: [] }))
      .mockImplementationOnce(() => okJson(shippedUpay));
    vi.stubGlobal('fetch', fetchMock);
    expect(await loadUpay()).toBeNull();
    expect(await loadUpay()).not.toBeNull();
  });

  it('loads learn.json once, caches it and recovers from network failures', async () => {
    const fetchMock = vi
      .fn()
      .mockRejectedValueOnce(new Error('offline'))
      .mockImplementationOnce(() => okJson(shippedLearn));
    vi.stubGlobal('fetch', fetchMock);
    expect(await loadLearn()).toBeNull();
    const first = await loadLearn();
    expect(first?.doshas.items).toHaveLength(10);
    expect(await loadLearn()).toBe(first);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(String(fetchMock.mock.calls[1][0])).toMatch(/data\/learn\.json$/);
  });
});

describe('guidance labels', () => {
  it('resolves remedy/puja titles in Hindi with English fallback', () => {
    expect(upayTitle({ title: 'Health', titleHi: 'स्वास्थ्य' }, 'hi')).toBe('स्वास्थ्य');
    expect(upayTitle({ title: 'Health', titleHi: 'स्वास्थ्य' }, 'en')).toBe('Health');
    expect(upayTitle({ title: 'Health' }, 'hi')).toBe('Health');
  });

  it('provides bilingual tab labels and safety note', () => {
    expect(UPAY_TABS.map((t) => t.id)).toEqual(['remedies', 'mantras', 'pujas']);
    expect(LEARN_TABS.map((t) => t.id)).toEqual(['doshas', 'jyotish', 'shastra']);
    expect(UPAY_TABS.every((t) => t.label.en.length > 0 && /[\u0900-\u097F]/.test(t.label.hi))).toBe(true);
    expect(LEARN_TABS.every((t) => t.label.en.length > 0 && /[\u0900-\u097F]/.test(t.label.hi))).toBe(true);
    expect(UPAY_SAFETY_NOTE.en).toContain('not medical treatment');
    expect(UPAY_SAFETY_NOTE.hi).toContain('चिकित्सा');
  });
});
