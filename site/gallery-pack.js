// How the collection is laid out: a wall with no holes. The width is split into narrow strips; each piece, in order,
// takes a run of neighbouring strips (more for a bigger piece) and goes where it can sit highest. Its height starts
// as its photo's own shape, but may give a little (CROP: the photo is then cropped a little, around its "focus"), and
// the pieces just above it give a little too, so that every strip under it ends level and no gap is left. A piece
// with "crop": false always shows its whole photo. At the end the bottoms are evened out the same way.
// The page and the admin page (admin.html) both use this, so what is arranged there is what the page shows.
//
// A piece is 小 (s), 中 (m), 大 (l) or 特大 (xl), each wider than the last (see metrics). "side": "right"
// prefers the right-hand columns when two places are equally good.

export const sizeOf = item => item.size || (item.big ? 'l' : 's');

// How far a piece's height may be from its photo's own: from 82% (a little cut off the top and bottom) to 130%
// (the sides cut). Past that the wall would rather leave a gap.
export const CROP = { min: 0.82, max: 1.3 };
const LOOK = 4, LATE = 140, HOLE = 4;

// The width is cut into narrow strips (12 on a wide screen) and a piece takes 2, 3, 4 or 6 of them, so the sizes
// step up gently (a 大 is twice a 小, a 特大 half the width) instead of jumping a whole column at a time.
export function metrics(width) {
  if (width > 1000) return { cols: 12, gap: 14, span: { s: 2, m: 3, l: 4, xl: 6 } };
  if (width > 640) return { cols: 8, gap: 12, span: { s: 2, m: 3, l: 4, xl: 5 } };
  // a phone: six strips, so a 小 is a third of the width, a 中 half, a 大 two thirds, a 特大 all of it
  return { cols: 6, gap: 6, span: { s: 2, m: 3, l: 4, xl: 6 } };
}

// pieces: [{ item, ratio }] in order (ratio = width / height). Returns a Map from each piece to { x, y, w, h, crop }
// in pixels (crop: its height over its photo's own, 1 when whole), and the height of the whole.
export function layout(pieces, width) {
  const { cols, gap, span } = metrics(width);
  const col = (width - gap * (cols - 1)) / cols; // one strip; a piece of n strips also covers the n - 1 gaps between them
  const bottom = Array(cols).fill(0); // where the next piece in each strip may start
  const last = Array(cols).fill(null); // the spot that ends there
  const spots = new Map();
  const range = s => (s.whole ? [s.h0, s.h0] : [s.h0 * CROP.min, s.h0 * CROP.max]);

  // Make the strips c … c+n-1 all end at t: the last piece of each that does not already may grow or shrink, if
  // it is the last piece in every strip it covers and stays within its range; what cannot be closed stays a hole.
  // Returns what that would change and what it costs, or null if a strip already ends below t's reach.
  function level(c, n, t) {
    const change = new Map();
    let holes = 0, crop = 0;
    for (let k = c; k < c + n; k++) {
      const b = bottom[k];
      if (Math.abs(b - t) < 0.5) continue;
      const s = last[k];
      if (s && !change.has(s)) {
        let ok = true;
        for (let j = s.c; j < s.c + s.n; j++) if (last[j] !== s) ok = false;
        const h = t - gap - s.y, [lo, hi] = range(s);
        if (ok && h >= lo - 0.5 && h <= hi + 0.5) { change.set(s, h); crop += Math.abs(h - s.h); continue; }
      } else if (s && change.has(s)) continue;
      if (b > t) return null; // a piece that cannot shrink reaches below t
      holes += t - b;
    }
    return { change, holes, crop };
  }
  // After a piece would go in: the strips left in a slot too narrow for any piece (one strip, between taller ones or
  // a taller one and the edge) only fill by the piece above them growing, and are a hole if it cannot.
  const narrow = Math.min(...Object.values(span));
  function trapped(next, lastOf) {
    let cost = 0;
    for (let a = 0; a < cols;) {
      let b = a;
      while (b + 1 < cols && Math.abs(next[b + 1] - next[a]) < 0.5) b++;
      const left = a ? next[a - 1] : Infinity, right = b < cols - 1 ? next[b + 1] : Infinity;
      if (b - a + 1 < narrow && left > next[a] + 0.5 && right > next[a] + 0.5) {
        const depth = Math.min(left, right) - next[a], s = lastOf[a];
        let fixable = !!s && !s.whole;
        if (fixable) for (let j = s.c; j < s.c + s.n; j++) if (lastOf[j] !== s || Math.abs(next[j] - next[a]) > 0.5) fixable = false;
        if (fixable) fixable = s.h + depth <= s.h0 * CROP.max + 0.5;
        cost += fixable ? depth * 0.6 : depth * (b - a + 1) * HOLE;
      }
      a = b + 1;
    }
    return cost;
  }
  const apply = change => change.forEach((h, s) => {
    s.h = h;
    for (let j = s.c; j < s.c + s.n; j++) bottom[j] = s.y + h + gap;
  });

  // Pieces go in their order, except that one a few places later may come first if that closes a gap the next one
  // would leave (LOOK pieces ahead; the further, the more it has to gain).
  const queue = [...pieces];
  while (queue.length) {
    let best = null;
    queue.slice(0, LOOK).forEach((p, k) => {
      const n = Math.min(span[sizeOf(p.item)] || 1, cols);
      // Every run of n strips, and every height to level it at; the best sits high, leaves no hole, crops little.
      const starts = [...Array(cols - n + 1).keys()];
      if (p.item.side === 'right') starts.reverse();
      for (const c of starts) {
        for (const t of new Set(bottom.slice(c, c + n))) {
          const plan = level(c, n, t);
          if (!plan) continue;
          const next = [...bottom], lastOf = [...last], h0 = (col * n + gap * (n - 1)) / p.ratio;
          plan.change.forEach((h, s) => { for (let j = s.c; j < s.c + s.n; j++) next[j] = s.y + h + gap; });
          for (let j = c; j < c + n; j++) { next[j] = t + h0 + gap; lastOf[j] = null; }
          const score = t + plan.holes * HOLE + plan.crop * 0.6 + k * LATE + trapped(next, lastOf);
          if (!best || score < best.score - 1) best = { p, k, n, c, t, plan, score };
        }
      }
    });
    const { p, k, n, c, t, plan } = best;
    queue.splice(k, 1);
    apply(plan.change);
    const w = col * n + gap * (n - 1), h0 = w / p.ratio;
    const s = { c, n, x: c * (col + gap), y: t, w, h: h0, h0, whole: p.item.crop === false };
    spots.set(p, s);
    for (let j = c; j < c + n; j++) { bottom[j] = t + h0 + gap; last[j] = s; }
  }
  // The end: even the bottoms out where it can be done without much cropping.
  let end = null;
  for (const t of new Set(bottom)) {
    const plan = level(0, cols, t);
    if (plan && (!end || plan.holes + plan.crop < end.holes + end.crop)) end = plan;
  }
  if (end) apply(end.change);
  spots.forEach(s => { s.crop = s.h / s.h0; });
  return { spots, height: Math.max(0, ...bottom) - gap, cols };
}
