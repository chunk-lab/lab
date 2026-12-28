import { PART, item } from './parts.mjs';
// 動詞コアイメージ: 部品と動きの仕組み（絵は全部ここで描く。既存のアイコンは使わない）
export const BL = '#247dcc', DB = '#17599c', LB = '#d9e9f9', MB = '#8fbfeb', GR = '#69737c', LG = '#e9edf0', MG = '#aeb8c1', RD = '#d8453c', YL = '#ffc62e', DY = '#b07d0e', GN = '#2f9e6b', WH = '#fff';
export const f = v => +(+v).toFixed(2);
export const LIN = 'linear', IO = 'cubic-bezier(.45,0,.35,1)', OUT = 'cubic-bezier(.2,.7,.3,1)', IN = 'cubic-bezier(.5,0,.9,.5)', POP = 'cubic-bezier(.3,1.5,.5,1)', STEP = 'step-end';
const RJ = 'stroke-linecap="round" stroke-linejoin="round"';
// ---- 形 ----
export const st = (d, c = BL, w = 2.2, x = '') => `<path d="${d}" stroke="${c}" stroke-width="${w}" ${RJ} ${x}/>`;
export const fl = (d, c, k, w = 1.8) => `<path d="${d}" fill="${c}"${k ? ` stroke="${k}" stroke-width="${w}" ${RJ}` : ''}/>`;
export const ci = (x, y, r, c = BL, k, w = 1.8) => `<circle cx="${f(x)}" cy="${f(y)}" r="${r}" fill="${c}"${k ? ` stroke="${k}" stroke-width="${w}"` : ''}/>`;
export const re = (x, y, w, h, r = 3, c = LG, k = GR, sw = 1.8) => `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" rx="${r}" fill="${c}"${k ? ` stroke="${k}" stroke-width="${sw}"` : ''}/>`;
export const at = (x, y, b, r = 0, s = 1) => `<g transform="translate(${f(x)} ${f(y)})${r ? ` rotate(${f(r)})` : ''}${s !== 1 ? ` scale(${s})` : ''}">${b}</g>`;
export const flip = (x, b) => `<g transform="translate(${f(x)} 0) scale(-1 1)">${b}</g>`;
export const slot = (s = 18) => `<g class="slot" transform="scale(${f(s / 20)})"><rect x="-10" y="-10" width="20" height="20" rx="3" fill="#c5cdd5" stroke="${GR}" stroke-width="1.9"/></g>`; // 相手が入る所
export const dash = (x, y, w, h = w, r = 3, c = GR) => `<rect x="${f(x - w / 2)}" y="${f(y - h / 2)}" width="${w}" height="${h}" rx="${r}" stroke="${c}" stroke-width="1.5" stroke-dasharray="3.6 3.2"/>`;
// ---- 矢印: 先の向きは、必ず線の終わりの向きから出す ----
export const headAt = (x, y, a, c, w, L = 6) => { const p = s => `${f(x + L * Math.cos(a + s * 2.55))} ${f(y + L * Math.sin(a + s * 2.55))}`; return st(`M${p(1)}L${f(x)} ${f(y)}L${p(-1)}`, c, w) };
export const arr = (x0, y0, x1, y1, c = BL, w = 2.4) => st(`M${f(x0)} ${f(y0)}L${f(x1)} ${f(y1)}`, c, w) + headAt(x1, y1, Math.atan2(y1 - y0, x1 - x0), c, w);
// 円の矢印: a0→a1 の向きに進む（+ = 時計回り）
export const arc = (cx, cy, r, a0, a1, c = GR, w = 2.4, head = 1) => { const R = d => d * Math.PI / 180, p = a => `${f(cx + r * Math.cos(R(a)))} ${f(cy + r * Math.sin(R(a)))}`, s = a1 > a0 ? 1 : 0; return st(`M${p(a0)}A${r} ${r} 0 ${Math.abs(a1 - a0) > 180 ? 1 : 0} ${s} ${p(a1)}`, c, w) + (head ? headAt(cx + r * Math.cos(R(a1)), cy + r * Math.sin(R(a1)), R(a1) + (s ? 1 : -1) * Math.PI / 2 - (s ? 1 : -1) * 3 / r, c, w) : '') };
// ---- 動きの木 ---- N(絵, 位置, 動き, 子) 動き=[[%, {x,y,r,s,sx,sy,o,d,c}, 緩急]…] 書いていない値は、前のコマのまま
export const N = (b = '', p = {}, k = null, c = [], q = '') => ({ b, p, k, c, q });
let REP = 1; // 1周の間に何回くり返すか（歩き続ける動きなど）
export const rep = (n, node) => ({ rep: n, node });
export const G = (...c) => N('', {}, null, c.map(x => typeof x === 'string' ? N(x) : x));
const base = { x: 0, y: 0, r: 0, s: 1, sx: null, sy: null, o: 1, d: null, c: null };
let uid = 0, pre = '', styles = [];
const tf = (v, u) => { const t = []; if (u.xy) t.push(`translate(${f(v.x)}px,${f(v.y)}px)`); if (u.r) t.push(`rotate(${+v.r.toFixed(1)}deg)`); if (u.s) { const a = v.sx ?? v.s, b = v.sy ?? v.s; t.push(a === b ? `scale(${f(a)})` : `scale(${f(a)},${f(b)})`) } return t.join(' ') || 'none' };
const ta = (v, u) => tf(v, u).replace(/px|deg/g, '').replace('none', '');
function draw(n, still) {
  if (typeof n === 'string') return n;
  if (n.rep) { const o = REP; REP = n.rep; const r = draw(n.node, still); REP = o; return r }
  const b0 = { ...base, ...n.p }; let K = null; if (n.k?.mul) n = { ...n, k: n.k.map(([t, v, e]) => [t, v.s === undefined ? v : { ...v, s: v.s * b0.s }, e]) };
  if (n.k) { let cur = b0; K = n.k.map(([t, v, e]) => [t, cur = { ...cur, ...v }, e]); if (K[0][0] > 0) K.unshift([0, K[0][1]]); if (K.at(-1)[0] < 100) K.push([100, K.at(-1)[1]]) }
  if (K) { const q = K.map(([, v]) => JSON.stringify([tf(v, { xy: 1, r: 1, s: 1 }), v.o, v.d, v.c])); if (q.every(a => a === q[0])) { b0.x = K[0][1].x; b0.y = K[0][1].y; b0.r = K[0][1].r; b0.s = K[0][1].s; b0.sx = K[0][1].sx; b0.sy = K[0][1].sy; b0.o = K[0][1].o; K = null } else K = K.filter((_, i) => !(i && i < q.length - 1 && q[i] === q[i - 1] && q[i] === q[i + 1])) }
  const all = K ? K.map(x => x[1]) : [b0], z = all.at(-1), u = { xy: all.some(v => v.x || v.y), r: all.some(v => v.r), s: all.some(v => (v.sx ?? v.s) !== 1 || (v.sy ?? v.s) !== 1) };
  let inner = n.b + n.c.map(c => draw(c, still)).join('');
  const a = ta(z, u), hasD = all.some(v => v.d !== null), hasC = all.some(v => v.c !== null), hasO = all.some(v => v.o !== 1);
  if (hasD) inner = inner.replace(/<path (?!pathLength)/g, '<path pathLength="1" ');
  if (still) { if (z.o === 0 || z.d === 0 || z.c === 0) return ''; return `<g${n.q ? ' ' + n.q : ''}${a ? ` transform="${a}"` : ''}${z.o < 1 ? ` opacity="${f(z.o)}"` : ''}>${inner}</g>` }
  if (!K) return a || hasO || n.q ? `<g${n.q ? ' ' + n.q : ''}${a ? ` transform="${a}"` : ''}${hasO ? ` opacity="${f(z.o)}"` : ''}>${inner}</g>` : inner;
  const id = pre + (++uid).toString(36), move = u.xy || u.r || u.s; let last = -1;
  const css = K.map(([t, v, e]) => { if (t <= last) t = last + .01; last = t; const p = []; if (move) p.push('transform:' + tf(v, u)); if (hasO) p.push('opacity:' + f(v.o)); if (hasD) p.push('stroke-dashoffset:' + f(1 - (v.d ?? 1))); if (hasC) p.push(`clip-path:inset(-9px ${f(100 - (v.c ?? 100))}% -9px -9px)`); if (e && t < 100) p.push('animation-timing-function:' + e); return `${f(t)}%{${p.join(';')}}` }).join('');
  styles.push(`.${id}{animation:${id} ${REP > 1 ? `calc(var(--cm-t,@T@s)/${REP})` : 'var(--cm-t,@T@s)'} ${IO} ${REP > 1 ? `calc(var(--cm-n,9999)*${REP})` : 'var(--cm-n,infinite)'} both${hasD ? ';stroke-dasharray:1 2' : ''}}@keyframes ${id}{${css}}`);
  return `<g class="${id}"${n.q ? ' ' + n.q : ''}${a ? ` transform="${a}"` : ''}>${inner}</g>` }
export function build(word, nodes, T = 3.4) { uid = 0; styles = []; pre = 'cv-' + word.replace(/[^a-z0-9]/g, '') + '-'; const body = nodes.map(n => draw(n)).join(''); return { svg: `<style>${styles.join('').replaceAll('@T@', T)}</style>${body}`, still: nodes.map(n => draw(n, 1)).join('') } }
// ---- 全身の人（関節で動く） ---- 角度: 0=まっすぐ下、+=前（右）へ。ひじは+で前に曲がる、ひざは+で後ろに曲がる
const Z = .21, TO = 16.9, UA = 8.61, FA = 7.77, TH = 11.76, SH = 11.95, SW = -3.2, SF = 3, HW = -1; // Aの人の体の長さ（元のコードの数字 × .21）
export const USED = new Set(); const U = k => { USED.add(k); return `<use href="#a-${k}" transform="scale(${Z})"/>` };
export const defs = () => { const D = [...USED].map(k => { const i = k.indexOf('_e'), [w, ...r] = k.split('-'); return `<g id="a-${k}">${w === 'item' ? ITEMS[k] : PART[w][r.join('-')]}</g>` }).join(''); return `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${D}</defs></svg>` };
const ITEMS = {}; export const it = (e, d = 18, t = .8) => { const k = 'item-' + [...e].map(c => c.codePointAt(0).toString(16)).join('_') + (t === .8 ? '' : '_' + t * 100); ITEMS[k] ??= item(e, 100, t); USED.add(k); return `<use href="#a-${k}" transform="scale(${f(d / 100 * 1000) / 1000})"/>` };
export const stand = { x: 0, y: 0, lean: 0, neck: 0, aN: [-3, 10], aF: [5, 8], lN: [1, 0], lF: [-1, 0], fN: 0, fF: 0, hx: 0, hy: 0 };
const WHO = c => typeof c === 'string' && PART[c] ? c : c === BL ? 'i' : 'you';
const sw = (v, n) => Array.isArray(v) ? v : [[0, v ?? n]]; // [[%,名前]…] パッと切りかえ
const alts = (list, mk) => { const names = [...new Set(list.map(q => q[1]))]; return names.map(n => N(mk(n), {}, names.length > 1 ? list.map(([t, m]) => [t, { o: m === n ? 1 : 0 }, STEP]) : null)) };
export function man(poses, { c = BL, who = WHO(c), mood = 'talk', hN = 'loose', hF = 'loose', held = null, heldF = null, s = 1, front = null, wear = null, hat = null } = {}) { const wr = wear || who;
  if (!Array.isArray(poses)) poses = [[0, poses]];
  let cur = stand; const P = poses.map(([t, v, e]) => [t, cur = { ...cur, ...v }, e]), many = P.length > 1;
  // 上げた手が顔にかぶらないように、前へ高く上げる腕は奥の腕にする
  if (!held && !heldF && P.some(([, v]) => v.aN[0] > 95 || (v.aN[0] > 20 && v.aN[1] >= 110))) { for (const q of P) { const v = q[1]; if (v.aN[0] !== stand.aN[0]) q[1] = { ...v, aN: v.aF, aF: v.aN } } [hN, hF] = [hF, hN] }
  const J = (fn, ch) => N('', fn(P[0][1]), many ? P.map(([t, v, e]) => [t, fn(v), e]) : null, ch), u = k => N(U(who + '-' + k));
  const arm = (k, T, sx, hand, h) => J(v => ({ x: sx, y: -14.28, r: -v[k][0] }), [N(U(wr + '-ua' + T)), J(v => ({ x: 0, y: UA, r: -v[k][1] }), [N(U(wr + '-fa' + T)), ...(h ? [h] : []), N('', { y: FA }, null, alts(sw(hand), n => U(`${who}-hd${T}_${n}`)))])]);
  const leg = (k, fk, T, sx) => J(v => ({ x: sx, y: 0, r: -v[k][0] }), [J(v => ({ x: 0, y: TH, r: v[k][1] }), [u('sh' + T), J(v => ({ x: 0, y: SH - .4, r: v[fk] }), [u('ft' + T)])]), u('th' + T)]);
  return N('', { s }, null, [J(v => ({ x: v.x / s, y: v.y }), [J(v => ({ r: v.lean }), [arm('aF', 'F', SF, hF, heldF)]), leg('lF', 'fF', 'F', -HW), leg('lN', 'fN', 'N', HW), J(v => ({ r: v.lean }), [N(U(wr + '-body')), J(v => (v.nx === undefined ? { x: 0, y: -17.22, r: v.neck } : { x: v.nx, y: -17.22, r: v.neck }), [...alts(sw(mood), n => U(who + '-h_' + n)), ...(hat ? [hat] : [])]), ...(front ? [front] : []), arm('aN', 'N', SW, hN, held)])])]) }
export const HIP = 26.9; // 足の裏から腰まで
// 正面の人
export const manF = (c = BL, { aL = [12, 0], aR = [12, 0] } = {}) => { const arm = (sg, a) => at(sg * 6.6, -TO + 2.6, st(`M0 0V${UA}`, c, 4.4) + at(0, UA, st(`M0 0V${FA}`, c, 4.1) + ci(0, FA + .3, 2.4, c), -sg * a[1]), -sg * a[0]); return st(`M-3 0V${TH + SH}`, c, 5.4) + st(`M3 0V${TH + SH}`, c, 5.4) + fl(`M-7.8 -${TO - 3.4}C-7.8 -${TO + .4} -5 -${TO + .4} -3 -${TO + .4}H3C5 -${TO + .4} 7.8 -${TO + .4} 7.8 -${TO - 3.4}L5.8 1.5H-5.8Z`, c) + arm(-1, aL) + arm(1, aR) + ci(0, -TO - 7.6, 5.9, c) };
// ---- 横顔（右向き）----  高さ70・幅60。口: 0=閉じる 1=話す 2=大きく開く
const mouths = ['C52.9 43 54 43.8 54 45.1C54 46.3 53 46.7 53 47.3C53 47.9 53.8 48.4 53.6 49.7C53.4 51.1 52.3 51.8 52.3 53.2C52.3 54.6 52.7 55.6 52.4 57.2', 'C52.8 43 53.9 43.6 53.9 44.8C53.9 46 53 46.3 51.8 46.4L45.4 47L51.4 50.4C52.9 51.2 53.2 52.2 52.6 53.4C52 54.6 51.3 55 51.4 56.4C51.5 57.6 51.8 58.2 51.4 59.6', 'C52.8 42.8 53.7 43.2 53.6 44.4C53.5 45.6 52.4 45.8 51 45.9L42.4 46.4L48.6 54.8C49.9 55.8 50.3 57 49.6 58.2C49 59.4 48.2 59.8 48.2 61C48.2 62 48.5 62.6 48 63.8'];
const chins = ['C51.6 60.6 48 62 44 61.4C41 61 38.3 60.8 36.6 62.8', 'C50.4 62.6 47 63.8 43.2 63C40.6 62.4 38.3 61.6 36.6 63.4', 'C46.8 66.6 43.6 67.4 40.6 66.2C38.8 65.5 37.6 64.6 36.4 65.4'];
export const head = (m = 0, c = BL, fill = LB, w = 2.2, eye = 0, ear = 1) => fl(`M14.5 72C15.4 64.5 13.6 58 9.4 52C4.4 45 1.6 37.4 2.3 28.6C3.6 12.8 15 3 29.2 3C42.6 3 51.6 11.4 51.8 22.6C51.8 25 51.4 26.4 52.1 28.6C53 31.4 55 33.8 56.4 36.8C57.6 39.3 56.2 41.2 53.4 41.6${mouths[m]}${chins[m]}C35 65.4 35.2 68.8 35.8 72Z`, fill, c, w) + (ear ? st('M22.6 40C19 41.4 16.4 38 17.8 33.8C19.2 29.6 25.4 30.2 25 35.2C24.8 37 23.4 37.4 22.8 38.4', c, 1.7) : '') + (eye === 1 ? ci(44.6, 29, 1.7, c) : eye === 2 ? st('M41.6 28.6Q44.4 31.4 47.4 29', c, 1.7) : '');
// ---- 手 ---- 右向き。手首=(0,0)。指は1本ずつ、関節のある太い線で描いて重ねる
const digit = (d, w, c = BL) => st(d, c, w + 3.2) + st(d, WH, w);
const palmOut = (d, c) => fl(d, WH, c, 3.2), palmIn = d => fl(d, WH);
export const cuff = (c = BL, w = 13, l = 30) => re(-l - 3, -w / 2, l, w, 2, c, null) + re(-6.5, -w / 2 - 1.2, 5, w + 2.4, 1.6, c === BL ? DB : c, null);
// 指先でふれる・のばす手（手の甲がわ）
export const handFlat = (c = BL, spread = 0) => { const p = 'M-1 -7C5 -9.6 11 -10.6 16 -9.8C18 -5 18 6 16.5 10.6C10 12 4 10.6 -1 7Z', k = spread;
  return cuff(c) + palmOut(p, c) + digit(`M4 6.4C8 10 11 ${13.4 + k} 18 ${15.6 + k * 1.6}`, 5.2, c) + digit(`M14 -7.2L26.6 ${-9.4 - k * 1.5}`, 4.3, c) + digit(`M15 7.4L31.4 ${8.4 + k}`, 5, c) + digit(`M15 -2.4L33 ${-3.6 - k * .6}`, 5, c) + digit(`M15 2.6L35 ${2.4 + k * .2}`, 5.2, c) + palmIn(p) };
// つまむ・つかむ手（横から）。a=指の開き, b=親指の開き（度）。子 = つかんでいる物
export function handGrab(K, c = BL, held = null) { // K: [[%, {a,b}, 緩急]…]
  const fr = fn => K.length > 1 ? K.map(([t, v, e]) => [t, fn(v), e]) : null, o = fn => fn(K[0][1]);
  const palm = 'M-1 -7C4 -9.6 8 -11.4 13 -10.6C17 -9 13.6 -4 13 -.6C12.6 2.6 14 6 11 8.4C8 10.6 3 9 -1 6.8Z';
  const F = v => ({ x: 8, y: -5.6, r: -v.a }), H = v => ({ x: 6, y: 4.6, r: v.b });
  const f3 = digit('M0 0C9 -4.6 21 -4 27 6.4', 4.8, c), f2 = digit('M0 0C7 -5.4 18.6 -6 24.4 5.2', 5.4, c), th = digit('M0 0C5 5.4 12 6.4 19.4 2.4', 5.8, c);
  return N(cuff(c), {}, null, [N(f3, o(F), fr(F)), N(palmOut(palm, c)), ...(held ? [held] : []), N(f2, o(F), fr(F)), N(palmIn(palm)), N(th, o(H), fr(H)), N(fl('M1 -5C5 -7.6 9 -8.8 11.6 -8C10.6 -5 10.4 -2 10.6 1C8 6.6 4 6 1 5Z', WH))]) }
// 手のひらを上に向けて、差し出す・受ける手（物は (21,-8) あたりに乗る）
export const handUp = (c = BL) => { const p = 'M-1 -6.6C5 -7 10 -6.4 15 -5C18 -1 18 6 15 9.6C9 11 4 9.8 -1 6.8Z';
  return digit('M4 -2C8 -7.4 11.6 -11.6 18.4 -14', 5, c) + cuff(c) + palmOut(p, c) + digit('M12 -3Q24 -2.4 31.4 -6.4', 4.4, c) + digit('M12 .4Q25 1.6 35.4 -3', 4.8, c) + digit('M12 3.8Q25 5.8 35.8 1.2', 4.8, c) + digit('M12 7Q22 9.6 31.6 5.8', 4.8, c) + palmIn(p) };
// にぎる手（こぶし。棒や布の端を持つ）
export const handFist = (c = BL) => { const p = 'M-1 -7C4 -10 11 -11.4 17 -10C22 -8.6 22.4 7.6 17 9.8C10 11.6 4 10 -1 7Z';
  return cuff(c) + palmOut(p, c) + palmIn(p) + [-7.2, -2.4, 2.4, 7].map((y, i) => digit(`M12.4 ${y}H${19.4 - Math.abs(i - 1.5) * .8}`, 3.6, c)).join('') + palmIn('M4 -7.8C8 -9 11 -9.4 13 -9L13 9C10 9.6 7 9 4 7.8Z') + digit('M4.4 5.4C8 9 12 9.8 16.4 7.6', 4.6, c) };

// ---- 体の動きの計算（作る時だけ。できあがりは決まった数字） ----
const D = Math.PI / 180;
const bz = (x1, y1, x2, y2) => x => { let a = 0, b = 1; for (let i = 0; i < 26; i++) { const t = (a + b) / 2, X = 3 * (1 - t) ** 2 * t * x1 + 3 * (1 - t) * t * t * x2 + t ** 3; X < x ? a = t : b = t } const t = (a + b) / 2; return 3 * (1 - t) ** 2 * t * y1 + 3 * (1 - t) * t * t * y2 + t ** 3 };
const EZ = { [LIN]: x => x, [STEP]: () => 0 }; const ez = e => EZ[e || IO] ??= bz(...e.match(/-?[\d.]+/g).map(Number)); EZ[IO] = bz(.45, 0, .35, 1);
const mix = (a, b, u) => Array.isArray(a) ? a.map((v, i) => v + (b[i] - v) * u) : typeof a === 'number' ? a + (b - a) * u : a;
export const poseAt = (P, t) => { let cur = stand; const K = P.map(([T, v, e]) => [T, cur = { ...cur, ...v }, e]); if (t <= K[0][0]) return K[0][1]; for (let i = 0; i < K.length - 1; i++) if (t <= K[i + 1][0]) { const u = ez(K[i][2])((t - K[i][0]) / (K[i + 1][0] - K[i][0])); return Object.fromEntries(Object.keys(K[i][1]).map(k => [k, mix(K[i][1][k], K[i + 1][1][k], u)])) } return K.at(-1)[1] };
// 手の先の位置（人の置き場所 px,py、大きさ s、左向き m=-1）
export const handPos = (v, k = 'aN', px = 0, py = 0, s = 1, m = 1) => { const L = v.lean * D, a = v[k][0] * D - L, b = a + v[k][1] * D, w = k === 'aN' ? SW : SF, sh = [Math.sin(L) * 14.28 + Math.cos(L) * w, -Math.cos(L) * 14.28 + Math.sin(L) * w]; const X = v.x / s + (v.hx || 0) + sh[0] + Math.sin(a) * UA + Math.sin(b) * (FA + .6), Y = v.y + (v.hy || 0) + sh[1] + Math.cos(a) * UA + Math.cos(b) * (FA + .6); return [px + m * s * X, py + s * Y] };
// 手に持った物の動き: 人の動きに、そのままついていく
export const heldK = (P, t0, t1, o = {}, n = 14) => { const K = []; for (let i = 0; i <= n; i++) { const t = t0 + (t1 - t0) * i / n, [x, y] = handPos(poseAt(P, t), o.k || 'aN', o.px, o.py, o.s, o.m); K.push([t, { x: x + (o.dx || 0), y: y + (o.dy || 0) }, LIN]) } return K };
// 腰の高さと足の位置から、足の曲げを決める
export const legTo = (dx, dy) => { const a = TH, b = SH - .4, d = Math.min(Math.hypot(dx, dy), a + b - .05), p = Math.atan2(dx, dy), A = Math.acos((a * a + d * d - b * b) / (2 * a * d)), B = Math.acos((b * b + d * d - a * a) / (2 * b * d)); return [(p + A) / D, (A + B) / D] };
const tab = (T, p) => { p = ((p % 360) + 360) % 360; for (let i = 0; i < T.length - 1; i++) if (p <= T[i + 1][0]) return T[i][1] + (T[i + 1][1] - T[i][1]) * (p - T[i][0]) / (T[i + 1][0] - T[i][0]); return T.at(-1)[1] };
const foot = (h, k, a) => a + h - k; // 足の裏の向き a（0=床に平ら）を、足首の角度に直す
export const plant = v => ({ ...v, fN: foot(v.lN[0], v.lN[1], v.gN || 0), fF: foot(v.lF[0], v.lF[1], v.gF || 0) });
const depth = ([h, k]) => TH * Math.cos(h * D) + (SH - .4) * Math.cos((h - k) * D);
const WK = { k: [[0, 3], [40, 16], [100, 5], [165, 8], [205, 34], [255, 62], [310, 30], [360, 3]], f: [[0, -20], [35, 0], [150, 0], [200, 30], [250, 34], [320, -8], [360, -20]] };
const RK = { k: [[0, 18], [50, 38], [110, 16], [160, 24], [220, 96], [270, 112], [320, 60], [360, 18]], f: [[0, -8], [40, 0], [110, 6], [160, 34], [230, 60], [320, 10], [360, -8]] };
export const step = (p, o = {}) => { const run = o.run, K = run ? RK : WK, A = run ? 40 : 25, h = q => (run ? 14 : 1) + A * Math.cos(q * D), lN = [h(p), tab(K.k, p)], lF = [h(p + 180), tab(K.k, p + 180)], c = Math.cos(p * D); const v = plant({ x: 0, lean: run ? 14 : 4, neck: run ? -4 : 0, lN, lF, gN: tab(K.f, p), gF: tab(K.f, p + 180), aN: run ? [-6 - 44 * c, 84] : [-2 - 24 * c, 18 - 8 * c], aF: run ? [-6 + 44 * c, 84] : [-2 + 24 * c, 18 + 8 * c], ...(o.arms || {}) }); v.y = (TH + SH - .4) - Math.max(depth(lN), depth(lF)) - (run ? 1.6 * Math.abs(Math.sin(p * D)) : 0); delete v.gN; delete v.gF; return v };
// 歩いて x0→x1 へ。steps=歩数。終わったら立ち止まる(end)
export const walkTo = (t0, t1, x0, x1, n = 4, o = {}) => { const K = [], m = n * (o.q || 5); for (let i = 0; i <= m; i++) { const u = i / m; K.push([t0 + (t1 - t0) * u, { ...step((o.p0 ?? 80) + n * 180 * u, o), x: x0 + (x1 - x0) * u }, LIN]) } return K };
export const still = (x, o = {}) => plant({ ...stand, x, y: 0, lN: [2, 1], lF: [-3, 0], ...o });
export const cyc = (o = {}, n = 8) => Array.from({ length: n + 1 }, (_, i) => [100 * i / n, step(360 * i / n, o), LIN]);

// 腕を、ねらった場所(tx,ty: 腰から見た位置。前が+)へのばす
export const armTo = (v, tx, ty, w = SW) => { const L = v.lean * D, sx = Math.sin(L) * 14.28 + Math.cos(L) * w + (v.hx || 0), sy = -Math.cos(L) * 14.28 + Math.sin(L) * w + (v.y || 0) + (v.hy || 0), a = UA, b = FA + .6, dx = tx - sx, dy = ty - sy, d = Math.max(3, Math.min(Math.hypot(dx, dy), a + b - .05)), p = Math.atan2(dx, dy), A = Math.acos(Math.max(-1, Math.min(1, (a * a + d * d - b * b) / (2 * a * d)))), B = Math.acos(Math.max(-1, Math.min(1, (b * b + d * d - a * a) / (2 * b * d)))); return [(p - A) / D + v.lean, (A + B) / D] };
export const armToF = (v, x, y) => armTo(v, x, y, SF);
export const blend = (a, b, u) => Object.fromEntries(Object.keys({ ...a, ...b }).map(k => [k, mix(a[k] ?? stand[k], b[k] ?? stand[k], u)]));
export const pr = (t, a, b, e = IO) => t <= a ? 0 : t >= b ? 1 : ez(e)((t - a) / (b - a));
export const smp = (fn, t0 = 0, t1 = 100, n = 26) => Array.from({ length: n + 1 }, (_, i) => { const t = t0 + (t1 - t0) * i / n; return [t, fn(t), LIN] });
export const lerp = (a, b, u) => a + (b - a) * u;
// 腰を(dx,dy)動かしても、足の裏は床の同じ所に置いたまま
export const squat = (dx, dy, o = {}, ft = [3, -1]) => plant({ ...stand, x: 0, y: 0, ...o, lN: legTo(ft[0] - dx - HW, HIP - 4 - dy), lF: legTo(ft[1] - dx + HW, HIP - 4 - dy), hx: dx, hy: dy });
// 人を置く。x=立つ場所, y=床, m=-1で左向き
export const fig = (x, y, P, o = {}) => { const s = o.s || 1, m = o.m || 1; const Q = (Array.isArray(P) ? P : [[0, P]]).map(([t, v, e]) => [t, { ...v, x: (v.x || 0) + (v.hx || 0) * s, y: (v.y || 0) + (v.hy || 0) }, e]); return N('', { x, y: y - HIP * s, sx: m, sy: 1 }, null, [man(Q, { ...o, s })]) };
export const T3 = { TO, UA, FA, TH, SH };

export function manFA(poses, o = {}) { if (!Array.isArray(poses)) poses = [[0, poses]]; let cur = { x: 0, y: 0, r: 0, aL: [10, 0], aR: [10, 0], l: 2, neck: 0 };
  return man(poses.map(([t, v, e]) => { cur = { ...cur, ...v }; return [t, { ...stand, x: cur.x, y: cur.y, lean: cur.r, neck: cur.neck, aF: cur.aR, aN: [-cur.aL[0], -cur.aL[1]], lF: [cur.l, 0], lN: [-cur.l, 0], fF: cur.l, fN: -cur.l }, e] }), o) }
export const figF = (x, y, P, o = {}) => N('', { x, y: y - HIP * (o.s || 1) }, null, [manFA(P, o)]);
// 点をつないだ線と、その上を同じ速さで進む動き。{d, k(t0,t1), at(u)}
export const trace = pts => { const Q = [pts[0]]; for (let i = 0; i < pts.length - 1; i++) { const p = pts[Math.max(0, i - 1)], a = pts[i], b = pts[i + 1], q = pts[Math.min(pts.length - 1, i + 2)]; for (let j = 1; j <= 12; j++) { const t = j / 12, t2 = t * t, t3 = t2 * t; Q.push([0, 1].map(k => .5 * (2 * a[k] + (b[k] - p[k]) * t + (2 * p[k] - 5 * a[k] + 4 * b[k] - q[k]) * t2 + (3 * a[k] - p[k] - 3 * b[k] + q[k]) * t3))) } } return walkOn(Q) };
export const zig = pts => walkOn(pts, 1);
function walkOn(Q) { const L = [0]; for (let i = 1; i < Q.length; i++) L.push(L[i - 1] + Math.hypot(Q[i][0] - Q[i - 1][0], Q[i][1] - Q[i - 1][1])); const all = L.at(-1);
  const at = u => { const g = u * all; let i = 1; while (i < L.length - 1 && L[i] < g) i++; const w = (g - L[i - 1]) / (L[i] - L[i - 1] || 1); return [Q[i - 1][0] + (Q[i][0] - Q[i - 1][0]) * w, Q[i - 1][1] + (Q[i][1] - Q[i - 1][1]) * w] };
  return { d: 'M' + Q.map(p => p.map(f).join(' ')).join('L'), at, len: all, us: L.map(l => l / all), k: (t0, t1, n = 24, o = {}) => Array.from({ length: n + 1 }, (_, i) => { const [x, y] = at(i / n); return [t0 + (t1 - t0) * i / n, { x: x + (o.dx || 0), y: y + (o.dy || 0) }, LIN] }) } }

// のびていく矢印: 線の先と矢じりが、いっしょに進む
export const arrK = (x0, y0, x1, y1, c, t0, t1, w = 2.6, e = IO) => { const a = Math.atan2(y1 - y0, x1 - x0); const ts = t0 + (t1 - t0) * .3; return N('', {}, [[ts, { o: 0 }, STEP], [ts + .1, { o: 1 }]], [N(st(`M${f(x0)} ${f(y0)}L${f(x1)} ${f(y1)}`, c, w), {}, [[t0, { d: 0 }, e], [t1, { d: 1 }]]), N(headAt(0, 0, a, c, w), { x: x0, y: y0 }, [[t0, { x: x0, y: y0 }, e], [t1, { x: x1, y: y1 }]])]) };
export const arcK = (cx, cy, r, a0, a1, c, t0, t1, w = 2.6) => { const R = D, s = a1 > a0 ? 1 : -1; const ts = t0 + (t1 - t0) * .25; return N('', {}, [[ts, { o: 0 }, STEP], [ts + .1, { o: 1 }]], [N(arc(cx, cy, r, a0, a1, c, w, 0), {}, [[t0, { d: 0 }, IO], [t1, { d: 1 }]]), N(headAt(r, 0, s * Math.PI / 2 - s * 3 / r, c, w), { x: cx, y: cy, r: a0 }, [[t0, { r: a0 }, IO], [t1, { r: a1 }]])]) };
export const gear = (z, m, c, k) => { const r = z * m / 2, o = r + m * .92, i = r - m * 1.1, P = []; for (let n = 0; n < z; n++) { const a = n * 2 * Math.PI / z, q = 2 * Math.PI / z; [[i, -.33], [o, -.17], [o, .17], [i, .33]].forEach(([R, u]) => P.push([R * Math.cos(a + u * q), R * Math.sin(a + u * q)])) } return fl('M' + P.map(p => p.map(f).join(' ')).join('L') + 'Z', c, k, 1.6) + ci(0, 0, f(i * .56), WH, k, 1.6) + [0, 1, 2].map(n => st(`M0 0L${f(i * .56 * Math.cos(n * 2.0944))} ${f(i * .56 * Math.sin(n * 2.0944))}`, c, m * .8)).join('') + ci(0, 0, f(i * .2), c, k, 1.6) };
