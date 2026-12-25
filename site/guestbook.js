// 留言板: a wall of paper notes anyone may leave, without an account (/home/guestbook), and the way in to it above 01 on
// the 家居 page. The notes live with the board's server (board/board_server.py, /api/board/notes), which dates them and
// keeps count of how many one address leaves. Notes are other people's words: they are only ever shown escaped, and
// addresses in them are not links.
// The owner arranges them in a plain list instead of the wall: drag to reorder, reword, take off. On the site that asks
// for the board's PIN (管理); in developer mode it is simply there, for the live notes or the local ones.
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const API = '/api/board/notes', MAX = 300, NAME_KEY = 'gb-name', PAPERS = 6;
const two = n => String(n).padStart(2, '0');
const day = d => `${d.getFullYear()}.${two(d.getMonth() + 1)}.${two(d.getDate())}`;
const NOBODY = '路过的人';
// a note copied from the paper book at home has only the date written there (a year, a month or a day), and no time
const paper = n => n.at.length <= 10;
const when = n => (paper(n) ? n.at.replaceAll('-', '.') : day(new Date(n.at)));

async function json(url, body, headers = {}) {
  const res = await fetch(url, body ? { method: 'POST', headers: { 'Content-Type': 'application/json', ...headers }, body: JSON.stringify(body) } : {});
  let data = null;
  try { data = await res.json(); } catch { /* the page itself, when the server is not there */ }
  if (!data) throw new Error('not connected');
  return { ok: res.ok, status: res.status, data };
}
const ask = (path = '', body, headers) => json(API + path, body, headers);

/** The way in, above 01 on the 家居 page. */
export function guestbookEntry(g) {
  return `<section class="lh-gb" aria-label="${esc(g.cn)}"><a href="/home/guestbook">
      <span class="lh-gb-book" aria-hidden="true"><i class="bk-back"></i><i class="bk-pages"></i><i class="bk-ribbon"></i><i class="bk-cover"><b>Caer<br>Fannos</b><small>GUESTBOOK</small></i></span>
      <span class="lh-gb-words"><b>${esc(g.cn)}</b><span>${esc(g.kicker)}</span></span>
      <span class="lh-gb-go"><small data-gb-count></small><span>${esc(g.go)}</span><i aria-hidden="true">→</i></span>
    </a></section>`;
}
export function mountGuestbookEntry(main) {
  const count = main.querySelector('[data-gb-count]'); if (!count) return;
  ask().then(({ ok, data }) => { if (ok && data.total) count.textContent = `${data.total} 张`; }).catch(() => {});
}

const words = n => `<p class="gb-text">${esc(n.text)}</p>
      <footer><span class="gb-by">${n.name ? esc(n.name) : NOBODY}</span><time datetime="${esc(n.at)}" title="${paper(n) ? '写在家里的留言本上' : esc(new Date(n.at).toLocaleString('zh-CN'))}">${esc(when(n))}</time></footer>`;
const slip = n => `<article class="gb-note" data-id="${n.id}" data-paper="${n.id % PAPERS}">${words(n)}</article>`;
// the same note in the owner's list
const doubt = n => (n.check ? `<p class="gb-check"><b>待核对</b> ${esc(n.check)}</p>` : '');
const photo = n => (n.page && document.documentElement.classList.contains('is-dev') ? `<a href="/admin/api/notes/page/${n.page}" target="gb-page">原件</a>` : '');
const row = (n, editing = false) => `<article class="gb-note is-row${n.gone ? ' is-gone' : ''}${n.check ? ' is-unsure' : ''}${editing ? ' is-editing' : ''}" data-id="${n.id}" data-paper="${n.id % PAPERS}">
      ${editing ? `<div class="gb-body"><textarea maxlength="2000" rows="${Math.min(14, Math.max(4, Math.ceil(n.text.length / 34) + 1))}" aria-label="留言">${esc(n.text)}</textarea><input name="name" type="text" maxlength="40" value="${esc(n.name)}" placeholder="没有署名" aria-label="署名">${paper(n) ? `<input name="at" type="text" maxlength="10" value="${esc(when(n))}" placeholder="2026.03.06，不知道哪天就写 2026.03" aria-label="日期">` : ''}${doubt(n)}</div>
      <div class="gb-tools">${photo(n)}<button type="button" data-act="cancel">取消</button><button type="button" class="is-main" data-act="save">保存</button></div>`
    : `<span class="gb-grip" title="拖动换顺序" aria-hidden="true">⠿</span><div class="gb-body">${words(n)}${doubt(n)}</div>
      <div class="gb-tools">${n.check ? `<span>${photo(n)}<button type="button" class="is-main" data-act="sure">没问题</button></span>` : ''}<button type="button" data-act="up" aria-label="往上移">↑</button><button type="button" data-act="down" aria-label="往下移">↓</button><button type="button" data-act="edit">编辑</button><button type="button" data-act="remove">${n.gone ? '放回来' : '取下来'}</button></div>`}
    </article>`;

export function guestbookPage(c) {
  const g = c.guestbook;
  return `<div class="lh lh--sub gb">
    <div class="lh-ambient" aria-hidden="true"></div>
    <section class="gb-main" aria-labelledby="gb-title">
      <p class="lh-back-row"><a class="lh-back" href="/home"><span aria-hidden="true">←</span> ${esc(c.name)}</a></p>
      <header class="lh-heading lh-sl" style="--sa:#e8ad5c">
        <p class="lh-kick">${esc(g.en)} · ${esc(g.cn)}</p>
        <h2 id="gb-title" aria-label="${esc(g.cn)} · ${esc(g.en)}">${g.slogan.map((w, k, all) => (k === all.length - 1 ? `<em>${esc(w)}</em>` : `<span>${esc(w)}</span>`)).join('')}</h2>
        <p class="lh-quote">${esc(g.kicker)}</p>
      </header>
      <div class="gb-layout">
        <form class="gb-write" novalidate>
          <label class="gb-sr" for="gb-text">留言</label>
          <textarea id="gb-text" name="text" maxlength="${MAX}" rows="6" placeholder="${esc(g.placeholder)}"></textarea>
          <div class="gb-sign">
            <label class="gb-sr" for="gb-name">署名（可以不填）</label>
            <input id="gb-name" name="name" type="text" maxlength="20" placeholder="署名，可以不填" autocomplete="nickname">
            <time>${day(new Date())}</time>
          </div>
          <div class="gb-trap" aria-hidden="true"><label>Website<input name="site" type="text" tabindex="-1" autocomplete="off"></label></div>
          <div class="gb-post"><p class="gb-status" role="status" aria-live="polite"></p><button type="submit">贴上去</button></div>
        </form>
        <div class="gb-side">
          <div class="gb-desk" hidden><p>拖 <b aria-hidden="true">⠿</b> 换顺序，新来的留言总在最上面。</p>
            <div class="gb-from" role="group" aria-label="整理哪里的留言" hidden><button type="button" data-from="live">线上的</button><button type="button" data-from="local">本地的</button></div>
            <em data-left hidden></em><span role="status" aria-live="polite"></span></div>
          <div class="gb-wall" aria-label="大家的留言" aria-busy="true"></div>
          <p class="gb-empty" hidden></p>
          <p class="lh-more gb-more" hidden><button type="button">更早的留言 <span aria-hidden="true">↓</span></button></p>
        </div>
      </div>
      <div class="gb-keeper"><button type="button" data-keep aria-expanded="false">管理</button>
        <form hidden><label class="gb-sr" for="gb-pin">口令</label><input id="gb-pin" type="password" inputmode="numeric" autocomplete="off" placeholder="口令"><button type="submit">进入</button><span role="status"></span></form>
      </div>
    </section>
    <footer class="lh-end"><p>${esc(c.end || '谢谢来家里坐坐。')}</p><a href="/home">回到${esc(c.name)} <span aria-hidden="true">→</span></a></footer>
  </div>`;
}

export function mountGuestbook(main) {
  const root = main.querySelector('.gb'); if (!root) return () => {};
  const $ = s => root.querySelector(s);
  const form = $('.gb-write'), text = form.elements.text, name = form.elements.name, button = form.querySelector('button'), status = $('.gb-status');
  const wall = $('.gb-wall'), empty = $('.gb-empty'), more = $('.gb-more');
  const desk = $('.gb-desk'), deskSays = desk.querySelector('span'), froms = desk.querySelector('.gb-from');
  // desk mode: '' (the wall everyone sees), 'pin' (the owner, on the site) or 'dev' (developer mode, here only)
  let notes = [], cols = 0, gone = false, pin = '', mode = '', from = 'live', asked = 0, unsure = 0;
  requestAnimationFrame(() => $('.lh-heading').classList.add('is-in'));

  // where the notes come from, and where the owner's changes go
  const read = before => (mode === 'dev' ? json(`/admin/api/notes?from=${from}${before ? `&before=${before}` : ''}`) : mode ? keep('list', { before }) : ask(before ? `/${before}` : ''));
  const count = () => { const e = desk.querySelector('[data-left]'); e.hidden = !unsure; e.textContent = `还有 ${unsure} 条待核对`; };
  const keep = (act, body) => (mode === 'dev' ? json('/admin/api/notes', { act, from, ...body }, { 'X-Admin': '1' }) : ask(`/${act}`, { pin, ...body }, { 'X-Board': '1' }));

  // ---- the wall: the page's order, each note under the shortest column ----
  const width = () => (mode ? 1 : Math.max(1, Math.min(3, Math.floor((wall.clientWidth + 20) / 270))));
  // each leaf a shade its neighbours (the one above, those beside it) don't have; the same notes always get the same shades
  function tint(el, columns) {
    const at = columns.indexOf(el.parentElement), top = el.offsetTop, end = top + el.offsetHeight, near = Array(PAPERS).fill(0);
    if (el.previousElementSibling) near[el.previousElementSibling.dataset.paper] += 9;
    for (const c of [columns[at - 1], columns[at + 1]]) if (c) for (const o of c.children) if (o.offsetTop < end && o.offsetTop + o.offsetHeight > top) near[o.dataset.paper] += 1;
    const order = near.map((_, k) => (Number(el.dataset.id) * 5 + k) % PAPERS);
    el.dataset.paper = order.reduce((a, b) => (near[b] < near[a] ? b : a));
  }
  function lay(fresh = 0) {
    cols = width();
    wall.innerHTML = '<div></div>'.repeat(cols);
    const columns = [...wall.children];
    for (const n of notes) {
      const to = columns.reduce((a, b) => (b.offsetHeight < a.offsetHeight ? b : a));
      to.insertAdjacentHTML('beforeend', mode ? row(n) : slip(n));
      tint(to.lastElementChild, columns);
      if (n.id === fresh) to.lastElementChild.classList.add('is-new');
    }
    empty.hidden = !!notes.length;
  }
  async function load(before) {
    const turn = before ? asked : ++asked; // an answer that comes after the source was changed is dropped
    try {
      const { ok, data } = await read(before);
      if (gone || turn !== asked) return;
      if (!ok) throw new Error('not connected');
      const have = new Set(before ? notes.map(n => n.id) : []);
      notes = [...(before ? notes : []), ...data.notes.filter(n => !have.has(n.id))];
      empty.textContent = '还没有人留言，第一张留给你。';
      more.hidden = !data.more; unsure = data.left || 0; count();
      more.querySelector('button').firstChild.data = '更早的留言 ';
      lay();
    } catch {
      if (gone || turn !== asked) return;
      if (before) { more.querySelector('button').firstChild.data = '没取到，再试一次 '; return; }
      if (mode === 'dev' && from === 'live') { from = 'local'; setMode('dev'); tell('线上的留言板没接上，现在是本地的。'); return; }
      notes = []; more.hidden = true; lay();
      empty.textContent = '留言暂时取不到，晚点再来看看。';
    } finally { wall.removeAttribute('aria-busy'); }
  }
  more.querySelector('button').addEventListener('click', () => load(notes.at(-1)?.id));
  const resized = new ResizeObserver(() => { if (width() !== cols) lay(); });
  resized.observe(wall);

  // ---- writing one ----
  const say = (words, kind = '') => { status.textContent = words; status.dataset.kind = kind; };
  const left = () => { const n = text.value.length; if (n > MAX - 60) say(`${n} / ${MAX}`); else if (status.dataset.kind !== 'ok' || n) say(''); };
  try { name.value = localStorage.getItem(NAME_KEY) || ''; } catch { /* private mode */ }
  text.addEventListener('input', left);
  text.addEventListener('keydown', e => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); form.requestSubmit(); } });
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (button.disabled) return;
    if (!text.value.trim()) { say('先写点什么吧。', 'no'); text.focus(); return; }
    button.disabled = true; say('正在贴……');
    try {
      const { ok, status: code, data } = await ask('', { text: text.value, name: name.value, site: form.elements.site.value }, { 'X-Note': '1' });
      if (gone) return;
      if (!ok) { say(code === 429 ? '贴得有点快，过一会儿再来。' : data.error === 'empty' ? '先写点什么吧。' : data.error === 'too long' ? '太长了，短一点。' : '没贴上，稍后再试。', 'no'); return; }
      try { if (name.value.trim()) localStorage.setItem(NAME_KEY, name.value.trim()); else localStorage.removeItem(NAME_KEY); } catch { /* private mode */ }
      text.value = '';
      say('贴好了，谢谢你。', 'ok');
      if (data.note) {
        notes = [data.note, ...notes.filter(n => n.id !== data.note.id)];
        lay(data.note.id);
        const el = wall.querySelector('.is-new'), r = el.getBoundingClientRect();
        if (r.top < 0 || r.top > innerHeight - 80) el.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      }
    } catch { if (!gone) say('没贴上，看看网络再试。', 'no'); } finally { button.disabled = false; }
  });

  // ---- the owner's list ----
  function setMode(next) {
    mode = next; if (!mode) pin = '';
    root.classList.toggle('is-keeping', !!mode); root.classList.toggle('is-dev-desk', mode === 'dev');
    desk.hidden = !mode; froms.hidden = mode !== 'dev'; deskSays.textContent = '';
    gate.hidden = true; manage.textContent = mode === 'pin' ? '退出管理' : '管理'; manage.setAttribute('aria-expanded', 'false');
    froms.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.from === from)));
    load();
  }
  const tell = words => { deskSays.textContent = words; };
  const failed = data => tell(data?.error === 'too long' ? '太长了：留言 2000 字以内，署名 40 字以内。' : data?.error === 'bad date' ? '日期要写成 2026.03.06、2026.03 或 2026。' : data?.error === 'empty' ? '留言不能是空的，可以取下来。' : '没存上，再试一次。');
  froms.addEventListener('click', event => { const b = event.target.closest('[data-from]'); if (b && b.dataset.from !== from) { from = b.dataset.from; setMode('dev'); } });

  // a note put somewhere else in the list: shown at once, back where it was if it could not be kept
  let moving = false;
  const busy = () => { if (moving) return true; const open = wall.querySelector('.is-editing'); if (open) { tell('先把正在改的那条存好，或者取消。'); open.querySelector('textarea').focus(); } return !!open; };
  async function place(id, to) {
    const at = notes.findIndex(n => n.id === id);
    if (busy() || at < 0 || to < 0 || to >= notes.length || to === at) return;
    const before = notes, next = notes.filter(n => n.id !== id);
    next.splice(to, 0, notes[at]); notes = next; lay(); moving = true;
    const turn = asked;
    try {
      const { ok, data } = await keep('move', to ? { id, below: next[to - 1].id } : { id, above: next[1].id });
      if (gone || turn !== asked) return;
      if (ok) tell('顺序存好了。'); else { notes = before; lay(); failed(data); }
    } catch { if (!gone && turn === asked) { notes = before; lay(); failed(); } } finally { moving = false; }
  }
  wall.addEventListener('click', async event => {
    const button = event.target.closest('[data-act]'); if (!button || !mode) return;
    const el = button.closest('.gb-note'), id = Number(el.dataset.id), note = notes.find(n => n.id === id), act = button.dataset.act;
    const again = html => { const { paper: shade } = el.dataset; el.outerHTML = html; const now = wall.querySelector(`[data-id="${id}"]`); now.dataset.paper = shade; return now; };
    if (act === 'up' || act === 'down') {
      await place(id, notes.indexOf(note) + (act === 'up' ? -1 : 1));
      wall.querySelector(`[data-id="${id}"] [data-act="${act}"]`)?.focus();
    } else if (act === 'edit') again(row(note, true)).querySelector('textarea').focus();
    else if (act === 'cancel') again(row(note)).querySelector('[data-act=edit]').focus();
    else {
      button.disabled = true;
      const field = k => el.querySelector(`[name=${k}]`), save = act === 'save' || act === 'sure';
      const body = act === 'sure' ? { id, text: note.text, name: note.name } : save ? { id, text: el.querySelector('textarea').value, name: field('name').value, at: field('at')?.value.trim().replace(/[./]/g, '-') } : { id, undo: !!note.gone };
      try {
        const { ok, data } = await keep(save ? 'edit' : 'remove', body);
        if (gone || !el.isConnected) return;
        if (!ok) { button.disabled = false; failed(data); return; }
        if (note.check) { unsure += save ? -1 : note.gone ? 1 : -1; count(); }
        if (save) { delete note.check; Object.assign(note, data.note); } else note.gone = !note.gone;
        tell(act === 'sure' ? '核对好了。' : save ? '改好了。' : note.gone ? '取下来了，刷新之前还能放回来。' : '放回来了。');
        again(row(note)).querySelector(save ? '[data-act=edit]' : '[data-act=remove]').focus();
      } catch { if (!gone) { button.disabled = false; failed(); } }
    }
  });
  // dragging by the grip: the note follows the pointer, the others make room, and it is kept when let go
  let drag = null;
  wall.addEventListener('pointerdown', event => {
    const grip = event.target.closest('.gb-grip'); if (!grip || drag || event.button || busy()) return;
    event.preventDefault();
    const el = grip.closest('.gb-note'), rows = [...wall.querySelectorAll('.gb-note')], at = rows.indexOf(el);
    const mids = rows.map(r => { const b = r.getBoundingClientRect(); return b.top + scrollY + b.height / 2; });
    drag = { el, rows, at, to: at, mids, room: el.offsetHeight + 12, y0: event.clientY + scrollY, y: event.clientY, id: event.pointerId, raf: 0 };
    grip.setPointerCapture(event.pointerId);
    el.classList.add('is-held'); wall.classList.add('is-sorting');
    const step = () => {
      if (!drag) return;
      const edge = drag.y < 90 ? drag.y - 90 : drag.y > innerHeight - 90 ? drag.y - innerHeight + 90 : 0;
      if (edge) scrollBy({ top: edge / 6, behavior: 'instant' });
      const dy = drag.y + scrollY - drag.y0, half = el.offsetHeight / 2, mid = drag.mids[at] + dy;
      // it passes another once its leading edge reaches that one's middle (a tall note need not be dragged past a short one)
      drag.to = rows.reduce((k, r, i) => k + (i < at ? drag.mids[i] < mid - half : i > at && drag.mids[i] < mid + half ? 1 : 0), 0);
      el.style.transform = `translateY(${dy}px)`;
      rows.forEach((r, i) => { if (i !== at) r.style.transform = i > at && i <= drag.to ? `translateY(${-drag.room}px)` : i < at && i >= drag.to ? `translateY(${drag.room}px)` : ''; });
      drag.raf = requestAnimationFrame(step);
    };
    step();
  });
  wall.addEventListener('pointermove', event => { if (drag && event.pointerId === drag.id) drag.y = event.clientY; });
  const drop = (event, kept) => {
    if (!drag || event.pointerId !== drag.id) return;
    const { el, rows, to, raf } = drag; drag = null; cancelAnimationFrame(raf);
    wall.classList.remove('is-sorting'); el.classList.remove('is-held'); rows.forEach(r => { r.style.transform = ''; });
    if (kept) place(Number(el.dataset.id), to);
  };
  wall.addEventListener('pointerup', event => drop(event, true));
  wall.addEventListener('pointercancel', event => drop(event, false));

  // on the site: the board's PIN, kept only while this page is open
  const manage = $('[data-keep]'), gate = $('.gb-keeper form'), gateSays = gate.querySelector('span');
  manage.addEventListener('click', () => {
    if (mode) { setMode(''); return; }
    gate.hidden = !gate.hidden; manage.setAttribute('aria-expanded', String(!gate.hidden));
    if (!gate.hidden) gate.querySelector('input').focus();
  });
  gate.addEventListener('submit', async event => {
    event.preventDefault();
    const field = gate.querySelector('input'), value = field.value.trim(); if (!value) return;
    try {
      const res = await fetch('/api/board/pin', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Board': '1' }, body: JSON.stringify({ pin: value }) });
      field.value = '';
      if (!res.ok) { gateSays.textContent = res.status === 429 ? '试错太多次了，过一会儿再试。' : '口令不对。'; return; }
      pin = value; gateSays.textContent = ''; setMode('pin');
      root.querySelector('.gb-side').scrollIntoView({ block: 'start' });
    } catch { gateSays.textContent = '没连上，稍后再试。'; }
  });

  // developer mode (dev.js, on this computer only) says when it is turned on or off
  const dev = () => { const on = document.documentElement.classList.contains('is-dev'); if (on !== (mode === 'dev')) setMode(on ? 'dev' : ''); };
  addEventListener('devmode', dev);

  if (document.documentElement.classList.contains('is-dev')) setMode('dev'); else load();
  return () => { gone = true; pin = ''; if (drag) cancelAnimationFrame(drag.raf); drag = null; resized.disconnect(); removeEventListener('devmode', dev); };
}
