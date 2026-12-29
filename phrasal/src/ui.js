// さわる操作: 4方向フリック / 線をなぞる / 光る所をさわる。時間は「待つ」もここ
import { view } from './stage.js'; import { $, el, color, burst, streak, shake, flash } from './fx.js'; import { sfx, audio } from './sound.js'; import { PT } from './expr.js'; import { icon as cimg, did } from './coreimg.js'; import { PATHS } from './shots.js';
// ---- 時間。場面を変えると、前の場面の「待つ」は二度と動かない ----
let tok = 0; const timers = []; export const alive = () => tok;
export const newScene = () => { ++tok; timers.length = 0; I = null; $('#ui').innerHTML = ''; return tok; };
export const ff = { on: false, t: null, used: {}, n: 0, done: null };   // 早送り: 目的の画面まで、見せずに進める(アルバムの「ここで選ぶ」)
export const ffStart = (t, done) => Object.assign(ff, { on: true, t, used: {}, n: 0, done }), ffEnd = () => { if (!ff.on) return; ff.on = false; ff.done && ff.done(); }, ffAt = k => { if (ff.on && ff.t.at === k) ffEnd(); return ff.on; };
export const skipT = () => { if (++ff.n > 5000) ffEnd(); const my = tok; return new Promise(r => setTimeout(() => { if (my === tok) r(); }, 0)); };
const PREF = ['mix', 'look', 'bag', 'tag', 'desk', 'ok', 'ask', 'door', 'go', 'key'], ffHot = ks => { const u = k => ff.used[k] || 0, r = k => { const i = PREF.indexOf(k); return i < 0 ? 99 : i; }, via = ff.t.via || [], k = via.find(k => ks.includes(k) && u(k) < via.filter(x => x === k).length) || ks.slice().sort((a, b) => u(a) - u(b) || r(a) - r(b))[0]; ff.used[k] = u(k) + 1; return k; };
export const wait = s => ff.on ? skipT() : new Promise(res => timers.push({ s, res, tok }));
export function waitTap(s, min = .7) { if (ff.on) return skipT(); return new Promise(res => { const t = { s, res: () => { if (I === m) I = null; res(); }, tok }, m = { down() { if (t.age >= min) t.s = 0; } }; t.age = 0; timers.push(t); setTimeout(() => { if (t.tok === tok && !I) I = m; }, 60); }); }
export function tickTimers(dt) { for (let i = timers.length - 1; i >= 0; i--) { const t = timers[i]; if (t.tok !== tok) { timers.splice(i, 1); continue; } t.s -= dt; if (t.age != null) t.age += dt; if (t.s <= 0) { timers.splice(i, 1); t.res(); } } }
// ---- 指 ----
export let I = null; export const setInput = m => { I = m; };
export function bindInput(root) {
  let id = null; const pos = e => { const r = root.getBoundingClientRect(); return [(e.clientX - r.left) / view.k, (e.clientY - r.top) / view.k]; };
  root.addEventListener('pointerdown', e => { audio.unlock(); if (e.target.closest('button,.album,.menu,.solo,.rres,.rg')) return; id = e.pointerId; try { root.setPointerCapture(id); } catch (x) { } I && I.down && I.down(...pos(e)); });
  root.addEventListener('pointermove', e => { if (e.pointerId === id && I && I.move) I.move(...pos(e)); });
  for (const n of ['pointerup', 'pointercancel']) root.addEventListener(n, e => { if (e.pointerId === id) { id = null; I && I.up && I.up(...pos(e)); } });
  window.addEventListener('keydown', e => { const d = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' }[e.key]; if (d && I && I.dir) { e.preventDefault(); I.dir(d); } });
}
export const cy = v => view.h / 2 + v;   // 表の「真ん中から」を画面の位置に
export function tip(t, y, sub = '') { document.querySelectorAll('.tip').forEach(x => x.remove()); const d = el('tip', `<span>${t}</span>${sub ? `<small>${sub}</small>` : ''}`); d.style.top = y + 'px'; return d; }
export const untip = () => document.querySelectorAll('.tip').forEach(x => x.remove());
export function toast(t, ms = 1900, y = view.h * .7) { document.querySelectorAll('.toast').forEach(x => x.remove()); const d = el('toast', `<span>${t}</span>`); d.style.top = y + 'px'; setTimeout(() => d.remove(), ms); }
// ---- 4方向。opts = { up: ['OFF', 済んだか], … } ----
export function wheel(center, opts, { y = 0, title = '', word = null, limit = 0, goal = false, id = center, ok: okd = null } = {}) {
  if (ff.on) { if (ff.t.pick === id) ffEnd(); else { const k = (ff.t.choose || {})[id] || okd || Object.keys(opts)[0]; return skipT().then(() => k); } }
  return new Promise(res => {
    const off = opts.down ? 168 : 74, Y = Math.min(cy(y), view.h - off - 58), d = el('wheel'); d.style.setProperty('--y', Y + 'px'); document.querySelectorAll('.toast').forEach(x => x.remove()); const fs = (k, t) => k === 'left' || k === 'right' ? Math.min(21, 92 / (t.length * .93)) : Math.min(21, 190 / (t.length * .93)); d.innerHTML = `<div class="hub ${/[^\x00-\x7f]/.test(center) ? 'jp' : ''}">${center}</div>` + Object.entries(opts).map(([k, [t, done]], i) => `<button class="opt ${k} ${done ? 'done' : ''}" data-k="${k}" style="--c:${color(word || t)};font-size:${fs(k, t)}px;animation-delay:${i * .05}s">${t}</button>`).join('');
    const tp = tip(title || 'はらって組み合わせる', Y + off); if (goal) tp.classList.add('goalT'); if (goal === 'ask') tp.classList.add('askT'); let s = null, ok = true; const my = tok;
    const go = k => { if (!ok || !opts[k] || my !== tok) return; ok = false; I = null; const o = d.querySelector('.opt.' + k); sfx.throwW(); d.querySelectorAll('.opt').forEach(x => x !== o && x.classList.add('off')); o.classList.add('go'); setTimeout(() => { sfx.star(5); burst(180, Y, 18, { v: 360, c: [color(word || opts[k][0]), '#fff'] }); shake(6); d.remove(); tp.remove(); if (my === tok) res(k); }, 170); };
    d.querySelectorAll('button').forEach(b => { b.onclick = () => go(b.dataset.k); }); if (limit) wait(limit).then(() => { if (!ok) return; ok = false; I = null; d.remove(); tp.remove(); res('none'); });
    I = { down(x, y) { s = [x, y]; }, move(x, y) { if (!s) return; const a = x - s[0], b = y - s[1]; if (Math.hypot(a, b) < 34) return; const k = Math.abs(a) > Math.abs(b) ? (a > 0 ? 'right' : 'left') : b > 0 ? 'down' : 'up'; if (opts[k]) go(k); s = null; }, up() { s = null; }, dir: go };
  });
}
// 小さい語のイメージを見せる札
export function core(p, y, pic = true) { const e = PT[p], d = el('core' + (pic ? ' pic' : ''), `${pic ? cimg(p) : ''}<b>${p}</b><span>${e[0]}</span>`); d.style.setProperty('--c', e[1]); d.style.top = Math.max(98, y) + 'px'; if (pic) did.p = p; return d; }
// ---- 線をなぞる。onP(0〜1) ----
export const HAND = '<path d="M-9 4V-20a6 6 0 0 1 12 0V-6l13 3q7 2 6 9l-2 12q-2 8-10 8H3q-5 0-8-4L-17 11q-3-5 1-8 4-2 7 1z" fill="#fff" stroke="#2a1240" stroke-width="3" stroke-linejoin="round"/>';
export function trace(name, { say = '', word = 'UP', onP = null, near = 58, sound = true, dx = 0 } = {}) {
  if (ff.on) { onP && onP(1); return skipT(); }
  return new Promise(res => {
    const pts = PATHS[name].map(([x, y]) => [x + dx, cy(y)]), c = color(word), n = pts.length, d = el('trace'), my = tok, line = pts.map(p => p.join()).join(' '); d.style.height = view.h + 'px';
    d.innerHTML = `<svg width="360" height="${view.h}" style="overflow:visible;position:absolute;left:0;top:0"><polyline points="${line}" fill="none" stroke="#fff" stroke-width="26" stroke-linecap="round" stroke-linejoin="round" opacity=".5"/><polyline points="${line}" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-dasharray="1 17"/><polyline class="p" points="" fill="none" stroke="${c}" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"/><circle class="e" cx="${pts[n - 1][0]}" cy="${pts[n - 1][1]}" r="19" fill="none" stroke="${c}" stroke-width="7"/><circle class="h" r="23" fill="${c}" stroke="#fff" stroke-width="6"/><g class="hand">${HAND}</g></svg>`;
    const P = d.querySelector('.p'), Hd = d.querySelector('.h'), hand = d.querySelector('.hand'), lowest = Math.max(...pts.map(p => p[1])), tp = say ? tip(say, Math.min(view.h - 74, lowest + 54)) : null; let i = 0, on = false, last = 0; const at = k => { Hd.setAttribute('cx', pts[k][0]); Hd.setAttribute('cy', pts[k][1]); }; at(0);
    const show = t => { if (my !== tok || !d.isConnected) return; if (!on) { const k = Math.min(n - 1, Math.floor(i + ((t / 1300) % 1.25) * (n - i))); hand.setAttribute('transform', `translate(${pts[k][0] + 6},${pts[k][1] + 26})`); hand.style.opacity = 1; } else hand.style.opacity = 0; requestAnimationFrame(show); }; requestAnimationFrame(show);
    const go = (x, y) => { let moved = false; for (let g = 0; g < 26 && i < n - 1; g++) { let best = -1; for (let k = i + 1; k <= Math.min(n - 1, i + 5); k++) if (Math.hypot(pts[k][0] - x, pts[k][1] - y) < near && Math.hypot(pts[k][0] - x, pts[k][1] - y) <= Math.hypot(pts[i][0] - x, pts[i][1] - y) + 1) best = k; if (best < 0) break; i = best; moved = true; } if (!moved) return; at(i); P.setAttribute('points', pts.slice(0, i + 1).map(p => p.join()).join(' ')); streak(pts[i][0], pts[i][1], c); const k = i / (n - 1); if (sound && k - last > .07) { last = k; sfx.trace(k); } onP && onP(k); if (i >= n - 1) { I = null; burst(pts[i][0], pts[i][1], 16, { v: 300, c: [c, '#fff'] }); d.remove(); tp && tp.remove(); res(); } };
    I = { down(x, y) { on = true; if (Math.hypot(x - pts[i][0], y - pts[i][1]) > 130) toast('光る丸から なぞってね', 1100); go(x, y); }, move: go, up() { on = false; }, dir() { const p = pts[Math.min(n - 1, i + 4)]; go(...p); } };
  });
}
// ---- 光る所をさわる。list = [{k, at:[x,y], t:'LOOK', c, sub}] ----
export function hot(list, extra = null) {
  if (ff.on) { const ks = list.map(x => x.k); if (ks.includes(ff.t.hot) && (ff.t.via || []).every(k => ff.used[k])) ffEnd(); else { extra && extra.remove(); const k = ffHot(ks); return skipT().then(() => k); } }
  return new Promise(res => { const my = tok, ds = list.map((h, i) => { const d = el('hot', `<button data-k="${h.k}"><b>${h.t}</b>${h.sub ? `<i>${h.sub}</i>` : ''}</button>`); d.style.cssText = `left:${h.at[0]}px;top:${cy(h.at[1])}px;--c:${h.c || '#ff3d81'}`; d.querySelector('button').style.animationDelay = i * .1 + 's'; d.querySelector('button').onclick = () => { if (my !== tok) return; sfx.tap(); ds.forEach(x => x.remove()); extra && extra.remove(); I = null; res(h.k); }; return d; }); I = null; if (extra) { const o = extra.querySelector('button'); if (o) o.onclick = () => { ds.forEach(x => x.remove()); extra.remove(); res(o.dataset.k); }; } });
}
export { $, el, flash };
