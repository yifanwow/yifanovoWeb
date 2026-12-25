import { guestbookEntry, mountGuestbookEntry } from './guestbook.js';
import { layout, sizeOf } from './gallery-pack.js';
import { boardSection } from './board.js';
import { screenHeight } from './viewport.js';
// 家居 · 饭饭卢浮宫 (/home), three parts on one dark ground whose light takes the colour of the photo in view:
// - the cover: every photo as a wall of drifting columns, at its own proportions, laid back in perspective and running
//   behind the header, darkened on the left under the title. Any photo can be opened; scrolling pushes the columns on.
// - 关于这个家: one tab for each part of home life, shown as slides in a row.
// - 收藏: photos first, packed like drawers in a cabinet: a grid of portrait cells, the favourite pieces (marked "big")
//   taking two cells across and two down, a landscape photo two across, the rest filling in around them, so the outer edges all line up. A piece photographed
//   from several sides dissolves from one view to the next. Names only appear in the viewer. 手办 first; a dozen or
//   so to begin with, the rest on request.
// collection.json holds the words, the photos, their sizes and their tones.

const esc = (value = '') => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const two = n => String(n).padStart(2, '0');
const src = (name, size) => `/assets/louvre/${name.toLowerCase()}-${size}.jpg`;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const KIND = { figure: '手办', plush: '玩偶', thing: '小物件', home: '家里' };

let photoSizes = {};
let tones = {};
let names = {};
let games = [];
let collection = null;

const ratio = name => { const [w, h] = photoSizes[name] || [3, 4]; return `${w} / ${h}`; };
function img(name, alt, sizes, { cls = '' } = {}) {
  const [w, h] = photoSizes[name] || [900, 1200];
  return `<img${cls ? ` class="${cls}"` : ''} src="${src(name, 'm')}" srcset="${src(name, 'm')} ${w}w, ${src(name, 'l')} ${Math.round(w * 16 / 9)}w" sizes="${sizes}" width="${w}" height="${h}" alt="${esc(alt)}" loading="lazy" decoding="async">`;
}

// The cover's wall: photos dealt into columns; each column holds its run twice so it can drift without end.
function wall(names, columns) {
  const cols = Array.from({ length: columns }, () => []);
  names.forEach((name, i) => cols[i % columns].push(name));
  return cols.map((list, c) => {
    const tiles = copy => list.map(name => `<button type="button" class="lh-tile" data-pic="${name}" style="aspect-ratio:${ratio(name)}"${copy ? ' tabindex="-1" aria-hidden="true"' : ''} aria-label="看这张照片"><img src="${src(name, 't')}" alt="" decoding="async" fetchpriority="low"></button>`).join('');
    return `<div class="lh-col"><div class="lh-run">${tiles(false)}${tiles(true)}</div></div>`;
  }).join('');
}

// A paw print, for 买米's slide.
const PAW = '<svg viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="12" cy="16" rx="5" ry="4.2"/><ellipse cx="5.6" cy="10.4" rx="2" ry="2.6"/><ellipse cx="9.6" cy="6.6" rx="2" ry="2.7"/><ellipse cx="14.4" cy="6.6" rx="2" ry="2.7"/><ellipse cx="18.4" cy="10.4" rx="2" ry="2.6"/></svg>';

// Everything a slide shares: its number, kept large and faint behind it, and its little tag.
const tag = (tab, i) => `<p class="lh-tag">${two(i + 1)} / ${esc(tab.en)}${tab.status ? ` <span>${esc(tab.status)}</span>` : ''}</p>`;
const shell = (tab, i, cls, inner) => `<article class="lh-slide${cls}" style="--i:${i}" data-index="${i}" data-no="${two(i + 1)}" id="tab-${tab.id}" role="tabpanel" aria-labelledby="tabbtn-${tab.id}">${inner}</article>`;

// 买米: his photo (pet him), and his file: names, a few facts, counters that run up, his jobs stamped on.
function catSlide(tab, i) {
  const p = tab.profile, [main] = tab.photos;
  const days = Math.floor((Date.now() - new Date(`${p.born}T00:00:00`)) / 864e5);
  const meter = ([label, text, of, typical]) => `<div class="lh-meter"><dt>${esc(label)}</dt><dd><span class="lh-dots-row" aria-hidden="true">${Array.from({ length: of }, (_, k) => `<i${k < typical ? ' class="is-full"' : ''} style="--k:${k}"></i>`).join('')}</span><small>${esc(text)}</small></dd></div>`;
  return shell(tab, i, ' lh-slide--cat', `
      <div class="lh-slide-media" style="--r:${ratio(main)}">
        <button type="button" class="lh-slide-photo" data-tab="${i}" data-at="0" data-tone="${tones[main] || ''}" aria-label="放大：${esc(tab.title)}">${img(main, tab.title, '(max-width: 860px) 88vw, 300px')}</button>
        <button type="button" class="lh-pet" aria-label="摸摸买米"><span class="lh-pet-hand" aria-hidden="true">${PAW}</span>摸摸他 <b data-pets>0</b></button>
        <span class="lh-purr" aria-live="polite"></span>
      </div>
      <div class="lh-slide-text lh-cat">
        ${tag(tab, i)}
        <h3 class="lh-cat-name"><b>${esc(p.name[0])}</b><span>${esc(p.name[1])}</span></h3>
        <p class="lh-cat-line">${esc(tab.text[0])}</p>
        <dl class="lh-cat-facts">
          ${p.facts.map(([k, v, en]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}${en ? ` <small>${esc(en)}</small>` : ''}</dd></div>`).join('')}
          <div><dt>体重</dt><dd><b data-count="${p.weight[0]}" data-dp="1">0</b> ${esc(p.weight[1])}</dd></div>
          <div class="is-wide"><dt>来到地球</dt><dd>第 <b data-count="${days}">0</b> 天</dd></div>
        </dl>
        <dl class="lh-cat-day">${p.daily.map(meter).join('')}</dl>
        <ul class="lh-duties" aria-label="职责">${p.duties.map((d, k) => `<li style="--k:${k}">${esc(d)}</li>`).join('')}</ul>
      </div>
      <span class="lh-paws" aria-hidden="true">${Array.from({ length: 7 }, (_, k) => `<i style="--k:${k}">${PAW}</i>`).join('')}</span>`);
}

// 收藏: a pile of photos that, once the slide is in front, opens from the middle into a nearly flat row and then
// brings its cards to the front one at a time (see fanState below).
function fanSlide(tab, i) {
  const n = tab.photos.length, mid = (n - 1) / 2;
  const JIT = [-4, 3, -2, 5, -1, 2, -5, 4, -3, 1, -2];
  const cards = tab.photos.map((name, k) => {
    const at = k - mid;
    return `<button type="button" class="lh-fan-card" style="--k:${at};--d:${Math.abs(at)};--jit:${JIT[k % JIT.length]}deg;z-index:${20 - Math.round(Math.abs(at) * 2)}" data-tab="${i}" data-at="${k}" data-name="${esc(names[name] || '')}"${at ? '' : ` data-tone="${tones[name] || ''}"`} aria-label="放大：${esc(names[name] || `第 ${k + 1} 张`)}">${img(name, '', '(max-width: 860px) 34vw, 240px')}</button>`;
  }).join('');
  return shell(tab, i, ' lh-slide--fan', `
      <div class="lh-fan-head">${tag(tab, i)}<h3>${esc(tab.title)}</h3></div>
      <div class="lh-fan">${cards}</div>
      <p class="lh-fan-name" aria-live="polite"></p>
      ${tab.cta ? `<a class="lh-cta" href="${tab.cta[1]}">${esc(tab.cta[0])} <span aria-hidden="true">→</span></a>` : ''}`);
}

// 影音: an evening at the movies in four steps. The lights go down, a split-flap board flips to the title, the film
// starts and the light around the screen (and in the whole room) follows its edges, like the Hue Sync Box; at the end
// the screen goes dark and, a moment later, the lights come back.
// The board's rows: letters, and colour tiles written [r] [o] [y] [g] [b] [v] [w].
const cellsOf = line => line.match(/\[[roygbvw]\]|./g) || [];
function cinemaSlide(tab, i) {
  const poster = tab.poster || src(tab.photos[0], 'm'); // a still from the film's first second, so it starts seamlessly
  const cells = 15; // the living-room board: three rows of fifteen
  const board = tab.board.map((_, r) => `<span class="lh-board-row">${Array.from({ length: cells }, (_, k) => `<span class="lh-flap" style="--k:${k + r * 3}"><b></b></span>`).join('')}</span>`).join('');
  return shell(tab, i, ' lh-slide--cinema', `
      <div class="lh-board"><div class="lh-board-clip"><button type="button" class="lh-board-face" aria-label="翻牌屏：${esc(tab.board.join(' '))}。再翻一次">${board}</button></div></div>
      <div class="lh-screen-wrap">
        <div class="lh-screen"><video src="${tab.video}" poster="${poster}" muted playsinline preload="none" aria-label="电影片段：灯光跟着画面变色"></video><span class="lh-screen-sheen" aria-hidden="true"></span></div>
      </div>
      ${tab.music ? `<audio src="${tab.music}" preload="none"></audio>` : ''}
      <div class="lh-cinema-foot">
        <div class="lh-cinema-copy">${tag(tab, i)}<h3>${esc(tab.title)}</h3></div>
        <ol class="lh-steps">${tab.steps.map(([k, v], n) => `<li${n ? '' : ' class="is-on"'}><button type="button" data-step-at="${n}"><b>${esc(k)}</b><span>${esc(v)}</span></button></li>`).join('')}</ol>
        <button type="button" class="lh-sound" aria-pressed="true"><i aria-hidden="true"></i><span>声音</span></button>
      </div>`);
}

// 桌游: a showcase, like the front page of a streaming service. A billboard at the top takes one game at a time, in
// its own colour (every box was photographed on a backdrop of its own: "tone" is that colour), and moves on by
// itself; below it, rows that scroll sideways: the ten played most, then a few moods. How many are playing filters
// all of it. On the games' own page the whole collection follows as a wall.
const fits = (g, k) => k === 'all' || (k === '2' ? g.players[0] <= 2 : k === '4' ? g.players[0] <= 5 && g.players[1] >= 3 : g.players[1] >= 6);
const fitsOf = (g, item) => g.filters.map(([f]) => fits(item, f) ? f : '').filter(Boolean).join(' ');
const gameTile = item => `<button type="button" class="lh-game-card" data-game="${item.id}" style="--tone:${item.tone || '#15161d'}">${box(item)}<span class="lh-game-meta"><b>${esc(item.name)}</b><small>${span(item.players, '人')} · ${span(item.time, '分钟')}</small></span></button>`;
const billCopy = item => `<p class="lh-bill-kicker">今晚推荐<span>${esc(item.en)}</span></p>
          <h3>${esc(item.name)}</h3>
          <p class="lh-bill-pitch">${esc(item.pitch)}</p>
          <p class="lh-bill-facts"><span>${span(item.players, '人')}</span><span>${span(item.time, '分钟')}</span>${item.style.map(t => `<span>${esc(t)}</span>`).join('')}</p>
          <button type="button" class="lh-bill-go" data-game="${item.id}">怎么玩 <span aria-hidden="true">→</span></button>`;
// The billboard's picture: the wide scene (the box with its pieces, the left third left empty for the words), or
// on a phone, where the words go underneath, the square one. A game without a scene shows its square whole.
const billPic = g => g.scene
  ? `<picture><source media="(max-width: 860px)" srcset="/assets/games/${g.id}.webp"><img src="/assets/games/scene/${g.id}.webp" alt="" decoding="async"></picture>`
  : `<picture class="is-square"><img src="/assets/games/${g.id}.webp" alt="" decoding="async"></picture>`;
// The list beside the billboard: what it turns through next, each with its box, name and the short facts; a line
// under the one showing fills while it stays.
const billDots = list => list.map((item, k) => `<button type="button" data-bill="${k}" aria-label="${esc(item.name)}" style="--tone:${item.tone}"><span class="lh-bill-thumb"><img src="/assets/games/${item.id}.webp" alt="" loading="lazy" decoding="async"></span><span class="lh-bill-row"><b>${esc(item.name)}</b><small>${span(item.players, '人')} · ${span(item.time, '分钟')}</small></span><em>${String(k + 1).padStart(2, '0')}</em><i></i></button>`).join('');
// The games in the play-editions posters' own language (as on /home/games): a dark grey-green room let into the
// starry page, the big words, and the ten boxes opened most as a hand of cards, fanned. Pointing at a card lifts it
// and tells what it is; a card leads to it on the games' page.
const POSTER = id => `/assets/games/poster/${id}-s.webp`;
const levelName = g => ((collection.games && collection.games.levels) || []).find(([v]) => v === (g.level || 2))?.[1] || '';
const factsOf = g => [span(g.players, '人'), span(g.time, '分钟'), levelName(g)].filter(Boolean).join(' · ');
// the back every card has (the same as the shuffle's on /home/games)
// The back of the house's cards (the 01 桌游 slide): a night sky with one star, in a gold hairline.
/* a count said the generous way: 34 → 30+ */
const about = n => n < 10 ? n : `${Math.floor(n / 10) * 10}+`;
const CARD_BACK = `<span class="lh-tn-back" aria-hidden="true"><svg viewBox="0 0 120 200">
    <circle cx="60" cy="100" r="33"/><circle cx="60" cy="100" r="27" stroke-dasharray="1 5"/>
    <path class="is-star" d="M60 66 L64.5 95.5 L94 100 L64.5 104.5 L60 134 L55.5 104.5 L26 100 L55.5 95.5 Z"/>
    <path d="M60 18 V44 M60 156 V182 M42 34 L60 44 L78 34 M42 166 L60 156 L78 166"/>
    <g class="is-dot"><circle cx="28" cy="48" r="1.1"/><circle cx="94" cy="58" r="1.5"/><circle cx="24" cy="142" r="1.5"/><circle cx="90" cy="150" r="1.1"/><circle cx="82" cy="22" r="1"/><circle cx="36" cy="176" r="1"/></g>
  </svg></span>`;
const ARC = 9; // how many lie face down
const SPARKS = 14; // the little stars thrown off when one is turned over
// The ten in two piles of five (01–05 on the left, 06–10 on the right), each pile fanned a little unevenly, like
// cards just put down: a card's sideways place, its height and its tilt.
const FAN = [[-2, 6, -9], [-1, 1, -4.5], [0, 0, 1], [1, 3, 5.5], [2, 9, 10]];
const JITTER = [[0, 0, 0], [6, -4, 1.5], [-5, 3, -1], [3, 5, 2], [-4, -2, -1.5]];
const fan = k => { const [x, y, r] = FAN[k % 5], [jx, jy, jr] = JITTER[Math.floor(k / 5) ? 4 - (k % 5) : k % 5];
  return `--j:${k % 5}; --fx:${x}; --fy:${y + jy}px; --fj:${jx}px; --fr:${r + jr}deg`; };
// Beside the card held up: its five (the same pentagon as the games' page), and its kinds as small tags.
function radarOf(g) {
  const st = g.stats, axes = (collection.games && collection.games.axes) || [['easy', '上手'], ['brain', '烧脑'], ['fun', '欢乐'], ['depth', '深度'], ['talk', '互动']];
  if (!st) return '';
  const at = (k, v) => { const a = -Math.PI / 2 + k * 2 * Math.PI / axes.length; return [Math.cos(a) * v * 15, Math.sin(a) * v * 15]; };
  const pts = f => axes.map((ax, k) => at(k, f(ax)).map(n => n.toFixed(1)).join(',')).join(' ');
  return `<svg class="lh-pi-radar" viewBox="-120 -100 240 190" role="img" aria-label="${esc(g.name)}：${axes.map(([key, cn]) => `${cn} ${st[key] || 0}`).join('、')}（满分 5）">
      ${[1, 2, 3, 4, 5].map(v => `<polygon class="lh-pi-ring${v === 5 ? ' is-out' : ''}" points="${pts(() => v)}"/>`).join('')}
      ${axes.map((_, k) => { const [x, y] = at(k, 5); return `<line class="lh-pi-axis" x1="0" y1="0" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}"/>`; }).join('')}
      <polygon class="lh-pi-shape" points="${pts(([key]) => Math.max(.35, st[key] || 0))}"/>
      ${axes.map(([key], k) => { const [x, y] = at(k, Math.max(.35, st[key] || 0)); return `<circle class="lh-pi-dot" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.6"/>`; }).join('')}
      ${axes.map(([key, cn], k) => { const [x, y] = at(k, 6.4); return `<text class="lh-pi-label" x="${x.toFixed(1)}" y="${(y + 4).toFixed(1)}" text-anchor="${Math.abs(x) < 4 ? 'middle' : x > 0 ? 'start' : 'end'}">${esc(cn)}<tspan dx="4">${st[key] || 0}</tspan></text>`; }).join('')}
    </svg>`;
}
const infoOf = g => `<div class="lh-pi-in">${radarOf(g)}</div>`;
function morphRadar(svg, g) {
  const st = g.stats, axes = (collection.games && collection.games.axes) || [['easy', '上手'], ['brain', '烧脑'], ['fun', '欢乐'], ['depth', '深度'], ['talk', '互动']];
  const at = (k, v) => { const a = -Math.PI / 2 + k * 2 * Math.PI / axes.length; return [Math.cos(a) * v * 15, Math.sin(a) * v * 15]; };
  const to = axes.map(([key]) => Math.max(.35, st[key] || 0));
  const from = svg._v || to;
  const shape = svg.querySelector('.lh-pi-shape'), dots = [...svg.querySelectorAll('.lh-pi-dot')], nums = [...svg.querySelectorAll('.lh-pi-label tspan')];
  axes.forEach(([key], k) => { if (nums[k]) nums[k].textContent = st[key] || 0; });
  svg.setAttribute('aria-label', `${g.name}：${axes.map(([key, cn]) => `${cn} ${st[key] || 0}`).join('、')}（满分 5）`);
  cancelAnimationFrame(svg._raf);
  const t0 = performance.now(), dur = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 700;
  const step = now => {
    const t = dur ? Math.min(1, (now - t0) / dur) : 1, e = 1 - Math.pow(1 - t, 3);
    const v = from.map((a, k) => a + (to[k] - a) * e);
    svg._v = v;
    shape.setAttribute('points', v.map((x, k) => at(k, x).map(n => n.toFixed(1)).join(',')).join(' '));
    dots.forEach((d, k) => { const [x, y] = at(k, v[k]); d.setAttribute('cx', x.toFixed(1)); d.setAttribute('cy', y.toFixed(1)); });
    if (t < 1) svg._raf = requestAnimationFrame(step);
  };
  svg._raf = requestAnimationFrame(step);
}
// A slogan as the games' TRUST YOUR INSTINCT.: the lines in a tight sans, the last in an italic serif in the room's
// own colour (slogan in the data, a list of lines).
const slogan = lines => (lines || []).map((line, k, all) => (k === all.length - 1 ? `<em>${esc(line)}</em>` : `<span>${esc(line)}</span>`)).join('');
function gamesTeaser(g) {
  const byId = Object.fromEntries(g.items.map(item => [item.id, item]));
  const top = (g.rails || []).find(r => r.top);
  const ten = (top ? top.ids.map(id => byId[id]).filter(Boolean) : g.items).slice(0, 10);
  return `<section class="lh-games is-home lh-play" id="games" aria-labelledby="lh-games-title">
      <div class="lh-play-in">
        <p class="lh-kick lh-play-kick"><b class="lh-no">03</b>${esc(g.en)} · ${esc(g.cn)}</p>
        <header class="lh-play-copy">
          <h2 id="lh-games-title" aria-label="${esc(g.cn)} · ${esc(g.en)}">TRUST<br>YOUR<br><em>INSTINCT.</em></h2>
          <p class="lh-play-lede">${esc(g.kicker)}</p>
          <div class="lh-play-now" aria-live="polite"></div>
          <div class="lh-play-info" aria-live="polite"></div>
        </header>
        <div class="lh-play-hand">
          <div class="lh-play-label"><b>${esc(top ? top.title : '')}</b><p class="lh-play-go"><a href="/home/games"><span>进入桌游收藏页</span><span aria-hidden="true">→</span></a><a href="/home/board#score"><span>计分版</span><span aria-hidden="true">→</span></a></p></div>
          <ol class="lh-hand" style="--n:${ten.length}">${ten.map((item, k) => `<li style="--k:${k}; ${fan(k)}" data-paint="${item.id}"><a class="lh-hand-card" href="/home/games#${item.id}" data-id="${item.id}" aria-label="${two(k + 1)} ${esc(item.name)}：去桌游页">
            <span class="lh-hand-art"><img src="${POSTER(item.id)}" alt="" width="600" height="1001" loading="lazy" decoding="async"></span>
            <em>${two(k + 1)}</em><b>${esc(item.name)}</b>
            <span class="lh-hand-say"><span>${esc(item.line || item.pitch)}</span>${(item.style || []).map(t => `<i>${esc(t)}</i>`).join('')}</span></a></li>`).join('')}</ol>
        </div>
      </div>
    </section>`;
}

function gamesSection(g, full, lead = '') {
  if (!full) return gamesTeaser(g);
  const byId = Object.fromEntries(g.items.map(item => [item.id, item]));
  const counts = Object.fromEntries(g.filters.map(([k]) => [k, g.items.filter(item => fits(item, k)).length]));
  const hero = (g.hero || []).map(id => byId[id]).filter(Boolean);
  const first = hero[0] || g.items[0];
  const rail = r => {
    const items = r.quick ? g.items.filter(item => item.time[0] <= r.quick) : (r.ids || []).map(id => byId[id]).filter(Boolean);
    const li = (item, k) => `<li${r.top ? ' class="is-ranked"' : ''} style="--n:${k}" data-fits="${fitsOf(g, item)}">${r.top ? `<span class="lh-rank" aria-hidden="true">${k + 1}</span>` : ''}${gameTile(item)}</li>`;
    return `<section class="lh-rail${r.top ? ' is-top' : ''}" aria-label="${esc(r.title)}">
        <header class="lh-rail-head"><h3>${esc(r.title)}<small>${esc(r.en)}</small></h3>
          <span class="lh-rail-arrows"><button type="button" data-scroll="-1" aria-label="往左看">←</button><button type="button" data-scroll="1" aria-label="往右看">→</button></span></header>
        <ul class="lh-rail-track">${items.map(li).join('')}</ul>
      </section>`;
  };
  return `<section class="lh-games${full ? ' is-full' : ''}" id="games" aria-labelledby="lh-games-title">
      <header class="lh-heading">
        ${lead}
        <p class="lh-kick">${esc(g.kicker)}</p>
        <h2 id="lh-games-title"><span>${esc(g.en)}</span>${esc(g.cn)}</h2>
        <p class="lh-intro">${esc(g.lede)}</p>
      </header>
      <div class="lh-seats" role="group" aria-label="几个人玩"><b>几个人玩</b>${g.filters.map(([k, label], i) => `<button type="button" data-players="${k}" aria-pressed="${i ? 'false' : 'true'}"><span>${esc(label)}</span><small>${counts[k]}</small></button>`).join('')}</div>
      <div class="lh-bill" style="--tone:${first.tone}">
        <div class="lh-bill-stage">
          <div class="lh-bill-art"><button type="button" class="lh-bill-box" data-game="${first.id}" aria-label="看这盒怎么玩">${billPic(first)}</button></div>
          <div class="lh-bill-copy" aria-live="polite">${billCopy(first)}</div>
          <span class="lh-bill-deco" aria-hidden="true"><i></i><i></i><i></i><i></i><b>Caer Fannos · Board Games</b><em class="lh-bill-no">01 / ${String((hero.length || 1)).padStart(2, '0')}</em></span>
        </div>
        <div class="lh-bill-side">
          <p class="lh-bill-side-head">轮着看<span>Up Next</span></p>
          <div class="lh-bill-dots" role="group" aria-label="推荐的几盒">${billDots(hero.length ? hero : [first])}</div>
        </div>
      </div>
      ${(g.rails || []).filter(r => r.top).map(rail).join('')}
      ${full ? `<section class="lh-rail lh-all" aria-label="全部">
        <header class="lh-rail-head"><h3>全部<small>All <b class="lh-all-count">${g.items.length}</b></small></h3></header>
        <ul class="lh-shelf">${g.items.map((item, k) => `<li style="--n:${k % 8}" data-fits="${fitsOf(g, item)}">${gameTile(item)}</li>`).join('')}</ul>
      </section>` : `<p class="lh-more"><a href="/home/games">看全部 <b>${about(g.items.length)}</b> 盒 <span aria-hidden="true">→</span></a></p>`}
    </section>
    <dialog class="lh-game" aria-labelledby="lh-game-name">
      <button type="button" class="lh-game-close" aria-label="关闭">关闭 ×</button>
      <div class="lh-game-inner"></div>
    </dialog>`;
}
// A game, opened: its box, the facts, the rules in short; and, where the real rule sheets were kept, those too.
const gameCard = g => `<div class="lh-game-art">${box(g)}</div>
      <div class="lh-game-body">
        <p class="lh-tag">${esc(g.en)}</p>
        <h3 id="lh-game-name">${esc(g.name)}</h3>
        <p class="lh-game-pitch">${esc(g.pitch)}</p>
        <dl class="lh-game-facts"><div><dt>人数</dt><dd>${span(g.players, '人')}</dd></div><div><dt>时长</dt><dd>${span(g.time, '分钟')}</dd></div><div><dt>风格</dt><dd>${g.style.map(esc).join(' · ')}</dd></div></dl>
        <h4>怎么玩</h4>
        <ol class="lh-game-rules">${g.rules.map(r => `<li>${esc(r)}</li>`).join('')}</ol>
        ${g.sheets && g.sheets.length ? `<button type="button" class="lh-cta lh-sheets-open">详细规则 <b>${g.sheets.length}</b> 页 <span aria-hidden="true">→</span></button>` : ''}
      </div>
      ${g.sheets && g.sheets.length ? `<div class="lh-sheets" hidden>
        <button type="button" class="lh-sheets-back">← 回到 ${esc(g.name)}</button>
        ${g.sheets.map((src, k) => `<img src="/assets/games/rules/${src}" alt="${esc(g.name)} 规则第 ${k + 1} 页" loading="lazy" decoding="async">`).join('')}
      </div>` : ''}`;

// 桌游: every game as the same ivory box (the house edition, made from game-art/<id>.png): assets/games/<id>.webp,
// a square photograph on the game's own colour. A game without art ("art": true) gets a made cover: its first
// character, large, on a colour of its own. (Still used by the old showcase.)
const hue = id => [...id].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) % 360, 11);
const span = ([a, b], unit) => `${a === b ? a : `${a}–${b}`} ${unit}`;
const box = g => g.art
  ? `<span class="lh-box has-art"><img src="/assets/games/${g.id}.webp" alt="" loading="lazy" decoding="async"></span>`
  : `<span class="lh-box" style="--h:${hue(g.id)}" aria-hidden="true"><b>${esc([...g.name][0])}</b><small>${esc(g.en)}</small></span>`;
// The 桌游 slide: a deck, shuffled and spread in an arc, and the one drawn for tonight turned up before it. It goes
// back to its place and another is drawn every so often, when asked, or when a card in the arc is picked; the one
// turned up leads to its game. Its words are laid out as 买米's.
function gamesSlide(tab, i) {
  const first = games[0];
  return shell(tab, i, ' lh-slide--games', `
      <div class="lh-slide-media lh-tn is-stacked" data-paint="${first.id}">
        <div class="lh-tn-arc" aria-hidden="true">${Array.from({ length: ARC }, (_, k) => `<span class="lh-tn-slot" data-slot="${k}" style="--k:${k - (ARC - 1) / 2}; --z:${k + 1}">${CARD_BACK}</span>`).join('')}</div>
        <span class="lh-tn-light" aria-hidden="true"><i class="lh-tn-ring"></i>${Array.from({ length: SPARKS }, () => '<i class="lh-tn-spark"></i>').join('')}</span>
        <a class="lh-tn-card is-down is-away is-hidden" style="--k:0; --z:${ARC}" href="/home/games#${first.id}" aria-label="${esc(first.name)}：去桌游页看看"><span class="lh-tn-in"><span class="lh-tn-face"><img src="${POSTER(first.id)}" alt="" width="600" height="1001" decoding="async"><i class="lh-tn-glint" aria-hidden="true"></i></span>${CARD_BACK}</span></a>
      </div>
      <div class="lh-slide-text">
        ${tag(tab, i)}
        <h3>${esc(tab.title)}</h3>
        ${tab.text.map(t => `<p>${esc(t)}</p>`).join('')}
        <div class="lh-pick-info" aria-live="polite"></div>
        <p class="lh-pick-go"><button type="button" class="lh-cta lh-shuffle">再抽一张 <span aria-hidden="true">↻</span></button>
        ${tab.cta ? `<a class="lh-cta" href="${tab.cta[1]}">${esc(tab.cta[0])} <b>${about(games.length)}</b> <span aria-hidden="true">→</span></a>` : ''}</p>
      </div>`);
}

function slide(tab, i) {
  if (tab.id === 'games' && games.length) return gamesSlide(tab, i);
  if (tab.profile) return catSlide(tab, i);
  if (tab.video) return cinemaSlide(tab, i);
  if (tab.id === 'collection') return fanSlide(tab, i);
  const [main, ...more] = tab.photos;
  const media = main
    ? `<button type="button" class="lh-slide-photo" data-tab="${i}" data-at="0" data-tone="${tones[main] || ''}" aria-label="放大：${esc(tab.title)}">${img(main, tab.title, '(max-width: 860px) 88vw, 560px')}</button>
       ${more.length ? `<div class="lh-thumbs">${more.map((name, k) => `<button type="button" data-tab="${i}" data-at="${k + 1}" aria-label="放大第 ${k + 2} 张"><img src="${src(name, 's')}" alt="" loading="lazy" decoding="async"></button>`).join('')}</div>` : ''}`
    : `<div class="lh-slide-empty"><b>${esc(tab.cn)}</b><span>${esc(tab.status || '即将到来')}</span></div>`;
  return shell(tab, i, '', `
      <div class="lh-slide-media"${main ? ` style="--r:${ratio(main)}"` : ''}>${media}</div>
      <div class="lh-slide-text">
        ${tag(tab, i)}
        <h3>${esc(tab.title)}</h3>
        ${tab.text.map(t => `<p>${esc(t)}</p>`).join('')}
        ${tab.chips ? `<ul class="lh-chips">${tab.chips.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}
        ${tab.cta ? `<a class="lh-cta" href="${tab.cta[1]}">${esc(tab.cta[0])} <span aria-hidden="true">→</span></a>` : ''}
      </div>`);
}

// One piece of the collection: its views stacked in one frame, no name. The frame is the first photo's shape, give
// or take a little (gallery-pack.js), so the first fills it, cropped around its "focus" ("50% 30%": what stays in
// view when a little must go); the others are shown whole inside it. "cycle": false keeps it on the first.
const focusOf = item => (/^\d{1,3}% \d{1,3}%$/.test(item.focus || '') ? item.focus : '50% 50%');
// Its photos load only as the wall comes near (data-src): the wall is laid out by script, so at first every piece
// sits at its top and the browser's own lazy loading would fetch them all at once. "sizes" follows the piece's size
// on the wall, so a small one takes the middle copy even on a sharp screen.
const SHOT_SIZES = { s: ['48vw', '25vw', '200px'], m: ['48vw', '37vw', '300px'], l: ['96vw', '50vw', '410px'], xl: ['96vw', '62vw', '620px'] };
function shot(item, i) {
  const [first, ...rest] = item.photos;
  const [phone, pad, wide] = SHOT_SIZES[sizeOf(item)] || SHOT_SIZES.s;
  const lead = img(first, item.title, `(max-width: 700px) ${phone}, (max-width: 1100px) ${pad}, ${wide}`, { cls: 'is-on is-first' })
    .replace(' src="', ' data-src="').replace(' srcset="', ' data-srcset="').replace(' loading="lazy"', '');
  const views = [lead,
    ...rest.map(name => `<img data-src="${src(name, 'm')}" alt="" decoding="async">`)].join('');
  return `<figure class="lh-shot" data-item="${i}" data-sort="${item.kind}"${item.cycle === false ? ' data-still' : ''} data-tone="${tones[first] || ''}" style="--tone:${tones[first] || '#444'}; --focus:${focusOf(item)}">
      <button type="button" class="lh-shot-frame" aria-label="${esc(item.title)}${rest.length ? `，${item.photos.length} 张` : ''}">${views}</button>
      ${rest.length ? `<span class="lh-dots" aria-hidden="true">${item.photos.map((_, k) => `<i${k ? '' : ' class="is-on"'}></i>`).join('')}</span>` : ''}
    </figure>`;
}

// Beside the collection's title: three of its pieces, one of each kind, lying on each other like prints on a
// table (they spread a little when the heading comes in, and more under a mouse), and the count.
function pile(col) {
  const known = new Set(col.items.flatMap(item => item.photos));
  const auto = ['figure', 'plush', 'thing'].map(kind => {
    const of = col.items.filter(item => item.kind === kind && item.photos.length);
    return (of[1] || of[0])?.photos[0];
  });
  const picks = [0, 1, 2].map(k => (col.pile && known.has(col.pile[k]) ? col.pile[k] : auto[k])).filter(Boolean);
  const [y, m, d] = String(col.updated || '').split('-');
  return `<div class="lh-col-pile">
          <span class="lh-col-prints" aria-hidden="true">${picks.map((name, k) => `<i style="--k:${k}; --tone:${tones[name] || '#444'}" data-slot="${k}" data-name="${name}"><img src="${src(name, 't')}" alt="" loading="lazy" decoding="async"></i>`).join('')}</span>
          ${y ? `<p class="lh-col-date"><small>最近更新 · Updated</small><b>${m}.${d}</b><em>${y}</em></p>` : ''}
        </div>`;
}

export function collectionPage(c, sub = '') {
  collection = c;
  photoSizes = c.photos || {};
  tones = c.tones || {};
  names = {};
  games = (c.games && c.games.items) || [];
  c.collection.items.forEach(item => item.photos.forEach(name => { names[name] = item.from ? `${item.title} · ${item.from}` : item.title; }));
  const { about, collection: col } = c;
  // the rooms still being made ("hidden": true) stay in the data and off the page
  const rooms = about.tabs.filter(t => !t.hidden);
  const tabs = rooms.map((t, i) => `<button type="button" role="tab" id="tabbtn-${t.id}" aria-controls="tab-${t.id}" data-go="${i}" style="--i:${i}"${i ? ' tabindex="-1"' : ''}>${esc(t.cn)}</button>`).join('');
  const count = kind => kind === 'all' ? col.items.length : col.items.filter(x => x.kind === kind).length;
  const back = `<a class="lh-back" href="/home"><span aria-hidden="true">←</span> ${esc(c.name)}</a>`;
  const colSection = full => `<section class="lh-collection" id="collection" aria-labelledby="lh-col-title">
      ${full ? `<p class="lh-back-row">${back}</p>` : ''}<header class="lh-heading lh-sl" style="--sa:#e8768f">
        <p class="lh-kick">${full ? '' : '<b class="lh-no">02</b>'}${esc(col.en)} · ${esc(col.cn)}</p>
        <h2 id="lh-col-title" aria-label="${esc(col.cn)} · ${esc(col.en)}">${slogan(col.slogan || [col.en])}</h2>
        <p class="lh-quote">${esc(col.kicker)}</p>
        <div class="lh-side">${pile(col)}${full ? '' : `<a class="lh-head-go" href="/home/collection">走进收藏 <span aria-hidden="true">→</span></a>`}</div>
      </header>
      ${true ? `<div class="lh-filters" role="group" aria-label="按种类看">${col.filters.map(([k, label], i) => `<button type="button" data-filter="${k}" aria-pressed="${i ? 'false' : 'true'}">${esc(label)}<small>${two(count(k))}</small></button>`).join('')}</div>` : ''}
      <div class="lh-gallery">${col.items.map(shot).join('')}</div>
      ${full ? '' : `<p class="lh-more lh-col-more"><button type="button">查看更多 <b></b> <span aria-hidden="true">↓</span></button></p>
      <p class="lh-more lh-col-go"><a href="/home/collection">进入收藏页 <span aria-hidden="true">→</span></a></p>`}
    </section>`;
  const viewerDialog = `<dialog class="hs-viewer" tabindex="-1" aria-label="大图">
      <button type="button" class="hv-close" aria-label="关闭"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
      <figure><div class="hv-stage"><div class="hv-frame"><img alt=""></div></div>
        <div class="hv-bar"><button type="button" class="hv-prev" aria-label="上一张"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4.5L7.5 12l7.5 7.5"/></svg></button><figcaption></figcaption><button type="button" class="hv-next" aria-label="下一张"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4.5l7.5 7.5L9 19.5"/></svg></button><p class="hv-count"></p></div></figure>
    </dialog>`;
  const end = `<footer class="lh-end"><p>${esc(c.end || '谢谢来家里坐坐。')}</p><a href="${sub ? '/home' : '/'}">${sub ? `回到${esc(c.name)}` : '回到首页'} <span aria-hidden="true">→</span></a></footer>`;
  // The two rooms that have more than fits on the page get a page of their own.
  if (sub) return `<div class="lh lh--sub" data-sub="${sub}">
    <div class="lh-ambient" aria-hidden="true"></div>
    ${sub === 'games' ? gamesSection(c.games, true, back) : colSection(true)}
    ${end}
    ${viewerDialog}
  </div>`;
  return `<div class="lh">
    <div class="lh-ambient" aria-hidden="true"></div>
    <section class="lh-cover" aria-labelledby="lh-title">
      <div class="lh-wall"><div class="lh-wall-tilt">${wall(c.wall, 9)}</div></div>
      <div class="lh-veil" aria-hidden="true"></div>
      <div class="lh-cover-copy">
        <p class="lh-kicker"><span>Nº 04</span>${esc(c.cover.kicker)}</p>
        <h1 id="lh-title" class="lh-mark"><picture><source srcset="/assets/caer-fannos.webp" type="image/webp"><img src="/assets/caer-fannos.png" width="1072" height="595" alt="${esc(c.en)}"></picture><span class="lh-cn">${esc(c.name)}</span></h1>
        <p class="lh-cover-lede">${esc(c.lede)}</p>
        <p class="lh-rooms">${rooms.map((t, i) => `<a href="#about" data-room="${i}">${esc(t.cn)}</a>`).join('')}</p>
        <p class="lh-actions">${c.cover.actions.map(([label, href], i) => /^https?:/.test(href)
          ? `<a class="lh-btn${i ? ' is-quiet' : ''} is-out" href="${esc(href)}" target="_blank" rel="noopener noreferrer">${esc(label)}<span aria-hidden="true">↗</span></a>`
          : `<a class="lh-btn${i ? ' is-quiet' : ''}" href="${href}">${esc(label)}</a>`).join('')}</p>
      </div>
      <p class="lh-hint" aria-hidden="true"><span></span>${esc(c.cover.hint)}</p>
    </section>

    ${c.guestbook ? guestbookEntry(c.guestbook) : ''}

    <section class="lh-about" id="about" aria-labelledby="lh-about-title">
      <div class="lh-lights" aria-hidden="true"><canvas></canvas></div>
      <header class="lh-heading lh-sl" style="--sa:#e8ad5c">
        <p class="lh-kick"><b class="lh-no">01</b>${esc(about.en)} · ${esc(about.cn)}</p>
        <h2 id="lh-about-title" aria-label="${esc(about.cn)} · ${esc(about.en)}">${slogan(about.slogan || [about.en])}</h2>
        <p class="lh-quote">${esc(about.kicker)}</p>
        <p class="lh-side lh-drag-hint"><span class="lh-drag-arrows" aria-hidden="true"><i>←</i><i>→</i></span>${esc(about.hint)}</p>
      </header>
      <div class="lh-tabs">
        <button type="button" class="lh-arrow" data-step="-1" aria-label="上一个">←</button>
        <div role="tablist" aria-label="${esc(about.cn)}">${tabs}</div>
        <button type="button" class="lh-arrow" data-step="1" aria-label="下一个">→</button>
        <span class="lh-count" aria-hidden="true"><b>01</b> — ${two(rooms.length)}</span>
      </div>
      <div class="lh-stage"><div class="lh-track">${rooms.map(slide).join('')}</div></div>
    </section>

    ${colSection(false)}

    ${c.games ? gamesSection(c.games, false) : ''}

    ${boardSection(c.devices)}

    ${end}
    ${viewerDialog}
  </div>`;
}

export function mountCollection(main) {
  const root = main.querySelector('.lh');
  if (!root) return () => {};
  const c = collection;
  const items = c.collection.items;
  const rooms = c.about.tabs.filter(t => !t.hidden);
  // The games' poster colours (accent, ambient: assets/games/poster/posters.json): whatever shows a game takes them
  // (data-paint="<id>": --pa, --pb), once they are here.
  let posterInfo = {};
  const paint = (el, id) => { el.dataset.paint = id; const p = posterInfo[id]; if (p) { el.style.setProperty('--pa', p.accent); el.style.setProperty('--pb', p.ambient); } };
  fetch('/assets/games/poster/posters.json').then(r => r.json()).then(p => { posterInfo = p; root.querySelectorAll('[data-paint]').forEach(el => paint(el, el.dataset.paint)); }).catch(() => {});
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const controller = new AbortController();
  mountGuestbookEntry(root);
  const on = (target, type, fn, opts = {}) => target && target.addEventListener(type, fn, { ...opts, signal: controller.signal });
  const timers = new Set();
  const every = (fn, ms) => { const t = setInterval(fn, ms); timers.add(t); return t; };
  const header = document.querySelector('.site-header');
  const setHead = () => root.style.setProperty('--head', `${header ? header.offsetHeight : 0}px`);
  setHead();

  // ---- The light: the page takes the tone of the photo in view ----
  const ambient = root.querySelector('.lh-ambient');
  let tone = '';
  const tint = value => { if (value && value !== tone) { tone = value; ambient.style.setProperty('--tone', value); } };

  // ---- Viewer ----
  const viewer = root.querySelector('.hs-viewer');
  const picture = viewer.querySelector('img');
  const caption = viewer.querySelector('figcaption');
  const pageNo = viewer.querySelector('.hv-count');
  let list = [], at = 0;
  const show = (entries, index) => {
    list = entries; at = (index + list.length) % list.length;
    const entry = list[at];
    const [w, h] = photoSizes[entry.name] || [900, 1200];
    const swap = () => { picture.src = src(entry.name, 'l'); picture.alt = entry.title; picture.width = w; picture.height = h; picture.parentNode.style.setProperty('--r', w / h);
      caption.innerHTML = `${entry.from ? `<small>${esc(entry.from)}</small>` : ''}<b>${esc(entry.title)}</b>${entry.note ? `<span>${esc(entry.note)}</span>` : '<span class="is-default">Welcome to Caer Fannos</span>'}`;
    };
    if (viewer.open && !reduced) {
      picture.classList.add('is-out');
      setTimeout(() => { swap(); picture.decode().catch(() => {}).finally(() => picture.classList.remove('is-out')); }, 260);
    } else swap();
    // the number is the piece's place in the whole list it was opened from
    const [no, of] = entry.n ? [entry.n, entry.total] : [at + 1, list.length];
    pageNo.innerHTML = of > 1 ? `<i>${no}</i> / ${of}` : '';
    zoom.reset(false);
    if (tones[entry.name]) viewer.style.setProperty('--vt', tones[entry.name]);
    viewer.classList.toggle('is-single', list.length < 2);
    [at + 1, at - 1].forEach(n => { const next = list[(n + list.length) % list.length]; if (next) new Image().src = src(next.name, 'l'); });
    tint(tones[entry.name]);
    if (!viewer.open) { viewer.showModal(); viewer.focus({ preventScroll: true }); }
  };
  on(viewer, 'click', event => {
    if (performance.now() - zoom.last < 450) return; // the end of a pinch or a drag is no tap
    if (event.target.closest('.hv-frame') && zoom.scale > 1) zoom.reset(true);
    else if (event.target.closest('.hv-close, .hv-frame') || event.target === viewer || event.target.matches('.hv-stage')) viewer.close();
    else if (event.target.closest('.hv-prev')) show(list, at - 1);
    else if (event.target.closest('.hv-next')) show(list, at + 1);
  });
  on(window, 'keydown', event => {
    if (!viewer.open) return;
    if (event.key === 'ArrowRight') { event.preventDefault(); show(list, at + 1); }
    if (event.key === 'ArrowLeft') { event.preventDefault(); show(list, at - 1); }
  });
  // A finger swiped sideways across the photo: the next one or the one before.
  let swipeX = null, swipeY = 0;
  on(viewer, 'touchstart', event => { if (event.touches.length === 1) { swipeX = event.touches[0].clientX; swipeY = event.touches[0].clientY; } else swipeX = null; }, { passive: true });
  on(viewer, 'touchend', event => {
    if (swipeX == null || zoom.scale > 1 || zoom.last > performance.now() - 450) { swipeX = null; return; }
    const t = event.changedTouches[0], dx = t.clientX - swipeX, dy = t.clientY - swipeY;
    swipeX = null;
    if (list.length > 1 && Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.3) show(list, at + (dx < 0 ? 1 : -1));
  });
  // Two fingers enlarge the photo (up to 4 times) about the point between them; one finger then moves it about, kept
  // within the photo's edges. Let go below its own size and it settles back.
  const zoom = (() => {
    const z = { scale: 1, x: 0, y: 0, last: 0 };
    let pinch = null, pan = null;
    const box = () => picture.getBoundingClientRect();
    const apply = smooth => { picture.style.transition = smooth ? 'transform .35s var(--ease), opacity .26s ease' : 'opacity .26s ease'; picture.style.transform = z.scale > 1 ? `translate(${z.x}px, ${z.y}px) scale(${z.scale})` : ''; viewer.classList.toggle('is-zoomed', z.scale > 1); };
    const bound = () => { const w = picture.offsetWidth, h = picture.offsetHeight, mx = (z.scale - 1) * w / 2, my = (z.scale - 1) * h / 2; z.x = Math.max(-mx, Math.min(mx, z.x)); z.y = Math.max(-my, Math.min(my, z.y)); };
    z.reset = smooth => { z.scale = 1; z.x = z.y = 0; pinch = pan = null; apply(smooth); };
    const mid = t => [(t[0].clientX + t[1].clientX) / 2, (t[0].clientY + t[1].clientY) / 2];
    const gap = t => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
    const stage = viewer.querySelector('.hv-stage');
    on(stage, 'touchstart', event => {
      const t = event.touches;
      if (t.length === 2) {
        const r = box(), [cx, cy] = mid(t);
        // the point under the fingers, measured from the photo's centre at its own size
        pinch = { d: gap(t), s: z.scale, px: (cx - (r.left + r.width / 2)) / z.scale, py: (cy - (r.top + r.height / 2)) / z.scale, x: z.x, y: z.y, cx, cy };
        pan = null; z.last = performance.now();
      } else if (t.length === 1 && z.scale > 1) pan = { x: t[0].clientX - z.x, y: t[0].clientY - z.y, moved: false };
    }, { passive: true });
    on(stage, 'touchmove', event => {
      const t = event.touches;
      if (pinch && t.length === 2) {
        event.preventDefault();
        const [cx, cy] = mid(t), s = Math.max(.8, Math.min(4, pinch.s * gap(t) / pinch.d));
        z.x = pinch.x + (cx - pinch.cx) - pinch.px * (s - pinch.s); z.y = pinch.y + (cy - pinch.cy) - pinch.py * (s - pinch.s); z.scale = s;
        apply(false); z.last = performance.now();
      } else if (pan && t.length === 1) {
        event.preventDefault();
        z.x = t[0].clientX - pan.x; z.y = t[0].clientY - pan.y; bound(); apply(false);
        if (!pan.moved && Math.abs(z.x) + Math.abs(z.y) > 0) pan.moved = true;
        z.last = performance.now();
      } else if (z.scale > 1) event.preventDefault();
    }, { passive: false });
    on(stage, 'touchend', event => {
      if (pinch && event.touches.length < 2) {
        pinch = null; z.last = performance.now();
        if (z.scale < 1.05) z.reset(true); else { bound(); apply(true); }
        if (event.touches.length === 1 && z.scale > 1) pan = { x: event.touches[0].clientX - z.x, y: event.touches[0].clientY - z.y };
      } else if (!event.touches.length) pan = null;
    });
    // Safari's own page zoom stays out of the viewer
    on(viewer, 'gesturestart', event => event.preventDefault());
    on(viewer, 'close', () => z.reset(false));
    return z;
  })();
  const itemPhotos = item => item.photos.map(name => ({ name, title: item.title, from: item.from || '', note: item.note || '', where: KIND[item.kind] }));
  const ownerOf = new Map();
  items.forEach(item => item.photos.forEach(name => { if (!ownerOf.has(name)) ownerOf.set(name, item); }));
  const tabPhotos = tab => tab.photos.map(name => {
    const item = ownerOf.get(name);
    return item ? { name, title: item.title, from: item.from || '', note: item.note || '', where: `${tab.cn} · ${KIND[item.kind]}` }
      : { name, title: tab.title, where: `${c.about.cn} · ${tab.cn}` };
  });
  // Where each photo belongs, so a photo on the cover opens with its own set and name.
  const home = new Map();
  // a piece opens among the whole collection, in its order, numbered by its place in it
  const everything = items.flatMap((item, i) => itemPhotos(item).map((entry, k, set) => ({ ...entry, k, of: set.length, n: i + 1, total: items.length })));
  everything.forEach((entry, at) => { if (!home.has(entry.name)) home.set(entry.name, [everything, at]); });
  rooms.forEach(tab => { const set = tabPhotos(tab); set.forEach((entry, k) => { if (!home.has(entry.name)) home.set(entry.name, [set, k]); }); });
  const openPhoto = name => { const [set, k] = home.get(name) || [[{ name, title: c.name, where: c.en }], 0]; show(set, k); };

  // The cover and the rooms (with the evening at the movies) are only on the 家居 page itself; the collection's and
  // the games' own pages have just their section.
  const about = root.dataset.sub ? null : (() => {
    // ---- Cover: the drifting wall ----
    const cover = root.querySelector('.lh-cover');
    const cols = [...root.querySelectorAll('.lh-run')].map((run, i) => ({ run, y: 0, speed: (20 + (i * 7) % 9 * 1.8) * (i % 2 ? -1 : 1), half: 0 }));
    const measure = () => cols.forEach(col => { col.half = col.run.scrollHeight / 2; });
    let coverOn = true, held = false, pace = 1, lastScroll = scrollY, lastTime = 0, frame = 0;
    const drift = now => {
      frame = 0;
      const dt = lastTime ? Math.min(0.05, (now - lastTime) / 1000) : 0;
      lastTime = now;
      const pushed = scrollY - lastScroll; lastScroll = scrollY;
      // A photo under the pointer slows the wall to a crawl; it never quite stops.
      pace += ((held ? 0.45 : 1) - pace) * Math.min(1, dt * 3);
      cols.forEach(col => {
        if (!col.half) return;
        col.y += col.speed * pace * dt + pushed * 0.35 * Math.sign(col.speed);
        col.y = ((col.y % col.half) + col.half) % col.half;
        col.run.style.transform = `translate3d(0,${-col.y.toFixed(1)}px,0)`;
      });
      if (coverOn && !reduced) frame = requestAnimationFrame(drift);
    };
    const wake = () => { if (!frame && !reduced) { lastTime = 0; lastScroll = scrollY; frame = requestAnimationFrame(drift); } };
    const seenCover = new IntersectionObserver(([e]) => { coverOn = e.isIntersecting; if (coverOn) wake(); });
    seenCover.observe(cover);
    // The wall loads small copies (t) so the page comes quickly; once everything has loaded, the tiles that show
    // large on this screen (the near ones, on a sharp screen) quietly take the bigger copy.
    const sharpen = () => cover.querySelectorAll('.lh-tile img').forEach(view => {
      const r = view.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth) return;
      if (Math.max(r.width, r.height) * devicePixelRatio < 400 || !view.src.endsWith('-t.jpg')) return;
      const big = new Image(); big.decoding = 'async';
      big.onload = () => { view.src = big.src; };
      big.src = view.src.replace(/-t\.jpg$/, '-s.jpg');
    });
    const sharpenLater = () => timers.add(setTimeout(sharpen, 2000));
    if (document.readyState === 'complete') sharpenLater(); else on(window, 'load', sharpenLater, { once: true });
    on(cover, 'click', event => { const tile = event.target.closest('.lh-tile'); if (tile) openPhoto(tile.dataset.pic); });
    on(cover, 'pointerover', event => { if (event.pointerType === 'mouse') held = !!event.target.closest('.lh-tile'); });
    on(cover, 'pointerleave', () => { held = false; });
    measure();
    cols.forEach((col, i) => { col.y = col.half * ((i * 0.37) % 1); });
    drift(0);
    wake();
    const coverTones = c.wall.map(name => tones[name]).filter(Boolean);
    let coverTone = 0;
    every(() => { if (coverOn && cover.getBoundingClientRect().bottom > innerHeight * 0.5) tint(coverTones[++coverTone % coverTones.length]); }, 5200);

    // ---- About: tabs and slides ----
    const tabs = [...root.querySelectorAll('.lh-tabs [role="tab"]')];
    const slides = [...root.querySelectorAll('.lh-slide')];
    const track = root.querySelector('.lh-track');
    const stage = root.querySelector('.lh-stage');
    let current = 0;
    const place = () => {
      const s = slides[current];
      track.style.transform = `translate3d(${-(s.offsetLeft + s.offsetWidth / 2 - stage.clientWidth / 2)}px,0,0)`;
    };
    const go = (i, focus = false) => {
      current = (i + slides.length) % slides.length;
      // Slides at the side stay clickable (to come forward) but out of the tab order and hidden from screen readers.
      slides.forEach((s, k) => {
        const here = k === current;
        s.classList.toggle('is-current', here);
        s.setAttribute('aria-hidden', String(!here));
        s.querySelectorAll('a, button').forEach(el => { el.tabIndex = here ? 0 : -1; });
      });
      tabs.forEach((t, k) => { t.setAttribute('aria-selected', String(k === current)); t.tabIndex = k === current ? 0 : -1; });
      if (focus) tabs[current].focus({ preventScroll: true });
      // On a narrow screen the tab row scrolls sideways: keep the chosen tab in view.
      const row = tabs[current].parentElement, t = tabs[current];
      row.scrollTo({ left: t.offsetLeft - row.offsetLeft - (row.clientWidth - t.offsetWidth) / 2, behavior: reduced ? 'auto' : 'smooth' });
      root.querySelector('.lh-count b').textContent = two(current + 1);
      place();
      look();
      enliven();
    };
    on(root.querySelector('.lh-tabs'), 'click', event => {
      const tab = event.target.closest('[data-go]'); if (tab) return go(Number(tab.dataset.go));
      const arrow = event.target.closest('[data-step]'); if (arrow) go(current + Number(arrow.dataset.step));
    });
    on(root.querySelector('[role="tablist"]'), 'keydown', event => {
      const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
      if (step) { event.preventDefault(); go(current + step, true); }
    });
    on(stage, 'click', event => {
      const s = event.target.closest('.lh-slide');
      if (s && !s.classList.contains('is-current')) { event.preventDefault(); go(Number(s.dataset.index)); return; }
      const photo = event.target.closest('[data-tab]');
      if (photo) show(tabPhotos(rooms[Number(photo.dataset.tab)]), Number(photo.dataset.at));
    });
    // The cover's list of rooms opens the one chosen (the link itself then glides down to it).
    on(root.querySelector('.lh-rooms'), 'click', event => { const room = event.target.closest('[data-room]'); if (room) go(Number(room.dataset.room)); });
    // Dragging: the row follows a finger or the mouse, and lets go onto the nearest slide (or the next one, after a
    // quick flick). A sideways swipe on a trackpad does the same. Up and down is left to the page.
    const offsetOf = i => -(slides[i].offsetLeft + slides[i].offsetWidth / 2 - stage.clientWidth / 2);
    const nearest = x => slides.reduce((best, s, k) => (Math.abs(offsetOf(k) - x) < Math.abs(offsetOf(best) - x) ? k : best), 0);
    const settle = (x, flick) => {
      track.classList.remove('is-dragging');
      let target = nearest(x);
      if (target === current && Math.abs(flick) > 0.35) target = current + (flick < 0 ? 1 : -1);
      go(clamp(target, 0, slides.length - 1));
    };
    // Past the first or last slide the row only gives a little, like pulling on something fixed.
    const resist = x => { const lo = offsetOf(slides.length - 1), hi = offsetOf(0); return x > hi ? hi + (x - hi) / 3 : x < lo ? lo + (x - lo) / 3 : x; };
    let drag = null, dragged = false;
    on(stage, 'pointerdown', event => {
      if (event.button !== 0 || event.target.closest('.lh-pet, .lh-steps, video')) return;
      if (event.target.closest('.lh-slide.is-current.is-open .lh-fan')) return; // the row of photos drags by itself
      drag = { id: event.pointerId, x: event.clientX, y: event.clientY, base: offsetOf(current), live: false, last: event.clientX, at: event.timeStamp, v: 0 };
      dragged = false;
    });
    on(stage, 'pointermove', event => {
      if (!drag || event.pointerId !== drag.id) return;
      const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
      if (!drag.live) {
        if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) { drag = null; return; }
        if (Math.abs(dx) < 8) return;
        drag.live = true; dragged = true;
        track.classList.add('is-dragging');
        try { stage.setPointerCapture(event.pointerId); } catch { /* the pointer is already gone */ }
      }
      const dt = Math.max(1, event.timeStamp - drag.at);
      drag.v = (event.clientX - drag.last) / dt; drag.last = event.clientX; drag.at = event.timeStamp;
      track.style.transform = `translate3d(${resist(drag.base + dx)}px,0,0)`;
    });
    const release = event => {
      if (!drag || event.pointerId !== drag.id) return;
      if (drag.live) settle(drag.base + event.clientX - drag.x, drag.v);
      drag = null;
    };
    on(stage, 'pointerup', release);
    on(stage, 'pointercancel', release);
    // A drag is not a click on whatever it started over.
    on(stage, 'click', event => { if (dragged) { event.preventDefault(); event.stopPropagation(); dragged = false; } }, { capture: true });
    on(stage, 'dragstart', event => event.preventDefault());
    let wheel = null;
    on(stage, 'wheel', event => {
      if (Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
      event.preventDefault();
      if (wheel && wheel.locked) return;
      if (!wheel) { wheel = { x: offsetOf(current), v: 0 }; track.classList.add('is-dragging'); }
      wheel.x = resist(wheel.x - event.deltaX); wheel.v = -event.deltaX / 16;
      track.style.transform = `translate3d(${wheel.x}px,0,0)`;
      clearTimeout(wheel.timer);
      wheel.timer = setTimeout(() => {
        settle(wheel.x, wheel.v);
        // A trackpad keeps sending a tail of movement after the fingers lift: let it run out without moving again.
        wheel.locked = true;
        setTimeout(() => { wheel = null; }, 500);
      }, 110);
    }, { passive: false });

    // A slide coming forward plays its entrance: the counters run up, the stamps land, the paws walk across.
    const counters = new WeakSet();
    const countUp = el => {
      const to = Number(el.dataset.count), dp = Number(el.dataset.dp || 0), fmt = v => (dp ? v.toFixed(dp) : Math.round(v).toLocaleString('en-US'));
      if (reduced) { el.textContent = fmt(to); return; }
      const t0 = performance.now(), length = 1400;
      const step = now => { const k = Math.min(1, (now - t0) / length); el.textContent = fmt(to * (1 - Math.pow(1 - k, 4))); if (k < 1 && root.isConnected) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    };
    let stageOn = false;
    const enliven = () => {
      slides.forEach((s, k) => s.classList.toggle('is-live', stageOn && k === current));
      fanState();
      deckState();
      const s = slides[current];
      if (stageOn && !counters.has(s)) { counters.add(s); s.querySelectorAll('[data-count]').forEach(countUp); }
      cinema();
    };
    // The first time the slides come into view they arrive: dealt in from the right, 买米 first, and only then does
    // his slide play its entrance.
    let visible = false, arrived = false, arriving = 0;
    const seenStage = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !arrived) {
        arrived = true;
        stage.classList.add('is-in', 'is-arriving');
        arriving = setTimeout(() => { stage.classList.remove('is-arriving'); stageOn = visible; enliven(); }, reduced ? 0 : 2000);
        return;
      }
      if (stage.classList.contains('is-arriving')) return;
      stageOn = visible; enliven();
    }, { threshold: 0.3 });
    seenStage.observe(stage);

    // 买米 likes being petted: a paw, a heart or two, a word from him, and a count of everyone's pets, kept on the
    // server (board/board_server.py: /api/board/pets). The taps go there a few at a time; without the server (the
    // static site) the count is this device's own.
    const pet = root.querySelector('.lh-pet');
    if (pet) {
      const purr = root.querySelector('.lh-purr'), shown = pet.querySelector('[data-pets]');
      const words = rooms.find(t => t.profile).profile.purrs;
      let pets = Number(localStorage.getItem('mymi-pets') || 0), hush = 0, total = null, queued = 0, sending = false, flush = 0;
      const showCount = () => {
        shown.textContent = (total ?? pets).toLocaleString('en-US');
        pet.title = total == null ? '' : `大家一共摸了 ${total.toLocaleString('en-US')} 次，你摸了 ${pets} 次`;
      };
      showCount();
      fetch('/api/board/pets', { cache: 'no-store' }).then(r => r.json()).then(d => { if (Number.isFinite(d.total)) { total = d.total + queued; showCount(); } }).catch(() => {});
      const send = keepalive => {
        clearTimeout(flush);
        if (!queued || sending || total == null) return;
        const n = Math.min(queued, 30); queued -= n; sending = true;
        fetch('/api/board/pets', { method: 'POST', keepalive, headers: { 'Content-Type': 'application/json', 'X-Pet': '1' }, body: JSON.stringify({ n }) })
          .then(r => r.json()).then(d => { if (Number.isFinite(d.total)) { total = d.total + queued; showCount(); } })
          .catch(() => {}).finally(() => { sending = false; if (queued) flush = setTimeout(send, 400); });
      };
      on(window, 'pagehide', () => send(true));
      on(pet, 'click', () => {
        pets += 1;
        if (total != null) { total += 1; queued += 1; clearTimeout(flush); flush = setTimeout(send, 900); }
        showCount();
        try { localStorage.setItem('mymi-pets', pets); } catch { /* private browsing */ }
        const media = pet.closest('.lh-slide-media');
        media.classList.remove('is-petted'); void media.offsetWidth; media.classList.add('is-petted');
        purr.textContent = words[(pets - 1) % words.length];
        purr.classList.remove('is-on'); void purr.offsetWidth; purr.classList.add('is-on');
        clearTimeout(hush); hush = setTimeout(() => purr.classList.remove('is-on'), 1600);
        if (reduced) return;
        for (let n = 0; n < 3; n++) {
          const heart = document.createElement('i');
          heart.className = 'lh-heart'; heart.textContent = '♥';
          heart.style.cssText = `--x:${Math.round((Math.random() - 0.5) * 70)}px;--d:${n * 90}ms;--s:${0.8 + Math.random() * 0.6}`;
          media.append(heart);
          setTimeout(() => heart.remove(), 1600);
        }
      });
    }

    // 收藏: the pile opens from the middle when its slide is in front, into an almost flat row, and then the cards take
    // turns at the front: every few seconds the row slides along one and the next card is pushed forward (the one
    // leaving the far end fades round to the other). Pointing at the row holds it; choosing a side card brings it to
    // the front (sliding the whole row however many places), choosing the front one opens it large. The row can be
    // dragged (or swiped sideways on a trackpad) on its own, without moving the slides. Leaving the slide folds the
    // pile back up.
    const fanSlideEl = root.querySelector('.lh-slide--fan');
    const fanCards = fanSlideEl ? [...fanSlideEl.querySelectorAll('.lh-fan-card')] : [];
    const fanName = fanSlideEl && fanSlideEl.querySelector('.lh-fan-name');
    const half = Math.floor(fanCards.length / 2);
    let fanTimer = 0, fanTurn = 0, fanFront = half, fanHeld = false, fanDrag = null, fanDragged = false;
    const fanAt = fanCards.map((_, k) => k - half);
    // Where each card stands, as a place in the row (0 the front; fractions while dragging): its size, and how far
    // out its middle is, in front-card widths. Each step out is smaller (1, .69, .53, .43…) and tucks only a tenth
    // under the one before; past two steps out they close up, so the whole row fits.
    const FAN_X = [0, .745, 1.287, 1.62, 1.8, 1.92, 2.02];
    const fanSize = ad => 1 / (1 + .45 * ad);
    const fanX = ad => { const k = Math.min(Math.floor(ad), FAN_X.length - 2), f = Math.min(1, ad - k); return FAN_X[k] + (FAN_X[k + 1] - FAN_X[k]) * f; };
    const fanPlace = (c, at) => {
      const ad = Math.abs(at);
      c.style.setProperty('--at', at.toFixed(3));
      c.style.setProperty('--ad', ad.toFixed(3));
      c.style.setProperty('--x', (Math.sign(at) * fanX(ad)).toFixed(4));
      c.style.setProperty('--sc', fanSize(ad).toFixed(4));
      c.style.zIndex = 30 - Math.round(ad * 2);
    };
    function setFront(f, wrap = true) {
      const n = fanCards.length, was = fanFront;
      fanFront = (f + n) % n;
      const step = ((fanFront - was + n + half) % n) - half; // the row moves this many places
      fanCards.forEach((c, k) => {
        const at = ((k - fanFront + half + n) % n) - half;
        // only a card that goes off one end and comes round to the other jumps; the rest slide
        const jump = wrap && at !== fanAt[k] - step;
        if (jump) c.classList.add('is-wrap');
        fanAt[k] = at;
        fanPlace(c, at);
        c.classList.toggle('is-front', at === 0);
        if (jump) { void c.offsetWidth; requestAnimationFrame(() => c.classList.remove('is-wrap')); }
      });
      if (fanName) { fanName.textContent = fanCards[fanFront].dataset.name; fanName.classList.add('is-on'); }
    }
    const fanPlay = () => {
      clearInterval(fanTurn);
      if (!reduced) fanTurn = setInterval(() => { if (!fanHeld && !document.hidden) setFront(fanFront + 1); }, 2800);
    };
    function fanState() {
      if (!fanSlideEl) return;
      const live = fanSlideEl.classList.contains('is-live');
      if (live && !fanSlideEl.classList.contains('is-spread') && !fanTimer) {
        setFront(half, false);
        fanSlideEl.classList.add('is-spread');
        fanTimer = setTimeout(() => { fanTimer = 0; fanSlideEl.classList.add('is-open'); fanPlay(); }, reduced ? 0 : 2400);
      } else if (!live && fanSlideEl.classList.contains('is-spread')) {
        clearTimeout(fanTimer); fanTimer = 0; clearInterval(fanTurn);
        fanSlideEl.classList.remove('is-spread', 'is-open');
        if (fanName) fanName.classList.remove('is-on');
      }
    }
    if (fanSlideEl) {
      const fan = fanSlideEl.querySelector('.lh-fan');
      on(fan, 'pointerenter', event => { if (event.pointerType !== 'touch') fanHeld = true; });
      on(fan, 'pointerleave', () => { fanHeld = false; });
      // Only the keyboard's focus brings a card forward: a press focuses the card too, and bringing it forward then
      // would make the click that follows land on the front card and open it.
      let pressedAt = -1e9;
      on(fan, 'pointerdown', () => { pressedAt = performance.now(); }, { capture: true });
      on(fan, 'focusin', event => {
        const card = event.target.closest('.lh-fan-card'); fanHeld = true;
        if (card && performance.now() - pressedAt > 800 && fanSlideEl.classList.contains('is-open')) setFront(fanCards.indexOf(card));
      });
      on(fan, 'focusout', () => { fanHeld = false; });
      // A side card comes forward instead of opening; the stage's own handler opens the front one.
      on(fan, 'click', event => {
        if (fanDragged) { event.preventDefault(); event.stopPropagation(); fanDragged = false; return; }
        const card = event.target.closest('.lh-fan-card');
        if (!card || card.classList.contains('is-front') || !fanSlideEl.classList.contains('is-current')) return;
        event.preventDefault(); event.stopPropagation();
        setFront(fanCards.indexOf(card)); fanPlay();
      }, { capture: true });
      // Dragging the row: the cards follow the finger, a place at a time, and settle on the nearest (or one further
      // after a quick flick). The slides stay where they are (the stage leaves a drag that starts here alone).
      const gapPx = () => fanCards[0].offsetWidth * (parseFloat(getComputedStyle(fan).getPropertyValue('--gapr')) || .6);
      on(fan, 'pointerdown', event => {
        if (event.button !== 0 || !fanSlideEl.classList.contains('is-open') || !fanSlideEl.classList.contains('is-current')) return;
        fanDrag = { id: event.pointerId, x: event.clientX, y: event.clientY, live: false, steps: 0, front: fanFront, gap: gapPx(), last: event.clientX, t: event.timeStamp, v: 0 };
        fanDragged = false;
      });
      on(fan, 'pointermove', event => {
        if (!fanDrag || event.pointerId !== fanDrag.id) return;
        const dx = event.clientX - fanDrag.x, dy = event.clientY - fanDrag.y;
        if (!fanDrag.live) {
          if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) { fanDrag = null; return; }
          if (Math.abs(dx) < 6) return;
          fanDrag.live = true; fanDragged = true; fanHeld = true; clearInterval(fanTurn);
          fanSlideEl.classList.add('is-fan-drag');
          try { fan.setPointerCapture(event.pointerId); } catch { /* the pointer is already gone */ }
        }
        const dt = Math.max(1, event.timeStamp - fanDrag.t);
        fanDrag.v = (event.clientX - fanDrag.last) / dt; fanDrag.last = event.clientX; fanDrag.t = event.timeStamp;
        const shift = dx / fanDrag.gap, steps = Math.round(shift), frac = shift - steps;
        if (steps !== fanDrag.steps) { fanDrag.steps = steps; setFront(fanDrag.front - steps); }
        fanCards.forEach((c, k) => fanPlace(c, fanAt[k] + frac));
      });
      const fanRelease = event => {
        if (!fanDrag || event.pointerId !== fanDrag.id) return;
        if (fanDrag.live) {
          fanSlideEl.classList.remove('is-fan-drag');
          const flick = Math.abs(fanDrag.v) > .45 && Math.abs(event.clientX - fanDrag.x) / fanDrag.gap - Math.abs(fanDrag.steps) > .05 ? -Math.sign(fanDrag.v) : 0;
          setFront(fanFront + flick);
          fanHeld = event.pointerType !== 'touch' && fan.matches(':hover');
          fanPlay();
        }
        fanDrag = null;
      };
      on(fan, 'pointerup', fanRelease);
      on(fan, 'pointercancel', fanRelease);
      // A sideways swipe on a trackpad moves the row a place at a time, not the slides.
      let fanWheel = 0, fanWheelLock = 0;
      on(fan, 'wheel', event => {
        if (Math.abs(event.deltaX) <= Math.abs(event.deltaY) || !fanSlideEl.classList.contains('is-current')) return;
        event.preventDefault(); event.stopPropagation();
        if (event.timeStamp < fanWheelLock) return;
        fanWheel += event.deltaX;
        if (Math.abs(fanWheel) > 40) { setFront(fanFront + Math.sign(fanWheel)); fanWheel = 0; fanWheelLock = event.timeStamp + 260; }
      }, { passive: false });
    }

    // 影音: entering its slide starts the evening; leaving it, or scrolling away, puts the room back.
    const film = root.querySelector('.lh-slide--cinema video');
    const filmSlide = film && film.closest('.lh-slide');
    const filmTab = rooms.find(t => t.video);
    const music = filmSlide && filmSlide.querySelector('audio');
    const steps = filmSlide ? [...filmSlide.querySelectorAll('.lh-steps li')] : [];
    if (film) on(film, 'error', () => filmSlide.classList.add('no-film'));
    // The film runs once; when it ends the evening ends: the screen goes dark, then the lights come back.
    if (film) on(film, 'ended', () => { if (inShow && root.classList.contains('is-synced')) ending(); });
    const showStep = n => steps.forEach((li, k) => li.classList.toggle('is-on', k === n));
    let cue = [], sampler = 0, lastSample = 0, inShow = false;
    const later = (fn, ms) => cue.push(setTimeout(fn, reduced ? Math.min(ms, 300) : ms));
    const hush = () => { cue.forEach(clearTimeout); cue = []; flipStop(); };

    // Sound: a light switch (made here, no file) and the film's music. Browsers only allow sound after the visitor
    // has touched the page, so the first touch wakes both up. The button turns sound off and on (remembered).
    const soundButton = filmSlide && filmSlide.querySelector('.lh-sound');
    // In the Pool only comes in at 8.2 s (before that: a little hiss, then silence), so each show starts just before
    // the first note and fades in quickly: the sound is there the moment the lights go.
    const MUSIC_START = 8.1;
    // Where the song should be. Before the file has loaded a jump can be lost (it would then start at its silent 0 s),
    // so it is made again the moment the file knows its length.
    const cueMusic = at => {
      if (!music) return;
      if (music.readyState >= 1) { try { music.currentTime = at; } catch (e) { /* ignore */ } return; }
      music.addEventListener('loadedmetadata', () => { try { music.currentTime = at; } catch (e) { /* ignore */ } }, { once: true });
      if (music.preload !== 'auto') { music.preload = 'auto'; music.load(); }
    };
    let soundOn = localStorage.getItem('home-sound') !== 'off', audio = null;
    const setSound = value => {
      soundOn = value;
      if (soundButton) soundButton.setAttribute('aria-pressed', String(value));
      try { localStorage.setItem('home-sound', value ? 'on' : 'off'); } catch { /* private browsing */ }
      if (!value && music) music.pause();
      // Turned on mid-show: join the song where the film is, not at its silent start.
      if (value && music && root.classList.contains('is-synced')) {
        cueMusic(MUSIC_START + (film ? film.currentTime : 0));
        music.play().catch(() => {});
      }
    };
    setSound(soundOn);
    const wakeSound = () => {
      if (!audio && window.AudioContext) audio = new AudioContext();
      if (audio && audio.state === 'suspended') audio.resume();
      if (music && music.preload !== 'auto') { music.preload = 'auto'; music.load(); }
    };
    on(root, 'pointerdown', wakeSound, { passive: true });
    on(root, 'keydown', wakeSound);
    // White noise, made once, for the clicks below.
    let noise = null;
    const noiseBuffer = () => {
      if (noise) return noise;
      noise = audio.createBuffer(1, Math.floor(audio.sampleRate * 0.05), audio.sampleRate);
      const data = noise.getChannelData(0);
      for (let k = 0; k < data.length; k++) data[k] = Math.random() * 2 - 1;
      return noise;
    };
    // One short burst of noise, shaped: where it sits in pitch, how loud, how long.
    const tick = (at, pitch, level, length, q = 1.2) => {
      const source = audio.createBufferSource(); source.buffer = noiseBuffer();
      source.playbackRate.value = 0.85 + Math.random() * 0.3;
      const band = audio.createBiquadFilter(); band.type = 'bandpass'; band.frequency.value = pitch; band.Q.value = q;
      const gain = audio.createGain();
      gain.gain.setValueAtTime(level, at); gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
      source.connect(band).connect(gain).connect(audio.destination);
      source.start(at, Math.random() * 0.02, length + 0.01);
    };
    const soundReady = () => soundOn && audio && audio.state === 'running';
    // A wall switch: a small, dry click and its softer release.
    const click = () => {
      if (!soundReady()) return;
      const now = audio.currentTime;
      tick(now, 4200, 0.22, 0.012, 2);
      tick(now + 0.045, 3000, 0.08, 0.01, 2);
    };
    // The board's flaps: each flip a tiny clack; many together make the familiar rattle. Kept to one every 14ms.
    let lastClack = 0;
    const clack = () => {
      if (!soundReady()) return;
      const now = audio.currentTime;
      if (now - lastClack < 0.014) return;
      lastClack = now;
      tick(now, 2400 + Math.random() * 1600, 0.05 + Math.random() * 0.05, 0.018, 0.9);
      tick(now, 700 + Math.random() * 300, 0.03, 0.02, 1.5);
    };
    let fade = 0;
    const fadeMusic = (to, ms, then) => {
      if (!music) return;
      clearInterval(fade);
      const from = music.volume, t0 = performance.now();
      fade = setInterval(() => {
        const k = Math.min(1, (performance.now() - t0) / ms);
        music.volume = from + (to - from) * k;
        if (k === 1) { clearInterval(fade); if (then) then(); }
      }, 40);
    };
    const playMusic = () => {
      if (!music || !soundOn) return;
      music.volume = 0;
      cueMusic(MUSIC_START);
      music.play().then(() => fadeMusic(0.8, 250)).catch(() => soundButton && soundButton.classList.add('is-asking'));
    };
    const stopMusic = (ms = 900) => { if (music && !music.paused) fadeMusic(0, ms, () => music.pause()); };
    if (soundButton) on(soundButton, 'click', () => { wakeSound(); soundButton.classList.remove('is-asking'); setSound(!soundOn); });

    // A little touch on phones that can give one: Android through the vibration API, iPhone (iOS 18+) by flipping a
    // hidden switch, which the system answers with a tap. Only works inside a touch, so it is kept for the moments
    // the visitor sets off.
    const nudge = (pattern = 12) => {
      if (navigator.vibrate) { navigator.vibrate(pattern); return; }
      if (!/iP(hone|ad)/.test(navigator.userAgent)) return;
      const label = document.createElement('label'), input = document.createElement('input');
      input.type = 'checkbox'; input.setAttribute('switch', '');
      label.style.cssText = 'position:fixed;opacity:0;pointer-events:none;';
      label.append(input); document.body.append(label); label.click(); label.remove();
    };

    // The split-flap board: each cell runs through a few characters (and colours) before it lands, left to right,
    // row by row, rattling as it goes.
    const flaps = filmSlide ? [...filmSlide.querySelectorAll('.lh-board-row')].map(row => [...row.querySelectorAll('.lh-flap')]) : [];
    const SPIN = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789:!?'.split('').concat(['[r]', '[o]', '[y]', '[g]', '[b]', '[v]']);
    const setFlap = (cell, value) => {
      const colour = /^\[(.)\]$/.exec(value);
      cell.dataset.c = colour ? colour[1] : '';
      cell.firstChild.textContent = colour || value === ' ' ? '' : value;
    };
    // The board's own timers, so a replay can start over without stopping the evening.
    let flipCue = [];
    const flipLater = (fn, ms) => flipCue.push(setTimeout(fn, reduced ? Math.min(ms, 300) : ms));
    const flipStop = () => { flipCue.forEach(clearTimeout); flipCue = []; };
    const flipTo = lines => {
      flipStop();
      let last = 0;
      flaps.forEach((cells, r) => {
        const goal = cellsOf(lines[r] || '');
        cells.forEach((cell, k) => {
          const want = goal[k] || ' ';
          // Every cell turns (a coloured one has to come back to blank or a letter); letters spin longer.
          const turns = want === ' ' ? 2 + (k % 3) : 6 + ((k * 7 + r * 5) % 7);
          for (let n = 0; n <= turns; n++) {
            const at = k * 40 + r * 180 + n * 65;
            last = Math.max(last, at);
            flipLater(() => {
              setFlap(cell, n === turns ? want : SPIN[Math.floor(Math.random() * SPIN.length)]);
              cell.classList.remove('is-flip'); void cell.offsetWidth; cell.classList.add('is-flip');
              clack();
            }, at);
          }
        });
      });
      return last + 200;
    };
    // What the board shows when nothing is playing: colour, in diagonal bands.
    const COLOURS = ['r', 'o', 'y', 'g', 'b', 'v'];
    const idle = () => flaps.forEach((cells, r) => cells.forEach((cell, k) => setFlap(cell, `[${COLOURS[(k + r * 2) % 6]}]`)));

    // The light: a few times a second, the colours at seven places around the picture's edge (the corners, the top,
    // the sides) and its average, one for each lamp in the room.
    const ZONES = { tl: [0, 4, 0, 3], t: [5, 11, 0, 2], tr: [12, 16, 0, 3], l: [0, 3, 2, 6], r: [13, 16, 2, 6], bl: [0, 5, 5, 8], br: [11, 16, 5, 8], a: [0, 16, 0, 8] };
    const probe = document.createElement('canvas');
    probe.width = 16; probe.height = 8;
    const pen = probe.getContext('2d', { willReadFrequently: true });
    const hex = ([r, g, b]) => `#${[r, g, b].map(v => Math.round(v).toString(16).padStart(2, '0')).join('')}`;
    const mean = (data, x0, x1, y0, y1) => {
      const sum = [0, 0, 0]; let n = 0;
      for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const o = (y * 16 + x) * 4; sum[0] += data[o]; sum[1] += data[o + 1]; sum[2] += data[o + 2]; n++; }
      // Lift dark frames a little, so a dim scene still gives the room some colour.
      const lift = Math.min(2.4, Math.max(1, 100 / Math.max(1, Math.max(...sum) / n)));
      return sum.map(v => Math.min(255, (v / n) * lift));
    };
    const sample = now => {
      sampler = 0;
      if (!film || film.paused) return;
      if (now - lastSample > 90 && film.readyState >= 2) {
        lastSample = now;
        try {
          pen.drawImage(film, 0, 0, 16, 8);
          const { data } = pen.getImageData(0, 0, 16, 8);
          Object.entries(ZONES).forEach(([zone, box]) => { want[zone] = mean(data, ...box); });
          // The edges, piece by piece: sixteen along the top and the bottom, eight down each side.
          for (let k = 0; k < 16; k++) { edge.t[k] = mean(data, k, k + 1, 0, 2); edge.b[k] = mean(data, k, k + 1, 6, 8); }
          for (let k = 0; k < 8; k++) { edge.l[k] = mean(data, 0, 2, k, k + 1); edge.r[k] = mean(data, 14, 16, k, k + 1); }
        } catch { /* a frame that cannot be read: keep the last colours */ }
      }
      sampler = requestAnimationFrame(sample);
    };

    // The room's light, drawn rather than faked, on a small canvas behind everything (blurred and stretched to the
    // window by CSS). Like a TV's backlight: every piece of the screen's edge lights the wall right behind it in the
    // colour of that piece of the picture, so the glow hugs the screen and changes along it; the lights add up where
    // they overlap and fall off softly. Further out, the room's lamps take the colours of the corners and sides and
    // wash the walls more faintly. Colours ease towards each new sample; everything fades in and out with the film.
    const room = root.querySelector('.lh-lights canvas');
    const glass = room.getContext('2d');
    const screenEl = filmSlide && filmSlide.querySelector('.lh-screen');
    const SCALE = 8;
    const edge = { t: [], b: [], l: [], r: [] }, edgeShown = { t: [], b: [], l: [], r: [] };
    // The lamps in the room: where they stand (relative to the screen), how far they reach (screen widths), their
    // pool's shape.
    const LAMPS = { tl: [-0.12, -0.3, 0.6, 0.8, 1.6], tr: [1.12, -0.3, 0.6, 0.8, 1.6], l: [-0.24, 0.5, 0.6, 0.6, 1.9], r: [1.24, 0.5, 0.6, 0.6, 1.9], bl: [-0.1, 1.3, 0.5, 1.1, 0.9], br: [1.1, 1.3, 0.5, 1.1, 0.9] };
    const FALL = [[0, 1], [0.12, 0.62], [0.3, 0.3], [0.55, 0.11], [0.8, 0.03], [1, 0]];
    const want = {}, shown = {};
    let level = 0, painter = 0;
    const ease = (from, to) => (from || to).map((v, n) => v + (to[n] - v) * 0.14);
    // One light: at (cx, cy), reaching `rad`, stretched `sx` × `sy`, at strength `a`.
    const lamp = (c, cx, cy, rad, sx, sy, a) => {
      glass.save();
      glass.translate(cx, cy);
      glass.scale(sx, sy);
      const g = glass.createRadialGradient(0, 0, 0, 0, 0, rad);
      const rgb = c.map(Math.round).join(',');
      FALL.forEach(([at, k]) => g.addColorStop(at, `rgba(${rgb},${(k * a).toFixed(3)})`));
      glass.fillStyle = g;
      glass.fillRect(-rad, -rad, rad * 2, rad * 2);
      glass.restore();
    };
    const paint = () => {
      painter = 0;
      const lit = root.classList.contains('is-synced');
      level += ((lit ? 1 : 0) - level) * (lit ? 0.035 : 0.05);
      const w = Math.ceil(innerWidth / SCALE), h = Math.ceil(screenHeight() / SCALE);
      if (room.width !== w || room.height !== h) { room.width = w; room.height = h; }
      glass.globalCompositeOperation = 'source-over';
      glass.clearRect(0, 0, w, h);
      glass.globalCompositeOperation = 'lighter';
      const box = screenEl.getBoundingClientRect();
      const x = box.left / SCALE, y = box.top / SCALE, sw = box.width / SCALE, sh = box.height / SCALE;
      // The room's lamps, faint and far.
      Object.entries(LAMPS).forEach(([zone, [fx, fy, reach, sx, sy]]) => {
        if (!want[zone]) return;
        shown[zone] = ease(shown[zone], want[zone]);
        lamp(shown[zone], x + sw * fx, y + sh * fy, sw * reach, sx, sy, 0.42 * level);
      });
      // The backlight: a light behind each piece of the edge, a little inside it, spreading outwards.
      const r = sw / 16 * 2.4;
      ['t', 'b'].forEach(side => edge[side].forEach((c, k) => {
        const shownC = edgeShown[side][k] = ease(edgeShown[side][k], c);
        lamp(shownC, x + sw * (k + 0.5) / 16, side === 't' ? y + r * 0.2 : y + sh - r * 0.2, r, 1, 1.5, 0.7 * level);
      }));
      ['l', 'r'].forEach(side => edge[side].forEach((c, k) => {
        const shownC = edgeShown[side][k] = ease(edgeShown[side][k], c);
        lamp(shownC, side === 'l' ? x + r * 0.2 : x + sw - r * 0.2, y + sh * (k + 0.5) / 8, r * 1.05, 1.6, 1, 0.7 * level);
      }));
      if (lit || level > 0.004) painter = requestAnimationFrame(paint);
      else glass.clearRect(0, 0, w, h);
    };
    const glow = () => { if (!painter && !reduced) painter = requestAnimationFrame(paint); };

    // Bring the screen to just below the middle of the window, with room above it for the board.
    // Bring the screen to a height in the window (a share of it, for its middle). `grow` is how much will open up
    // above it (the board), so the scroll and the board's arrival end together, with the board clear of the header.
    const placeScreen = (at, grow = 0) => {
      const r = filmSlide.querySelector('.lh-screen').getBoundingClientRect();
      const top = grow ? filmSlide.querySelector('.lh-board').getBoundingClientRect().top : r.top;
      const head = header ? header.offsetHeight : 0;
      let dy = r.top + grow + r.height / 2 - innerHeight * at;
      if (top - dy < head + 16) dy = top - head - 16;
      if (Math.abs(dy) > 12) scrollTo({ top: scrollY + dy, behavior: reduced ? 'auto' : 'smooth' });
    };
    // The board: it comes down from above showing its colours, flips to the title, then settles back and dims so the
    // film has the room. Clicking it flips it again.
    const boardFace = filmSlide && filmSlide.querySelector('.lh-board-face');
    const flipBoard = then => {
      filmSlide.classList.remove('is-rested');
      idle();
      flipLater(() => {
        const t = flipTo(filmTab.board);
        flipLater(() => { filmSlide.classList.add('is-rested'); if (then) then(); }, t + 300);
      }, 700);
    };
    if (boardFace) on(boardFace, 'click', () => { if (filmSlide.classList.contains('has-board')) { nudge(10); flipBoard(); } });

    const sync = () => {
      showStep(2);
      root.classList.add('is-synced');
      filmSlide.classList.remove('is-ended');
      film.play().then(() => { if (!sampler) sampler = requestAnimationFrame(sample); glow(); }).catch(() => {});
      playMusic();
    };
    const titles = () => {
      showStep(1);
      idle();
      if (!filmSlide.classList.contains('has-board')) {
        placeScreen(0.56, boardFace.offsetHeight + 40);
        filmSlide.classList.add('has-board');
      }
      flipBoard(() => later(sync, 400));
    };
    const opening = (touched = false) => {
      hush();
      inShow = true;
      if (film.preload !== 'auto') { film.preload = 'auto'; film.load(); }
      film.pause();
      film.currentTime = 0;
      stopMusic(400);
      filmSlide.classList.remove('is-ended', 'has-board', 'is-rested');
      root.classList.remove('is-synced');
      root.classList.add('is-dark');
      showStep(0);
      click();
      if (touched) nudge(14);
      // First only the screen, in the middle; the board arrives with the title.
      placeScreen(0.47);
      later(titles, 2200);
    };
    const ending = () => {
      hush();
      showStep(3);
      film.pause();
      stopMusic(1600);
      if (sampler) { cancelAnimationFrame(sampler); sampler = 0; }
      root.classList.remove('is-synced');
      filmSlide.classList.add('is-ended');
      later(() => { click(); root.classList.remove('is-dark'); }, 2600);
    };
    const lightsOn = () => {
      hush();
      inShow = false;
      film.pause();
      stopMusic(500);
      if (sampler) { cancelAnimationFrame(sampler); sampler = 0; }
      root.classList.remove('is-dark', 'is-synced');
      filmSlide.classList.remove('is-ended', 'has-board', 'is-rested');
    };
    // Whether the slide was brought forward by a touch (a tab, an arrow, a swipe) or by scrolling.
    let touchedAt = 0;
    on(root.querySelector('.lh-about'), 'pointerup', () => { touchedAt = performance.now(); }, { capture: true });
    on(root.querySelector('.lh-about'), 'keydown', () => { touchedAt = performance.now(); }, { capture: true });
    function cinema() {
      if (!film) return;
      const live = stageOn && slides[current] === filmSlide;
      root.classList.toggle('is-cinema', live);
      if (live && !inShow) opening(performance.now() - touchedAt < 600);
      else if (!live && inShow) lightsOn();
    }
    if (filmSlide) on(filmSlide.querySelector('.lh-steps'), 'click', event => {
      const b = event.target.closest('[data-step-at]'); if (!b) return;
      const n = Number(b.dataset.stepAt);
      nudge(10);
      if (n === 0) opening(true);
      else if (n === 1) { hush(); film.pause(); stopMusic(400); root.classList.remove('is-synced'); root.classList.add('is-dark'); titles(); }
      else if (n === 2) { hush(); root.classList.add('is-dark'); sync(); }
      else ending();
    });

    // The deck. At rest it is an arc of cards, face down, with one turned up before it (the stylesheet's own places);
    // everything between is played here, with the same list of moves throughout, so a card swings along the arc
    // rather than cutting across it. A shuffle: the card goes back, the arc closes into a pile, the pile is cut and
    // riffled, spread again from left to right, and one is drawn. Left alone, a finger runs along the arc instead and
    // stops at a card. A card picked by hand comes straight out.
    const tn = root.querySelector('.lh-tn');
    const tnCard = tn && tn.querySelector('.lh-tn-card');
    const tnIn = tn && tn.querySelector('.lh-tn-in');
    const pickInfo = root.querySelector('.lh-pick-info');
    const slots = tn ? [...tn.querySelectorAll('.lh-tn-slot')] : [];
    const MID = (slots.length - 1) / 2;
    let step = 8; // degrees from one card in the arc to the next: the stylesheet's --step, read before each play
    let deckAt = '', deckSlot = -1, deckAuto = 0, deckHeld = false, deckBusy = false, deckGone = false, acts = [];
    const land = g => {
      deckAt = g.id;
      tnCard.href = `/home/games#${g.id}`;
      tnCard.setAttribute('aria-label', `${g.name}：去桌游页看看`);
      paint(tn, g.id);
      const fact = (dt, [a, b], unit) => `<div><dt>${dt}</dt><dd><b>${a === b ? a : `${a}–${b}`}</b> ${unit}</dd></div>`;
      pickInfo.innerHTML = `<h4 class="lh-cat-name"><b>${esc(g.name)}</b>${g.en && g.en !== g.name ? `<span>${esc(g.en)}</span>` : ''}</h4>
        <p class="lh-cat-line">${esc(g.line || g.pitch)}</p>
        <dl class="lh-cat-facts">${fact('人数', g.players, '人')}${fact('时长', g.time, '分钟')}<div><dt>难度</dt><dd>${esc(levelName(g))}</dd></div></dl>`;
    };
    const wait = ms => new Promise(done => setTimeout(done, ms));
    const act = (el, frames, duration, easing = 'ease', delay = 0) => {
      const a = el.animate(frames, { duration, easing, delay, fill: 'both' });
      acts.push(a);
      return a.finished.catch(() => {});
    };
    // Where a card is: `turn` degrees along the arc, `up` out of it (in card widths), then moved, tilted and sized.
    const pose = (turn, { x = 0, y = 0, up = 0, tilt = 0, size = .66 } = {}) => {
      const c = tnCard.offsetWidth, far = c * 1.75;
      return `translate(${x * c}px, ${(y - .3) * c + far}px) rotate(${turn}deg) translateY(${-far - up * c}px) rotate(${tilt}deg) scale(${size})`;
    };
    const faceUp = () => pose(0, { y: .36, size: 1 });
    const turnOf = k => (k - MID) * step;
    const piled = (k, more = {}) => pose(0, { y: .2, size: .82, ...more, up: k * .012 + (more.up || 0) });
    const frames = (n, at) => Array.from({ length: n + 1 }, (_, k) => ({ transform: at(k / n) }));
    const flip = deg => `perspective(1100px) rotateX(0deg) rotateY(${deg}deg)`;
    const inOut = t => (t < .5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2);
    const out3 = t => 1 - (1 - t) ** 3;
    const bump = d => Math.exp(-d * d * 1.1);
    const flick = () => { if (soundReady()) tick(audio.currentTime, 3800 + Math.random() * 1800, .05 + Math.random() * .03, .022, .8); };

    // The card turned up lifts, turns its back, and slides down into its place in the arc.
    async function putBack() {
      const turn = turnOf(deckSlot), side = Math.sign(turn) || 1;
      act(tnIn, [{ transform: flip(0) }, { transform: flip(side * 180) }], 430, 'cubic-bezier(.5, 0, .3, 1)');
      await act(tnCard, [{ transform: faceUp() }, { transform: pose(turn * .5, { y: .1, up: .42, size: .9 }), offset: .5 }, { transform: pose(turn, { up: .5 }) }], 400, 'cubic-bezier(.45, 0, .5, 1)');
      tnCard.classList.add('is-away');
      await act(tnCard, [{ transform: pose(turn, { up: .5 }) }, { transform: pose(turn) }], 180, 'cubic-bezier(.4, 0, .6, 1)');
      flick();
      // face down in its place it looks like the rest, so the place's own card takes over
      slots[deckSlot].classList.remove('is-drawn');
      tnCard.classList.add('is-hidden');
    }
    const gather = () => Promise.all(slots.map((slot, k) => act(slot, [
      { transform: pose(turnOf(k)) }, { transform: piled(k) },
    ], 300, 'cubic-bezier(.5, 0, .2, 1)', (MID - Math.abs(k - MID)) * 12)));
    // Cut in two, then let fall one from each side in turn, and squared up.
    async function riffle() {
      const side = k => (k % 2 ? 1 : -1);
      const apart = k => piled(k, { x: side(k) * .47, tilt: side(k) * 9, y: .16 });
      await Promise.all(slots.map((slot, k) => act(slot, [{ transform: piled(k) }, { transform: apart(k) }], 230, 'cubic-bezier(.3, 0, .2, 1)')));
      await Promise.all(slots.map((slot, k) => {
        setTimeout(flick, 80 + k * 34);
        return act(slot, [{ transform: apart(k) }, { transform: piled(k, { x: side(k) * .2, tilt: side(k) * 5, up: .16 }), offset: .5 }, { transform: piled(k) }], 210, 'cubic-bezier(.4, 0, .4, 1)', k * 34);
      }));
      clack();
      await Promise.all(slots.map((slot, k) => act(slot, [{ transform: piled(k) }, { transform: piled(k, { size: .86 }), offset: .45 }, { transform: piled(k) }], 160, 'ease-in-out')));
    }
    // Swept out from the left: the pile rides along the arc and leaves each card at its place.
    async function spread() {
      const first = turnOf(0), last = turnOf(slots.length - 1);
      await Promise.all(slots.map((slot, k) => act(slot, [{ transform: piled(k) }, { transform: pose(first, { up: k * .012 }) }], 210, 'cubic-bezier(.45, 0, .3, 1)')));
      tn.classList.remove('is-stacked');
      slots.forEach((_, k) => setTimeout(flick, 100 + k * 38));
      await Promise.all(slots.map((slot, k) => act(slot, frames(36, t => {
        const hand = first + (last + 20 - first) * inOut(t), rest = turnOf(k);
        const gone = (hand - rest) / step; // how far the hand has gone past it
        return pose(Math.min(hand, rest), { up: gone < 0 ? k * .012 : .13 * gone * Math.exp(1 - gone * 1.15) * Math.min(1, (1 - t) * 5) });
      }), 560, 'linear')));
    }
    // A finger runs along the arc, each card rising as it passes, goes a little too far, and comes back to its choice.
    async function browse(k) {
      const from = k < MID ? slots.length + 1 : -2, over = k + (k < MID ? -1.8 : 1.8);
      slots.forEach((_, j) => setTimeout(flick, 60 + j * 60));
      await Promise.all(slots.map((slot, j) => act(slot, frames(44, t => {
        const at = t < .62 ? from + (over - from) * inOut(t / .62) : over + (k - over) * inOut((t - .62) / .38);
        return pose(turnOf(j), { up: .24 * bump(j - at) * Math.min(1, t * 8) });
      }), 1180, 'linear')));
    }
    // The stars thrown off, in the card's own colour, and the ring that opens behind it.
    const light = [...(tn ? tn.querySelectorAll('.lh-tn-spark') : [])];
    const shine = () => {
      const c = tnCard.offsetWidth;
      act(tn.querySelector('.lh-tn-ring'), [{ opacity: 0, transform: 'scale(.92)' }, { opacity: .9, offset: .18 }, { opacity: 0, transform: 'scale(1.34)' }], 1100, 'cubic-bezier(.15, .6, .3, 1)', 330);
      act(tnCard.querySelector('.lh-tn-glint'), [{ transform: 'translateX(-130%) skewX(-18deg)' }, { transform: 'translateX(230%) skewX(-18deg)' }], 900, 'cubic-bezier(.4, 0, .3, 1)', 340);
      light.forEach((star, k) => {
        const a = (k + Math.random() * .7) / light.length * 2 * Math.PI, d = 1 + Math.random() * .6, big = .5 + Math.random() * .9;
        const at = (r, s, turn) => `translate(${Math.cos(a) * r * c}px, ${Math.sin(a) * r * c * 1.15}px) rotate(${turn}deg) scale(${s})`;
        act(star, [{ opacity: 0, transform: at(.45, 0, 0) }, { opacity: 1, transform: at(d * .8, big, 50), offset: .35 }, { opacity: 0, transform: at(d, 0, 120) }], 1000 + Math.random() * 700, 'cubic-bezier(.1, .7, .3, 1)', 280 + Math.random() * 140);
      });
    };
    // Drawn: it rises out of the arc (the others give way), swings round to the middle and is turned over.
    async function draw(g, k, ready, raised) {
      const turn = turnOf(k), side = Math.sign(turn) || 1;
      tnCard.style.setProperty('--k', k - MID);
      tnCard.style.setProperty('--z', k + 1);
      tnCard.classList.add('is-down', 'is-away');
      act(tnIn, [{ transform: flip(-side * 180) }, { transform: flip(-side * 180) }], 1);
      const others = slots.map((slot, j) => ({ slot, j, aside: j === k ? 0 : Math.sign(j - k) * 5 / Math.abs(j - k) }));
      deckSlot = k;
      slots.forEach((slot, j) => slot.classList.toggle('is-drawn', j === k));
      tnCard.classList.remove('is-hidden');
      others.forEach(({ slot, j, aside }) => act(slot, [{ transform: pose(turnOf(j), { up: raised ? .24 * bump(j - k) : 0 }) }, { transform: pose(turnOf(j) + aside) }], 300, 'cubic-bezier(.3, 0, .2, 1)'));
      flick();
      await Promise.all([ready, act(tnCard, [{ transform: pose(turn, { up: raised ? .24 : 0 }) }, { transform: pose(turn, { up: .52 }) }], 320, 'cubic-bezier(.3, 0, .3, 1)')]);
      if (deckGone) return;
      tnCard.querySelector('img').src = POSTER(g.id);
      tnCard.classList.remove('is-down', 'is-away');
      act(tnCard, [
        { transform: pose(turn, { up: .52 }), easing: 'cubic-bezier(.45, 0, .4, 1)' },
        { transform: pose(turn * .35, { y: .16, up: .16, size: 1.12 }), offset: .56, easing: 'cubic-bezier(.4, 0, .2, 1)' },
        { transform: faceUp() },
      ], 980, 'linear');
      const turned = act(tnIn, [
        { transform: flip(-side * 180), easing: 'cubic-bezier(.5, 0, .35, 1)' },
        { transform: flip(side * 14), offset: .66, easing: 'cubic-bezier(.4, 0, .4, 1)' },
        { transform: flip(-side * 4), offset: .85, easing: 'ease-in-out' },
        { transform: flip(0) },
      ], 1080, 'linear');
      await wait(400);
      if (deckGone) return;
      land(g);
      pickInfo.classList.remove('is-dealing');
      shine(); clack(); nudge(14);
      // as it lands, the arc closes again and the news runs outwards along it
      others.forEach(({ slot, j, aside }) => act(slot, [
        { transform: pose(turnOf(j) + aside) }, { transform: pose(turnOf(j) + aside * .3, { up: .1 }), offset: .45 }, { transform: pose(turnOf(j)) },
      ], 560, 'ease-in-out', Math.abs(j - k) * 45));
      await turned;
      await wait(900); // until the last of the light is gone
    }
    // how: 'riffle' (asked for, and the first time), 'browse' (by itself), or 'pick' with the card's place in the arc.
    async function shuffle(how, at, after = 0) {
      if (!tn || deckBusy || !games.length) return;
      let g;
      do g = games[Math.floor(Math.random() * games.length)]; while (games.length > 1 && g.id === deckAt);
      if (reduced || !tn.animate) { tnCard.querySelector('img').src = POSTER(g.id); land(g); tn.classList.remove('is-stacked'); tnCard.classList.remove('is-down', 'is-away', 'is-hidden'); return; }
      let k = at;
      while (!(k >= 0) || k === deckSlot) k = Math.floor(Math.random() * slots.length);
      deckBusy = true;
      step = parseFloat(getComputedStyle(tn).getPropertyValue('--step')) || 8;
      const before = acts; acts = [];
      tn.classList.add('is-playing'); pickInfo.classList.add('is-dealing');
      const pic = new Image(); pic.src = POSTER(g.id);
      const ready = Promise.race([(pic.decode ? pic.decode() : Promise.resolve()).catch(() => {}), wait(4000)]);
      before.forEach(a => a.cancel());
      const back = deckSlot >= 0 ? putBack() : Promise.resolve();
      await back;
      if (after) await wait(after);
      if (how === 'riffle' && !deckGone) { if (!tn.classList.contains('is-stacked')) await gather(); if (!deckGone) await riffle(); if (!deckGone) await spread(); }
      if (how === 'browse' && !deckGone) await browse(k);
      if (!deckGone) await draw(g, k, ready, how === 'browse');
      // everything is now where the stylesheet has it: let go of the moves
      acts.forEach(a => a.cancel()); acts = [];
      tn.classList.remove('is-playing');
      deckBusy = false;
    }
    function deckState() {
      if (!tn) return;
      const live = tn.closest('.lh-slide').classList.contains('is-live');
      clearInterval(deckAuto); deckAuto = 0;
      if (!live) return;
      if (!deckAt) shuffle('riffle', -1, 450); // once the slide has come to rest
      if (!reduced) deckAuto = setInterval(() => { if (!deckHeld && !document.hidden) shuffle('browse'); }, 11000);
    }
    if (tn) {
      on(tn, 'pointerenter', event => { if (event.pointerType !== 'touch') deckHeld = true; });
      on(tn, 'pointerleave', () => { deckHeld = false; });
      on(root.querySelector('.lh-shuffle'), 'click', () => { nudge(10); shuffle('riffle'); deckState(); });
      on(tn, 'click', event => {
        const slot = event.target.closest('.lh-tn-slot');
        if (slot && tn.closest('.lh-slide').classList.contains('is-current')) { nudge(10); shuffle('pick', Number(slot.dataset.slot)); deckState(); }
      });
      // Under the mouse the card turned up leans towards it, and the light moves over its face.
      on(tnCard, 'pointermove', event => {
        if (event.pointerType === 'touch' || reduced) return;
        const r = tnCard.getBoundingClientRect(), x = clamp((event.clientX - r.left) / r.width, 0, 1), y = clamp((event.clientY - r.top) / r.height, 0, 1);
        tnCard.style.setProperty('--ry', `${((x - .5) * 22).toFixed(1)}deg`);
        tnCard.style.setProperty('--rx', `${((.5 - y) * 16).toFixed(1)}deg`);
        tnCard.style.setProperty('--gx', `${(x * 100).toFixed(0)}%`);
        tnCard.style.setProperty('--gy', `${(y * 100).toFixed(0)}%`);
      });
      on(tnCard, 'pointerleave', () => { tnCard.style.setProperty('--ry', '0deg'); tnCard.style.setProperty('--rx', '0deg'); });
    }

    return {
      cover, measure, place, go, coverTones,
      stop() {
        if (frame) cancelAnimationFrame(frame);
        seenCover.disconnect(); seenStage.disconnect();
        if (sampler) cancelAnimationFrame(sampler);
        clearTimeout(arriving);
        clearTimeout(fanTimer); clearInterval(fanTurn);
        clearInterval(deckAuto); deckGone = true; acts.forEach(a => a.cancel());
        if (painter) cancelAnimationFrame(painter);
        hush();
        if (music) music.pause();
        root.classList.remove('is-cinema', 'is-dark', 'is-synced');
        if (film) film.pause();
      },
    };
  })();

  // ---- 桌游 ----
  const gameDialog = root.querySelector('.lh-game');
  const gameById = id => games.find(g => g.id === id);
  const openGame = id => {
    const g = gameById(id); if (!g || !gameDialog) return;
    const inner = gameDialog.querySelector('.lh-game-inner');
    inner.classList.remove('is-sheets');
    inner.innerHTML = gameCard(g);
    gameDialog.showModal();
    gameDialog.scrollTop = 0;
  };
  if (gameDialog) {
    on(gameDialog.querySelector('.lh-game-close'), 'click', () => gameDialog.close());
    on(gameDialog, 'click', event => { if (event.target === gameDialog) gameDialog.close(); });
  }
  on(root, 'click', event => {
    const card = event.target.closest('[data-game]');
    if (card && card.dataset.game) openGame(card.dataset.game);
  });
  // The hand of ten: the card pointed at (or focused) is lifted, and its name, line and facts show beside the words;
  // the room takes its colours.
  const play = root.querySelector('.lh-play');
  if (play) {
    const now = play.querySelector('.lh-play-now');
    const info = play.querySelector('.lh-play-info');
    const cards = [...play.querySelectorAll('.lh-hand-card')];
    let nowId = '';
    const showNow = card => {
      const id = card.dataset.id, g = gameById(id);
      if (!g || id === nowId) return;
      nowId = id;
      paint(play, id);
      cards.forEach(c => c.closest('li').classList.toggle('is-now', c === card));
      now.innerHTML = `<div class="lh-play-now-in"><span>${two(cards.indexOf(card) + 1)} / ${two(cards.length)}</span><b>${esc(g.name)}</b><em>${esc(g.line || g.pitch)}</em><small>${esc(factsOf(g))}</small>${(g.style || []).length ? `<ul class="lh-play-tags">${g.style.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}</div>`;
      if (info) {
        const svg = info.querySelector('.lh-pi-radar');
        if (svg && g.stats) morphRadar(svg, g);
        else { info.innerHTML = infoOf(g); const fresh = info.querySelector('.lh-pi-radar'); if (fresh) morphRadar(fresh, g); }
      }
    };
    cards.forEach(card => { on(card, 'pointerenter', () => showNow(card)); on(card, 'focus', () => showNow(card)); });
    if (cards[0]) showNow(cards[0]);
    const hand = play.querySelector('.lh-hand');
    let held = false;
    on(hand, 'pointerenter', () => { held = true; });
    on(hand, 'pointerleave', () => { held = false; });
    const wide = matchMedia('(hover: hover) and (min-width: 761px)');
    if (!reduced && cards.length > 1) every(() => {
      if (held || document.hidden || !wide.matches) return;
      const r = play.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      const k = cards.findIndex(c => c.dataset.id === nowId);
      showNow(cards[(k + 1) % cards.length]);
    }, 4200);
  }
  // The showcase: the billboard moves on by itself (when its progress line under the current dot fills; pointing at
  // the billboard, or scrolling it out of sight, holds it), the rows scroll sideways a screen at a time, and choosing
  // how many are playing hides what doesn't fit everywhere, and starts the billboard over on what does.
  const showcase = root.querySelector('.lh-games.is-full');
  let seenBill = null;
  if (showcase) {
    const bill = showcase.querySelector('.lh-bill');
    const billArt = bill.querySelector('.lh-bill-box');
    const billText = bill.querySelector('.lh-bill-copy');
    const dots = bill.querySelector('.lh-bill-dots');
    const heroAll = (c.games.hero || []).map(gameById).filter(Boolean);
    const cards = [...showcase.querySelectorAll('li[data-fits]')];
    let seats = 'all', pool = heroAll, billAt = 0, swap = 0;
    const billTo = (k, now = false) => {
      if (!pool.length) return;
      billAt = (k + pool.length) % pool.length;
      const g = pool[billAt];
      bill.style.setProperty('--tone', g.tone || '#15161d');
      const no = bill.querySelector('.lh-bill-no');
      if (no) no.textContent = `${String(billAt + 1).padStart(2, '0')} / ${String(pool.length).padStart(2, '0')}`;
      dots.querySelectorAll('[data-bill]').forEach((d, j) => {
        d.classList.toggle('is-on', j === billAt);
        d.setAttribute('aria-pressed', String(j === billAt));
        const bar = d.querySelector('i'); bar.style.animation = 'none'; void bar.offsetWidth; bar.style.animation = '';
      });
      if (billArt.dataset.game === g.id && !now) return;
      billArt.dataset.game = g.id;
      const old = billArt.querySelector('picture');
      billArt.insertAdjacentHTML('beforeend', billPic(g));
      if (old) { old.classList.add('is-leaving'); setTimeout(() => old.remove(), 900); }
      clearTimeout(swap);
      billText.classList.add('is-out');
      swap = setTimeout(() => { billText.innerHTML = billCopy(g); billText.classList.remove('is-out'); }, reduced ? 0 : 260);
    };
    on(dots, 'click', event => { const d = event.target.closest('[data-bill]'); if (d) billTo(Number(d.dataset.bill)); });
    on(dots, 'animationend', event => { if (event.target.closest('.is-on') && !reduced) billTo(billAt + 1); });
    on(bill, 'pointerenter', event => { if (event.pointerType !== 'touch') bill.classList.add('is-held'); });
    on(bill, 'pointerleave', () => bill.classList.remove('is-held'));
    seenBill = new IntersectionObserver(([e]) => bill.classList.toggle('is-away', !e.isIntersecting), { threshold: 0.3 });
    seenBill.observe(bill);

    const seat = k => {
      seats = k;
      showcase.querySelectorAll('[data-players]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.players === k)));
      cards.forEach(li => { const fit = li.dataset.fits.split(' ').includes(k); li.classList.toggle('is-off', !fit); });
      showcase.querySelectorAll('.lh-rail').forEach(r => { r.hidden = !r.querySelector('li:not(.is-off)'); railArrows(r); });
      const all = showcase.querySelector('.lh-all-count');
      if (all) all.textContent = cards.filter(li => li.closest('.lh-shelf') && !li.classList.contains('is-off')).length;
      const fitting = heroAll.filter(g => fits(g, k));
      pool = fitting.length ? fitting : games.filter(g => fits(g, k)).slice(0, 6);
      dots.innerHTML = billDots(pool);
      billTo(0, true);
    };
    on(showcase.querySelector('.lh-seats'), 'click', event => { const b = event.target.closest('[data-players]'); if (b && b.dataset.players !== seats) seat(b.dataset.players); });

    // Rows: the arrows step a screen at a time and fade out at either end.
    const railArrows = r => {
      const track = r.querySelector('.lh-rail-track'); if (!track) return;
      const [back, ahead] = r.querySelectorAll('[data-scroll]');
      back.disabled = track.scrollLeft < 8;
      ahead.disabled = track.scrollLeft + track.clientWidth > track.scrollWidth - 8;
    };
    showcase.querySelectorAll('.lh-rail-track').forEach(track => on(track, 'scroll', () => railArrows(track.closest('.lh-rail')), { passive: true }));
    on(showcase, 'click', event => {
      const b = event.target.closest('[data-scroll]'); if (!b) return;
      const track = b.closest('.lh-rail').querySelector('.lh-rail-track');
      track.scrollBy({ left: Number(b.dataset.scroll) * track.clientWidth * 0.86, behavior: reduced ? 'auto' : 'smooth' });
    });
    // The full wall: a soft light follows the pointer across it. The light is drawn on the whole games page, not
    // inside the wall, so near the wall's top it spills over into the row above instead of stopping at an edge.
    const wall = showcase.querySelector('.lh-all');
    if (wall && matchMedia('(hover: hover)').matches) {
      on(wall, 'pointermove', event => {
        const r = showcase.getBoundingClientRect();
        showcase.style.setProperty('--mx', `${event.clientX - r.left}px`);
        showcase.style.setProperty('--my', `${event.clientY - r.top}px`);
        showcase.classList.add('is-lit');
      }, { passive: true });
      on(wall, 'pointerleave', () => showcase.classList.remove('is-lit'));
    }
    seat('all');
  }
  if (gameDialog) on(gameDialog, 'click', event => {
    const inner = gameDialog.querySelector('.lh-game-inner');
    const sheets = inner.querySelector('.lh-sheets');
    if (!sheets) return;
    if (event.target.closest('.lh-sheets-open')) { inner.classList.add('is-sheets'); sheets.hidden = false; gameDialog.scrollTop = 0; }
    else if (event.target.closest('.lh-sheets-back')) { inner.classList.remove('is-sheets'); sheets.hidden = true; gameDialog.scrollTop = 0; }
  });
  // ---- Collection: a grid of cells, packed ----
  const gallery = root.querySelector('.lh-gallery');
  const shots = gallery ? [...gallery.querySelectorAll('.lh-shot')] : [];
  const more = root.querySelector('.lh-col-more');
  const filters = [...root.querySelectorAll('[data-filter]')];
  // On the 家居 page the waterfall is cut off at about a screen and a half and fades out, with 查看更多 to open the
  // rest in place; on the collection's own page it all shows.
  let kind = filters.length ? filters[0].dataset.filter : 'all', expanded = !!root.dataset.sub;
  // Each piece's size and order come from collection.json (arranged on admin.html); gallery-pack.js lays them out.
  const pieces = new Map(shots.map(el => {
    const item = items[Number(el.dataset.item)];
    const [w, h] = photoSizes[item.photos[0]] || [3, 4];
    return [el, { item, ratio: w / h }];
  }));
  const arrange = () => {
    if (!gallery) return;
    const width = gallery.clientWidth;
    const shown = shots.filter(el => kind === 'all' || el.dataset.sort === kind);
    const { spots, height } = layout(shown.map(el => pieces.get(el)), width);
    shots.forEach(el => { el.hidden = !shown.includes(el); });
    shown.forEach(el => {
      const { x, y, w, h } = spots.get(pieces.get(el));
      Object.assign(el.style, { left: `${x}px`, top: `${y}px`, width: `${w}px`, height: `${h}px` });
      el.style.setProperty('--d', Math.round(x / Math.max(1, width) * 6));
    });
    const cut = Math.round(Math.max(innerHeight * 1.5, 900));
    const clipped = !expanded && height > cut * 1.15;
    gallery.style.height = `${clipped ? cut : height}px`;
    gallery.classList.toggle('is-clipped', clipped);
    if (more) {
      more.hidden = !clipped;
      const b = more.querySelector('b'); if (b) b.textContent = shown.length;
    }
  };
  if (more) on(more.querySelector('button'), 'click', () => { expanded = true; arrange(); });
  const load = el => el.querySelectorAll('img[data-src]').forEach(view => {
    if (view.dataset.srcset) { view.srcset = view.dataset.srcset; view.removeAttribute('data-srcset'); }
    view.src = view.dataset.src; view.removeAttribute('data-src');
  });
  // photos start loading a screen before they come into view, and show (the reveal) once they are in it
  const near = new IntersectionObserver(entries => entries.forEach(e => {
    if (!e.isIntersecting || e.target.hidden) return;
    const first = e.target.querySelector('img.is-first[data-src]'); if (first) load({ querySelectorAll: () => [first] });
    near.unobserve(e.target);
  }), { rootMargin: '100% 0px' });
  const reveal = new IntersectionObserver(entries => entries.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('is-in');
    load(e.target);
    reveal.unobserve(e.target);
  }), { rootMargin: '0px 0px -8% 0px' });
  // only once the wall is laid out, so each piece is watched where it really is
  requestAnimationFrame(() => shots.forEach(el => { near.observe(el); reveal.observe(el); }));
  on(root.querySelector('.lh-filters'), 'click', event => {
    const button = event.target.closest('[data-filter]'); if (!button) return;
    kind = button.dataset.filter; expanded = !!root.dataset.sub; // the collection's own page always shows it all
    filters.forEach(f => f.setAttribute('aria-pressed', String(f === button)));
    shots.forEach(el => { el.classList.remove('is-in'); reveal.unobserve(el); });
    arrange();
    requestAnimationFrame(() => shots.forEach(el => { if (!el.hidden) { near.observe(el); reveal.observe(el); } }));
  });
  on(gallery, 'click', event => {
    const el = event.target.closest('.lh-shot'); if (!el) return;
    // its own photos first, then on through the rest of the wall as it is shown (the same kind), in order
    const run = [];
    let start = 0;
    const shown = shots.filter(s => !s.hidden);
    shown.forEach((s, n) => {
      const set = itemPhotos(items[Number(s.dataset.item)]);
      if (s === el) start = run.length + Number(el.dataset.view || 0);
      set.forEach((entry, k) => run.push({ ...entry, k, of: set.length, n: n + 1, total: shown.length }));
    });
    show(run, start);
  });
  // A piece with several views dissolves from one to the next while it is on screen, each at its own pace.
  const onScreen = new Set();
  const watch = new IntersectionObserver(entries => entries.forEach(e => (e.isIntersecting ? onScreen.add(e.target) : onScreen.delete(e.target))), { threshold: 0.4 });
  shots.forEach(el => { if (el.querySelector('.lh-dots') && !el.hasAttribute('data-still')) watch.observe(el); });
  if (!reduced) {
    let tick = 0;
    every(() => {
      tick += 1;
      onScreen.forEach(el => {
        if (el.hidden || (tick + Number(el.dataset.item)) % 5) return;
        const views = [...el.querySelectorAll('.lh-shot-frame img')];
        if (views.some(v => !v.complete || !v.naturalWidth)) return;
        const now = Number(el.dataset.view || 0), next = (now + 1) % views.length;
        views[now].classList.remove('is-on'); views[next].classList.add('is-on');
        el.querySelectorAll('.lh-dots i').forEach((d, k) => d.classList.toggle('is-on', k === next));
        el.dataset.view = next;
      });
    }, 1000);
  }

  // ---- Which photo is in view sets the light ----
  function look() {
    if (about && about.cover.getBoundingClientRect().bottom > innerHeight * 0.5) return;
    const mid = innerHeight / 2;
    let best = null, gap = Infinity;
    root.querySelectorAll('.lh-slide.is-current [data-tone], .lh-shot.is-in:not([hidden])').forEach(el => {
      const r = el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      const d = Math.abs(r.top + r.height / 2 - mid);
      if (d < gap) { gap = d; best = el; }
    });
    if (best) tint(best.dataset.tone);
  }
  let pending = 0;
  on(window, 'scroll', () => { if (!pending) pending = requestAnimationFrame(() => { pending = 0; look(); }); }, { passive: true });
  // Whenever the page changes width (a turned phone, a resized window): lay out again.
  let width = root.clientWidth;
  const resized = new ResizeObserver(() => {
    setHead(); if (about) { about.measure(); about.place(); }
    if (root.clientWidth !== width) { width = root.clientWidth; arrange(); }
  });
  resized.observe(root);

  // Headings and the slides come in as they reach the screen.
  const seen = new IntersectionObserver(entries => entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in'); seen.unobserve(e.target); } }), { rootMargin: '0px 0px -6% 0px' });
  root.querySelectorAll('.lh-heading, .lh-tabs, .lh-bill, .lh-rail, .lh-ten, .lh-play').forEach(el => seen.observe(el));

  // In-page links (the cover's buttons, a slide's link) glide.
  on(root, 'click', event => {
    const link = event.target.closest('a[href^="#"]'); if (!link || event.defaultPrevented) return;
    const target = root.querySelector(link.hash); if (!target) return;
    event.preventDefault();
    scrollTo({ top: target.getBoundingClientRect().top + scrollY - 20, behavior: reduced ? 'auto' : 'smooth' });
  });

  arrange();
  if (about) {
    about.go(0);
    tint(about.coverTones[0]);
    if (document.fonts) document.fonts.ready.then(() => { if (root.isConnected) { about.place(); about.measure(); } });
  }

  return () => {
    controller.abort();
    timers.forEach(clearInterval);
    if (pending) cancelAnimationFrame(pending);
    [reveal, watch, seen, resized, seenBill].forEach(o => o && o.disconnect());
    if (about) about.stop();
    if (viewer.open) viewer.close();
  };
}
