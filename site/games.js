// 桌游 (/home/games): the board-game collection as an exhibition. The design language is the play-editions study
// (site/experiments/play-editions): magazine type on the left (TRUST / YOUR in a tight sans, INSTINCT. in a serif
// italic), the game's whole poster on the right in a hairline frame, its name as a huge quiet word behind, and an
// accent colour that follows the game. What the house page knew stays: tonight's few picks to turn through, the ten
// opened most, how many are playing, the whole shelf, each game's rules in short and its real rule sheets.
//
// Posters: the quiet editions only (site/tools/posters.py makes assets/games/poster/ and posters.json from them). A
// game whose poster is not drawn yet stands in with its box on its own colour, under its name.

import { GAME_SHORT } from './board.js';

const esc = (value = '') => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const span = ([a, b], unit) => `${a === b ? a : `${a}–${b}`} ${unit}`;
const fits = (g, k) => k === 'all' || (k === '2' ? g.players[0] <= 2 : k === '4' ? g.players[0] <= 5 && g.players[1] >= 3 : g.players[1] >= 6);
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// One line in English for each game, over its rules (the way the study's "ONE MORE. OR NO MORE." reads).
const TAGLINE = {
  '9upper': 'BLUFF WITH A STRAIGHT FACE.', avalon: 'KNOW WHO TO TRUST.', catwar3: 'NINE LIVES, ONE TABLE.',
  cheesethief: 'WHO TOOK THE CHEESE?', coerceo: 'SURROUND, THEN SEIZE.', coup: 'LIE WITH CONFIDENCE.',
  dnup: 'CHANGE YOUR PERSPECTIVE.', flip7: 'ONE MORE. OR NO MORE.', haini: "DON'T SAY IT.",
  infinitygauntlet: 'ONE SNAP AWAY.', loveletter: 'SIXTEEN CARDS, ONE HEART.', ludo: 'ROLL A SIX TO LEAVE.',
  magicalathlete: 'THE RACE IS RIGGED.', mascarade: 'WHO ARE YOU NOW?', memewar: 'FIGHT WITH A FACE.',
  mogelmotte: "CHEAT. DON'T GET CAUGHT.", orangutan: 'LOVE IS A GAMBLE.', quest: 'THE QUEST NEEDS LIARS.',
  quoridorpac: 'BUILD THE MAZE.', roachroyal: 'IS IT REALLY A ROACH?', saboteur: 'ONE OF US DIGS WRONG.',
  sanguosha: 'THREE KINGDOMS, ONE WINNER.', sanguoshadoudizhu: 'TWO AGAINST THE LANDLORD.', sanguoshaduijue: 'ONE ON ONE.',
  shenmadongxi: 'WHAT IS IT?', steps: 'ONE STEP HIGHER.', tickettoride: 'CLAIM THE ROUTE.', unonomercy: 'NO MERCY. NONE.',
  werewolf: 'SURVIVE THE NIGHT.', wingspan: 'A HOME FOR BIRDS.',
};

// A game's two colours: from its poster where there is one, else made from the colour its box was photographed on.
function hsl(hex) {
  const n = parseInt(hex.slice(1), 16), r = (n >> 16 & 255) / 255, g = (n >> 8 & 255) / 255, b = (n & 255) / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2, d = max - min;
  const s = d ? d / (1 - Math.abs(2 * l - 1)) : 0;
  const h = !d ? 0 : max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [Math.round((h * 60 + 360) % 360), s, l];
}
const coloursOf = (g, posters) => {
  const p = posters[g.id];
  if (p) return { accent: p.accent, ambient: p.ambient };
  const [h, s] = hsl(g.tone || '#2a2d33');
  return { accent: `hsl(${h} ${Math.round(Math.max(s, .5) * 100)}% 68%)`, ambient: `hsl(${h} ${Math.round(Math.min(s, .35) * 100)}% 13%)` };
};
const vars = (g, posters) => { const c = coloursOf(g, posters); return `--accent:${c.accent};--ambient:${c.ambient}`; };

// The poster, or its stand-in: the box on its colour, the name under it, and a note that the poster is coming.
const poster = (g, posters, size = '') => posters[g.id]
  ? `<img src="/assets/games/poster/${g.id}${size}.webp" alt="${esc(g.name)} 海报" width="${posters[g.id].w}" height="${posters[g.id].h}" decoding="async"${size ? ' loading="lazy"' : ''}>`
  : `<span class="gx-standin" aria-label="${esc(g.name)}（海报绘制中）"><img src="/assets/games/${g.id}.webp" alt="" decoding="async" loading="lazy"><b>${esc(g.name)}</b><small>${esc(g.en)}</small><em>POSTER IN PROGRESS</em></span>`;

// How hard a game is to pick up, in the page's own words (games.levels in collection.json).
let LEVELS = { 1: '轻松', 2: '要动点脑', 3: '烧脑' };
const level = g => LEVELS[g.level] || '';
const facts = g => [span(g.players, '人'), span(g.time, '分钟'), level(g)].filter(Boolean).join(' · ');
const tagsOf = (g, cls) => ((g.style || []).length ? `<span class="${cls}">${g.style.map(t => `<i>${esc(t)}</i>`).join('')}</span>` : '');
const lineOf = g => g.line || g.pitch;
// The big quiet word behind the poster: the English name when it is short, else the board's short name.
const word = g => (g.en.length <= 9 ? g.en : (GAME_SHORT[g.id] || g.en.split(' ')[0]).toLowerCase().replace(/(^|[\s-])\w/g, m => m.toUpperCase()));
// The picks to turn through on the stage: tonight's few, then (if they are fewer than six) the first with a poster.
const picksOf = (g, posters) => [...(g.hero || []).map(id => g.items.find(item => item.id === id)).filter(Boolean), ...g.items.filter(item => posters[item.id])]
  .filter((item, k, all) => all.indexOf(item) === k).slice(0, 6);
const pickButton = (item, on) => `<button type="button" data-pick="${item.id}" aria-pressed="${on}"><span class="gx-sel-name">${esc(item.name)}</span><span>${span(item.players, '人')}</span><i></i></button>`;
const category = g => (g.style || []).join(' / ');
// The round ＋ on a poster that puts the game into the shuffle (or takes it out).
const pickToggle = item => `<button type="button" class="gx-pickme" data-shuffle="${item.id}" aria-pressed="false" aria-label="把 ${esc(item.name)} 放进洗牌" style="${vars(item, {})}" data-colours="${item.id}"></button>`;
// The shelf's orders: as kept, shortest first, easiest first (ties keep the kept order).
const two = n => String(n).padStart(2, '0');
// a few short words in the page's own type
// Five things about a game, 1–5 each (stats in collection.json, axes from games.axes), drawn as a pentagon; how
// long it takes is written under it.
let AXES = [['easy', '上手'], ['brain', '烧脑'], ['fun', '欢乐'], ['depth', '深度'], ['talk', '互动']];
const radar = g => {
  const st = g.stats;
  if (!st) return '';
  const at = (k, v) => { const a = -Math.PI / 2 + k * 2 * Math.PI / AXES.length; return [Math.cos(a) * v * 20, Math.sin(a) * v * 20]; };
  const pts = f => AXES.map((ax, k) => at(k, f(ax)).map(n => n.toFixed(1)).join(',')).join(' ');
  const said = AXES.map(([key, cn]) => `${cn} ${st[key] || 0}`).join('、');
  return `<figure class="gx-radar"><svg viewBox="-172 -132 344 262" role="img" aria-label="${esc(g.name)}：${said}（满分 5）">
      ${[1, 2, 3, 4, 5].map(v => `<polygon class="gx-radar-ring${v === 5 ? ' is-out' : ''}" points="${pts(() => v)}"/>`).join('')}
      ${AXES.map((_, k) => { const [x, y] = at(k, 5); return `<line class="gx-radar-axis" x1="0" y1="0" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}"/>`; }).join('')}
      <polygon class="gx-radar-shape" points="${pts(([key]) => Math.max(.35, st[key] || 0))}"/>
      ${AXES.map(([key], k) => { const [x, y] = at(k, Math.max(.35, st[key] || 0)); return `<circle class="gx-radar-dot" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.2"/>`; }).join('')}
      ${AXES.map(([key, cn], k) => { const [x, y] = at(k, 6.25); return `<text class="gx-radar-label" x="${x.toFixed(1)}" y="${(y + 4).toFixed(1)}" text-anchor="${Math.abs(x) < 4 ? 'middle' : x > 0 ? 'start' : 'end'}">${esc(cn)}<tspan dx="5">${st[key] || 0}</tspan></text>`; }).join('')}
    </svg><figcaption>时长 <b>${span(g.time, '分钟')}</b><i></i>${span(g.players, '人')}</figcaption></figure>`;
};
const BACK = '<i>TRUST<br>YOUR<br><em>INSTINCT.</em></i>';
const SORTS = [['shelf', '默认'], ['time', '时长'], ['level', '难度']];
const sortKey = { shelf: () => 0, time: g => g.time[0] * 1000 + g.time[1], level: g => (g.level || 2) * 1e6 + g.time[0] * 1000 + g.time[1] };

export function gamesPage(c) {
  const g = c.games, items = g.items, byId = Object.fromEntries(items.map(item => [item.id, item]));
  if (g.levels) LEVELS = Object.fromEntries(g.levels);
  if (g.axes) AXES = g.axes;
  const hero = (g.hero || []).map(id => byId[id]).filter(Boolean);
  const top = ((g.rails || []).find(r => r.top) || { ids: [] }).ids.map(id => byId[id]).filter(Boolean).slice(0, 10);
  const counts = Object.fromEntries(g.filters.map(([k]) => [k, items.filter(item => fits(item, k)).length]));
  const first = hero[0] || items[0];
  // the numbers of the whole cupboard
  const lo = (k, i) => Math.min(...items.map(x => x[k][i])), hi = (k, i) => Math.max(...items.map(x => x[k][i]));
  const byLevel = [1, 2, 3].map(v => items.filter(x => (x.level || 2) === v));
  // today's box: a different one each day, never the one on the stage
  const day = Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5);
  const others = items.filter(x => x !== first), today = others[day % others.length] || first, now = new Date();
  const card = (item, k) => `<li data-id="${item.id}" data-at="${k}" data-fits="${g.filters.map(([f]) => (fits(item, f) ? f : '')).filter(Boolean).join(' ')}">
        <button type="button" class="gx-card" data-open="${item.id}" style="${vars(item, {})}" data-colours="${item.id}">
          <span class="gx-card-pic"><span class="gx-props" data-props="${item.id}" aria-hidden="true"></span><span class="gx-card-art" data-poster="${item.id}" data-size="-s"></span><span class="gx-card-tag" aria-hidden="true">${esc(TAGLINE[item.id] || String(item.en || '').toUpperCase())}</span></span>
          <span class="gx-card-title"><b>${esc(item.name)}</b><span>${esc(lineOf(item))}</span><small>${facts(item)}</small>${tagsOf(item, 'gx-card-tags')}</span>
        </button>${pickToggle(item)}</li>`;
  return `<div class="gx" style="${vars(first, {})}">
    <nav class="gx-mast" aria-label="桌游藏馆">
      <a class="gx-back" href="/home"><span aria-hidden="true">←</span> ${esc(c.name)}</a>
      <span class="gx-label">藏馆 / 桌游</span>
      <a class="gx-link gx-link-score" href="/home/board#score">计分版 <span aria-hidden="true">→</span></a>
      <a class="gx-link" href="#gx-shelf">探索选集 <span aria-hidden="true">＋</span></a>
    </nav>

    <section class="gx-stage" aria-label="今晚推荐">
      <div class="gx-copy">
        <p class="gx-eyebrow"><span class="gx-line" aria-hidden="true"></span>PLAY IS A STATE OF MIND.</p>
        <h1 aria-label="Trust your instinct"><span>TRUST</span><span>YOUR</span><em>INSTINCT.</em></h1>
        <div class="gx-note"><span class="gx-rule" aria-hidden="true"></span><p>${esc(g.kicker)}。<br>还有一点，不讲道理的直觉。</p></div>
        <div class="gx-game">
          <span class="gx-wordmark" data-copy="name">${esc(first.name)}</span>
          <p data-copy="line">${esc(lineOf(first))}</p>
          <p class="gx-facts" data-copy="facts">${facts(first)}</p>
          <div class="gx-game-go">
            <button type="button" class="gx-text" data-rules>玩法速览 <span class="gx-plus" aria-hidden="true">＋</span></button>
            <button type="button" class="gx-text" data-shuffle-stage aria-pressed="false"><span data-shuffle-label>放进洗牌</span> <span class="gx-plus" aria-hidden="true">＋</span></button>
          </div>
        </div>
      </div>
      <div class="gx-art">
        <span class="gx-ambient" data-copy="word" aria-hidden="true">${esc(word(first))}</span>
        <div class="gx-hairline" aria-hidden="true"></div>
        <button type="button" class="gx-poster" data-full aria-label="看 ${esc(first.name)} 的完整海报"><span class="gx-poster-in" data-poster="${first.id}"></span><span class="gx-props" data-props="${first.id}" aria-hidden="true"></span></button>
        <div class="gx-caption"><span data-copy="category">${esc(category(first))}</span><span>ART MEETS PLAY</span></div>
        <span class="gx-side" aria-hidden="true">SELECTED FROM MY COLLECTION</span>
      </div>
      <div class="gx-bottom">
        <span class="gx-bottom-note">今晚推荐 · 把日常，交给一点不确定。</span>
        <div class="gx-selector" role="group" aria-label="今晚推荐的几盒">${hero.map(item => pickButton(item, item === first)).join('')}</div>
        <span class="gx-keys">← / → 切换游戏</span>
      </div>
    </section>

    <section class="gx-tally" aria-labelledby="gx-tally-title">
      <div class="gx-tally-in">
        <p class="gx-eyebrow"><span class="gx-line" aria-hidden="true"></span>THE CUPBOARD, IN NUMBERS</p>
        <div class="gx-tally-lead">
          <h2 class="gx-tally-big" id="gx-tally-title"><b>${items.length}</b><span>种不同的桌游，<br>等你来揭晓，胜者究竟是谁。</span></h2>
          <dl class="gx-tally-facts">
            <div><dt>几个人</dt><dd>${lo('players', 0)}<small>–</small>${hi('players', 1)}<small>人</small></dd></div>
            <div><dt>玩多久</dt><dd>${lo('time', 0)}<small>–</small>${hi('time', 1)}<small>分钟</small></dd></div>
            <div class="gx-tally-levels"><dt>多烧脑</dt><dd>${byLevel.map((list, k) => `<span style="--w:${list.length}"><i></i><b>${list.length}</b>${esc(LEVELS[k + 1] || '')}</span>`).join('')}</dd></div>
          </dl>
        </div>
        <article class="gx-today" style="${vars(today, {})}" data-colours="${today.id}" aria-labelledby="gx-today-title">
          <button type="button" class="gx-today-art" data-open="${today.id}" aria-label="${esc(today.name)}：看玩法"><span class="gx-props" data-props="${today.id}" aria-hidden="true"></span><span class="gx-card-art" data-poster="${today.id}" data-size="-s"></span></button>
          <div class="gx-today-copy">
            <p class="gx-today-when">今天的一盒 · ${now.getMonth() + 1} 月 ${now.getDate()} 日</p>
            <h3 id="gx-today-title">${esc(today.name)}</h3>
            <p class="gx-today-line">${esc(lineOf(today))}</p>
            <p class="gx-today-facts">${facts(today)}</p>
            <div class="gx-today-go">
              <button type="button" class="gx-text" data-open="${today.id}">玩法 <span class="gx-plus" aria-hidden="true">＋</span></button>
              <button type="button" class="gx-text gx-today-pick" data-shuffle="${today.id}" aria-pressed="false">放进洗牌 <span class="gx-plus" aria-hidden="true">＋</span></button>
            </div>
          </div>
        </article>
      </div>
      <div class="gx-marquee"><div class="gx-marquee-track">${[...items, ...items].map((item, k) => `<button type="button" class="gx-marquee-card" data-open="${item.id}" style="${vars(item, {})}" data-colours="${item.id}"${k >= items.length ? ' tabindex="-1" aria-hidden="true"' : ` aria-label="${esc(item.name)}：看玩法"`}><span class="gx-card-art" data-poster="${item.id}" data-size="-s"></span><em>${esc(item.name)}</em></button>`).join('')}</div></div>
    </section>

    ${top.length ? `<section class="gx-top gx-index" aria-labelledby="gx-top-title">
      <div class="gx-head"><p class="gx-eyebrow">MOST PLAYED AT HOME</p><h2 id="gx-top-title">家里最常开的十盒。</h2></div>
      <div class="gx-index-body">
        <div class="gx-index-art">
          <div class="gx-index-pics" aria-hidden="true">${top.map((item, k) => `<span class="gx-index-pic${k ? '' : ' is-on'}" data-pic="${item.id}" style="${vars(item, {})}" data-colours="${item.id}"><span class="gx-props" data-props="${item.id}" aria-hidden="true"></span><span class="gx-card-art" data-poster="${item.id}" data-size="-s"></span><em>${two(k + 1)}</em></span>`).join('')}</div>
          <div class="gx-index-radar" style="${vars(top[0], {})}" data-colours="${top[0].id}">${radar(top[0])}</div>
        </div>
        <ol class="gx-index-list">${top.map((item, k) => `<li class="${k ? '' : 'is-on'}" data-row="${item.id}" style="${vars(item, {})}" data-colours="${item.id}">
          <button type="button" class="gx-index-row" data-open="${item.id}">
            <b class="gx-index-no" aria-hidden="true">${two(k + 1)}</b>
            <span class="gx-index-thumb" data-poster="${item.id}" data-size="-s"></span>
            <span class="gx-index-name"><strong>${esc(item.name)}</strong><span class="gx-index-line">${esc(lineOf(item))}</span></span>
            <span class="gx-index-facts"><span>${span(item.players, '人')}</span><i></i><span>${span(item.time, '分钟')}</span></span>
            <i class="gx-index-go" aria-hidden="true">→</i>
          </button>${pickToggle(item)}</li>`).join('')}</ol>
      </div>
    </section>` : ''}

    <section class="gx-shelf" id="gx-shelf" aria-labelledby="gx-shelf-title">
      <div class="gx-head"><p class="gx-eyebrow">THE WHOLE SHELF · <b data-count>${items.length}</b></p><h2 id="gx-shelf-title">不同的选择，同样的心跳。</h2></div>
      <div class="gx-tools">
        <div class="gx-seats" role="group" aria-label="几个人玩（合适的排在前面）"><span>几个人玩</span>${g.filters.map(([k, label], i) => `<button type="button" data-seats="${k}" aria-pressed="${i ? 'false' : 'true'}">${esc(label)}<small>${counts[k]}</small><i></i></button>`).join('')}</div>
        <div class="gx-seats gx-sorts" role="group" aria-label="排序"><span>排序</span>${SORTS.map(([k, label], i) => `<button type="button" data-sort="${k}" aria-pressed="${i ? 'false' : 'true'}">${esc(label)}<i></i></button>`).join('')}</div>
      </div>
      <ul class="gx-grid">${items.map(card).join('')}<li class="gx-grid-break" hidden><span data-break></span></li></ul>
    </section>

    <section class="gx-coda" aria-labelledby="gx-coda-title">
      <div class="gx-coda-cards" aria-hidden="true">${[0, 1, 2, 3, 4].map(k => `<span class="gx-coda-card" style="--k:${k}">${BACK}</span>`).join('')}</div>
      <div class="gx-coda-copy">
        <p class="gx-eyebrow">STILL CAN'T DECIDE?</p>
        <h2 id="gx-coda-title">还是选不出来？</h2>
        <p class="gx-coda-say">扣过来，洗一洗，翻到哪盒玩哪盒。</p>
        <button type="button" class="gx-coda-go" data-shuffle-five><span data-five-label>随手抽五盒，洗一洗</span> <span aria-hidden="true">→</span></button>
      </div>
    </section>

    <footer class="gx-end"><a class="gx-back" href="/home"><span aria-hidden="true">←</span> ${esc(c.name)}</a><span>生活里，值得收藏的片刻。</span><button type="button" class="gx-text" data-top>回到顶部</button></footer>

    <dialog class="gx-rules" aria-labelledby="gx-rules-title">
      <button type="button" class="gx-close" aria-label="关闭玩法速览">×</button>
      <div class="gx-rules-art" data-poster=""></div>
      <div class="gx-rules-copy"></div>
    </dialog>
    <dialog class="gx-book" aria-labelledby="gx-book-title">
      <header class="gx-book-head"><button type="button" class="gx-book-back"><span aria-hidden="true">←</span> 返回</button><h2 id="gx-book-title"></h2><span class="gx-book-count" aria-hidden="true"></span><button type="button" class="gx-close" aria-label="关闭说明书">×</button></header>
      <div class="gx-book-pages" tabindex="-1" autofocus></div>
    </dialog>
    <dialog class="gx-full" aria-label="完整海报"><button type="button" class="gx-close" aria-label="关闭海报">×</button><div class="gx-full-art" data-poster=""></div></dialog>
    <div class="gx-tray" hidden>
      <span class="gx-tray-label">洗牌<b data-tray-n>0</b>盒</span>
      <span class="gx-tray-cards"></span>
      <button type="button" class="gx-tray-clear" data-shuffle-clear>清空</button>
      <button type="button" class="gx-tray-go" data-shuffle-go disabled>再选一盒</button>
    </div>
    <dialog class="gx-deck" aria-label="洗牌选游戏">
      <button type="button" class="gx-close" aria-label="关闭洗牌">×</button>
      <p class="gx-deck-say" aria-live="polite"></p>
      <div class="gx-deck-table" tabindex="-1" autofocus></div>
      <div class="gx-deck-tools"><button type="button" class="gx-text" data-deck-auto>替我挑一张 <span class="gx-plus" aria-hidden="true">→</span></button></div>
      <div class="gx-deck-result" tabindex="-1" hidden></div>
    </dialog>
    <span class="gx-sr" aria-live="polite"></span>
  </div>`;
}

// The rules, opened: what it is, the facts, the rules in short, and where kept, the real rule sheets.
const rulesCopy = (g, onStage, inShuffle) => `<div class="gx-rules-top"><div class="gx-rules-head"><p class="gx-eyebrow">${esc(TAGLINE[g.id] || 'A MOMENT TO LEARN')}</p>
      <h2 id="gx-rules-title">${esc(g.name)}<small>${esc(g.en)}</small></h2>
      <p class="gx-rules-pitch">${esc(lineOf(g))}</p>
      ${g.line && g.pitch ? `<p class="gx-rules-what">${esc(g.pitch)}</p>` : ''}
      <div class="gx-rules-facts"><span>${span(g.players, '人')}</span><span>${span(g.time, '分钟')}</span>${level(g) ? `<span>${esc(level(g))}</span>` : ''}</div>
      ${tagsOf(g, 'gx-rules-tags')}</div>
      ${radar(g)}</div>
      <ol>${(g.rules || []).map(r => `<li>${esc(r)}</li>`).join('')}</ol>
      <div class="gx-rules-go">
        ${g.sheets && g.sheets.length ? `<button type="button" class="gx-text" data-sheets>看说明书 · ${g.sheets.length} 页 <span class="gx-plus" aria-hidden="true">→</span></button>` : ''}
        <button type="button" class="gx-text" data-shuffle-rules aria-pressed="${inShuffle}"><span data-shuffle-label>${inShuffle ? '已在洗牌里' : '放进洗牌'}</span> <span class="gx-plus" aria-hidden="true">${inShuffle ? '✓' : '＋'}</span></button>
        <a class="gx-text" href="/home/board#score-${g.id}">用计分版记这局 <span class="gx-plus" aria-hidden="true">→</span></a>
      </div>
      <p class="gx-foot">摘自我的桌游收藏笔记</p>`;

export function mountGames(main) {
  const root = main.querySelector('.gx');
  if (!root) return () => {};
  const stops = [];
  const on = (el, type, fn, opts) => { el.addEventListener(type, fn, opts); stops.push(() => el.removeEventListener(type, fn, opts)); };
  const $ = s => root.querySelector(s), $$ = s => [...root.querySelectorAll(s)];
  let items = [], byId = {}, posters = {}, propList = {}, selected = '', timer = 0, chosen = [];

  const fill = (el, id) => { const g = byId[id]; if (g) el.innerHTML = poster(g, posters, el.dataset.size || ''); };
  const propsInto = el => { const id = el.dataset.props; el.innerHTML = (propList[id] || []).map(([w, h], k) => `<img src="/assets/games/props/${id}-${k}.webp" width="${w}" height="${h}" alt="" loading="lazy" decoding="async">`).join(''); };
  const colour = el => { const g = byId[el.dataset.colours]; if (!g) return; const c = coloursOf(g, posters); el.style.setProperty('--accent', c.accent); el.style.setProperty('--ambient', c.ambient); };

  // The stage: the copy, the poster, the colours, the selector.
  const show = (id, animate = true) => {
    const g = byId[id];
    if (!g) return;
    selected = id;
    root.setAttribute('style', vars(g, posters));
    const copy = { name: g.name, line: lineOf(g), facts: facts(g), word: word(g), category: category(g) };
    $$('[data-copy]').forEach(el => { el.textContent = copy[el.dataset.copy]; });
    const inner = $('.gx-poster-in');
    inner.dataset.poster = id; fill(inner, id);
    const around = $('.gx-poster .gx-props'); if (around && around.dataset.props !== id) { around.dataset.props = id; propsInto(around); }
    $('[data-full]').setAttribute('aria-label', matchMedia('(max-width: 760px)').matches ? `看 ${g.name} 的玩法速览` : `看 ${g.name} 的完整海报`);
    $('[data-full]').classList.toggle('is-standin', !posters[id]);
    $$('[data-pick]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.pick === id)));
    syncPicks();
    if (animate) {
      root.classList.remove('is-changing'); void root.offsetWidth; root.classList.add('is-changing');
      clearTimeout(timer); timer = setTimeout(() => root.classList.remove('is-changing'), 700);
      $('.gx-sr').textContent = `已换到 ${g.name}`;
    }
  };
  const toStage = id => {
    show(id);
    history.replaceState(history.state, '', `#${id}`);
    $('.gx-stage').scrollIntoView({ behavior: reduced() ? 'instant' : 'smooth' });
  };

  // The dialogs.
  const rules = $('.gx-rules'), full = $('.gx-full'), book = $('.gx-book'), deck = $('.gx-deck');
  const open = dialog => { dialog.showModal(); dialog.tabIndex = -1; dialog.focus({ preventScroll: true }); document.documentElement.style.overflow = 'hidden'; };
  const openRules = id => {
    const g = byId[id];
    if (!g) return;
    const art = rules.querySelector('.gx-rules-art');
    art.dataset.poster = id; fill(art, id);
    rules.setAttribute('style', vars(g, posters)); rules.dataset.game = id;
    rules.querySelector('.gx-rules-copy').innerHTML = rulesCopy(g, id === selected, chosen.includes(id));
    rules.querySelector('.gx-rules-copy').scrollTop = 0;
    if (!rules.open) open(rules);
  };
  [rules, full, book, deck].forEach(dialog => {
    on(dialog.querySelector('.gx-close'), 'click', () => dialog.close());
    on(dialog, 'close', () => { if (!rules.open && !full.open && !book.open && !deck.open) document.documentElement.style.overflow = ''; });
    on(dialog, 'click', e => {
      if (e.target !== dialog) return;
      const r = dialog.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();
    });
  });
  on(rules, 'click', e => {
    if (e.target.closest('[data-sheets]')) return openBook(rules.dataset.game);
  });
  // The rule sheets kept for a game: a layer of their own over the rules, page under page, back to the rules.
  const pages = book.querySelector('.gx-book-pages'), count = book.querySelector('.gx-book-count');
  const openBook = id => {
    const g = byId[id];
    if (!g || !g.sheets || !g.sheets.length) return;
    book.setAttribute('style', vars(g, posters));
    book.querySelector('h2').textContent = `${g.name} · 说明书`;
    pages.innerHTML = g.sheets.map((src, k) => `<figure><img src="/assets/games/rules/${src}" alt="${esc(g.name)} 说明书第 ${k + 1} 页" decoding="async"${k ? ' loading="lazy"' : ''}><figcaption>${k + 1} / ${g.sheets.length}</figcaption></figure>`).join('');
    count.textContent = `${g.sheets.length} 页`;
    pages.scrollTop = 0;
    book.showModal();
  };
  on(book.querySelector('.gx-book-back'), 'click', () => book.close());
  on(book, 'click', e => { if (e.target === book) book.close(); });
  on($('[data-rules]'), 'click', () => openRules(selected));
  // The poster on the stage: a wide screen opens it whole; a phone, where it is already nearly the whole screen,
  // opens the game itself (its 玩法速览).
  const narrow = matchMedia('(max-width: 760px)');
  on($('[data-full]'), 'click', () => {
    if (!posters[selected] || narrow.matches) return openRules(selected); // no poster yet: the rules are what there is to open
    const art = full.querySelector('.gx-full-art'); art.dataset.poster = selected; fill(art, selected); open(full);
  });

  // Picking, opening, filtering, scrolling, the keys.
  on($('.gx-selector'), 'click', e => {
    const b = e.target.closest('[data-pick]');
    if (b && b.dataset.pick !== selected) { show(b.dataset.pick); history.replaceState(history.state, '', `#${b.dataset.pick}`); }
  });
  on(root, 'click', e => { const card = e.target.closest('[data-open]'); if (card) openRules(card.dataset.open); });
  // The shelf: sorted as chosen; a number of players does not hide the games that don't suit it, it moves them to
  // the back, quieter, under a line saying so. Cards glide from where they were to where they go.
  let seats = 'all', order = 'shelf';
  const arrange = () => {
    const grid = $('.gx-grid'), cards = $$('.gx-grid > li[data-id]'), cut = $('.gx-grid-break');
    const before = new Map(cards.map(li => [li, li.getBoundingClientRect()]));
    const fit = li => seats === 'all' || li.dataset.fits.split(' ').includes(seats);
    const key = sortKey[order];
    const sorted = cards.slice().sort((a, b) => (fit(b) - fit(a)) || (key(byId[a.dataset.id] || {}) - key(byId[b.dataset.id] || {})) || (a.dataset.at - b.dataset.at));
    const n = sorted.filter(fit).length;
    sorted.forEach((li, k) => { li.classList.toggle('is-out', !fit(li)); if (k === n) grid.append(cut); grid.append(li); });
    if (n === sorted.length) grid.append(cut);
    cut.hidden = n === sorted.length;
    const label = $(`[data-seats="${seats}"]`)?.firstChild?.textContent || '';
    cut.querySelector('[data-break]').textContent = `其余 ${sorted.length - n} 盒 · ${label}不太合适`;
    $('[data-count]').textContent = n;
    if (reduced()) return;
    cards.forEach(li => {
      const a = before.get(li), b = li.getBoundingClientRect(), dx = a.left - b.left, dy = a.top - b.top;
      if ((dx || dy) && Math.abs(dy) < innerHeight * 2.5) li.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], { duration: 650, easing: 'cubic-bezier(.2, .8, .2, 1)' });
    });
  };
  $$('[data-seats]').forEach(b => on(b, 'click', () => {
    seats = b.dataset.seats;
    $$('[data-seats]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    arrange();
  }));
  $$('[data-sort]').forEach(b => on(b, 'click', () => {
    order = b.dataset.sort;
    $$('[data-sort]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    arrange();
  }));
  const ten = $('.gx-ten');
  $$('[data-scroll]').forEach(b => on(b, 'click', () => ten.scrollBy({ left: Number(b.dataset.scroll) * ten.clientWidth * .8, behavior: reduced() ? 'instant' : 'smooth' })));
  on($('[data-top]'), 'click', () => window.scrollTo({ top: 0, behavior: reduced() ? 'instant' : 'smooth' }));
  on(document, 'keydown', e => {
    if (rules.open || full.open || book.open || deck.open || e.altKey || e.ctrlKey || e.metaKey || /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || '')) return;
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    const picks = $$('[data-pick]').map(b => b.dataset.pick);
    if (!picks.length || $('.gx-stage').getBoundingClientRect().bottom < 120) return; // only while the stage is in view
    e.preventDefault();
    const k = picks.indexOf(selected), d = e.key === 'ArrowRight' ? 1 : -1;
    show(picks[((k < 0 ? 0 : k + d) + picks.length) % picks.length]);
  });
  on(window, 'hashchange', () => { const id = location.hash.slice(1); if (byId[id]) toStage(id); });

  // ---- The shuffle: when nobody can decide. A few games put in from anywhere on the page (a ＋ on each poster, the
  // stage, the rules), kept in a tray at the bottom; shuffled face down on a table of their own; one turned up. ----
  const MAX = 10, KEY = 'gx-shuffle';
  try { chosen = JSON.parse(localStorage.getItem(KEY) || '[]').filter(id => typeof id === 'string'); } catch { chosen = []; }
  const tray = $('.gx-tray'), table = deck.querySelector('.gx-deck-table'), say = deck.querySelector('.gx-deck-say'), result = deck.querySelector('.gx-deck-result');
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(chosen)); } catch { /* private mode: it lasts the visit */ } };
  const label = (b, yes) => {
    if (!b) return;
    b.setAttribute('aria-pressed', String(yes));
    b.querySelector('[data-shuffle-label]').textContent = yes ? '已在洗牌里' : '放进洗牌';
    b.querySelector('.gx-plus').textContent = yes ? '✓' : '＋';
  };
  function syncPicks() {
    if (items.length) chosen = chosen.filter(id => byId[id]);
    $$('[data-shuffle]').forEach(b => { const yes = chosen.includes(b.dataset.shuffle); b.setAttribute('aria-pressed', String(yes)); b.closest('li')?.classList.toggle('is-picked', yes); });
    label($('[data-shuffle-stage]'), chosen.includes(selected));
    if (rules.open) label(rules.querySelector('[data-shuffle-rules]'), chosen.includes(rules.dataset.game));
    tray.hidden = !chosen.length;
    tray.querySelector('[data-tray-n]').textContent = chosen.length;
    tray.querySelector('.gx-tray-cards').innerHTML = chosen.map(id => { const g = byId[id]; return g ? `<button type="button" data-unshuffle="${id}" aria-label="把 ${esc(g.name)} 拿出来" title="${esc(g.name)}" style="${vars(g, posters)}">${posters[id] ? `<img src="/assets/games/poster/${id}-s.webp" alt="" decoding="async">` : `<b>${esc(g.name.slice(0, 1))}</b>`}</button>` : ''; }).join('');
    const five = $('[data-five-label]');
    if (five) five.textContent = chosen.length >= 2 ? `用放进去的 ${chosen.length} 盒，洗一洗` : '随手抽五盒，洗一洗';
    const go = tray.querySelector('[data-shuffle-go]');
    go.disabled = chosen.length < 2;
    go.innerHTML = chosen.length < 2 ? '再选一盒' : '洗一洗 <span aria-hidden="true">→</span>';
  }
  const toggle = id => {
    const g = byId[id];
    if (!g) return;
    if (chosen.includes(id)) chosen = chosen.filter(x => x !== id);
    else if (chosen.length >= MAX) { $('.gx-sr').textContent = `最多放 ${MAX} 盒`; tray.classList.remove('is-full'); void tray.offsetWidth; tray.classList.add('is-full'); return; }
    else chosen = [...chosen, id];
    keep(); syncPicks();
    $('.gx-sr').textContent = chosen.includes(id) ? `${g.name} 放进洗牌了，一共 ${chosen.length} 盒` : `${g.name} 拿出来了`;
  };

  // The table: cards are placed by --x/--y/--r/--s (from the table's middle); a card remembers where it was put.
  const pause = ms => new Promise(r => setTimeout(r, reduced() ? 0 : ms));
  const mixed = list => { const a = list.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const jiggle = n => (Math.random() - .5) * n;
  let run = 0, cards = [], hand = [], size = {};
  const place = (el, at) => {
    el._at = { x: 0, y: 0, r: 0, s: 1, ...at };
    const { x, y, r, s } = el._at;
    el.style.setProperty('--x', `${x}px`); el.style.setProperty('--y', `${y}px`); el.style.setProperty('--r', `${r}deg`); el.style.setProperty('--s', s);
    if (at.z != null) el.style.zIndex = at.z;
  };
  const measure = () => {
    const w = table.clientWidth, h = table.clientHeight;
    const H = Math.min(h * (w < 700 ? .36 : .44), 400, w * .34 * 1620 / 971);
    size = { w, h, H, W: H * 971 / 1620, phone: w < 700 };
    table.style.setProperty('--cw', `${size.W}px`);
  };
  // A hand of cards: side by side where there is room, else fanned and overlapping, turned a little each.
  const fan = list => {
    const n = list.length, { w, W } = size, room = Math.min(w * (size.phone ? .8 : .92), 1240) - W;
    const step = n > 1 ? Math.min(W * 1.14, room / (n - 1)) : 0, tight = step < W;
    list.forEach((el, k) => { const t = k - (n - 1) / 2; place(el, { x: t * step, y: tight ? t * t * 2.6 : 0, r: tight ? t * Math.min(4, 26 / n) : jiggle(2), s: 1, z: k + 1 }); });
  };
  const stagger = (list, ms) => list.forEach((el, k) => el.style.setProperty('--delay', `${k * ms}ms`));
  const speed = (list, ms) => list.forEach(el => el.style.setProperty('--speed', ms ? `${ms}ms` : ''));
  const dealCard = g => `<button type="button" class="gx-deal" data-deal="${g.id}" tabindex="-1" aria-label="一张背面朝上的牌">
      <span class="gx-deal-in"><span class="gx-deal-face" style="${vars(g, posters)}">${posters[g.id] ? `<img src="/assets/games/poster/${g.id}.webp" alt="" decoding="async">` : `<b>${esc(g.name)}</b>`}</span><span class="gx-deal-back" aria-hidden="true"><i>TRUST<br>YOUR<br><em>INSTINCT.</em></i></span></span></button>`;

  const shuffle = async () => {
    if (chosen.length < 2) return;
    const token = ++run, alive = () => token === run && deck.open;
    deck.className = 'gx-deck'; result.hidden = true; result.innerHTML = '';
    deck.querySelector('[data-deck-auto]').disabled = false;
    if (!deck.open) open(deck);
    measure();
    table.innerHTML = chosen.map(id => dealCard(byId[id])).join('');
    cards = [...table.querySelectorAll('.gx-deal')];
    // dealt up from below the table, face up, into a row
    cards.forEach((el, k) => { place(el, { y: size.h * .75, r: jiggle(20), z: k + 1 }); el.classList.add('is-away'); });
    void table.offsetWidth;
    say.textContent = '这几盒里，今晚玩哪一盒？';
    stagger(cards, 80); cards.forEach(el => el.classList.remove('is-away')); fan(cards);
    await pause(1700 + cards.length * 80); if (!alive()) return;
    // turned face down, one after another
    stagger(cards, 70); deck.classList.add('is-down');
    await pause(750 + cards.length * 70); if (!alive()) return;
    stagger(cards, 0);
    say.textContent = '洗牌……';
    cards.forEach((el, k) => place(el, { x: jiggle(6), y: jiggle(6), r: jiggle(6), z: k + 1 }));
    await pause(700); if (!alive()) return;
    // cut and riffled: the pile split to two sides and dropped back together, a few times
    speed(cards, 260);
    for (let pass = 0; pass < 6; pass++) {
      const pile = mixed(cards);
      pile.forEach((el, k) => { const side = k % 2 ? 1 : -1; place(el, { x: side * size.W * (.5 + Math.random() * .3), y: jiggle(36), r: side * (5 + Math.random() * 9), z: k + 1 }); });
      await pause(280); if (!alive()) return;
      pile.forEach((el, k) => place(el, { x: jiggle(8), y: jiggle(8), r: jiggle(8), z: k + 1 }));
      await pause(280); if (!alive()) return;
    }
    speed(cards, 0);
    // spread out again, in an order nobody knows
    hand = mixed(cards);
    stagger(hand, 50); fan(hand);
    await pause(900 + hand.length * 50); if (!alive()) return;
    stagger(hand, 0);
    hand.forEach((el, k) => { el.tabIndex = 0; el.setAttribute('aria-label', `第 ${k + 1} 张牌，背面朝上`); });
    say.textContent = '挑一张。';
    deck.classList.add('is-picking');
  };
  // One card up: it comes to the middle, larger, and turns over; the others drop away; its name beside it.
  const reveal = async el => {
    if (!deck.classList.contains('is-picking') || !el) return;
    const token = run, alive = () => token === run && deck.open;
    deck.classList.remove('is-picking', 'is-rolling');
    deck.querySelector('[data-deck-auto]').disabled = true;
    cards.forEach(c => { c.tabIndex = -1; c.classList.remove('is-hot'); if (c !== el) { c.classList.add('is-gone'); place(c, { ...c._at, y: c._at.y + size.h * .55, r: c._at.r * 3 }); } });
    say.textContent = '';
    const s = size.phone ? Math.min(1.3, size.h * .42 / size.H) : Math.min(1.6, size.h * .7 / size.H);
    place(el, { x: size.phone ? 0 : -size.w * .16, y: size.phone ? -size.h * .17 : 0, r: 0, s, z: 99 });
    await pause(650); if (!alive()) return;
    el.classList.add('is-up');
    await pause(650); if (!alive()) return;
    const g = byId[el.dataset.deal];
    deck.setAttribute('style', vars(g, posters));
    result.innerHTML = `<p class="gx-eyebrow">TONIGHT WE PLAY</p>
      <h2>${esc(g.name)}<small>${esc(g.en)}</small></h2>
      <p class="gx-deck-line">${esc(lineOf(g))}</p>
      <p class="gx-deck-facts">${facts(g)}</p>
      <div class="gx-deck-go"><button type="button" class="gx-text" data-deck-rules="${g.id}">玩法速览 <span class="gx-plus" aria-hidden="true">＋</span></button><button type="button" class="gx-text" data-deck-again>再洗一次 <span class="gx-plus" aria-hidden="true">↻</span></button></div>`;
    result.hidden = false; void result.offsetWidth;
    deck.classList.add('is-done');
    $('.gx-sr').textContent = `今晚玩 ${g.name}`;
    result.focus({ preventScroll: true });
  };
  // Picked for you: a light runs along the cards, slowing, and stops on one.
  const roll = async () => {
    if (!deck.classList.contains('is-picking')) return;
    const token = run, n = hand.length, stop = n * 2 + Math.floor(Math.random() * n);
    deck.classList.add('is-rolling'); deck.querySelector('[data-deck-auto]').disabled = true;
    let d = 55;
    for (let i = 0; i <= stop; i++) {
      hand.forEach((c, k) => c.classList.toggle('is-hot', k === i % n));
      await pause(d); if (token !== run || !deck.open) return;
      d = Math.min(d * 1.09, 340);
    }
    await pause(250);
    if (token === run) reveal(hand[stop % n]);
  };
  on(deck, 'close', () => { run++; deck.className = 'gx-deck'; deck.removeAttribute('style'); });
  on(table, 'click', e => { const c = e.target.closest('.gx-deal'); if (c) reveal(c); });
  on(deck, 'click', e => {
    if (e.target.closest('[data-deck-auto]')) roll();
    else if (e.target.closest('[data-deck-again]')) shuffle();
    else { const r = e.target.closest('[data-deck-rules]'); if (r) { deck.close(); openRules(r.dataset.deckRules); } }
  });
  on(window, 'resize', () => { if (deck.open && deck.classList.contains('is-picking')) { measure(); fan(hand); } });
  on(root, 'click', e => {
    const t = e.target.closest('[data-shuffle], [data-unshuffle], [data-shuffle-stage], [data-shuffle-rules], [data-shuffle-clear], [data-shuffle-go]');
    if (!t) return;
    if (t.dataset.shuffle) toggle(t.dataset.shuffle);
    else if (t.dataset.unshuffle) toggle(t.dataset.unshuffle);
    else if (t.hasAttribute('data-shuffle-stage')) toggle(selected);
    else if (t.hasAttribute('data-shuffle-rules')) toggle(rules.dataset.game);
    else if (t.hasAttribute('data-shuffle-clear')) { chosen = []; keep(); syncPicks(); $('.gx-sr').textContent = '洗牌清空了'; }
    else shuffle();
  });
  // The last word: nothing put in yet, so five at random (of those that suit the number of players chosen) go in
  // and are shuffled; with some put in already, those are.
  on($('[data-shuffle-five]'), 'click', () => {
    if (chosen.length < 2) {
      const pool = items.filter(g => fits(g, seats));
      chosen = mixed(pool.length >= 2 ? pool : items).slice(0, 5).map(g => g.id);
      keep(); syncPicks();
    }
    shuffle();
  });
  // The posters drifting by: slower under the pointer, never still; each opens its game.
  const rate = r => () => { const a = $('.gx-marquee-track')?.getAnimations()[0]; if (a) a.updatePlaybackRate(r); };
  if ($('.gx-marquee')) { on($('.gx-marquee'), 'pointerenter', rate(.3)); on($('.gx-marquee'), 'pointerleave', rate(1)); }
  // The ten as an index: the row pointed at (or focused) shows its poster beside the list.
  $$('[data-row]').forEach(li => {
    const pick = () => {
      $$('[data-row]').forEach(x => x.classList.toggle('is-on', x === li));
      $$('[data-pic]').forEach(x => x.classList.toggle('is-on', x.dataset.pic === li.dataset.row));
      const box = $('.gx-index-radar'), g = byId[li.dataset.row];
      if (box && g && box.dataset.colours !== g.id) { box.dataset.colours = g.id; colour(box); box.innerHTML = radar(g); }
    };
    on(li, 'pointerenter', pick);
    on(li, 'focusin', pick);
  });

  // The data: the games from the page's own data, the posters' list from posters.json.
  let alive = true;
  Promise.all([
    fetch('/collection.json').then(r => r.json()),
    fetch('/assets/games/poster/posters.json').then(r => (r.ok ? r.json() : {})).catch(() => ({})),
    fetch('/assets/games/props/props.json').then(r => (r.ok ? r.json() : {})).catch(() => ({})),
  ]).then(([c, p, props]) => {
    if (!alive) return;
    items = c.games.items; byId = Object.fromEntries(items.map(g => [g.id, g])); posters = p;
    if (c.games.levels) LEVELS = Object.fromEntries(c.games.levels);
    if (c.games.axes) AXES = c.games.axes;
    $('.gx-selector').innerHTML = picksOf(c.games, posters).map(item => pickButton(item, false)).join('');
    $$('[data-poster]').forEach(el => { if (el.dataset.poster) fill(el, el.dataset.poster); });
    $$('[data-colours]').forEach(colour);
    propList = props; $$('[data-props]').forEach(propsInto);
    const want = location.hash.slice(1);
    show(byId[want] ? want : ($('[data-pick]')?.dataset.pick || items[0].id), false);
    syncPicks();
    root.classList.add('is-ready');
    if (byId[want]) $('.gx-stage').scrollIntoView();
  }).catch(() => root.classList.add('is-ready'));

  return () => { alive = false; run++; clearTimeout(timer); stops.forEach(stop => stop()); document.documentElement.style.overflow = ''; };
}
