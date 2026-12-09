// Scenes for "Spot the made-up picture". Each scene is drawn twice from the same settings: once as
// it should be, and once with a single named tell that a computer-made picture might have (a hand
// with six fingers, a clock with no hands, a shadow going the wrong way). So which picture has the
// tell is known by construction, never marked by hand. Also the small things to count in
// "Is that right?". Original drawings, made with Claude; no photos and no real people.
// Code: MIT. Drawings: CC BY 4.0, © 2026 Michael A. Heroux.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.CatchScenes = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const S = 'stroke="#3a4a6b" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
  const T = 'stroke="#3a4a6b" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"';
  const SKY = '#d8f0f7';
  const GRASS = '#9fd99a';

  // A waving hand: five fingers, or six.
  function hand(p, tell) {
    const n = tell ? 6 : 5;
    const fingers = [];
    const spread = 56;
    for (let i = 0; i < n - 1; i++) {
      const x = 56 + (i * spread) / (n - 2);
      const len = [34, 42, 44, 40, 36, 34][i] ?? 36;
      fingers.push(`<rect x="${x - 6}" y="${52 - len}" width="12" height="${len + 14}" rx="6" fill="${p.skin}" ${S}/>`);
    }
    return `<rect width="160" height="120" fill="${p.bg}"/>
      ${fingers.join('')}
      <rect x="48" y="44" width="68" height="58" rx="22" fill="${p.skin}" ${S}/>
      <rect x="34" y="58" width="12" height="34" rx="6" fill="${p.skin}" ${S} transform="rotate(-38 40 75)"/>
      <rect x="62" y="98" width="40" height="22" fill="${p.sleeve}" ${S}/>`;
  }

  // A wall clock: with hands, or none.
  function clock(p, tell) {
    const ticks = Array.from({ length: 12 }, (_, i) => {
      const a = (i * Math.PI) / 6;
      const r1 = i % 3 === 0 ? 30 : 34;
      return `<line x1="${80 + r1 * Math.sin(a)}" y1="${60 - r1 * Math.cos(a)}" x2="${80 + 38 * Math.sin(a)}" y2="${60 - 38 * Math.cos(a)}" stroke="#3a4a6b" stroke-width="${i % 3 === 0 ? 4 : 2}" stroke-linecap="round"/>`;
    }).join('');
    const ha = ((p.hour % 12) + p.minute / 60) * (Math.PI / 6);
    const ma = (p.minute / 60) * 2 * Math.PI;
    const hands = tell ? '' : `<line x1="80" y1="60" x2="${80 + 20 * Math.sin(ha)}" y2="${60 - 20 * Math.cos(ha)}" stroke="#22324f" stroke-width="5" stroke-linecap="round"/>
      <line x1="80" y1="60" x2="${80 + 30 * Math.sin(ma)}" y2="${60 - 30 * Math.cos(ma)}" stroke="#22324f" stroke-width="3" stroke-linecap="round"/>`;
    return `<rect width="160" height="120" fill="${p.wall}"/>
      <circle cx="80" cy="60" r="46" fill="${p.rim}" ${S}/><circle cx="80" cy="60" r="40" fill="#fffdf5" ${S}/>${ticks}${hands}<circle cx="80" cy="60" r="4" fill="#22324f"/>`;
  }

  // A tree in the sun: its shadow falls away from the sun, or toward it.
  function shadow(p, tell) {
    const sunX = p.sunLeft ? 26 : 134;
    const away = p.sunLeft ? 1 : -1;
    const dir = tell ? -away : away;
    const x = 80;
    return `<rect width="160" height="120" fill="${SKY}"/><rect y="84" width="160" height="36" fill="${GRASS}"/>
      <circle cx="${sunX}" cy="22" r="13" fill="#ffc94a" ${S}/>
      <ellipse cx="${x + dir * 34}" cy="96" rx="34" ry="7" fill="#3a4a6b" opacity="0.35"/>
      <rect x="${x - 6}" y="56" width="12" height="40" fill="#8a4b2a" ${S}/><circle cx="${x}" cy="46" r="${p.size}" fill="${p.leaves}" ${S}/>`;
  }

  // A cat: one tail, or two.
  function catTail(p, tell) {
    const tail = (d) => `<path d="${d}" fill="none" stroke="#3a4a6b" stroke-width="9" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${p.fur}" stroke-width="5" stroke-linecap="round"/>`;
    return `<rect width="160" height="120" fill="${p.bg}"/><rect y="100" width="160" height="20" fill="#e8d9bf"/>
      ${tail('M100 98 Q130 96 128 66 Q126 56 118 60')}${tell ? tail('M98 100 Q138 110 142 82') : ''}
      <path d="M52 104 Q44 60 72 56 Q102 56 104 104 Z" fill="${p.fur}" ${S}/><circle cx="72" cy="40" r="22" fill="${p.fur}" ${S}/>
      <path d="M54 30 L52 8 L68 22 Z M90 30 L92 8 L76 22 Z" fill="${p.fur}" ${S}/>
      <circle cx="64" cy="38" r="3" fill="#22324f"/><circle cx="80" cy="38" r="3" fill="#22324f"/><path d="M68 47 L72 50 L76 47" fill="none" ${T}/>`;
  }

  // A house: its door on the ground, or floating up the wall.
  function houseDoor(p, tell) {
    const doorY = tell ? 54 : 74;
    return `<rect width="160" height="120" fill="${SKY}"/><rect y="98" width="160" height="22" fill="${GRASS}"/>
      <rect x="36" y="48" width="88" height="52" fill="${p.wall}" ${S}/><path d="M28 50 L80 14 L132 50 Z" fill="${p.roof}" ${S}/>
      <rect x="${p.doorLeft ? 48 : 92}" y="${doorY}" width="20" height="26" rx="3" fill="${p.door}" ${S}/>
      <rect x="${p.doorLeft ? 84 : 46}" y="60" width="26" height="20" fill="#bff7f0" ${S}/><path d="M${p.doorLeft ? 97 : 59} 60 L${p.doorLeft ? 97 : 59} 80 M${p.doorLeft ? 84 : 46} 70 L${p.doorLeft ? 110 : 72} 70" ${T}/>`;
  }

  // A bird: two legs, or three.
  function birdLegs(p, tell) {
    const legs = (tell ? [72, 80, 88] : [74, 86]).map((x) => `<path d="M${x} 86 L${x} 104 M${x - 5} 104 L${x + 5} 104" ${S}/>`).join('');
    return `<rect width="160" height="120" fill="${p.bg}"/><rect y="104" width="160" height="16" fill="#c9a27a"/>
      ${legs}<ellipse cx="80" cy="70" rx="30" ry="20" fill="${p.feather}" ${S}/><circle cx="106" cy="50" r="14" fill="${p.feather}" ${S}/>
      <path d="M118 48 L132 52 L118 56 Z" fill="#ffc94a" ${T}/><circle cx="109" cy="47" r="3" fill="#22324f"/><path d="M64 64 Q80 58 92 72" fill="none" ${S}/><path d="M50 66 L36 58 L42 74 Z" fill="${p.feather}" ${S}/>`;
  }

  // A shop sign: its word spelled right, or with jumbled letters.
  function sign(p, tell) {
    const word = tell ? p.jumbled : p.word;
    const size = word.length > 6 ? 17 : 22;
    return `<rect width="160" height="120" fill="${SKY}"/><rect y="100" width="160" height="20" fill="${GRASS}"/>
      <rect x="76" y="62" width="8" height="40" fill="#8a7a6b" ${S}/>
      <rect x="22" y="22" width="116" height="44" rx="8" fill="${p.board}" ${S}/>
      <text x="80" y="${50 + size / 4}" text-anchor="middle" font-family="'Trebuchet MS', 'Arial Rounded MT Bold', sans-serif" font-weight="700" font-size="${size}" fill="#fff" letter-spacing="1">${word}</text>`;
  }

  // A tree by a pond: its reflection in the water, or none.
  function reflection(p, tell) {
    const x = p.treeX;
    return `<rect width="160" height="120" fill="${SKY}"/><rect y="58" width="160" height="62" fill="${GRASS}"/>
      <ellipse cx="80" cy="92" rx="72" ry="22" fill="#7cc3e8" ${S}/>
      <rect x="${x - 4}" y="44" width="8" height="26" fill="#8a4b2a" ${S}/><circle cx="${x}" cy="36" r="14" fill="${p.leaves}" ${S}/>
      ${tell ? '' : `<g opacity="0.55"><rect x="${x - 4}" y="70" width="8" height="20" fill="#8a4b2a"/><circle cx="${x}" cy="96" r="12" fill="${p.leaves}"/></g>`}
      <path d="M26 92 Q36 88 46 92 M110 100 Q120 96 130 100" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/>`;
  }

  const SCENES = {
    hand: { draw: hand, name: 'a waving hand', tell: 'six fingers', look: 'Count the fingers.',
      why: 'Count the fingers: one hand has six! Computer-made pictures often get hands wrong.' },
    clock: { draw: clock, name: 'a clock', tell: 'no hands', look: 'Look at the clock’s face.',
      why: 'One clock has no hands, so it can’t tell the time. Computers can draw things that look right but don’t work.' },
    shadow: { draw: shadow, name: 'a tree in the sun', tell: 'a shadow toward the sun', look: 'Look at the sun and the shadow.',
      why: 'A shadow falls away from the sun. In one picture the shadow points toward the sun, which can’t happen.' },
    'cat-tail': { draw: catTail, name: 'a cat', tell: 'two tails', look: 'Count the tails.',
      why: 'One cat has two tails! Computer-made pictures sometimes add an extra part.' },
    'house-door': { draw: houseDoor, name: 'a house', tell: 'a floating door', look: 'Look at the door.',
      why: 'One door floats up the wall, where nobody could walk through it. A real door reaches the ground.' },
    'bird-legs': { draw: birdLegs, name: 'a bird', tell: 'three legs', look: 'Count the legs.',
      why: 'Birds have two legs. One bird has three! Computers can add an extra leg.' },
    sign: { draw: sign, name: 'a sign', tell: 'jumbled letters', look: 'Read the sign.',
      why: 'One sign’s letters are jumbled. Computer-made pictures often get words wrong.' },
    reflection: { draw: reflection, name: 'a tree by a pond', tell: 'a missing reflection', look: 'Look in the water.',
      why: 'Still water shows a reflection. In one picture the tree has no reflection in the pond.' },
  };

  function sceneSvg(scene, params, tell, label) {
    const s = SCENES[scene];
    if (!s) throw new Error(`No scene ${scene}`);
    return `<svg class="catch-scene" viewBox="0 0 160 120" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true" focusable="false"'}>${s.draw(params, tell)}</svg>`;
  }

  // Small things to count, each in a 40 x 40 box.
  const COUNTABLE = {
    apple: { name: ['apple', 'apples'], svg: '<path d="M20 12 Q30 6 34 16 Q38 30 26 36 Q20 34 14 36 Q2 30 6 16 Q10 6 20 12 Z" fill="#e5383b" stroke="#3a4a6b" stroke-width="2.5" stroke-linejoin="round"/><path d="M20 12 Q20 6 24 3" fill="none" stroke="#3a4a6b" stroke-width="2.5" stroke-linecap="round"/><path d="M22 8 Q30 4 32 10 Q26 12 22 8 Z" fill="#2e9e6b"/>' },
    star: { name: ['star', 'stars'], svg: '<path d="M20 3l5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1z" fill="#ffc94a" stroke="#3a4a6b" stroke-width="2.5" stroke-linejoin="round"/>' },
    ball: { name: ['ball', 'balls'], svg: '<circle cx="20" cy="20" r="15" fill="#4f8cff" stroke="#3a4a6b" stroke-width="2.5"/><path d="M5 20 Q20 12 35 20" fill="none" stroke="#fff" stroke-width="3"/>' },
    flower: { name: ['flower', 'flowers'], svg: '<g fill="#f9a8d4" stroke="#3a4a6b" stroke-width="2"><circle cx="20" cy="9" r="7"/><circle cx="31" cy="17" r="7"/><circle cx="27" cy="30" r="7"/><circle cx="13" cy="30" r="7"/><circle cx="9" cy="17" r="7"/></g><circle cx="20" cy="20" r="6" fill="#ffc94a" stroke="#3a4a6b" stroke-width="2"/>' },
    fish: { name: ['fish', 'fish'], svg: '<path d="M6 20 Q16 8 28 14 L36 8 L36 32 L28 26 Q16 32 6 20 Z" fill="#f4a259" stroke="#3a4a6b" stroke-width="2.5" stroke-linejoin="round"/><circle cx="13" cy="18" r="2" fill="#22324f"/>' },
    cupcake: { name: ['cupcake', 'cupcakes'], svg: '<path d="M8 20 L12 36 L28 36 L32 20 Z" fill="#5ec2c6" stroke="#3a4a6b" stroke-width="2.5" stroke-linejoin="round"/><path d="M6 21 Q6 6 20 6 Q34 6 34 21 Z" fill="#fff1d6" stroke="#3a4a6b" stroke-width="2.5"/><circle cx="20" cy="5" r="3" fill="#e5383b"/>' },
  };
  const countableSvg = (kind) => `<svg class="catch-count-item" viewBox="0 0 40 40" aria-hidden="true" focusable="false">${COUNTABLE[kind].svg}</svg>`;

  return { SCENES, sceneSvg, COUNTABLE, countableSvg, ids: Object.keys(SCENES) };
});
