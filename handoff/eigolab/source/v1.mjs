import * as L from './lib.mjs'; import * as K from './kit.mjs';
const { N, st, fl, ci, re, at, slot, dash, arr, arc, fig, figF, still, squat, armTo, armToF, it, heldK, walkTo, plant, plant: _, step, cyc, rep, smp, pr, lerp, head, handFlat, handUp, handFist, handGrab, trace, zig, blend, BL, DB, LB, MB, GR, LG, MG, RD, YL, DY, GN, WH, IO, OUT, IN, LIN, POP, STEP, HIP } = L;
const { star, heart, rays, tick, sun, moon, house, flag, coin, table, tail, lens, eye, paper, pencil, cloth, waves, mark, pop, show, hide, mv, dr, swap, blink, pulse } = K;
export const FL = 72, HY = FL - HIP;
export const A = (v, x, y, d = 1.6) => ({ ...v, aN: armTo(v, x, y), aF: armToF(v, x, y + d) });
export const idle = still(0), near = A(idle, 11.5, -10), out = A({ ...idle, lean: 11 }, 26, -15);
export const spark = (x, y, a, r = 14, R = 20) => N(rays(0, 0, r, R), { x, y }, [[a, { o: 0, s: .7 }, OUT], [a + 6, { o: 1, s: 1 }], [a + 16, { o: 1 }], [a + 24, { o: 0, s: 1.12 }]]);
const V = {}; export default V; // 語: {n:絵, T:秒}
const W = (k, n, T) => V[k] = { n, T: T || 3.4 };

// ---- 手わたし ----
const giveP = [[0, near], [9, near], [25, out], [36, out], [50, idle]], takeP = [[0, idle], [11, idle], [25, out], [36, out], [51, near]];
const passK = (P1, x1, m1, P2, x2, m2, t0, a, b, t1) => [...heldK(P1, t0, a, { px: x1, py: HY, m: m1, dx: m1 * 9, dy: -1 }, 12), ...heldK(P2, b, t1, { px: x2, py: HY, m: m2, dx: m2 * 9, dy: -1 }, 12)];
W('give', [fig(34, FL, giveP), fig(106, FL, takeP, { m: -1, who: 'she' }), N(slot(17), {}, passK(giveP, 34, 1, takeP, 106, -1, 0, 28, 35, 52)), L.arrK(50, 62, 88, 62, BL, 26, 50, 3)]);
W('receive', [fig(106, FL, giveP, { m: -1, who: 'she' }), fig(34, FL, takeP), N(slot(17), {}, passK(giveP, 106, -1, takeP, 34, 1, 0, 28, 35, 52)), L.arrK(90, 62, 52, 62, BL, 26, 50, 3), spark(56, HY - 11, 50, 13, 18)]);
// 店: しまの屋根
const shop = (x, w = 46, c = GR) => { const n = 6, u = w / n; return at(x - w / 2, 1.5, Array.from({ length: n }, (_, i) => fl(`M${L.f(i * u)} 0H${L.f((i + 1) * u)}V7A${L.f(u / 2)} ${L.f(u / 2)} 0 0 1 ${L.f(i * u)} 7Z`, i % 2 ? WH : c === GR ? '#e9a13b' : BL, c === GR ? DY : DB, 1.4)).join('')) };
const trade = (seller) => { // 先にお金、あとで品物
  const B = seller === 'blue', L1 = 34, R1 = 106, px = B ? R1 : L1, sx = B ? L1 : R1, pm = B ? -1 : 1, sm = -pm, hi = A({ ...idle, lean: 11 }, 26, -20), mid = A(idle, 5, -9);
  const pay = [[0, near], [6, near], [18, hi], [24, hi], [32, idle], [42, idle], [52, out], [58, out], [68, near]], sel = [[0, idle], [6, idle], [18, hi], [24, hi], [33, mid], [36, near], [40, near], [52, out], [58, out], [68, idle]];
  const cx = sx + sm * 20.4, y0 = heldK([[0, near], [100, near]], 0, 1, { px: sx, py: HY, m: sm, dy: -1 }, 1)[0][1].y;
  const coinK = [...heldK(pay, 0, 19, { px, py: HY, m: pm, dx: pm * 8, dy: -2 }, 8), ...heldK(sel, 24, 33, { px: sx, py: HY, m: sm, dx: sm * 3, dy: -1 }, 6), [36, { s: .3, o: 0 }], [62, { x: cx, y: y0 + 2, s: .3, o: 0 }, POP], [68, { s: .95, o: 1 }]];
  const goods = [[0, { x: cx, y: y0 }], [40, { x: cx, y: y0 }], ...passK(sel, sx, sm, pay, px, pm, 40.1, 53, 58, 69)];
  return [N(shop(B ? 27 : 113, 54, B ? BL : GR)), fig(px, FL, pay, { m: pm, c: B ? GR : BL }), N(re(cx - 11.5, y0 + 8.6, 23, 4.6, 1.4, MG, null) + re(cx - 9, y0 + 13, 18, FL - y0 - 11, 1, '#cfd6dc', null)), fig(sx, FL, sel, { m: sm, c: B ? BL : GR }), N(slot(17), {}, goods), N(coin(7), {}, coinK)] };
W('buy', trade('gray'), 4.4); W('sell', trade('blue'), 4.4);
// 送る: 遠くの相手へ
{ const thr = [[0, near], [8, near], [16, A({ ...idle, lean: -6 }, 4, -13)], [24, A({ ...idle, lean: 14 }, 26, -20), OUT], [40, A({ ...idle, lean: 8 }, 26, -20)], [56, idle]], cat = [[0, idle], [38, idle], [50, out], [54, out], [64, near]];
  const a = heldK(thr, 0, 22, { px: 20, py: HY, dx: 9, dy: -1 }, 8), z = heldK(cat, 53, 64, { px: 122, py: HY, m: -1, dx: -9, dy: -1 }, 6), p = a.at(-1)[1], q = z[0][1];
  const fly = Array.from({ length: 13 }, (_, i) => { const u = (i + 1) / 14; return [22 + 31 * u, { x: lerp(p.x, q.x, u), y: lerp(p.y, q.y, u) - 74 * u * (1 - u) }, LIN] });
  const path = 'M' + [p, ...fly.map(k => k[1]), q].map(v => `${L.f(v.x)} ${L.f(v.y)}`).join('L');
  W('send', [N(st(path, MB, 1.8).replace('/>', ' stroke-dasharray="2.5 5"/>'), {}, [[34, { o: 0 }], [52, { o: 1 }]]), fig(20, FL, thr), fig(122, FL, cat, { m: -1, c: GR }), N(slot(16), {}, [...a, ...fly, ...z])]) }
// 差し出す
W('offer', [fig(120, FL, [[0, idle], [44, idle], [54, { ...idle, neck: 10 }], [62, idle]], { m: -1, c: GR }), N('', { x: -20, y: 50, s: 1.35 }, [[4, { x: -20, y: 50 }, OUT], [34, { x: 40, y: 48 }], [44, { x: 43, y: 48 }], [54, { x: 40, y: 48 }]], [N(handUp()), N(slot(17), { x: 22, y: -8.6 })])]);

// ---- 見る・さがす ----
W('see', [N(slot(24), { x: 116, y: 40 }), ...[-1, 0, 1].map(i => N(arr(98, 40 + i * 9, 72, 40 + i * 4.4, GR, 2.2), {}, dr(8 + (i + 1) * 3, 24 + (i + 1) * 3))), N('', { x: 36, y: 42 }, null, [eye()]), N(slot(9), { x: 36, y: 42 }, pop(30, 38))]);
{ const f1 = t => { const u = t < 8 ? 0 : t > 64 ? 1 : (t - 8) / 56, s = (1 - Math.cos(u * Math.PI * 3)) / 2; return s };
  W('watch', [N(st('M22 16H118', MG, 1.6).replace('/>', ' stroke-dasharray="2.5 4.5"/>')), N(slot(18), {}, smp(t => ({ x: lerp(24, 116, f1(t)), y: 16 }))), N('', { x: 70, y: 56 }, null, [eye(smp(t => ({ x: lerp(-11, 11, f1(t)), y: -3 })))])]) }
{ const pt = [[18, 18, 0], [52, 62, 1], [82, 14, 2], [122, 24, 1], [22, 56, 2], [118, 62, 0], [56, 22, 1], [84, 60, 2]], sh = [st('M-4 4L0 -4L4 4Z', MG, 1.8), ci(0, 0, 4, 'none', MG), st('M-4 0H4M0 -4V4', MG, 1.8)];
  W('find', [...pt.map(([x, y, k]) => N(at(x, y, sh[k]))), N(slot(20), { x: 92, y: 38 }, [[36, { o: .18, s: .9 }], [44, { o: 1, s: 1.08 }, POP], [52, { s: 1 }]]), N(lens(18), {}, [[0, { x: 24, y: 30 }], [6, { x: 24, y: 30 }], [16, { x: 46, y: 46 }], [27, { x: 66, y: 24 }], [38, { x: 92, y: 38 }]]), spark(92, 38, 42, 25, 32)]) }
W('check', [N(paper(18, 5, 62, 68)), ...[0, 1, 2].map(i => N(st(`M44 ${20 + i * 19}H70`, MG, 3.4))), ...[0, 1, 2].map(i => N(re(26, 14.5 + i * 19, 11, 11, 2, WH, MG, 1.8))), ...[0, 1, 2].map(i => N(tick(32, 19 + i * 19, .92, GN, 4.2), { }, dr(16 + i * 17, 21 + i * 17))), N(lens(15), {}, [[0, { x: 100, y: 12 }], [8, { x: 62, y: 20 }], [16, { x: 62, y: 20 }], [25, { x: 62, y: 39 }], [33, { x: 62, y: 39 }], [42, { x: 62, y: 58 }], [52, { x: 62, y: 58 }], [64, { x: 104, y: 40 }]])]);
W('show', [N(st('M97 19.4L74 24.6', GR, 1.8).replace('/>', ' stroke-dasharray="2.5 4"/>'), {}, show(42, 48)), fig(112, FL, [[0, idle], [40, idle], [48, { ...idle, neck: 6, lean: 5 }]], { m: -1, c: GR }), ...(() => { const b = { ...idle, aN: armTo(idle, -8, 0), aF: armToF(idle, -9, -1) }, u = { ...idle, lean: 3, aN: armTo(idle, 16, -23), aF: armToF(idle, 16, -21) }, P = [[0, b], [10, b], [32, u]]; return [N(slot(18), {}, [[0, { x: 21, y: HY - 2, o: 1 }], [10, { x: 21, y: HY - 2 }], [17, { x: 30, y: HY + 1, o: 1 }, STEP], [17.1, { o: 0 }]]), fig(36, FL, P), N(slot(18), {}, [[0, { x: 36, y: HY, o: 0 }], [16.9, { x: 34, y: HY + 1, o: 0 }, STEP], [17, { x: 34, y: HY + 1, o: 1 }], [24, { x: 54, y: HY - 6 }], [33, { x: 60.5, y: HY - 24 }]])] })(), spark(60.5, HY - 24, 34, 14, 19)]);

// ---- 手で ----
const grab = (K1, K2, held) => N('', {}, K1, [handGrab(K2, BL, held)]);
const op = { a: 16, b: 12 }, cl = { a: -1, b: -1 };
W('take', [N(dash(110, 41, 20), {}, swap([0, 0], [33, 1])), N(slot(18), { x: 110, y: 41 }, swap([0, 1], [32, 0])), N('', {}, [[0, { x: -4, y: 38 }], [6, { x: -4, y: 38 }], [26, { x: 82, y: 38 }], [33, { x: 82, y: 38 }], [54, { x: 40, y: 38 }]], [handGrab([[0, op], [26, op], [32, cl]], BL, N(slot(18), { x: 28, y: 3 }, swap([0, 0], [32, 1])))])]);
W('hold', [N('', { x: 42, y: 38, s: 1.5 }, [[8, { x: 34, y: 38 }], [20, { x: 42, y: 38 }], [34, { y: 38 }], [44, { y: 34.5 }], [53, { y: 38 }], [62, { y: 34.5 }], [72, { y: 38 }]], [handGrab([[0, op], [18, op], [30, cl]], BL, N(slot(18), { x: 28, y: 3 }, [[8, { x: 33.3 }], [20, { x: 28 }]]))])]);
W('touch', [N(slot(34), { x: 112, y: 40 }, [[32, { x: 112 }], [36, { x: 113.6 }], [42, { x: 112 }]]), N(handFlat(), { x: 10, y: 42, s: 1.15 }, [[4, { x: 8 }], [32, { x: 54.5 }, OUT], [36, { x: 56 }], [42, { x: 54.5 }]]), ...[0, 1].map(i => N(waves(1, BL, 9 + i * 7, 0, 2.6, 52), { x: 90, y: 42, r: 180 }, [[32 + i * 4, { o: 0, s: .7 }], [40 + i * 4, { o: 1, s: 1 }], [58 + i * 4, { o: 1 }], [68, { o: 0 }]]))].slice(0, 2).concat(...[[-1], [0], [1]].map(([m]) => N(st('M0 0V-7', YL, 2.8), { x: 93 + m * 1.5, y: m ? 41 + m * 24 : 15, r: 0 }, [[0, { o: 0 }]]))).slice(0, 2).concat([N(rays(0, 0, 9, 15, YL, 8, 2.8, .39), { x: 95, y: 44 }, [[31, { o: 0, s: .5 }], [36, { o: 1, s: 1 }, OUT], [50, { o: 1 }], [58, { o: 0, s: 1.15 }]])]));
W('use', [N(ci(0, 0, 17, WH, MG, 2.6), { x: 112, y: 40 }), N(ci(0, 0, 17, GN), { x: 112, y: 40 }, pop(50, 57)), N(tick(0, 0, 1.25, WH, 5), { x: 112, y: 40 }, dr(55, 62)), N('', {}, [[0, { x: -10, y: 54 }], [14, { x: 30, y: 54 }], [19, { x: 30, y: 54 }], [31, { x: 56, y: 37 }], [37, { x: 60, y: 37 }], [42, { x: 55, y: 37 }], [47, { x: 60, y: 37 }], [54, { x: 50, y: 37 }]], [handGrab([[0, op], [14, op], [19, cl]], BL, N(slot(18), { x: 28, y: 3 }, swap([0, 0], [15, 1])))]), N(slot(18), { x: 58, y: 57 }, swap([0, 1], [15, 0]))]);
W('put', [N(table(104, FL, 56, 24)), ...(() => { const hi = A(idle, 13, -14), lo = A({ ...idle, lean: 9 }, 21, -9.6), P = [[0, hi], [10, hi], [32, lo], [38, lo], [50, idle]]; const k = heldK(P, 0, 36, { px: 62, py: HY, dx: 9, dy: -1 }, 12); k.push([37, { x: k.at(-1)[1].x, y: 39 }]); return [fig(62, FL, P), N(slot(18), {}, k.map(([t, v, e]) => [t, { ...v, y: Math.min(v.y, 39) }, e])), N(st('M-15 0H-20M15 0H20M-13 -7L-17 -9.6M13 -7L17 -9.6', YL, 2.4), { x: k.at(-1)[1].x, y: 45 }, [[36, { o: 0 }], [40, { o: 1 }], [52, { o: 1 }], [58, { o: 0 }]])] })()]);
