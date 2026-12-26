// 店番ゲームの「注文の文」「置き場所・動き・指でさわる範囲」を前もって作る。ゲーム側は表の数字を置くだけ(その場で計算しない)
//   node tools/gen_shopkeep.mjs → src/apps/gamebox/shopkeep/data.js
import fs from 'node:fs';
import * as THREE from 'three';
const out = new URL('../src/apps/gamebox/shopkeep/data.js', import.meta.url);

// ---- 注文 [むずかしさ, チャンク[英, 日, する順番(なければ0)], すること[[品, 場所]…]] ----
const I = { red: ['the red cup', '赤いカップ'], blue: ['the blue cup', '青いカップ'], donut: ['the donut', 'ドーナツ'], cake: ['the strawberry cake', 'いちごのケーキ'], sand: ['the sandwich', 'サンドイッチ'], tea: ['the teapot', 'ティーポット'] };
const P = { tray: ['on the tray', 'トレーの上に'], basket: ['in the basket', 'かごの中に'], next: ['next to the cat', 'ネコのとなりに'], front: ['in front of the cat', 'ネコの前に'] };
const ids = Object.keys(I), ps = Object.keys(P), up = s => s[0].toUpperCase() + s.slice(1), hot = ['red', 'blue', 'tea'];
const L = [], add = (lv, c, s) => L.push([lv, c, s]);
ids.forEach((a, i) => {
  const A = I[a], b = ids[(i + 1) % 6], B = I[b], c = ids[(i + 3) % 6], C = I[c];
  add(1, [['Could I have', 'もらえますか', 0], [A[0] + '?', A[1] + 'を', 1]], [[a, 'give']]);
  add(1, [["I'd like", 'ほしいです', 0], [A[0] + ', please.', A[1] + 'を', 1]], [[a, 'give']]);
  ps.forEach((p, j) => {
    const Q = P[p], q = ps[(j + 1 + i % 3) % 4], R = P[q];
    add(1, [['Put ' + A[0], A[1] + 'を置いて', 1], [Q[0] + '.', Q[1], 1]], [[a, p]]);
    add(2, [['Could you put', '置いてもらえますか', 0], [A[0], A[1] + 'を', 1], [Q[0] + '?', Q[1], 1]], [[a, p]]);
    add(2, [['Can you leave', '置いておいてくれますか', 0], [A[0], A[1] + 'を', 1], [Q[0] + ' for me?', Q[1] + '(私のために)', 1]], [[a, p]]);
    if (hot.includes(a)) add(2, [['Put ' + A[0], A[1] + 'を置いて', 1], [Q[0], Q[1], 1], ['before it gets cold.', '冷める前に', 0]], [[a, p]]);
    add(3, [['Put ' + A[0], A[1] + 'を置いて', 1], [Q[0] + ',', Q[1], 1], ['and then give me', 'それから私にください', 2], [B[0] + '.', B[1] + 'を', 2]], [[a, p], [b, 'give']]);
    add(3, [['Before you give me', '私にくれる前に', 2], [A[0] + ',', A[1] + 'を', 2], ['put ' + C[0], C[1] + 'を置いて', 1], [Q[0] + '.', Q[1], 1]], [[c, p], [a, 'give']]);
    add(3, [["I don't need", 'いりません', 0], [B[0] + '.', B[1] + 'は', 0], ['Put ' + A[0], A[1] + 'を置いて', 1], [Q[0] + ' instead.', 'かわりに' + Q[1], 1]], [[a, p]]);
    add(3, [['Put ' + A[0], A[1] + 'を置いて', 1], [Q[0], Q[1], 1], ['and ' + C[0], 'そして' + C[1] + 'を', 2], [R[0] + '.', R[1], 2]], [[a, p], [c, q]]);
  });
  add(2, [["I'd like", 'ほしいです', 0], [A[0], A[1] + 'を', 1], ['and ' + C[0] + '.', 'それと' + C[1] + 'を', 2]], [[a, 'give'], [c, 'give']]);
});
add(2, [['Not the red cup.', '赤いカップではなく', 0], ['I want', 'ほしいです', 0], ['the blue one.', '青いほうが', 1]], [['blue', 'give']]);
add(2, [['Not the blue cup.', '青いカップではなく', 0], ['I want', 'ほしいです', 0], ['the red one.', '赤いほうが', 1]], [['red', 'give']]);

// ---- 置き場所(m)。カウンターの上 = TOP ----
const TOP = 0.86;
const SLOT = { red: [-0.76, 1.42], blue: [0, 1.42], tea: [0.76, 1.42], donut: [-0.7, 2.06], cake: [0, 2.06], sand: [0.7, 2.06] };
const SPOT = { give: [-0.42, 0.16, 0], tray: [-0.98, 0.62, 0.05], next: [0.82, 0.2, 0], front: [0.3, 0.78, 0], basket: [1.0, 0.8, 0.08] };
const CAT = [0.3, 0.2], WHO = [-0.42, -0.62], CAM = { pos: [0, 3.7, 5.3], at: [0, 1.3, 0.5], hf: 31 };
const r = v => +v.toFixed(3), sm = k => k * k * (3 - 2 * k);
const arc = (a, b, n, h) => Array.from({ length: n }, (_, i) => { const k = sm(i / (n - 1)); return [r(a[0] + (b[0] - a[0]) * k), r(a[1] + (b[1] - a[1]) * k + Math.sin(Math.PI * k) * h), r(a[2] + (b[2] - a[2]) * k)]; });
const slot = Object.fromEntries(ids.map(k => [k, [SLOT[k][0], TOP, SLOT[k][1]]])), spot = Object.fromEntries(Object.entries(SPOT).map(([k, v]) => [k, [v[0], r(TOP + v[2]), v[1]]]));
const put = {}, miss = {};
for (const k of ids) { put[k] = {}; for (const p in spot) put[k][p] = arc(slot[k], spot[p], 20, 0.5);
  const head = [WHO[0], 2.02, WHO[1] + 0.1]; miss[k] = [...arc(slot[k], head, 22, 0.55), ...Array(26).fill(head), ...arc(head, slot[k], 22, 0.7)]; }   // まちがい: お客さんの頭に乗ってから、もどる
const walk = (a, b, n) => Array.from({ length: n }, (_, i) => r(a + (b - a) * i / (n - 1)));
const squash = Array.from({ length: 24 }, (_, i) => { const k = i / 23, s = Math.sin(k * Math.PI * 3) * (1 - k) * 0.22; return [r(1 + s), r(1 - s)]; });
const bob = Array.from({ length: 60 }, (_, i) => r(0.13 + Math.sin(i / 60 * Math.PI * 2) * 0.025));

// ---- 画面のどこに見えるか(横360の目もり。たては真ん中から) ----
const vf = 2 * Math.atan(Math.tan(CAM.hf * Math.PI / 360) * 2) * 180 / Math.PI;   // たて:よこ=2:1 のときのたての広さ
const cam = new THREE.PerspectiveCamera(vf, 0.5, 0.1, 40); cam.position.set(...CAM.pos); cam.lookAt(...CAM.at); cam.updateMatrixWorld();
const scr = (x, y, z) => { const v = new THREE.Vector3(x, y, z).project(cam); return [Math.round(180 + v.x * 180), Math.round(-v.y * 360)]; };
const hit = { item: {}, spot: {} };
for (const k of ids) { const [x, y] = scr(slot[k][0], TOP + 0.18, slot[k][2]); hit.item[k] = [x - 56, y - 38, 112, 76]; }
const W = { give: 74, tray: 92, next: 56, front: 70, basket: 82 };
for (const p in spot) { const [x, y] = scr(spot[p][0], spot[p][1], spot[p][2]), w = W[p]; hit.spot[p] = [x - w / 2, y - 30, w, 52]; }
const q = cam.quaternion.toArray().map(v => +v.toFixed(5));
// お店の家具(町の「カフェの中」と同じ物) [家具, x, z, 高さ]
const ROOM = [['cupboard', -1.35, -2.3, 0], ['window', 0.45, -2.54, 1.25], ['wallshelf', 1.75, -2.54, 2.0], ['plant', 1.75, -2.2, 0], ['poster', -0.4, -2.54, 2.2]];
const data = { ROOM, ORDERS: L, TOP, SLOTS: slot, SPOTS: spot, CAT: [CAT[0], TOP, CAT[1]], WHO: [WHO[0], 0, WHO[1]], CAMERA: { pos: CAM.pos, q, tan: +Math.tan(CAM.hf * Math.PI / 360).toFixed(5) }, PUT: put, MISS: miss, WALK_IN: walk(-2.6, WHO[0], 48), WALK_OUT: walk(WHO[0], 2.8, 60), SQUASH: squash, BOB: bob, HIT: hit };
fs.writeFileSync(out, '// 自動で作った表(tools/gen_shopkeep.mjs)。手で直さない\n' + Object.entries(data).map(([k, v]) => `export const ${k} = ${JSON.stringify(v)};`).join('\n') + '\n');
console.log('注文', L.length, '文', fs.statSync(out).size, 'bytes', JSON.stringify(hit));
