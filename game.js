// CatchFables: a friendly robot answers, and the child checks it. Built on FablesCore: this file
// supplies the settings, the welcome and level choice, the puzzle screens and the checker.
// Tap only, with read-aloud. Every answer was worked out by tools/build-bank.js.
// Code: MIT, © 2026 Michael A. Heroux.

(function () {
  'use strict';
  const ROBOTS = window.FABLES_ROBOTS;
  const { robotSvg, named } = window.KidsRobot;
  const Speech = window.KidsSpeech;
  const Scenes = window.CatchScenes;
  const Panels = window.CatchPanels;
  const Boards = window.CatchBoards;
  const BANK = window.CATCHFABLES_BANK;
  const GAME_ID = 'catchfables';
  const LEVEL_KEY = { 1: 'early', 2: 'big' };

  // The game keeps its own handle on the store, to read and save the child's level.
  const store = window.Fables.createStore(GAME_ID);
  const settings = () => store.settings();
  const chosenLevel = () => LEVEL_KEY[settings().myLevel] ?? null;
  const saveSettings = (change) => store.saveSettings({ ...settings(), ...change });
  // Read questions aloud by itself: on by default for Early reader.
  const autoRead = (level) => settings().readAloud ?? level === 'early';

  function el(tag, attrs, ...children) {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v == null || v === false) continue;
      if (k === 'class') node.className = v;
      else if (k === 'html') node.innerHTML = v;
      else if (k.startsWith('on')) node.addEventListener(k.slice(2), v);
      else node.setAttribute(k, v === true ? '' : v);
    }
    for (const c of children.flat()) if (c != null && c !== false) node.append(c);
    return node;
  }
  const svg = (html) => el('span', { class: 'catch-svg', html });

  const ICON = {
    speaker: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 8q3 4 0 8M19 5q5 7 0 14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    yes: '<svg viewBox="0 0 40 40" aria-hidden="true" focusable="false"><circle cx="20" cy="20" r="17" fill="#2e9e6b"/><path d="M11 21 L17 27 L29 13" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    no: '<svg viewBox="0 0 40 40" aria-hidden="true" focusable="false"><circle cx="20" cy="20" r="17" fill="#e0544f"/><path d="M13 13 L27 27 M27 13 L13 27" stroke="#fff" stroke-width="5" stroke-linecap="round"/></svg>',
    real: '<svg viewBox="0 0 40 40" aria-hidden="true" focusable="false"><rect x="6" y="6" width="28" height="30" rx="4" fill="#4f8cff"/><rect x="10" y="10" width="20" height="22" rx="2" fill="#fff"/><path d="M13 21 L18 26 L27 15" fill="none" stroke="#2e9e6b" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    madeUp: '<svg viewBox="0 0 40 40" aria-hidden="true" focusable="false"><path d="M10 26 Q3 25 4 18 Q5 11 12 12 Q14 5 21 6 Q28 6 29 12 Q37 12 36 20 Q35 27 28 26 Z" fill="#a78bfa"/><circle cx="12" cy="32" r="3" fill="#a78bfa"/><circle cx="7" cy="37" r="2" fill="#a78bfa"/><path d="M15 17 L25 17 M15 21 L22 21" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/></svg>',
    early: '<svg viewBox="0 0 40 40" aria-hidden="true" focusable="false"><path d="M20 4l4.5 10 11 1-8.3 7.4 2.5 10.8L20 27.5 10.3 33.2l2.5-10.8L4.5 15l11-1z" fill="#ffc94a" stroke="#3a4a6b" stroke-width="2.5" stroke-linejoin="round"/></svg>',
    big: '<svg viewBox="0 0 40 40" aria-hidden="true" focusable="false"><path d="M12 4l3 6.5 7 .7-5.3 4.7 1.6 7L12 19.3 5.7 23l1.6-7L2 11.2l7-.7z" fill="#ffc94a" stroke="#3a4a6b" stroke-width="2" stroke-linejoin="round"/><path d="M28 16l3 6.5 7 .7-5.3 4.7 1.6 7L28 31.3 21.7 35l1.6-7L18 23.2l7-.7z" fill="#5ec2c6" stroke="#3a4a6b" stroke-width="2" stroke-linejoin="round"/></svg>',
  };

  // ------------------------------------------------------------------ welcome and level
  const names = ROBOTS.map((r) => r.name);
  const INTRO = `Hi! We're ${names.slice(0, -1).join(', ')} and ${names.at(-1)}. We're helpful robots, but sometimes we get things wrong. Your job is to catch our mistakes! Tap a button to answer. You get a star for every puzzle you play.`;

  function welcome(area, onPick) {
    area.append(el('section', { class: 'catch-welcome', 'aria-labelledby': 'catch-welcome-title' },
      el('div', { class: 'catch-robots' }, ROBOTS.map((r) => el('figure', {}, svg(robotSvg(r, 'happy')), el('figcaption', {}, r.name)))),
      el('div', { class: 'catch-bubble' },
        speakerButton(() => Speech.playOrSay('audio/intro.m4a', INTRO), 'Read it to me'),
        el('h2', { id: 'catch-welcome-title', class: 'catch-kind' }, 'Welcome!'),
        el('p', {}, INTRO)),
      el('h3', { class: 'catch-who' }, 'Who is playing?'),
      el('div', { class: 'catch-levels' },
        levelButton(1, 'Early reader', 'About 5 to 7, or with a grown-up', ICON.early, onPick),
        levelButton(2, 'Big kid', 'About 8 to 12', ICON.big, onPick)),
      el('p', { class: 'catch-grownups' }, el('a', { href: 'grown-ups.html' }, 'For grown-ups'))));
  }
  function levelButton(n, label, note, icon, onPick) {
    return el('button', {
      type: 'button', class: 'catch-big catch-level',
      onclick: () => { Speech.markTapped(); saveSettings({ myLevel: n }); onPick(); },
    }, svg(icon), el('span', {}, el('b', {}, label), el('small', {}, note)));
  }
  function speakerButton(onclick, label) {
    if (!Speech.can) return null;
    return el('button', { type: 'button', class: 'catch-speaker', 'aria-label': label, title: label, onclick }, svg(ICON.speaker));
  }

  // ------------------------------------------------------------------ the puzzle screen
  // Which level this puzzle is played at: an Unlimited puzzle has one; a daily puzzle has both and
  // is played at the child's level, or at the level of the first try if they changed it since.
  function levelOf(puzzle, answers = []) {
    if (!(puzzle.early && puzzle.big)) return puzzle.early ? 'early' : 'big';
    return answers[0]?.lvl ?? chosenLevel();
  }

  let lastSpoken = null;
  function promptText(puzzle, d, robot) {
    const say = named(d.say, robot);
    const ask = named(d.ask, robot);
    if (puzzle.kind === 'check') return `${say} ${ask} Yes, right? Or no, wrong?`;
    if (puzzle.kind === 'real') return `${say} ${ask}`;
    if (puzzle.kind === 'sense') return `${say} ${ask} Tap the picture that makes sense.`;
    return `${say} ${ask} Look closely, then tap a picture.`;
  }

  function render(puzzle, area, play) {
    area.replaceChildren();
    const level = levelOf(puzzle, play.answers);
    if (!level) return welcome(area, () => render(puzzle, area, play));
    const d = puzzle[level];
    const robot = ROBOTS[puzzle.robot % ROBOTS.length];
    const tries = play.answers.length;
    const mood = play.done ? (play.solved ? (tries === 1 ? 'proud' : 'happy') : 'oops') : tries ? 'oops' : 'think';
    const text = promptText(puzzle, d, robot);

    area.append(
      levelBar(puzzle, play, level, () => render(puzzle, area, play)),
      el('div', { class: `catch-stage mood-${mood}` },
        el('div', { class: 'catch-robot' }, svg(robotSvg(robot, mood, `${robot.name} the robot`))),
        el('div', { class: 'catch-bubble' },
          speakerButton(() => Speech.say(text), 'Read it to me'),
          el('p', { class: 'catch-kind' }, `${robot.name} says:`),
          el('p', { class: 'catch-say' }, named(d.say, robot)))),
      el('div', { class: 'catch-board' },
        puzzle.kind === 'check' && d.sub !== 'packs' && d.sub !== 'time' ? el('div', { class: 'catch-show', html: Boards.checkBoard(d) }) : null,
        el('p', { class: 'catch-ask' }, named(d.ask, robot)),
        answers(puzzle, d, level, play),
        tries && !play.done && d.hint ? el('p', { class: 'catch-hint' }, `Hint: ${d.hint}`) : null));

    // Read the question by itself, once per puzzle, if that's on and the child has tapped already.
    if (!play.done && !tries && autoRead(level) && lastSpoken !== puzzle.id) {
      lastSpoken = puzzle.id;
      Speech.sayIfAllowed(text);
    } else if (play.done || tries) Speech.stop();
  }

  // The child's level, and changing it. A puzzle already started keeps the level it started at.
  function levelBar(puzzle, play, level, redraw) {
    const both = !!(puzzle.early && puzzle.big);
    const name = level === 'early' ? 'Early reader' : 'Big kid';
    const read = autoRead(level);
    const bar = el('div', { class: 'catch-bar' },
      el('span', { class: 'catch-level-name' }, svg(ICON[level]), name),
      both && !play.answers.length ? el('button', {
        type: 'button', class: 'catch-link',
        onclick: () => { saveSettings({ myLevel: level === 'early' ? 2 : 1 }); redraw(); },
      }, `Switch to ${level === 'early' ? 'Big kid' : 'Early reader'}`) : null,
      Speech.can ? el('button', {
        type: 'button', class: 'catch-link', 'aria-pressed': String(read),
        onclick: () => { saveSettings({ readAloud: !read }); if (!read) lastSpoken = null; redraw(); },
      }, read ? 'Reading aloud: on' : 'Reading aloud: off') : null);
    return bar;
  }

  function answers(puzzle, d, level, play) {
    const tried = (v) => play.answers.some((a) => a.v === v);
    const isRight = (v) => correctValue(puzzle, d) === v;
    const button = (v, content, label, extra = '') => {
      const reveal = play.done && isRight(v);
      const wasTried = tried(v);
      return el('button', {
        type: 'button',
        class: `catch-answer ${extra} ${reveal ? 'is-answer' : ''} ${wasTried && !reveal ? 'tried' : ''}`.trim(),
        disabled: play.done || wasTried,
        'aria-label': `${label}${reveal ? ', the right answer' : wasTried ? ', already tried' : ''}`,
        onclick: () => { Speech.markTapped(); Speech.stop(); play.submit({ lvl: level, v }); },
      }, content);
    };
    if (puzzle.kind === 'check') {
      return el('div', { class: 'catch-answers two' },
        button(true, [svg(ICON.yes), el('span', {}, 'Yes, right')], 'Yes, right'),
        button(false, [svg(ICON.no), el('span', {}, 'No, wrong')], 'No, wrong'));
    }
    if (puzzle.kind === 'real') {
      return el('div', { class: 'catch-answers two' },
        button(true, [svg(ICON.real), el('span', {}, 'Real')], 'Real'),
        button(false, [svg(ICON.madeUp), el('span', {}, 'Made-up')], 'Made-up'));
    }
    if (puzzle.kind === 'sense') {
      const things = Object.fromEntries(Object.entries(d.names).map(([id, name]) => [id, { name }]));
      return el('div', { class: 'catch-answers pictures' }, d.panels.map((panel, i) =>
        button(i, svg(Panels.panelSvg(panel, d.dim, things, d.ratio)), `Picture ${i + 1}: ${Panels.describe(panel, d.dim, things)}`, 'catch-picture')));
    }
    return el('div', { class: 'catch-answers pictures' }, [0, 1].map((i) =>
      button(i, svg(Scenes.sceneSvg(d.scene, d.params, i === d.answer)), `Picture ${i + 1}`, 'catch-picture')));
  }

  function correctValue(puzzle, d) {
    if (puzzle.kind === 'check') return d.right;
    if (puzzle.kind === 'real') return d.real;
    return d.answer;
  }

  function check(puzzle, answer) {
    const d = puzzle[answer?.lvl] ?? puzzle.early ?? puzzle.big;
    const correct = !!d && answer.v === correctValue(puzzle, d);
    return { correct, mark: correct ? 'hit' : 'miss' };
  }

  // The explanation, at the level the puzzle was played, on the puzzle and on the results screen.
  function resultNote(puzzle) {
    const state = store.loadState(puzzle.id);
    const level = levelOf(puzzle, state?.answers ?? []);
    const d = puzzle[level];
    if (!d) return null;
    const robot = ROBOTS[puzzle.robot % ROBOTS.length];
    return el('p', { class: 'catch-why' }, named(d.why, robot));
  }

  window.Fables.start({
    game: {
      id: GAME_ID,
      name: 'CatchFables',
      tagline: 'Catch the robot’s mistakes',
      icon: 'icons/icon.svg',
      color: '#c2410c',
      colorDark: '#fb923c',
      year: 2026,
      maxAttempts: 2,
      effort: true, // a star for every puzzle played, right or wrong; no score, no streak
      weeklyRamp: false,
      newGames: false, // the family's other games are for grown-ups
      url: 'https://collegeville.github.io/CatchFables/',
      feedbackUrl: 'https://github.com/Collegeville/CatchFables/issues/new?title=Puzzle%20{id}%20({serial})',
      version: BANK.version,
      conceptLabels: { check: 'Is it right?', sense: 'Makes sense?', real: 'Real or made-up?', picture: 'Spot the fake picture' },
      levelLabels: { 1: 'Early reader', 2: 'Big kid' },
      messages: { played: [
        'You checked the robot. That is what good thinkers do!',
        'Every puzzle makes you a better robot checker.',
        'Great looking and great thinking.',
        'The robots are lucky to have a helper like you.',
        'You did the thinking. See you tomorrow!',
      ] },
      help: `
        <h2>How to play</h2>
        <p>A friendly robot says something. Is it right? Does it make sense? Is it real or made-up? Which picture did a computer make? Tap your answer. If it's not right, you get one more try.</p>
        <p>Tap the speaker to hear the question. You get a star for every puzzle you play, right or wrong.</p>
        <p>Every day there are three puzzles, and on Sunday a mix of four. Want more? Tap <b>Unlimited</b>.</p>
        <p><a href="grown-ups.html">For grown-ups</a>: what each puzzle teaches, the levels, and privacy.</p>`,
    },
    store,
    bank: BANK,
    intro: false, // the game's own welcome, with the level choice, comes first
    render,
    check,
    resultNote,
  });
})();
