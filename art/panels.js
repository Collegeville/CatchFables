// The two pictures in "Does that make sense?": the one that makes sense, and the one the robot
// described. Sizes are drawn side by side on the ground; weights are drawn on a seesaw.
// Code: MIT. Drawings: CC BY 4.0, © 2026 Michael A. Heroux.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./things.js'));
  else root.CatchPanels = factory(root.CatchThings);
})(typeof self !== 'undefined' ? self : this, function (Things) {
  'use strict';
  const LINE = '#3a4a6b';

  // panel: { big, small, as: 'sense' | 'same' | 'reverse' }; things: id -> { name }; dim: 'kg' | 'm'.
  function panelSvg(panel, dim, things, ratio) {
    const big = things[panel.big];
    const small = things[panel.small];
    const label = describe(panel, dim, things);
    const inner = dim === 'kg' ? seesaw(panel) : sizes(panel, ratio);
    return `<svg class="catch-panel" viewBox="0 0 200 130" role="img" aria-label="${label}">${inner}
      <text x="52" y="126" text-anchor="middle" class="catch-panel-name">${big.short ?? big.name.replace(/^(a|an|the) /, '')}</text>
      <text x="148" y="126" text-anchor="middle" class="catch-panel-name">${small.short ?? small.name.replace(/^(a|an|the) /, '')}</text></svg>`;
  }

  // Side by side: in the picture that makes sense, the bigger thing is drawn bigger.
  function sizes(panel, ratio) {
    const tall = 92;
    const shrunk = Math.max(18, tall / (1 + Math.log10(Math.max(ratio, 1)) * 0.9));
    const [hb, hs] = panel.as === 'sense' ? [tall, shrunk] : panel.as === 'same' ? [62, 62] : [shrunk, tall];
    const place = (id, cx, h) => `<g transform="translate(${cx - h / 2} ${110 - h}) scale(${h / 100})">${inner(id)}</g>`;
    return `<rect width="200" height="130" rx="10" fill="#e8f4fb"/><rect y="108" width="200" height="22" fill="#cfe8c4"/>
      <line x1="6" y1="110" x2="194" y2="110" stroke="${LINE}" stroke-width="2"/>${place(panel.big, 52, hb)}${place(panel.small, 148, hs)}`;
  }

  // A seesaw: in the picture that makes sense, the heavier side is down.
  function seesaw(panel) {
    const tilt = panel.as === 'sense' ? 12 : panel.as === 'same' ? 0 : -12; // degrees; positive puts the left (big) side down
    const rad = (tilt * Math.PI) / 180;
    const beamY = (x) => 84 + (100 - x) * Math.sin(rad); // the beam's height at x
    const yl = beamY(20);
    const yr = beamY(180);
    const size = 46;
    const place = (id, cx, cy) => `<g transform="translate(${cx - size / 2} ${cy - size}) scale(${size / 100})">${inner(id)}</g>`;
    return `<rect width="200" height="130" rx="10" fill="#fff6e0"/><rect y="108" width="200" height="22" fill="#e8d9bf"/>
      <path d="M100 86 L86 110 L114 110 Z" fill="#9aa3b5" stroke="${LINE}" stroke-width="3" stroke-linejoin="round"/>
      <line x1="20" y1="${yl}" x2="180" y2="${yr}" stroke="${LINE}" stroke-width="7" stroke-linecap="round"/>
      <line x1="20" y1="${yl}" x2="180" y2="${yr}" stroke="#ffc94a" stroke-width="3" stroke-linecap="round"/>
      ${place(panel.big, 44, beamY(44) - 3)}${place(panel.small, 156, beamY(156) - 3)}`;
  }

  const inner = (id) => Things.ART[id];

  function describe(panel, dim, things) {
    const b = things[panel.big].name;
    const s = things[panel.small].name;
    if (dim === 'kg') {
      if (panel.as === 'sense') return `A seesaw with ${b} down low and ${s} up high`;
      if (panel.as === 'same') return `A seesaw with ${b} and ${s} balanced, level`;
      return `A seesaw with ${s} down low and ${b} up high`;
    }
    if (panel.as === 'sense') return `${b} drawn much bigger than ${s}`;
    if (panel.as === 'same') return `${b} and ${s} drawn the same size`;
    return `${s} drawn bigger than ${b}`;
  }

  return { panelSvg, describe };
});
