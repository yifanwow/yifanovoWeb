// Developer mode: change the site's words and the collection's photos on the page itself, then keep them in
// content.json / collection.json. Local only: app.js loads this file on localhost, it saves through serve.py's
// /admin/api/text and /admin/api/collection, and the built site neither has it nor can save.
//
// Words: any text on the page that is a string in the data can be clicked (it outlines when pointed at) and is
// changed in place, the page following as you type; Enter keeps it (saved at once, with an undo), Esc puts it back.
// Holding ⌥ (Alt) clicks through as usual. Words written into the code itself (buttons, small labels) are not data
// and do not outline.
// Photos (the collection's wall): drag one to move it, drag its corner to resize it; on each, its size, 取景 (drag the
// photo to choose what stays in view when it is cropped a little), 轮播 (several photos taking turns), 完整 (never
// cropped) and 靠右.

import { layout, metrics } from './gallery-pack.js';

const ON_KEY = 'dev-mode';
const SKIP_KEYS = new Set(['pile', 'updated', 'id', 'kind', 'size', 'side', 'tone', 'tones', 'photos', 'src', 'video', 'music', 'poster', 'href', 'url', 'date', 'year', 'tiles', 'focus']);
const SIZES = [['s', '小'], ['m', '中'], ['l', '大'], ['xl', '特大']];

const CSS = `
.dev-pill { position:fixed; left:16px; bottom:16px; z-index:2147483000; padding:8px 14px; border:1px solid #ffffff2e; border-radius:99px; background:#0d0e13e6; color:#d7c4a3; font:12px/1 -apple-system, "PingFang SC", sans-serif; letter-spacing:.12em; cursor:pointer; backdrop-filter:blur(8px); }
.dev-pill:hover { border-color:#d7c4a3; }
@media (max-width:600px) { .dev-pill { left:auto; right:12px; bottom:auto; top:74px; padding:7px 11px; font-size:11px; } }
.dev-bar { position:fixed; left:50%; bottom:16px; z-index:2147483000; transform:translateX(-50%); display:flex; align-items:center; gap:14px; max-width:calc(100vw - 32px); padding:10px 12px 10px 18px; border:1px solid #d7c4a366; border-radius:14px; background:#0d0e13f0; color:#ebe6de; font:12px/1.5 -apple-system, "PingFang SC", sans-serif; box-shadow:0 20px 50px #000a; backdrop-filter:blur(10px); }
.dev-bar b { color:#d7c4a3; font-weight:500; letter-spacing:.12em; white-space:nowrap; }
.dev-bar span { flex:1 1 auto; min-width:0; overflow:hidden; white-space:nowrap; text-overflow:ellipsis; color:#a5a3ad; }
.dev-bar { width:max-content; }
@media (max-width:900px) { .dev-bar span { display:none; } .dev-bar { gap:8px; padding-left:14px; } }
.dev-bar a, .dev-bar button { padding:6px 11px; border:1px solid #ffffff26; border-radius:99px; background:none; color:#ebe6de; font:inherit; text-decoration:none; white-space:nowrap; cursor:pointer; }
.dev-bar a:hover, .dev-bar button:hover { border-color:#d7c4a3; color:#d7c4a3; }
.dev-hl { position:fixed; z-index:2147482990; pointer-events:none; border-radius:3px; outline:1.5px dashed #d7c4a3; outline-offset:3px; background:#d7c4a314; transition:opacity .12s; }
.dev-edit { position:fixed; z-index:2147483001; width:min(420px, calc(100vw - 24px)); padding:12px; border:1px solid #d7c4a3; border-radius:12px; background:#0d0e13f5; color:#ebe6de; font:13px/1.5 -apple-system, "PingFang SC", sans-serif; box-shadow:0 24px 60px #000c; }
.dev-edit textarea { box-sizing:border-box; width:100%; min-height:44px; padding:8px 10px; border:1px solid #ffffff2e; border-radius:8px; background:#06070a; color:#fff; font:15px/1.6 -apple-system, "PingFang SC", sans-serif; resize:vertical; }
.dev-edit textarea:focus { outline:none; border-color:#d7c4a3; }
.dev-edit .dev-where { margin:0 0 8px; font-size:11px; color:#8e8c96; word-break:break-all; }
.dev-edit label { display:flex; gap:6px; align-items:flex-start; margin:4px 0; font-size:11px; color:#a5a3ad; word-break:break-all; }
.dev-edit .dev-row { display:flex; justify-content:flex-end; align-items:center; gap:8px; margin-top:10px; }
.dev-edit .dev-row span { margin-right:auto; font-size:11px; color:#8e8c96; }
.dev-edit button, .dev-toast button { padding:6px 14px; border:1px solid #ffffff2e; border-radius:99px; background:none; color:#ebe6de; font:inherit; cursor:pointer; }
.dev-edit button.is-main { border-color:#d7c4a3; background:#d7c4a3; color:#17130e; }
.dev-piece { position:fixed; right:16px; top:16px; z-index:2147483001; display:grid; gap:12px; width:min(340px, calc(100vw - 32px)); max-height:calc(100vh - 110px); overflow:auto; box-sizing:border-box; padding:16px; border:1px solid #d7c4a3; border-radius:14px; background:#0d0e13f7; color:#ebe6de; font:13px/1.5 -apple-system, "PingFang SC", sans-serif; box-shadow:0 24px 60px #000c; }
.dev-piece header, .dev-piece footer { display:flex; align-items:center; gap:8px; }
.dev-piece header b { margin-right:auto; color:#d7c4a3; font-weight:500; letter-spacing:.1em; }
.dev-piece header button { width:28px; height:28px; border:0; border-radius:50%; background:#ffffff14; color:#ebe6de; font-size:16px; cursor:pointer; }
.dev-piece label { display:grid; gap:5px; font-size:11px; color:#a5a3ad; }
.dev-piece input[type=text], .dev-piece input[type=number], .dev-piece textarea, .dev-piece select { box-sizing:border-box; width:100%; padding:8px 10px; border:1px solid #ffffff2e; border-radius:8px; background:#06070a; color:#fff; font:14px/1.5 -apple-system, "PingFang SC", sans-serif; }
.dev-piece textarea { resize:vertical; }
.dev-piece :is(input, textarea, select):focus { outline:none; border-color:#d7c4a3; }
.dev-piece-photos p { margin:0 0 6px; font-size:11px; color:#a5a3ad; }
.dev-piece-photos > div { display:grid; grid-template-columns:repeat(4, 1fr); gap:6px; }
.dev-piece-photos [data-pick] { position:relative; aspect-ratio:3 / 4; padding:0; overflow:hidden; border:2px solid transparent; border-radius:6px; background:#000; cursor:pointer; }
.dev-piece-photos [data-pick] img { width:100%; height:100%; object-fit:cover; display:block; }
.dev-piece-photos [data-pick][aria-pressed=true] { border-color:#d7c4a3; }
.dev-piece-photos [data-pick][aria-pressed=true]::after { content:'墙上'; position:absolute; left:3px; top:3px; padding:0 5px; border-radius:3px; background:#d7c4a3; color:#17130e; font-size:10px; }
.dev-piece .dev-check { display:flex; align-items:center; gap:6px; margin-top:8px; font-size:12px; color:#cfcbd6; }
.dev-step { display:flex; gap:6px; }
.dev-step button { flex:none; width:36px; border:1px solid #ffffff2e; border-radius:8px; background:none; color:#ebe6de; font-size:14px; cursor:pointer; }
.dev-step button:hover { border-color:#d7c4a3; color:#d7c4a3; }
.dev-range { display:flex; align-items:center; gap:8px; }
.dev-range span { flex:none; color:#8e8c96; }
.dev-scores { display:grid; gap:6px; }
.dev-scores > div { display:grid; grid-template-columns:40px 1fr; align-items:center; gap:8px; font-size:12px; color:#cfcbd6; }
.dev-scores .dev-dots { display:grid; grid-template-columns:repeat(5, 1fr); gap:4px; }
.dev-scores button { height:24px; border:1px solid #ffffff2e; border-radius:6px; background:none; color:#a5a3ad; font:12px/1 -apple-system, sans-serif; cursor:pointer; }
.dev-scores button[aria-pressed=true] { border-color:#d7c4a3; background:#d7c4a3; color:#17130e; }
.dev-piece .dev-note { margin:0; font-size:11px; color:#8e8c96; }
.dev-piece [hidden] { display:none!important; }
.dev-gchip { position:absolute; left:10px; top:10px; z-index:4; padding:3px 8px; border-radius:99px; background:#000c; color:#d7c4a3; font:11px/1.4 -apple-system, "PingFang SC", sans-serif; pointer-events:none; white-space:nowrap; }
.dev-gchip.is-cover { background:#d7c4a3; color:#17130e; }
.dev-piece footer span { margin-right:auto; font-size:11px; color:#8e8c96; }
.dev-piece footer button { padding:6px 14px; border:1px solid #ffffff2e; border-radius:99px; background:none; color:#ebe6de; font:inherit; cursor:pointer; }
.dev-piece footer button.is-main { border-color:#d7c4a3; background:#d7c4a3; color:#17130e; }
.dev-toast { position:fixed; left:50%; bottom:78px; z-index:2147483001; transform:translateX(-50%); display:flex; gap:12px; align-items:center; padding:8px 10px 8px 16px; border-radius:99px; background:#d7c4a3; color:#17130e; font:12px/1.4 -apple-system, "PingFang SC", sans-serif; box-shadow:0 10px 30px #0008; }
.dev-toast.is-error { background:#d8261d; color:#fff; }
.dev-toast button { padding:3px 10px; border-color:#17130e55; color:inherit; }
.dev-shot-tools { position:absolute; left:8px; right:8px; top:8px; z-index:5; display:flex; flex-wrap:wrap; gap:4px; font:11px/1 -apple-system, "PingFang SC", sans-serif; opacity:0; transition:opacity .2s; }
.lh-shot:hover .dev-shot-tools, .lh-shot.dev-panning .dev-shot-tools { opacity:1; }
@media (any-pointer:coarse) { .dev-shot-tools { opacity:1; } }
.dev-chip { position:absolute; left:8px; bottom:8px; z-index:5; padding:3px 8px; border-radius:99px; background:#000b; color:#d7c4a3; font:11px/1.4 -apple-system, "PingFang SC", sans-serif; touch-action:none; cursor:grab; }
.is-dev .lh-collection .lh-shot.dev-panning { touch-action:none; }
.dev-grip { position:absolute; right:0; bottom:0; z-index:6; width:26px; height:26px; cursor:nwse-resize; background:linear-gradient(135deg, transparent 50%, #d7c4a3 50%); opacity:.85; touch-action:none; }
.is-dev .lh-collection .lh-shot { cursor:grab; user-select:none; -webkit-user-select:none; transition:left .35s cubic-bezier(.2,.8,.2,1), top .35s cubic-bezier(.2,.8,.2,1), width .35s cubic-bezier(.2,.8,.2,1), height .35s cubic-bezier(.2,.8,.2,1); }
.is-dev .lh-collection .lh-shot-frame { cursor:inherit; }
.is-dev .lh-collection .lh-shot.dev-lift { z-index:50; cursor:grabbing; transition:none; box-shadow:0 30px 60px #000c; outline:2px solid #d7c4a3; opacity:.92; }
.is-dev .lh-collection .lh-shot.dev-panning { cursor:move; outline:2px dashed #d7c4a3; outline-offset:-2px; }
.is-dev .lh-gallery.dev-dragging .lh-shot:not(.dev-lift) { opacity:.75; }
.dev-shot-tools button { min-width:26px; height:26px; padding:0 7px; border:0; border-radius:99px; background:#000c; color:#cfcbd6; font:inherit; cursor:pointer; }
.dev-shot-tools button[aria-pressed=true] { background:#d7c4a3; color:#17130e; }
.dev-shot-tools button:hover { color:#fff; }
.dev-shot-tools .dev-gap { flex:1; }
.dev-shot-tools em { align-self:center; margin-right:4px; padding:4px 8px; border-radius:99px; background:#000c; font-style:normal; color:#d7c4a3; }
`;

export function initDev({ getData, rerender }) {
  const style = document.createElement('style'); style.textContent = CSS; document.head.append(style);
  const pill = el('button', 'dev-pill', '开发者模式'); pill.type = 'button';
  document.body.append(pill);
  let on = false, bar = null, hl = null, editor = null, toast = null, index = new Map(), nodes = [], hover = null, scanTimer = 0, raf = 0;
  const undo = [];

  // ---- the words: every string in the data, by what it says ----
  const buildIndex = () => {
    index = new Map();
    const data = getData();
    const walk = (node, file, path) => {
      if (typeof node === 'string') {
        const key = node.trim();
        if (key && key.length <= 600 && !/^(\/|https?:|#)/.test(key)) (index.get(key) || index.set(key, []).get(key)).push({ file, path });
      } else if (Array.isArray(node)) node.forEach((v, k) => walk(v, file, [...path, k]));
      else if (node && typeof node === 'object') Object.entries(node).forEach(([k, v]) => { if (!SKIP_KEYS.has(k)) walk(v, file, [...path, k]); });
    };
    Object.entries(data).forEach(([k, v]) => { if (k === 'collection') walk(v, 'collection', []); else if (!SKIP_KEYS.has(k)) walk(v, 'content', [k]); });
  };
  // the text on the page that is one of them
  const scan = () => {
    nodes = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode: n => (n.parentElement && !n.parentElement.closest('.dev-bar, .dev-edit, .dev-toast, .dev-pill, .dev-shot-tools, .dev-chip, .dev-piece, .gb-side, script, style, noscript') && index.has(n.data.trim()) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT),
    });
    for (let n = walker.nextNode(); n; n = walker.nextNode()) nodes.push(n);
    shotTools(); gameTools(); pileTools();
  };
  const rescan = () => { clearTimeout(scanTimer); scanTimer = setTimeout(scan, 250); };
  const mo = new MutationObserver(records => { if (on && !records.every(r => r.target.closest?.('.dev-edit, .dev-toast, .dev-bar'))) rescan(); });

  // the word under the pointer: found by where the text is drawn, so it works under layers that ignore the pointer
  const rectsOf = n => { const r = document.createRange(); r.selectNodeContents(n); return [...r.getClientRects()]; };
  const hit = (x, y) => {
    const top = document.elementFromPoint(x, y);
    let best = null;
    for (const n of nodes) {
      if (!n.isConnected) continue;
      const rects = rectsOf(n);
      if (!rects.some(r => x >= r.left - 2 && x <= r.right + 2 && y >= r.top - 2 && y <= r.bottom + 2)) continue;
      const s = getComputedStyle(n.parentElement);
      if (s.visibility === 'hidden' || Number(s.opacity) === 0) continue;
      const near = top && (n.parentElement.contains(top) || top.contains(n.parentElement));
      if (!best || (near && !best.near)) best = { n, near };
    }
    return best && best.n;
  };
  const outline = n => {
    if (!hl) { hl = el('div', 'dev-hl'); document.body.append(hl); }
    if (!n) { hl.style.opacity = 0; return; }
    const rs = rectsOf(n); if (!rs.length) { hl.style.opacity = 0; return; }
    const l = Math.min(...rs.map(r => r.left)), t = Math.min(...rs.map(r => r.top)), r = Math.max(...rs.map(r => r.right)), b = Math.max(...rs.map(r => r.bottom));
    Object.assign(hl.style, { left: `${l}px`, top: `${t}px`, width: `${r - l}px`, height: `${b - t}px`, opacity: 1 });
  };
  const onMove = e => {
    if (editor) return;
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => { hover = e.target.closest?.('.dev-bar, .dev-pill, .dev-shot-tools, .dev-piece') ? null : hit(e.clientX, e.clientY); outline(hover); });
  };
  // a press on a word is for editing, not for the page (no drag starts, no link opens); ⌥ clicks through
  const onDown = e => { if (hover && !e.altKey && !editor) { e.stopPropagation(); } };
  const onClick = e => {
    if (e.altKey || e.target.closest?.('.dev-bar, .dev-edit, .dev-toast, .dev-pill, .dev-shot-tools, .dev-piece')) return;
    if (editor && !e.target.closest('.dev-edit')) { e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); return close(true); }
    const n = hover || hit(e.clientX, e.clientY);
    if (!n) return;
    e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
    open(n);
  };

  // ---- editing one ----
  const label = p => `${p.file}.json › ${p.path.join(' › ')}`;
  function open(n) {
    const old = n.data.trim(), places = index.get(old) || [];
    const lead = n.data.match(/^\s*/)[0], tail = n.data.match(/\s*$/)[0];
    const same = nodes.filter(m => m.isConnected && m.data.trim() === old);
    editor = el('div', 'dev-edit');
    editor.innerHTML = `<p class="dev-where"></p><textarea rows="1" spellcheck="false"></textarea>
      ${places.length > 1 ? `<div class="dev-places"><p class="dev-where">这句话在数据里有 ${places.length} 处，勾上的一起改：</p>${places.map((p, k) => `<label><input type="checkbox" data-k="${k}" checked> ${esc(label(p))}</label>`).join('')}</div>` : ''}
      <div class="dev-row"><span>Enter 保存 · Shift+Enter 换行 · Esc 取消</span><button type="button" data-act="cancel">取消</button><button type="button" class="is-main" data-act="save">保存</button></div>`;
    editor.querySelector('.dev-where').textContent = places.length === 1 ? label(places[0]) : '改的是页面上这一处的文字';
    document.body.append(editor);
    const ta = editor.querySelector('textarea');
    ta.value = old;
    const fit = () => { ta.style.height = 'auto'; ta.style.height = `${Math.min(240, ta.scrollHeight + 2)}px`; };
    const place = () => {
      const rs = rectsOf(n); const r = rs[0] || { left: 20, bottom: 80, top: 60 };
      const w = editor.offsetWidth, h = editor.offsetHeight;
      const left = Math.max(12, Math.min(innerWidth - w - 12, r.left));
      const top = r.bottom + 10 + h < innerHeight ? r.bottom + 10 : Math.max(12, r.top - h - 10);
      Object.assign(editor.style, { left: `${left}px`, top: `${top}px` });
    };
    fit(); place(); ta.focus(); ta.select();
    outline(n);
    // the page follows the typing, everywhere the same words show
    ta.addEventListener('input', () => { fit(); same.forEach(m => { m.data = lead + ta.value + tail; }); outline(n); });
    ta.addEventListener('keydown', e => {
      if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); close(true); }
      if (e.key === 'Escape') { e.preventDefault(); close(false); }
    });
    editor.addEventListener('click', e => { const act = e.target.closest('[data-act]'); if (act) close(act.dataset.act === 'save'); });
    editor.state = { n, old, places, same, lead, tail, ta };
  }
  async function close(keep) {
    if (!editor) return;
    const { old, places, same, lead, tail, ta } = editor.state;
    const value = ta.value.trim();
    const chosen = places.filter((_, k) => { const box = editor.querySelector(`[data-k="${k}"]`); return !box || box.checked; });
    editor.remove(); editor = null; outline(null);
    if (!keep || value === old || !chosen.length) { same.forEach(m => { m.data = lead + old + tail; }); return; }
    if (!value) { same.forEach(m => { m.data = lead + old + tail; }); return say('不能存空的文字', true); }
    const edits = chosen.map(p => ({ file: p.file, path: p.path, old: valueAt(p), value: valueAt(p).replace(old, value) }));
    try {
      await post('/admin/api/text', { edits });
      edits.forEach((ed, k) => setAt(chosen[k], ed.value));
      undo.push(edits.map((ed, k) => ({ ...ed, place: chosen[k] })));
      buildIndex(); scan();
      say(`已保存 ${edits.length > 1 ? `${edits.length} 处` : ''}`, false, true);
    } catch (error) {
      same.forEach(m => { m.data = lead + old + tail; });
      say(`没存上：${error.message}`, true);
    }
  }
  async function undoLast() {
    const last = undo.pop(); if (!last) return;
    if (last.games) { try { await saveGames(last.games, false); say('已撤销 · 刷新页面后看到'); } catch (error) { undo.push(last); say(`撤销没成功：${error.message}`, true); } return; }
    try {
      await post('/admin/api/text', { edits: last.map(ed => ({ file: ed.file, path: ed.path, old: ed.value, value: ed.old })) });
      last.forEach(ed => setAt(ed.place, ed.old));
      // the page shows the old words again
      const from = last[0].value.trim(), to = last[0].old.trim();
      nodes.concat(textNodesWith(from)).forEach(m => { if (m.data.trim() === from) m.data = m.data.replace(from, to); });
      buildIndex(); scan();
      say('已撤销');
    } catch (error) { say(`撤销没成功：${error.message}`, true); }
  }
  const textNodesWith = text => { const out = [], w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); for (let n = w.nextNode(); n; n = w.nextNode()) if (n.data.trim() === text) out.push(n); return out; };
  const root = p => (p.file === 'collection' ? getData().collection : getData());
  const valueAt = p => p.path.reduce((node, k) => node[k], root(p));
  const setAt = (p, v) => { const parent = p.path.slice(0, -1).reduce((node, k) => node[k], root(p)); parent[p.path[p.path.length - 1]] = v; };

  // ---- the collection's wall: drag a photo to move it, its corner to resize it, and a few settings ----
  // Everything shows live (the wall is laid out again as you drag, with the page's own gallery-pack.js) and is
  // saved when you let go.
  const wallOf = () => document.querySelector('.lh-collection .lh-gallery');
  const items = () => getData().collection.collection.items;
  const shownOrder = () => [...wallOf().querySelectorAll('.lh-shot:not([hidden])')].map(f => Number(f.dataset.item));
  // lay the wall out for an order (and any piece changed for the moment), as the page would
  function preview(order, swap = new Map()) {
    const wall = wallOf(), photos = getData().collection.photos || {};
    const pieces = order.map(k => { const item = swap.get(k) || items()[k]; const [w, h] = photos[item.photos[0]] || [3, 4]; return { k, item, ratio: w / h }; });
    const { spots, height } = layout(pieces, wall.clientWidth);
    pieces.forEach(p => {
      const s = spots.get(p), f = wall.querySelector(`.lh-shot[data-item="${p.k}"]`);
      Object.assign(f.style, { left: `${s.x}px`, top: `${s.y}px`, width: `${s.w}px`, height: `${s.h}px` });
    });
    if (!wall.classList.contains('is-clipped')) wall.style.height = `${height}px`;
    return spots;
  }
  function shotTools() {
    const wall = wallOf();
    if (!wall) return;
    if (!wall.dataset.dev) { wall.dataset.dev = '1'; wall.addEventListener('pointerdown', onWallDown); wall.addEventListener('click', onWallClick, true); wall.addEventListener('dragstart', e => e.preventDefault()); }
    wall.querySelectorAll('.lh-shot').forEach(fig => {
      if (fig.querySelector('.dev-shot-tools')) return;
      const k = Number(fig.dataset.item), item = items()[k]; if (!item) return;
      const size = item.size || 's', many = item.photos.length > 1;
      const tools = el('div', 'dev-shot-tools');
      tools.innerHTML = `${SIZES.map(([s, cn]) => `<button type="button" data-size="${s}" aria-pressed="${s === size}" title="${cn}">${cn}</button>`).join('')}<span class="dev-gap"></span>
        <button type="button" data-pan aria-pressed="false" title="拖动照片，决定裁掉一点时留下哪里">取景</button>
        ${many ? `<button type="button" data-cycle aria-pressed="${item.cycle !== false}" title="${item.photos.length} 张照片轮流换">轮播</button>` : ''}
        <button type="button" data-whole aria-pressed="${item.crop === false}" title="永远完整显示，不裁">完整</button>
        <button type="button" data-side aria-pressed="${item.side === 'right'}" title="一样好时靠右放">靠右</button>`;
      const chip = el('span', 'dev-chip', `⠿ ${k + 1} · ${SIZES.find(([s]) => s === size)[1]}${many && item.cycle === false ? ' · 不轮播' : ''}${item.crop === false ? ' · 完整' : ''}`);
      const grip = el('span', 'dev-grip'); grip.title = '拖动改大小';
      tools.addEventListener('click', e => {
        e.preventDefault(); e.stopPropagation();
        const b = e.target.closest('button'); if (!b) return;
        if (b.dataset.size) change(k, x => { if (b.dataset.size === 's') delete x.size; else x.size = b.dataset.size; });
        else if (b.hasAttribute('data-pan')) { const on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', String(on)); fig.classList.toggle('dev-panning', on); }
        else if (b.hasAttribute('data-cycle')) change(k, x => { if (x.cycle === false) delete x.cycle; else x.cycle = false; });
        else if (b.hasAttribute('data-whole')) change(k, x => { if (x.crop === false) delete x.crop; else x.crop = false; });
        else if (b.hasAttribute('data-side')) change(k, x => { if (x.side === 'right') delete x.side; else x.side = 'right'; });
      });
      fig.append(tools, chip, grip);
    });
  }
  let gesture = null, justDragged = 0;
  function onWallDown(e) {
    if (!on || e.button !== 0 || e.target.closest('.dev-shot-tools')) return;
    const fig = e.target.closest('.lh-shot'); if (!fig) return;
    const k = Number(fig.dataset.item), wall = wallOf(), box = fig.getBoundingClientRect();
    const kind = e.target.closest('.dev-grip') ? 'size' : fig.classList.contains('dev-panning') ? 'pan' : 'move';
    // on a touch screen a photo is moved by its number tag (a drag elsewhere scrolls the page)
    if (kind === 'move' && e.pointerType === 'touch' && !e.target.closest('.dev-chip')) return;
    gesture = { kind, k, fig, x0: e.clientX, y0: e.clientY, box, started: kind !== 'move', order: shownOrder(), wall };
    if (kind === 'pan') {
      const img = fig.querySelector('img.is-first'), [fx, fy] = (getComputedStyle(fig).getPropertyValue('--focus').trim() || '50% 50%').split(' ').map(parseFloat);
      const r = img.naturalWidth / img.naturalHeight || 0.75, bw = box.width, bh = box.height;
      Object.assign(gesture, { fx, fy, overX: Math.max(0, bh * r - bw), overY: Math.max(0, bw / r - bh) });
    }
    if (kind !== 'move') { e.preventDefault(); e.stopPropagation(); }
    fig.setPointerCapture?.(e.pointerId);
    addEventListener('pointermove', onWallMove);
    addEventListener('pointerup', onWallUp, { once: true });
    addEventListener('pointercancel', onWallUp, { once: true });
  }
  function onWallMove(e) {
    const g = gesture; if (!g) return;
    const dx = e.clientX - g.x0, dy = e.clientY - g.y0;
    if (g.kind === 'pan') {
      g.fx2 = Math.round(Math.min(100, Math.max(0, g.fx - (g.overX ? dx / g.overX * 100 : 0))));
      g.fy2 = Math.round(Math.min(100, Math.max(0, g.fy - (g.overY ? dy / g.overY * 100 : 0))));
      g.fig.style.setProperty('--focus', `${g.fx2}% ${g.fy2}%`);
      return;
    }
    if (g.kind === 'size') {
      // the size whose width is nearest to where the corner is
      const { cols, gap, span } = metrics(g.wall.clientWidth), col = (g.wall.clientWidth - gap * (cols - 1)) / cols;
      const want = g.box.width + Math.max(dx, dy * (g.box.width / g.box.height));
      const size = SIZES.map(([s]) => s).reduce((a, s) => (Math.abs(col * span[s] + gap * (span[s] - 1) - want) < Math.abs(col * span[a] + gap * (span[a] - 1) - want) ? s : a), 's');
      if (size !== g.size) {
        g.size = size;
        preview(g.order, new Map([[g.k, { ...items()[g.k], size }]]));
        g.fig.querySelector('.dev-chip').textContent = `⠿ ${g.k + 1} · ${SIZES.find(([s]) => s === size)[1]}`;
      }
      return;
    }
    if (!g.started) {
      if (Math.hypot(dx, dy) < 7) return;
      g.started = true; g.fig.classList.add('dev-lift'); g.wall.classList.add('dev-dragging');
    }
    // the dragged photo follows the pointer; the others make room where it would go
    const place = () => { const r = g.wall.getBoundingClientRect(); g.fig.style.transform = `translate(${e.clientX - g.x0 + g.box.left - r.left - g.fig.offsetLeft}px, ${e.clientY - g.y0 + g.box.top - r.top - g.fig.offsetTop}px)`; };
    place();
    if (performance.now() - (g.at || 0) < 220) return;
    const over = [...g.wall.querySelectorAll('.lh-shot:not([hidden])')].find(f => {
      if (f === g.fig) return false; const r = f.getBoundingClientRect();
      return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
    });
    if (!over) return;
    const r = over.getBoundingClientRect(), t = Number(over.dataset.item), after = e.clientX > r.left + r.width / 2;
    const order = g.order.filter(k => k !== g.k);
    order.splice(order.indexOf(t) + (after ? 1 : 0), 0, g.k);
    if (order.join() === g.order.join()) return;
    g.order = order; g.at = performance.now();
    preview(order); place();
  }
  async function onWallUp() {
    removeEventListener('pointermove', onWallMove);
    removeEventListener('pointerup', onWallUp); removeEventListener('pointercancel', onWallUp);
    const g = gesture; gesture = null; if (!g) return;
    if (g.kind === 'pan') { justDragged = performance.now(); if (g.fx2 !== undefined) change(g.k, x => { x.focus = `${g.fx2}% ${g.fy2}%`; if (x.focus === '50% 50%') delete x.focus; }); return; }
    if (g.kind === 'size') { justDragged = performance.now(); if (g.size && g.size !== (items()[g.k].size || 's')) change(g.k, x => { if (g.size === 's') delete x.size; else x.size = g.size; }); return; }
    if (!g.started) return;
    justDragged = performance.now();
    g.fig.classList.remove('dev-lift'); g.fig.style.transform = ''; g.wall.classList.remove('dev-dragging');
    // the new order: the photos showing in their new order, the hidden ones (another kind) where they were
    const all = items(), shown = new Set(g.order), before = JSON.stringify(all);
    const slots = all.map((_, k) => k).filter(k => shown.has(k));
    const moved = all.slice();
    slots.forEach((slot, n) => { moved[slot] = all[g.order[n]]; });
    if (JSON.stringify(moved) === before) return;
    all.splice(0, all.length, ...moved);
    save(before);
  }
  // a click right after a drag is not a click; in 取景 a click does nothing; otherwise it opens the piece to edit
  // (with ⌥ held, the photo opens as usual)
  function onWallClick(e) {
    const f = e.target.closest('.lh-shot'); if (!f || e.target.closest('.dev-shot-tools')) return;
    if (e.altKey && performance.now() - justDragged >= 300) return;
    e.preventDefault(); e.stopPropagation();
    if (performance.now() - justDragged < 300 || f.classList.contains('dev-panning')) return;
    openPiece(Number(f.dataset.item));
  }
  function change(k, fn) { const before = JSON.stringify(items()); fn(items()[k]); if (JSON.stringify(items()) !== before) save(before); }
  async function save(before) {
    const all = items();
    try {
      await post('/admin/api/collection', all);
      const y = scrollY, filter = document.querySelector('.lh-collection [data-filter][aria-pressed=true]')?.dataset.filter;
      const panning = [...document.querySelectorAll('.lh-shot.dev-panning')].map(f => f.dataset.item);
      const moreOpen = !document.querySelector('.lh-col-more') || document.querySelector('.lh-col-more').hidden;
      rerender();
      // back as it was: the same filter, the wall opened, the same place on the page, the photos already shown
      if (filter) document.querySelector(`.lh-collection [data-filter="${filter}"]`)?.click();
      if (moreOpen) document.querySelector('.lh-col-more:not([hidden]) button')?.click();
      document.querySelectorAll('.lh-collection .lh-shot').forEach(f => f.classList.add('is-in'));
      scrollTo(0, y);
      buildIndex(); scan();
      panning.forEach(k => { const f = document.querySelector(`.lh-collection .lh-shot[data-item="${k}"]`); f?.classList.add('dev-panning'); f?.querySelector('[data-pan]')?.setAttribute('aria-pressed', 'true'); });
      say('已保存');
    } catch (error) {
      all.splice(0, all.length, ...JSON.parse(before));
      say(`没存上：${error.message}`, true);
      rerender();
    }
  }

  // ---- one piece: click it on the wall (⌥-click opens the photo as usual) ----
  // Its name, its IP (where it is from), a line about it (all three show under the photo when it is opened), its
  // kind; which photo is the one on the wall (the first; with 轮播 the others follow it) and whether they take turns.
  const KINDS = [['figure', '手办'], ['plush', '玩偶'], ['thing', '小物件'], ['home', '家里']];
  let piece = null;
  function openPiece(k) {
    closePiece();
    const item = items()[k];
    const thumb = name => `/assets/louvre/${name.toLowerCase()}-t.jpg`;
    piece = el('div', 'dev-piece');
    piece.innerHTML = `<header><b>第 ${k + 1} 件</b><button type="button" data-close aria-label="关闭">×</button></header>
      <label>名字<input name="title" type="text"></label>
      <label>IP · 出处<input name="from" type="text" placeholder="比如 海贼王、漫威，没有就空着"></label>
      <label>画面描述<textarea name="note" rows="3" placeholder="点开照片时，名字下面那一行"></textarea></label>
      <label>种类<select name="kind">${KINDS.map(([v, cn]) => `<option value="${v}">${cn}</option>`).join('')}</select></label>
      <div class="dev-piece-photos"><p>墙上显示哪一张${item.photos.length > 1 ? '（点一张换上去）' : ''}</p><div>${item.photos.map((name, n) => `<button type="button" data-pick="${esc(name)}" aria-pressed="${!n}"><img src="${thumb(name)}" alt=""></button>`).join('')}</div>
        ${item.photos.length > 1 ? `<label class="dev-check"><input name="cycle" type="checkbox"> 轮播：几张照片在墙上轮流换</label>` : ''}</div>
      <footer><span>Enter 保存 · Esc 关闭</span><button type="button" data-close>取消</button><button type="button" class="is-main" data-save>保存</button></footer>`;
    const f = name => piece.querySelector(`[name="${name}"]`);
    f('title').value = item.title || ''; f('from').value = item.from || ''; f('note').value = item.note || ''; f('kind').value = item.kind || 'figure';
    if (f('cycle')) f('cycle').checked = item.cycle !== false;
    let lead = item.photos[0];
    piece.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.hasAttribute('data-close')) closePiece();
      else if (b.dataset.pick) { lead = b.dataset.pick; piece.querySelectorAll('[data-pick]').forEach(p => p.setAttribute('aria-pressed', String(p === b))); }
      else if (b.hasAttribute('data-save')) savePiece();
    });
    piece.addEventListener('keydown', e => {
      if (e.key === 'Escape') { e.preventDefault(); closePiece(); }
      if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && e.target.tagName !== 'TEXTAREA') { e.preventDefault(); savePiece(); }
    });
    function savePiece() {
      const title = f('title').value.trim();
      if (!title) { f('title').focus(); return say('名字不能空着', true); }
      change(k, x => {
        x.title = title;
        for (const key of ['from', 'note']) { const v = f(key).value.trim(); if (v) x[key] = v; else delete x[key]; }
        x.kind = f('kind').value;
        if (lead !== x.photos[0]) x.photos = [lead, ...x.photos.filter(p => p !== lead)];
        if (f('cycle')) { if (f('cycle').checked) delete x.cycle; else x.cycle = false; }
      });
      closePiece();
    }
    document.body.append(piece);
    f('title').focus(); f('title').select();
  }
  function closePiece() { piece?.remove(); piece = null; }

  // ---- the three photos beside the collection's title: click one, then the photo to put there ----
  function pileTools() {
    const prints = document.querySelector('.lh-col-prints');
    if (!prints || prints.dataset.dev) return;
    prints.dataset.dev = '1';
    prints.addEventListener('click', e => {
      if (!on || e.altKey) return;
      const slot = e.target.closest('[data-slot]'); if (!slot) return;
      e.preventDefault(); e.stopPropagation();
      openPile(Number(slot.dataset.slot));
    }, true);
  }
  function openPile(slot) {
    closePiece();
    const now = [...document.querySelectorAll('.lh-col-prints [data-name]')].map(i => i.dataset.name);
    const thumb = name => `/assets/louvre/${name.toLowerCase()}-t.jpg`;
    piece = el('div', 'dev-piece');
    piece.innerHTML = `<header><b>标题旁的第 ${slot + 1} 张</b><button type="button" data-close aria-label="关闭">×</button></header>
      <div class="dev-piece-photos"><p>点一张换上去（保存后「最近更新」变成今天）</p><div>${items().flatMap(item => item.photos.map(name => `<button type="button" data-pick="${esc(name)}" aria-pressed="${name === now[slot]}" title="${esc(item.title)}"><img src="${thumb(name)}" alt="" loading="lazy"></button>`)).join('')}</div></div>`;
    piece.addEventListener('click', async e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.hasAttribute('data-close')) return closePiece();
      if (!b.dataset.pick) return;
      const pile = [...now]; pile[slot] = b.dataset.pick;
      try {
        const out = await post('/admin/api/pile', { pile });
        const col = getData().collection.collection; col.pile = out.pile; col.updated = out.updated;
        closePiece(); const y = scrollY; rerender(); scrollTo(0, y); buildIndex(); scan();
        say('已保存');
      } catch (error) { say(`没存上：${error.message}`, true); }
    });
    piece.addEventListener('keydown', e => { if (e.key === 'Escape') { e.preventDefault(); closePiece(); } });
    document.body.append(piece);
  }

  // ---- the games page: click a game's poster (in the shelf, the top ten or on the stage) to set where it stands in
  // the default order, whether it is on the cover (the few the stage turns through) and in which place there, and
  // how hard it is. Its words (name, line) are edited like any other words on the page. ----
  const games = () => getData().collection.games;
  const AXES = () => games().axes || [['easy', '上手'], ['brain', '烧脑'], ['fun', '欢乐'], ['depth', '深度'], ['talk', '互动']];
  const statsOf = g => Object.fromEntries(AXES().map(([a]) => [a, (g.stats && g.stats[a]) || 3]));
  const gamesNow = () => { const gs = games(); return { order: gs.items.map(g => g.id), hero: [...(gs.hero || [])], levels: Object.fromEntries(gs.items.map(g => [g.id, g.level || 2])), times: Object.fromEntries(gs.items.map(g => [g.id, [...g.time]])), styles: Object.fromEntries(gs.items.map(g => [g.id, [...(g.style || [])]])), names: Object.fromEntries(gs.items.map(g => [g.id, [g.name, g.en || '']])), stats: Object.fromEntries(gs.items.map(g => [g.id, statsOf(g)])) }; };
  function gameTools() {
    const gx = document.querySelector('.gx'); if (!gx) return;
    const ids = games().items.map(g => g.id), hero = games().hero || [];
    gx.querySelectorAll('.gx-grid > li[data-id]').forEach(li => {
      let chip = li.querySelector(':scope > .dev-gchip');
      if (!chip) { chip = el('span', 'dev-gchip'); li.append(chip); }
      const h = hero.indexOf(li.dataset.id), text = `#${ids.indexOf(li.dataset.id) + 1}${h >= 0 ? ` · 封面 ${h + 1}` : ''}`;
      if (chip.textContent !== text) chip.textContent = text;
      if (chip.classList.contains('is-cover') !== h >= 0) chip.classList.toggle('is-cover', h >= 0);
    });
  }
  function onGameClick(e) {
    if (!on || e.altKey || e.target.closest?.('.dev-bar, .dev-edit, .dev-toast, .dev-pill, .dev-piece')) return;
    const t = e.target.closest?.('.gx [data-open], .gx [data-full]'); if (!t) return;
    e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
    openGame(t.dataset.open || document.querySelector('.gx-poster-in')?.dataset.poster);
  }
  function openGame(id) {
    closePiece();
    const gs = games(), all = gs.items, k = all.findIndex(g => g.id === id); if (k < 0) return;
    const g = all[k], hero = gs.hero || [], h = hero.indexOf(id), levels = gs.levels || [[1, '轻松'], [2, '要动点脑'], [3, '烧脑']];
    piece = el('div', 'dev-piece');
    piece.innerHTML = `<header><b>${esc(g.name)}</b><button type="button" data-close aria-label="关闭">×</button></header>
      <label>名字<input name="cn" type="text" autocomplete="off" maxlength="24"></label>
      <label>英文名<input name="en" type="text" autocomplete="off" maxlength="48"></label>
      <label>默认顺序里排第几（1–${all.length}）<span class="dev-step"><button type="button" data-step="-1" aria-label="往前一位">↑</button><input name="at" type="number" min="1" max="${all.length}"><button type="button" data-step="1" aria-label="往后一位">↓</button></span></label>
      <label class="dev-check"><input name="cover" type="checkbox"> 放上封面（展台上可以切换的那几盒）</label>
      <label data-cover-at>封面上排第几<input name="coverAt" type="number" min="1"></label>
      <p class="dev-note" data-cover-note></p>
      <label>难度<select name="level">${levels.map(([v, cn]) => `<option value="${v}">${esc(cn)}</option>`).join('')}</select></label>
      <label>时长（分钟）<span class="dev-range"><input name="t0" type="number" min="1" max="600"><span>到</span><input name="t1" type="number" min="1" max="600"></span></label>
      <label>标签（用 / 分开，最多 4 个）<input name="tags" type="text" autocomplete="off" placeholder="出牌 / 组合"></label>
      <div class="dev-scores"><p class="dev-note">五维图（1–5）</p>${AXES().map(([a, cn]) => `<div><span>${esc(cn)}</span><span class="dev-dots">${[1, 2, 3, 4, 5].map(v => `<button type="button" data-score="${a}" data-v="${v}" aria-pressed="false">${v}</button>`).join('')}</span></div>`).join('')}</div>
      <p class="dev-note">一句话、玩法这些字：关掉这里，直接点页面上的字改。</p>
      <footer><span>Enter 保存 · Esc 关闭</span><button type="button" data-close>取消</button><button type="button" class="is-main" data-save>保存</button></footer>`;
    const f = name => piece.querySelector(`[name="${name}"]`);
    f('at').value = k + 1; f('cover').checked = h >= 0; f('level').value = String(g.level || 2);
    f('t0').value = g.time[0]; f('t1').value = g.time[1]; f('tags').value = (g.style || []).join(' / '); f('cn').value = g.name; f('en').value = g.en || '';
    const scores = statsOf(g);
    const showScores = () => piece.querySelectorAll('[data-score]').forEach(b => b.setAttribute('aria-pressed', String(scores[b.dataset.score] === Number(b.dataset.v))));
    showScores();
    const coverRoom = () => hero.filter(x => x !== id).length + 1;
    const showCover = () => {
      const yes = f('cover').checked, n = coverRoom();
      piece.querySelector('[data-cover-at]').hidden = !yes;
      f('coverAt').max = n;
      if (yes && !f('coverAt').value) f('coverAt').value = h >= 0 ? h + 1 : n;
      piece.querySelector('[data-cover-note]').textContent = yes ? `封面上一共 ${n} 盒${n > 6 ? '；展台只显示前 6 盒' : ''}。第 1 盒是打开页面时先看到的。` : `现在封面上有 ${hero.length} 盒。`;
    };
    showCover();
    piece.addEventListener('change', e => { if (e.target === f('cover')) showCover(); });
    piece.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.hasAttribute('data-close')) closePiece();
      else if (b.dataset.score) { scores[b.dataset.score] = Number(b.dataset.v); showScores(); }
      else if (b.dataset.step) f('at').value = Math.min(all.length, Math.max(1, (Number(f('at').value) || k + 1) + Number(b.dataset.step)));
      else if (b.hasAttribute('data-save')) saveGame();
    });
    piece.addEventListener('keydown', e => {
      if (e.key === 'Escape') { e.preventDefault(); closePiece(); }
      if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); saveGame(); }
    });
    async function saveGame() {
      const at = Math.round(Number(f('at').value)), coverAt = Math.round(Number(f('coverAt').value)) || coverRoom(), level = Number(f('level').value);
      if (!(at >= 1 && at <= all.length)) { f('at').focus(); return say(`排第几要在 1 到 ${all.length} 之间`, true); }
      const t0 = Math.round(Number(f('t0').value)), t1 = Math.round(Number(f('t1').value) || t0);
      if (!(t0 >= 1 && t1 >= t0 && t1 <= 600)) { f('t0').focus(); return say('时长是从几分钟到几分钟，前面的不能比后面大', true); }
      const cn = f('cn').value.trim(), en = f('en').value.trim();
      if (!cn) { f('cn').focus(); return say('名字不能空着', true); }
      const tags = f('tags').value.split(/[\/、,，|]/).map(t => t.trim()).filter(Boolean);
      if (!tags.length || tags.length > 4 || tags.some(t => t.length > 8)) { f('tags').focus(); return say('标签要 1 到 4 个，每个不超过 8 个字', true); }
      const next = gamesNow();
      next.order = next.order.filter(x => x !== id); next.order.splice(at - 1, 0, id);
      next.hero = next.hero.filter(x => x !== id);
      if (f('cover').checked) next.hero.splice(Math.min(Math.max(1, coverAt), next.hero.length + 1) - 1, 0, id);
      next.levels[id] = level;
      next.times[id] = [t0, t1];
      next.styles[id] = tags;
      next.names[id] = [cn, en];
      next.stats[id] = { ...scores };
      closePiece();
      try { await saveGames(next); say('已保存 · 刷新页面后看到', false, true); } catch (error) { say(`没存上：${error.message}`, true); }
    }
    document.body.append(piece);
    f('at').focus(); f('at').select();
  }
  // save the order, the cover, the levels, names, tags and scores
  async function saveGames(next, remember = true) {
    const gs = games(), before = gamesNow();
    await post('/admin/api/games', { order: next.order, hero: next.hero, rails: gs.rails || [], levels: next.levels, times: next.times, styles: next.styles, names: next.names, stats: next.stats });
    const byId = Object.fromEntries(gs.items.map(g => [g.id, g]));
    gs.items.splice(0, gs.items.length, ...next.order.map(i => byId[i]));
    gs.hero = next.hero;
    gs.items.forEach(g => { g.level = next.levels[g.id]; g.time = next.times[g.id]; g.style = next.styles[g.id]; [g.name, g.en] = next.names[g.id]; g.stats = next.stats[g.id]; });
    if (remember) undo.push({ games: before });
    // the page is not drawn again: it stays where it is, and shows the change after a manual refresh
  }

  // ---- on and off ----
  function setOn(value) {
    on = value;
    localStorage.setItem(ON_KEY, on ? '1' : '');
    pill.hidden = on;
    document.documentElement.classList.toggle('is-dev', on);
    dispatchEvent(new Event('devmode')); // the 留言板 (guestbook.js) turns its notes into a list to arrange
    if (on) {
      bar = el('div', 'dev-bar');
      bar.innerHTML = `<b>开发者模式</b><span>指到文字会出虚线框，点一下就能改（按住 ⌥ 点，照常点开）。收藏墙：点照片改名字和出处，拖照片换位置，拖右下角改大小。桌游：点海报改名字、标签、默认顺序、封面、难度、时长和五维图。留言板：拖动排序、编辑、取下来。</span>
        <a href="/admin" target="_blank">整理收藏 ↗</a><a href="/admin/games" target="_blank">整理桌游 ↗</a><button type="button" data-undo>撤销</button><button type="button" data-off>退出</button>`;
      bar.querySelector('[data-off]').addEventListener('click', () => setOn(false));
      bar.querySelector('[data-undo]').addEventListener('click', undoLast);
      document.body.append(bar);
      buildIndex(); scan();
      mo.observe(document.body, { childList: true, subtree: true });
      addEventListener('pointermove', onMove, { passive: true });
      addEventListener('pointerdown', onDown, true);
      addEventListener('click', onClick, true);
      addEventListener('click', onGameClick, true);
    } else {
      if (editor) close(false);
      closePiece();
      bar?.remove(); bar = null; outline(null); hover = null;
      mo.disconnect();
      document.querySelectorAll('.dev-shot-tools, .dev-chip, .dev-grip, .dev-gchip').forEach(t => t.remove());
      document.querySelectorAll('.dev-panning').forEach(f => f.classList.remove('dev-panning'));
      removeEventListener('pointermove', onMove);
      removeEventListener('pointerdown', onDown, true);
      removeEventListener('click', onClick, true);
      removeEventListener('click', onGameClick, true);
    }
  }
  pill.addEventListener('click', () => setOn(true));
  if (localStorage.getItem(ON_KEY) || new URLSearchParams(location.search).has('dev')) setOn(true);
  // after the app draws a page: look again
  return { refresh: () => { if (on) { buildIndex(); rescan(); } } };

  function say(text, error = false, canUndo = false) {
    toast?.remove();
    toast = el('div', `dev-toast${error ? ' is-error' : ''}`);
    toast.textContent = text;
    if (canUndo) { const b = el('button', '', '撤销'); b.type = 'button'; b.addEventListener('click', () => { toast.remove(); undoLast(); }); toast.append(b); }
    document.body.append(toast);
    const t = toast; setTimeout(() => t.remove(), error ? 6000 : 3500);
  }
}

async function post(url, body) {
  const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Admin': '1' }, body: JSON.stringify(body) });
  const out = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(out.error || (res.status === 404 ? '这个服务器不能保存（要用 serve.py 起的本地站）' : String(res.status)));
  return out;
}
function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
function esc(s) { return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
