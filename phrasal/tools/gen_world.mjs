// 句動詞アドベンチャーの部屋・橋・小物を作る。光とかげは、ここで点の色に焼きこむ(遊ぶ時は光の計算をしない)
//   GT_DIR=/tmp/gt node tools/gen_world.mjs   → assets/room.glb bridge.glb props.glb
import { THREE, RoundedBoxGeometry, MeshoptSimplifier, mergeVertices, OUT, H, PI, add, rb, bx, cy, sp, to, lat, pl, mix, take, bake, save } from './lib_world.mjs';

// ===== 部屋(奥のかべ z=-2.6、床 y=0)。窓は x=0.55、ドアは x=2.45 =====
{
  const W0 = '#fbe3cf', W1 = '#f4c9ae', wall = (w, h, x, y) => add(pl(w, h, .11), (a, b) => b < 1.02 ? '#e9b594' : W0, x, y, -2.6);
  // 奥のかべ: 窓(x -0.35〜1.45, y 1.25〜2.75)をあける
  wall(3.05, 6.4, -1.875, 3.2); wall(1.75, 6.4, 2.325, 3.2); wall(1.8, 1.25, .55, .625); wall(1.8, 3.65, .55, 4.575);
  add(pl(9, 6.4, .2), W1, -3.4, 3.2, 1.9, 0, H, 0); add(pl(9, 6.4, .2), W1, 3.2, 3.2, 1.9, 0, -H, 0);
  for (let i = 0; i < 31; i++) add(bx(6.6, .02, .276, .16), ['#c98d5c', '#bf8252', '#d09765', '#c48858'][(i * 7) % 4], -.1, -.01, -2.46 + i * .29);
  add(bx(6.6, .16, .05, .3), '#fff4e6', -.1, .08, -2.57); add(bx(6.6, .05, .05, .3), '#fff4e6', -.1, 1.02, -2.57);
  // 窓わく
  for (const [w, h, x, y] of [[2.04, .13, .55, 1.2], [2.04, .13, .55, 2.8], [.13, 1.7, -.41, 2], [.13, 1.7, 1.51, 2], [.06, 1.5, .55, 2], [1.8, .06, .55, 2.05]]) add(rb(w, h, .16, .03), '#fffaf2', x, y, -2.58);
  add(rb(2.2, .06, .3, .03), '#fffaf2', .55, 1.12, -2.48);
  // カーテン
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) add(cy(.075, .1, 2.05, 9, 14), i % 2 ? '#ff9d86' : '#ff8a72', .55 + s * (1.02 + i * .1), 1.95, -2.44 + (i % 2) * .05);
  add(cy(.025, .025, 3.4, 8), '#b87b4a', .55, 3.02, -2.42, 0, 0, H);
  // ベッド(頭が奥)
  add(rb(1.9, .34, 3.0, .08, 3), '#d79a63', -2.0, .25, -.95); add(rb(1.94, 1.15, .14, .1, 3), '#c98a55', -2.0, .62, -2.46); add(rb(1.94, .55, .12, .08, 3), '#c98a55', -2.0, .4, .58);
  add(rb(1.78, .26, 2.86, .1, 3), '#fff7ec', -2.0, .5, -.95); add(rb(1.1, .2, .56, .1, 4), '#ffffff', -2.0, .7, -2.02, -.12);
  // サイドテーブル
  add(rb(.72, .06, .62, .03), '#e2ab74', -.62, .72, -2.18); for (const [a, b] of [[-.28, -.22], [.28, -.22], [-.28, .22], [.28, .22]]) add(cy(.03, .022, .7, 8, 4), '#b87b4a', -.62 + a, .35, -2.18 + b); add(rb(.62, .2, .52, .03), '#d79a63', -.62, .58, -2.18); add(sp(.03), '#fff1c4', -.62, .58, -1.9);
  // つくえ(窓の下)
  add(rb(1.7, .07, .8, .03, 3), '#e8b47e', .95, .88, -2.1); add(rb(.5, .72, .68, .03), '#d79a63', 1.5, .47, -2.12); for (const y of [.32, .58]) { add(rb(.42, .2, .02, .02), '#f3cd9f', 1.5, y, -1.775); add(sp(.022), '#fff1c4', 1.5, y, -1.75); } for (const [a, b] of [[.18, -2.42], [.18, -1.8]]) add(cy(.035, .025, .86, 8, 5), '#b87b4a', a, .43, b);
  add(cy(.1, .12, .03, 18), '#ff7a5c', 1.6, .93, -2.3); add(cy(.014, .014, .42, 8), '#ff7a5c', 1.6, 1.14, -2.3); add(lat([[.05, .145], [.14, 0], [.15, 0], [.06, .15], [.03, .16]], 20), '#ff7a5c', 1.6, 1.28, -2.3, .25);
  for (let i = 0; i < 4; i++) add(rb(.3, .05, .22, .012), ['#4aa3a2', '#ffcf5c', '#ff7a5c', '#6a7fd6'][i], .34, .945 + i * .051, -2.34, 0, i * .12 - .1);
  // いす
  add(rb(.46, .06, .46, .03), '#ff9d86', .82, .5, -1.42); for (const [a, b] of [[-.18, -.18], [.18, -.18], [-.18, .18], [.18, .18]]) add(cy(.022, .02, .5, 8, 3), '#b87b4a', .82 + a, .25, -1.42 + b);
  // コートかけ・ドア・本だな・鏡
  add(rb(.5, .08, .04, .02), '#b87b4a', 1.86, 2.02, -2.57); add(sp(.035), '#ffcf5c', 1.86, 1.98, -2.5);
  add(rb(1.02, 2.3, .08, .03), '#fffaf2', 2.58, 1.15, -2.57); add(rb(.86, 2.16, .08, .02, 2), '#4aa3a2', 2.58, 1.1, -2.535); for (const y of [.62, 1.55]) add(rb(.6, .7, .03, .03), '#62bdb8', 2.58, y, -2.49); add(sp(.045), '#ffcf5c', 2.27, 1.05, -2.45);
  { const x = 2.86, z = -.35; add(rb(.08, 1.9, .9, .04, 3), '#c98a55', x, 1.02, z, 0, 0, -.06); add(rb(.02, 1.72, .74, .01), '#cfeaf5', x - .05, 1.02, z, 0, 0, -.06); }
  for (const y of [1.5, 2.05]) { add(rb(1.1, .05, .26, .02), '#c98a55', -2.1, y + .25, -2.46); } for (let i = 0; i < 9; i++) add(rb(.08, .26 + (i % 3) * .04, .18, .01), ['#4aa3a2', '#ffcf5c', '#ff7a5c', '#6a7fd6', '#fff4e6'][i % 5], -2.52 + i * .09, 1.93 + (i % 3) * .02, -2.46);
  add(sp(.13), '#8fd17f', -1.68, 2.52, -2.45, 0, 0, 0, [1, .9, 1]); add(cy(.09, .07, .12, 14), '#ff7a5c', -1.68, 2.39, -2.45);
  // ラグ
  for (const [r, c, y] of [[1.25, '#4aa3a2', .012], [1.02, '#fff4e6', .02], [.78, '#ff9d86', .028]]) add(cy(r, r, .016, 44), c, .55, y, .35);
  add(new THREE.CircleGeometry(1.24, 40), '#4aa3a2', .55, .022, .35, -H);
  // かんばん・ポスター
  add(rb(.78, 1.0, .02, .01), '#fffaf2', -.98, 2.35, -2.585); add(rb(.68, .56, .02, .005), '#4fb6d6', -.98, 2.5, -2.575); add(new THREE.CircleGeometry(.13, 24), '#ffcf5c', -.84, 2.6, -2.56); add(rb(.68, .1, .02, .005), '#ff7a5c', -.98, 2.12, -2.575); add(rb(.4, .05, .02, .005), '#5b4636', -.98, 1.97, -2.575);
  const g = take(); bake(g, { sun: [.28, .62, -1], sunC: '#ffb877', sky: '#b9a9c9', bounce: '#e39a78', far: 3.2, rays: 56, gain: 1.35 });
  await save('room', { room: g });
}

// ===== 橋: 12m の1区画(進む向き -z)。中心から左右 3.3m =====
{
  const seg = 12;
  for (let i = 0; i < 24; i++) add(bx(6.6, .14, .485, .55), ['#f0c08b', '#e8b27a', '#f5cb9a', '#ecb982'][(i * 5) % 4], 0, -.07, -i * .5 - .25);
  for (const s of [-1, 1]) { add(bx(.34, .3, seg, .6), '#ff7a5c', s * 3.4, .08, -seg / 2); add(bx(.12, .1, seg, .6), '#fffaf2', s * 3.42, 1.02, -seg / 2); add(bx(.07, .07, seg, .6), '#fffaf2', s * 3.42, .6, -seg / 2);
    for (let i = 0; i < 6; i++) add(cy(.05, .05, .95, 8, 3), '#fffaf2', s * 3.42, .55, -i * 2 - 1); add(bx(.5, .5, seg, 1), '#d9824f', s * 2.6, -.4, -seg / 2); }
  for (const s of [-1, 1]) { add(cy(.34, .42, 7, 14, 6), '#f7ead8', s * 2.6, -3.9, -6); add(cy(.5, .5, .3, 14), '#ff7a5c', s * 2.6, -.75, -6); }
  const deck = bake(take(), { sun: [.45, .55, 1], sunC: '#ffd9a8', sky: '#a9c3e6', bounce: '#d8a98a', far: 5, rays: 40, gain: 1.18 });
  // 街灯と旗
  for (const s of [-1, 1]) { add(cy(.06, .09, 3.6, 10, 5), '#4a5a86', s * 3.55, 1.8, -6); add(sp(.2, 16, 10), '#fff6cf', s * 3.55, 3.72, -6); add(cy(.24, .1, .12, 14), '#4a5a86', s * 3.55, 3.95, -6); }
  const COL = ['#ff5f7a', '#ffc83d', '#35c4b5', '#5b8cff', '#ff8a4c'];
  const lamp = bake(take(), { sun: [.45, .55, 1], sunC: '#ffd9a8', sky: '#c3d3ee', bounce: '#e0b9a0', gain: 1.2, rays: 24 });
  for (let i = 0; i <= 14; i++) { const k = i / 14, x = -3.5 + 7 * k, y = 3.6 - Math.sin(k * PI) * .85; add(new THREE.ConeGeometry(.2, .42, 3), COL[i % 5], x, y - .2, -6, PI, 0, 0, [1, 1, .15]); } add(to(4.4, .012, 5, 30, 1.85), '#ffffff', 0, 7.12, -6, 0, 0, PI + .646);
  const flags = take();
  // 虹のトンネル(RUN THROUGH)
  const R = ['#ff4f6d', '#ff9a3d', '#ffd83d', '#3fd08a', '#3fb7ff', '#7a6bff']; for (let k = 0; k < 7; k++) for (let i = 0; i < 6; i++) add(to(3.5 - i * .15, .085, 8, 36, PI), R[i], 0, .1, -k * 2.4);
  const tunnel = take();
  // 円い広場(RUN AROUND 噴水のまわり)
  add(cy(9.2, 9.2, .3, 64, 1), '#f0c08b', 0, -.16, 0); for (const [r, c] of [[9.0, '#ff7a5c'], [6.2, '#fffaf2'], [3.9, '#35c4b5']]) add(new THREE.RingGeometry(r - .35, r, 72, 1), c, 0, .004, 0, -H); for (let i = 0; i < 40; i++) { const a = i / 40 * PI * 2; if (Math.abs(Math.sin(a)) * 9.3 < 3.6) continue; add(cy(.05, .05, .95, 8, 2), '#fffaf2', Math.sin(a) * 9.1, .5, Math.cos(a) * 9.1); } for (const s of [0, PI]) add(to(9.1, .07, 6, 50, PI - .8), '#fffaf2', 0, 1, 0, H, 0, s + .4 + H); add(cy(2, 3, 7, 24, 5), '#f7ead8', 0, -3.8, 0);
  const plaza = bake(take(), { sun: [.45, .55, 1], sunC: '#ffd9a8', sky: '#a9c3e6', bounce: '#d8a98a', far: 5, rays: 32, gain: 1.18 });
  // 灯台
  for (let i = 0; i < 6; i++) add(cy(1.25 - (i + 1) * .09, 1.25 - i * .09, 1.5, 30, 3), i % 2 ? '#ff4f5e' : '#fffaf2', 0, 1.15 + i * 1.5, 0); add(cy(1.7, 1.9, .5, 30), '#c9d2dc', 0, .2, 0); add(cy(1.05, 1.05, .16, 30), '#4a5a86', 0, 9.5, 0); add(cy(.55, .55, .95, 20), '#ffeaa3', 0, 10.05, 0); add(new THREE.ConeGeometry(.85, .8, 24), '#ff4f5e', 0, 10.95, 0); for (let i = 0; i < 14; i++) add(cy(.025, .025, .5, 6), '#fffaf2', Math.cos(i * .449) * .98, 9.82, Math.sin(i * .449) * .98); add(to(.98, .03, 6, 32), '#fffaf2', 0, 10.07, 0, H);
  const lighthouse = bake(take(), { sun: [.45, .5, 1], sunC: '#ffd9a8', sky: '#b4c6e6', bounce: '#d8a98a', gain: 1.2, rays: 32 });
  // ふみきり台・ゴールの桟橋
  add(bx(6.2, .14, 4.6, .5), z => '#ffc83d', 0, .72, -2.2, .32); for (let i = 0; i < 4; i++) for (const s of [-1, 1]) add(rb(1.5, .03, .34, .01), '#ff4f5e', s * .55, .36 + i * .33, -.75 - i * 1.0, .32, s * .6); for (const s of [-1, 1]) add(bx(.2, 1.3, .3, .4), '#fffaf2', s * 2.9, .7, -4.1);
  const ramp = bake(take(), { sun: [.45, .55, 1], sunC: '#ffd9a8', sky: '#b4c6e6', bounce: '#d8a98a', gain: 1.2, rays: 24 });
  for (let i = 0; i < 56; i++) add(bx(9.4, .16, .485, .6), ['#d9a06c', '#cf9562', '#e0aa78', '#d49b67'][(i * 5) % 4], 0, -.08, 13.75 - i * .5); for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { add(cy(.2, .22, 4.2, 14, 4), '#8a6248', s * 4.75, -1.0, 12 - i * 4); add(to(.23, .05, 6, 16), '#fffaf2', s * 4.75, .5, 12 - i * 4, H); add(to(.23, .05, 6, 16), '#fffaf2', s * 4.75, .62, 12 - i * 4, H); }
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) add(to(2.4, .035, 6, 18, 1.75), '#fff1d6', s * 4.75, 2.42, 10 - i * 4, 0, H, PI + .696);
  const pier = bake(take(), { sun: [.45, .55, 1], sunC: '#ffd9a8', sky: '#a9c3e6', bounce: '#d8a98a', gain: 1.18, rays: 32 });
  // 遠くの区画用の軽い形(近くの数区画だけ、細かい形にする)
  const far = (g, ratio, err) => { const s = g.clone(); s.deleteAttribute('normal'); const w = mergeVertices(s, 1e-3), p = w.attributes.position.array, c = w.attributes.color, col = new Float32Array(c.count * 3); for (let i = 0; i < c.count; i++) col.set([c.getX(i), c.getY(i), c.getZ(i)], i * 3); const [ix] = MeshoptSimplifier.simplifyWithAttributes(new Uint32Array(w.index.array), p, 3, col, 3, [.25, .25, .25], null, Math.floor(w.index.count * ratio / 3) * 3, err, ['Permissive']); w.setIndex([...ix]); const o = w.toNonIndexed(); o.computeVertexNormals(); return o; };
  const deckFar = far(deck, .1, .06), lampFar = far(lamp, .25, .05);
  await save('bridge', { deck, deckFar, lampFar, lamp, flags, tunnel, plaza, lighthouse, ramp, pier });
}

// ===== 小物 =====
{
  const parts = {}, part = (n, f) => { f(); parts[n] = take(); };
  part('clock', () => { add(cy(.17, .17, .11, 32), '#ff5140', 0, .2, 0, H); add(to(.165, .022, 10, 36), '#ff8271', 0, .2, .055); add(new THREE.CircleGeometry(.148, 36), '#fffdf4', 0, .2, .0575); for (let i = 0; i < 12; i++) add(rb(i % 3 ? .008 : .014, i % 3 ? .02 : .034, .006, .002), '#4a3040', Math.sin(i * PI / 6) * .122, .2 + Math.cos(i * PI / 6) * .122, .06, 0, 0, -i * PI / 6);
    for (const s of [-1, 1]) { add(new THREE.SphereGeometry(.075, 18, 9, 0, PI * 2, 0, H), '#ffc83d', s * .1, .385, 0, 0, 0, -s * .5); add(cy(.012, .012, .06, 8), '#b87b4a', s * .085, .365, 0, 0, 0, -s * .5); add(cy(.018, .026, .09, 10), '#ffc83d', s * .1, .04, 0, 0, 0, s * .4); } add(to(.05, .012, 8, 18, PI), '#ffc83d', 0, .45, 0); add(sp(.028), '#ffc83d', 0, .4, 0); add(rb(.014, .075, .008, .004), '#4a3040', -.012, .165, .066, 0, 0, -.27 + PI); add(rb(.01, .11, .008, .004), '#4a3040', 0, .147, .07, 0, 0, PI); add(sp(.012, 10, 8), '#ff5140', 0, .2, .068); });
  part('switchOff', () => { add(rb(.05, .035, .05, .01), '#35c4b5', 0, 0, 0); });
  part('phone', () => { add(rb(.13, .012, .24, .012, 3), '#34344f', 0, .006, 0); add(rb(.115, .004, .215, .008), '#7fe0ff', 0, .0125, 0); });
  part('magnifier', () => { add(to(.085, .014, 10, 28), '#ffc83d', 0, .02, 0, H); add(cy(.078, .078, .006, 28), '#cdefff', 0, .02, 0); add(cy(.014, .02, .17, 12), '#a55d38', .12, .02, .12, H, 0, PI / 4 * 3); });
  part('key', () => { add(to(.055, .016, 10, 24), '#ffc83d', 0, 0, 0); add(cy(.013, .013, .17, 10), '#ffc83d', 0, -.14, 0); for (const y of [-.17, -.215]) add(rb(.05, .02, .018, .004), '#ffc83d', .03, y, 0); });
  part('paper', () => { add(new THREE.BoxGeometry(.3, .004, .21), '#fffdf6'); for (let i = 0; i < 5; i++) add(new THREE.BoxGeometry(.22 - (i % 3) * .04, .002, .008), '#9fb1cc', -.02 + (i % 3) * -.02, .003, -.07 + i * .034); });
  part('envelope', () => { add(new THREE.BoxGeometry(.32, .012, .22), '#f2cfa2'); add(new THREE.CylinderGeometry(.19, .19, .003, 3), '#e3b67f', 0, .008, -.03, 0, PI, 0, [1, 1, .72]); add(cy(.028, .028, .008, 14), '#ff4f5e', 0, .012, .03); });
  part('barrel', () => { add(lat([[0, 0], [.34, 0], [.43, .28], [.45, .5], [.43, .72], [.34, 1], [0, 1]], 22), '#d9824f'); for (const y of [.18, .5, .82]) add(to(y === .5 ? .452 : .405, .03, 6, 26), '#4a5a86', 0, y, 0, H); });
  part('crate', () => { add(rb(1, 1, 1, .04), '#e8b27a', 0, .5, 0); for (const [rx, ry] of [[0, 0], [0, H], [0, PI], [0, -H], [-H, 0]]) { const M = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, 0)).setPosition(0, .5, 0); for (const y of [-.42, .42]) add(rb(1.02, .15, .05, .01), '#c98a55', 0, y, .5, 0, 0, 0, 1, M); add(rb(1.1, .13, .04, .01), '#c98a55', 0, 0, .5, 0, 0, .78, 1, M); } });
  part('beam', () => { for (const s of [-1, 1]) add(cy(.09, .11, 2.3, 12), '#fffaf2', s * 1.02, 1.15, 0); add(rb(2.3, .72, .2, .08, 3), '#ff4f5e', 0, 1.55, 0); for (let i = 0; i < 5; i++) add(rb(.2, .74, .21, .02), '#fffaf2', -.88 + i * .44, 1.55, 0, 0, 0, .35); });
  part('gate', () => { for (const s of [-1, 1]) add(cy(.09, .1, 2.9, 14), '#fffaf2', s * .98, 1.45, 0); add(rb(2.1, .95, .16, .12, 3), '#ffffff', 0, 2.65, 0); add(to(.98, .06, 8, 26, PI), '#ffffff', 0, 2.9, 0); });
  part('star', () => { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? .15 : .32, a = i * PI / 5; s[i ? 'lineTo' : 'moveTo'](Math.sin(a) * r, Math.cos(a) * r); } s.closePath(); add(new THREE.ExtrudeGeometry(s, { depth: .09, bevelEnabled: true, bevelSize: .035, bevelThickness: .035, bevelSegments: 2 }), '#ffd12e', 0, 0, -.045); });
  part('watch', () => { add(cy(.3, .3, .09, 28), '#ffc83d', 0, 0, 0, H); add(new THREE.CircleGeometry(.245, 28), '#ffffff', 0, 0, .047); add(new THREE.CircleGeometry(.245, 28), '#ffffff', 0, 0, -.047, 0, PI); add(cy(.05, .05, .1, 12), '#ff5f91', 0, .36, 0); for (const s of [-1, 1]) { add(rb(.03, .17, .01, .005), '#ff4f5e', 0, .075, s * .055); add(rb(.13, .03, .01, .005), '#3a3550', .05, 0, s * .055); } });
  part('camera', () => { add(new RoundedBoxGeometry(.3, .2, .12, 3, .03), '#ff5f7a'); add(new RoundedBoxGeometry(.302, .06, .122, 2, .02), '#fff6e6', 0, .05, 0); add(cy(.075, .082, .09, 24), '#2a2540', 0, -.012, .09, H); add(cy(.052, .052, .02, 20), '#7fd4ff', 0, -.012, .136, H); add(new RoundedBoxGeometry(.09, .05, .07, 2, .012), '#2a2540', -.04, .12, 0); add(cy(.022, .022, .03, 12), '#ffc83d', .1, .112, 0); });
  part('sign', () => { add(cy(.05, .06, 2.7, 12, 3), '#4a5a86', 0, 1.35, 0); add(cy(.42, .42, .07, 32), '#ff7a5c', 0, 2.75, 0, H); add(cy(.33, .33, .08, 32), '#fffaf2', 0, 2.75, 0, H); add(rb(.34, .2, .1, .05), '#2f6fe4', 0, 2.78, 0); for (const s of [-1, 1]) add(cy(.04, .04, .1, 12), '#34344f', s * .09, 2.66, 0, H); add(rb(.62, .8, .05, .03), '#fffaf2', 0, 1.75, .04); for (let i = 0; i < 6; i++) add(rb(.44, .035, .01, .005), i % 2 ? '#9fb1cc' : '#ff7a5c', 0, 2.03 - i * .11, .07); add(cy(.3, .34, .1, 20), '#8a93ad', 0, .05, 0); });
  // マント: 風になびく8枚の形(遊ぶ時は順に差しかえるだけ)
  for (let f = 0; f < 8; f++) part('cape' + f, () => { const W = 12, Hh = 14, g = new THREE.PlaneGeometry(1, 1, W, Hh), p = g.attributes.position, ph = f / 8 * PI * 2; for (let i = 0; i < p.count; i++) { const u = p.getX(i) + .5, v = .5 - p.getY(i), w = .36 + v * .5, a = (u - .5) * 2, fl = Math.sin(v * 5.2 - ph + a * .7) * .11 * v + Math.sin(v * 9 - ph * 2 + a * 2.2) * .035 * v; p.setXYZ(i, a * w * .5, -v * .78 + Math.abs(a) * .03, -.02 - v * .34 - (1 - a * a) * .05 + fl); } g.computeVertexNormals(); const back = g.clone(); back.index.array.reverse(); back.computeVertexNormals(); add(g, (x, y) => y < -.7 ? '#ffc83d' : '#e8243f'); add(back, (x, y) => y < -.7 ? '#ffc83d' : '#b3122c'); add(sp(.035, 12, 8), '#ffc83d', -.14, 0, .02); add(sp(.035, 12, 8), '#ffc83d', .14, 0, .02); });
  part('capeHang', () => { const g = new THREE.PlaneGeometry(1, 1, 18, 10), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) * 2, v = .5 - p.getY(i); p.setXYZ(i, u * (.1 + v * .26), -v * 1.05, Math.cos(u * 9) * .05 * (v + .2)); } g.computeVertexNormals(); add(g, (x, y) => y < -.95 ? '#ffc83d' : '#e8243f'); });
  part('blanket', () => { const g = new RoundedBoxGeometry(1.84, .2, 1.9, 4, .09); add(g, (x, y, z) => (Math.round(x * 3.2) + Math.round(z * 3.2)) % 2 ? '#5fb7e8' : '#7cc8f0'); add(rb(1.86, .215, .34, .09, 3), '#ffffff', 0, .004, -.86); });
  part('buoy', () => { add(sp(.6, 18, 12), '#ff4f5e', 0, .1, 0); add(cy(.12, .3, 1.2, 14), '#fffaf2', 0, .9, 0); add(sp(.16), '#ffc83d', 0, 1.6, 0); });
  await save('props', parts);
}
