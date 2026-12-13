// 町のねこ(細身でしなやかな体つき)を作る道具。形はここで前もって作り、wildlife.glb の猫の部品と差しかえる
//   node tools/gen_cat.mjs  →  /tmp/cat_parts.json  →  python3 tools/put_cat.py
// 動く支点は ambient.js と同じ: 頭(0.232,0.423)・しっぽ(-0.235,0.29)・脚(前 x0.164 / 後ろ x-0.17, 高さ0.23, z±0.078)。猫は +x を向く
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import fs from 'fs';

const COATS = {
  Black: { fur: 0x35313d, belly: 0x3b3744, ear: 0xc98593, nose: 0xc96f80, stripe: null },
  White: { fur: 0xf1eee8, belly: 0xf7f5f1, ear: 0xf2b3bd, nose: 0xee9aa6, stripe: null },
  '': { fur: 0xe2a066, belly: 0xf5dfbd, ear: 0xf0b0a8, nose: 0xd98078, stripe: 0xb4672e },   // トラ(茶トラ)
};
const lin = hex => { const c = new THREE.Color(hex); return [c.r, c.g, c.b]; };
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

// 形を作る道具
function paint(g, fn) {   // 頂点ごとに色を決める(fn(x,y,z) → [r,g,b])
  const p = g.attributes.position, c = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) c.set(fn(p.getX(i), p.getY(i), p.getZ(i), i), i * 3);
  g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g;
}
function ellipsoid(c, r, ws = 24, hs = 16) {
  const g = new THREE.SphereGeometry(1, ws, hs); g.scale(...r); g.translate(...c); return g;
}
// 曲線にそって太さの変わる管(両端はまるく閉じる)。sq=横の太さの割合
function loft(pts, radii, { seg = 48, rad = 20, sq = 1, cap = [true, true] } = {}) {
  const curve = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)), false, 'centripetal');
  const R = t => { const n = radii.length - 1, k = Math.min(n - 1, Math.floor(t * n)), f = t * n - k; const a = radii[k], b = radii[k + 1]; return a + (b - a) * (f * f * (3 - 2 * f)); };
  const up = new THREE.Vector3(0, 1, 0);
  const frame = tan => { const nx = new THREE.Vector3(0, 0, 1).addScaledVector(tan, -tan.z); if (nx.lengthSq() < 1e-6) nx.crossVectors(tan, up); nx.normalize(); return [nx, new THREE.Vector3().crossVectors(nx, tan).normalize()]; };   // 横=いつもz寄り(輪がねじれないように)
  const rings = [];   // [中心, 半径, 接線]
  for (let i = 0; i <= seg; i++) { const t = i / seg; rings.push([curve.getPointAt(t), R(t), curve.getTangentAt(t)]); }
  const D = 7;   // 端は、管を丸くすぼめて閉じる(玉をつけると境目が見える)
  if (cap[0]) { const [p, r, t] = rings[0]; for (let k = 1; k <= D; k++) { const a = k / D * Math.PI / 2; rings.unshift([p.clone().addScaledVector(t, -r * Math.sin(a)), Math.max(1e-5, r * Math.cos(a)), t]); } }
  if (cap[1]) { const [p, r, t] = rings[rings.length - 1]; for (let k = 1; k <= D; k++) { const a = k / D * Math.PI / 2; rings.push([p.clone().addScaledVector(t, r * Math.sin(a)), Math.max(1e-5, r * Math.cos(a)), t]); } }
  const pos = [], idx = [];
  for (const [p, r, tan] of rings) {
    const [nx, ny] = frame(tan);
    for (let j = 0; j < rad; j++) {
      const a = j / rad * Math.PI * 2, cy = Math.cos(a) * r, cz = Math.sin(a) * r * sq;
      pos.push(p.x + ny.x * cy + nx.x * cz, p.y + ny.y * cy + nx.y * cz, p.z + ny.z * cy + nx.z * cz);
    }
  }
  for (let i = 0; i < rings.length - 1; i++) for (let j = 0; j < rad; j++) {
    const a = i * rad + j, b = i * rad + (j + 1) % rad, c = a + rad, d = b + rad;
    idx.push(a, c, b, b, c, d);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
  return [g];
}
function cone(base, h, r, { tilt = 0, yaw = 0, flat = 0.45, seg = 14 } = {}) {   // 耳: つぶした円すい
  const g = new THREE.ConeGeometry(r, h, seg, 3); g.translate(0, h / 2, 0); g.scale(1, 1, flat);
  g.rotateY(Math.PI / 2); g.rotateX(tilt); g.rotateY(yaw); g.translate(...base); return g;
}
function finish(list, colorFn) {   // ばらばらの形を、部品ごとになめらかにしてから1つにまとめ、色をつける
  const gs = list.flat().map(g => { if (g.attributes.uv) g.deleteAttribute('uv'); if (g.attributes.normal) g.deleteAttribute('normal'); const m = mergeVerts(g.index ? g.toNonIndexed() : g); m.computeVertexNormals(); return m; });
  return paint(mergeGeometries(gs, false), colorFn);
}
function smooth(list, colorFn) {   // 同じ所の頂点をつないで、なめらかな影にする
  const gs = list.flat().map(g => { if (g.attributes.uv) g.deleteAttribute('uv'); if (g.attributes.normal) g.deleteAttribute('normal'); return g.index ? g : g; });
  let m = mergeGeometries(gs.map(g => g.index ? g.toNonIndexed() : g), false);
  m = mergeVerts(m); m.computeVertexNormals();
  return paint(m, colorFn);
}
function mergeVerts(g, tol = 1e-4) {
  const p = g.attributes.position, map = new Map(), verts = [], idx = [];
  for (let i = 0; i < p.count; i++) {
    const k = Math.round(p.getX(i) / tol) + ',' + Math.round(p.getY(i) / tol) + ',' + Math.round(p.getZ(i) / tol);
    let v = map.get(k); if (v === undefined) { v = verts.length / 3; verts.push(p.getX(i), p.getY(i), p.getZ(i)); map.set(k, v); }
    idx.push(v);
  }
  const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3)); o.setIndex(idx); return o;
}

// ---- 部品(ねこの向き=+x)----
const HEAD = [0.262, 0.452, 0];
function body(C) {
  const spine = [[-0.212, 0.254, 0], [-0.135, 0.256, 0], [-0.04, 0.248, 0], [0.06, 0.253, 0], [0.15, 0.278, 0], [0.205, 0.338, 0], [0.232, 0.405, 0]];   // 脚の付け根(高さ0.23)が体の中に入る高さ
  const radii = [0.07, 0.08, 0.068, 0.076, 0.082, 0.056, 0.044];
  const fur = lin(C.fur), belly = lin(C.belly), st = C.stripe && lin(C.stripe);
  const furParts = loft(spine, radii, { seg: 44, rad: 20, sq: 0.94 });
  const g = smooth(furParts, (x, y, z) => {
    let c = fur;
    if (y < 0.23 && x > -0.12) c = mix(fur, belly, Math.min(1, (0.23 - y) / 0.03) * (C.stripe ? 1 : 0.35));   // おなか側は少し明るく
    if (x > 0.15 && y < 0.32 && Math.abs(z) < 0.04) c = mix(c, belly, C.stripe ? 0.9 : 0.25);   // 胸
    if (st && y > 0.25) { const s = Math.sin(x * 55 + Math.abs(z) * 8); if (s > 0.45) c = mix(c, st, 0.85); }   // しま
    return c;
  });
  // 首輪と鈴(体につける)
  const collar = new THREE.TorusGeometry(0.05, 0.0055, 8, 32); collar.scale(1, 1, 0.86); collar.rotateY(Math.PI / 2); collar.rotateZ(1.1); collar.translate(0.216, 0.368, 0);   // 首の向き(前上がり)に合わせる
  const bell = ellipsoid([0.262, 0.33, 0], [0.012, 0.012, 0.012], 14, 10);
  const ring = new THREE.TorusGeometry(0.005, 0.0018, 6, 12); ring.translate(0.262, 0.342, 0);
  const deco = finish([collar], () => lin(0xc8343c));
  const gold = finish([bell, ring], () => lin(0xe7b43a));
  return mergeGeometries([g, deco, gold].map(x => x.index ? x.toNonIndexed() : x), false);
}
function face(C) {   // 頭(頭の形・ほお・耳)
  const fur = lin(C.fur), belly = lin(C.belly), st = C.stripe && lin(C.stripe);
  const skull = ellipsoid(HEAD, [0.074, 0.066, 0.071], 26, 18);
  const cheek = ellipsoid([0.285, 0.43, 0], [0.052, 0.044, 0.066], 28, 18);
  const muzzle = ellipsoid([0.323, 0.424, 0], [0.031, 0.027, 0.037], 24, 16);
  const chin = ellipsoid([0.3, 0.405, 0], [0.026, 0.018, 0.024], 16, 10);
  const ears = [1, -1].map(s => cone([0.244, 0.505, s * 0.042], 0.084, 0.035, { tilt: s * 0.32, yaw: s * 0.25 - 0.08, flat: 0.42 }));
  return smooth([skull, cheek, muzzle, chin, ...ears], (x, y, z) => {
    let c = fur;
    if (x > 0.3 && y < 0.44) c = mix(fur, belly, C.stripe ? 0.85 : 0.2);   // 口もと
    if (st && y > 0.475 && x < 0.3 && x > 0.2) { const s = Math.sin(z * 120); if (Math.abs(z) < 0.045 && s > 0.35) c = mix(c, st, 0.85); }   // ひたいのしま
    return c;
  });
}
function details(C) {   // 耳の内側・鼻・口・ひげ
  const ear = lin(C.ear), nose = lin(C.nose), dark = lin(0x2a2228), whisk = lin(C.fur === 0xf1eee8 ? 0xb9b4ae : 0xe8e4de);
  const inner = [1, -1].map(s => cone([0.249, 0.51, s * 0.042], 0.068, 0.025, { tilt: s * 0.32, yaw: s * 0.25 - 0.08, flat: 0.25 }).translate(0.008, 0, 0));
  const nz = ellipsoid([0.352, 0.433, 0], [0.008, 0.007, 0.011], 14, 10);
  const mouth = [1, -1].map(s => loft([[0.351, 0.422, 0], [0.35, 0.415, s * 0.006], [0.345, 0.413, s * 0.014]], [0.0018, 0.0018, 0.0016], { seg: 10, rad: 6 }));
  const wh = [];
  for (const s of [1, -1]) for (const [dy, out] of [[0.006, 0.0], [0, 0.01], [-0.006, 0.018]]) {
    wh.push(loft([[0.336, 0.424 + dy, s * 0.026], [0.322, 0.427 + dy * 1.6, s * 0.07], [0.305, 0.43 + dy * 2.2 - out * 0.3, s * (0.115 + out)]], [0.0015, 0.0012, 0.0008], { seg: 8, rad: 4, cap: [false, false] }));
  }
  return mergeGeometries([finish(inner, () => ear), finish([nz], () => nose), finish(mouth, () => dark), finish(wh, () => whisk)].map(x => x.index ? x.toNonIndexed() : x), false);
}
const EYE = s => [0.322, 0.462, s * 0.033];
function eyes() {   // ひとみ(どの毛色も同じ)
  const out = [];
  for (const s of [1, -1]) {
    const [x, y, z] = EYE(s), yaw = s * 0.38;
    const ring = ellipsoid([0, 0, 0], [0.006, 0.0195, 0.023], 18, 12), iris = ellipsoid([0.0025, 0, 0], [0.006, 0.0175, 0.0205], 18, 12);
    const pupil = ellipsoid([0.006, 0, 0], [0.0035, 0.014, 0.0065], 16, 10), hi = ellipsoid([0.0085, 0.007, -s * 0.007], [0.0024, 0.0036, 0.0036], 10, 8);
    const put = g => { g.rotateZ(-0.05); g.rotateY(yaw); g.translate(x, y, z); return g; };
    out.push(finish([put(ring)], () => lin(0x1b1a20)), finish([put(iris)], (px, py) => mix(lin(0x3cc8a8), lin(0xc9e86a), Math.max(0, Math.min(1, (y - py) / 0.03 + 0.4)))),
      finish([put(pupil)], () => lin(0x101014)), finish([put(hi)], () => lin(0xffffff)));
  }
  return mergeGeometries(out.map(x => x.index ? x.toNonIndexed() : x), false);
}
function happy() {   // うれしい目(^ ^)
  const out = [];
  for (const s of [1, -1]) {
    const [x, y, z] = EYE(s);
    const g = loft([[x + 0.004, y - 0.004, z - 0.016], [x + 0.008, y + 0.006, z], [x + 0.004, y - 0.004, z + 0.016]], [0.0028, 0.0032, 0.0028], { seg: 14, rad: 6 });
    out.push(finish(g, () => lin(0x1b1a20)));
  }
  return mergeGeometries(out, false);
}
function fore(C) {   // 前脚(支点からの位置。地面は y=-0.23)
  const fur = lin(C.fur), st = C.stripe && lin(C.stripe), belly = lin(C.belly);
  const leg = loft([[0.0, 0.02, 0], [0.004, -0.05, 0], [0.004, -0.15, 0], [0.008, -0.205, 0]], [0.0165, 0.0185, 0.0165, 0.016], { seg: 22, rad: 12, sq: 0.85, cap: [true, false] });   // 付け根は体の中に入れる
  const paw = ellipsoid([0.016, -0.214, 0], [0.026, 0.016, 0.02], 18, 12);
  return smooth([...leg, paw], (x, y) => { let c = fur; if (y < -0.19) c = mix(fur, belly, C.stripe ? 0.8 : 0.15); if (st && y > -0.18) { if (Math.sin(y * 70) > 0.5) c = mix(c, st, 0.8); } return c; });
}
function hind(C) {   // 後ろ脚(もも → ひざ → かかと → 足)
  const fur = lin(C.fur), st = C.stripe && lin(C.stripe), belly = lin(C.belly);
  const leg = loft([[0.0, 0.02, 0], [0.02, -0.045, 0], [-0.01, -0.122, 0], [-0.028, -0.15, 0], [-0.016, -0.205, 0]], [0.024, 0.029, 0.02, 0.017, 0.016], { seg: 26, rad: 12, sq: 0.6, cap: [true, false] });   // もも(付け根は体の中に入れる)
  const paw = ellipsoid([-0.004, -0.214, 0], [0.027, 0.016, 0.02], 18, 12);
  return smooth([...leg, paw], (x, y) => { let c = fur; if (y < -0.19) c = mix(fur, belly, C.stripe ? 0.8 : 0.15); if (st && y > -0.18) { if (Math.sin(y * 70 + x * 20) > 0.5) c = mix(c, st, 0.8); } return c; });
}
function tail(C) {   // しっぽ(支点からの位置)。ふだんは後ろ上へゆるく。すりすりの時はコードで立てる
  const fur = lin(C.fur), st = C.stripe && lin(C.stripe);
  const pts = [[0.03, -0.012, 0], [-0.04, 0.0, 0], [-0.11, 0.035, 0], [-0.175, 0.1, 0], [-0.215, 0.185, 0], [-0.222, 0.255, 0], [-0.2, 0.3, 0], [-0.17, 0.312, 0]];
  const parts = loft(pts, [0.024, 0.022, 0.02, 0.018, 0.017, 0.016, 0.0145, 0.012], { seg: 48, rad: 12 });
  const curve = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)), false, 'centripetal');
  const samples = curve.getSpacedPoints(200);
  return smooth(parts, (x, y, z) => {
    if (!st) return fur;
    let best = 0, bd = 1e9; samples.forEach((p, i) => { const d = (p.x - x) ** 2 + (p.y - y) ** 2; if (d < bd) { bd = d; best = i; } });
    return Math.sin(best / 200 * 44) > 0.3 ? mix(fur, st, 0.85) : fur;   // 輪のしま
  });
}

const out = {};
const pack = (name, g) => {
  g = g.index ? g.toNonIndexed() : g;
  if (!g.attributes.normal) g.computeVertexNormals();
  const m = mergeVerts2(g);
  out[name] = m;
};
function mergeVerts2(g) {   // 位置・法線・色が同じ頂点をまとめて、番号つきにする
  const p = g.attributes.position, n = g.attributes.normal, c = g.attributes.color, map = new Map(), P = [], N = [], Cc = [], I = [];
  for (let i = 0; i < p.count; i++) {
    const k = [p.getX(i), p.getY(i), p.getZ(i), n.getX(i), n.getY(i), n.getZ(i)].map(v => Math.round(v * 1e5)).join(',');   // 色は入れない(毛色ちがいで形を共有できるように)
    let v = map.get(k); if (v === undefined) { v = P.length / 3; P.push(p.getX(i), p.getY(i), p.getZ(i)); N.push(n.getX(i), n.getY(i), n.getZ(i)); Cc.push(c.getX(i), c.getY(i), c.getZ(i)); map.set(k, v); }
    I.push(v);
  }
  return { pos: P.map(v => +v.toFixed(5)), nor: N.map(v => +v.toFixed(4)), col: Cc.map(v => +v.toFixed(4)), idx: I };
}
for (const [pre, C] of Object.entries(COATS)) {
  pack(pre + 'CatBody', body(C)); pack(pre + 'CatFace', face(C)); pack(pre + 'CatDetails', details(C));
  pack(pre + 'CatFore', fore(C)); pack(pre + 'CatHind', hind(C)); pack(pre + 'CatTail', tail(C)); pack(pre + 'CatHappy', happy());
}
pack('CatEyes', eyes());
fs.writeFileSync('/tmp/cat_parts.json', JSON.stringify(out));
console.log(Object.entries(out).map(([k, v]) => k + ':' + v.pos.length / 3).join(' '));
