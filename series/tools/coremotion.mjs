/* 前置詞・副詞のコアイメージ 41語の「動き」を作る道具。
   使い方: node series/tools/coremotion.mjs   （PDFから取った図 series/data/coreimg/from_pdf.json の部品を、下の表どおりに動かす）
   できる物: series/core/coremotion_data.js（動く図）・series/core/coreimg_data.js（止まった図＝動きの最後の形） と series/data/coreimg/motion/<語>.svg（1語1ファイルの素材）
   位置・時間は全部ここで決めて数字にする。アプリは出すだけで、計算しない。
   表の書き方: [部品の名前, [図の部品の番号…] か 足す絵, [[時刻%, {x,y=ずらす量, s/sx/sy=大きさ, r=傾き, o=濃さ, d=線をかいた割合, c=左から見せた割合, m=変形}, 次までの緩急]…], 中心]
   1周の前半で動き、後半は止めて見せる。最後のコマ＝止まったときの形。
   動きそのものが教材なので、端末の「視差効果を減らす」がオンでも動かす（2026-12-28。ユーザーの端末で止まって見えたため）。 */
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.join(here, '..');
const IMG = JSON.parse(fs.readFileSync(path.join(root, 'data/coreimg/from_pdf.json'), 'utf8')); // PDFのままの図
IMG['for me'] = ['', '広がった先に自分がいる', 'わたしには・わたしのために']; // for のもう1つの形
const BL = '#247dcc', GR = '#69737c';
const f = v => +(+v).toFixed(2);
const ball = (x, y, r, c = BL) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const line = (d, c = BL, w = 2.25) => `<path d="${d}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const OUT = 'cubic-bezier(.2,.7,.3,1)', IN = 'cubic-bezier(.5,0,.9,.5)', IO = 'cubic-bezier(.45,0,.35,1)', LIN = 'linear', POP = 'cubic-bezier(.3,1.5,.5,1)';
const S = 6, E = 46; // 主な動きの始めと終わり(%)

// 直線の矢印に乗って進む玉: 線をかきながら、先頭の矢じりと玉が一緒に進む
const go = (x0, y0, x1, y1, a = S, b = E, e = IO) => [[0, { x: x0, y: y0 }], [a, { x: x0, y: y0 }, e], [b, { x: x1, y: y1 }], [100, { x: x1, y: y1 }]];
const draw = (a = S, b = E, e = IO) => [[0, { d: 0, o: 0 }], [a, { d: 0, o: 0 }], [a + .1, { d: 0, o: 1 }, e], [b, { d: 1, o: 1 }], [100, { d: 1, o: 1 }]];
const show = (a, b = a + 5, e = OUT) => [[0, { o: 0 }], [a, { o: 0 }, e], [b, { o: 1 }], [100, { o: 1 }]];
const faint = (a = S, o = .28) => [[0, { o: 1 }], [a, { o: 1 }], [a + 8, { o }], [100, { o }]];
const pop = (a, b = a + 9, z = 0) => [[0, { s: z, o: 0 }], [a, { s: z, o: 0 }, POP], [b, { s: 1, o: 1 }], [100, { s: 1, o: 1 }]];
// 曲線: 道を前もって細かく分け、玉・矢じり・線を同じ割合で進める
const bez = (P) => t => { const u = 1 - t, k = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t]; return [0, 1].map(i => k.reduce((s, q, j) => s + q * P[j][i], 0)) };
const quarter = (cx, cy, rx, ry, a0, a1) => t => { const a = (a0 + (a1 - a0) * t) * Math.PI / 180; return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)] };
function route(fn, n = 400) { const p = Array.from({ length: n + 1 }, (_, i) => fn(i / n)), L = [0]; for (let i = 1; i <= n; i++) L.push(L[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); const T = L[n];
  const at = q => { let i = L.findIndex(v => v >= q * T); if (i < 1) i = 1; const k = (q * T - L[i - 1]) / (L[i] - L[i - 1] || 1), A = p[i - 1], B = p[i]; return [A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k, Math.atan2(B[1] - A[1], B[0] - A[0]) * 180 / Math.PI] };
  return { len: T, at } }
const ez = t => t < .5 ? 2 * t * t : 1 - 2 * (1 - t) ** 2;
// back = 玉が矢じりの何ミリ後ろで止まるか。from = 図の玉のもとの中心
function curve(R, from, back, a = S, b = E, ease = ez, N = 16) {
  const B = [[0, { x: R.at(0)[0] - from[0], y: R.at(0)[1] - from[1] }]], H = [[0, { x: 0, y: 0, o: 0 }]], D = [[0, { d: 0, o: 0 }]], end = R.at(1), stop = 1 - back / R.len;
  for (let i = 0; i <= N; i++) { const t = i / N, q = ease(t), pc = a + (b - a) * t, m = R.at(q * stop), h = R.at(q);
    B.push([pc, { x: m[0] - from[0], y: m[1] - from[1] }, LIN]); H.push([pc, { x: h[0] - end[0], y: h[1] - end[1], r: h[2] - end[2], o: i ? 1 : 0 }, LIN]); D.push([pc, { d: q, o: i ? 1 : 0 }, LIN]) }
  for (const K of [B, H, D]) K.push([100, K.at(-1)[1]]);
  return { ball: B, head: H, line: D, end }
}
const shake = (a, b, v, base = {}, n = 6) => { const K = [[0, base], [a, base]]; for (let i = 1; i < n; i++) K.push([a + (b - a) * i / n, { ...base, x: (base.x || 0) + (i % 2 ? v : -v) * (1 - i / n) }]); K.push([b, base], [100, base]); return K };

const W = {};
W.on = [['p', [0], [[0, {}], [28, {}], [32, { x: 5 }], [37, { x: -1.5 }], [42, {}], [100, {}]]],
  ['b', [1], [[0, { x: -46 }], [S, { x: -46 }, IN], [28, { x: 0 }, OUT], [32, { x: 5, sx: .84, sy: 1.1 }], [37, { x: -1.5, sx: 1.03 }], [42, {}], [100, {}]], [76.7, 39]]];
W.in = [['k', [0, 2], [[0, {}], [34, {}], [38, { y: 1.8 }], [43, {}], [100, {}]]], ['b', [3], [[0, { y: -50, o: 0 }], [S, { y: -50, o: 1 }, IN], [34, { y: 4 }, OUT], [39, { y: -5 }, IN], [44, { y: 1.5 }], [48, {}], [100, {}]]], ['e', [1], [[0, {}], [34, {}], [38, { y: 1.8 }], [43, {}], [100, {}]]]];
W.at = [['v', [0], [[0, { s: 1.45, o: .35 }], [S, { s: 1.45, o: .35 }, IO], [30, { s: 1, o: 1 }], [100, {}]], [70, 39.4]], ['h', [1], [[0, { s: 1.35, o: .35 }], [S, { s: 1.35, o: .35 }, IO], [30, { s: 1, o: 1 }], [100, {}]], [70, 39.4]],
  ['r', `<circle cx="70" cy="39.4" r="13" stroke="${BL}" stroke-width="2"/>`, [[0, { s: .4, o: 0 }], [33, { s: .4, o: 0 }], [34, { s: .5, o: .9 }, OUT], [52, { s: 1.5, o: 0 }], [100, { s: 1.5, o: 0 }]], [70, 39.4]],
  ['b', [2], [[0, { s: 3.4, o: 0 }], [S, { s: 3.4, o: .15 }, IN], [33, { s: .8, o: 1 }], [39, { s: 1.2 }], [44, {}], [100, {}]], [70, 39.4]]];
W.by = [['p', [0], [[0, {}], [100, {}]]], ['b', [1], [[0, { x: -44 }], [S, { x: -44 }, 'cubic-bezier(.2,.6,.2,1)'], [36, { x: 3 }], [42, { x: 0 }], [54, {}], [61, { x: 2 }], [68, {}], [75, { x: 2 }], [82, {}], [100, {}]]]];
W.beside = [['p', [0], [[0, {}], [44, {}], [50, { y: -3.5 }], [56, {}], [62, { y: -3.5 }], [68, {}], [100, {}]]], ['b', [1], [[0, { x: 46 }], [S, { x: 46 }, IO], [36, { x: 0 }], [44, {}], [50, { y: -3.5 }], [56, {}], [62, { y: -3.5 }], [68, {}], [100, {}]]]];
const hover = d => [[0, { x: -58 }], [S, { x: -58 }, IO], [36, { x: 0 }], [47, { y: d }], [58, {}], [69, { y: d }], [80, {}], [100, {}]];
W.above = [['p', [0], [[0, {}], [100, {}]]], ['b', [1], hover(-3.5)]];
W.below = [['p', [0], [[0, {}], [100, {}]]], ['b', [1], hover(3.5)]];
{ const A = t => { const x = 19.6 + 100.8 * t; return [x, 0] }, y = x => { const u = (x - 70) / 50.4; return 14.6 + 35.4 * u * u };
  const K = []; for (let i = 0; i <= 16; i++) { const t = i / 16, x = A(t)[0]; K.push([S + (E - S) * t, { x: x - 19.6, y: y(x) - 50 }, LIN]) }
  W.over = [['p', [0], [[0, {}], [100, {}]]], ['a', [1], [[0, { c: 0 }], [S, { c: 6 }, LIN], [E, { c: 100 }], [100, { c: 100 }]]], ['b', ball(19.6, 50, 6.3), [[0, {}], ...K, [58, { x: 100.8, o: 1 }], [66, { x: 100.8, o: 0 }], [100, { x: 100.8, o: 0 }]]]] }
W.under = [['c', [1], [[0, { sy: 0, o: 0 }], [S, { sy: 0, o: 1 }, OUT], [30, { sy: 1 }], [100, {}]], [70, 23.7]], ['p', [0], [[0, {}], [100, {}]]], ['b', [2], [[0, { x: -72, y: 6 }], [20, { x: -72, y: 6 }, IO], [48, {}], [100, {}]]]];
W.within = [['p', [0], [[0, {}], [100, {}]]], ['b', [1], [[0, { x: -46, y: -8 }], [S, { x: -46, y: -8 }, IO], [20, { x: -14, y: -26 }, IO], [32, { x: 20, y: -9 }, IO], [44, { x: -22, y: 7 }, IO], [56, {}], [100, {}]]]];
W.to = [['d', [0], [[0, {}], [100, {}]]], ['l', [1, 2], draw(S, 40)], ['h', [3], [[0, { x: -78, o: 0 }], [S, { x: -78, o: 0 }], [S + .1, { x: -78 }, IO], [40, { x: 0 }], [100, {}]]], ['s', [4], [[0, { s: .82, o: .45 }], [40, { s: .82, o: .45 }, POP], [50, { s: 1, o: 1 }], [100, {}]], [118.1, 39]]];
{ const push = (s, n) => [[0, { x: -30 * s, o: 0 }], [S, { x: -30 * s, o: 1 }, IN], [26, { x: 0 }], [32, { x: 3 * s * n }], [40, { x: -3 * s }], [48, { x: 3 * s * n }], [56, { x: -2.5 * s }], [64, { x: 2 * s * n }], [72, { x: -1.5 * s }], [80, {}], [100, {}]];
  W.against = [['w', [0], [[0, {}], [26, {}], [32, { x: 3 }], [40, { x: -3 }], [48, { x: 3 }], [56, { x: -2.5 }], [64, { x: 2 }], [72, { x: -1.5 }], [80, {}], [100, {}]]], ['a', [1, 2], push(1, 1)], ['z', [3, 4], [[0, { x: 26, o: 0 }], [S, { x: 26, o: 1 }, IN], [26, { x: 0 }], [32, { x: 3 }], [40, { x: -3 }], [48, { x: 3 }], [56, { x: -2.5 }], [64, { x: 2 }], [72, { x: -1.5 }], [80, {}], [100, {}]]]] }
{ const wob = (x, y, k) => [[0, { x, y, o: 0 }], [S, { x, y, o: 1 }, OUT], [24, { x: k * 6, y: -k * 4 }, IO], [36, { x: -k * 5, y: -k * 3 }, IO], [48, { x: k * 4, y: k * 3 }, IO], [60, { x: -k * 2, y: k * 2 }, IO], [70, {}], [100, {}]];
  W.about = [['c', [0], [[0, { s: .25, o: 0 }], [S, { s: .25, o: 1 }, OUT], [26, { s: 1 }], [100, {}]], [70, 39]], ['m', [1], [[0, {}], [100, {}]]], ['a', [2], wob(27, 10, 1)], ['b', [3], wob(-23, -12, -1)], ['d', [4], wob(-32, 14, 1)], ['e', [5], wob(15, -18, -1)]] }
W.between = [['a', [0], [[0, { x: -20, o: .3 }], [S, { x: -20, o: .3 }, OUT], [20, { x: 0, o: 1 }], [27, { x: 0 }], [30, { x: -1.5 }], [34, {}], [100, {}]]], ['z', [1], [[0, { x: 20, o: .3 }], [S, { x: 20, o: .3 }, OUT], [20, { x: 0, o: 1 }], [36, {}], [39, { x: 1.5 }], [43, {}], [100, {}]]], ['l', [2], show(20, 26)], ['b', [3], [[0, { y: -46, o: 0 }], [12, { y: -46, o: 1 }, IN], [22, { x: 0, y: 0 }, IO], [28, { x: -17 }, IO], [38, { x: 17 }, IO], [47, { x: -5 }, IO], [54, {}], [100, {}]]]];
{ const jig = (x, y) => [[0, {}], [14, { x, y }], [24, { x: x * 1.6, y: y * 1.6 }], [38, { x: -x * .6, y }], [52, { x: x * .5, y: -y * .4 }], [62, {}], [100, {}]];
  W.among = [['a', [0], jig(-3, -2)], ['c', [1], jig(3, -3)], ['d', [2], jig(-4, 2)], ['e', [3], jig(4, 1)], ['g', [4], jig(-2, 3)], ['i', [5], jig(3, 3)], ['b', [6], [[0, { x: -62, y: 11 }], [S, { x: -62, y: 11 }, IO], [24, { x: -20, y: 13 }, IO], [38, { x: 5, y: -11 }, IO], [50, { x: 3, y: 5 }, IO], [60, {}], [100, {}]]]] }
W.as = [['a', [0], [[0, {}], [S, {}], [10, { s: 1.08 }], [16, {}], [100, {}]], [33.25, 39]], ['e', [1, 2], [[0, { sx: 0, o: 0 }], [14, { sx: 0, o: 1 }, OUT], [30, { sx: 1 }], [100, {}]], [58.9, 39]], ['b', [3], [[0, { x: -73.5 }], [10, { x: -73.5 }, IO], [42, { x: 0 }], [48, { s: 1.08 }], [54, {}], [100, {}]], [106.75, 39]]];
W.with = [['o', [0], [[0, { s: 1.25, o: 0 }], [33, { s: 1.25, o: 0 }, OUT], [46, { s: 1, o: 1 }], [100, {}]], [70, 39]], ['b', [1], [[0, { x: -44 }], [S, { x: -44 }, IO], [30, { x: 5 }, OUT], [37, {}], [54, {}], [60, { y: -3 }], [66, {}], [72, { y: -3 }], [78, {}], [100, {}]]], ['g', [2], [[0, { x: 44 }], [S, { x: 44 }, IO], [30, { x: -5 }, OUT], [37, {}], [54, {}], [60, { y: -3 }], [66, {}], [72, { y: -3 }], [78, {}], [100, {}]]]];
{ const apex = +IMG.of[0].match(/M([\d.]+) 39L/)?.[1] || 62.6; W._apex = apex;
  W.of = [['p', [0], [[0, {}], [100, {}]]], ['s', [1], [[0, { x: apex - 76.1 }], [12, { x: apex - 76.1 }, OUT], [30, { x: 9 }, IO], [44, { x: apex - 76.1 + 1 }, IO], [58, { x: 0 }], [100, {}]]]] }
W.besides = [['g', [0], [[0, {}], [100, {}]]], ['p', [1, 2], pop(10, 20).map(([t, v, e]) => [t, { ...v, r: v.s ? 0 : -90 }, e]), [70.9, 39]], ['b', [3], [[0, { x: 44, o: 0 }], [16, { x: 44, o: 1 }, IO], [40, { x: -4 }], [46, {}], [100, {}]]]];
W['apart from'] = [['p', [0], [[0, {}], [100, {}]]], ['t', [1], show(12, 16)], ['a', [4, 5], show(38, 46)], ['b', [2, 3], [[0, { x: -41.9 }], [8, { x: -41.9 }], [12, { x: -40, r: 0 }, IO], [40, { x: 3 }], [47, {}], [100, {}]]]];
W.until = [['t', [0, 1, 2], [[0, {}], [100, {}]]], ['w', [4], [[0, { o: .4 }], [50, { o: .4 }], [52, { x: 2.5, o: 1 }], [58, { x: -1.5 }], [64, {}], [100, {}]]], ['b', [5], [[0, {}], [5, { s: 1.25 }], [12, {}], [100, {}]], [23, 42.4]], ['l', [3], draw(8, 50, LIN)], ['m', ball(23, 42.4, 4.3), [[0, {}], [8, {}, LIN], [50, { x: 74.5 }], [54, { x: 72 }], [58, { x: 74.5 }], [100, { x: 74.5 }]]]];
W.during = [['t', [0, 1, 2], [[0, {}], [100, {}]]], ['c', [3], [[0, { sx: 0, o: 0 }], [S, { sx: 0, o: 1 }, OUT], [22, { sx: 1 }], [100, {}]], [24.7, 39]], ['b', [4], [[0, { x: -32, s: 0 }], [22, { x: -32, s: 0 }, POP], [28, { x: -32, s: 1 }], [33, { x: -32, s: 1 }], [36, { x: -32, s: 0 }], [36.1, { x: 26, s: 0 }, POP], [42, { x: 26, s: 1 }], [47, { x: 26, s: 1 }], [50, { x: 26, s: 0 }], [50.1, { x: 0, s: 0 }, POP], [57, { s: 1 }], [100, {}]], [74.3, 39]]];

/* 矢印の語（2026-12-28 ユーザーの希望）: 〇が先に動き、矢印が後ろからついていく。矢印の先と〇は GAP だけ、いつも離す。もといた所には、うすい〇が残る。
   travel(道, 〇の半径, {a,b=動く時刻, r0=もとの所の半径, start=もとの所の印, pre/post=動く前と後の〇の形}) → [もとの所, 線, 矢じり, 〇] */
const GAP = 5.5, HEAD = line('M-5.3 -3.3L0 0L-5.3 3.3');
const seg = (a, b) => t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
function travel(fn, r, o = {}) {
  const a = o.a ?? S, b = o.b ?? E, R = route(fn), T = R.len, s0 = (o.r0 ?? r) + (o.g0 ?? 4), end = T - r - GAP, A = R.at(0), Z = R.at(1), H = R.at(end / T), N = o.n || 14, pts = [], col = o.c || BL;
  const straight = Math.abs((Z[0] - A[0]) * (H[1] - A[1]) - (Z[1] - A[1]) * (H[0] - A[0])) < .01, n = straight ? 1 : 30;
  for (let i = 0; i <= n; i++) { const p = R.at((s0 + (end - s0) * i / n) / T); pts.push(f(p[0]) + ' ' + f(p[1])) }
  const at0 = { x: A[0] - Z[0], y: A[1] - Z[1] }, h0 = R.at(s0 / T), B = [[0, at0], ...(o.pre || []).map(([t, v, e]) => [t, { ...at0, ...v }, e])], L = [[0, { d: 0, o: 0 }]], Q = [[0, { x: h0[0] - H[0], y: h0[1] - H[1], r: h0[2] - H[2], o: 0 }]];
  for (let i = 0; i <= N; i++) { const t = a + (b - a) * i / N, d = (o.ease || ez)(i / N) * T, p = R.at(d / T), tip = Math.min(end, Math.max(s0, d - r - GAP)), h = R.at(tip / T), on = tip - s0 > 3 ? 1 : 0;
    B.push([t, { x: p[0] - Z[0], y: p[1] - Z[1], ...(o.s1 ? { s: f(1 + (o.s1 - 1) * i / N) } : {}) }, LIN]); L.push([t, { d: (tip - s0) / (end - s0), o: on }, LIN]); Q.push([t, { x: h[0] - H[0], y: h[1] - H[1], r: h[2] - H[2], o: on }, LIN]) }
  for (const K of [L, Q]) K.push([100, K.at(-1)[1]]); B.push(...(o.post || []), [100, o.s1 ? { s: o.s1 } : {}]);
  const start = o.start || ball(f(A[0]), f(A[1]), o.r0 ?? r, col);
  return [['g', start, o.startK || [[0, { o: 0 }], [a, { o: 0 }], [a + 7, { o: o.so ?? .28 }], [100, { o: o.so ?? .28 }]]], ['l', line('M' + pts.join('L')), L], ['h', `<g transform="translate(${f(H[0])} ${f(H[1])}) rotate(${f(H[2])})">${HEAD}</g>`, Q, [f(H[0]), f(H[1])]], ['b', ball(f(Z[0]), f(Z[1]), r, col), B, [f(Z[0]), f(Z[1])]]] }
const fix = [[0, {}], [100, {}]];
// off: 板の上でためて、山なりにピョンとはみ出す（PDFの真上の形は up と同じに見えるため変えた）
{ const P = '<path d="M13.8 51.6L87 51.6C88 51.6 88.8 52.4 88.8 53.4L88.8 60.6C88.8 61.6 88 62.4 87 62.4L13.8 62.4C12.8 62.4 12 61.6 12 60.6L12 53.4C12 52.4 12.8 51.6 13.8 51.6Z" fill="#edf0f2" stroke="#69737c" stroke-width="1.35" stroke-linejoin="round"/>';
  W.off = [['p', P, [[0, {}], [12, {}], [19, { y: 2.5 }], [24, { y: -1.5 }], [30, {}], [100, {}]]], ...travel(bez([[46, 43.6], [58, -8], [104, -10], [122, 54]]), 7.2, { a: 20, b: 47, ease: t => t, pre: [[8, {}], [18, { sx: 1.14, sy: .8, y: 0 }]], post: [[51, { sx: 1.12, sy: .86 }], [56, {}]], so: 1, start: '<circle cx="46" cy="43.6" r="7.2" stroke="#69737c" stroke-width="1.35" stroke-dasharray="3.6 3.6"/>' })];
  const B = W.off.at(-1)[2]; for (const k of B) if (k[0] === 18) k[1].y = 43.6 - 54 + 1.6 }
// for は2つの形。青＝自分。for: 自分から相手のほうへ広げる ／ for me: 相手から広がってきて、その先に自分がいる
{ const fan = `<path d="M30 39L100 3.9C113.5 25.7 113.5 52.3 100 74.1Z" fill="${BL}" fill-opacity="0.12" stroke="${BL}" stroke-opacity="0.65" stroke-width="1.08"/>`, arrow = `<path d="M43 35.4L62 35.4L62 29.1L80.5 39L62 48.9L62 42.6L43 42.6Z" fill="${BL}"/>`;
  const spread = (a, b) => [[0, { sx: .1, sy: .04, o: 0 }], [a, { sx: .1, sy: .04, o: 1 }, OUT], [b, { s: 1 }], [100, {}]], grow = (a, b) => [[0, { sx: .05, sy: .4, o: 0 }], [a, { sx: .05, sy: .4, o: 1 }, OUT], [b, { s: 1 }], [100, {}]];
  W.for = [['c', fan, spread(12, 46), [30, 39]], ['a', arrow, grow(12, 46), [43, 39]], ['g', ball(93.5, 39, 6.8, GR), [[0, { o: .3 }], [30, { o: .3 }], [42, { o: 1 }], [100, {}]]], ['b', ball(30, 39, 6.8), [[0, {}], [4, { s: .82 }], [13, { s: 1.22 }], [22, {}], [100, {}]], [30, 39]]];
  W['for me'] = [['c', fan, spread(12, 46), [30, 39]], ['a', arrow, grow(12, 46), [43, 39]], ['g', ball(30, 39, 6.8, GR), [[0, {}], [4, { s: .82 }], [13, { s: 1.15 }], [22, {}], [100, {}]], [30, 39]], ['b', ball(93.5, 39, 6.8), [[0, {}], [34, {}], [40, { x: 4, s: 1.25 }], [48, { s: .95 }], [54, {}], [100, {}]], [93.5, 39]]] }
W.up = [['w', [0], fix], ...travel(seg([70, 59.7], [70, 7.2]), 5.4)];
W.down = [['w', [0], fix], ...travel(seg([70, 7.2], [70, 61.1]), 5.4)];
W.toward = [['p', [3], fix], ...travel(seg([14, 39], [86, 39]), 5.4)];
W.from = [['r', `<circle cx="21" cy="39" r="16.2" fill="${BL}" fill-opacity="0.12" stroke="${BL}" stroke-opacity="0.65" stroke-width="1.08"/>`, [[0, { s: .3, o: 0 }], [3, { s: .3, o: 0 }, POP], [14, { s: 1, o: 1 }], [100, {}]], [21, 39]], ...travel(seg([21, 39], [131, 39]), 5.4, { a: 14, b: 52, r0: 6.3, g0: 5, startK: [[0, {}], [100, {}]] })];
for (const k of W.from.at(-1)[2]) k[1].o = .3; // 大事なのは「どこから出てきたか」。出ていった〇はうすくする（2026-12-28 ユーザーの希望）
W.from = [W.from[0], W.from[4], W.from[2], W.from[3], W.from[1]]; // もとの〇を一番手前に
W.away = [['p', [0], fix], ...travel(bez([[39.5, 53.4], [56, -8], [100, 0], [125, 62]]), 7, { so: 1, s1: .8, start: '<circle cx="39.5" cy="53.4" r="7.2" stroke="#69737c" stroke-width="1.35" stroke-dasharray="3.6 3.6"/>' })];
W.beyond = [['w', [0], fix], ...travel(bez([[17, 57], [42, -2], [98, -2], [123, 57]]), 5.4, { so: 1, start: ball(17, 57, 5.4, GR) })];
{ const D = []; for (let i = 0; i <= 9; i++) { const u = i / 9, q = ez(u), a = -1.381 + 2.381 * q, m = -1.0476 * (1 - q); D.push([4 + 18 * u, { m: `matrix(${f(a)},${f(m)},0,1,${f(57.4 - 57.4 * a)},${f(-57.4 * m)})` }, LIN]) } D.push([100, {m: 'matrix(1,0,0,1,0,0)'}]);
  W.into = [['e', [3], [[0, { o: .25 }], [20, { o: .25 }], [40, { o: 1 }], [100, {}]]], ['w', [0], fix], ['q', [1, 2], [[0, D[0][1]], ...D]], ...travel(seg([12.5, 61.9], [122.1, 33.2]), 5.4, { a: 20, b: 54 })] }
W.out = [['p', [0], fix], ...travel(seg([43.5, 39], [130, 39]), 5.4)];
{ const K = [[0, { sx: .87 }], [100, { sx: .87 }]]; // 筒を少し短くして、抜けたあとの〇を外に見せる
  W.through = [['p', [0], K, [17.9, 39]], ['i', [1], K, [17.9, 39]], ['q', [2], K, [17.9, 39]], ...travel(seg([6.2, 39], [132, 39]), 5.4, { a: S, b: 52, r0: 4.5, g0: 2.5, so: 1, start: ball(6.2, 39, 4.5, GR) })] }
W.across = [['p', [0], fix], ...travel(seg([21.5, 39], [118.5, 39]), 4.8)];
W.along = [['w', [0, 1], fix], ...travel((g => t => g(t * .95))(bez([[7.1, 38.6], [39.4, -1], [75.4, 51.2], [134.7, 7.1]])), 4.6, { b: 54 })];
W.around = [['m', [0], fix], ...travel(quarter(69.7, 39, 38, 30.5, -90, 212), 5.4, { b: 60 })];
// 灰色の〇が離れて止まり、その同じ場所で消えて、消えた印が出る
W.without = [['r', [1], show(38, 45)], ['x', [2], draw(46, 54, OUT)], ['g', ball(93.5, 39, 8.5, GR), [[0, { x: -31 }], [8, { x: -31 }, IO], [28, {}], [36, {}, IN], [44, { s: .5, o: 0 }], [100, { s: .5, o: 0 }]], [93.5, 39]], ['b', [0], [[0, { x: 2.4 }], [8, { x: 2.4 }], [100, {}]]]];
W.without[3][2] = [[0, { x: 1.9 }], [100, { x: 1.9 }]];
W['aside from'] = [['p', [0], fix], ...travel(seg([45.6, 39], [124, 39]), 5.2, { so: .45 })];
W.since = [['t', [0, 1, 2], fix], ['f', [6], [[0, { s: .4, o: 0 }], [9, { s: .4, o: 0 }, POP], [18, { s: 1, o: 1 }], [100, {}]], [33.25, 45.4]], ...travel(seg([33.25, 45.4], [113, 45.4]), 4.3, { a: 20, b: 62, r0: 5.9, g0: 3, ease: t => t, startK: [[0, { s: 0 }], [4, { s: 0 }, POP], [12, { s: 1 }], [100, {}]] })];
W.since.find(p => p[0] === 'g')[3] = [33.25, 45.4];
W.after = [['r', [0], [[0, { x: -58 }], [S, { x: -58 }, IO], [44, { x: 11 }], [54, { x: 14 }], [60, { x: 11 }], [66, { x: 14 }], [72, { x: 11 }], [100, { x: 11 }]]], ...travel(seg([16, 39], [87, 39]), 6.8, { a: 16, b: 52 })];
W.before = [['n', [0], [[0, { s: .7, o: .3 }], [4, { s: .7, o: .3 }, POP], [14, { s: 1.12, o: 1 }], [20, {}], [100, {}]], [112.3, 39]], ...travel(seg([112.3, 39], [18, 39]), 7.2, { a: 20, b: 54, r0: 10.3, g0: 3, so: 0 })];
delete W._apex;

const css = (o, k) => { if (o.m) return o.m; const t = []; if (!k || k.xy) t.push(`translate(${f(o.x || 0)}px,${f(o.y || 0)}px)`); if (o.r !== undefined) t.push(`rotate(${f(o.r)}deg)`); if (!k || k.s || !t.length) t.push(`scale(${f(o.sx ?? o.s ?? 1)}${(o.sy ?? o.s ?? 1) === (o.sx ?? o.s ?? 1) ? '' : ',' + f(o.sy ?? o.s ?? 1)})`); return t.join(' ') };
const split = s => s.match(/<[a-z]+ [^>]*\/>/g) || [];
const out = {}, STILL = {}, bad = [];
for (const w of Object.keys(IMG)) {
  const W0 = W[w]; if (!W0) { bad.push(w + ': 動きがない'); continue }
  const parts = W0, own = split(IMG[w][0]), used = new Set(), id = 'cm-' + w.replace(/\s+/g, '-');
  let body = '', style = '', still = '';
  for (const [n, what, frames, org] of parts) {
    const idx = Array.isArray(what) ? what : null; idx?.forEach(i => { if (!own[i]) bad.push(`${w}: 部品 ${i} がない`); used.add(i) });
    let g = idx ? idx.map(i => own[i]).join('') : what; const has = k => frames.some(([, o]) => k in o), move = frames.some(([, o]) => ['x', 'y', 's', 'sx', 'sy', 'r', 'm'].some(k => k in o)), rot = frames.some(([, o]) => o.r), use = { xy: has('x') || has('y'), s: has('s') || has('sx') || has('sy') };
    { const z = frames.at(-1)[1], T = move ? css(z) : '', id0 = /^translate\(0px,0px\)( rotate\(0deg\))? scale\(1,1\)$|^matrix\(1,0,0,1,0,0\)$/.test(T), op = z.o ?? 1;
      if (op > 0 && !(has('c') && z.c === 0)) { const tr = !move || id0 ? '' : `translate(${f((z.x || 0) + (org ? org[0] : 0))} ${f((z.y || 0) + (org ? org[1] : 0))}) scale(${f(z.sx ?? z.s ?? 1)} ${f(z.sy ?? z.s ?? 1)})${org ? ` translate(${-org[0]} ${-org[1]})` : ''}`; still += tr || op < 1 ? `<g${tr ? ` transform="${tr}"` : ''}${op < 1 ? ` opacity="${op}"` : ''}>${g}</g>` : g } }
    if (has('d')) g = g.replace(/<path /g, '<path pathLength="1" ');
    if (!move && !has('o') && !has('d') && !has('c')) { body += g; continue }
    const cls = `${id}-${n}`; let last = -1;
    const K = frames.map(([t, o, e]) => { if (t <= last) t = last + .01; last = t; const p = [];
      if (move) p.push('transform:' + css(rot ? { r: 0, ...o } : { ...o, r: undefined }, use)); if (has('o')) p.push('opacity:' + f(o.o ?? 1)); if (has('d')) p.push('stroke-dashoffset:' + f(1 - (o.d ?? 1))); if (has('c')) p.push(`clip-path:inset(-9px ${f(100 - (o.c ?? 100))}% -9px -9px)`); if (e && t < 100) p.push('animation-timing-function:' + e);
      return `${f(t)}%{${p.join(';')}}` });
    if (last !== 100 || frames[0][0] !== 0) bad.push(`${w}.${n}: 0% か 100% がない`);
    body += `<g class="${cls}">${g}</g>`;
    style += `.${cls}{animation:${cls} var(--cm-t,3.4s) ease-in-out var(--cm-n,infinite) both${org ? `;transform-origin:${org[0]}px ${org[1]}px` : ''}${has('d') ? ';stroke-dasharray:1 2' : ''}}@keyframes ${cls}{${K.join('')}}`;
  }
    STILL[w] = [still, IMG[w][1], IMG[w][2]];
  out[w] = `<style>${style}</style>${body}`;
}
for (const w of Object.keys(W)) if (!IMG[w]) bad.push(w + ': 41語にない');
if (bad.length) { console.error(bad.join('\n')); process.exit(1) }
fs.writeFileSync(path.join(root, 'core/coremotion_data.js'), `/* コアイメージの動き 41語（自動で作ったデータ。手で直さない）\n   作り直し: node series/tools/coremotion.mjs  動きの表もその中にある。使い方は coreimg.js の coreMove */\nexport const COREMOTION = {\n${Object.entries(out).map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(',\n')}\n};\n`);
fs.writeFileSync(path.join(root, 'core/coreimg_data.js'), `/* 前置詞・副詞のコアイメージの止まった図（自動で作ったデータ。手で直さない）
   元: ユーザーの「前置詞コアイメージ.pdf」。作り直し: node series/tools/coremotion.mjs（動く図の最後の形をそのまま止めた物）
   青 = 注目するもの・動き、灰色 = 基準になるもの・範囲。[絵(viewBox 0 0 140 78), コア, 広がる意味] */
export const COREIMG = {
${Object.entries(STILL).map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(',\n')}
};
`);
const dir = path.join(root, 'data/coreimg/motion'); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
for (const [k, v] of Object.entries(out)) fs.writeFileSync(path.join(dir, k.replace(/\s+/g, '-') + '.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 78" width="560" height="312" fill="none">${v}</svg>\n`);
console.log('動き', Object.keys(out).length, '語', Math.round(JSON.stringify(out).length / 1024) + 'KB');
