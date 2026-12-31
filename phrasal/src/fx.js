// 演出: ことばの衝突、集中線、紙ふぶき、火花、ゆれ、白く光る。3Dの上に重ねる
import { EX, PT } from './expr.js'; import { icon, did } from './coreimg.js'; import { SHAKE } from './shots.js'; import { sfx, audio } from './sound.js'; import { view } from './stage.js'; import { alive, ff } from './ui.js';
export const $ = q => document.querySelector(q);
export const el = (cls, html = '', parent = $('#ui')) => { const d = document.createElement('div'); d.className = cls; d.innerHTML = html; parent.appendChild(d); return d; };
let g, W = 360, Hh = 720, rr = 1; const bits = [], TAU = Math.PI * 2, rnd = (a, b) => a + Math.random() * (b - a);
export function fxSize() { const c = $('#fx'), r = Math.min(1.25, window.devicePixelRatio || 1) * view.k; W = 360; Hh = view.h; c.width = W * r; c.height = Hh * r; g = c.getContext('2d'); rr = r; }
// ---- つぶ ----
export function burst(x, y, n = 26, o = {}) { const cs = o.c || ['#ffd23d', '#ff5f91', '#ffffff', '#3fc7ff']; for (let i = 0; i < n; i++) { const a = rnd(0, TAU), v = rnd(.3, 1) * (o.v || 460); bits.push({ k: o.k || (i % 3 ? 'spark' : 'star'), x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (o.up || 60), g: o.g ?? 700, r: rnd(3, o.r || 9), c: cs[i % cs.length], t: 0, l: rnd(.4, o.l || .95), a, w: rnd(-9, 9) }); } }
export function confetti(n = 120) { const cs = ['#ff4f6d', '#ffc83d', '#35c4b5', '#5b8cff', '#ff8a4c', '#ffffff']; for (let i = 0; i < n; i++) bits.push({ k: 'paper', x: rnd(-20, W + 20), y: rnd(-Hh * .6, -10), vx: rnd(-40, 40), vy: rnd(120, 260), g: 60, r: rnd(5, 10), c: cs[i % 6], t: 0, l: rnd(2.6, 4.6), a: rnd(0, 6), w: rnd(-7, 7) }); }
export function streak(x, y, c = '#fff') { bits.push({ k: 'dot', x, y, vx: rnd(-26, 26), vy: rnd(-26, 26), g: 0, r: rnd(3, 8), c, t: 0, l: .45, a: 0, w: 0 }); }
export const lines = { on: 0, to: 0, c: '255,255,255', x: 180, y: .42 };   // 集中線
const LN = Array.from({ length: 74 }, () => [Math.random() * TAU, rnd(.42, .8), rnd(.006, .03), Math.random()]);
let warp = 0;
let dirty = 1;
export function fxTick(dt) {
  const live = bits.length || lines.on > .02; if (live || dirty) { g.setTransform(rr, 0, 0, rr, 0, 0); g.clearRect(0, 0, W, Hh); }   // 倍率は毎回置く(スマホが絵の設定を初期化すると、消す範囲が縮んで跡が残るため)
  dirty = live; lines.on += (lines.to - lines.on) * Math.min(1, dt * 9);
  if (lines.on > .02) { warp = (warp + dt * 24) % 74; const cx = lines.x, cy = Hh * lines.y, R = Math.hypot(W, Hh); for (let i = 0; i < LN.length; i++) { const [a, r0, w, o] = LN[(i + (warp | 0)) % 74], A = a + i, k = r0 * (1.15 - lines.on * .35); g.fillStyle = `rgba(${lines.c},${(.25 + o * .6) * lines.on})`; g.beginPath(); g.moveTo(cx + Math.cos(A) * R * k * .72, cy + Math.sin(A) * R * k * .72); g.lineTo(cx + Math.cos(A - w) * R, cy + Math.sin(A - w) * R); g.lineTo(cx + Math.cos(A + w) * R, cy + Math.sin(A + w) * R); g.fill(); } }
  for (let i = bits.length - 1; i >= 0; i--) { const b = bits[i]; b.t += dt; if (b.t > b.l || b.y > Hh + 40) { bits.splice(i, 1); continue; } b.vy += b.g * dt; b.x += b.vx * dt; b.y += b.vy * dt; if (b.k !== 'paper') { b.vx *= 1 - dt * 2.6; b.vy *= 1 - dt * 2.6; } b.a += b.w * dt; const f = 1 - b.t / b.l; g.globalAlpha = Math.min(1, f * 2.4); g.fillStyle = b.c;
    if (b.k === 'spark') { g.strokeStyle = b.c; g.lineWidth = b.r * .45 * f + .6; g.lineCap = 'round'; g.beginPath(); g.moveTo(b.x, b.y); g.lineTo(b.x - b.vx * .045, b.y - b.vy * .045); g.stroke(); }
    else if (b.k === 'paper') { g.save(); g.translate(b.x, b.y); g.rotate(b.a); g.scale(1, Math.cos(b.a * 2.3)); g.fillRect(-b.r / 2, -b.r * .32, b.r, b.r * .64); g.restore(); }
    else if (b.k === 'star') { g.beginPath(); for (let j = 0; j < 10; j++) { const r = (j % 2 ? .45 : 1) * b.r * (.4 + f * .8), A = b.a + j * Math.PI / 5; g.lineTo(b.x + Math.cos(A) * r, b.y + Math.sin(A) * r); } g.fill(); }
    else { g.beginPath(); g.arc(b.x, b.y, b.r * f, 0, TAU); g.fill(); } }
  g.globalAlpha = 1; if (shT < SHAKE.length) { const s = SHAKE[shT | 0]; shT += dt * 60; $('#gl').style.transform = `translate(${s[0] * shA}px,${s[1] * shA}px) rotate(${s[2] * shA * .05}deg) scale(${1 + shA * .0016})`; if (shT >= SHAKE.length) $('#gl').style.transform = ''; }
}
let shT = 99, shA = 0; export function shake(a = 14) { shT = 0; shA = a; }
export function flash(c = '#fff', ms = 260) { const f = $('#flash'); f.style.transition = 'none'; f.style.background = c; f.style.opacity = 1; void f.offsetWidth; f.style.transition = `opacity ${ms}ms ease-out`; f.style.opacity = 0; }
export async function wipe(on, c = '#fff', ms = 320) { const f = $('#wipe'); f.style.background = c; f.style.transition = `opacity ${ms}ms`; f.style.opacity = on ? 1 : 0; const my = alive(); return new Promise(r => setTimeout(() => { if (my === alive()) r(); }, ff.on ? 0 : ms)); }
export const bars = on => document.body.classList.toggle('cine', on);
const wid = t => [...t].reduce((a, q) => a + (/[ -~]/.test(q) ? .62 : /[、。！？…〜ー]/.test(q) ? .9 : 1), 0);
export function manga(t, x, y, { c = '#ff3d5e', s = 58, r = -10, ms = 900, cls = '' } = {}) { const n = wid(t) + .3; if (n * s > 344) s = Math.floor(344 / n); const h = n * s / 2 + 4; x = Math.max(h, Math.min(360 - h, x)); const d = el('manga ' + cls, `<span data-t="${t}">${t}</span>`); d.style.cssText = `left:${x}px;top:${y}px;font-size:${s}px;--r:${r}deg;--c:${c}`; setTimeout(() => d.remove(), ms); return d; }
export const fit = (t, max = 104, w = 326) => Math.min(max, w / (t.length * .94 + .3));
export const hi = s => s.replace(/\[(.+?)\]/g, '<em>$1</em>');
export const color = p => (PT[p] || ['', '#ff7a2f'])[1];
// 操作なしで起きた語には、コアイメージの図をチラッと添える(指で動かした語は、見たばかりなので出さない)
const glance = (d, p, w, ms) => { const seen = did.p === p; did.p = ''; if (!seen) setTimeout(() => { const g = icon(p, w, 1); if (g && d.isConnected && !d.classList.contains('bye')) d.insertAdjacentHTML('beforeend', `<div class="gl">${g}</div>`); }, ms); };
// ---- ことばの衝突。2つの語が両側から飛んできてぶつかる ----
export function smash(id, { fresh = false, extra = '', txt = null } = {}) {
  const e = txt ? { ...EX[id], en: txt[0], ja: txt[1] } : EX[id], [v, p] = e.b.split('|'), c = color(p), y = Math.max(208, view.h * .285), d = el('smash', `<i class="rays"></i><i class="ring"></i><i class="ring r2"></i><div class="w v" data-t="${v}" style="font-size:${fit(v)}px">${v}</div><div class="w p" data-t="${p}" style="font-size:${fit(p, 118)}px">${p}</div><div class="mean">${e.m}</div>${fresh ? `<div class="new">${e.k ? '隠し表現 発見！' : 'NEW！'}</div>` : ''}`), s = el('say', `<b>${hi(e.en)}</b><small>${e.ja}</small>${extra}`);
  d.style.setProperty('--c', c); s.style.setProperty('--c', c); d.style.top = y - 118 + 'px'; sfx.throwW(); glance(d, p, view.h < 640 ? 76 : 104, 420);
  setTimeout(() => { sfx.clash(); flash('#fff', 300); shake(20); burst(180, y, 46, { c: [c, '#fff', '#ffd23d'], v: 640 }); lines.c = '255,255,255'; lines.y = y / view.h; lines.on = 1; if (e.k && fresh) { confetti(36); setTimeout(sfx.ding, 260); } audio.say('ann:' + id); }, 190);
  return { close() { d.classList.add('bye'); s.classList.add('bye'); setTimeout(() => { d.remove(); s.remove(); }, 260); } };
}
// ---- 走りながら出す小さい版 ----
let pops = 0;
export function pop(id, { fresh = false, who = null, e = EX[id] } = {}) { const [v, p] = e.b.split('|'), c = color(p); document.querySelectorAll('.pop').forEach(x => x.remove()); const d = el('pop', `<div class="w" data-t="${v} ${p}" style="font-size:${fit(v + ' ' + p, 54, 326)}px">${v} ${p}</div><small>${hi(e.en)}　${e.ja}</small>${fresh ? `<i>${e.k ? '隠し表現！' : 'NEW！'}</i>` : ''}`); d.style.setProperty('--c', c); glance(d, p, 84, 160); const n = ++pops; setTimeout(() => { d.classList.add('bye'); setTimeout(() => d.remove(), 220); }, 1500); burst(180, view.h * .2, 20, { c: [c, '#fff', '#ffd23d'], v: 420 }); audio.say('ann:' + id); if (who) setTimeout(() => n === pops && audio.say(who + ':' + id), 620); }
