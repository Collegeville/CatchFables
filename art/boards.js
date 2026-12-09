// What "Is that right?" shows on the board: the things to count, the dots to add, the two numbers,
// or the words. Used by the game and by review.html. Code: MIT. Drawings: CC BY 4.0,
// © 2026 Michael A. Heroux.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./scenes.js'));
  else root.CatchBoards = factory(root.CatchScenes);
})(typeof self !== 'undefined' ? self : this, function (Scenes) {
  'use strict';
  const repeat = (n, html) => Array.from({ length: n }, () => html).join('');
  const dots = (n, color) => `<span class="catch-dots" aria-hidden="true">${repeat(n, `<i style="background:${color}"></i>`)}</span>`;

  // An HTML string, with a text alternative for screen readers.
  function checkBoard(d) {
    if (d.sub === 'count') {
      const names = Scenes.COUNTABLE[d.item].name;
      return `<div class="catch-count" role="img" aria-label="${d.n} ${d.n === 1 ? names[0] : names[1]}">${repeat(d.n, Scenes.countableSvg(d.item))}</div>`;
    }
    if (d.sub === 'grid') {
      const names = Scenes.COUNTABLE[d.item].name;
      return `<div class="catch-grid" style="grid-template-columns:repeat(${d.cols},auto)" role="img" aria-label="${d.rows} rows of ${d.cols} ${names[1]}">${repeat(d.rows * d.cols, Scenes.countableSvg(d.item))}</div>`;
    }
    if (d.sub === 'add') {
      return `<div class="catch-sum" role="img" aria-label="${d.a} dots and ${d.b} more dots">${dots(d.a, '#ff7a59')}<b aria-hidden="true">+</b>${dots(d.b, '#5ec2c6')}</div>`;
    }
    if (d.sub === 'compare') return `<div class="catch-numbers"><span>${d.x}</span><span>${d.y}</span></div>`;
    if (d.sub === 'rhyme') return `<div class="catch-words"><span>${d.w1}</span><span>${d.w2}</span></div>`;
    return '';
  }

  return { checkBoard };
});
