// Pictures of the everyday things in data/sizes.json, for "Does that make sense?". Each is drawn in
// a 100 x 100 box, standing on the bottom edge, in the same simple outlined style as the robots.
// Original drawings, made with Claude; no photos. Code: MIT. Drawings: CC BY 4.0,
// © 2026 Michael A. Heroux.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.CatchThings = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const S = 'stroke="#3a4a6b" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
  const T = 'stroke="#3a4a6b" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"';
  const eye = (x, y, r = 2.6) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#22324f"/>`;

  const ART = {
    ant: `<g ${T} fill="#7a3e1d"><path d="M30 80 L22 92 M42 80 L42 93 M54 80 L62 92 M30 78 L20 70 M54 78 L66 70" fill="none"/>
      <ellipse cx="24" cy="76" rx="9" ry="7"/><ellipse cx="42" cy="77" rx="8" ry="6"/><ellipse cx="64" cy="75" rx="15" ry="10"/></g>
      <path d="M20 71 Q14 58 8 60 M24 70 Q22 56 28 52" fill="none" ${T}/>${eye(21, 75, 1.8)}`,
    ladybug: `<path d="M18 88 L12 96 M50 90 L50 98 M82 88 L88 96" ${T}/><path d="M14 86 A36 36 0 0 1 86 86 Z" fill="#e5383b" ${S}/>
      <path d="M50 50 L50 86" ${S}/><circle cx="34" cy="70" r="6" fill="#22324f"/><circle cx="66" cy="70" r="6" fill="#22324f"/><circle cx="40" cy="82" r="4" fill="#22324f"/><circle cx="60" cy="82" r="4" fill="#22324f"/>
      <path d="M36 54 A14 12 0 0 1 64 54 Z" fill="#22324f" ${S}/>${eye(44, 50, 2)}${eye(56, 50, 2)}`,
    hummingbird: `<path d="M40 60 Q30 30 52 22 Q50 46 48 58 Z" fill="#7ddc8c" ${S}/><ellipse cx="46" cy="66" rx="22" ry="12" fill="#2e9e6b" ${S}/>
      <path d="M66 62 L96 56" stroke="#3a4a6b" stroke-width="3" stroke-linecap="round"/><circle cx="64" cy="62" r="8" fill="#2e9e6b" ${S}/>${eye(66, 60)}
      <path d="M26 68 L8 78 L16 64 Z" fill="#2e9e6b" ${S}/><path d="M56 70 Q60 76 68 72" fill="#e5383b" ${T}/><path d="M40 78 L38 92 M50 78 L50 92" ${T}/>`,
    mouse: `<path d="M18 80 Q4 76 6 62 Q8 52 16 56" fill="none" ${S}/><ellipse cx="46" cy="78" rx="28" ry="16" fill="#b8bfcc" ${S}/>
      <circle cx="70" cy="66" r="13" fill="#b8bfcc" ${S}/><circle cx="66" cy="52" r="9" fill="#f9a8d4" ${S}/><circle cx="82" cy="72" r="3" fill="#f472b6"/>${eye(73, 64)}
      <path d="M36 92 L36 96 M56 92 L56 96" ${S}/>`,
    egg: `<path d="M50 14 C74 14 86 54 84 72 C82 90 66 98 50 98 C34 98 18 90 16 72 C14 54 26 14 50 14 Z" fill="#fff1d6" ${S}/><path d="M34 40 Q38 30 46 26" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`,
    pencil: `<g transform="rotate(-35 50 60)"><rect x="12" y="50" width="66" height="18" fill="#ffc94a" ${S}/><rect x="4" y="50" width="10" height="18" rx="3" fill="#f472b6" ${S}/>
      <rect x="12" y="50" width="6" height="18" fill="#b8bfcc" ${S}/><path d="M78 50 L96 59 L78 68 Z" fill="#f4d7a8" ${S}/><path d="M90 56 L96 59 L90 62 Z" fill="#22324f"/></g>`,
    basketball: `<circle cx="50" cy="56" r="40" fill="#f08a24" ${S}/><path d="M10 56 L90 56 M50 16 L50 96 M22 28 Q42 56 22 84 M78 28 Q58 56 78 84" fill="none" ${S}/>`,
    rabbit: `<ellipse cx="44" cy="76" rx="28" ry="18" fill="#d9d4cc" ${S}/><circle cx="16" cy="74" r="7" fill="#fff" ${S}/><circle cx="68" cy="58" r="15" fill="#d9d4cc" ${S}/>
      <path d="M60 46 Q52 12 62 10 Q70 12 68 44 Z M70 45 Q72 12 82 14 Q88 20 76 47 Z" fill="#d9d4cc" ${S}/><path d="M62 40 Q60 22 63 16 M75 42 Q80 24 82 20" fill="none" stroke="#f9a8d4" stroke-width="3" stroke-linecap="round"/>
      ${eye(74, 56)}<circle cx="82" cy="62" r="2.6" fill="#f472b6"/><path d="M34 92 L40 96 M56 92 L62 96" ${S}/>`,
    cat: `<path d="M74 82 Q96 80 92 56 Q90 46 84 50" fill="none" stroke="#3a4a6b" stroke-width="7" stroke-linecap="round"/><path d="M74 82 Q96 80 92 56 Q90 46 84 50" fill="none" stroke="#f4a259" stroke-width="3" stroke-linecap="round"/>
      <path d="M26 96 Q18 60 44 56 Q72 56 76 96 Z" fill="#f4a259" ${S}/><circle cx="44" cy="42" r="20" fill="#f4a259" ${S}/>
      <path d="M28 32 L26 12 L40 24 Z M60 32 L62 12 L48 24 Z" fill="#f4a259" ${S}/>${eye(37, 40)}${eye(51, 40)}<path d="M41 48 L44 51 L47 48" fill="none" ${T}/><path d="M36 76 L36 96 M52 76 L52 96" fill="none" ${T}/>`,
    'bowling-ball': `<circle cx="50" cy="56" r="40" fill="#2f4f8f" ${S}/><circle cx="40" cy="40" r="5" fill="#22324f"/><circle cx="56" cy="36" r="5" fill="#22324f"/><circle cx="52" cy="52" r="6" fill="#22324f"/><path d="M24 44 Q26 30 38 24" fill="none" stroke="#7ea0e0" stroke-width="5" stroke-linecap="round"/>`,
    watermelon: `<ellipse cx="50" cy="64" rx="44" ry="32" fill="#2e9e6b" ${S}/><path d="M22 38 Q30 64 22 90 M40 33 Q46 64 40 96 M60 33 Q54 64 60 96 M78 38 Q70 64 78 90" fill="none" stroke="#1d6b47" stroke-width="5" stroke-linecap="round"/>`,
    koala: `<ellipse cx="50" cy="80" rx="26" ry="18" fill="#9aa3b5" ${S}/><circle cx="22" cy="36" r="15" fill="#9aa3b5" ${S}/><circle cx="78" cy="36" r="15" fill="#9aa3b5" ${S}/>
      <circle cx="22" cy="36" r="7" fill="#f2e6ef"/><circle cx="78" cy="36" r="7" fill="#f2e6ef"/><circle cx="50" cy="50" r="24" fill="#9aa3b5" ${S}/>
      <ellipse cx="50" cy="56" rx="7" ry="9" fill="#22324f"/>${eye(40, 44)}${eye(60, 44)}`,
    dog: `<path d="M18 58 Q6 50 8 40" fill="none" stroke="#3a4a6b" stroke-width="7" stroke-linecap="round"/><path d="M18 58 Q6 50 8 40" fill="none" stroke="#b5835a" stroke-width="3" stroke-linecap="round"/>
      <rect x="16" y="50" width="58" height="26" rx="12" fill="#b5835a" ${S}/><path d="M22 74 L22 96 M34 74 L34 96 M58 74 L58 96 M70 74 L70 96" stroke="#3a4a6b" stroke-width="7" stroke-linecap="round"/><path d="M22 74 L22 96 M34 74 L34 96 M58 74 L58 96 M70 74 L70 96" stroke="#b5835a" stroke-width="3" stroke-linecap="round"/>
      <rect x="62" y="26" width="30" height="26" rx="10" fill="#b5835a" ${S}/><path d="M62 30 Q54 34 58 52 Q66 50 68 34 Z" fill="#7a5233" ${S}/><circle cx="92" cy="40" r="4" fill="#22324f"/>${eye(78, 34)}`,
    ostrich: `<path d="M44 68 L40 96 M56 68 L62 96" stroke="#3a4a6b" stroke-width="7" stroke-linecap="round"/><path d="M44 68 L40 96 M56 68 L62 96" stroke="#f4b9a0" stroke-width="3" stroke-linecap="round"/>
      <path d="M18 52 Q20 36 46 40 Q74 40 76 54 Q74 72 48 72 Q22 72 18 52 Z" fill="#3a3f4b" ${S}/><path d="M18 52 L8 48 L16 60 Z" fill="#fff" ${S}/>
      <path d="M68 46 Q74 26 72 12" fill="none" stroke="#3a4a6b" stroke-width="9" stroke-linecap="round"/><path d="M68 46 Q74 26 72 12" fill="none" stroke="#f4b9a0" stroke-width="5" stroke-linecap="round"/>
      <ellipse cx="76" cy="10" rx="8" ry="6" fill="#f4b9a0" ${S}/><path d="M83 10 L92 12 L83 14 Z" fill="#f4a259" ${T}/>${eye(77, 8, 2)}`,
    bear: `<rect x="14" y="42" width="66" height="38" rx="18" fill="#7a5233" ${S}/><path d="M24 76 L24 96 M38 76 L38 96 M58 76 L58 96 M72 76 L72 96" stroke="#3a4a6b" stroke-width="11" stroke-linecap="round"/><path d="M24 76 L24 96 M38 76 L38 96 M58 76 L58 96 M72 76 L72 96" stroke="#7a5233" stroke-width="7" stroke-linecap="round"/>
      <circle cx="80" cy="42" r="15" fill="#7a5233" ${S}/><circle cx="74" cy="28" r="6" fill="#7a5233" ${S}/><ellipse cx="92" cy="46" rx="6" ry="5" fill="#c9a27a" ${S}/><circle cx="96" cy="45" r="2.5" fill="#22324f"/>${eye(82, 38)}`,
    horse: `<path d="M14 46 Q4 54 8 70" fill="none" stroke="#3a4a6b" stroke-width="6" stroke-linecap="round"/><rect x="14" y="40" width="56" height="28" rx="12" fill="#a0612f" ${S}/>
      <path d="M22 66 L22 96 M32 66 L32 96 M54 66 L54 96 M64 66 L64 96" stroke="#3a4a6b" stroke-width="7" stroke-linecap="round"/><path d="M22 66 L22 96 M32 66 L32 96 M54 66 L54 96 M64 66 L64 96" stroke="#a0612f" stroke-width="3" stroke-linecap="round"/>
      <path d="M60 44 L72 14 L84 14 L96 34 L90 40 L78 30 L72 50 Z" fill="#a0612f" ${S}/><path d="M70 18 L66 40 L60 44" fill="none" stroke="#5a3418" stroke-width="5" stroke-linecap="round"/><path d="M74 14 L76 6 L80 14" fill="#a0612f" ${T}/>${eye(80, 20)}`,
    cow: `<path d="M14 46 Q6 56 10 68" fill="none" ${S}/><rect x="14" y="38" width="58" height="32" rx="12" fill="#fff" ${S}/><path d="M28 40 Q36 50 30 60 Q22 56 22 44 Z M50 50 Q60 46 62 60 Q52 64 50 50 Z" fill="#22324f"/>
      <path d="M22 68 L22 96 M32 68 L32 96 M54 68 L54 96 M64 68 L64 96" stroke="#3a4a6b" stroke-width="7" stroke-linecap="round"/><path d="M22 68 L22 96 M32 68 L32 96 M54 68 L54 96 M64 68 L64 96" stroke="#fff" stroke-width="3" stroke-linecap="round"/>
      <rect x="66" y="26" width="26" height="28" rx="10" fill="#fff" ${S}/><rect x="72" y="42" width="22" height="14" rx="6" fill="#f9a8d4" ${S}/><path d="M68 28 L62 20 M88 28 L94 20" ${S}/>${eye(76, 34)}${eye(86, 34)}`,
    giraffe: `<path d="M30 66 L28 96 M40 66 L40 96 M58 66 L58 96 M68 66 L70 96" stroke="#3a4a6b" stroke-width="7" stroke-linecap="round"/><path d="M30 66 L28 96 M40 66 L40 96 M58 66 L58 96 M68 66 L70 96" stroke="#f2c14e" stroke-width="3" stroke-linecap="round"/>
      <rect x="24" y="48" width="50" height="22" rx="10" fill="#f2c14e" ${S}/><path d="M62 52 L66 14 L76 14 L72 52 Z" fill="#f2c14e" ${S}/><rect x="64" y="6" width="26" height="14" rx="6" fill="#f2c14e" ${S}/>
      <path d="M68 6 L68 0 M74 6 L74 0" ${T}/><g fill="#b5835a"><circle cx="36" cy="56" r="4"/><circle cx="50" cy="60" r="4"/><circle cx="62" cy="54" r="3.5"/><circle cx="69" cy="26" r="3"/><circle cx="69" cy="40" r="3"/></g>${eye(76, 11, 2)}`,
    hippo: `<rect x="10" y="42" width="72" height="40" rx="20" fill="#9a86b8" ${S}/><path d="M22 80 L22 96 M38 80 L38 96 M58 80 L58 96 M72 80 L72 96" stroke="#3a4a6b" stroke-width="11" stroke-linecap="round"/><path d="M22 80 L22 96 M38 80 L38 96 M58 80 L58 96 M72 80 L72 96" stroke="#9a86b8" stroke-width="7" stroke-linecap="round"/>
      <rect x="66" y="34" width="30" height="32" rx="12" fill="#9a86b8" ${S}/><circle cx="72" cy="32" r="5" fill="#9a86b8" ${S}/>${eye(80, 42)}<circle cx="91" cy="50" r="2.5" fill="#22324f"/>`,
    car: `<path d="M6 76 L6 62 Q8 54 20 52 L32 34 Q36 30 46 30 L70 30 Q78 30 82 36 L90 52 Q96 54 96 62 L96 76 Z" fill="#e5383b" ${S}/><path d="M36 36 L30 50 L52 50 L52 36 Z M58 36 L58 50 L82 50 L76 38 Q74 36 70 36 Z" fill="#bff7f0" ${T}/>
      <circle cx="26" cy="80" r="11" fill="#22324f" ${S}/><circle cx="76" cy="80" r="11" fill="#22324f" ${S}/><circle cx="26" cy="80" r="4" fill="#b8bfcc"/><circle cx="76" cy="80" r="4" fill="#b8bfcc"/>`,
    elephant: `<rect x="10" y="34" width="62" height="40" rx="18" fill="#9aa3b5" ${S}/><path d="M20 70 L20 96 M34 70 L34 96 M52 70 L52 96 M64 70 L64 96" stroke="#3a4a6b" stroke-width="12" stroke-linecap="round"/><path d="M20 70 L20 96 M34 70 L34 96 M52 70 L52 96 M64 70 L64 96" stroke="#9aa3b5" stroke-width="8" stroke-linecap="round"/>
      <circle cx="76" cy="42" r="18" fill="#9aa3b5" ${S}/><path d="M90 48 Q96 70 88 90" fill="none" stroke="#3a4a6b" stroke-width="10" stroke-linecap="round"/><path d="M90 48 Q96 70 88 90" fill="none" stroke="#9aa3b5" stroke-width="6" stroke-linecap="round"/>
      <path d="M62 30 Q50 40 56 60 Q66 56 70 40 Z" fill="#b8bfcc" ${S}/>${eye(82, 38)}`,
    airplane: `<path d="M8 56 Q8 46 20 46 L86 46 Q98 50 96 56 Q94 62 84 62 L20 62 Q8 62 8 56 Z" fill="#f3f4f6" ${S}/><path d="M40 52 L60 52 L42 84 L32 84 Z" fill="#4f8cff" ${S}/><path d="M14 46 L8 26 L18 26 L30 46 Z" fill="#4f8cff" ${S}/>
      <g fill="#5ec2c6"><circle cx="52" cy="52" r="2.5"/><circle cx="60" cy="52" r="2.5"/><circle cx="68" cy="52" r="2.5"/><circle cx="76" cy="52" r="2.5"/></g><path d="M84 50 L92 52 L86 56 Z" fill="#22324f"/>`,
    'statue-of-liberty': `<rect x="30" y="80" width="40" height="16" fill="#c9b79c" ${S}/><path d="M38 80 L42 40 L58 40 L62 80 Z" fill="#6fbfa6" ${S}/><circle cx="50" cy="32" r="9" fill="#6fbfa6" ${S}/>
      <path d="M41 26 L38 18 M46 23 L45 14 M54 23 L55 14 M59 26 L62 18" stroke="#3a4a6b" stroke-width="3" stroke-linecap="round"/><path d="M57 42 L66 12" stroke="#3a4a6b" stroke-width="7" stroke-linecap="round"/><path d="M57 42 L66 12" stroke="#6fbfa6" stroke-width="3" stroke-linecap="round"/>
      <path d="M66 12 Q62 4 67 0 Q72 6 66 12 Z" fill="#ffc94a" ${T}/><rect x="34" y="50" width="10" height="13" rx="2" fill="#6fbfa6" ${T}/>`,
    redwood: `<rect x="44" y="62" width="12" height="34" fill="#8a4b2a" ${S}/><path d="M50 4 L66 30 L58 30 L72 50 L62 50 L78 70 L22 70 L38 50 L28 50 L42 30 L34 30 Z" fill="#2e9e6b" ${S}/>`,
    'blue-whale': `<path d="M6 60 Q10 40 40 40 Q74 40 82 54 L96 42 L94 60 L96 78 L82 66 Q70 80 40 80 Q8 80 6 60 Z" fill="#4f7fd8" ${S}/><path d="M10 66 Q30 76 60 72" fill="none" stroke="#bcd3f5" stroke-width="4" stroke-linecap="round"/>${eye(22, 54)}<path d="M30 38 Q28 26 24 22 M32 38 Q36 26 40 24" fill="none" stroke="#5ec2c6" stroke-width="3" stroke-linecap="round"/>`,
    'eiffel-tower': `<path d="M50 2 L56 30 L64 60 L82 96 L66 96 Q50 74 34 96 L18 96 L36 60 L44 30 Z" fill="#b5835a" ${S}/><path d="M40 60 L60 60 M44 30 L56 30 M46 44 L54 44" ${S}/><path d="M36 60 L50 44 L64 60 M44 30 L50 44 L56 30" fill="none" ${T}/>`,
  };

  // One thing as an SVG string, with its accessible name.
  function thingSvg(id, label, extra = '') {
    const art = ART[id];
    if (!art) throw new Error(`No picture for ${id}`);
    return `<svg class="catch-thing" viewBox="0 0 100 100" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true" focusable="false"'} ${extra}>${art}</svg>`;
  }

  return { ART, thingSvg, ids: Object.keys(ART) };
});
