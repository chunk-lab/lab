// カメラの1コマごとの位置、さわる場所、なぞる線、橋のコースを前もって作る。ゲームは表の数字を置くだけ
//   GT_DIR=/tmp/gt node tools/gen_tables.mjs → src/shots.js src/course.js
import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
const THREE = await import(pathToFileURL(path.join(process.env.GT_DIR, 'node_modules/three/build/three.module.js')).href);
const D = 1.4, HF = 40, r = (v, n = 4) => +v.toFixed(n), V = a => new THREE.Vector3(...a), ease = k => k * k * (3 - 2 * k), SRC = new URL('../src/', import.meta.url);
// [秒, 位置, 見る所, 横の広さ(度)] を、なめらかにつなぐ
function bake(keys, { fps = 60, lin = 0 } = {}) {
  const n = Math.max(1, Math.round(keys.at(-1)[0] * fps) + 1), p = [], q = [], f = [], c = new THREE.PerspectiveCamera(), pos = keys.map(k => V(k[1])), look = keys.map(k => V(k[2]));
  const cr = (A, i, t) => { const a = A[Math.max(0, i - 1)], b = A[i], d = A[Math.min(A.length - 1, i + 1)], e = A[Math.min(A.length - 1, i + 2)]; return new THREE.Vector3(...['x', 'y', 'z'].map(k => .5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t * t + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t * t * t))); };
  for (let i = 0; i < n; i++) { const t = i / fps; let j = 0; while (j < keys.length - 2 && t > keys[j + 1][0]) j++; const a = keys[j], b = keys[Math.min(j + 1, keys.length - 1)], u = b === a ? 0 : Math.min(1, (t - a[0]) / (b[0] - a[0])), k = keys.length === 2 && !lin ? ease(u) : u;
    c.position.copy(cr(pos, j, k)); c.lookAt(cr(look, j, k)); p.push(...c.position.toArray().map(v => r(v))); q.push(...c.quaternion.toArray().map(v => r(v, 5))); f.push(r((a[3] || HF) + ((b[3] || HF) - (a[3] || HF)) * ease(u), 2)); }
  return { n, p, q, f };
}
const swing = (n, T, fn) => bake(Array.from({ length: n + 1 }, (_, i) => [T * i / n, ...fn(i / n)]), { lin: 1 });
const S = {}, y = v => D + v;
// ---- 題字 ----
S.title = swing(16, 12, k => { const a = Math.sin(k * Math.PI * 2); return [[a * .75, y(.62 + .12 * Math.cos(k * Math.PI * 2)), 632.4], [a * .08, y(1.12), 628], 38]; });
// ---- 部屋 ----
S.alarm = bake([[0, [-1.62, 1.02, -1.42], [-.64, .98, -2.12], 40]]); S.alarmIn = bake([[0, [-1.62, 1.02, -1.42], [-.64, .98, -2.12], 40], [.7, [-1.16, 1.0, -1.72], [-.62, .97, -2.12], 40]]);
S.alarmIdle = swing(8, 4, k => [[-1.16 + Math.sin(k * 6.283) * .02, 1.0 + Math.cos(k * 6.283) * .012, -1.72], [-.62, .97, -2.12], 40]);
S.sitPOV = bake([[0, [-2, .98, -1.8], [-1.98, 3.6, -1.3], 56], [.9, [-2, 1.2, -1.66], [-1.9, 1.5, 1.0], 56], [1.6, [-2, 1.46, -1.45], [-1.75, .72, 1.3], 56]]);
S.bedEdge = bake([[0, [1.35, 1.25, .55], [-1.15, .8, -.85], 36]]); S.getUp = bake([[0, [1.35, 1.25, .55], [-1.15, .8, -.85], 36], [1.2, [1.1, .7, -.1], [-1.0, 1.08, -.85], 40]]);
S.bed = bake([[0, [.75, 2.0, 1.3], [-1.9, .75, -1.0], 38]]);
S.toExplore = bake([[0, [.5, 1.9, 4.2], [.8, 1.1, -2.2], 50], [1.1, [.98, 1.72, 2.75], [1.02, 1.22, -2.4], 45]]); S.explore = swing(8, 6, k => [[.98 + Math.sin(k * 6.283) * .05, 1.72 + Math.cos(k * 6.283) * .025, 2.75], [1.02, 1.22, -2.4], 45]);
S.around = bake([[0, [.5, 1.45, .4], [-2, 1.0, -1.0], 54], [.7, [.55, 1.5, .35], [-1.0, 2.0, -2.6], 54], [1.3, [.6, 1.5, .3], [.6, 1.7, -2.6], 54], [1.9, [.62, 1.48, .25], [2.4, 1.2, -2.6], 52], [2.4, [.9, 1.35, .05], [2.86, 1.02, -.35], 40]]);
S.underbed = bake([[0, [.9, .8, .9], [-1.2, .2, -.5], 46], [1.0, [.12, .3, .18], [-1.02, .1, -.5], 36]]);
S.desk = bake([[0, [.98, 1.72, 1.6], [1.0, 1.0, -2.2], 45], [.8, [.92, 2.12, -1.22], [.92, .9, -2.14], 40]]);
S.cape = bake([[0, [1.5, 1.6, 2.6], [1.2, 1.2, -.6], 44], [.8, [.55, 1.3, 3.2], [.55, .98, .35], 34]]);
S.capeHero = bake([[0, [1.65, .28, 1.7], [.55, 1.05, .35], 44], [1.2, [.2, .34, 2.2], [.55, 1.12, .35], 42], [2.0, [.1, .5, 2.45], [.55, 1.08, .35], 40]]);
S.capeBack = bake([[0, [.2, 1.5, -2.0], [.55, 1.0, .35], 44], [1.6, [1.5, 1.35, -1.6], [.55, 1.0, .35], 40]]);
S.door = bake([[0, [1.1, 1.75, 1.9], [2.3, 1.05, -2.4], 40], [.7, [1.5, 1.6, 1.3], [2.45, 1.08, -2.4], 38]]); S.doorRush = bake([[0, [1.5, 1.6, 1.3], [2.45, 1.08, -2.4], 38], [.6, [2.45, 1.35, -1.75], [2.56, 1.2, -4], 84]]);
// ---- バス停(ネコは x 方向へ走る) ----
S.busA = bake([[0, [-4.4, .8, 6.6], [-4.8, .8, 1.8], 44], [1.0, [-1.9, 1.0, 6.9], [-1.4, .85, 1.8], 42], [2.0, [1.0, 1.2, 7.0], [1.0, .95, 1.8], 40]]);
S.busFreeze = bake([[0, [1.0, 1.2, 7.0], [1.0, .95, 1.8], 40], [.8, [4.6, .8, 5.1], [1.1, .8, 1.8], 44], [1.6, [5.7, .42, 1.9], [1.0, .75, 1.8], 46], [2.3, [4.4, 1.7, 4.9], [1.0, .85, 1.8], 44], [3.1, [1.0, 1.2, 7.0], [1.0, .95, 1.8], 40]]);
S.busPick = bake([[0, [1.0, 1.2, 7.0], [1.0, .95, 1.8], 40]]);
S.busSora = bake([[0, [1.0, .7, 4.7], [-1.4, 1.0, 1.7], 42], [2.2, [3.3, .8, 4.0], [.5, 1.0, 1.7], 40]]); S.busCat = bake([[0, [2.4, .28, 3.9], [.6, .42, 1.9], 38], [2.2, [4.6, .24, 3.5], [2.6, .42, 1.9], 36]]);
S.busTalk = bake([[0, [-.2, 1.35, 5.0], [-.05, .98, .6], 40], [1.0, [-.1, 1.25, 4.4], [-.05, 1.0, .6], 38]]); S.busGone = bake([[0, [-2.7, 1.7, -2.0], [1.5, 1.5, 3.6], 54], [2.2, [-2.4, 1.6, -1.8], [5.5, 1.4, 3.6], 52]]); S.runOff = bake([[0, [2.6, .5, 2.2], [0, 1.0, .6], 46], [1.3, [5.4, .45, 2.0], [2.6, 1.0, .6], 56]]);
// ---- 橋(主人公からの位置。足元の高さ込み) ----
const back = [[0, y(2.35), 4.35], [0, y(1.5), -5], 54], fast = [[0, y(1.75), 3.5], [0, y(1.5), -5], 70];
S.runIn = bake([[0, [.8, y(.35), -3.0], [0, y(.98), 0], 42], [1.1, [3.3, y(.9), -1.6], [0, y(1.0), -.2], 46], [1.9, [2.9, y(2.0), 3.6], [0, y(1.2), -2.2], 50], [2.6, ...back]]);
S.run = bake([[0, ...back]]); S.runFast = bake([[0, ...back], [.35, ...fast]]); S.runSlow = bake([[0, ...fast], [.6, ...back]]);
S.through = bake([[0, [1.0, y(.5), -3.4], [0, y(1.0), 0], 50], [1.4, [-.5, y(.75), -3.0], [0, y(1.0), 0], 46], [2.6, [-1.6, y(1.9), -2.4], [0, y(1.0), 0], 54]]);
S.meet = bake([[0, [-2.4, y(1.0), -2.6], [0, y(.9), -.4], 44], [1.3, [-1.9, y(.8), -2.9], [0, y(.9), -.3], 42]]);
S.grab = bake([[0, [2.6, y(.5), -3.6], [0, y(.8), -.6], 46], [1.6, [1.6, y(.7), -3.4], [0, y(.85), -.4], 42]]);
S.fall = bake([[0, [2.2, y(.7), -2.6], [0, y(.5), -.3], 48], [1.0, [1.9, y(.6), -2.8], [0, y(.5), -.5], 46]]); S.gag = bake([[0, [2.0, y(1.3), -3.0], [0, y(.6), 0], 44], [1.4, [1.5, y(1.1), -2.8], [0, y(.6), 0], 42]]);
for (const n of ['gag', 'grab']) { const s = S[n]; S[n + 'L'] = { ...s, p: s.p.map((v, i) => i % 3 === 0 ? -v : v), q: s.q.map((v, i) => i % 4 === 1 || i % 4 === 2 ? -v : v) }; }   // 右のレーン用に左右を入れかえた物
S.fly = bake([[0, [2.5, y(.1), 2.6], [0, y(1.4), -1.4], 50], [.9, [3.7, y(.2), -.6], [0, y(1.3), -.3], 48], [1.9, [2.6, y(.9), -4.0], [0, y(1.2), 0], 46], [2.8, [.5, y(1.7), -4.6], [0, y(1.0), .2], 48]]);
// 噴水のまわり(広場の真ん中からの位置)。左まわりに半周
const AR = 6.6, ang = k => -ease(k) * Math.PI; S.around2 = swing(24, 1.5, k => { const a = ang(k), b = a + .55 - k * .25, R = 12.6; return [[Math.sin(b) * R, y(2.7), Math.cos(b) * R], [Math.sin(a) * AR * .75, y(1.1), Math.cos(a) * AR * .75], 50]; });
// ---- 港 ----
S.arrive = bake([[0, [-2.9, y(.9), 19.6], [.6, y(1.1), 34], 46], [2.4, [-1.0, y(1.25), 18.8], [0, y(1.15), 28], 42]]); S.photo = bake([[0, [-1.0, y(1.25), 18.8], [0, y(1.15), 28], 42], [.8, [0, y(1.2), 18.9], [0, y(1.32), 27], 42]]); S.photoHold = bake([[0, [0, y(1.2), 18.9], [0, y(1.32), 27], 42]]);
S.party = swing(20, 14, k => { const a = Math.sin(k * 6.283) * .5; return [[Math.sin(a) * 6.6, y(1.2 + .5 * (1 - Math.cos(k * 6.283)) * .5), 26.4 - Math.cos(a) * 6.6], [0, y(1.05), 26.4], 44]; });

// ---- さわる所・なぞる線(横360の目もり、たては画面の真ん中から) ----
function scr(shot, pt, at = 1) { const s = S[shot], i = Math.round((s.n - 1) * at), c = new THREE.PerspectiveCamera(); c.position.fromArray(s.p, i * 3); c.quaternion.fromArray(s.q, i * 4); c.updateMatrixWorld(); const v = V(pt).applyMatrix4(c.matrixWorldInverse.copy(c.matrixWorld).invert()), t = 180 / Math.tan(s.f[i] * Math.PI / 360); return [Math.round(180 + v.x / -v.z * t), Math.round(-v.y / -v.z * t)]; }
const HOT = { look: scr('explore', [1.05, .95, -1.9]), cape: scr('explore', [1.86, 1.5, -2.46]), door: scr('explore', [2.58, 1.25, -2.5]), phone: scr('explore', [.62, .95, -1.85]), key: scr('underbed', [-1.0, .06, -.5]), clock: scr('alarmIdle', [-.62, .95, -2.12]), clockTop: scr('alarmIdle', [-.62, 1.2, -2.12]), sora: scr('busPick', [0, 1.1, 1.7]), cat: scr('busPick', [2.0, .45, 1.9]), heroCape: scr('cape', [.55, 1.0, .35]) };
const even = (pts, st = 7) => { const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p[0], p[1], 0)), false, 'centripetal'), L = c.getLength(), n = Math.max(6, Math.round(L / st)); return c.getSpacedPoints(n).map(v => [Math.round(v.x), Math.round(v.y)]); };
const arc = (cx, cy, rx, ry, a0, a1, n = 14) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; }), PI = Math.PI;
const PATHS = { lids: even([[180, 70], [182, -60], [180, -190]]), off: even([[HOT.clockTop[0] - 95, HOT.clockTop[1] + 6], [HOT.clockTop[0], HOT.clockTop[1] - 6], [HOT.clockTop[0] + 105, HOT.clockTop[1] + 4]]), sit: even([[180, 190], [172, 60], [180, -60], [180, -170]]), get: even([[120, 170], [130, 60], [190, -40], [235, -150]]), fan: even(arc(180, 110, 140, 120, PI, 2 * PI)), page: even([[180, 170], [180, 20], [180, -150]]), over: even([[280, 60], [180, 10], [80, 60]]), cape: even([[-.33, .92], [-.2, 1.0], [0, 1.04], [.2, 1.0], [.33, .92]].map(([a, b]) => scr('cape', [.55 + a * 1.15, b, .5]))), pull: even([scr('cape', [.55, 1.0, .5]), [235, 60], [300, 150]]), arch: even(arc(180, 90, 125, 200, PI, 2 * PI)), round: even([[180, 200], [70, 150], [38, 20], [80, -110], [180, -160]]), hold: even([[180, 230], [180, 110], [180, 0]]) };

// ---- 橋のコース。s=スタートからの距離(m)。文字: b=たる(飛ぶ) m=横木(くぐる) c=木箱(よける) s=星 w=時計 .=なし ----
const L = [-1.95, 0, 1.95], items = [], row = (s, t) => [...t].forEach((k, i) => { if (k !== '.') items.push([s, i, { b: 'barrel', m: 'beam', c: 'crate', s: 'star', w: 'watch' }[k], .75]); }), line = (s, lane, n, st = 2.2) => { for (let i = 0; i < n; i++) items.push([s + i * st, lane, 'star', .75]); }, hop = (s, lane) => { for (let i = -2; i <= 2; i++) items.push([s + i * 1.7, lane, 'star', r(2.35 - i * i * .36, 2)]); };
line(22, 1, 5); line(36, 0, 4); line(48, 2, 4); row(62, 'c.b'); line(58, 1, 4); row(78, 'bbb'); hop(78, 1); row(98, 'mmm'); row(113, 'cwc'); row(126, 'b.m'); line(121, 1, 5);
line(166, 1, 2); line(171, 2, 3); row(196, 'cbc'); hop(196, 1); row(210, 'mwc'); line(218, 0, 4); row(230, 'c.b');
row(264, 'mcb'); row(277, 'cwc'); row(290, 'bbb'); hop(290, 0); line(299, 1, 4);
row(378, 'c.m'); line(374, 1, 4); row(391, 'cbc'); hop(391, 1); row(404, 'mmm'); row(414, 'w.w');
row(448, 'bcm'); row(460, 'c.c'); line(456, 1, 4); row(472, 'mbw');
line(503, 1, 4); row(516, 'b.b'); line(512, 1, 4); line(527, 1, 9);
items.sort((a, b) => a[0] - b[0]);
const GATES = [[150, 'もっと速く！', [['SPEED UP', 'speed_up', 1], ['SLOW DOWN', 'slow_down'], ['TURN BACK', 'turn_back']]], [247, 'ネコに追いつけ！', [['CATCH UP', 'catch_up', 1], ['LIE DOWN', 'lie_down'], ['GIVE UP', 'give_up']]], [428, 'カモメが つっこんでくる！', [['WATCH OUT', 'watch_out', 1], ['CALM DOWN', 'calm_down'], ['SIT DOWN', 'sit_down']]]];
const JUMP = Array.from({ length: 40 }, (_, i) => { const k = i / 39; return r(1.75 * 4 * k * (1 - k), 3); }), FLYN = 168, FLY = Array.from({ length: FLYN }, (_, i) => { const k = i / (FLYN - 1); return [r(-1.0 + 1.0 * (1 - k) + 2.6 * 4 * k * (1 - k) + k, 3), r(26 * k, 3)]; });
const RING = Array.from({ length: 121 }, (_, i) => { const a = ang(i / 120); return [r(Math.sin(a) * AR, 3), r(Math.cos(a) * AR, 3), r(a - Math.PI / 2, 4)]; });
const shake = Array.from({ length: 48 }, (_, i) => { const k = (1 - i / 47) ** 2; return [r(Math.sin(i * 2.4) * k, 3), r(Math.cos(i * 3.1) * k, 3), r(Math.sin(i * 1.7) * k, 3)]; });
fs.writeFileSync(new URL('shots.js', SRC), '// 自動(tools/gen_tables.mjs)。手で直さない\nexport const HF = ' + HF + ';\nexport const SHOTS = ' + JSON.stringify(S) + ';\nexport const HOT = ' + JSON.stringify(HOT) + ';\nexport const PATHS = ' + JSON.stringify(PATHS) + ';\nexport const SHAKE = ' + JSON.stringify(shake) + ';\n');
fs.writeFileSync(new URL('course.js', SRC), '// 自動(tools/gen_tables.mjs)。手で直さない\nexport default ' + JSON.stringify({ D, ZS: 624, LANE: L, ITEMS: items, GATES, CHUNK: [180, 2], FORK: 314, ROUTE: [330, 358], RAMP: 552, JUMP, FLY, RING }) + ';\n');
console.log('カメラ', Object.keys(S).length, '本', (fs.statSync(new URL('shots.js', SRC)).size / 1024 | 0) + 'KB  コース', items.length, JSON.stringify(HOT));
