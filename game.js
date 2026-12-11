// CatchFables: a friendly robot answers, and the child checks it. Built on FablesCore: this file
// supplies the settings, the boards and the answers; the welcome, level bar, robot and big buttons
// are FablesCore's shared kids kit (fables-core/kids/). Tap only, with read-aloud. Every answer was
// worked out by tools/build-bank.js. Code: MIT, © 2026 Michael A. Heroux.

(function () {
  'use strict';
  const { FablesKids } = window;
  const Scenes = window.CatchScenes;
  const Panels = window.CatchPanels;
  const Boards = window.CatchBoards;
  const BANK = window.CATCHFABLES_BANK;
  const GAME_ID = 'catchfables';

  // This tab's player's store (kids/players.js): each child keeps their own stars and progress.
  const store = FablesKids.players.store(GAME_ID);
  const kit = FablesKids.kit({
    store,
    intro: (robots) => {
      const names = robots.map((r) => r.name);
      return `Hi! We're ${names.slice(0, -1).join(', ')} and ${names.at(-1)}. We're helpful robots, but sometimes we get things wrong. Your job is to catch our mistakes! Tap a button to answer. You get a star for every puzzle you play.`;
    },
  });
  const { el, svg, ICON, named } = kit;

  const REAL = '<svg viewBox="0 0 40 40" aria-hidden="true" focusable="false"><rect x="6" y="6" width="28" height="30" rx="4" fill="#4f8cff"/><rect x="10" y="10" width="20" height="22" rx="2" fill="#fff"/><path d="M13 21 L18 26 L27 15" fill="none" stroke="#2e9e6b" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const MADE_UP = '<svg viewBox="0 0 40 40" aria-hidden="true" focusable="false"><path d="M10 26 Q3 25 4 18 Q5 11 12 12 Q14 5 21 6 Q28 6 29 12 Q37 12 36 20 Q35 27 28 26 Z" fill="#a78bfa"/><circle cx="12" cy="32" r="3" fill="#a78bfa"/><circle cx="7" cy="37" r="2" fill="#a78bfa"/><path d="M15 17 L25 17 M15 21 L22 21" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/></svg>';

  function speakText(puzzle, d) {
    const robot = kit.robotOf(puzzle);
    const say = named(d.say, robot);
    const ask = named(d.ask, robot);
    if (puzzle.kind === 'check') return `${say} ${ask} Yes, right? Or no, wrong?`;
    if (puzzle.kind === 'real') return `${say} ${ask}`;
    if (puzzle.kind === 'sense') return `${say} ${ask} Tap the picture that makes sense.`;
    return `${say} ${ask} Look closely, then tap a picture.`;
  }

  function rightValue(puzzle, d) {
    if (puzzle.kind === 'check') return d.right;
    if (puzzle.kind === 'real') return d.real;
    return d.answer;
  }

  function choices(puzzle, d) {
    if (puzzle.kind === 'check') return [{ v: true, label: 'Yes, right', icon: ICON.yes }, { v: false, label: 'No, wrong', icon: ICON.no }];
    if (puzzle.kind === 'real') return [{ v: true, label: 'Real', icon: REAL }, { v: false, label: 'Made-up', icon: MADE_UP }];
    if (puzzle.kind === 'sense') {
      const things = Object.fromEntries(Object.entries(d.names).map(([id, name]) => [id, { name }]));
      return d.panels.map((panel, i) => ({ v: i, picture: true, label: `Picture ${i + 1}: ${Panels.describe(panel, d.dim, things)}`, content: svg(Panels.panelSvg(panel, d.dim, things, d.ratio)) }));
    }
    return [0, 1].map((i) => ({ v: i, picture: true, label: `Picture ${i + 1}`, content: svg(Scenes.sceneSvg(d.scene, d.params, i === d.answer)) }));
  }

  function render(puzzle, area, play) {
    area.replaceChildren();
    const level = kit.levelOf(puzzle, play.answers);
    if (!level) return kit.welcome(area, () => render(puzzle, area, play));
    const d = puzzle[level];
    const showBoard = puzzle.kind === 'check' && d.sub !== 'packs' && d.sub !== 'time';
    kit.screen(area, {
      puzzle, play, level, say: d.say, ask: d.ask, hint: d.hint, speak: speakText(puzzle, d),
      board: showBoard ? el('div', { class: 'catch-show', html: Boards.checkBoard(d) }) : null,
      answers: kit.answers(play, level, choices(puzzle, d), rightValue(puzzle, d), puzzle.kind === 'check' || puzzle.kind === 'real' ? 'two' : 'pictures'),
      redraw: () => render(puzzle, area, play),
    });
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
      conceptLabels: { check: 'Is it right?', sense: 'Makes sense?', real: 'Real or made-up?', picture: 'Spot the made-up picture' },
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
    check: FablesKids.checkAgainst(rightValue),
    resultNote: (puzzle) => kit.resultNote(puzzle),
  });
})();
