// 町とは別の場所: ゴルフ場(18ホール)と、海辺のビーチ(有料会員だけ)。
//   町から遠くはなれた所に作り、町のバス停(とアミューズメントセンター)から行き来する。使うときに1回だけ作る。
//   ゴルフの打ち方・グリーンは、町のゴルフ(sport.js)をそのまま使い、コース(ティー・カップ・ライ・木・池・OB)だけをここで決める。
import * as THREE from 'three';
import { screenFeed } from './live-screen.js';
import { createEncore, loadEncore } from './encore.js';
import { makeCharacter, makeChunkkun, LOOKS } from './character.js';
import { useGlb, useChunkkunGlb, GLB_MODELS } from './glbchar.js';
import { loadScenery } from './bldglb.js';
import { rbox, canvasTexture, gardenMap } from './kit.js';
import COURSE_HOSHIMIYA from './golf_data/hoshimiya.json';
import GOLF_COURSES from './golf_data/courses.json';
import { segDist, inEll, inWater, SIGNATURE, layoutCourse, shiftLayout } from './golf_courses.js';

export const GOLF_AT = [-200, 1400], BEACH_AT = [1400, 0];
const rnd = seed => { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };
const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85, ...o });
const canvasTex = (w, h, draw) => { const t = canvasTexture(w, h, draw); t.anisotropy = 4; return t; };   // 絵は CPU 側にも持つ(kit.js)

// ================= ゴルフ場 =================
// コースの形は golf_courses.js に書き、tools/gen_golf.mjs で並べたデータ(golf_data/*.json)を読むだけ
const Lo0 = { ...COURSE_HOSHIMIYA, id: 'club', no: 0, defs: SIGNATURE.holes }, CLUB = Lo0.club;
// ほかの30コース(tools/gen_courses.mjs で作って選んだもの)。選んだときに並べる。クラブハウスはどのコースでも同じ所
export const GOLF_LIST = GOLF_COURSES.map(c => ({ no: c.no, code: c.code, name: c.name, theme: c.theme, feats: c.feats }));
function courseLayout(no) {
  if (!no) return Lo0;
  const c = GOLF_COURSES.find(c => c.no === no); if (!c) return Lo0;
  const def = { name: c.name, holes: c.holes.map(h => ({ fw: 11, rough: 9, gr: 8, bunkers: [], water: [], forest: [], ...h })) };
  const L = layoutCourse(def, c.seed), S = shiftLayout(L, CLUB[0] - L.club[0], CLUB[1] - L.club[1]);
  return { ...S, id: 'c' + c.code, no, code: c.code, defs: def.holes };
}
function buildGolf(scene, Lo) {
  const g = new THREE.Group(); g.position.set(GOLF_AT[0], 0, GOLF_AT[1]); scene.add(g);
  const LB = Lo.bounds;
  // 地面: コース全体を1まいの絵にする(森の床・ラフ・フェアウェイ・ティー・グリーン・バンカー・池・川)
  const X0 = LB.x0 - 40, X1 = LB.x1 + 40, Z0 = LB.z0 - 40, Z1 = LB.z1 + 40, W = X1 - X0, D = Z1 - Z0, N = 2048, sx = N / W, sz = N / D;
  const tex = canvasTex(N, N, (c) => {
    const P = (x, z) => [(x - X0) * sx, (z - Z0) * sz];
    c.fillStyle = '#3c6a33'; c.fillRect(0, 0, N, N);   // 森の床
    for (let i = 0; i < 7000; i++) { c.fillStyle = Math.random() < 0.5 ? 'rgba(20,50,20,.14)' : 'rgba(120,170,90,.07)'; const r = 2 + Math.random() * 9; c.beginPath(); c.arc(Math.random() * N, Math.random() * N, r, 0, 7); c.fill(); }
    c.lineCap = 'round'; c.lineJoin = 'round';
    // ラフ(遊ぶ所)
    for (const H of Lo.holes) { const h = Lo.defs[H.no - 1]; c.strokeStyle = '#558f42'; c.lineWidth = (h.fw + h.rough) * 2 * sx; c.beginPath(); H.pts.forEach(([x, z], i) => i ? c.lineTo(...P(x, z)) : c.moveTo(...P(x, z))); c.stroke();
      c.fillStyle = '#558f42'; for (const [x, z, r] of [[...H.goal, H.gr + 11], [...H.tee, 8]]) { const [px, pz] = P(x, z); c.beginPath(); c.arc(px, pz, r * sx, 0, 7); c.fill(); } }
    for (let i = 0; i < 9000; i++) { c.fillStyle = 'rgba(30,70,25,.06)'; c.fillRect(Math.random() * N, Math.random() * N, 2, 2); }
    // フェアウェイ(しまもよう)
    for (const [a, b, f] of Lo.fair) { c.strokeStyle = '#7cc35c'; c.lineWidth = f * 2 * sx; c.beginPath(); c.moveTo(...P(...a)); c.lineTo(...P(...b)); c.stroke(); }
    for (const [a, b, f] of Lo.fair) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.floor(L / 6); c.lineCap = 'butt'; for (let i = 0; i < n; i += 2) { const t0 = i / n, t1 = Math.min(1, (i + 1) / n); c.strokeStyle = 'rgba(255,255,220,.10)'; c.lineWidth = f * 2 * sx - 4; c.beginPath(); c.moveTo(...P(a[0] + (b[0] - a[0]) * t0, a[1] + (b[1] - a[1]) * t0)); c.lineTo(...P(a[0] + (b[0] - a[0]) * t1, a[1] + (b[1] - a[1]) * t1)); c.stroke(); } c.lineCap = 'round'; }
    for (const [x, z] of Lo.tees) { const [px, pz] = P(x, z); c.fillStyle = '#8fd46e'; c.fillRect(px - 3 * sx, pz - 4.5 * sz, 6 * sx, 9 * sz); }
    // 林(フェアウェイの中)の床
    for (const F of Lo.forests) { c.fillStyle = '#3c6a33'; c.beginPath(); F.forEach(([x, z], i) => i ? c.lineTo(...P(x, z)) : c.moveTo(...P(x, z))); c.closePath(); c.fill(); }
    const ell = (e, fill, edge) => { const [px, pz] = P(e[0], e[1]); c.save(); c.translate(px, pz); c.rotate(-e[4]); c.fillStyle = edge; c.beginPath(); c.ellipse(0, 0, (e[2] + 0.6) * sx, (e[3] + 0.6) * sz, 0, 0, 7); c.fill(); c.fillStyle = fill; c.beginPath(); c.ellipse(0, 0, e[2] * sx, e[3] * sz, 0, 0, 7); c.fill(); c.restore(); };
    for (const w of Lo.water) { if (w.e) ell(w.e, '#3d86c6', '#5e8f4a'); else { c.strokeStyle = '#5e8f4a'; c.lineWidth = (w.w + 1.2) * sx; c.beginPath(); w.river.forEach(([x, z], i) => i ? c.lineTo(...P(x, z)) : c.moveTo(...P(x, z))); c.stroke(); c.strokeStyle = '#3d86c6'; c.lineWidth = w.w * sx; c.stroke(); } }
    for (const H of Lo.holes) { const [px, pz] = P(...H.goal); c.fillStyle = '#69ad52'; c.beginPath(); c.arc(px, pz, (H.gr + 1.6) * sx, 0, 7); c.fill(); c.fillStyle = '#8ee07a'; c.beginPath(); c.arc(px, pz, H.gr * sx, 0, 7); c.fill(); }
    for (const e of Lo.bunkers) ell(e, '#efe0ad', '#c9b77f');
    { const [px, pz] = P(...CLUB); c.fillStyle = '#d9cfb8'; c.fillRect(px - 16 * sx, pz - 10 * sz, 32 * sx, 20 * sz); }
  });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(W, D), new THREE.MeshStandardMaterial({ map: tex, roughness: 1 }));
  ground.rotation.x = -Math.PI / 2; ground.position.set((X0 + X1) / 2, 0.005, (Z0 + Z1) / 2); ground.receiveShadow = true; g.add(ground);
  const outer = new THREE.Mesh(new THREE.PlaneGeometry(2400, 2400), mat(0x3c6a33, { roughness: 1 })); outer.rotation.x = -Math.PI / 2; outer.position.set((X0 + X1) / 2, -0.02, (Z0 + Z1) / 2); g.add(outer);
  // 水面(少し光る): 池はだ円、川は帯
  const wm = new THREE.MeshStandardMaterial({ color: 0x3f8fd4, roughness: 0.15, metalness: 0.2, transparent: true, opacity: 0.9 });
  for (const w of Lo.water) {
    if (w.e) { const e = w.e, c = Math.cos(e[4]), sn = Math.sin(e[4]), sh = new THREE.Shape(); sh.absellipse(0, 0, 1, 1, 0, Math.PI * 2, false, 0);
      for (const H of Lo.holes) if (inEll(H.goal[0], H.goal[1], e, H.gr + 2)) {   // 池の中のグリーン(島)は、水に穴をあける
        const hp = new THREE.Path(); for (let i = 0; i <= 32; i++) { const t = -i / 32 * Math.PI * 2, a = H.goal[0] + Math.cos(t) * (H.gr + 1.6) - e[0], b = -(H.goal[1] + Math.sin(t) * (H.gr + 1.6) - e[1]); const u = (a * c + b * sn) / e[2], v = (-a * sn + b * c) / e[3]; i ? hp.lineTo(u, v) : hp.moveTo(u, v); } sh.holes.push(hp); }
      const m = new THREE.Mesh(new THREE.ShapeGeometry(sh, 40), wm); m.rotation.x = -Math.PI / 2; m.rotation.z = e[4]; m.scale.set(e[2], e[3], 1); m.position.set(e[0], 0.03, e[1]); g.add(m); }
    else for (let i = 0; i < w.river.length - 1; i++) { const a = w.river[i], b = w.river[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), m = new THREE.Mesh(new THREE.PlaneGeometry(w.w, L + w.w * 0.5), wm); m.rotation.order = 'YXZ'; m.rotation.y = Math.atan2(b[0] - a[0], b[1] - a[1]); m.rotation.x = -Math.PI / 2; m.position.set((a[0] + b[0]) / 2, 0.03, (a[1] + b[1]) / 2); g.add(m); }
  }
  // 木(幹と葉)
  const n = Lo.trees.length, dummy = new THREE.Object3D();
  const trunk = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.22, 0.34, 1, 6), mat(0x6f5236), n);
  const leaf = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), mat(0x3f7f3a, { flatShading: true }), n), col = new THREE.Color();
  Lo.trees.forEach(([x, z, cr, h, v], i) => {
    dummy.position.set(x, h / 2, z); dummy.rotation.set(0, v * 6, 0); dummy.scale.set(1, h, 1); dummy.updateMatrix(); trunk.setMatrixAt(i, dummy.matrix);
    dummy.position.set(x, h + cr * 0.6, z); dummy.scale.set(cr, cr * 1.25, cr); dummy.updateMatrix(); leaf.setMatrixAt(i, dummy.matrix);
    leaf.setColorAt(i, col.setHSL(0.25 + v * 0.1, 0.45, 0.24 + v * 0.12));
  });
  trunk.castShadow = leaf.castShadow = true; g.add(trunk, leaf);
  // ピン(どのホールにも)とティーマーカー・ホールの看板
  for (const H of Lo.holes) {
    const f = new THREE.Group(); f.position.set(H.goal[0], 0, H.goal[1]);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.4, 6), mat(0xffffff)); pole.position.y = 1.2; f.add(pole);
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.45), new THREE.MeshStandardMaterial({ color: 0xffd34d, side: THREE.DoubleSide })); fl.position.set(0.36, 2.15, 0); f.add(fl); g.add(f);
    for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), mat(H.no <= 9 ? 0x4a7bd8 : 0xe0504a)); m.position.set(H.tee[0] + s * 1.6, 0.16, H.tee[1]); g.add(m); }
    const sign = holeSign(H); sign.position.set(H.tee[0] + 3.2, 0, H.tee[1]); g.add(sign);
  }
  // クラブハウス
  { const h = new THREE.Group(); h.position.set(CLUB[0] + 10, 0, CLUB[1]);
    const body = new THREE.Mesh(new THREE.BoxGeometry(12, 5, 16), mat(0xf4ecdc)); body.position.y = 2.5; body.castShadow = true; h.add(body);
    const roof = new THREE.Mesh(new THREE.CylinderGeometry(0, 11.5, 3, 4, 1), mat(0x6e5a8f)); roof.rotation.y = Math.PI / 4; roof.scale.set(1, 1, 1.35); roof.position.y = 6.5; h.add(roof);
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.2, 2.6, 2.4), mat(0x8a6a4a)); door.position.set(-6.05, 1.3, 0); h.add(door);
    const sg = textSign('HOSHIMIYA GOLF CLUB', 'ほしみやゴルフ倶楽部', 1024, 200); sg.scale.set(7, 1.4, 1); sg.position.set(-6.12, 4.2, 0); sg.rotation.y = -Math.PI / 2; h.add(sg);
    g.add(h); }
  g.add(busStop(CLUB[0] + 4, CLUB[1] - 9));
  return { group: g, Lo, map: { bounds: [LB.x0 + GOLF_AT[0], LB.z0 + GOLF_AT[1], LB.x1 + GOLF_AT[0], LB.z1 + GOLF_AT[1]], img: { src: tex.image, x0: X0 + GOLF_AT[0], z0: Z0 + GOLF_AT[1], x1: X1 + GOLF_AT[0], z1: Z1 + GOLF_AT[1] } } };
}
function holeSign(H) {
  const g = new THREE.Group(), pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.2, 6), mat(0x8a6a4a)); pole.position.y = 0.6; g.add(pole);
  const s = textSign(`${H.no}`, `PAR ${H.par}`, 256, 160); s.scale.set(1.1, 0.7, 1); s.position.y = 1.45; g.add(s); return g;
}
function textSign(big, small, w, h) {
  const t = canvasTex(w, h, (c) => { c.fillStyle = '#fffaf0'; c.fillRect(0, 0, w, h); c.strokeStyle = '#6e5a8f'; c.lineWidth = 8; c.strokeRect(4, 4, w - 8, h - 8); c.fillStyle = '#4a3c66'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `900 ${Math.round(h * 0.42)}px sans-serif`; c.fillText(big, w / 2, small ? h * 0.38 : h * 0.52); c.font = `700 ${Math.round(h * 0.22)}px sans-serif`; c.fillText(small, w / 2, h * 0.76); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshStandardMaterial({ map: t, side: THREE.FrontSide }));
  const back = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshStandardMaterial({ color: 0xfffaf0, side: THREE.FrontSide })); back.rotation.y = Math.PI; back.position.z = -0.003; m.add(back);   // うらは字のない板(うらから見て字が逆に読めないように)
  return m;
}
export function busStop(x, z) {   // 町のバス停の看板と同じ(青緑の柱+バスの絵の丸い板+時刻表の板)。板は道(x方向)と平行で、道のほう(-z)を向く
  const g = new THREE.Group(); g.position.set(x, 0, z);
  const TEAL = '#2f6f68';
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.5, 6), mat(0x2f6f68)); pole.position.y = 1.25; g.add(pole);
  const icon = canvasTex(256, 256, (c, w, h) => {
    c.clearRect(0, 0, w, h); c.fillStyle = '#fffdf6'; c.beginPath(); c.arc(128, 128, 122, 0, 7); c.fill(); c.strokeStyle = TEAL; c.lineWidth = 14; c.beginPath(); c.arc(128, 128, 116, 0, 7); c.stroke();
    c.fillStyle = TEAL; c.beginPath(); c.roundRect(62, 70, 132, 100, 16); c.fill(); c.fillStyle = '#fffdf6'; c.fillRect(74, 82, 48, 40); c.fillRect(130, 82, 52, 40); c.fillRect(74, 132, 108, 10);
    c.fillStyle = TEAL; c.beginPath(); c.arc(92, 176, 14, 0, 7); c.arc(164, 176, 14, 0, 7); c.fill(); c.fillStyle = '#fffdf6'; c.beginPath(); c.arc(92, 176, 6, 0, 7); c.arc(164, 176, 6, 0, 7); c.fill(); });
  const tt = canvasTex(128, 192, (c, w, h) => {
    c.fillStyle = '#f4f1ea'; c.fillRect(0, 0, w, h); c.strokeStyle = TEAL; c.lineWidth = 6; c.strokeRect(3, 3, w - 6, h - 6); c.fillStyle = TEAL; c.fillRect(12, 14, w - 24, 22); c.fillStyle = '#8b8795'; for (let k = 0; k < 7; k++) c.fillRect(14, 52 + k * 18, w - 28, 6); });
  const face = (tex, wd, ht, y, ft) => {   // 表(道のほう)と裏の両方に、字の向きが正しい板を置く
    const m = new THREE.MeshStandardMaterial({ map: tex, transparent: ft, alphaTest: ft ? 0.3 : 0, side: THREE.FrontSide });
    const a = new THREE.Mesh(new THREE.PlaneGeometry(wd, ht), m); a.rotation.y = Math.PI; a.position.set(0, y, -0.06); g.add(a);
    const b = new THREE.Mesh(new THREE.PlaneGeometry(wd, ht), m); b.position.set(0, y, 0.06); g.add(b); };
  face(icon, 0.78, 0.78, 2.3, true); face(tt, 0.36, 0.54, 1.62, false);
  return g;
}

// ゴルフのラウンド(sport.js に渡すコース)。風は日ごとにかわる
function golfCourse(Lo, set, map) {
  const LB = Lo.bounds, d = new Date(), key = `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}:${Lo.id}`, r = rnd([...key].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7));
  const W = ([x, z]) => [x + GOLF_AT[0], z + GOLF_AT[1]];
  const all = Lo.holes.map(H => { const wa = r() * Math.PI * 2, ws = Math.round(r() * 45) / 10; return { no: H.no, par: H.par, gr: H.gr, tee: W(H.tee), goal: W(H.goal), corner: H.corner ? W(H.corner) : null, way: H.way ? H.way.map(W) : null, dist: H.pts.reduce((a, p, i) => i ? a + Math.hypot(p[0] - H.pts[i - 1][0], p[1] - H.pts[i - 1][1]) : 0, 0), wind: [Math.sin(wa) * ws, Math.cos(wa) * ws, ws] }; });
  const holes = set === 'out' ? all.slice(0, 9) : set === 'in' ? all.slice(9) : all;
  const L = (x, z) => [x - GOLF_AT[0], z - GOLF_AT[1]];
  const grid = new Map(), CELL = 8; Lo.trees.forEach(t => { const k = Math.floor(t[0] / CELL) * 4096 + Math.floor(t[1] / CELL); (grid.get(k) || grid.set(k, []).get(k)).push(t); });
  const treesNear = (x, z) => { const out = [], i0 = Math.floor(x / CELL), j0 = Math.floor(z / CELL); for (let i = i0 - 1; i <= i0 + 1; i++) for (let j = j0 - 1; j <= j0 + 1; j++) { const l = grid.get(i * 4096 + j); if (l) out.push(...l); } return out; };
  return {
    key, map, name: Lo.name + (set === 'out' ? ' OUT' : set === 'in' ? ' IN' : ''), holes,
    lie(x, z) {
      const [lx, lz] = L(x, z);
      for (const H of Lo.holes) if (Math.hypot(lx - H.goal[0], lz - H.goal[1]) < H.gr + 1.6) return 'fairway';   // グリーン(島のグリーンも)
      if (inWater(lx, lz, Lo.water)) return 'water';
      for (const e of Lo.bunkers) if (inEll(lx, lz, e)) return 'bunker';
      for (const [tx, tz] of Lo.tees) if (Math.abs(lx - tx) < 3.2 && Math.abs(lz - tz) < 4.7) return 'fairway';
      for (const [a, b, f] of Lo.fair) if (segDist(lx, lz, a, b) < f) return 'fairway';
      return 'rough';
    },
    ob(p) { const [lx, lz] = L(p.x, p.z); return lx < LB.x0 || lx > LB.x1 || lz < LB.z0 || lz > LB.z1; },
    blocked(x, z) { const [lx, lz] = L(x, z); return treesNear(lx, lz).some(t => Math.hypot(lx - t[0], lz - t[1]) < 0.5); },
    hit(p, v, keep) {   // 幹ははね返る / 葉の中は勢いが落ちて、少しそれる
      const [lx, lz] = L(p.x, p.z); let hitAny = false;
      for (const [tx, tz, cr, h] of treesNear(lx, lz)) {
        const dx = lx - tx, dz = lz - tz, d = Math.hypot(dx, dz);
        if (p.y < h && d < 0.42) { const nx = dx / (d || 1), nz = dz / (d || 1), vn = v.x * nx + v.z * nz; p.x = tx + GOLF_AT[0] + nx * 0.43; p.z = tz + GOLF_AT[1] + nz * 0.43; if (vn < 0) { v.x -= (1 + keep * 0.7) * vn * nx; v.z -= (1 + keep * 0.7) * vn * nz; } hitAny = true; continue; }
        const cy = h + cr * 0.6, dy = p.y - cy;
        if ((d / cr) ** 2 + (dy / (cr * 1.15)) ** 2 < 1) { v.x *= 0.985; v.z *= 0.985; v.y *= 0.985; v.x += (Math.random() - 0.5) * 0.12; v.z += (Math.random() - 0.5) * 0.12; }
      }
      return hitAny;
    },
  };
}

// ================= ビーチ =================
const BEACH_CHUNKS = [
  ['lie on the beach', '浜辺で寝そべる'], ['build a sandcastle', '砂の城を作る'], ['put on sunscreen', '日焼け止めを塗る'], ['go for a swim', 'ひと泳ぎする'],
  ['collect seashells', '貝がらを集める'], ['feel the sea breeze', '潮風を感じる'], ['under the parasol', 'パラソルの下で'], ['watch the sunset', '夕日をながめる'],
  ['The waves are high.', '波が高い。'], ['get a sunburn', '日焼けする'], ['jump into the sea', '海に飛びこむ'], ['play beach volleyball', 'ビーチバレーをする'],
  ['walk along the shore', '波打ちぎわを歩く'], ['dry off with a towel', 'タオルで体をふく'], ['float on the water', '水に浮かぶ'], ['The tide is coming in.', '潮が満ちてきている。'],
  ['The tide is going out.', '潮が引いている。'], ['A crab ran away.', 'カニが逃げた。'], ['The sand is hot.', '砂が熱い。'], ['take a break in the shade', '日かげで休む'],
  ['buy some shaved ice', 'かき氷を買う'], ['at the beach hut', '海の家で'], ['rent a float', '浮き輪を借りる'], ['stay out of the deep water', '深い所に行かない'],
  ['listen to the waves', '波の音を聞く'], ['dig a hole in the sand', '砂に穴をほる'], ['bury my feet in the sand', '足を砂にうめる'], ['The water is clear.', '水がすきとおっている。'],
  ['A seagull is flying.', 'カモメが飛んでいる。'], ['get some sun', '日光を浴びる'], ['sit on a beach towel', 'ビーチタオルに座る'], ['The lifeguard is watching.', '監視員が見ている。'],
  ['wash off the sand', '砂を洗い流す'], ['pick up trash on the beach', '浜辺のごみを拾う'], ['dip my toes in the water', '水に足先をつける'], ['The water is cold.', '水が冷たい。'],
  ['spend the day at the beach', '海辺で一日を過ごす'], ['a perfect day for swimming', '泳ぐのにぴったりの日'], ['See you at the beach!', '海で会おうね!'], ['hold my breath', '息を止める'],
];
const HK_TALK = [['わぁ、来てくれたんだ! ありがとう!', 'Oh, you came! Thank you!'], ['海って、気持ちいいよね。', 'The sea feels so good.'], ['ライブは、毎日やってるよ。見に来てね!', "I sing every day. Come and see me!"]];
const HK_TALK_AFTER = [['見に来てくれてありがとう!', 'Thank you for coming to see me!'], ['楽しんでくれた?', 'Did you have fun?'], ['また歌うから、聴きに来てね。', "I'll sing again, so come back!"]];
const BEACH_TALK = [
  ['今日は海日和だね!', "It's a perfect day for swimming."], ['日焼け止め、ちゃんと塗った?', 'Did you put on sunscreen?'], ['波の音って、落ち着くね。', 'I love listening to the waves.'],
  ['あとで、かき氷食べに行こうよ。', "Let's get some shaved ice later."], ['貝がら、いくつ見つけた?', 'How many seashells did you find?'], ['砂が熱くて、走っちゃった!', 'The sand is so hot!'],
  ['あんまり遠くまで泳いじゃだめだよ。', 'Stay out of the deep water.'], ['夕方まで、ここでのんびりしよっか。', "Let's stay here until the sunset."], ['潮風、気持ちいいね。', 'The sea breeze feels nice.'],
];
// 水着の住人(7人。paid/*_mz.glb)。半分ほどは、ベンチにすわる・敷物でうつぶせ(足パタパタ)・デッキチェアであおむけ、のまま休んでいる
// [住人, ファイル, 名前, 休み方(なし=歩く), x, z, 向き]。デッキチェアは頭を枕(陸がわ)に・足を海がわに(向き0で頭が枕の側。座標で確認済み)。高さは座面(0.37)の上
const SWIMMERS = [
  ['hana', 'hana', 'はな', 'goro', -7, -6.2, Math.PI], ['luna', 'luna', 'ルナ', 'goro', 11, -2.6, Math.PI], ['choco', 'choco', 'チョコ', 'chair', 19.5, -5.4, 0],
  ['shiori', 'shiori', 'しおり', 'bench', -11.6, -13.9, 0],
  ['mii', 'mie', 'ミイ'], ['koharu', 'koharu', 'こはる'], ['yuzu', 'yuzu', 'ゆず'],
  ['hikari', 'hikari', 'ヒカリ'],   // 水着のヒカリ(ふだんは浜を歩く。ライブの1時間前に楽屋へ行く)
];
// 置き場所の面の高さ(床=0)。寝る・座る形は「いちばん低い所=足元」なので、この高さに置くだけ(ベンチは座面の高さを seatH で渡す。足元は町のベンチと同じ -0.04)
const SURF = { goro: 0.012, chair: 0.37, bench: -0.04 };
const SHORE = 10, BB = { x0: -32, x1: 32, z0: -19, z1: 12 };   // 波打ちぎわ・歩ける範囲(町の半分くらいの、せまい浜)
const WALK_A = { x0: -8, x1: 24, z0: -11, z1: 8 };   // (x<-9 はビーチバレーのコート)
// ヒカリのライブのステージ(浜の右奥。客席は海がわ +z)。ライブの時間・場所・客の立ち位置は、ぜんぶ決まった数値で置くだけ
export const STAGE = [27, -11], STAGE_H = 0.8, STAGE_W = 7, STAGE_D = 3.6;
// ライブの時間(ゲームの時刻)。ふだん=ミニライブ(short)を 12時と18時。日曜の18時だけ=フルライブ(long)
const LIVE_SLOTS = [[12, 'short'], [18, 'short']];
const liveKindAt = (h, d = new Date()) => { for (const [s, k] of LIVE_SLOTS) if (h >= s && h < s + 1) return d.getDay() === 0 && s === 18 ? 'long' : k; return null; };
// 中央の通路は「見る」で来た主人公のために空ける。左、右と交互に入る。
const AUDIENCE = [
  [25.75,-7.23,2.79], [28.25,-7.23,-2.79], [24.17,-7.04,2.51], [29.76,-7.04,-2.52],
  [24.89,-5.65,2.75], [28.52,-5.65,-2.86], [23.32,-5.52,2.52],
  [24.07,-4.04,2.71], [25.59,-4.06,2.94], [28.12,-4.03,-2.98],
  [23.4,-2.53,2.73], [24.97,-2.52,2.91], [28.33,-2.53,-2.99], [26.61,-2.4,3.10]
];
const GUESTS=['sora','maru','gon','tetsu','suna','baron','chunkkun'];
// ヒカリの楽屋(ステージの裏の小屋)と、楽屋⇄ステージの道(浜の座標)。ライブの前後の動きは、ぜんぶ決まった道を歩くだけ
export const HUT = [27, -17], HUT_DOOR = [28.8, -15.0];
const WAY_IN = [HUT_DOOR, [34, -14.2], [34, -6.9], [27, -6.9], [27, -8.4], [27, -10.8]];   // 楽屋→ステージ(階段をのぼる)
const WAY_OUT = [[27, -8.4], [27, -6.9], [34, -6.9], [34, -14.2], HUT_DOOR];   // ステージ→楽屋
const ROOM_WAY = [[34, -6.9], [34, -14.2], HUT_DOOR];   // 浜から楽屋へ(ステージをよけて回る)
const stairY = z => (z > -8.2 ? 0 : z > -8.56 ? 0.27 : z > -8.88 ? 0.53 : STAGE_H);   // 階段の高さ(3段)
const PREVIEW_H = 10 / 60;   // 予告は開始の10分前(ゲームの時刻)
const slotNow = h => { if (h == null) return null; for (const [s] of LIVE_SLOTS) if (h >= s - 1 && h < s + 1) return s; return null; };   // 楽屋にいる時間: 開始の1時間前〜開始の1時間後
const slotKind = (s, d = new Date()) => { for (const [t, k] of LIVE_SLOTS) if (t === s) return d.getDay() === 0 && s === 18 ? 'long' : k; return 'short'; };
export const COURT = [-20, 3.2];   // ビーチバレーのコートの真ん中(ネットの所)。コートは x 方向に 16m・z 方向に 8m   // 歩く住人がうろうろする所

function buildBeach(scene) {
  const g = new THREE.Group(); g.position.set(BEACH_AT[0], 0, BEACH_AT[1]); scene.add(g);
  // 浜辺に来たときだけ読む。固定の家具や植栽は地区ごとに結合済み。
  // 航路、波による傾きと羽ばたきはモデルに収録し、ビーチにいる間だけ再生。
  const seaMotion = new THREE.AnimationMixer(g);
  const ready = new Promise(done => loadScenery('sunbay', (model, clips) => {
    for (const mesh of model.children) {
      mesh.receiveShadow = true;
      mesh.castShadow = !/^(Headlands|Sail|Gull)/.test(mesh.name);
    }
    g.add(model);
    for (const clip of clips) seaMotion.clipAction(clip, model).play();
    done();
  }, done));
  const floor = (width, depth, y, z, props) => {
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(width, depth), new THREE.MeshStandardMaterial(props));
    plane.rotation.x = -Math.PI / 2; plane.position.set(0, y, z); plane.receiveShadow = true;
    g.add(plane); return plane;
  };
  floor(200, 60, 0, -8, { map: gardenMap('seasand', 34, 10) });
  floor(200, 5, .005, 8.4, { map: gardenMap('tideline', 16, 1), transparent: true, depthWrite: false });
  floor(240, 200, -.02, -128, { color: 0x83b66c });
  floor(200, 4, .01, -22, { color: 0xb8b2a8 });
  // 浅瀬から沖の色と光の網目は固定。きらめきと波頭だけを流す。
  const lagoon = gardenMap('lagoon', 39, 1);
  lagoon.wrapT = THREE.ClampToEdgeWrapping;
  floor(468, 42, .035, 30.2, { map: lagoon, roughness: .48, transparent: true });
  floor(468, 208, .028, 155, { color: 0x2973ba, roughness: .42 });
  const waveT = gardenMap('seaglint', 24, 23);
  const shine = floor(260, 184, .054, 102, { map: waveT, transparent: true, opacity: .58, depthWrite: false });
  shine.renderOrder = 2;
  const foam = floor(260, 3.3, .079, SHORE, { map: gardenMap('breaker', 22, 1), transparent: true, depthWrite: false, opacity: .82 });
  foam.renderOrder = 3;
  const put = (o, x, z) => { o.position.set(x, 0, z); g.add(o); };
  // ビーチバレーのコート(16m×8m。ネットは x=COURT の所で、z の向きに張る)
  { const n = new THREE.Group(), L = 8, Wd = 4, NH = 2.35;
    const lm = new THREE.MeshBasicMaterial({ color: 0x2f7fd8 });
    for (const [x, z, w, d] of [[0, -Wd, 2 * L, 0.08], [0, Wd, 2 * L, 0.08], [-L, 0, 0.08, 2 * Wd], [L, 0, 0.08, 2 * Wd]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), lm); m.rotation.x = -Math.PI / 2; m.position.set(x, 0.015, z); n.add(m); }
    for (const z of [-Wd - 0.5, Wd + 0.5]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, NH + 0.1, 8), mat(0xffffff)); p.position.set(0, (NH + 0.1) / 2, z); n.add(p); }
    const nt = canvasTex(512, 64, (c, w, h) => { c.clearRect(0, 0, w, h); c.strokeStyle = '#222'; c.lineWidth = 2; for (let x = 0; x <= w; x += 8) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); } for (let y = 0; y <= h; y += 8) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } c.fillStyle = '#2f7fd8'; c.fillRect(0, 0, w, 8); c.fillRect(0, h - 4, w, 4); });
    const net = new THREE.Mesh(new THREE.PlaneGeometry(2 * Wd + 1, 1.0), new THREE.MeshStandardMaterial({ map: nt, transparent: true, side: THREE.DoubleSide, alphaTest: 0.1 })); net.rotation.y = Math.PI / 2; net.position.y = NH - 0.5; n.add(net);
    for (const z of [-Wd, Wd]) { const an = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.6, 6), mat(0xff3b3b)); an.position.set(0, NH - 0.2, z); n.add(an); }
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 12), mat(0xffd23f)); ball.position.set(1.2, 0.16, Wd + 1.2); n.add(ball); n.userData.ball = ball;
    put(n, COURT[0], COURT[1]); g.userData.court = n; }
  g.add(busStop(-6.5, -19.5));   // 看板は、バスの乗り降りの道からはずした所
  const stage = buildStage(g);
  return { group: g, waveT, foam, stage, ready, seaMotion };
}

// ヒカリのライブのステージ(形は作るときに1回だけ。ライブの間は、ライトの帯を表示して色の明るさを揺らすだけ)
function buildStage(g) {
  const st = new THREE.Group(), W = STAGE_W, D = STAGE_D, H = STAGE_H;
  const deck = new THREE.Mesh(rbox(W, H, D, 0.06), mat(0x3b2f5c)); deck.position.y = H / 2; st.add(deck);
  const top = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.1, D - 0.1), mat(0xf4eefc, { roughness: 0.4 })); top.rotation.x = -Math.PI / 2; top.position.y = H + 0.005; st.add(top);
  const skirtT = canvasTex(512, 64, (c, w, h) => { for (let i = 0; i < 16; i++) { c.fillStyle = i % 2 ? '#ffb3e6' : '#c9a8ff'; c.fillRect(i * w / 16, 0, w / 16, h); } c.fillStyle = 'rgba(255,255,255,.85)'; for (let i = 0; i < 16; i++) { c.beginPath(); c.arc((i + 0.5) * w / 16, h / 2, 6, 0, Math.PI * 2); c.fill(); } });
  const skirt = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshStandardMaterial({ map: skirtT, roughness: 0.8 })); skirt.position.set(0, H / 2, D / 2 + 0.01); st.add(skirt);
  for (let i = 0; i < 3; i++) { const sh = (i + 1) * H / 3, sp = new THREE.Mesh(rbox(1.6, sh, 0.32, 0.03), mat(0xe8dff5)); sp.position.set(0, sh / 2, D / 2 + 0.16 + (2 - i) * 0.32); st.add(sp); }   // 前の階段(まん中)
  // 後ろの壁(看板)
  const signT = canvasTex(1024, 384, (c, w, h) => {
    const gr = c.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#5b3f9e'); gr.addColorStop(0.5, '#c76fc9'); gr.addColorStop(1, '#ff9fc8'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
    c.fillStyle = 'rgba(255,255,255,.18)'; for (let i = 0; i < 60; i++) { const x = (i * 173) % w, y = (i * 97) % h, r = 2 + (i % 5); c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); }
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.shadowColor = 'rgba(80,20,110,.6)'; c.shadowBlur = 14; c.fillStyle = '#fff';
    c.font = '900 120px sans-serif'; c.fillText('かまってチャンク', w / 2, h * 0.44); c.font = '800 54px sans-serif'; c.fillStyle = '#fff4b8'; c.fillText('★ HIKARI LIVE ★', w / 2, h * 0.78); });
  const wall = new THREE.Mesh(rbox(W, 3.4, 0.3, 0.05), mat(0x2b2245)); wall.position.set(0, H + 1.7, -D / 2 + 0.15); st.add(wall);
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.5, (W - 0.5) * 384 / 1024), new THREE.MeshBasicMaterial({ map: signT })); sign.position.set(0, H + 1.85, -D / 2 + 0.31); st.add(sign);
  // やぐら(左右の柱と上のはり)・スピーカー
  for (const sx of [-1, 1]) { const p = new THREE.Mesh(rbox(0.28, 4.6, 0.28, 0.03), mat(0xcfd2da, { metalness: 0.4, roughness: 0.4 })); p.position.set(sx * (W / 2 + 0.2), 2.3, -D / 2 + 0.3); st.add(p);
    const spk = new THREE.Mesh(rbox(0.9, 1.4, 0.7, 0.05), mat(0x222228)); spk.position.set(sx * (W / 2 + 0.85), 0.7, D / 2 - 0.4); st.add(spk);
    for (const yy of [0.45, 1.0]) { const cone = new THREE.Mesh(new THREE.CircleGeometry(yy < 0.5 ? 0.26 : 0.16, 18), mat(0x55555f)); cone.position.set(sx * (W / 2 + 0.85), yy, D / 2 - 0.04); st.add(cone); } }
  const beam = new THREE.Mesh(rbox(W + 0.7, 0.28, 0.28, 0.03), mat(0xcfd2da, { metalness: 0.4, roughness: 0.4 })); beam.position.set(0, 4.6, -D / 2 + 0.3); st.add(beam);
  // ライト(ライブの間だけ出す光の帯。色は決まった4色)
  const lights = [], LC = [0xff7ad9, 0x8fd3ff, 0xfff07a, 0xb38cff];
  for (let i = 0; i < 4; i++) { const x = -W / 2 + 0.9 + i * (W - 1.8) / 3;
    const can = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.3, 10), mat(0x1c1c22)); can.position.set(x, 4.35, -D / 2 + 0.45); can.rotation.x = 0.5; st.add(can);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.9, 4.0, 16, 1, true), new THREE.MeshBasicMaterial({ color: LC[i], transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    cone.position.set(x, 2.55 + H * 0.3, -D / 2 + 1.25); cone.rotation.x = 0.42; cone.visible = false; st.add(cone); lights.push(cone); }
  // 楽屋(ステージの裏の小屋。ドアは+z。ステージの座標からの差)
  { const hx = HUT[0] - STAGE[0], hz = HUT[1] - STAGE[1];
    const body = new THREE.Mesh(rbox(5.2, 2.5, 2.6, 0.08), mat(0xf4e6f6)); body.position.set(hx, 1.25, hz); st.add(body);
    const roof = new THREE.Mesh(rbox(5.9, 0.28, 3.3, 0.08), mat(0xff9fc8)); roof.position.set(hx, 2.64, hz); st.add(roof);
    const door = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 1.75), mat(0x5b3f9e)); door.position.set(HUT_DOOR[0] - STAGE[0], 0.88, hz + 1.31); st.add(door);
    const sg = textSign('楽屋', 'GREEN ROOM', 256, 128); sg.scale.set(1.5, 0.75, 1); sg.position.set(hx - 1.0, 1.55, hz + 1.32); st.add(sg); }
  st.position.set(STAGE[0], 0, STAGE[1]); st.traverse(m => { if (m.isMesh && !m.material.blending) { m.castShadow = true; m.receiveShadow = true; } }); g.add(st);
  return { group: st, lights, sign };
}

function concertCamera(camera,move,live,tx,tz,actorX){
    const wide=live&&(move==='echo'||move==='ripple'||move==='side');
    const side=live&&(move==='sway'||move==='cross'||move==='twist');
    const portrait=camera.aspect<.85;
    const focusX=tx+(actorX-tx)*.81;
    if(wide&&move!=='echo'){
      camera.position.set(tx,7.35,tz+(portrait?19.8:14.5));
      camera.lookAt(tx,1.14,tz+3.49);
    }else if(wide){
      camera.position.set(tx-.35,4.18,tz+(portrait?10.83:11.96));
      camera.lookAt(tx,1.67,tz+2.18);
    }else{
      camera.position.set(tx+(side?2.13:0),2.46,tz+(portrait?4.58:5.82));
      camera.lookAt(focusX,1.944,tz+.2);
    }
}

// Same stage, projection and cuts as the beach concert. Editor units are half scale.
export function studioStage(scene){
  const stage=buildStage(scene);
  stage.group.traverse(o=>{if(o.geometry?.type==='RoundedBoxGeometry')o.geometry=o.geometry.clone();});
  stage.group.position.set(0,-STAGE_H/2,-.1);
  stage.group.scale.setScalar(.5);
  let feed,model;
  return {
    root:stage.group,
    update(renderer,actor,camera,frame,concert){
      if(model!==actor){feed?.release();model=actor;feed=actor&&screenFeed(stage.sign,actor);}
      const {move,time,levels,hook}=frame;
      if(concert){
        concertCamera(camera,move,true,0,0,actor.parent.position.x*2);
        camera.position.multiplyScalar(.5).add(stage.group.position);
        camera.updateMatrixWorld();
      }
      stage.lights.forEach((light,i)=>{
        light.visible=concert;
        light.material.opacity=levels?.[i]??.22;
        light.rotation.z=(i%2?1:-1)*(light.material.opacity-.14)*.71;
      });
      if(concert)feed?.render(renderer,camera,time,hook,true);
    },
    dispose(){feed?.release();}
  };
}

// ================= まとめ =================
export function createPlaces({ scene, hud, wallet, audio, warp, dressing, spectator }) {
  let golf = null, beach = null, cur = null, t = 0, golfNo = 0;
  const shells = [], people = [], guests = [];
  let encore, watching=false;
  let idol = null, live = null, liveDone = false, beachPeople = false, hk = null, prevKey = '', lastHour = null;   // ヒカリ(アイドル衣装)・いまのライブ
  const isAdmin = () => { try { return JSON.parse(localStorage.getItem('cs:core:admin')) === true; } catch (e) { return false; } };
  const speak = en => { try { const u = new SpeechSynthesisUtterance(en); u.lang = 'en-US'; u.rate = 0.9; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) { } };
  const G = (x, z) => [x + GOLF_AT[0], z + GOLF_AT[1]], B = (x, z) => [x + BEACH_AT[0], z + BEACH_AT[1]];
  function ensure(id) {
    if (id === 'golf' && !golf) golf = buildGolf(scene, courseLayout(golfNo));
    if (id === 'beach' && !beach) beach = buildBeach(scene);
    if (id === 'beach' && !beachPeople) { beachPeople = true; spawnPeople(); spawnIdol(); for (let i = 0; i < 8; i++) shells.push(newShell()); }
  }
  // ---- ビーチの住人(水着)。町の住人と同じ形(def・ch)にして、町と同じタップ・ダブルタップ・会話のしくみで扱う ----
  function spawnPeople() {
    SWIMMERS.forEach(([id, file, name, rest, rx, rz, rry], i) => {
      const k = 'paid:' + id;   // 体の設定は glbchar.js の GLB_MODELS だけ
      const ch = useGlb(makeCharacter(LOOKS.mio), k), p = { place: true, def: { id, name }, ch, rest: rest || null, to: null, wait: 2 + Math.random() * 5, speed: 0, talking: false };
      if (rest) { const [x, z] = B(rx, rz); ch.root.position.set(x, SURF[rest] ?? 0, z); ch.root.rotation.y = rry;
        if (rest === 'bench') { ch.pose = 'sit'; ch.seatH = 0.54; } else { ch.pose = 'lie'; ch.lieKind = rest === 'goro' ? 'goro' : 'sleep'; } }
      else { const [x, z] = id === 'hikari' ? B(14, -7) : B(-18 + i * 9, -6 + (i % 2) * 7); ch.root.position.set(x, 0, z); }
      if (id === 'hikari') { p.hk = true; p.sw = ch; p.def.face = 'hikari'; hk = p; hk.st = 'free'; }
      scene.add(ch.root); people.push(p);
    });
  }
  // ---- ヒカリのライブ。ステージの上は決まった位置・向き(正面=+z=客席)。歌は専用の振り付けと時刻表で演じる ----
  let feed;
  function spawnIdol() {
    const ch = useGlb(makeCharacter(LOOKS.mio), 'paid:idol_hikari');
    ch.root.position.set(STAGE[0] + BEACH_AT[0], STAGE_H, STAGE[1] + BEACH_AT[1] + 0.2); ch.root.rotation.y = 0; ch.root.visible = false; scene.add(ch.root);
    idol = { ch };
    encore = createEncore(beach.stage, ch.root.position.x, STAGE_H, ch.root.position.z);
  }
  // ---- ヒカリの一日 ----
  // free(浜を歩く・水着) → toRoom(開始の1時間前から楽屋へ) → room(楽屋の中) → enter(アイドルで楽屋から出てステージへ)
  // → wave1(手をふる) → song(歌う) → wave2(手をふる) → back(楽屋へもどる。道中で話せる) → room2(楽屋の中。入って話せる) → free
  const toW = ([x, z]) => B(x, z);
  const hkOutfit = (idolOn, x, y, z, ry) => {   // 水着 ⇄ アイドル。place があればその場所に出す
    if (!hk || !idol) return; const want = idolOn ? idol.ch : hk.sw, other = idolOn ? hk.sw : idol.ch;
    other.root.visible = false; hk.ch = want; hk.def.face = idolOn ? 'hikari_idol' : 'hikari';
    if (x != null) { want.root.position.set(x, y, z); want.root.rotation.y = ry; }
    want.root.visible = cur === 'beach' && !hk.hidden; want.dancing = false;
  };
  const hkHide = on => { if (!hk) return; hk.hidden = on; hk.ch.root.visible = cur === 'beach' && !on; if (on) { hk.speed = 0; hk.to = null; } };
  function gather(){
    loadEncore();
    audio?.songPreload?.(hk.kind);
    // 町で進行中の予定や会話には触れず、ライブ時だけ同じモデルの客席用の体を使う。
    if(!guests.length)GUESTS.forEach((id,i)=>{
      const mascot=id==='chunkkun', ch=mascot?useChunkkunGlb(makeChunkkun()):useGlb(makeCharacter(LOOKS.mio),id);
      const aud=7+i,[x,z,angle]=AUDIENCE[aud],at=toW([x,z]);
      ch.root.position.set(at[0],0,at[1]);ch.root.rotation.y=angle;
      scene.add(ch.root);guests.push({ch,aud,mascot});
    });
    for(const p of guests){p.ch.root.visible=true;p.ch.root.position.y=0;}
    let n=0;
    for(const p of people){
      if(p.hk||p.volley||p.talking||p.hidden)continue;
      const [ax,az]=AUDIENCE[n],[x,z]=B(ax,az);
      if(p.rest){
        p.resume={rest:p.rest,pose:p.ch.pose,seat:p.ch.seatH,lie:p.ch.lieKind,at:p.ch.root.position.clone(),angle:p.ch.root.rotation.y};
        p.rest=null;p.ch.pose=null;p.ch.lieKind=null;p.ch.seatH=0;p.ch.root.position.y=0;
      }
      p.aud=n++;p.to={x,z};p.wait=0;
    }
  }
  function disperse(){
    watching=false;
    for(const p of guests)p.ch.root.visible=false;
    for(const p of people)if(p.aud!=null){
      p.aud=null;p.to=null;p.wait=2+Math.random()*4;
      if(p.resume){
        const r=p.resume;p.rest=r.rest;p.ch.pose=r.pose;p.ch.seatH=r.seat;p.ch.lieKind=r.lie;
        p.ch.root.position.copy(r.at);p.ch.root.rotation.y=r.angle;p.resume=null;
      }
    }
  }
  function lightsOn(on) { beach?.stage.lights.forEach(l => { l.visible = on; }); }
  function hkWalk(dt, path, speed) {   // path を順に歩く。つくと true
    const P = hk.ch.root.position, [tx, tz] = toW(path[hk.wi]), dx = tx - P.x, dz = tz - P.z, d = Math.hypot(dx, dz);
    if (d < 0.25) { hk.wi++; hk.speed = 0; return hk.wi >= path.length; }
    hk.speed = speed; P.x += dx / d * speed * dt; P.z += dz / d * speed * dt;
    const lx = P.x - BEACH_AT[0], lz = P.z - BEACH_AT[1]; P.y = Math.abs(lx - STAGE[0]) < 1.2 && lz < -8.2 && lz > -13 ? stairY(lz) : 0;
    const a = Math.atan2(dx, dz); let r = hk.ch.root.rotation.y; r += Math.atan2(Math.sin(a - r), Math.cos(a - r)) * Math.min(1, dt * 8); hk.ch.root.rotation.y = r;
    return false;
  }
  function beginEntrance(kind) {   // 時間になった: アイドルの格好で、楽屋のドアから出てくる
    hk.kind = kind; liveDone = true; hkHide(false); const [x, z] = toW(HUT_DOOR); hkOutfit(true, x, 0, z, 0); hk.st = 'enter'; hk.wi = 1; hk.t = 0; gather();
    hud.toast(kind === 'long' ? '🎤 ヒカリのフルライブがはじまるよ! ステージへ!' : '🎤 ヒカリのミニライブがはじまるよ!');
  }
  function quickShow(kind) {   // すぐ始める(予告の「見る」・運営のテスト): ステージの上で手をふってから歌う
    if (!hk || !idol || cur !== 'beach' || live || ['enter', 'wave1', 'song', 'wave2'].includes(hk.st)) return;
    watching = true;
    hk.kind = kind; liveDone = true; hkHide(false); const [x, z] = B(STAGE[0], STAGE[1] + 0.2); hkOutfit(true, x, STAGE_H, z, 0); hk.st = 'wave1'; hk.t = 0; hk.waved = false; gather(); lightsOn(true);
  }
  function startSong(kind) {
    live = { kind, t: 0, dur: kind === 'long' ? 234 : 61.665, pending:true,walkDt:.016 }; hk.st = 'song';
    const me = live; Promise.resolve(audio?.song?.(kind, () => { if (live === me) endSong(); })).then(d => { if(live===me){me.pending=false;if(d)me.dur=d;} }).catch(()=>{me.pending=false;});
  }
  function endSong() {   // 歌がおわった: 手をふる
    if (!live) return; live = null; try { audio?.songStop?.(); } catch (e) { } encore.stop();
    const [x,z]=B(STAGE[0],STAGE[1]+.2);
    idol.ch.root.position.set(x,STAGE_H,z);idol.ch.root.rotation.y=0;
    hk.st = 'wave2'; hk.t = 0; hk.waved = false;
  }
  function abortShow() {   // 場所をはなれる・とめる: ぜんぶ元にもどす(水着で浜に)
    live = null; try { audio?.songStop?.(); } catch (e) { } encore?.stop(); lightsOn(false); disperse();
    if (idol) { idol.ch.dancing = false; idol.ch.root.visible = false; }
    if (hk) { hk.st = 'free'; hk.hidden = false; hk.ch = hk.sw; hk.def.face = 'hikari'; hk.talking = false; }
  }
  function stepHk(dt, hour) {
    if (!hk || !idol) return;
    const s = slotNow(hour), kind = hour == null ? null : liveKindAt(hour);
    if (!kind) liveDone = false;
    const st = hk.st;
    if (st === 'free') {
      if (kind && !liveDone) { beginEntrance(kind); return; }
      if (kind && liveDone) { hkHide(true); hk.st = 'room2'; return; }   // 歌のあとに来た: ヒカリは楽屋にいる
      if (s != null && hour < s) { hk.st = 'toRoom'; hk.to = null; hk.wi = 0; hk.speed = 0; }
      return;   // ふつうに歩くのは stepPeople
    }
    if (hk.talking && (st === 'toRoom' || st === 'back')) { hk.speed = 0; hk.ch.update(dt, 0); return; }
    if (st === 'toRoom') {
      if (kind && !liveDone) { beginEntrance(kind); return; }
      if (hkWalk(dt, ROOM_WAY, 1.7)) { hkHide(true); hk.st = 'room'; } else hk.ch.update(dt, hk.speed);
    } else if (st === 'room') {
      if (kind && !liveDone) { beginEntrance(kind); return; }
      if (s == null) { const [x, z] = toW(HUT_DOOR); hkHide(false); hkOutfit(false, x, 0, z + 0.8, 0); hk.st = 'free'; hk.wait = 1; }
    } else if (st === 'enter') {
      if (hkWalk(dt, WAY_IN, 1.9)) { hk.st = 'wave1'; hk.t = 0; hk.waved = false; hk.ch.root.rotation.y = 0; lightsOn(true); hk.ch.update(dt, 0); } else hk.ch.update(dt, hk.speed);
    } else if (st === 'wave1') {
      if (!hk.waved) { hk.waved = true; hk.ch.wave?.(); } hk.t += dt; hk.ch.root.rotation.y = 0; hk.ch.update(dt, 0);
      if (hk.t > 3.6) startSong(hk.kind);
    } else if (st === 'wave2') {
      if (!hk.waved) { hk.waved = true; hk.ch.wave?.(); } hk.t += dt; hk.ch.root.rotation.y = 0; hk.ch.update(dt, 0);
      if (hk.t > 3.6) { encore?.stop(); lightsOn(false); disperse(); hk.st = 'back'; hk.wi = 0; }
    } else if (st === 'back') {
      if (hkWalk(dt, WAY_OUT, 1.6)) { hkHide(true); hk.st = 'room2'; } else hk.ch.update(dt, hk.speed);
    } else if (st === 'room2') {
      if (s == null) { const [x, z] = toW(HUT_DOOR); hkHide(false); hkOutfit(false, x, 0, z + 0.8, 0); hk.st = 'free'; hk.wait = 1; }
    }
  }
  function stepLive(dt, hour) {
    lastHour = hour; stepHk(dt, hour);
    if(hk && ['enter','wave1','wave2'].includes(hk.st))encore.sing(idol.ch);
    for(const guest of guests)if(guest.ch.root.visible)guest.ch.update(dt,0);
    // 予告(開始の10分前。ビーチにいる間だけ。「見る」でステージの前へ飛んで、すぐ始まる)
    if (hour != null && !live && hk && ['free', 'toRoom', 'room'].includes(hk.st)) for (const [sl] of LIVE_SLOTS) {
      const key = dayKey() + '-' + sl;
      if (hour >= sl - PREVIEW_H && hour < sl && prevKey !== key && !hud.busy) {
        prevKey = key; const kd = slotKind(sl);
        hud.dialog({ name: '🎤 ヒカリのライブ', text: `もうすぐ ヒカリの${kd === 'long' ? 'フルライブ' : 'ミニライブ'}がはじまるよ!\nステージの前で、見る?`, choices: [{ label: '👀 見る', fn: () => { try { hud.closeDialog?.(); } catch (e) { } const [x, z] = B(STAGE[0], STAGE[1] + STAGE_D / 2 + 3.4); warp && warp(x, z, Math.PI); quickShow(kd); } }, { label: 'あとで', fn: () => { try { hud.closeDialog?.(); } catch (e) { } } }] });
      }
    }
    if (!live) return;
    // 実際の再生ヘッドを優先。読み込み待ちと一時停止の間は先へ進めない。
    if(live.pending){idol.ch.update(dt,0);encore.sing(idol.ch);return;}
    const before=live.t;
    live.t=audio?.songPosition?.() ?? (live.t+dt);
    live.walkDt=Math.max(dt,live.t-before);
    if(live.t>=live.dur+.25){endSong();return;}
    encore.play(idol.ch,live,people,guests,spectator?.());
  }
  // 「見る」から入ったときのカメラ。操作があれば即座に町のカメラに戻す。
  function showCamera(camera,cancel){
    if(cancel||!idol||cur!=='beach')watching=false;
    if(!watching)return;
    const move=encore.move(),tx=BEACH_AT[0]+STAGE[0],tz=BEACH_AT[1]+STAGE[1];
    concertCamera(camera,move,live,tx,tz,idol.ch.root.position.x);
    camera.updateMatrixWorld();
  }
  function stepPeople(dt) {
    for (const p of people) {
      const P = p.ch.root.position;
      if (p.volley) continue;   // ビーチバレー中(volley.js が動かす)
      if (p.hk && hk.st !== 'free') continue;   // ヒカリのライブの動きは stepHk
      if(p.aud!=null&&!p.to&&!p.talking){
        p.ch.root.rotation.y=AUDIENCE[p.aud][2];p.ch.lookAt=null;
      }
      if (p.rest || p.talking) { p.speed = 0; p.ch.update(dt, 0); continue; }
      if (!p.to) { p.wait -= dt; if (p.wait <= 0) { const [x, z] = B(WALK_A.x0 + Math.random() * (WALK_A.x1 - WALK_A.x0), WALK_A.z0 + Math.random() * (WALK_A.z1 - WALK_A.z0)); p.to = { x, z }; } }
      if (p.to) { const dx = p.to.x - P.x, dz = p.to.z - P.z, d = Math.hypot(dx, dz);
        if (d < 0.3) { if(p.aud!=null){P.x=p.to.x;P.z=p.to.z;} p.to = null; p.wait = p.called ? 25 : 4 + Math.random() * 9; p.called = false; p.speed = 0; if (p.aud != null) { p.wait = 1e9; p.ch.root.rotation.y = AUDIENCE[p.aud][2]; } }
        else { p.speed = p.aud!=null ? 3.84 : 1.3;
          const dist=Math.min(d,p.speed*(p.aud!=null && live ? live.walkDt : dt));
          P.x += dx / d * dist; P.z += dz / d * dist; const a = Math.atan2(dx, dz); let r = p.ch.root.rotation.y; r += Math.atan2(Math.sin(a - r), Math.cos(a - r)) * Math.min(1, dt * 6); p.ch.root.rotation.y = r; } }
      p.ch.update(dt, p.speed);
    }
  }
  // ---- 貝ひろい(拾うと、海のチャンクが1つ聞ける。1日20個までコイン) ----
  function newShell() {
    const [x, z] = B(-26 + Math.random() * 52, 4 + Math.random() * 5), kind = Math.floor(Math.random() * 3);
    const m = kind === 0 ? new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.22, 7), mat([0xfff0e0, 0xffd0dc, 0xf5e3c0][Math.floor(Math.random() * 3)])) : kind === 1 ? new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), mat(0xffe4ec)) : new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), mat(0x8fe0d0, { transparent: true, opacity: 0.8 }));
    if (kind === 0) m.rotation.z = Math.PI / 2; m.position.set(x, 0.07, z); m.visible = cur === 'beach'; scene.add(m);
    return { m, x, z };
  }
  const dayKey = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
  function pickShell(s) {
    const i = shells.indexOf(s); if (i < 0) return; scene.remove(s.m); shells.splice(i, 1); setTimeout(() => { if (beach) shells.push(newShell()); }, 20000);
    let st = { d: '', n: 0 }; try { st = JSON.parse(localStorage.getItem('town:beach:shell')) || st; } catch (e) { } if (st.d !== dayKey()) st = { d: dayKey(), n: 0 };
    st.n++; try { localStorage.setItem('town:beach:shell', JSON.stringify(st)); } catch (e) { }
    const coin = st.n <= 20 ? 2 : 0; if (coin) try { wallet?.add?.(coin, 'beach'); } catch (e) { }
    const [en, ja] = BEACH_CHUNKS[Math.floor(Math.random() * BEACH_CHUNKS.length)];
    audio?.play?.('coin'); speak(en);
    const show = () => hud.dialog({ name: '🐚 貝がらを ひろった', text: `「${en}」\n${ja}${coin ? `\n🪙 +${coin}` : ''}`, choices: [{ label: '🔊 もう一回', fn: () => { speak(en); show(); } }] }); show();
  }
  return {
    get cur() { return cur; },
    resetFans:()=>encore?.resetFans(),showCamera,
    npcs: () => (cur === 'beach' ? people.filter(p => !p.volley && !p.hidden && !(p.hk && !['free', 'back'].includes(p.st))) : []),
    court: () => B(COURT[0], COURT[1]),
    swimmers: () => people.filter(p => !p.hk || p.st === 'free'),
    screen(renderer, camera, lite) {
      if (!live || live.pending || cur !== 'beach' || !idol?.ch.glb) {
        if (feed) { feed.release(); feed = null; }
        return;
      }
      feed ||= screenFeed(beach.stage.sign, idol.ch.root);
      feed.render(renderer, camera, live.t, encore.chorus(), lite);
    },
    disposeScreen() { feed?.release(); feed = null; },
    courtBall: on => { const b = beach?.group.userData.court?.userData.ball; if (b) b.visible = on; },
    occluders: () => (cur === 'beach' && beach ? [beach.group] : cur === 'golf' && golf ? [golf.group] : []),   // 会話のカメラをさえぎる物(パラソル・海の家など)
    // 行く前の準備(読み込みのバーの間に、場所を作って、体をぜんぶ読み終える)。onProg(0〜1)
    async prepare(id, onProg) {
      ensure(id); onProg && onProg(0.15);
      if (id === 'beach') {
        try { audio?.songPreload?.('short'); } catch (e) { }
        const ps = [...people, ...(idol ? [idol] : [])].map(p => p.ch.glbReady || Promise.resolve()); ps.push(beach.ready,loadEncore()); let n = 0;
        await Promise.all(ps.map(q => Promise.resolve(q).catch(() => { }).then(() => { n++; onProg && onProg(0.15 + 0.8 * n / ps.length); })));
      }
      onProg && onProg(1);
    },
    roadAt() { return B(0, -22); },   // ビーチの道路(バスがとまる所)の中心
    enter(id) {   // 行った先の、はじめに立つ所 [x, z, 向き]
      ensure(id); cur = id;
      if (golf) golf.group.visible = id === 'golf';
      if (beach) { beach.group.visible = id === 'beach'; people.forEach(p => { p.ch.root.visible = id === 'beach' && !p.hidden; }); if (idol && !(hk && hk.ch === idol.ch)) idol.ch.root.visible = false; shells.forEach(s => { s.m.visible = id === 'beach'; }); }
      return id === 'golf' ? [...G(CLUB[0] - 2, CLUB[1] - 4), Math.PI / 2] : [...B(0, -17), 0];
    },
    leave() { abortShow(); cur = null; if (golf) golf.group.visible = false; if (beach) { beach.group.visible = false; people.forEach(p => { p.ch.root.visible = false; }); shells.forEach(s => { s.m.visible = false; }); } },
    clubhouse: () => [...G(CLUB[0] - 2, CLUB[1] - 4), Math.PI / 2],
    golfCourse: set => golfCourse(golf.Lo, set, golf.map),
    golfNow: () => ({ no: golfNo, name: golf ? golf.Lo.name : Lo0.name, code: golf?.Lo.code || '' }),
    setGolfCourse(no) {   // コースを選びなおす(地面・木・池を作りなおす。クラブハウスは同じ所)
      if (golf && golfNo === no) return;
      golfNo = no;
      if (golf) { const vis = golf.group.visible; scene.remove(golf.group); golf.group.traverse(o => { o.geometry?.dispose(); const ms = Array.isArray(o.material) ? o.material : o.material ? [o.material] : []; ms.forEach(m => { m.map?.dispose(); m.dispose(); }); }); golf = buildGolf(scene, courseLayout(no)); golf.group.visible = vis; }
    },
    // 歩ける範囲(と、ゴルフ場の木の幹)
    clamp(x, z, rad = 0.32) {
      if (cur === 'golf') {
        let lx = x - GOLF_AT[0], lz = z - GOLF_AT[1];
        for (const t of golf.Lo.trees) { if (Math.abs(lx - t[0]) > 1.2 || Math.abs(lz - t[1]) > 1.2) continue; const dx = lx - t[0], dz = lz - t[1], d = Math.hypot(dx, dz), m = 0.4 + rad; if (d < m && d > 1e-4) { lx = t[0] + dx / d * m; lz = t[1] + dz / d * m; } }
        { const hx = CLUB[0] + 10, hz = CLUB[1]; if (lx > hx - 6 - rad && lx < hx + 6 + rad && lz > hz - 8 - rad && lz < hz + 8 + rad) lx = hx - 6 - rad; }
        const LB = golf.Lo.bounds;
        return [Math.max(LB.x0 + 3, Math.min(LB.x1 - 3, lx)) + GOLF_AT[0], Math.max(LB.z0 + 3, Math.min(LB.z1 - 3, lz)) + GOLF_AT[1]];
      }
      let lx = Math.max(BB.x0, Math.min(BB.x1, x - BEACH_AT[0])), lz = Math.max(BB.z0, Math.min(BB.z1, z - BEACH_AT[1]));
      { const x0 = STAGE[0] - STAGE_W / 2 - 1.35 - rad, x1 = STAGE[0] + STAGE_W / 2 + 1.35 + rad, z0 = STAGE[1] - STAGE_D / 2 - rad, z1 = STAGE[1] + STAGE_D / 2 + 1.0 + rad;   // ステージ(スピーカー・階段ふくむ)
        if (lx > x0 && lx < x1 && lz > z0 && lz < z1) { const m = [lx - x0, x1 - lx, lz - z0, z1 - lz], k = m.indexOf(Math.min(...m)); if (k === 0) lx = x0; else if (k === 1) lx = x1; else if (k === 2) lz = z0; else lz = z1; } }
      { const x0 = HUT[0] - 2.6 - rad, x1 = HUT[0] + 2.6 + rad, z0 = HUT[1] - 1.3 - rad, z1 = HUT[1] + 1.3 + rad;   // 楽屋
        if (lx > x0 && lx < x1 && lz > z0 && lz < z1) { const m = [lx - x0, x1 - lx, lz - z0, z1 - lz], k = m.indexOf(Math.min(...m)); if (k === 0) lx = x0; else if (k === 1) lx = x1; else if (k === 2) lz = z0; else lz = z1; } }
      { const hx = -24, hz = -14.5; if (lx > hx - 4 - rad && lx < hx + 4 + rad && lz > hz - 2.3 - rad && lz < hz + 2.3 + rad) lz = hz + 2.3 + rad; }   // 海の家
      return [lx + BEACH_AT[0], lz + BEACH_AT[1]];
    },
    // 近くでできること(町の「話す」ボタンと同じしくみ。住人は町と同じ npc として出す)
    interact(px, pz) {
      if (cur === 'golf') { const [x, z] = G(CLUB[0] + 2, CLUB[1]), [bx, bz] = G(CLUB[0] + 4, CLUB[1] - 9); return [{ kind: 'place', act: 'golf', label: '⛳ ラウンドを始める', x, z, r: 4 }, { kind: 'place', act: 'exit', label: '🏠 町へもどる', x: bx, z: bz, r: 2.6 }]; }
      if (cur === 'beach') { const [bx, bz] = B(-6.5, -19.5), out = [{ kind: 'place', act: 'exit', label: '🏠 町へもどる', x: bx, z: bz, r: 2.6 }];
        for (const p of people) if (p.ch.root.visible && !(p.hk && !['free', 'back'].includes(p.st))) out.push({ kind: 'npc', ref: p, label: `${p.def.name}と話す`, x: p.ch.root.position.x, z: p.ch.root.position.z, r: 2.3 });
        if (hk && hk.st === 'room2') { const [dx, dz] = toW(HUT_DOOR); out.push({ kind: 'place', act: 'dressing', label: '🚪 楽屋に入る(ヒカリと話す)', x: dx, z: dz, r: 2.4 }); }
        for (const s of shells) out.push({ kind: 'place', act: 'shell', ref: s, label: '🐚 ひろう', x: s.x, z: s.z, r: 1.5 });
        { const [sx, sz] = B(STAGE[0], STAGE[1] + STAGE_D / 2 + 2.2);   // ステージの前
          if (!live) out.push({ kind: 'place', act: 'liveInfo', label: '🎤 ライブの時間', x: sx, z: sz, r: 3 });
          if (isAdmin()) out.push(live ? { kind: 'place', act: 'liveStop', label: '⏹ (運営) ライブをとめる', x: sx, z: sz, r: 3 } : { kind: 'place', act: 'liveTest', label: '🎤 (運営) ライブをはじめる', x: sx, z: sz, r: 3 }); }
        if (px != null) { const [cx, cz] = B(COURT[0], COURT[1]); if (Math.abs(px - cx) < 9.5 && Math.abs(pz - cz) < 5.5) out.push({ kind: 'place', act: 'volley', label: '🏐 ビーチバレー', x: px, z: pz, r: 1 }); }   // コートの中・ネットの近くに入ったら
        return out; }
      return [];
    },
    // 話す(町の住人と同じく、相手はこちらを向く。休んでいる人は休んだまま)
    talk(p, mx, mz) {
      const T = p.hk ? (p.st === 'back' ? HK_TALK_AFTER : HK_TALK) : BEACH_TALK, [ja, en] = T[Math.floor(Math.random() * T.length)];
      if (!p.rest) { p.to = null; p.ch.root.rotation.y = Math.atan2(mx - p.ch.root.position.x, mz - p.ch.root.position.z); }
      p.talking = true; clearTimeout(p.tk); p.tk = setTimeout(() => { p.talking = false; }, 9000); speak(en);
      const show = () => hud.dialog({ name: p.def.name, face: p.def.face, text: `${ja}\n「${en}」`, choices: [{ label: '🔊 英語をもう一回', fn: () => { speak(en); show(); } }] }); show();
    },
    act(f) {
      if (f.act === 'shell') pickShell(f.ref);
      else if (f.act === 'liveInfo') hud.dialog({ name: '🎤 ヒカリのライブ', text: 'ミニライブは 毎日 12時 と 18時。\n日曜日の 18時 は、フルライブ!\n「かまってチャンク」を歌うよ。' });
      else if (f.act === 'liveTest') { if (isAdmin()) { hud.dialog({ name: '🎤 (運営) ライブ', text: 'どちらを流す?', choices: [{ label: 'ミニ(short)', fn: () => { hud.closeDialog?.(); quickShow('short'); } }, { label: 'フル(long)', fn: () => { hud.closeDialog?.(); quickShow('long'); } }] }); } }
      else if (f.act === 'liveStop') { abortShow(); const [x, z] = B(STAGE[0] + 3, STAGE[1] + 6); if (hk) { hkOutfit(false, x, 0, z, 0); hk.wait = 1; } }
      else if (f.act === 'dressing') { if (dressing) dressing(); }
    },
    debug: () => ({ hk: hk && { st: hk.st, hidden: !!hk.hidden, vis: hk.ch.root.visible, face: hk.def.face, x: +(hk.ch.root.position.x - BEACH_AT[0]).toFixed(1), y: +hk.ch.root.position.y.toFixed(2), z: +(hk.ch.root.position.z - BEACH_AT[1]).toFixed(1), idolVis: idol && idol.ch.root.visible, swimVis: hk.sw.root.visible }, live: live && { t: +live.t.toFixed(1), dur: live.dur, ...encore.info() }, lights: !!beach?.stage.lights[0].visible, aud: people.filter(p => p.aud != null).length+guests.filter(p=>p.ch.root.visible).length }),
    // ビーチで呼べる人(水着の住人。いまバレー・ライブ中などで手がはなせない人は呼べない)
    callable: () => (cur === 'beach' ? people.filter(p => !p.hidden && !p.volley && !p.talking && !(p.hk && hk.st !== 'free')).map(p => ({ id: p.def.id, name: p.def.name })) : []),
    callTo(id, x, z) {   // 呼ばれた人は、浜を歩いて目の前まで来て、しばらく待つ
      const p = people.find(q => q.def.id === id); if (!p || cur !== 'beach') return false;
      if (p.rest) { p.rest = null; p.ch.pose = null; p.ch.seatH = 0; p.ch.lieKind = null; p.ch.root.position.y = 0; }
      if (p.aud != null) {p.aud = null;p.resume=null;}
      p.to = { x, z }; p.called = true; return true;
    },
    skipSong: () => { if (live) endSong(); },
    live: () => (live ? { kind: live.kind, t: +live.t.toFixed(1), dur: live.dur } : null),   // 確認用
    // 物語(ヒカリの話)で、ビーチとステージを見せる(浜の住人は読まない)。lights: ステージのライト
    storyBeach(on, lights = false) {
      if (on && !beach) beach = buildBeach(scene);
      if (!beach) return; beach.group.visible = on || cur === 'beach';
      beach.stage.lights.forEach((l, i) => { l.visible = on && lights; l.material.opacity = 0.22; });
    },
    update(dt, hour) {
      if (!cur) return; t += dt;
      if (cur === 'beach' && beach) {   // 波は、模様を流す・泡の帯を寄せては返すだけ
        beach.seaMotion.update(dt);
        beach.waveT.offset.set((t * 0.004) % 1, (t * 0.012) % 1);
        beach.foam.position.z = SHORE + Math.sin(t * 0.7) * 0.42; beach.foam.material.opacity = 0.81 + 0.16 * Math.sin(t * 0.7 + 1);
        stepPeople(dt); stepLive(dt, hour);
      }
    },
    fog(f) { if (!cur || !f) return; f.near = cur === 'golf' ? 150 : 120; f.far = 380; },
  };
}
