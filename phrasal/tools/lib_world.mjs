// 部屋や小物を作る道具(gen_world.mjs と gen_world2.mjs が使う)。光とかげは点の色に焼きこむ
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { pathToFileURL } from 'node:url';
const rq = createRequire(path.join(process.env.GT_DIR, 'x.js')), im = n => import(pathToFileURL(rq.resolve(n)).href);
const nm = f => import(pathToFileURL(path.join(process.env.GT_DIR, 'node_modules', f)).href);
const THREE = await nm('three/build/three.module.js'), { mergeGeometries } = await nm('three/examples/jsm/utils/BufferGeometryUtils.js'), { RoundedBoxGeometry } = await nm('three/examples/jsm/geometries/RoundedBoxGeometry.js'), { MeshBVH } = await nm('three-mesh-bvh/src/index.js');
const { NodeIO, Document } = await im('@gltf-transform/core'), { ALL_EXTENSIONS, EXTMeshoptCompression, KHRMeshQuantization } = await im('@gltf-transform/extensions'), F = await im('@gltf-transform/functions'), { MeshoptEncoder, MeshoptSimplifier } = await im('meshoptimizer'); await MeshoptEncoder.ready; await MeshoptSimplifier.ready; MeshoptSimplifier.useExperimentalFeatures = true; const { mergeVertices } = await nm('three/examples/jsm/utils/BufferGeometryUtils.js');
const OUT = new URL('../assets/', import.meta.url).pathname, H = Math.PI / 2, PI = Math.PI;
let P = []; const C = new THREE.Color();
const add = (g, col, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1, m0 = null) => {
  g = g.index ? g.toNonIndexed() : g.clone(); for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
  const n = g.attributes.position.count, a = new Float32Array(n * 3), f = typeof col === 'function' ? col : null; if (!f) C.set(col);
  const k = Array.isArray(s) ? s : [s, s, s], M = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(...k)); if (m0) M.premultiply(m0);
  g.applyMatrix4(M); if (M.determinant() < 0) { const p = g.attributes.position, q = g.attributes.normal; for (let i = 0; i < n; i += 3) for (const t of [p, q]) for (let c = 0; c < 3; c++) { const u = t.array[(i + 1) * 3 + c]; t.array[(i + 1) * 3 + c] = t.array[(i + 2) * 3 + c]; t.array[(i + 2) * 3 + c] = u; } }
  const p = g.attributes.position; for (let i = 0; i < n; i++) { if (f) C.set(f(p.getX(i), p.getY(i), p.getZ(i))); C.toArray(a, i * 3); } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); P.push(g); return g;
};
const rb = (w, h, d, r = .04, seg = 2) => new RoundedBoxGeometry(w, h, d, seg, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), bx = (w, h, d, q = .22) => new THREE.BoxGeometry(w, h, d, Math.max(1, Math.round(w / q)), Math.max(1, Math.round(h / q)), Math.max(1, Math.round(d / q)));
// lat: 上から下へ書いた形は裏返しになり、外から見ると透けるので、下から上へ直す
const cy = (a, b, h, n = 18, m = 1) => new THREE.CylinderGeometry(a, b, h, n, m), sp = (r, a = 18, b = 12) => new THREE.SphereGeometry(r, a, b), to = (R, r, a = 10, b = 28, arc = PI * 2) => new THREE.TorusGeometry(R, r, a, b, arc), lat = (pts, n = 24) => new THREE.LatheGeometry((pts[0][1] - pts.at(-1)[1] > .05 ? [...pts].reverse() : pts).map(p => new THREE.Vector2(...p)), n), pl = (w, h, q = .2) => new THREE.PlaneGeometry(w, h, Math.max(1, Math.round(w / q)), Math.max(1, Math.round(h / q)));
const mix = (a, b, t) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), t).getHexString();
const take = () => { const g = mergeGeometries(P); P = []; return g; };

// 光を焼く: 空の明るさ(まわりにどれだけふさがれているか)+朝日(さえぎる物があればかげ)
function bake(g, { sun, sunC, sky, bounce, rays = 48, far = 4, extra = null, gain = 1 }) {
  const occ = extra ? mergeGeometries([g, extra]) : g, bvh = new MeshBVH(occ.clone()), ray = new THREE.Ray(), pos = g.attributes.position, nor = g.attributes.normal, col = g.attributes.color, S = new THREE.Vector3(...sun).normalize(), N = new THREE.Vector3(), O = new THREE.Vector3(), D = new THREE.Vector3(), T = new THREE.Vector3(), B = new THREE.Vector3();
  const dirs = Array.from({ length: rays }, (_, i) => { const u = (i + .5) / rays, th = i * 2.399963, r = Math.sqrt(u); return [r * Math.cos(th), r * Math.sin(th), Math.sqrt(1 - u)]; }), sc = new THREE.Color(sunC), kc = new THREE.Color(sky), bc = new THREE.Color(bounce), cache = new Map();
  const jit = [[0, 0], [.012, .01], [-.011, .013], [.009, -.014], [-.013, -.008]];
  for (let i = 0; i < pos.count; i++) {
    const key = [pos.getX(i), pos.getY(i), pos.getZ(i), nor.getX(i), nor.getY(i), nor.getZ(i)].map(v => Math.round(v * 200)).join(); let L = cache.get(key);
    if (!L) {
      N.fromBufferAttribute(nor, i).normalize(); O.fromBufferAttribute(pos, i).addScaledVector(N, .012); T.set(Math.abs(N.y) > .9 ? 1 : 0, Math.abs(N.y) > .9 ? 0 : 1, 0).cross(N).normalize(); B.crossVectors(N, T); let a = 0, up = 0;
      for (const [x, y, z] of dirs) { D.set(0, 0, 0).addScaledVector(T, x).addScaledVector(B, y).addScaledVector(N, z); ray.origin.copy(O); ray.direction.copy(D); const h = bvh.raycastFirst(ray, THREE.DoubleSide, 0, far); a += h ? Math.min(1, h.distance / far) ** .8 * .85 : 1; }
      a /= rays; let s = 0; const nl = Math.max(0, N.dot(S)); if (nl > 0) for (const [jx, jy] of jit) { ray.origin.copy(O); ray.direction.copy(S).addScaledVector(T, jx).addScaledVector(B, jy).normalize(); if (!bvh.raycastFirst(ray, THREE.DoubleSide, 0, 200)) s += .2; }
      s *= nl; L = [0, 1, 2].map(c => { const k = ['r', 'g', 'b'][c]; return (kc[k] * a + bc[k] * (1 - a) * .55 + sc[k] * s) * gain; }); cache.set(key, L);
    }
    for (let c = 0; c < 3; c++) col.array[i * 3 + c] = Math.min(1, col.array[i * 3 + c] * L[c]);
  }
  return g;
}
async function save(name, parts) {
  const d = new Document(), bf = d.createBuffer(), sc = d.createScene(), mt = d.createMaterial('v').setRoughnessFactor(1).setMetallicFactor(0); let tot = 0;
  for (const [n, g] of Object.entries(parts)) { const A = (t, a, q) => d.createAccessor().setType(t).setArray(a).setBuffer(bf).setNormalized(!!q), cl = Uint16Array.from(g.attributes.color.array, v => Math.round(Math.min(1, v) * 65535)); tot += g.attributes.position.count / 3;
    sc.addChild(d.createNode(n).setMesh(d.createMesh(n).addPrimitive(d.createPrimitive().setMaterial(mt).setAttribute('POSITION', A('VEC3', g.attributes.position.array)).setAttribute('NORMAL', A('VEC3', g.attributes.normal.array)).setAttribute('COLOR_0', A('VEC3', cl, 1))))); }
  await d.transform(F.weld(), F.reorder({ encoder: MeshoptEncoder })); d.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.QUANTIZE });
  await new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder }).write(OUT + name + '.glb', d); console.log(name, Math.round(tot) + '面', (fs.statSync(OUT + name + '.glb').size / 1024 | 0) + 'KB', Object.keys(parts).join(' '));
}
export { THREE, RoundedBoxGeometry, MeshoptSimplifier, mergeVertices, OUT, H, PI, add, rb, bx, cy, sp, to, lat, pl, mix, take, bake, save };
