// How the collection is laid out: a waterfall. The width is split into columns; each piece, in order, drops into
// the column (or, for a bigger piece, the run of neighbouring columns) whose bottom is highest, and is drawn at its
// photo's own shape, so nothing is cropped or stretched. The bottoms don't line up; the page fades the end out.
// The page and the admin page (admin.html) both use this, so what is arranged there is what the page shows.
//
// A piece is 小 (s), 中 (m), 大 (l) or 特大 (xl), each wider than the last (see metrics). "side": "right"
// prefers the right-hand columns when two places are equally good.

export const sizeOf = item => item.size || (item.big ? 'l' : 's');

// The width is cut into narrow strips (12 on a wide screen) and a piece takes 2, 3, 4 or 6 of them, so the sizes
// step up gently (a 大 is twice a 小, a 特大 half the width) instead of jumping a whole column at a time.
export function metrics(width) {
  if (width > 1000) return { cols: 12, gap: 14, span: { s: 2, m: 3, l: 4, xl: 6 } };
  if (width > 640) return { cols: 8, gap: 12, span: { s: 2, m: 3, l: 4, xl: 5 } };
  return { cols: 4, gap: 8, span: { s: 2, m: 2, l: 4, xl: 4 } };
}

// pieces: [{ item, ratio }] in order (ratio = width / height). Returns a Map from each piece to { x, y, w, h } in
// pixels, and the height of the whole.
export function layout(pieces, width) {
  const { cols, gap, span } = metrics(width);
  const col = (width - gap * (cols - 1)) / cols; // one strip; a piece of n strips also covers the n - 1 gaps between them
  const bottom = Array(cols).fill(0);
  const spots = new Map();
  for (const p of pieces) {
    const n = Math.min(span[sizeOf(p.item)] || 1, cols);
    const w = col * n + gap * (n - 1), h = w / p.ratio;
    // The run of n columns where it can sit highest; between equals, the one that leaves the least empty below.
    let best = 0, bestTop = Infinity, bestWaste = Infinity;
    const starts = [...Array(cols - n + 1).keys()];
    if (p.item.side === 'right') starts.reverse();
    for (const c of starts) {
      const run = bottom.slice(c, c + n), top = Math.max(...run);
      const waste = run.reduce((s, b) => s + top - b, 0);
      if (top < bestTop - 1 || (Math.abs(top - bestTop) <= 1 && waste < bestWaste)) { best = c; bestTop = top; bestWaste = waste; }
    }
    spots.set(p, { x: best * (col + gap), y: bestTop, w, h });
    for (let c = best; c < best + n; c++) bottom[c] = bestTop + h + gap;
  }
  return { spots, height: Math.max(0, ...bottom) - gap, cols };
}
