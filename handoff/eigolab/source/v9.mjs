// 3回目の直し（ユーザーの指摘 2026-12-28）
import * as L from './lib.mjs'; import * as K from './kit.mjs'; import V8 from './v8.mjs'; import { orb } from './v8.mjs'; import { FL, HY, A, idle, near, spark } from './v1.mjs';
const { N, st, fl, ci, re, at, arrK, fig, still, squat, armTo, armToF, it, heldK, walkTo, plant, smp, lerp, trace, f, BL, DB, LB, GR, LG, MG, RD, YL, GN, WH, IO, OUT, IN, LIN, HIP } = L;
const { rays, waves, pop, show, hide, clockN } = K;
const V = {}; export default V; const W = (k, n, T) => V[k] = { n, T: T || 3.4 };
const I = (e, d, p, k) => N(it(e, d), p, k), OR = '#f08a24';
{ // have: 持っている物を、自分の範囲の中に置く
  const D = { ...A({ ...idle, lean: 34 }, 21, 12), neck: -10 }, P = [[0, near], [14, near], [32, D], [38, D], [50, idle], [70, idle]], k = heldK(P, 0, 34, { px: 55, py: HY, dx: 9, dy: 0 }, 16);
  W('have', [N(ci(0, 0, 37, LB, BL, 2.6), { x: 66, y: 39 }), N(ci(0, 0, 37, 'none', BL, 6), { x: 66, y: 39 }, [[48, { o: 0 }], [54, { o: 1 }], [70, { o: 0 }]]), fig(55, 71.5, P, { hN: 'support', hF: 'support', mood: [[0, 'plain'], [50, 'happy']], s: .98 }), N(orb(10), {}, [...k, [40, { x: 82, y: 56 }], [50, { x: 82, y: 56, s: 1 }], [56, { s: 1.14 }], [62, { s: 1 }]])]) }
{ // play（役）: 王冠は頭に付ける
  const m = V8.play3, n = m.n.slice(), a1 = { ...idle, aN: [-60, -10], aF: [70, 30] }, a2 = { ...idle, lean: -6, neck: -8, aN: [-70, -20], aF: [120, 20] };
  n[1] = fig(70, 69, [[0, idle], [22, idle], [32, a1], [44, a2], [56, a1], [68, a2]], { s: .91, mood: 'talk', hN: 'open', hF: 'open', hat: N(it('👑', 17), { x: 1, y: -22.4 }) }); n.splice(2, 1); W('play3', n) }
{ // depend: 大きい人に、頭も肩も体もぴったりあずける
  const r = v => plant({ ...idle, neck: v, aN: [2, 14], aF: [6, 16] });
  W('depend', [fig(54, 73, [[0, idle], [28, idle], [36, { ...idle, lean: 3 }], [46, { ...idle, lean: 0 }]], { who: 'man', m: 1, s: 1.02, mood: [[0, 'plain'], [40, 'happy']] }), N('', { y: 73 }, [[8, { x: 90, r: 0 }], [22, { x: 72, r: 0 }], [36, { x: 71.5, r: -9 }], [46, { r: -7.5 }], [58, { r: -9 }]], [N('', { y: -HIP * .75 }, null, [L.man([[0, idle], [22, idle], [36, r(-6)], [58, r(-8)]], { s: .75, mood: [[0, 'worried'], [32, 'relaxed']] })])])]) }
// パズルの1片（a,b,c,d = 上右下左。1=出っぱり -1=へこみ 0=平ら）
const jig = (s, a, b, c, d) => { const h = s / 2, k = s * .15, e = (q, r) => { const t = (x, y) => r === 0 ? [x, y] : r === 1 ? [-y, x] : r === 2 ? [-x, -y] : [y, -x], p = (x, y) => t(x, y).map(f).join(' '); return q ? `L${p(-k * .7, -h)}C${p(-k * 1.7, -h - q * k * 2.2)} ${p(k * 1.7, -h - q * k * 2.2)} ${p(k * .7, -h)}L${p(h, -h)}` : `L${p(h, -h)}` }; return `M${f(-h)} ${f(-h)}${e(a, 0)}${e(b, 1)}${e(c, 2)}${e(d, 3)}Z` };
{ // need: 最後の1片が欠けている。その1片がほしい
  const h = l => { const v = { ...idle, lean: l, neck: -4 }; return { ...v, aF: armToF(v, 21, -3), aN: [8, 24] } }, S = 25, miss = jig(S, -1, 0, 0, 1), bl = [90, .5];
  const X = 108, Y = 46, q = S / 2, pc = (dx, dy, ...a) => at(X + dx * q, Y + dy * q, fl(jig(S, ...a), '#7db4e6', DB, 1.8));
  W('need', [N(pc(-1, -1, 0, 1, -1, 0) + pc(1, -1, 0, 0, 1, -1) + pc(-1, 1, 1, -1, 0, 0)), N(`<path d="${miss}" fill="none" stroke="${OR}" stroke-width="2.6" stroke-dasharray="4 3"/>`, { x: X + q, y: Y + q }, [[0, { o: 1 }], [10, { o: .2 }], [20, { o: 1 }], [56, { o: 1 }], [64, { o: .2 }], [72, { o: 1 }]]),
    N(`<ellipse cx="55" cy="20" rx="21" ry="18" fill="${WH}" stroke="${GR}" stroke-width="2"/>` + ci(33.5, 27, 2.6, WH, GR, 1.6), {}, show(16, 24)), N(at(0, 0, fl(miss, OR, '#b45f0e', 1.8)), { x: 56, y: 19.5 }, [[20, { s: .3, o: 0 }], [25, { s: 1, o: 1 }], [29, { s: .86 }]]), N(fl(miss, OR, null, 0), {}, [[30, { x: 56, y: 19.5, s: .86, o: 0 }], [32, { o: .75 }], [48, { x: X + q, y: Y + q, s: 1, o: .75 }], [56, { o: 0 }]]),
    fig(20, FL, [[0, idle], [24, idle], [36, h(4)], [50, h(8)], [60, h(5)], [70, h(8)]], { mood: 'worried', hF: 'open' })]) }
{ // leave（そのまま）: 手を出しかけて、やめる。物は、時間がたってもそのまま
  const h = { ...A({ ...idle, lean: 9 }, 24, -2) }, b = { ...idle, lean: -4, aN: [-26, 20], aF: [-20, 24] }, day = (e, t, t2, last) => I(e, 21, {}, [[t, { x: 62, y: 28, o: 0 }], [t + 5, { x: 70, y: 17, o: 1 }, LIN], [t2 - 5, { x: 118, y: 14, o: 1 }], ...(last ? [] : [[t2, { x: 128, y: 24, o: 0 }]])]);
  W('leave3', [N(st('M8 72H132', GR, 2.2)), day('☀', 26, 50), day('🌙', 46, 74, 1), N(orb(14), { x: 96, y: 56.5 }), fig(48, 71, [[0, idle], [12, h], [18, h], [28, b], [70, b]], { mood: [[0, 'curious'], [24, 'plain'], [40, 'relaxed']], hN: 'open', hF: 'open', s: .95 })], 4) }
{ // study: 本 → 頭のうしろ(左)の脳が満たされる
  const S = (a, n) => { const v = squat(-13, 10.6, { lean: 9, neck: n }, [2, -2]); return { ...v, aN: armTo(v, 13, a), aF: armToF(v, 13, 0) } }, P = Array.from({ length: 11 }, (_, i) => [4 + i * 6.5, S(i % 2 ? 1 : -2, i % 4 < 2 ? 8 : 16)]), B = it('🧠', 52), bx = 27, by = 34;
  W('study', [N(B, { x: bx, y: by, o: .22 }), N('', { x: bx, y: by, r: -90 }, null, [N(B.replace(/transform="([^"]+)"/, 'transform="rotate(90) $1"'), {}, [[10, { c: 0 }, LIN], [72, { c: 100 }]])]), N(st('M53 59H69M61 59V72M54 72H68M51 60V40', GR, 3.2)), fig(76, FL, P, { mood: 'plain', hN: 'grip' }), N(re(83, 48, 46, 4.4, 1.6, '#d59a58', null) + re(121, 52, 4.4, 20, .6, '#d59a58', null) + re(88, 52, 4.4, 20, .6, '#d59a58', null)), I('📖', 26, { x: 107, y: 40 }),
    ...[0, 1, 2, 3].map(i => N(orb(4.4), {}, [[4 + i * 15, { x: 106, y: 30, o: 0, s: .6 }], [7 + i * 15, { o: 1 }], [13 + i * 15, { x: 78, y: 8, s: 1 }], [19 + i * 15, { x: 42, y: 20, o: 1 }], [22 + i * 15, { x: 34, y: 28, o: 0 }]])), clockN(126, 14, 11, 4, 74, 3), N(rays(0, 0, 27, 32, YL, 12, 2.6), { x: bx, y: by - 1 }, show(72, 78))], 4) }
{ // cook: 火にかけたフライパンをふる
  const g = d => { const v = { ...idle, lean: 5 }; return { ...v, aN: armTo(v, 14 + d, 3 - d * .4), aF: [20, 40] } }, P = Array.from({ length: 13 }, (_, i) => [4 + i * 6, g(i % 2 ? 4 : 0)]), pan = N(st('M4 1L24 5', '#8a5a26', 5) + fl('M22 0H72C71 11 67 15 61 15H33C27 15 23 11 22 0Z', '#4f5963', '#343c44', 2), {}, heldK(P, 0, 76, { px: 34, py: HY, dx: -5, dy: -2 }, 26));
  W('cook', [...[82, 97, 112].map((x, i) => L.rep(8, N(it('🔥', 17), { x, y: 68 }, [[0, { sx: 1, sy: i % 2 ? .8 : 1 }], [50, { sx: .94, sy: i % 2 ? 1.06 : .78 }], [100, { sx: 1, sy: i % 2 ? .8 : 1 }]]))), pan, fig(34, FL, P, { hN: 'grip', mood: [[0, 'plain'], [40, 'happy']] }), ...[0, 1, 2].map(i => N(st('M0 0C-4 -4 4 -7 0 -12S-3 -18 0 -22', '#b9c3cc', 2.8), { x: 82 + i * 15 }, [[14 + i * 8, { y: 38, o: 0 }], [26 + i * 8, { y: 34, o: 1 }], [70, { y: 31, o: 1 }]]))]) }
{ // touch: 手だけ。何かに指先でふれる
  const hand = re(-90, -13, 62, 26, 2, '#2a7ab0', null) + `<g transform="scale(1 -1) rotate(90)">${it('✋', 74)}</g>`;
  W('touch', [N(orb(23), { x: 104, y: 39 }, [[34, { sx: 1, sy: 1 }], [39, { sx: .94, sy: 1.03 }], [46, { sx: 1, sy: 1 }]]), N(hand, { y: 39 }, [[0, { x: 8 }], [18, { x: 36 }], [24, { x: 32 }], [36, { x: 53 }]]), ...[0, 1].map(i => N(ci(0, 0, 7, 'none', '#f5a623', 2.8), { x: 81, y: 39 }, [[36 + i * 7, { s: .3, o: 0 }], [39 + i * 7, { o: 1 }], [54 + i * 7, { s: 1.8, o: i ? .5 : 0 }]]))]) }
{ // see: 見えるはんいに、向こうから入ってくる（目は追わない）
  const eye = fl('M-23 0C-14 -17 14 -17 23 0C14 17 -14 17 -23 0Z', WH, '#22396e', 2.8), iris = ci(0, 0, 9.6, '#218981') + ci(0, 0, 5.2, '#22396e') + ci(-2.8, -3, 2.2, WH), fan = 'M44 39L132 6V72Z';
  W('see', [N(fl(fan, '#fff0b8', '#e8c65a', 1.6)), N(fl(fan, '#ffd84d', '#e0a800', 2.4), {}, [[40, { o: 0 }], [48, { o: .75 }], [70, { o: .55 }]]), N(eye, { x: 27, y: 39 }), N(iris, { y: 39 }, [[42, { x: 31, s: 1 }], [48, { x: 34, s: 1.14 }]]), N('', {}, [[4, { x: 62, y: -14 }], [20, { x: 72, y: 8 }], [46, { x: 100, y: 38, s: 1 }], [54, { s: 1.16 }], [62, { s: 1.06 }]], [I('🐦', 32, {}, [[0, { o: .4 }], [34, { o: .4 }], [44, { o: 1 }]])])]) }
