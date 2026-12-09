'use strict';
// Every answer in CatchFables is worked out by code or read from a reviewed table, then worked out
// again by the checker in tools/build-bank.js. These tests rebuild the bank, confirm the committed
// file matches, and hold the promises the game makes to children and their grown-ups.
const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync, existsSync, mkdtempSync, rmSync } = require('node:fs');
const { join } = require('node:path');
const { tmpdir } = require('node:os');
const Fables = require('../fables-core/fables.js');
const { build, allProblems, checkPuzzle, KINDS, WORD_LIMIT } = require('../tools/build-bank.js');
const { buildSite, loadBank } = require('../tools/build-site.js');

const ROOT = join(__dirname, '..');
const data = (f) => JSON.parse(readFileSync(join(ROOT, 'data', f), 'utf8'));
const unversioned = (list) => list.map(({ puzzleVersion, ...p }) => p);
const committed = loadBank();
const dailyParts = committed.daily.flatMap((d) => d.parts);
const everyLevel = [...dailyParts, ...committed.unlimited].flatMap((p) => ['early', 'big'].filter((l) => p[l]).map((l) => ({ p, l, d: p[l] })));

test('the committed bank is exactly what the builder makes', () => {
  assert.deepEqual(committed, JSON.parse(JSON.stringify(build())));
});

test('the bank passes the core checks: IDs, serials, Sunday capstones', () => {
  assert.deepEqual(Fables.validateBank(committed), { ok: true, errors: [] });
  assert.ok(committed.daily.length >= 28, 'four weeks of daily rounds, the three before launch held to the week after');
  assert.equal(committed.daily[0].date, '2026-12-10', 'daily rounds start on launch day, a Thursday');
  for (const l of [1, 2]) assert.ok(committed.unlimited.filter((p) => p.level === l).length >= 40, `at least 40 Unlimited puzzles at level ${l}`);
});

test('every answer is worked out again by the checker, and none disagrees', () => {
  assert.deepEqual(allProblems(committed), []);
});

test('a round is three puzzles of one kind, Monday to Saturday, and Sunday is one of each', () => {
  committed.daily.forEach((day) => {
    const i = (Fables.weekday(day.date) + 6) % 7; // Monday 0 to Sunday 6
    const kinds = day.parts.map((p) => p.kind);
    if (i % 7 === 6) assert.deepEqual(kinds, KINDS, day.id);
    else {
      assert.equal(kinds.length, 3, day.id);
      assert.equal(new Set(kinds).size, 1, day.id);
      if (i % 7 < 4) assert.equal(kinds[0], KINDS[i % 7], `${day.id}: Monday to Thursday go in order`);
    }
    for (const p of day.parts) assert.ok(p.early && p.big, `${p.id} is built at both levels`);
  });
});

test('every prompt fits its level: at most 20 words for Early reader, 35 for Big kid', () => {
  assert.deepEqual(WORD_LIMIT, { early: 20, big: 35 });
  for (const { p, l, d } of everyLevel) {
    const n = `${d.say} ${d.ask}`.split(/\s+/).filter(Boolean).length;
    assert.ok(n <= WORD_LIMIT[l], `${p.id} ${l}: ${n} words`);
  }
});

test('every "Does that make sense?" pair is at least ten times apart', () => {
  const things = new Map(data('sizes.json').things.map((t) => [t.id, t]));
  const sense = everyLevel.filter(({ p }) => p.kind === 'sense');
  assert.ok(sense.length > 0);
  for (const { p, d } of sense) {
    const big = things.get(d.big)[d.dim];
    const small = things.get(d.small)[d.dim];
    assert.ok(big / small >= 10, `${p.id}: ${d.big} and ${d.small} are ${(big / small).toFixed(1)} times apart`);
  }
});

test('every "Real or made-up?" fact has a source, and none is used twice', () => {
  const real = everyLevel.filter(({ p }) => p.kind === 'real');
  for (const { p, d } of real) assert.ok(d.source && /^https:\/\//.test(d.source.url) && d.source.says, `${p.id} has no source`);
  const ids = real.map(({ d }) => d.fact);
  assert.equal(new Set(ids).size, ids.length);
});

test('every data table the answers come from is marked reviewed', () => {
  for (const f of ['facts.json', 'sizes.json', 'rhymes.json']) {
    const t = data(f);
    assert.equal(t.review, 'reviewed', `data/${f} is "${t.review}": review it in review-data.html, then set review and reviewed_by`);
    assert.ok(t.reviewed_by, `data/${f} needs reviewed_by`);
  }
});

test('the checker catches a robot marked wrong when it is right', () => {
  const p = dailyParts.find((q) => q.kind === 'check');
  assert.ok(checkPuzzle('check', 'early', { ...p.early, right: !p.early.right }).length > 0);
});

test('stars are for playing: the game turns on effort and never times or scores a child', () => {
  const game = readFileSync(join(ROOT, 'game.js'), 'utf8');
  assert.match(game, /effort:\s*true/);
  assert.match(game, /maxAttempts:\s*2/);
  assert.doesNotMatch(game, /setTimeout\([^)]*(timer|countdown)/i);
});

test('nothing is sent anywhere: no fonts, trackers or other hosts in the page', () => {
  for (const f of ['index.html', 'grown-ups.html', 'game.js', 'game.css']) {
    const text = readFileSync(join(ROOT, f), 'utf8');
    assert.doesNotMatch(text, /fonts\.googleapis|fonts\.gstatic|google-analytics|googletagmanager/, f);
    assert.doesNotMatch(text, /\bfetch\(|XMLHttpRequest|sendBeacon/, f);
  }
});

test('the published site holds only daily puzzles through today', () => {
  const out = mkdtempSync(join(tmpdir(), 'catchfables-'));
  try {
    const tenth = Fables.addDays(committed.firstDay, 9);
    const r = buildSite(tenth, out);
    assert.equal(r.daily, 10);
    const sandbox = {};
    new Function('window', readFileSync(join(out, 'puzzles', 'bank.js'), 'utf8'))(sandbox);
    assert.equal(sandbox.CATCHFABLES_BANK.daily.at(-1).date, tenth);
    assert.equal(sandbox.CATCHFABLES_BANK.unlimited.length, committed.unlimited.length);
    for (const f of ['index.html', 'grown-ups.html', 'fables-core/kids/kit.js', 'art/scenes.js', 'icons/icon.svg'])
      assert.ok(existsSync(join(out, f)), `${f} is published`);
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
});

// After the first publish, test/fixtures/bank-v1.json pins the first edition: extending the bank
// must leave every published puzzle exactly as it was, IDs and serials included.
test('extending the bank never changes a puzzle that already exists', { skip: !existsSync(join(__dirname, 'fixtures', 'bank-v1.json')) && 'not pinned until the first publish' }, () => {
  const v1 = JSON.parse(readFileSync(join(__dirname, 'fixtures', 'bank-v1.json'), 'utf8'));
  assert.deepEqual(unversioned(committed.daily.slice(0, v1.daily.length)), v1.daily);
  assert.deepEqual(unversioned(committed.unlimited.slice(0, v1.unlimited.length)), v1.unlimited);
});

test('the vendored core matches its VERSION', () => {
  assert.equal(Fables.VERSION, readFileSync(join(ROOT, 'fables-core', 'VERSION'), 'utf8').trim());
});

test('players see pounds and ounces, feet and inches, never kilograms or meters', () => {
  const { usAmount } = require('../tools/units.js');
  assert.equal(usAmount(300, 'kg'), 'about 660 pounds');
  assert.equal(usAmount(0.06, 'kg'), 'about 2 ounces');
  assert.equal(usAmount(2.2, 'm'), 'about 7 feet 3 inches');
  assert.equal(usAmount(0.18, 'm'), 'about 7 inches');
  for (const { p, l, d } of everyLevel) {
    const text = [d.say, d.ask, d.why, d.hint].filter(Boolean).join(' ');
    assert.doesNotMatch(text, /\d\s*(kg|g|m|cm|km)\b|kilogram|meter|metre/i, `${p.id} ${l}`);
  }
});
