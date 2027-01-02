import * as THREE from 'three';
import { rbox, canvasTexture, gardenMap } from './kit.js';
import COURSE_HOSHIMIYA from './golf_data/hoshimiya.json';
import GOLF_COURSES from './golf_data/courses.json';
import { segDist, inEll, inWater, SIGNATURE, layoutCourse, shiftLayout } from './golf_courses.js';
import { GOLF_AT, rnd, mat, canvasTex, textSign, busStop } from './places.js';
export { CLUB, Lo0, buildGolf, courseLayout, golfCourse };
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
