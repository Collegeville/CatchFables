'use strict';
// Weights and sizes are kept in kilograms and meters, as the sources give them, and shown to
// players in pounds and ounces, feet and inches.
const unit = (n, one, many) => `${n.toLocaleString('en-US')} ${n === 1 ? one : many}`;
const sig = (x, d = 2) => Number(x.toPrecision(d));
function usAmount(v, dim) {
  const t = usText(v, dim);
  return t.startsWith('less') ? t : `about ${t}`;
}
function usText(v, dim) {
  if (dim === 'kg') {
    const lb = v * 2.20462;
    if (lb >= 10000) return unit(sig(lb / 2000), 'ton', 'tons');
    if (lb >= 1) return unit(lb < 10 ? Math.round(lb) : sig(lb), 'pound', 'pounds');
    const oz = lb * 16;
    return oz >= 1 ? unit(Math.round(oz), 'ounce', 'ounces') : `less than an ounce`;
  }
  const ft = v * 3.28084;
  if (ft >= 5280) return unit(sig(ft / 5280), 'mile', 'miles');
  if (ft >= 10) return unit(sig(ft), 'foot', 'feet');
  if (ft >= 3) {
    let feet = Math.floor(ft);
    let inches = Math.round((ft - feet) * 12);
    if (inches === 12) { feet += 1; inches = 0; }
    return inches ? `${unit(feet, 'foot', 'feet')} ${unit(inches, 'inch', 'inches')}` : unit(feet, 'foot', 'feet');
  }
  const inches = ft * 12;
  return inches >= 1 ? unit(Math.round(inches), 'inch', 'inches') : 'less than an inch';
}

module.exports = { usAmount };
