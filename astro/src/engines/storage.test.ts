import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  FULL_BACKUP_APP,
  exportFullBackup,
  parseFullBackup,
  restoreFullBackup,
} from './storage';

class MemoryStorage {
  private map = new Map<string, string>();
  get length() {
    return this.map.size;
  }
  key(i: number) {
    return Array.from(this.map.keys())[i] ?? null;
  }
  getItem(k: string) {
    return this.map.has(k) ? this.map.get(k)! : null;
  }
  setItem(k: string, v: string) {
    this.map.set(k, String(v));
  }
  removeItem(k: string) {
    this.map.delete(k);
  }
  clear() {
    this.map.clear();
  }
}

describe('full offline backup', () => {
  beforeEach(() => {
    (globalThis as { localStorage?: unknown }).localStorage = new MemoryStorage();
  });
  afterEach(() => {
    delete (globalThis as { localStorage?: unknown }).localStorage;
  });

  it('exports only keys owned by the app', () => {
    localStorage.setItem('dailybodh_astro_profiles_v1', '[{"id":"a"}]');
    localStorage.setItem('dailybodh_astro_lang_v1', 'hi');
    localStorage.setItem('dailybodh_sukhi_report_v1', '{"years":[]}');
    localStorage.setItem('dailybodh_sukhi_chat_v1', '[]');
    localStorage.setItem('other_site_key', 'secret');
    localStorage.setItem('dailybodh_astro_', 'edge');

    const backup = exportFullBackup();
    expect(backup.app).toBe(FULL_BACKUP_APP);
    expect(backup.version).toBe(1);
    expect(Object.keys(backup.data).sort()).toEqual([
      'dailybodh_astro_',
      'dailybodh_astro_lang_v1',
      'dailybodh_astro_profiles_v1',
      'dailybodh_sukhi_chat_v1',
      'dailybodh_sukhi_report_v1',
    ]);
    expect(backup.data['other_site_key']).toBeUndefined();
    expect(() => new Date(backup.exportedAt).toISOString()).not.toThrow();
  });

  it('round-trips through JSON and restores every key', () => {
    localStorage.setItem('dailybodh_astro_profiles_v1', '[{"id":"p1","name":"Asha"}]');
    localStorage.setItem('dailybodh_sukhi_report_v1', '{"summary":"ok"}');
    const raw = JSON.stringify(exportFullBackup());

    localStorage.clear();
    expect(exportFullBackup().data).toEqual({});

    const parsed = parseFullBackup(raw);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    const count = restoreFullBackup(parsed.backup);
    expect(count).toBe(2);
    expect(localStorage.getItem('dailybodh_astro_profiles_v1')).toBe('[{"id":"p1","name":"Asha"}]');
    expect(localStorage.getItem('dailybodh_sukhi_report_v1')).toBe('{"summary":"ok"}');
  });

  it('rejects malformed or foreign files without touching storage', () => {
    localStorage.setItem('dailybodh_astro_lang_v1', 'en');
    expect(parseFullBackup('not json')).toEqual({ ok: false, error: 'invalid-json' });
    expect(parseFullBackup('[]')).toEqual({ ok: false, error: 'invalid-format' });
    expect(parseFullBackup('{"app":"someone-else","data":{}}')).toEqual({ ok: false, error: 'invalid-format' });
    expect(parseFullBackup(`{"app":"${FULL_BACKUP_APP}","data":{}}`)).toEqual({ ok: false, error: 'empty' });
    expect(
      parseFullBackup(JSON.stringify({ app: FULL_BACKUP_APP, data: { 'evil_key': 'x' } }))
    ).toEqual({ ok: false, error: 'invalid-format' });
    expect(
      parseFullBackup(JSON.stringify({ app: FULL_BACKUP_APP, data: { dailybodh_astro_lang_v1: 42 } }))
    ).toEqual({ ok: false, error: 'invalid-format' });
    expect(localStorage.getItem('dailybodh_astro_lang_v1')).toBe('en');
  });

  it('ignores foreign keys even when handed a hand-built backup object', () => {
    const count = restoreFullBackup({
      app: FULL_BACKUP_APP,
      version: 1,
      exportedAt: '',
      data: { dailybodh_astro_lang_v1: 'hi', evil_key: 'x' },
    });
    expect(count).toBe(1);
    expect(localStorage.getItem('dailybodh_astro_lang_v1')).toBe('hi');
    expect(localStorage.getItem('evil_key')).toBeNull();
  });
});
