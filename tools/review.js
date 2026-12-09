// Writes review.html: every puzzle in the bank, at both levels, with its pictures, its answer and
// its explanation, for Mike to read. Called by tools/build-bank.js. Spoilers, by design.
'use strict';
const { writeFileSync } = require('node:fs');
const { join } = require('node:path');
const { ROBOTS } = require('../fables-core/kids/robots.js');
const Scenes = require('../art/scenes.js');
const Panels = require('../art/panels.js');
const Boards = require('../art/boards.js');
const SIZES = require('../data/sizes.json');

const THINGS = Object.fromEntries(SIZES.things.map((t) => [t.id, t]));
const LEVEL = { early: 'Early reader', big: 'Big kid' };
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const named = (s, robot) => String(s).replaceAll('{R}', ROBOTS[robot].name);

function board(p, d) {
  if (p.kind === 'check') return Boards.checkBoard(d);
  if (p.kind === 'sense') return `<div class="two">${d.panels.map((panel, i) => `<figure class="${i === d.answer ? 'right' : ''}">${Panels.panelSvg(panel, d.dim, THINGS, d.ratio)}<figcaption>${i === d.answer ? '✔ makes sense' : 'as the robot said'}</figcaption></figure>`).join('')}</div>`;
  if (p.kind === 'picture') return `<div class="two">${[0, 1].map((i) => `<figure class="${i === d.answer ? 'right' : ''}">${Scenes.sceneSvg(d.scene, d.params, i === d.answer, `Picture ${i + 1}`)}<figcaption>${i === d.answer ? `✔ computer-made: ${esc(d.tell)}` : 'fine'}</figcaption></figure>`).join('')}</div>`;
  return '';
}
function answer(p, d) {
  if (p.kind === 'check') return d.right ? 'Yes, right' : 'No, wrong';
  if (p.kind === 'real') return d.real ? 'Real' : 'Made-up';
  if (p.kind === 'sense') return `Picture ${d.answer + 1}`;
  return `Picture ${d.answer + 1}`;
}
function card(p, level, where) {
  const d = p[level];
  if (!d) return '';
  return `<article class="card"><p class="meta">${esc(where)} · ${LEVEL[level]} · ${esc(p.label)} · ${ROBOTS[p.robot].name}</p>
    <p class="say">“${esc(named(d.say, p.robot))}” <b>${esc(named(d.ask, p.robot))}</b></p>${board(p, d)}
    <p><span class="ans">Answer: ${esc(answer(p, d))}</span></p><p>${esc(named(d.why, p.robot))}</p>
    ${d.hint ? `<p class="hint">Hint after a wrong try: ${esc(d.hint)}</p>` : ''}
    ${d.source ? `<p class="src">Source: <a href="${esc(d.source.url)}">${esc(d.source.name)}</a></p>` : ''}</article>`;
}

function writeReview(bank, out = join(__dirname, '..', 'review.html')) {
  const days = bank.daily.map((day) => `<section><h2>#${day.serial} · ${day.date} · ${esc(day.title)}</h2>
    ${day.parts.map((p, k) => `<div class="pair">${card(p, 'early', `${day.serial}${'abcd'[k]}`)}${card(p, 'big', `${day.serial}${'abcd'[k]}`)}</div>`).join('')}</section>`).join('');
  const unlimited = bank.unlimited.map((p) => card(p, p.early ? 'early' : 'big', `U-${p.serial}`)).join('');
  const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>CatchFables: every puzzle, for review</title>
<style>
:root{color-scheme:light dark;--ink:light-dark(#22324f,#f3f0e6);--bg:light-dark(#fffdf7,#1b2338);--card:light-dark(#fff,#26314d);--line:light-dark(#d9d3c4,#3a4a6b);--soft:light-dark(#5a6680,#b9c1d6);--yes:light-dark(#1f7a50,#6fd3a0)}
body{margin:0 auto;max-width:1200px;padding:20px;font:15px/1.45 system-ui,sans-serif;color:var(--ink);background:var(--bg)}
h2{margin-top:32px;border-top:2px solid var(--line);padding-top:12px}.pair{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:12px}
@media(max-width:800px){.pair{grid-template-columns:1fr}}
.card{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:10px 14px}.meta{color:var(--soft);font-size:13px;margin:0}
.say{font-size:17px}.ans{color:var(--yes);font-weight:700}.hint,.src{color:var(--soft);font-size:13px}
.two{display:grid;grid-template-columns:1fr 1fr;gap:8px}figure{margin:0;border:3px solid transparent;border-radius:12px;padding:4px}figure.right{border-color:var(--yes)}
figure svg{width:100%;height:auto;display:block}figcaption{font-size:12px;text-align:center}
.catch-count,.catch-grid{display:flex;flex-wrap:wrap;gap:4px}.catch-grid{display:inline-grid}.catch-count svg,.catch-grid svg{width:34px;height:34px}
.catch-sum{display:flex;gap:10px;align-items:center}.catch-dots{display:inline-flex;gap:4px}.catch-dots i{width:18px;height:18px;border-radius:50%;display:inline-block}
.catch-numbers,.catch-words{display:flex;gap:24px;font-size:28px;font-weight:700}.catch-panel-name{font:600 11px system-ui;fill:#22324f}
</style></head><body>
<h1>CatchFables: every puzzle, for review</h1>
<p>${bank.daily.length} daily rounds from ${bank.daily[0].date}, each with its Early reader and Big kid version side by side, then ${bank.unlimited.length} Unlimited puzzles. Answers are worked out by <code>tools/build-bank.js</code> and checked again; nothing here is typed in by hand. The robot's name is shown in place of {R}.</p>
${days}
<h2>Unlimited</h2><div class="pair">${unlimited}</div>
<footer><p>Made by <code>node tools/build-bank.js</code>. Copyright, 2026, Michael A. Heroux. Content under <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>.</p></footer>
</body></html>
`;
  writeFileSync(out, html);
}

module.exports = { writeReview };
