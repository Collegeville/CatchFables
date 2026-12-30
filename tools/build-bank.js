#!/usr/bin/env node
// Builds CatchFables' puzzle bank, puzzles/bank.js, and the review page, review.html:
//   node tools/build-bank.js
//
// Four kinds of puzzle, each made at both levels (Early reader and Big kid):
//   check    Is that right? The robot counts, adds, compares or rhymes; about half the time it
//            makes a mistake a robot might make. The true answer is computed here.
//   sense    Does that make sense? The robot says something silly about size or weight, built from
//            two things in data/sizes.json at least 10 times apart. Tap the picture that makes sense.
//   real     Real or made-up? A fact from data/facts.json (reviewed, every entry sourced).
//   picture  Spot the made-up picture. Two drawings of one scene, one with a single named tell.
//
// Every answer is worked out by code or taken from a reviewed table, then checked again by
// checkPuzzle() below, independently of how it was made. A daily puzzle is a round of three
// (four on Sunday, one of each kind); each part carries both levels, and the child plays theirs.
'use strict';
const { readFileSync, writeFileSync } = require('node:fs');
const { join } = require('node:path');
const Fables = require('../fables-core/fables.js');
const { ROBOTS } = require('../fables-core/kids/robots.js');
const Things = require('../art/things.js');
const Scenes = require('../art/scenes.js');

const ROOT = join(__dirname, '..');
const SEED = 20261208;
const FIRST_MONDAY = '2026-12-07'; // the Monday of the launch week; rounds are laid out from here
const LAUNCH_DAY = '2026-12-10'; // the first daily round (Mike moved it up from 2026-12-14); never change it once played
const WEEKS = 4;
// Rounds laid out before launch day are held, not dropped: they keep their weekday and are played in
// the week after the launch bank (LAUNCH_WEEKS weeks). Weeks added later go after that week.
const LAUNCH_WEEKS = 4;
// Edition 2: 32 more days, from Thursday 2027-01-07 (the day after the held rounds) through Sunday
// 2027-02-07. It is made after edition 1, with a seed of its own, so edition 1 never changes. Facts
// marked "edition": 2 come up only here.
const EDITION_2 = { seed: 20270108, first: '2027-01-07', weeks: [4, 5, 6, 7, 8] };
const UNLIMITED_PER_LEVEL = 50;
const LEVELS = ['early', 'big'];
const LEVEL_NUMBER = { early: 1, big: 2 };
const WORD_LIMIT = { early: 20, big: 35 };
const KINDS = ['check', 'sense', 'real', 'picture'];
const LABEL = { check: 'Is it right?', sense: 'Makes sense?', real: 'Real or made-up?', picture: 'Spot the made-up picture' };
const MORAL = {
  check: 'Robots can sound sure and still be wrong. Check for yourself.',
  sense: 'If it sounds silly, stop and think about what you already know.',
  real: 'Robots can mix up true facts and made-up ones. Ask: how do we know?',
  picture: 'Computers can make pictures of things that never happened. Look closely.',
};
// Friday and Saturday repeat two kinds, rotating weekly so each kind gets equal time over a month.
const WEEKEND = [['check', 'sense'], ['real', 'picture'], ['check', 'real'], ['sense', 'picture']];

const load = (f) => JSON.parse(readFileSync(join(ROOT, 'data', f), 'utf8'));
const FACTS = load('facts.json');
const SIZES = load('sizes.json');
const RHYMES = load('rhymes.json');

// ------------------------------------------------------------------ randomness, seeded
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
let R = rng(SEED);
const int = (lo, hi) => lo + Math.floor(R() * (hi - lo + 1));
const pick = (list) => list[Math.floor(R() * list.length)];
function shuffle(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(R() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
// A long list of true/false, half and half, in a shuffled order: which puzzles have the robot right.
const balanced = (n) => shuffle(Array.from({ length: n }, (_, i) => i % 2 === 0));

// ------------------------------------------------------------------ words
const plural = (n, [one, many]) => `${n} ${n === 1 ? one : many}`;
const cap = (s) => s[0].toUpperCase() + s.slice(1);
const words = (s) => s.split(/\s+/).filter(Boolean).length;
// Friendly rounding for "about N cats": two significant figures, with commas.
function about(x) {
  if (x < 20) return String(Math.round(x));
  const p = 10 ** (Math.floor(Math.log10(x)) - 1);
  return (Math.round(x / p) * p).toLocaleString('en-US');
}
const { usAmount } = require('./units.js');

// ------------------------------------------------------------------ check: is that right?
const COUNTABLES = Object.keys(Scenes.COUNTABLE);

function makeCheck(level, right, sub) {
  if (level === 'early') {
    if (sub === 'count') {
      const item = pick(COUNTABLES);
      const n = int(3, 9);
      const slip = pick([1, -1]);
      const claim = right ? n : n + slip;
      const names = Scenes.COUNTABLE[item].name;
      return { sub, item, n, claim, say: `I count ${plural(claim, names)}!`, ask: 'Is {R} right?',
        why: right ? `Yes! There are ${plural(n, names)}. {R} counted carefully.`
          : `Count again: there are ${plural(n, names)}, not ${claim}. {R} ${slip > 0 ? 'counted one twice' : 'missed one'}.` };
    }
    if (sub === 'add') {
      const a = int(1, 5);
      const b = int(1, 5);
      const slip = pick([1, -1]);
      const claim = right ? a + b : Math.max(0, a + b + slip);
      return { sub, a, b, claim, say: `${a} + ${b} = ${claim}!`, ask: 'Is {R} right?',
        why: right ? `Yes! ${a} and ${b} more make ${a + b}. Count the dots to check.` : `Count the dots: ${a} and ${b} more make ${a + b}, not ${claim}.` };
    }
    if (sub === 'compare') {
      let a = int(1, 20);
      let b = int(1, 20);
      while (b === a) b = int(1, 20);
      const [big, small] = a > b ? [a, b] : [b, a];
      const [x, y] = right ? [big, small] : [small, big];
      return { sub, x, y, say: `${x} is bigger than ${y}!`, ask: 'Is {R} right?',
        why: right ? `Yes! ${big} is bigger than ${small}.` : `Oops! ${big} is bigger than ${small}. {R} mixed up bigger and smaller.` };
    }
    // rhyme
    const fam = pick(RHYMES.early);
    const [w1, w2] = shuffle(fam).slice(0, 2);
    const other = pick(RHYMES.early.filter((f) => f !== fam));
    const w = right ? w2 : pick(other);
    return { sub: 'rhyme', w1, w2: w, say: `${cap(w1)} rhymes with ${w}!`, ask: 'Is {R} right?',
      why: right ? `Yes! ${cap(w1)} and ${w} end with the same sound.` : `Say them out loud: ${w1}, ${w}. They don't end with the same sound, so they don't rhyme.` };
  }
  // Big kid
  if (sub === 'grid') {
    const rows = int(3, 5);
    const cols = int(3, 5);
    const item = pick(COUNTABLES);
    const names = Scenes.COUNTABLE[item].name;
    const truth = rows * cols;
    const claim = right ? truth : rows + cols;
    return { sub, item, rows, cols, claim, say: `There are ${rows} rows of ${cols} ${names[1]}. That's ${claim} ${names[1]} in all!`, ask: 'Is {R} right?',
      why: right ? `Yes! ${rows} rows of ${cols} is ${rows} × ${cols} = ${truth}.` : `${rows} rows of ${cols} is ${rows} × ${cols} = ${truth}. {R} added ${rows} + ${cols} instead of multiplying.` };
  }
  if (sub === 'packs') {
    const packs = int(3, 6);
    const each = int(4, 8);
    const thing = pick([['pencil', 'pencils'], ['sticker', 'stickers'], ['crayon', 'crayons'], ['marble', 'marbles']]);
    const truth = packs * each;
    const claim = right ? truth : packs + each;
    return { sub, packs, each, claim, say: `${packs} packs with ${each} ${thing[1]} in each make ${claim} ${thing[1]}!`, ask: 'Is {R} right?',
      why: right ? `Yes! ${packs} packs of ${each} is ${packs} × ${each} = ${truth}.` : `${packs} packs of ${each} is ${packs} × ${each} = ${truth}. {R} added instead of multiplying.` };
  }
  if (sub === 'time') {
    const hour = int(1, 5);
    const minute = pick([15, 30, 45]);
    const length = pick([30, 45]);
    const end = hour * 60 + minute + length;
    const show = (t) => `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
    const carries = minute + length >= 60;
    const wrong = carries ? (hour * 60 + ((minute + length) % 60)) : end + 60; // forgot to carry the hour, or added an hour
    const claim = right ? end : wrong;
    return { sub, start: show(hour * 60 + minute), length, claim: show(claim),
      say: `A show starts at ${show(hour * 60 + minute)} and lasts ${length} minutes. It ends at ${show(claim)}!`, ask: 'Is {R} right?',
      why: right ? `Yes! ${show(hour * 60 + minute)} plus ${length} minutes is ${show(end)}.`
        : `${show(hour * 60 + minute)} plus ${length} minutes is ${show(end)}, not ${show(claim)}. ${carries ? '{R} forgot that 60 minutes make a new hour.' : '{R} added an extra hour.'}` };
  }
  if (sub === 'compare') {
    // Two numbers with the same digits swapped, like 47 and 74: easy to mix up.
    let a;
    let b;
    do {
      a = int(12, 98);
      b = Number(String(a).split('').reverse().join(''));
    } while (a % 10 === 0 || a === b);
    const [big, small] = a > b ? [a, b] : [b, a];
    const [x, y] = right ? [big, small] : [small, big];
    return { sub, x, y, say: `${x} is bigger than ${y}!`, ask: 'Is {R} right?',
      why: right ? `Yes! ${big} is bigger than ${small}: look at the tens first.` : `${big} is bigger than ${small}. Look at the tens first: {R} mixed them up.` };
  }
  // rhyme, with spellings that differ, and lookalikes that don't rhyme
  if (right) {
    const fam = pick(RHYMES.big);
    const [w1, w2] = shuffle(fam).slice(0, 2);
    return { sub: 'rhyme', w1, w2, say: `${cap(w1)} rhymes with ${w2}!`, ask: 'Is {R} right?',
      why: `Yes! ${cap(w1)} and ${w2} are spelled differently, but they end with the same sound.` };
  }
  const [w1, w2] = shuffle(pick(RHYMES.lookalikes));
  return { sub: 'rhyme', w1, w2, say: `${cap(w1)} rhymes with ${w2}, because they're spelled alike!`, ask: 'Is {R} right?',
    why: `Say them out loud: ${w1}, ${w2}. They look alike, but they don't sound alike. Rhymes are about sounds, not letters.` };
}

// ------------------------------------------------------------------ sense: does that make sense?
const THINGS = SIZES.things;
const usedPairs = new Set();
function makeSense(level) {
  const pool = THINGS.filter((t) => level === 'big' || t.level === 'early');
  for (let tries = 0; tries < 500; tries++) {
    const dim = pick(['kg', 'm']);
    const [a, b] = shuffle(pool.filter((t) => t[dim] != null)).slice(0, 2);
    const ratio = Math.max(a[dim], b[dim]) / Math.min(a[dim], b[dim]);
    const key = [dim, ...[a.id, b.id].sort()].join(':');
    if (ratio < SIZES.min_ratio || usedPairs.has(key)) continue;
    usedPairs.add(key);
    const [big, small] = a[dim] > b[dim] ? [a, b] : [b, a];
    const claim = level === 'early' ? 'same' : pick(['same', 'reverse']);
    const word = dim === 'kg' ? 'heavy' : 'big';
    const cmp = dim === 'kg' ? 'heavier' : 'bigger';
    const [first, second] = claim === 'same' ? shuffle([small, big]) : [small, big];
    const say = claim === 'same' ? `${cap(first.name)} is as ${word} as ${second.name}!` : `${cap(small.name)} is ${cmp} than ${big.name}!`;
    const times = about(ratio);
    const why = `That's silly! ${cap(big.name)} is much ${cmp} than ${small.name}${dim === 'kg' ? `: as heavy as about ${times} of them` : `: about ${times} times as big`}.`
      + (level === 'big' ? ` ${cap(big.name)}: ${usAmount(big[dim], dim)}. ${cap(small.name)}: ${usAmount(small[dim], dim)}.` : '');
    // Two pictures: the one that makes sense, and the one the robot described.
    const sensible = { big: big.id, small: small.id, as: 'sense' };
    const silly = { big: big.id, small: small.id, as: claim };
    const order = R() < 0.5 ? [sensible, silly] : [silly, sensible];
    return { dim, claim, big: big.id, small: small.id, names: { [big.id]: big.name, [small.id]: small.name }, ratio: Number(ratio.toFixed(2)), panels: order, answer: order.indexOf(sensible),
      say, ask: 'Which picture makes sense?', why };
  }
  throw new Error(`Ran out of size pairs for ${level}`);
}

// ------------------------------------------------------------------ real: real or made-up?
const factsFor = (edition) => Object.fromEntries(LEVELS.map((l) => {
  const mine = FACTS.facts.filter((f) => f.level === l && (f.edition ?? 1) === edition);
  const real = shuffle(mine.filter((f) => f.real));
  const made = shuffle(mine.filter((f) => !f.real));
  const out = [];
  while (real.length || made.length) {
    const first = R() < 0.5;
    for (const list of first ? [real, made] : [made, real]) if (list.length) out.push(list.shift());
  }
  return [l, out];
}));
let factQueue = factsFor(1);
function makeReal(level) {
  const f = factQueue[level].shift();
  if (!f) throw new Error(`Ran out of ${level} facts`);
  return { fact: f.id, real: f.real, say: f.text, ask: 'Is that real, or made-up?', why: f.why, source: f.source };
}

// ------------------------------------------------------------------ picture: spot the made-up one
const SCENE_FOR = { early: ['hand', 'clock', 'cat-tail', 'house-door', 'bird-legs'], big: ['hand', 'clock', 'shadow', 'sign', 'reflection', 'cat-tail', 'bird-legs', 'house-door'] };
const SIGN_WORDS = ['STOP', 'PARK', 'BAKERY', 'SCHOOL', 'LIBRARY', 'ZOO', 'GARDEN', 'MARKET'];
function jumble(word) {
  for (let t = 0; t < 50; t++) {
    const a = word.split('');
    const i = int(0, a.length - 2);
    [a[i], a[i + 1]] = [a[i + 1], a[i]];
    const j = int(0, a.length - 2);
    if (word.length > 4) [a[j], a[j + 1]] = [a[j + 1], a[j]];
    if (a.join('') !== word) return a.join('');
  }
  return word.split('').reverse().join('');
}
function sceneParams(scene) {
  const P = {
    hand: () => ({ skin: pick(['#f6c9a0', '#d9a06f', '#a86b43', '#7a4a2c', '#ffd9b8']), sleeve: pick(['#4f8cff', '#e5383b', '#7ddc8c', '#a78bfa']), bg: pick(['#fff6e0', '#e8f4fb', '#f3ecff']) }),
    clock: () => ({ hour: int(1, 12), minute: pick([0, 15, 30, 45]), rim: pick(['#ff7a59', '#5ec2c6', '#ffc94a', '#a78bfa']), wall: pick(['#fff6e0', '#e8f4fb', '#f1f7e8']) }),
    shadow: () => ({ sunLeft: R() < 0.5, leaves: pick(['#2e9e6b', '#4caf50', '#7ddc8c']), size: int(18, 24) }),
    'cat-tail': () => ({ fur: pick(['#f4a259', '#b8bfcc', '#3a3f4b', '#e8d9bf']), bg: pick(['#fff6e0', '#e8f4fb']) }),
    'house-door': () => ({ wall: pick(['#ffe3b3', '#cfe8ff', '#ffd6e0', '#e4f5d4']), roof: pick(['#e5383b', '#4f8cff', '#7a5233']), door: pick(['#7a5233', '#2e9e6b', '#a78bfa']), doorLeft: R() < 0.5 }),
    'bird-legs': () => ({ feather: pick(['#4f8cff', '#e5383b', '#ffc94a', '#7ddc8c']), bg: pick(['#e8f4fb', '#fff6e0']) }),
    sign: () => { const word = pick(SIGN_WORDS); return { word, jumbled: jumble(word), board: pick(['#2e9e6b', '#4f8cff', '#7a5233', '#e5383b']) }; },
    reflection: () => ({ treeX: int(54, 106), leaves: pick(['#2e9e6b', '#4caf50']) }),
  };
  return P[scene]();
}
const sceneCount = { early: {}, big: {} };
function makePicture(level) {
  // The least-used scene for this level next, so every scene gets its turn.
  const options = SCENE_FOR[level];
  const least = Math.min(...options.map((s) => sceneCount[level][s] ?? 0));
  const scene = pick(options.filter((s) => (sceneCount[level][s] ?? 0) === least));
  sceneCount[level][scene] = least + 1;
  const s = Scenes.SCENES[scene];
  const answer = R() < 0.5 ? 0 : 1; // which picture has the tell
  return { scene, params: sceneParams(scene), answer, tell: s.tell,
    say: `Here are two pictures of ${s.name}. A computer made one of them!`, ask: 'Which one did a computer make?',
    hint: s.look, why: s.why };
}

// ------------------------------------------------------------------ making and checking
const CHECK_SUBS = { early: ['count', 'add', 'compare', 'rhyme'], big: ['grid', 'packs', 'time', 'compare', 'rhyme'] };
const rightQueue = { early: balanced(200), big: balanced(200) };
const subTurn = { early: 0, big: 0 };
function make(kind, level) {
  if (kind === 'check') {
    const right = rightQueue[level].shift();
    return { ...makeCheck(level, right, CHECK_SUBS[level][subTurn[level]++ % CHECK_SUBS[level].length]), right };
  }
  if (kind === 'sense') return makeSense(level);
  if (kind === 'real') return makeReal(level);
  return makePicture(level);
}

// The checker: works out each answer again, from the puzzle alone, and returns any problems.
function checkPuzzle(kind, level, d) {
  const problems = [];
  const prompt = `${d.say} ${d.ask}`;
  if (words(prompt) > WORD_LIMIT[level]) problems.push(`prompt has ${words(prompt)} words (limit ${WORD_LIMIT[level]}): ${prompt}`);
  if (!d.why) problems.push('no explanation');
  if (kind === 'check') {
    const truth = {
      count: () => d.claim === d.n,
      add: () => d.claim === d.a + d.b,
      compare: () => d.x > d.y,
      grid: () => d.claim === d.rows * d.cols,
      packs: () => d.claim === d.packs * d.each,
      time: () => {
        const [h, m] = d.start.split(':').map(Number);
        const t = h * 60 + m + d.length;
        return d.claim === `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
      },
      rhyme: () => {
        const fams = [...RHYMES.early, ...RHYMES.big];
        const together = fams.some((f) => f.includes(d.w1) && f.includes(d.w2));
        const lookalike = RHYMES.lookalikes.some((p) => p.includes(d.w1) && p.includes(d.w2));
        const otherFamilies = fams.some((f) => f.includes(d.w1)) && fams.some((f) => f.includes(d.w2)) && !together;
        const apart = lookalike || otherFamilies;
        if (together === apart) problems.push(`rhyme ${d.w1}/${d.w2} is not clearly one or the other`);
        return together;
      },
    }[d.sub];
    if (!truth) problems.push(`unknown check ${d.sub}`);
    else if (truth() !== d.right) problems.push(`the robot is marked ${d.right ? 'right' : 'wrong'} but is ${truth() ? 'right' : 'wrong'}`);
  } else if (kind === 'sense') {
    const big = THINGS.find((t) => t.id === d.big);
    const small = THINGS.find((t) => t.id === d.small);
    if (!big || !small) problems.push('unknown thing');
    else {
      if (!(big[d.dim] > small[d.dim])) problems.push(`${big.id} is not ${d.dim === 'kg' ? 'heavier' : 'bigger'} than ${small.id}`);
      if (big[d.dim] / small[d.dim] < SIZES.min_ratio) problems.push(`${big.id} and ${small.id} are less than ${SIZES.min_ratio} times apart`);
      if (level === 'early' && (big.level !== 'early' || small.level !== 'early')) problems.push('a Big kid thing at Early reader');
      for (const id of [big.id, small.id]) if (!Things.ART[id]) problems.push(`no picture of ${id}`);
    }
    const sensible = d.panels.filter((p) => p.as === 'sense');
    if (sensible.length !== 1 || d.panels.indexOf(sensible[0]) !== d.answer) problems.push('exactly one panel must make sense, and it must be the answer');
  } else if (kind === 'real') {
    const f = FACTS.facts.find((x) => x.id === d.fact);
    if (!f) problems.push(`unknown fact ${d.fact}`);
    else if (f.real !== d.real || f.text !== d.say) problems.push('does not match data/facts.json');
    if (FACTS.review !== 'reviewed') problems.push('data/facts.json is not reviewed');
    if (f && f.level !== level) problems.push('a fact from the other level');
  } else if (kind === 'picture') {
    const s = Scenes.SCENES[d.scene];
    if (!s) problems.push(`unknown scene ${d.scene}`);
    else {
      const plain = Scenes.sceneSvg(d.scene, d.params, false);
      const tell = Scenes.sceneSvg(d.scene, d.params, true);
      if (plain === tell) problems.push('the two pictures are the same');
    }
    if (![0, 1].includes(d.answer)) problems.push('answer must be 0 or 1');
    if (d.scene === 'sign' && d.params.word === d.params.jumbled) problems.push('the jumbled sign is not jumbled');
  }
  if (FACTS.review !== 'reviewed' || SIZES.review !== 'reviewed') problems.push('a data table is not reviewed');
  return problems;
}

// ------------------------------------------------------------------ the bank
function part(kind, robot) {
  const levels = Object.fromEntries(LEVELS.map((l) => [l, make(kind, l)]));
  return { label: LABEL[kind], concept: kind, kind, robot, moral: MORAL[kind], ...levels };
}

function build() {
  const daily = [];
  let robotTurn = 0;
  for (let w = 0; w < WEEKS; w++) {
    const week = [...KINDS, ...WEEKEND[w % WEEKEND.length]];
    for (let d = 0; d < 7; d++) {
      const date = Fables.addDays(FIRST_MONDAY, 7 * (w < LAUNCH_WEEKS ? w : w + 1) + d);
      const sunday = d === 6;
      const kinds = sunday ? KINDS : [week[d], week[d], week[d]];
      const parts = kinds.map((k) => part(k, robotTurn++ % ROBOTS.length));
      daily.push({ date, difficulty: 1 + d * 0.5, capstone: sunday, title: sunday ? 'Sunday mix' : LABEL[week[d]], parts });
    }
  }
  // Unlimited: per level, the generated kinds take turns, and facts fill in until they run out.
  const unlimited = [];
  for (const level of LEVELS) {
    const order = [];
    let factsLeft = factQueue[level].length;
    while (order.length < UNLIMITED_PER_LEVEL) {
      for (const k of ['check', 'sense', 'picture', 'real']) {
        if (order.length >= UNLIMITED_PER_LEVEL) break;
        if (k === 'real' && factsLeft-- <= 0) continue;
        order.push(k);
      }
    }
    for (const kind of order) {
      const d = make(kind, level);
      unlimited.push({ concept: kind, level: LEVEL_NUMBER[level], difficulty: LEVEL_NUMBER[level] * 2, kind, robot: robotTurn++ % ROBOTS.length,
        label: LABEL[kind], moral: MORAL[kind], [level]: d });
    }
  }
  // Rounds before launch day move to the held week, after the launch bank.
  const held = daily.splice(0, daily.findIndex((p) => Fables.dayNumber(p.date) >= Fables.dayNumber(LAUNCH_DAY)));
  daily.push(...held.map((p) => ({ ...p, date: Fables.addDays(p.date, 7 * LAUNCH_WEEKS) })));
  daily.sort((a, b) => Fables.dayNumber(a.date) - Fables.dayNumber(b.date));
  // Edition 2, after everything in edition 1 is made.
  R = rng(EDITION_2.seed);
  factQueue = factsFor(2);
  for (const w of EDITION_2.weeks) {
    const week = [...KINDS, ...WEEKEND[w % WEEKEND.length]];
    for (let d = 0; d < 7; d++) {
      const date = Fables.addDays(FIRST_MONDAY, 7 * w + d);
      if (Fables.dayNumber(date) < Fables.dayNumber(EDITION_2.first)) continue;
      const sunday = d === 6;
      const kinds = sunday ? KINDS : [week[d], week[d], week[d]];
      const parts = kinds.map((k) => part(k, robotTurn++ % ROBOTS.length));
      daily.push({ date, difficulty: 1 + d * 0.5, capstone: sunday, title: sunday ? 'Sunday mix' : LABEL[week[d]], parts });
    }
  }
  const numbered = Fables.assignSerials(daily).map((p) => {
    const id = `catch-d-${String(p.serial).padStart(4, '0')}`;
    return { id, ...p, parts: p.parts.map((q, k) => ({ id: `${id}${'abcd'[k]}`, ...q })) };
  });
  const numberedU = Fables.assignSerials(unlimited).map((p) => ({ id: `catch-u-${String(p.serial).padStart(4, '0')}`, ...p }));
  const bank = { game: 'CatchFables', seed: SEED, generator: 'build-bank.js v1', firstDay: LAUNCH_DAY, daily: numbered, unlimited: numberedU };
  const versioned = Fables.versionPuzzles(bank, committedBank());
  Fables.assertBank(versioned);
  const problems = allProblems(versioned);
  if (problems.length) throw new Error(`Puzzle checks failed:\n${problems.join('\n')}`);
  return versioned;
}

function allProblems(bank) {
  const out = [];
  const each = (p, where) => {
    for (const l of LEVELS) if (p[l]) for (const msg of checkPuzzle(p.kind, l, p[l])) out.push(`${where} ${l}: ${msg}`);
    if (!LEVELS.some((l) => p[l])) out.push(`${where}: no level`);
  };
  for (const day of bank.daily) for (const p of day.parts) {
    each(p, p.id);
    if (!p.early || !p.big) out.push(`${p.id}: a daily puzzle needs both levels`);
  }
  for (const p of bank.unlimited) each(p, p.id);
  // No fact twice anywhere in the bank.
  const facts = [...bank.daily.flatMap((d) => d.parts), ...bank.unlimited].flatMap((p) => LEVELS.map((l) => p[l]?.fact).filter(Boolean));
  if (new Set(facts).size !== facts.length) out.push('a fact is used twice');
  return out;
}

function committedBank() {
  try {
    const sandbox = {};
    new Function('window', readFileSync(join(ROOT, 'puzzles', 'bank.js'), 'utf8'))(sandbox);
    return sandbox.CATCHFABLES_BANK ?? null;
  } catch {
    return null;
  }
}

module.exports = { build, checkPuzzle, allProblems, LEVELS, KINDS, WORD_LIMIT, MORAL, FIRST_MONDAY, LAUNCH_DAY };

if (require.main === module) {
  const bank = build();
  writeFileSync(join(ROOT, 'puzzles', 'bank.js'), `// Generated by tools/build-bank.js. Do not edit by hand.\nwindow.CATCHFABLES_BANK = ${JSON.stringify(bank, null, 1)};\n`);
  require('./review.js').writeReview(bank);
  const count = (list) => list.reduce((m, p) => ({ ...m, [p.kind]: (m[p.kind] ?? 0) + 1 }), {});
  const parts = bank.daily.flatMap((d) => d.parts);
  console.log(`Wrote ${bank.daily.length} daily rounds (${parts.length} puzzles at each level: ${JSON.stringify(count(parts))})`);
  for (const l of LEVELS) console.log(`  Unlimited ${l}: ${JSON.stringify(count(bank.unlimited.filter((p) => p[l])))}`);
  console.log('Wrote review.html.');
}
