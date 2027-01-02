const test = require('node:test');
const assert = require('node:assert');
const crypto = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const ROOT = path.resolve(__dirname, '..');
const TOOL = path.join(ROOT, 'tools', 'import_scripthaul.py');
const ASTRO_LIB = path.join(ROOT, 'astro', 'public', 'data', 'lalkitab-lessons.json');
const DOCS_LIB = path.join(ROOT, 'docs', 'data', 'lalkitab-lessons.json');
const FIXTURE = path.join(process.env.TMPDIR || os.tmpdir(), 'lk-src');

const readJson = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));
const videoId = (url) => {
  const m = /[?&]v=([A-Za-z0-9_-]{11})/.exec(url || '');
  return m ? m[1] : '';
};
const mkTmp = (prefix) => fs.mkdtempSync(path.join(os.tmpdir(), prefix));

function runTool(args) {
  return spawnSync('python3', [TOOL, ...args], { cwd: ROOT, encoding: 'utf8' });
}

function sha256(file) {
  return crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
}

function findManifests(dir) {
  const out = [];
  const walk = (d) => {
    for (const entry of fs.readdirSync(d, { withFileTypes: true })) {
      const full = path.join(d, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.isFile() && entry.name === 'manifest.json') out.push(full);
    }
  };
  walk(dir);
  return out.sort();
}

function assertTitleIndex(docs) {
  const { lessons, keys, titles } = docs;
  assert.ok(lessons.length > 0);
  assert.deepStrictEqual(keys, titles, 'keys and titles are both rebuilt from lesson titles');
  const expected = new Map();
  lessons.forEach((lesson, idx) => {
    const words = new Set((lesson.t.toLowerCase().match(/[a-z]{4,}/g) || []));
    for (const w of words) {
      if (!expected.has(w)) expected.set(w, []);
      expected.get(w).push(idx);
    }
  });
  assert.deepStrictEqual(Object.keys(keys).sort(), [...expected.keys()].sort());
  for (const [word, ids] of Object.entries(titles)) {
    assert.match(word, /^[a-z]{4,}$/);
    assert.deepStrictEqual(ids, expected.get(word));
    assert.strictEqual(new Set(ids).size, ids.length, `no duplicate lesson indices for ${word}`);
    for (const id of ids) assert.ok(id >= 0 && id < lessons.length);
  }
}

test('import_scripthaul classifies every current Astro title identically and strips gist', (t) => {
  const tmp = mkTmp('dailybodh-parity-');
  t.after(() => fs.rmSync(tmp, { recursive: true, force: true }));
  const astro = readJson(ASTRO_LIB);
  const astroCount = astro.lessons.length;
  assert.ok(astroCount >= 493);
  const srcDir = path.join(tmp, 'parity-src');
  fs.mkdirSync(srcDir, { recursive: true });
  const manifest = {
    version: 1,
    generator: 'test',
    job: { source_title: 'Red book astrology free course' },
    videos: astro.lessons.map((l) => ({
      video_id: videoId(l.u),
      title: l.t,
      published_at: l.d ? `${l.d}T00:00:00Z` : null,
      status: 'cached',
      output_file: `transcripts/${l.n}.txt`,
    })),
  };
  fs.writeFileSync(path.join(srcDir, 'manifest.json'), JSON.stringify(manifest));
  // A transcript file next to the manifest must never be read.
  fs.mkdirSync(path.join(srcDir, 'transcripts'), { recursive: true });
  fs.writeFileSync(path.join(srcDir, 'transcripts', '1.txt'), 'SECRET_TRANSCRIPT_MARKER');

  const out = path.join(tmp, 'docs.json');
  const astroOut = path.join(tmp, 'astro.json');
  const res = runTool([srcDir, '--replace', '--out', out, '--astro-out', astroOut]);
  assert.strictEqual(res.status, 0, res.stderr);
  assert.ok(fs.existsSync(out));
  assert.ok(fs.existsSync(astroOut));

  const docs = readJson(out);
  assert.strictEqual(docs.count, astroCount);
  assert.strictEqual(docs.lessons.length, astroCount);
  for (const l of docs.lessons) {
    assert.deepStrictEqual(Object.keys(l).sort(), ['d', 'n', 't', 'u']);
    assert.ok(!('gist' in l));
  }
  assert.ok(!fs.readFileSync(out, 'utf8').includes('SECRET_TRANSCRIPT_MARKER'));
  assert.ok(!fs.readFileSync(out, 'utf8').includes('"gist"'));
  assertTitleIndex(docs);
  assert.ok(docs.titles.kitab && docs.titles.kitab.length > 100);
  assert.ok(!('rahul' in docs.titles) || docs.titles.rahul.length < astroCount);

  const importedAstro = readJson(astroOut);
  assert.strictEqual(importedAstro.count, astroCount);
  assert.deepStrictEqual(importedAstro.series, astro.series);
  assert.strictEqual(importedAstro.source, astro.source);
  const byId = new Map(importedAstro.lessons.map((l) => [videoId(l.u), l]));
  assert.strictEqual(byId.size, astroCount);
  for (const original of astro.lessons) {
    const id = videoId(original.u);
    const got = byId.get(id);
    assert.ok(got, `missing video ${id}`);
    for (const field of ['s', 'pl', 'h', 'ks']) {
      assert.deepStrictEqual(got[field], original[field], `${id} field ${field}`);
    }
    assert.strictEqual(got.u, original.u);
    assert.strictEqual(got.d, original.d);
  }
});

test('ScriptHaul folder import: filters unrelated playlists, dedupes videos, merges without touching originals', { skip: !fs.existsSync(FIXTURE) && `fixture not found at ${FIXTURE}` }, (t) => {
  const tmp = mkTmp('dailybodh-fixture-');
  t.after(() => fs.rmSync(tmp, { recursive: true, force: true }));

  const manifests = findManifests(FIXTURE);
  assert.ok(manifests.length >= 17);
  const beforeHash = sha256(manifests[0]);
  const beforeMtimes = manifests.map((f) => fs.statSync(f).mtimeMs);

  // Mirror the tool's playlist relevance rule independently to compute expectations.
  const unrelatedRe = /algo(?:rithmic)?\s*trading|python|crypto(?:currency)?|automation|forex|stock\s*(?:market|trading)|share\s*market|\btrading\b/i;
  const astrologyRe = /lal\s*kitab|red\s*book|jyotish|astrolog|horoscope|kundli|किताब|ज्योतिष|कुंडली|ग्रह|भाव|राशि|युति|उपाय|कालसर्प|remed(?:y|ies)|upay|planet|sun|moon|mars|mercury|jupiter|venus|saturn|rahu|ketu|सूर्य|चंद्र|चन्द्र|मंगल|बुध|बृहस्पत|गुरु|शुक्र|शनि|राहु|केतु/i;
  const relevant = new Map();
  const unrelatedOnly = new Set();
  const relevantIds = new Set();
  let includedPlaylists = 0;
  let skippedPlaylists = 0;
  for (const file of manifests) {
    const m = readJson(file);
    const title = String((m.job && m.job.source_title) || m.archive_root || '').replace(/\s+/g, ' ').trim();
    const isRelevant = !unrelatedRe.test(title) && astrologyRe.test(title);
    if (!isRelevant) {
      skippedPlaylists++;
      for (const v of m.videos || []) {
        if (v.video_id && !relevantIds.has(v.video_id)) unrelatedOnly.add(v.video_id);
      }
      continue;
    }
    includedPlaylists++;
    for (const v of m.videos || []) {
      if (!v.video_id) continue;
      relevantIds.add(v.video_id);
      if (!relevant.has(v.video_id)) {
        relevant.set(v.video_id, {
          title: String(v.title || '').replace(/\s+/g, ' ').trim(),
          date: /^(\d{4}-\d{2}-\d{2})/.exec(v.published_at || '')?.[1] || '',
        });
      }
    }
  }
  for (const id of relevantIds) unrelatedOnly.delete(id);
  assert.ok(skippedPlaylists >= 3);
  assert.ok(unrelatedOnly.size > 0);
  assert.strictEqual(relevant.size, 498, 'fixture contains 498 unique astrology videos');

  // Merge into a copy of the current docs index. Expectations are derived from
  // the existing index so autopilot data updates never break this test.
  const oldDocs = readJson(DOCS_LIB);
  const oldIds = oldDocs.lessons.map((l) => videoId(l.u));
  const oldCount = oldDocs.lessons.length;
  assert.strictEqual(oldDocs.count, oldCount);
  const fixtureNewIds = [...relevant.keys()].filter((id) => !oldIds.includes(id));
  assert.ok(fixtureNewIds.length >= 5);
  const expectedAllIds = new Set([...oldIds, ...relevant.keys()]);
  const expectedTotal = expectedAllIds.size;
  assert.strictEqual(oldCount + fixtureNewIds.length, expectedTotal);

  const mergedOut = path.join(tmp, 'merged.json');
  const astroOut = path.join(tmp, 'astro.json');
  fs.copyFileSync(DOCS_LIB, mergedOut);

  const res = runTool([FIXTURE, '--out', mergedOut, '--astro-out', astroOut]);
  assert.strictEqual(res.status, 0, res.stderr);
  assert.match(res.stdout, /manifests read: 31/);
  assert.match(res.stdout, /3 unrelated skipped/);

  const docs = readJson(mergedOut);
  assert.strictEqual(docs.count, expectedTotal);
  assert.strictEqual(docs.lessons.length, expectedTotal);
  assert.ok(!fs.readFileSync(mergedOut, 'utf8').includes('"gist"'));
  assertTitleIndex(docs);

  // Existing lessons keep their order and links; new fixture videos are appended by date.
  assert.deepStrictEqual(docs.lessons.slice(0, oldCount).map((l) => videoId(l.u)), oldIds);
  const appended = docs.lessons.slice(oldCount);
  assert.deepStrictEqual(appended.map((l) => videoId(l.u)).sort(), [...fixtureNewIds].sort());
  const appendedDates = appended.map((l) => l.d);
  assert.deepStrictEqual(appendedDates, [...appendedDates].sort());

  const outputIds = new Set(docs.lessons.map((l) => videoId(l.u)));
  assert.strictEqual(outputIds.size, expectedTotal);
  for (const id of relevant.keys()) assert.ok(outputIds.has(id), `relevant video missing: ${id}`);
  for (const id of oldIds) assert.ok(outputIds.has(id), `existing video dropped: ${id}`);
  for (const id of unrelatedOnly) assert.ok(!outputIds.has(id), `unrelated video leaked into library: ${id}`);

  const astro = readJson(astroOut);
  assert.strictEqual(astro.count, expectedTotal);
  assert.strictEqual(astro.lessons.length, expectedTotal);
  assert.deepStrictEqual(astro.series.map((s) => s.id), [
    'course', 'sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn',
    'rahu', 'ketu', 'yuti', 'kaalsarp', 'upay', 'special',
  ]);
  for (const l of astro.lessons) {
    assert.deepStrictEqual(Object.keys(l).sort(), ['d', 'n', 'pl', 's', 't', 'u'].concat(l.h ? ['h'] : []).concat(l.ks ? ['ks'] : []).sort());
    assert.ok(l.pl.length <= 9);
  }
  // Existing Astro lessons still classify identically after the merge.
  const oldAstro = readJson(ASTRO_LIB);
  const astroById = new Map(astro.lessons.map((l) => [videoId(l.u), l]));
  for (const old of oldAstro.lessons) {
    const got = astroById.get(videoId(old.u));
    for (const field of ['s', 'pl', 'h', 'ks']) assert.deepStrictEqual(got[field], old[field]);
  }

  // Originals were read-only.
  assert.strictEqual(sha256(manifests[0]), beforeHash);
  assert.deepStrictEqual(manifests.map((f) => fs.statSync(f).mtimeMs), beforeMtimes);
});

test('ZIP import reads manifests in memory, skips unrelated playlists, and never reads transcripts', (t) => {
  const tmp = mkTmp('dailybodh-zip-');
  t.after(() => fs.rmSync(tmp, { recursive: true, force: true }));
  const zipPath = path.join(tmp, 'export.zip');
  const makeZip = `
import json, sys, zipfile
def j(o): return json.dumps(o, ensure_ascii=False)
ok = {
  "job": {"source_title": "Ketu in all houses"},
  "videos": [
    {"video_id": "AAAAAAAAAAA", "title": "Ketu in 1st house", "published_at": "2025-01-02T10:00:00Z", "output_file": "transcripts/secret.txt"},
    {"video_id": "BBBBBBBBBBB", "title": "Ketu in 2nd house", "published_at": "2025-01-01T10:00:00Z", "output_file": "transcripts/secret2.txt"}
  ]
}
algo = {
  "job": {"source_title": "Algo Trading with Python FREE Masterclass"},
  "videos": [{"video_id": "CCCCCCCCCCC", "title": "Python algo trading lesson", "published_at": "2025-01-03T10:00:00Z"}]
}
with zipfile.ZipFile(sys.argv[1], "w") as z:
    z.writestr("export/Ketu in all houses/manifest.json", j(ok))
    z.writestr("export/Algo Trading/manifest.json", j(algo))
    z.writestr("export/Ketu in all houses/transcripts/secret.txt", "SECRET_TRANSCRIPT_MARKER नमस्कार " * 40)
`;
  const mk = spawnSync('python3', ['-c', makeZip, zipPath], { encoding: 'utf8' });
  assert.strictEqual(mk.status, 0, mk.stderr);
  const zipHash = sha256(zipPath);

  const out = path.join(tmp, 'docs.json');
  const astroOut = path.join(tmp, 'astro.json');
  const res = runTool([zipPath, '--replace', '--out', out, '--astro-out', astroOut]);
  assert.strictEqual(res.status, 0, res.stderr);
  const docs = readJson(out);
  assert.strictEqual(docs.count, 2);
  assert.deepStrictEqual(docs.lessons.map((l) => videoId(l.u)), ['BBBBBBBBBBB', 'AAAAAAAAAAA']);
  assert.ok(!fs.readFileSync(out, 'utf8').includes('SECRET_TRANSCRIPT_MARKER'));
  assert.ok(!fs.readFileSync(out, 'utf8').includes('CCCCCCCCCCC'));
  assert.strictEqual(readJson(astroOut).count, 2);
  // Nothing was extracted from the archive, and the ZIP is untouched.
  assert.deepStrictEqual(fs.readdirSync(tmp).sort(), ['astro.json', 'docs.json', 'export.zip']);
  assert.strictEqual(sha256(zipPath), zipHash);

  // --include-unrelated opts the algo-trading playlist in.
  const allOut = path.join(tmp, 'all.json');
  const all = runTool([zipPath, '--replace', '--include-unrelated', '--out', allOut]);
  assert.strictEqual(all.status, 0, all.stderr);
  assert.strictEqual(readJson(allOut).count, 3);

  // --dry-run writes nothing.
  const dryOut = path.join(tmp, 'dry.json');
  const dry = runTool([zipPath, '--replace', '--dry-run', '--out', dryOut]);
  assert.strictEqual(dry.status, 0, dry.stderr);
  assert.ok(!fs.existsSync(dryOut));
  assert.match(dry.stdout, /dry run/i);

  // Merge a second folder: duplicate id is refreshed in place, new video appended.
  const secondDir = path.join(tmp, 'second');
  fs.mkdirSync(secondDir);
  fs.writeFileSync(
    path.join(secondDir, 'manifest.json'),
    JSON.stringify({
      job: { source_title: 'Moon in all houses (Lal Kitab astrology)' },
      videos: [
        { video_id: 'AAAAAAAAAAA', title: 'Ketu in 1st house Updated', published_at: '2025-01-02T10:00:00Z' },
        { video_id: 'DDDDDDDDDDD', title: 'Moon in 1st house', published_at: '2025-02-01T10:00:00Z' },
        { video_id: 'BBBBBBBBBBB', title: 'Ketu in 2nd house duplicate', published_at: '2025-01-01T10:00:00Z' },
      ],
    })
  );
  const merged = runTool([secondDir, '--out', out]);
  assert.strictEqual(merged.status, 0, merged.stderr);
  const mergedDocs = readJson(out);
  assert.strictEqual(mergedDocs.count, 3);
  assert.deepStrictEqual(mergedDocs.lessons.map((l) => videoId(l.u)), ['BBBBBBBBBBB', 'AAAAAAAAAAA', 'DDDDDDDDDDD']);
  assert.strictEqual(mergedDocs.lessons[1].t, 'Ketu in 1st house Updated');
  assert.strictEqual(mergedDocs.lessons[0].t, 'Ketu in 2nd house duplicate');
  assert.strictEqual(mergedDocs.lessons[2].t, 'Moon in 1st house');
  assertTitleIndex(mergedDocs);
});

test('import_scripthaul fails cleanly on a missing input', (t) => {
  const tmp = mkTmp('dailybodh-missing-');
  t.after(() => fs.rmSync(tmp, { recursive: true, force: true }));
  const out = path.join(tmp, 'docs.json');
  const res = runTool([path.join(tmp, 'does-not-exist'), '--out', out]);
  assert.strictEqual(res.status, 2);
  assert.match(res.stderr, /no such file or folder/);
  assert.ok(!fs.existsSync(out));
});
