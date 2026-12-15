// The living-room board (a Vestaboard Note: 3 rows of 15 flaps) on the 家居 page, live; and /home/board, which writes
// on it or keeps a game night's scores. Everything is laid out here, cell by cell, so the preview is exactly what is
// sent; board/board_server.py checks the PIN and hands the grid to Home Assistant.
import { deviceCard, mountDevices } from './devices.js';
const ROWS = 3, COLS = 15;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

// ---- what the board has: A-Z, digits, some punctuation, a heart, and colour tiles ----
const CODE = new Map([[' ', 0]]);
[...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].forEach((c, i) => CODE.set(c, i + 1));
[...'1234567890'].forEach((c, i) => CODE.set(c, 27 + i));
Object.entries({ '!': 37, '@': 38, '#': 39, '$': 40, '(': 41, ')': 42, '-': 44, '+': 46, '&': 47, '=': 48, ';': 49, ':': 50, "'": 52, '"': 53, '%': 54, ',': 55, '.': 56, '/': 59, '?': 60, '♥': 62 })
  .forEach(([c, n]) => CODE.set(c, n));
export const TILES = [['🟥', 63, 'r', '红'], ['🟧', 64, 'o', '橙'], ['🟨', 65, 'y', '黄'], ['🟩', 66, 'g', '绿'], ['🟦', 67, 'b', '蓝'], ['🟪', 68, 'v', '紫'], ['⬜', 69, 'w', '白']];
TILES.forEach(([e, n]) => CODE.set(e, n));
CODE.set('⬛', 70);
const GLYPH = new Map([...CODE].filter(([, n]) => n > 0 && n < 63).map(([c, n]) => [n, c]));
const COLOUR = { 63: 'r', 64: 'o', 65: 'y', 66: 'g', 67: 'b', 68: 'v', 69: 'w', 70: 'k', 71: 'w' };
// What people type that the board has under another shape.
const ALIAS = { '♡': '♥', '❤': '♥', '！': '!', '，': ',', '。': '.', '？': '?', '：': ':', '；': ';', '（': '(', '）': ')', '‘': "'", '’': "'", '“': '"', '”': '"', '—': '-', '–': '-', '、': ',', '　': ' ' };

/** A line typed → board codes, and the characters the board does not have. */
export function cellsOf(text) {
  const codes = [], bad = new Set();
  for (let c of Array.from(String(text).replace(/️/g, '').toUpperCase())) {
    c = ALIAS[c] || c;
    if (CODE.has(c)) codes.push(CODE.get(c)); else bad.add(c);
  }
  return { codes, bad: [...bad] };
}
const blank = () => Array.from({ length: ROWS }, () => Array(COLS).fill(0));
const put = (row, at, codes) => codes.forEach((c, k) => { if (at + k >= 0 && at + k < COLS) row[at + k] = c; });

/** Three lines → the grid. Lines keep their order; the block of them sits in the middle of the board. */
export function textGrid(lines, aligns = 'left') {
  const rows = blank();
  lines.slice(0, ROWS).forEach((line, r) => {
    const c = cellsOf(line).codes.slice(0, COLS), room = COLS - c.length;
    const align = Array.isArray(aligns) ? aligns[r] || 'left' : aligns;
    const at = align === 'left' ? Math.min(1, room) : align === 'right' ? room - Math.min(1, room) : Math.floor(room / 2);
    put(rows[r], at, c);
  });
  return rows;
}

/** Players, ranked: highest first, ties share a place (and keep the order they were entered in). */
export function ranked(players) {
  const list = players.map((p, i) => ({ ...p, i, score: Number(p.score) || 0 })).sort((a, b) => b.score - a.score || a.i - b.i);
  list.forEach((p, k) => { p.list = k; p.rank = k && p.score === list[k - 1].score ? list[k - 1].rank : k + 1; });
  return list;
}
const PLACE = { 1: 65, 2: 69, 3: 64 }; // gold, silver, bronze tiles
const letters = (name, n) => {
  const out = [];
  for (const c of cellsOf(name).codes) {
    if (c >= 1 && c <= 36) out.push(c);
    else if (c === 0 && out.length && out[out.length - 1] !== 0) out.push(0); // a space inside a name: one, kept
  }
  const cut = out.slice(0, n);
  while (cut.length && cut[cut.length - 1] === 0) cut.pop();
  return cut;
};
/** What a player's name becomes on the board. */
export const boardName = (name, n) => letters(name, n).map(c => GLYPH.get(c)).join('');

const scoreText = (n, max) => {
  let s = String(n);
  if (s.length > max) s = n < 0 ? '-' + '9'.repeat(max - 1) : '9'.repeat(max);
  return cellsOf(s).codes;
};
const shown = p => (letters(p.name, 1).length ? p.name : `P${p.i + 1}`); // a name the board cannot show: P1, P2…
const HALF = 7; // a shared row: two slots of 7, a blank column between

/** A row of its own: two medal tiles (1-3) or the place, the name, the score at the right edge. */
function fullRow(row, p) {
  const score = scoreText(p.score, 5);
  if (PLACE[p.rank]) row[0] = row[1] = PLACE[p.rank]; // two medal tiles, like the board's own WELCOME
  else put(row, 0, cellsOf(String(p.rank)).codes);
  put(row, 3, letters(shown(p), COLS - 4 - score.length));
  put(row, COLS - score.length, score);
}
/** Two players sharing a row: A from the left edge, B to the right edge, each "NAME score", and the divider between
 *  them. Usually the divider sits in the middle (column 8) so the rows line up; a long name borrows the cells a short
 *  one leaves, and the divider moves with it. When both are long, the longer name is shortened first. */
function pairRow(row, a, b, sep) {
  const sa = scoreText(a.score, 4), sb = scoreText(b.score, 4);
  let na = letters(shown(a), 13), nb = letters(shown(b), 13);
  const width = (n, sc) => n.length + 1 + sc.length;
  while (width(na, sa) + 1 + width(nb, sb) > COLS) { if (na.length >= nb.length && na.length > 1) na = na.slice(0, -1); else nb = nb.slice(0, -1); }
  const wa = width(na, sa), wb = width(nb, sb);
  // the divider: the middle when both fit their half, else right after A, or right before B
  const mid = HALF;
  const at = wa <= mid && wb <= COLS - mid - 1 ? mid : wa > mid ? wa : COLS - 1 - wb;
  put(row, 0, na); put(row, at - sa.length, sa);
  put(row, at + 1, nb); put(row, COLS - sb.length, sb);
  row[at] = sep || 0;
  return at;
}
/** How long a name can be in half a row next to this score (more if the other half has room to lend). */
const halfRoom = p => HALF - 1 - scoreText(p.score, 4).length;

/** Two players, face to face: names at the two ends, scores under them, and a tug-of-war bar of their share. */
function duelGrid(list) {
  const rows = blank();
  const [a, b] = [...list].sort((x, y) => x.i - y.i); // A stays on the left, B on the right, whoever leads
  put(rows[0], 0, letters(shown(a), HALF));
  const nb = letters(shown(b), HALF); put(rows[0], COLS - nb.length, nb);
  put(rows[1], 0, scoreText(a.score, 6));
  const sb = scoreText(b.score, 6); put(rows[1], COLS - sb.length, sb);
  const pa = Math.max(0, a.score), pb = Math.max(0, b.score);
  let left = pa + pb ? Math.round((COLS - 1) * pa / (pa + pb)) : 7;
  left = Math.min(COLS - 1, Math.max(0, left));
  for (let k = 0; k < COLS; k++) rows[2][k] = k < left ? 64 : k > left ? 67 : 0; // orange | gap | blue
  return rows;
}

/** The scoreboard for 2-6 players on 3 rows of 15.
 *  2: face to face. 3: a row each. 4-6: three rows, some shared two by two; whoever's name needs more room than half
 *  a row gets a row of their own (longest names first), and any rows left over go to the leaders. Rows read in
 *  ranking order. */
/** Which players share which row (4-6 players): whoever's name needs more room than half a row gets a row of their own
 *  (longest names first), any rows left over go to the leaders; rows read in ranking order. */
function arrange(list) {
  const solo = 6 - list.length; // rows of their own: 4 players → 2, 5 → 1, 6 → 0
  const need = list.filter(p => letters(shown(p), 15).length > halfRoom(p))
    .sort((x, y) => letters(shown(y), 15).length - letters(shown(x), 15).length || x.rank - y.rank || x.i - y.i);
  const own = new Set(need.slice(0, solo));
  for (const p of list) if (own.size < solo) own.add(p);
  const lines = [];
  let pending = null;
  for (const p of list) {
    if (own.has(p)) lines.push([p]);
    else if (pending) { lines.push([pending, p]); pending = null; }
    else pending = p;
  }
  if (pending) lines.push([pending]);
  return lines.sort((x, y) => Math.min(...x.map(p => p.list)) - Math.min(...y.map(p => p.list)));
}

/** The rows (0-2) where two players share, and so have a divider; none with 2 or 3 players. */
export function pairRows(players) {
  const list = ranked(players).slice(0, 6);
  return list.length < 4 ? [] : arrange(list).map((line, r) => (line.length === 2 ? r : -1)).filter(r => r >= 0);
}

/** The scoreboard for 2-6 players on 3 rows of 15. 2: face to face. 3: a row each. 4-6: see arrange(); each shared
 *  row has its own divider (seps[row]: a board code, 0 for blank). */
export function scoreGrid(players, { seps = [0, 0, 0] } = {}) {
  const list = ranked(players).slice(0, 6);
  if (list.length === 2) return duelGrid(list);
  const rows = blank();
  if (list.length <= 3) { list.forEach((p, r) => fullRow(rows[r], p)); return rows; }
  rows.gaps = []; // [row, column] of each divider
  arrange(list).forEach((line, r) => {
    if (line.length === 2) rows.gaps.push([r, pairRow(rows[r], line[0], line[1], seps[r] || 0)]);
    else fullRow(rows[r], line[0]);
  });
  return rows;
}

/** What each player's name becomes on the board, in the layout their number of players gets. */
export function boardShortNames(players, opts) {
  const rows = scoreGrid(players, opts), out = {};
  const text = rows.map(r => r.map(c => GLYPH.get(c) || ' ').join(''));
  ranked(players).forEach(p => {
    const full = letters(shown(p), 15).map(c => GLYPH.get(c) || ' ').join('');
    // the longest beginning of the name found on the board
    let k = full.length;
    while (k > 0 && !text.some(t => t.includes(full.slice(0, k)))) k--;
    out[p.i] = full.slice(0, k);
  });
  return out;
}

/** The end of a game: WINNER between gold tiles, the name(s), the score. */
/** The board games in the collection, by id: a short English name for the board (7 letters at most, to sit beside
 *  the crown). A game not here shows the start of its English name. */
export const GAME_SHORT = {
  loveletter: 'LETTER', magicalathlete: 'ATHLETE', dnup: 'DNUP', unonomercy: 'UNO', quoridorpac: 'PAC-MAN',
  flip7: 'FLIP 7', steps: 'STEPS', roachroyal: 'ROACH', mogelmotte: 'MOTH', mascarade: 'MASKS', coup: 'COUP',
  saboteur: 'DWARVES', infinitygauntlet: 'THANOS', tickettoride: 'TICKET', sanguosha: 'SANGUO', catwar3: 'CAT WAR',
  '9upper': '9UPPER', wingspan: 'WINGS', werewolf: 'WOLF', cheesethief: 'CHEESE', avalon: 'AVALON', quest: 'QUEST',
  coerceo: 'COERCEO', ludo: 'LUDO', orangutan: 'APES', shenmadongxi: 'WHAT?!', haini: 'TABOO',
  sanguoshadoudizhu: 'DIZHU', sanguoshaduijue: 'DUEL', memewar: 'MEMES',
};
const SIDE = 7; // the words' room right of the crown: columns 8-14
const CROWN_TILES = [ // 7 x 3, gold with red jewels
  [65, 0, 0, 65, 0, 0, 65],
  [65, 63, 65, 63, 65, 63, 65],
  [65, 65, 65, 65, 65, 65, 65],
];
const right = (row, codes) => put(row, COLS - codes.length, codes);
/** Names of the winners in 7 cells: one name; two as "A&B" (each cut to 3 if need be); more as initials. */
function winnerNames(won) {
  const name = p => letters(shown(p), SIDE);
  if (won.length === 1) return name(won[0]);
  const amp = cellsOf('&').codes;
  const join = list => list.reduce((acc, n, k) => (k ? [...acc, ...amp, ...n] : n), []);
  let names = won.map(name);
  for (let max = SIDE; join(names).length > SIDE && max > 1; max--) names = names.map(n => n.slice(0, max));
  return join(names).slice(0, SIDE);
}
/** The end of a game: the crown on the left; WINNER, the game (or the points), the name, against the right edge. */
export function winnerGrid(players, winners, { title = '', scored = true } = {}) {
  const rows = blank();
  const won = winners.map(i => ({ ...players[i], i })).filter(p => p.name !== undefined);
  if (!won.length) return rows;
  CROWN_TILES.forEach((line, r) => put(rows[r], 0, line));
  right(rows[0], cellsOf(won.length > 1 ? 'WINNERS' : 'WINNER').codes);
  const game = cellsOf(title.toUpperCase()).codes.filter(c => c < 63).slice(0, SIDE);
  if (game.length) right(rows[1], game);
  else if (scored && won.every(p => p.score === won[0].score)) right(rows[1], cellsOf(`${won[0].score} PTS`).codes.slice(0, SIDE));
  right(rows[2], winnerNames(won));
  return rows;
}

/** A game without points, while it is played: the game between gold tiles on top, the players below, two or three a row. */
export function playGrid(players, title = '') {
  const rows = blank();
  const name = cellsOf((title || 'GAME NIGHT').toUpperCase()).codes.filter(c => c < 63).slice(0, COLS - 4);
  rows[0][0] = rows[0][COLS - 1] = 65;
  if (name.length <= COLS - 6) rows[0][1] = rows[0][COLS - 2] = 65; // a short name: two tiles each side
  put(rows[0], Math.floor((COLS - name.length) / 2), name);
  const list = players.map((p, i) => ({ ...p, i })).slice(0, 6);
  const perRow = list.length > 4 ? 3 : 2;
  [list.slice(0, perRow), list.slice(perRow)].forEach((line, k) => {
    const row = rows[k + 1];
    if (perRow === 2) {
      if (line[0]) put(row, 0, letters(shown(line[0]), 7));
      if (line[1]) right(row, letters(shown(line[1]), 7));
    } else line.forEach((p, j) => { const n = letters(shown(p), 4); if (j === 0) put(row, 0, n); else if (j === 1) put(row, Math.floor((COLS - n.length) / 2), n); else right(row, n); });
  });
  return rows;
}

// ---- the board on the page ----
export const faceHTML = (cls = '') => `<div class="vb ${cls}" role="img" aria-label="翻牌屏"><div class="vb-in">${Array.from({ length: ROWS }, () => `<div class="vb-row">${Array.from({ length: COLS }, () => '<span class="vb-cell" data-v="0"><b></b></span>').join('')}</div>`).join('')}</div></div>`;
const SPIN = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
const MID = new Set([44, 46, 48]); // - + = : drawn across the flap's hinge, so the hinge line must not hide them
const setCell = (cell, code) => {
  cell.dataset.c = COLOUR[code] || '';
  cell.classList.toggle('is-mid', MID.has(code));
  cell.firstChild.textContent = GLYPH.get(code) || '';
};
const words = rows => rows.map(r => r.map(c => GLYPH.get(c) || ' ').join('').trim()).filter(Boolean).join(' / ') || '空白';

/** Show a grid on a face. 'spin' (the real board): the cells that change turn over a few times first, left to right,
 *  row after row. 'soft' (a preview being typed into): they show the new letter at once with a single quick turn, so
 *  the preview always reads what was typed. false: no motion. */
export function paint(face, rows, animate = 'spin') {
  if (!face || !rows) return;
  face.setAttribute('aria-label', `翻牌屏：${words(rows)}`);
  // A new picture while the last one is still turning: finish those cells first, then turn to the new one.
  if (face._timers && face._timers.length) {
    face._timers.forEach(clearTimeout);
    face.querySelectorAll('.vb-cell').forEach(cell => setCell(cell, Number(cell.dataset.v)));
  }
  face._timers = [];
  face.querySelectorAll('.vb-row').forEach((row, r) => [...row.children].forEach((cell, k) => {
    const want = rows[r][k];
    if (cell.dataset.v === String(want)) return;
    cell.dataset.v = String(want);
    if (!animate || reduced) return setCell(cell, want);
    if (animate === 'soft') {
      setCell(cell, want);
      cell.classList.remove('is-flip'); void cell.offsetWidth; cell.classList.add('is-flip');
      return;
    }
    const turns = 2 + ((k * 7 + r * 5) % 4), start = k * 28 + r * 120;
    for (let n = 0; n <= turns; n++) {
      face._timers.push(setTimeout(() => {
        if (n === turns) setCell(cell, want);
        else { cell.dataset.c = ''; cell.firstChild.textContent = SPIN[Math.floor(Math.random() * SPIN.length)]; }
        cell.classList.remove('is-flip'); void cell.offsetWidth; cell.classList.add('is-flip');
      }, start + n * 70));
    }
  }));
}

export function ago(at) {
  if (!at) return '';
  const s = (Date.now() - new Date(at).getTime()) / 1000;
  if (!(s >= 0)) return '';
  if (s < 60) return '刚刚换过';
  if (s < 3600) return `${Math.floor(s / 60)} 分钟前换上`;
  if (s < 86400) return `${Math.floor(s / 3600)} 小时前换上`;
  return `${Math.floor(s / 86400)} 天前换上`;
}
const validRows = rows => Array.isArray(rows) && rows.length === ROWS && rows.every(r => Array.isArray(r) && r.length === COLS);
async function getJSON(url) {
  const res = await fetch(url, { cache: 'no-store' });
  if (!res.ok) throw new Error(String(res.status));
  return res.json(); // the static site (no board server) answers with the page itself: not JSON, so this throws
}

// ---- 家居: the board, live ----
// (the house's other devices, after it: devices.js)
// One card in 家里的设备 (the house's devices, introduced one by one; the board is the first). The board hangs on
// the left, turned in perspective as if seen across the room, with its own colours lighting the wall behind it; it
// swings in when it comes into view and leans after the pointer. On the right: what it is, what it is for (each use
// drawn small, in its own tiles), how fresh it is, and the way to write on it.
const mini = cells => `<span class="lh-vb-mini" aria-hidden="true">${cells.map(c => (c.length === 1 && /[roygbvw]/.test(c) && c !== c.toUpperCase()
  ? `<i data-c="${c}"></i>` : `<i>${c === '_' ? '' : c}</i>`)).join('')}</span>`;
// The words are collection.json's "devices" (so they can be changed in developer mode); a use's "tiles" are the
// letters of its small drawing (y r … are colour tiles, _ a blank).
export function boardSection(devices = {}) {
  const board = (devices.items || []).find(d => d.id === 'board') || {};
  // the board shows once it answers (board server); the others are always there
  const others = (devices.items || []).filter(d => d.id !== 'board').map(deviceCard).join('');
  return `<section class="lh-devices" id="devices" aria-labelledby="lh-dev-title"${others ? '' : ' hidden'}>
      <header class="lh-heading lh-sl" style="--sa:#5fc6e2">
        <p class="lh-kick"><b class="lh-no">04</b>${esc(devices.en || 'In the House')} · ${esc(devices.title || '家里的设备')}</p>
        <h2 id="lh-dev-title" aria-label="${esc(devices.title || '家里的设备')} · ${esc(devices.en || 'In the House')}">${(devices.slogan || [devices.en || 'In the House']).map((line, k, all) => (k === all.length - 1 ? `<em>${esc(line)}</em>` : `<span>${esc(line)}</span>`)).join('')}</h2>
        ${devices.lede ? `<p class="lh-quote">${esc(devices.lede)}</p>` : ''}
        <p class="lh-side lh-kicker-side">${esc(devices.kicker || 'Live · 家里')}</p>
      </header>
      <div class="lh-devices-list">${boardCard(board)}${others}</div>
      <div class="lh-devices-foot"><div class="lh-devices-dots" aria-hidden="true"></div>
        <p class="lh-devices-nav"><button type="button" data-dstep="-1" aria-label="上一个设备">←</button><button type="button" data-dstep="1" aria-label="下一个设备">→</button></p></div>
    </section>`;
}
function boardCard(d) {
  return `<article class="lh-vb" id="board" aria-labelledby="lh-vb-title" hidden>
      <div class="lh-vb-scene">
        <div class="lh-vb-wall" aria-hidden="true"></div>
        <div class="lh-vb-frame">${faceHTML()}<span class="lh-vb-sheen" aria-hidden="true"></span><i class="lh-vb-side is-l" aria-hidden="true"></i><i class="lh-vb-side is-r" aria-hidden="true"></i><i class="lh-vb-side is-t" aria-hidden="true"></i><i class="lh-vb-side is-b" aria-hidden="true"></i></div>
        <div class="lh-vb-floor" aria-hidden="true"></div>
      </div>
      <div class="lh-vb-copy">
        <header class="lh-vb-head">
          <p>${esc(d.where || '客厅')}</p>
          <h3 id="lh-vb-title">${esc(d.title || '公示牌')}<span>${esc(d.en || 'The Board')}</span></h3>
        </header>
        ${d.lede ? `<p class="lh-vb-lede">${esc(d.lede)}</p>` : ''}
        <p class="lh-vb-meta"><i aria-hidden="true"></i><span data-vb-at>连上了</span></p>
        ${(d.uses || []).length ? `<ul class="lh-vb-uses">${d.uses.map((u, n) => `<li style="--n:${n}">${mini([...(u.tiles || '')])}<b>${esc(u.title || '')}</b><span>${esc(u.note || '')}</span></li>`).join('')}</ul>` : ''}
        <p class="lh-vb-go"><a href="/home/board">${esc(d.go || '写点什么')} <span aria-hidden="true">→</span></a></p>
      </div>
    </article>`;
}

// ---- /home/board ----
const SEP_CHOICES = `<button type="button" data-sep="0" aria-pressed="true" aria-label="空白"><i></i></button>${TILES.map(([, n, c, cn]) => `<button type="button" data-sep="${n}" data-c="${c}" aria-pressed="false" aria-label="${cn}色块"><i></i></button>`).join('')}${[['♥', 62], ['/', 59], ['-', 44], [':', 50], ['+', 46], ['.', 56]].map(([g, n]) => `<button type="button" data-sep="${n}" aria-pressed="false" aria-label="${g}"><b>${g}</b></button>`).join('')}`;
const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(d => `<div class="vbp-wheel-item">${d}</div>`).join('');
const ALIGN = { left: ['靠左', 'M4 6h16M4 10h10M4 14h16M4 18h10'], center: ['居中', 'M4 6h16M7 10h10M4 14h16M7 18h10'], right: ['靠右', 'M4 6h16M10 10h10M4 14h16M10 18h10'] };
const alignButtons = n => Object.entries(ALIGN).map(([k, [cn, d]]) => `<button type="button" data-align="${k}" aria-pressed="${k === 'left'}" aria-label="第 ${n} 行${cn}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg></button>`).join('');
const CROWN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 8.5l4.2 3.6L12 5l4.8 7.1L21 8.5 19.3 18H4.7z"/><path d="M4.7 20.2h14.6"/></svg>';
export function boardPage(name, games = []) {
  const gameOptions = games.map(g => `<option value="${esc(g.id)}">${esc(g.name)} · ${esc(GAME_SHORT[g.id] || String(g.en || g.name).toUpperCase().slice(0, 7))}</option>`).join('');
  const tiles = TILES.map(([e, , c, cn]) => `<button type="button" class="vbp-tile" data-insert="${e}" data-c="${c}" aria-label="${cn}色块"></button>`).join('');
  return `<div class="lh lh--sub vbp">
    <nav class="vbp-mast" aria-label="公示牌">
      <a href="/home"><span aria-hidden="true">←</span> ${esc(name)}</a>
      <span class="vbp-mast-label">LIVE · 客厅</span>
      <a class="vbp-mast-go" href="/home/games">桌游 <span aria-hidden="true">→</span></a>
    </nav>
    <section class="vbp-main" aria-labelledby="vbp-title">
      <header class="vbp-head">
        <p class="vbp-eyebrow"><i aria-hidden="true"></i>THE BOARD · 公示牌</p>
        <h1 id="vbp-title"><span>ON THE</span> <em>Board.</em></h1>
        <p class="vbp-intro">写字，或者记分。</p>
      </header>

      <div class="vbp-layout">
        <div class="vbp-side">
          <div class="vbp-preview"><span class="vbp-label">预览</span>${faceHTML('is-draft')}
            <div class="vbp-pop" data-sep-pop role="dialog" aria-labelledby="vbp-pop-title" hidden><p id="vbp-pop-title" data-pop-title></p><div role="group">${SEP_CHOICES}</div></div>
          </div>
          <div class="vbp-gamecard" data-gamecard hidden></div>
          <div class="vbp-now"><span class="vbp-label">屏上现在</span>${faceHTML('is-mini')}<small data-vb-at></small></div>
          <p class="vbp-status" role="status" aria-live="polite"></p>
        </div>

        <div class="vbp-controls">
          <div class="vbp-tabs" role="tablist" aria-label="怎么用">
            <button type="button" role="tab" id="vbp-tab-text" aria-controls="vbp-text" aria-selected="true">写字<small>WRITE</small></button>
            <button type="button" role="tab" id="vbp-tab-score" aria-controls="vbp-score" aria-selected="false" tabindex="-1">记分<small>SCORE</small></button>
          </div>

          <section class="vbp-panel" id="vbp-text" role="tabpanel" aria-labelledby="vbp-tab-text">
            ${[1, 2, 3].map(n => `<div class="vbp-line"><label for="vbp-line-${n}">第 ${n} 行</label><input type="text" id="vbp-line-${n}" data-line="${n - 1}" autocomplete="off" autocapitalize="characters" spellcheck="false" enterkeyhint="next"><small>0/15</small><div class="vbp-align" role="group" aria-label="第 ${n} 行对齐" data-align-line="${n - 1}">${alignButtons(n)}</div></div>`).join('')}
            <div class="vbp-tools">
              <div class="vbp-tiles" role="group" aria-label="插入色块">${tiles}<button type="button" class="vbp-tile is-heart" data-insert="♥" aria-label="插入爱心">♥</button></div>
            </div>
            <p class="vbp-warn" data-bad hidden></p>
            <div class="vbp-actions"><button type="button" class="vbp-btn is-quiet" data-copy-board>照抄屏上的字</button><button type="button" class="vbp-btn is-quiet" data-clear>清空</button><button type="button" class="vbp-btn" data-send-text>发到屏上</button></div>
          </section>

          <section class="vbp-panel" id="vbp-score" role="tabpanel" aria-labelledby="vbp-tab-score" hidden>
            <div class="vbp-game">
              <label class="vbp-game-pick"><span class="vbp-label">在玩</span><select data-game aria-label="在玩的桌游"><option value="">不选游戏</option>${gameOptions}<option value="other">别的游戏…</option></select></label>
              <input type="text" data-game-other placeholder="GAME" maxlength="12" autocomplete="off" spellcheck="false" aria-label="别的游戏的名字" hidden>
              <div class="vbp-seg" role="group" aria-label="计不计分"><button type="button" data-scored="1" aria-pressed="true">计分</button><button type="button" data-scored="0" aria-pressed="false">不计分</button></div>
            </div>
            <div class="vbp-tools">
              <div class="vbp-stepper" role="group" aria-label="几个人">
                <span>人数</span><button type="button" data-seats="-1" aria-label="少一个人">−</button><b data-seat-count>4</b><button type="button" data-seats="1" aria-label="多一个人">+</button>
              </div>
              <div class="vbp-seg" role="group" aria-label="每次加减" data-score-only>
                <span>每次</span><button type="button" data-step="1" aria-pressed="true">1</button><button type="button" data-step="5" aria-pressed="false">5</button><button type="button" data-step="10" aria-pressed="false">10</button>
              </div>
            </div>
            <p class="vbp-hint" data-sep-hint hidden>点预览里的虚线格，换中间的颜色。</p>
            <div class="vbp-won" data-won hidden><span class="vbp-won-crown">${CROWN}</span><p><b data-won-names></b><small>屏上正翻着赢家。</small></p><button type="button" class="vbp-btn is-quiet" data-keep-going>继续记分</button></div>
            <ol class="vbp-players"></ol>
            <div class="vbp-foot">
              <p class="vbp-note" data-note-scored>名字用英文或拼音 · 点 ♛ 定赢家</p>
              <p class="vbp-note" data-note-plain hidden>名字用英文或拼音 · 点 ♛ 定赢家</p>
              <label class="vbp-auto"><input type="checkbox" data-auto checked> 自动发送</label>
            </div>
            <div class="vbp-actions">
              <button type="button" class="vbp-btn is-quiet" data-new-round>新一局</button><button type="button" class="vbp-btn is-quiet" data-crown-top data-score-only>${CROWN}最高分赢</button><button type="button" class="vbp-btn" data-send-score>发到屏上</button>
            </div>
          </section>
        </div>
      </div>
    </section>
    <dialog class="vbp-wheel" aria-labelledby="vbp-wheel-title">
      <form method="dialog">
        <h3 id="vbp-wheel-title" tabindex="-1" autofocus><span data-wheel-who></span> 的分数</h3>
        <div class="vbp-wheel-cols" data-wheel-cols>
          <div class="vbp-wheel-col is-sign" data-col="sign" tabindex="0" role="spinbutton" aria-label="正负"><div class="vbp-wheel-item">+</div><div class="vbp-wheel-item">−</div></div>
          <div class="vbp-wheel-col" data-col="100" tabindex="0" role="spinbutton" aria-label="百位">${DIGITS}</div>
          <div class="vbp-wheel-col" data-col="10" tabindex="0" role="spinbutton" aria-label="十位">${DIGITS}</div>
          <div class="vbp-wheel-col" data-col="1" tabindex="0" role="spinbutton" aria-label="个位">${DIGITS}</div>
        </div>
        <label class="vbp-wheel-type" hidden><input type="text" inputmode="numeric" autocomplete="off" aria-label="直接输入分数"><button type="button" data-wheel-neg aria-label="正负号">±</button></label>
        <div class="vbp-actions">
          <button type="button" class="vbp-btn is-quiet" data-wheel-mode>手动输入</button>
          <span></span>
          <button type="button" class="vbp-btn is-quiet" data-wheel-cancel>取消</button><button class="vbp-btn" value="ok">好</button>
        </div>
      </form>
    </dialog>
    <dialog class="vbp-pin" aria-labelledby="vbp-pin-title">
      <form method="dialog">
        <h3 id="vbp-pin-title">输入口令</h3>
        <p>12 小时内不用再输。</p>
        <input type="password" inputmode="numeric" autocomplete="off" aria-label="口令">
        <p class="vbp-pin-wrong" hidden>口令不对。</p>
        <div class="vbp-actions"><button type="button" class="vbp-btn is-quiet" value="cancel" data-pin-cancel>先看看</button><button class="vbp-btn" value="ok">好</button></div>
      </form>
    </dialog>
  </div>`;
}

export function mountBoard(main) {
  const stops = [];
  const on = (el, type, fn, opts) => { el.addEventListener(type, fn, opts); stops.push(() => el.removeEventListener(type, fn, opts)); };
  const live = main.querySelector('#board.lh-vb');
  if (live) stops.push(mountLive(live, on));
  stops.push(mountDevices(main));
  const page = main.querySelector('.vbp');
  if (page) stops.push(mountPage(page, on));
  return () => stops.forEach(stop => stop());
}

/** Keep a face showing the real board: asks every 15 s while it is on screen (and the tab is open). */
function follow(face, atLine, on, { onFirst, onFail, onShow, eager = false } = {}) {
  let timer = 0, alive = true, seen = eager, shown = false, rows = null, at = null;
  const show = () => { if (rows) { paint(face, rows, shown || !reduced); shown = true; if (onShow) onShow(rows); } if (atLine) atLine.textContent = ago(at); };
  const tick = async () => {
    clearTimeout(timer);
    try {
      const data = await getJSON('/api/board');
      if (!validRows(data.rows)) throw new Error('shape');
      const first = !rows;
      rows = data.rows; at = data.at;
      if (first && onFirst) onFirst(data);
      if (seen) show();
    } catch (error) {
      if (!rows && onFail) onFail(error);
      if (!rows) return; // no board server here: stop asking
    }
    if (alive) timer = setTimeout(tick, document.hidden ? 60000 : 15000);
  };
  const io = new IntersectionObserver(entries => entries.forEach(e => { if (e.isIntersecting && !seen) { seen = true; show(); } }), { threshold: 0.3 });
  io.observe(face);
  on(document, 'visibilitychange', () => { if (!document.hidden && alive) tick(); });
  tick();
  return { stop: () => { alive = false; clearTimeout(timer); io.disconnect(); }, now: tick, rows: () => rows };
}

const GLOW = { r: '#d8261d', o: '#f77b00', y: '#fcb81a', g: '#1c9b45', b: '#1b86df', v: '#8a3fb0', w: '#f4f4f1' };
function mountLive(section, on) {
  // The wall behind takes the light of the board's colours: the one it shows most, or a warm white when it has none.
  const onShow = rows => {
    const count = {};
    rows.flat().forEach(code => { const c = COLOUR[code]; if (c && c !== 'k') count[c] = (count[c] || 0) + 1; });
    const top = Object.keys(count).sort((a, b) => count[b] - count[a])[0];
    section.style.setProperty('--glow', top ? GLOW[top] : '#e9dcc4');
  };
  const f = follow(section.querySelector('.vb'), section.querySelector('[data-vb-at]'), on, { onFirst: () => { section.hidden = false; const list = section.closest('.lh-devices'); if (list) list.hidden = false; }, onShow });
  // It swings in the first time it comes into view.
  const io = new IntersectionObserver(entries => entries.forEach(e => { if (e.isIntersecting) { section.classList.add('is-in'); io.disconnect(); } }), { threshold: 0.25 });
  io.observe(section);
  // It leans after a mouse (never a finger: there it sways by itself).
  const scene = section.querySelector('.lh-vb-scene');
  let raf = 0;
  on(section, 'pointermove', event => {
    if (event.pointerType !== 'mouse' || reduced) return;
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      const r = scene.getBoundingClientRect();
      const x = Math.max(-1, Math.min(1, (event.clientX - r.left) / r.width * 2 - 1));
      const y = Math.max(-1, Math.min(1, (event.clientY - r.top) / r.height * 2 - 1));
      section.style.setProperty('--px', x.toFixed(3)); section.style.setProperty('--py', y.toFixed(3));
      section.classList.add('is-leaning');
    });
  });
  on(section, 'pointerleave', () => { section.classList.remove('is-leaning'); section.style.setProperty('--px', 0); section.style.setProperty('--py', 0); });
  return () => { f.stop(); io.disconnect(); cancelAnimationFrame(raf); };
}

const PIN_KEY = 'board-pin', PIN_HOURS = 12;
function hueOf(hex) {
  const n = parseInt(hex.slice(1), 16), r = (n >> 16 & 255) / 255, g = (n >> 8 & 255) / 255, b = (n & 255) / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2, d = max - min;
  const s = d ? d / (1 - Math.abs(2 * l - 1)) : 0;
  const h = !d ? 0 : max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [Math.round((h * 60 + 360) % 360), s];
}
const gameColours = (g, posters) => {
  const p = posters[g.id];
  if (p && p.accent) return { accent: p.accent, ambient: p.ambient };
  const [h, s] = hueOf(g.tone || '#2a2d33');
  return { accent: `hsl(${h} ${Math.round(Math.max(s, .5) * 100)}% 68%)`, ambient: `hsl(${h} ${Math.round(Math.min(s, .35) * 100)}% 13%)` };
};
function mountPage(page, on) {
  const stopsHere = [];
  const $ = s => page.querySelector(s), $$ = s => [...page.querySelectorAll(s)];
  const draft = $('.vb.is-draft'), status = $('.vbp-status');
  const say = (text, tone = '') => { status.textContent = text; status.dataset.tone = tone; };
  let reachable = true;
  const now = follow($('.vb.is-mini'), $('.vbp-now [data-vb-at]'), on, {
    eager: true,
    onFirst: () => { if (!stored()) askPin(false); }, // the PIN once, on arrival; the rest of the evening without it
    onFail: () => { reachable = false; say('屏没连上，只能预览。', 'warn'); },
  });

  // ---- PIN: asked once, kept on this device for 12 hours ----
  const pinDialog = $('.vbp-pin'), pinInput = pinDialog.querySelector('input'), pinWrong = pinDialog.querySelector('.vbp-pin-wrong');
  const stored = () => {
    try {
      const v = JSON.parse(localStorage.getItem(PIN_KEY) || 'null');
      return v && v.pin && v.until > Date.now() ? v.pin : '';
    } catch { return ''; }
  };
  const store = pin => {
    try {
      if (pin) localStorage.setItem(PIN_KEY, JSON.stringify({ pin, until: Date.now() + PIN_HOURS * 3600e3 }));
      else localStorage.removeItem(PIN_KEY);
    } catch { /* private browsing: asked again next time */ }
  };
  let asking = null;
  const askPin = wrong => asking || (asking = new Promise(resolve => {
    pinWrong.hidden = !wrong; pinWrong.textContent = '口令不对。'; pinInput.value = '';
    const form = pinDialog.querySelector('form'), no = pinDialog.querySelector('[data-pin-cancel]');
    const finish = pin => { form.removeEventListener('submit', done); no.removeEventListener('click', cancel); pinDialog.removeEventListener('cancel', cancel); if (pinDialog.open) pinDialog.close(); asking = null; resolve(pin); };
    const done = async event => {
      event.preventDefault();
      const pin = pinInput.value.trim();
      if (!pin) return;
      const res = await post('/api/board/pin', { pin });
      if (res.ok) { store(pin); say('口令对了。', 'ok'); finish(pin); }
      else {
        pinWrong.hidden = false;
        pinWrong.textContent = res.status === 429 ? '试错太多次了，过一会儿再试（15 分钟）。'
          : res.data.error === 'wrong pin' ? '口令不对。'
          : res.status === 403 ? '这个网址不能发到屏上（只有 yifanovo.com 和家里的 192.168.1.19:1737 可以）。'
          : '暂时连不上公示牌的服务，等一下再试。';
        pinInput.select();
      }
    };
    const cancel = event => { if (event) event.preventDefault(); finish(''); };
    form.addEventListener('submit', done); no.addEventListener('click', cancel); pinDialog.addEventListener('cancel', cancel);
    pinDialog.showModal(); pinInput.focus();
  }));
  const post = (url, body) => fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Board': '1' }, body: JSON.stringify(body) })
    .then(async res => ({ ok: res.ok, status: res.status, data: await res.json().catch(() => ({})) }))
    .catch(() => ({ ok: false, status: 0, data: {} }));

  let sending = false, again = null;
  const send = async (rows, game) => {
    if (!reachable) return say('屏没连上，只能预览。', 'warn');
    if (sending) { again = [rows, game]; return; }
    let pin = stored() || await askPin(false);
    if (!pin) return say('没有发：需要口令。');
    sending = true;
    say('发送中…');
    let res = await post('/api/board/send', { pin, rows, game });
    if (res.status === 403 && res.data.error === 'wrong pin') { // the PIN was changed on the NAS
      store('');
      sending = false;
      pin = await askPin(true);
      if (!pin) return say('没有发。');
      sending = true;
      res = await post('/api/board/send', { pin, rows, game });
    }
    sending = false;
    if (res.ok) {
      const t = new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
      say(res.data.dry ? `本地预览，没真发 · ${t}` : `已发送 · ${t}`, 'ok');
      if (game) gameAt = (res.data.game && res.data.game.at) || gameAt;
      now.now();
    } else {
      say(res.status === 429 ? '试错太多次了，过一会儿再试。' : res.status === 0 || res.status >= 500 ? '屏没有回应，等一下再试。' : '没有发出去。', 'warn');
    }
    if (again) { const [r, g] = again; again = null; send(r, g); }
  };

  // ---- tabs ----
  const tabs = $$('[role=tab]');
  let mode = 'text';
  const choose = id => {
    mode = id;
    tabs.forEach(t => { const yes = t.id === `vbp-tab-${id}`; t.setAttribute('aria-selected', String(yes)); t.tabIndex = yes ? 0 : -1; });
    $('#vbp-text').hidden = id !== 'text'; $('#vbp-score').hidden = id !== 'score';
    page.classList.toggle('is-scoring', id === 'score');
    if (id === 'score') pull(true);
    redraw();
  };
  tabs.forEach(t => on(t, 'click', () => choose(t.id.replace('vbp-tab-', ''))));
  on($('.vbp-tabs'), 'keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { const next = mode === 'text' ? 'score' : 'text'; choose(next); $(`#vbp-tab-${next}`).focus(); } });

  // ---- 写字 ----
  const lines = $$('[data-line]');
  const aligns = ['left', 'left', 'left'];
  let lastLine = lines[0];
  const textRows = () => textGrid(lines.map(l => l.value), aligns);
  const checkText = () => {
    const bad = new Set();
    lines.forEach(input => {
      const { codes, bad: b } = cellsOf(input.value);
      b.forEach(c => bad.add(c));
      input.parentElement.querySelector('small').textContent = `${codes.length}/15`;
      input.parentElement.classList.toggle('is-over', codes.length > COLS);
    });
    const warn = $('[data-bad]');
    warn.hidden = !bad.size;
    warn.textContent = bad.size ? `屏上没有这些字，会被跳过：${[...bad].join(' ')}（只有英文字母、数字和常用符号）` : '';
  };
  lines.forEach(input => {
    on(input, 'input', () => { checkText(); redraw(); });
    on(input, 'focus', () => { lastLine = input; });
    on(input, 'keydown', e => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); const next = lines[lines.indexOf(input) + 1]; if (next) next.focus(); else $('[data-send-text]').click(); } });
  });
  $$('[data-insert]').forEach(b => on(b, 'click', () => {
    const input = lastLine, at = input.selectionStart ?? input.value.length, end = input.selectionEnd ?? at;
    input.value = input.value.slice(0, at) + b.dataset.insert + input.value.slice(end);
    input.focus();
    const caret = at + b.dataset.insert.length;
    input.setSelectionRange(caret, caret);
    checkText(); redraw();
  }));
  $$('[data-align-line]').forEach(group => on(group, 'click', e => {
    const b = e.target.closest('[data-align]');
    if (!b) return;
    aligns[Number(group.dataset.alignLine)] = b.dataset.align;
    group.querySelectorAll('[data-align]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    redraw();
  }));
  on($('[data-clear]'), 'click', () => { lines.forEach(l => { l.value = ''; }); checkText(); redraw(); lines[0].focus(); });
  // What the board says now, into the three lines (colour tiles too), to change a word rather than retype it.
  const TILE_OF = Object.fromEntries(TILES.map(([e, n]) => [n, e]));
  on($('[data-copy-board]'), 'click', () => {
    const rows = now.rows();
    if (!rows) return say('还没读到屏上的字。', 'warn');
    rows.forEach((r, i) => { lines[i].value = r.map(c => TILE_OF[c] || GLYPH.get(c) || ' ').join('').trim(); });
    checkText(); redraw();
  });
  on($('[data-send-text]'), 'click', () => send(textRows()));

  // ---- 记分 ----
  const list = $('.vbp-players');
  const fresh = () => ({ name: '', score: 0 });
  let players = [fresh(), fresh(), fresh(), fresh()], winners = [], seps = [0, 0, 0], gameId = '', title = '', scored = true;
  let step = 1, gameAt = null, touched = 0, auto = true, autoTimer = 0;
  const seatCount = $('[data-seat-count]');
  // On touch screens (phone, iPad) a score is picked on a wheel; with a mouse it is typed.
  const wheel = () => matchMedia('(any-pointer: coarse)').matches;
  const showScore = (li, v) => {
    const num = li.querySelector('.vbp-num'), input = li.querySelector('input[type=number]');
    if (num) { num.textContent = v; num.setAttribute('aria-label', num.getAttribute('aria-label').replace(/：-?\d+/, `：${v}`)); }
    if (input) input.value = v;
  };
  const row = (p, i) => `<li data-i="${i}">
      <span class="vbp-rank" data-rank></span>
      <div class="vbp-name">
        <input type="text" value="${esc(p.name)}" placeholder="Player ${i + 1}" autocomplete="off" spellcheck="false" aria-label="第 ${i + 1} 位的名字">
        <div class="vbp-name-foot"><small data-short></small><span class="vbp-row-tools"><button type="button" data-zero data-score-only aria-label="第 ${i + 1} 位分数归零">归零</button><button type="button" data-remove aria-label="移除第 ${i + 1} 位">移除</button></span></div>
      </div>
      <button type="button" class="vbp-crown" data-crown aria-pressed="false" aria-label="第 ${i + 1} 位是赢家">${CROWN}</button>
      <div class="vbp-score" data-score-only>
        <button type="button" data-delta="-1" aria-label="减分">−</button>
        ${wheel() ? `<button type="button" class="vbp-num" data-wheel aria-label="第 ${i + 1} 位的分数：${p.score}，点开滚轮">${p.score}</button>` : `<input type="number" inputmode="numeric" value="${p.score}" aria-label="第 ${i + 1} 位的分数">`}
        <button type="button" data-delta="1" aria-label="加分">+</button>
      </div>
    </li>`;
  const build = () => {
    list.innerHTML = players.map(row).join('');
    seatCount.textContent = players.length;
    marks();
  };
  const scoreRows = () => (winners.length ? winnerGrid(players, winners, { title, scored }) : scored ? scoreGrid(players, { seps }) : playGrid(players, title));
  const game = () => ({ players, winners, seps, game: gameId, title, scored });
  // ---- which game, and whether it keeps points ----
  const pick = $('[data-game]'), other = $('[data-game-other]');
  const shortTitle = id => {
    if (!id) return '';
    if (id === 'other') return other.value.trim().toUpperCase();
    const opt = pick.querySelector(`option[value="${CSS.escape(id)}"]`);
    return GAME_SHORT[id] || (opt ? opt.textContent.split(' · ').pop() : '');
  };
  const showGame = () => {
    pick.value = [...pick.options].some(o => o.value === gameId) ? gameId : '';
    other.hidden = gameId !== 'other';
    $$('[data-scored]').forEach(b => b.setAttribute('aria-pressed', String((b.dataset.scored === '1') === scored)));
    page.classList.toggle('is-plain', !scored);
    $('[data-note-scored]').hidden = !scored; $('[data-note-plain]').hidden = scored;
    paintGame();
  };
  // the game picked: its poster and its line beside the board, its colour on the page (as on the games page)
  const shelf = { byId: {}, posters: {} };
  function paintGame() {
    const card = $('[data-gamecard]'), g = shelf.byId[gameId];
    if (!g) { card.hidden = true; card.innerHTML = ''; page.style.removeProperty('--accent'); page.style.removeProperty('--ambient'); return; }
    const c = gameColours(g, shelf.posters);
    page.style.setProperty('--accent', c.accent); page.style.setProperty('--ambient', c.ambient);
    if (card.dataset.id === g.id && !card.hidden) return;
    card.dataset.id = g.id;
    const pic = shelf.posters[g.id] ? `/assets/games/poster/${g.id}-s.webp` : `/assets/games/${g.id}.webp`;
    const span = ([a, b], unit) => `${a === b ? a : `${a}–${b}`} ${unit}`;
    card.innerHTML = `<img src="${pic}" alt="" decoding="async"><b>${esc(g.name)}<small>${esc(g.en || '')}</small></b><p>${esc(g.line || g.pitch || '')}</p><span>${[g.players && span(g.players, '人'), g.time && span(g.time, '分钟')].filter(Boolean).join(' · ')}</span>`;
    card.hidden = false;
  }
  on(pick, 'change', () => { gameId = pick.value; if (gameId === 'other') { other.hidden = false; other.focus(); } title = shortTitle(gameId); showGame(); changed(); });
  on(other, 'input', () => { title = shortTitle('other'); changed(); });
  $$('[data-scored]').forEach(b => on(b, 'click', () => { scored = b.dataset.scored === '1'; showGame(); build(); changed(); }));
  // ---- the divider between two players sharing a row: tap it on the preview, pick from a small card ----
  const pop = $('[data-sep-pop]'), preview = $('.vbp-preview');
  let popRow = -1;
  const showSep = () => { $('[data-sep-hint]').hidden = !(scored && !winners.length && pairRows(players).length); };
  const markGaps = rows => {
    draft.querySelectorAll('.vb-cell.is-gap').forEach(c => { c.classList.remove('is-gap'); c.removeAttribute('tabindex'); c.removeAttribute('role'); c.removeAttribute('aria-label'); delete c.dataset.gapRow; });
    if (mode !== 'score' || !rows.gaps) return closePop();
    const cells = draft.querySelectorAll('.vb-row');
    rows.gaps.forEach(([r, c]) => {
      const cell = cells[r].children[c];
      Object.assign(cell.dataset, { gapRow: r });
      cell.classList.add('is-gap'); cell.tabIndex = 0; cell.setAttribute('role', 'button'); cell.setAttribute('aria-label', `第 ${r + 1} 行中间那一格：点了换颜色`);
    });
    if (popRow >= 0 && !rows.gaps.some(([r]) => r === popRow)) closePop();
  };
  const openPop = cell => {
    popRow = Number(cell.dataset.gapRow);
    pop.querySelector('[data-pop-title]').textContent = `第 ${popRow + 1} 行中间那一格`;
    pop.querySelectorAll('[data-sep]').forEach(b => b.setAttribute('aria-pressed', String(Number(b.dataset.sep) === seps[popRow])));
    pop.hidden = false;
    const box = preview.getBoundingClientRect(), at = cell.getBoundingClientRect(), w = pop.offsetWidth;
    pop.style.left = `${Math.max(8, Math.min(box.width - w - 8, at.left - box.left + at.width / 2 - w / 2))}px`;
    pop.style.top = `${at.bottom - box.top + 10}px`;
    pop.style.setProperty('--arrow', `${at.left - box.left + at.width / 2 - parseFloat(pop.style.left)}px`);
    (pop.querySelector('[aria-pressed="true"]') || pop.querySelector('[data-sep]')).focus({ preventScroll: true });
  };
  const closePop = () => { if (!pop.hidden) { pop.hidden = true; popRow = -1; } };
  on(draft, 'click', e => { const cell = e.target.closest('.vb-cell.is-gap'); if (cell) { e.stopPropagation(); if (popRow === Number(cell.dataset.gapRow)) closePop(); else openPop(cell); } });
  on(draft, 'keydown', e => { const cell = e.target.closest('.vb-cell.is-gap'); if (cell && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); openPop(cell); } });
  on(pop, 'click', e => {
    const b = e.target.closest('[data-sep]');
    if (!b || popRow < 0) return;
    seps[popRow] = Number(b.dataset.sep);
    const back = draft.querySelector(`.vb-cell.is-gap[data-gap-row="${popRow}"]`);
    closePop(); changed();
    if (back) back.focus({ preventScroll: true });
  });
  on(document, 'click', e => { if (!pop.hidden && !pop.contains(e.target)) closePop(); });
  on(document, 'keydown', e => { if (e.key === 'Escape') closePop(); });
  // Rows stay where they were entered (so the button under a finger does not move); the place shows beside each.
  const marks = () => {
    const r = ranked(players), byIndex = Object.fromEntries(r.map(p => [p.i, p]));
    const shortOf = boardShortNames(players, { seps });
    showSep();
    list.querySelectorAll('li').forEach((li, i) => {
      const p = byIndex[i];
      li.querySelector('[data-rank]').textContent = scored ? p.rank : i + 1; // no points, no places: the seat
      li.dataset.place = scored && p.rank <= 3 ? p.rank : '';
      const won = winners.includes(i);
      li.classList.toggle('is-winner', won);
      li.querySelector('[data-crown]').setAttribute('aria-pressed', String(won));
      li.querySelector('[data-remove]').disabled = players.length <= 2;
      const name = players[i].name, short = shortOf[i];
      li.querySelector('[data-short]').textContent = scored && name && short !== name.toUpperCase().replace(/\s+/g, ' ').trim() ? `屏上 ${short || '—'}` : '';
    });
    const won = $('[data-won]');
    won.hidden = !winners.length;
    if (winners.length) $('[data-won-names]').textContent = winners.map(i => players[i].name || `第 ${i + 1} 位`).join(' 和 ') + (winners.length > 1 ? ' 并列赢了' : ' 赢了');
    $('[data-crown-top]').hidden = !!winners.length || !scored;
    $('[data-keep-going]').textContent = scored ? '继续记分' : '还没结束';
  };
  const changed = () => {
    touched = Date.now();
    marks(); redraw();
    clearTimeout(autoTimer);
    if (auto) autoTimer = setTimeout(() => send(scoreRows(), game()), 1500);
  };
  const crown = list2 => { winners = [...new Set(list2)].sort((a, b) => a - b); changed(); };
  on(list, 'click', e => {
    const li = e.target.closest('li');
    if (!li) return;
    const i = Number(li.dataset.i);
    const delta = e.target.closest('[data-delta]');
    if (delta) {
      players[i].score += Number(delta.dataset.delta) * step;
      showScore(li, players[i].score);
      li.classList.remove('is-bump'); void li.offsetWidth; li.classList.add('is-bump');
      return changed();
    }
    if (e.target.closest('[data-wheel]')) return openWheel(i, li);
    if (e.target.closest('[data-crown]')) return crown(winners.includes(i) ? winners.filter(w => w !== i) : [...winners, i]);
    if (e.target.closest('[data-zero]')) {
      players[i].score = 0;
      showScore(li, 0);
      return changed();
    }
    if (e.target.closest('[data-remove]') && players.length > 2) {
      players.splice(i, 1);
      winners = winners.filter(w => w !== i).map(w => (w > i ? w - 1 : w));
      build(); changed();
    }
  });
  on(list, 'input', e => {
    const li = e.target.closest('li');
    if (!li) return;
    const i = Number(li.dataset.i);
    if (e.target.type === 'number') players[i].score = Math.round(Number(e.target.value) || 0);
    else players[i].name = e.target.value.slice(0, 24);
    changed();
  });
  $$('[data-seats]').forEach(b => on(b, 'click', () => {
    const n = players.length + Number(b.dataset.seats);
    if (n < 2 || n > 6) return;
    if (n > players.length) players.push(fresh());
    else { players.pop(); winners = winners.filter(w => w < n); }
    build(); changed();
  }));
  $$('[data-step]').forEach(b => on(b, 'click', () => {
    step = Number(b.dataset.step);
    $$('[data-step]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
  }));
  on($('[data-auto]'), 'change', e => { auto = e.target.checked; if (!auto) clearTimeout(autoTimer); });
  on($('[data-new-round]'), 'click', () => { players.forEach(p => { p.score = 0; }); winners = []; build(); changed(); });
  on($('[data-crown-top]'), 'click', () => crown(ranked(players).filter(p => p.rank === 1).map(p => p.i)));
  on($('[data-keep-going]'), 'click', () => crown([]));
  on($('[data-send-score]'), 'click', () => { clearTimeout(autoTimer); send(scoreRows(), game()); });

  // ---- the score wheel (touch screens): sign, hundreds, tens, ones; or typed ----
  const sheet = $('.vbp-wheel'), cols = [...sheet.querySelectorAll('[data-col]')], typed = sheet.querySelector('.vbp-wheel-type input');
  const ITEM = 44;
  let who = -1, before = 0, wheelLi = null, typing = false;
  const at = col => Math.max(0, Math.min(col.children.length - 1, Math.round(col.scrollTop / ITEM)));
  const mark = (col, k) => { [...col.children].forEach((el, j) => el.classList.toggle('is-on', j === k)); col.setAttribute('aria-valuetext', col.children[k].textContent); };
  const turnTo = (col, k, smooth) => { col.scrollTo({ top: k * ITEM, behavior: smooth ? 'smooth' : 'instant' }); mark(col, k); };
  const wheelValue = () => {
    const [sign, h, t, o] = cols.map(at);
    return (sign ? -1 : 1) * (h * 100 + t * 10 + o);
  };
  const setWheels = v => {
    const n = Math.min(999, Math.abs(v));
    [v < 0 ? 1 : 0, Math.floor(n / 100), Math.floor(n / 10) % 10, n % 10].forEach((k, j) => turnTo(cols[j], k, false));
  };
  const live = v => { players[who].score = v; showScore(wheelLi, v); marks(); redraw(); }; // the preview turns with the wheel
  const setTyping = yes => {
    typing = yes;
    sheet.querySelector('.vbp-wheel-type').hidden = !yes;
    sheet.querySelector('[data-wheel-cols]').hidden = yes;
    sheet.querySelector('[data-wheel-mode]').textContent = yes ? '用滚轮' : '手动输入';
    if (yes) { typed.value = players[who].score; typed.focus(); typed.select(); }
    else setWheels(players[who].score);
  };
  const openWheel = (i, li) => {
    who = i; wheelLi = li; before = players[i].score;
    sheet.querySelector('[data-wheel-who]').textContent = players[i].name || `第 ${i + 1} 位`;
    sheet.showModal();
    setTyping(Math.abs(before) > 999); // past what the wheel holds: typed
  };
  cols.forEach(col => {
    let t = 0;
    on(col, 'scroll', () => { clearTimeout(t); t = setTimeout(() => { if (who < 0 || typing) return; mark(col, at(col)); live(wheelValue()); }, 90); });
    on(col, 'click', e => { const item = e.target.closest('.vbp-wheel-item'); if (item) turnTo(col, [...col.children].indexOf(item), true); });
    on(col, 'keydown', e => {
      const d = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0;
      if (d) { e.preventDefault(); turnTo(col, Math.max(0, Math.min(col.children.length - 1, at(col) + d)), true); }
    });
  });
  on(typed, 'input', () => {
    const v = Math.max(-99999, Math.min(99999, parseInt(typed.value.replace(/[^\d-]/g, ''), 10) || 0));
    live(v);
  });
  on(sheet.querySelector('[data-wheel-neg]'), 'click', () => { typed.value = String(-(parseInt(typed.value, 10) || 0)); typed.dispatchEvent(new Event('input')); typed.focus(); });
  on(sheet.querySelector('[data-wheel-mode]'), 'click', () => setTyping(!typing));
  const closeWheel = keep => {
    if (sheet.open) sheet.close();
    if (who < 0) return;
    if (!keep) live(before);
    else if (players[who].score !== before) { wheelLi.classList.remove('is-bump'); void wheelLi.offsetWidth; wheelLi.classList.add('is-bump'); changed(); }
    who = -1;
  };
  on(sheet.querySelector('form'), 'submit', e => { e.preventDefault(); if (!typing) live(wheelValue()); closeWheel(true); });
  on(sheet.querySelector('[data-wheel-cancel]'), 'click', () => closeWheel(false));
  on(sheet, 'cancel', e => { e.preventDefault(); closeWheel(false); });
  on(sheet, 'click', e => { if (e.target === sheet) closeWheel(false); }); // a tap outside the sheet

  // Another phone at the table may be keeping score too: take its game when nobody is typing here.
  let pullTimer = 0;
  const pull = async (force = false) => {
    clearTimeout(pullTimer);
    if (!reachable) return;
    const busy = Date.now() - touched < 5000 || sending || (document.activeElement && list.contains(document.activeElement));
    if (!busy || force) {
      try {
        const game = await getJSON('/api/board/game');
        if (game && Array.isArray(game.players) && game.players.length >= 2 && game.at !== gameAt && (force ? !touched : true)) {
          gameAt = game.at;
          players = game.players.slice(0, 6).map(p => ({ name: String(p.name || ''), score: Number(p.score) || 0 }));
          winners = Array.isArray(game.winners) ? game.winners.filter(w => Number.isInteger(w) && w < players.length) : [];
          seps = Array.isArray(game.seps) && game.seps.length === 3 ? game.seps.map(n => (Number.isInteger(n) ? n : 0)) : [0, 0, 0];
          gameId = typeof game.game === 'string' ? game.game : '';
          title = typeof game.title === 'string' ? game.title : '';
          scored = game.scored !== false;
          if (gameId === 'other') other.value = title;
          showGame(); build(); redraw();
        }
      } catch { /* the board server is not here */ }
    }
    if (mode === 'score') pullTimer = setTimeout(pull, 6000);
  };

  // The preview follows every keystroke at once (a single quick turn per changed cell, no spinning letters).
  const redraw = () => { const rows = mode === 'text' ? textRows() : scoreRows(); paint(draft, rows, 'soft'); markGaps(rows); };
  // Once the tabs scroll away the preview is pinned (phones, iPads): give it a backdrop then, not before.
  if ('IntersectionObserver' in window) {
    const pinned = new IntersectionObserver(([e]) => $('.vbp-preview').classList.toggle('is-stuck', !e.isIntersecting));
    pinned.observe($('.vbp-tabs'));
    stopsHere.push(() => pinned.disconnect());
  }
  Promise.all([fetch('/collection.json').then(r => r.json()), fetch('/assets/games/poster/posters.json').then(r => r.json()).catch(() => ({}))]).then(([c, posters]) => {
    const items = (c.games && c.games.items) || [];
    shelf.byId = Object.fromEntries(items.map(g => [g.id, g])); shelf.posters = posters || {};
    if (pick.options.length <= 2) pick.querySelector('option[value="other"]').insertAdjacentHTML('beforebegin', items.map(g => `<option value="${esc(g.id)}">${esc(g.name)} · ${esc(GAME_SHORT[g.id] || String(g.en || g.name).toUpperCase().slice(0, 7))}</option>`).join(''));
    showGame();
  }).catch(() => {});
  showGame(); build(); checkText(); redraw();
  // Come from the games page: /home/board#score opens 记分, #score-<game> with that game picked (a game the board is
  // already keeping, which pull() brings in, still wins over it).
  const asked = /^#score(?:-([\w-]+))?$/.exec(location.hash);
  if (asked) {
    if (asked[1] && pick.querySelector(`option[value="${CSS.escape(asked[1])}"]`)) { gameId = asked[1]; title = shortTitle(gameId); showGame(); }
    choose('score');
  }
  return () => { now.stop(); clearTimeout(autoTimer); clearTimeout(pullTimer); stopsHere.forEach(stop => stop()); };
}
