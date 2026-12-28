// 4回目の直し（ユーザーの指摘 2026-12-28）
import * as L from './lib.mjs'; import * as K from './kit.mjs'; import V7 from './v7.mjs'; import { orb } from './v8.mjs'; import { FL, HY, A, idle, near, spark } from './v1.mjs';
const { N, st, ci, re, at, fig, squat, armTo, armToF, it, heldK, smp, trace, lerp, BL, LB, GR, RD, YL, WH, IO, OUT, LIN } = L;
const { rays, pop, show, hide } = K;
const V = {}; export default V; const W = (k, n, T) => V[k] = { n, T: T || 3.4 };
const I = (e, d, p, k) => N(it(e, d), p, k);
export const orbQ = (r, c = BL) => orb(r, c) + `<text y="${(r * .47).toFixed(1)}" text-anchor="middle" font-size="${r * 1.3}" font-weight="800" font-family="M PLUS Rounded 1c,sans-serif" fill="${c}">?</text>`;
{ // have: 落ちている物を拾って、手の内に
  const q = squat(-5, 7, { lean: 34, neck: -8 }), D = { ...q, aN: armTo(q, 17, 10), aF: armToF(q, 17, 12) }, up = { ...near, neck: 8 }, P = [[0, idle], [6, idle], [20, D], [26, D], [42, up], [72, up]];
  const h = heldK(P, 26, 42, { px: 58, py: HY }, 12), d0 = [76 - h[0][1].x, 61 - h[0][1].y], k = h.map(([t, v, e], i) => { const u = i / 12; return [t, { x: v.x + lerp(d0[0], 9, u), y: v.y + lerp(d0[1], 0, u) }, e] });
  W('have', [N(ci(0, 0, 36.5, LB, BL, 2.6), { x: 66, y: 39 }, [[42, { s: .3, o: 0 }, OUT], [50, { s: 1, o: 1 }]]), fig(58, 71.5, P, { hN: 'support', hF: 'support', mood: [[0, 'plain'], [44, 'happy']], s: .98 }), N(orb(10), {}, [[0, { x: 76, y: 61 }], ...k, [50, { ...k.at(-1)[1], s: 1 }], [56, { ...k.at(-1)[1], s: 1.14 }], [62, { ...k.at(-1)[1], s: 1 }]])]) }
{ // learn: 1回やってみた経験が、そのまま頭に入る
  const h = { ...idle, lean: 10, neck: 4 }, t = { ...h, aN: armTo(h, 24, -6), aF: [16, 30] }, B = it('🧠', 50), bx = 27, by = 33;
  W('learn', [N(B, { x: bx, y: by, o: .25 }), N(B, { x: bx, y: by }, [[50, { s: .7, o: 0 }, OUT], [56, { s: 1.16, o: 1 }], [62, { s: 1 }]]), N(orb(12), { x: 113, y: 41 }, [[22, { sx: 1, sy: 1 }], [26, { sx: .92, sy: 1.05 }], [32, { sx: 1, sy: 1 }]]), fig(74, FL, [[0, idle], [8, idle], [22, t], [34, t], [44, idle]], { hN: 'open', mood: [[0, 'curious'], [23, 'surprised'], [42, 'plain'], [55, 'happy']] }),
    N(ci(0, 0, 6, 'none', '#f5a623', 2.6), { x: 100, y: 40 }, [[22, { s: .3, o: 0 }], [25, { o: 1 }], [36, { s: 1.9, o: 0 }]]), N(ci(0, 0, 6, YL, '#e09a10', 1.8) + ci(-1.8, -1.8, 1.5, WH), {}, [[26, { x: 104, y: 36, s: .3, o: 0 }], [30, { s: 1.1, o: 1 }, LIN], [41, { x: 76, y: 6, s: 1 }, LIN], [50, { x: 36, y: 26, s: 1, o: 1 }], [53, { x: 27, y: 33, s: .4, o: 0 }]]), N(rays(0, 0, 27, 32.5, YL, 12, 2.6), { x: bx, y: by }, show(52, 58))]) }
{ // offer: 何かを「どうぞ」と差し出す（相手はまだ受け取っていない）
  const o1 = A({ ...idle, lean: 9, neck: 4 }, 25, -8), o2 = A({ ...idle, lean: 12, neck: 6 }, 27, -8), P = [[0, near], [8, near], [26, o1], [38, o2], [48, o1], [58, o2], [68, o1]];
  W('offer', [N(orbQ(10), {}, heldK(P, 0, 68, { px: 32, py: HY, dx: 10, dy: -8 }, 18)), fig(32, FL, P, { hN: 'support', hF: 'support', mood: [[0, 'plain'], [24, 'talk']] }), fig(112, FL, [[0, idle], [34, idle], [44, { ...idle, aN: [50, 80], aF: [44, 80] }]], { m: -1, c: GR, mood: [[0, 'plain'], [34, 'happy']] })]) }
{ // read: 目が、文字の行を左から右へ追う
  const rows = [48, 57.5, 67], x0 = 34, x1 = 106, seg = [[4, 26], [30, 50], [54, 74]], at_ = t => { for (let i = 0; i < 3; i++) { const [a, b] = seg[i]; if (t <= b) { if (t >= a) return [lerp(x0, x1, (t - a) / (b - a)), rows[i]]; if (!i) return [x0, rows[0]]; const u = (t - seg[i - 1][1]) / (a - seg[i - 1][1]); return [lerp(x1, x0, u), lerp(rows[i - 1], rows[i], u)] } } return [x1, rows[2]] };
  const line = y => st(`M${x0} ${y}H46M51 ${y}H70M75 ${y}H84M89 ${y}H${x1}`, '#c3ccd4', 4), done = (y, [a, b]) => N('', { x: x0 - 3, y }, null, [N(re(0, -2.6, x1 - x0 + 6, 5.2, 2.6, BL, null), {}, [[a - .5, { sx: .02, sy: 1, o: 0 }], [a, { o: 1 }, LIN], [b, { sx: 1, sy: 1 }]])]);
  const E = x => { const a = t => { const [X, Y] = at_(t); return [X - x, Y - 18] }; return [N(`<ellipse rx="17" ry="14.5" fill="${WH}" stroke="#22396e" stroke-width="2.8"/>`, { x, y: 18 }), N(ci(0, 0, 7.8, '#218981') + ci(0, 0, 4.4, '#22396e') + ci(-2.4, -2.6, 1.8, WH), {}, smp(t => { const [dx, dy] = a(t); return { x: x + Math.max(-8, Math.min(8, dx * .13)), y: 18 + dy * .1 } }, 0, 78, 39))] };
  const gaze = x => N(st('M0 0H100', RD, 2).replace('/>', ' stroke-dasharray="5 5"/>'), {}, smp(t => { const [X, Y] = at_(t), ex = x + Math.max(-8, Math.min(8, (X - x) * .13)), dx = X - ex, dy = Y - 24, d = Math.hypot(dx, dy); return { x: ex, y: 24, r: Math.atan2(dy, dx) * 180 / Math.PI, sx: (d - 3) / 100, sy: 1 } }, 0, 78, 39));
  W('read', [N(re(24, 38, 92, 39, 3, WH, GR, 2)), ...rows.map(y => N(line(y))), ...rows.map((y, i) => done(y, seg[i])), ...E(50), ...E(90), gaze(50), gaze(90), N(ci(0, 0, 4.6, RD, WH, 1.6), {}, smp(t => { const [x, y] = at_(t); return { x, y } }, 0, 78, 39))], 4.4) }
{ // surprise: びっくりマークを足す
  const m = V7.surprise, X = N(st('M0 -13V1', RD, 5.4) + ci(0, 9, 3, RD), {}, [[23, { x: 76, y: 22, s: .2, o: 0 }, OUT], [28, { s: 1.25, o: 1 }], [33, { s: 1 }], [40, { s: 1.12 }], [47, { s: 1 }]]);
  W('surprise', [...m.n, X]) }
