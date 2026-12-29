// 借りてくる建物・木などの「大きさ・足元・真ん中」を前もって測って表にする  GT_DIR=/tmp/gt node tools/gen_fit.mjs
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { pathToFileURL } from 'node:url';
const rq = createRequire(path.join(process.env.GT_DIR, 'x.js')), im = n => import(pathToFileURL(rq.resolve(n)).href);
const { NodeIO } = await im('@gltf-transform/core'), { ALL_EXTENSIONS } = await im('@gltf-transform/extensions'), F = await im('@gltf-transform/functions'), { MeshoptDecoder } = await im('meshoptimizer'); await MeshoptDecoder.ready;
const T = new URL('../../town3d/', import.meta.url).pathname, A = new URL('../assets/', import.meta.url).pathname, io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder }), out = {};
for (const [n, f, k] of [['cafe', 'assets_gen/bldg_1k/cafe.glb', { h: 6.2 }], ['shop', 'assets_gen/bldg_1k/shop.glb', { h: 6.4 }], ['vhouse', 'assets_gen/bldg_1k/vhouse.glb', { h: 6.4 }], ['library', 'assets_gen/bldg_1k/library.glb', { h: 7 }], ['tree1', 'assets_gen/bldg_1k/tree1.glb', { h: 4.6 }], ['tree3', 'assets_gen/bldg_1k/tree3.glb', { h: 5.2 }], ['bench', 'assets_gen/bldg_1k/bench.glb', { w: 2 }], ['clock', 'assets_gen/bldg_1k/clock.glb', { h: 5 }], ['fountain', 'assets_gen/bldg_1k/fountain.glb', { w: 5.4 }], ['bus', 'assets/models/bus.glb', { w: 7 }]]) {
  fs.copyFileSync(T + f, A + n + '.glb'); const d = await io.read(T + f), b = n === 'bus' ? { min: [-.26, 0, -.497], max: [.26, .555, .5] } : F.getBounds(d.getRoot().listScenes()[0]), s = b.max.map((v, i) => v - b.min[i]), q = k.h ? k.h / s[1] : k.w / Math.max(s[0], s[2]);
  out[n] = { s: +q.toFixed(5), p: [-(b.min[0] + b.max[0]) / 2 * q, -b.min[1] * q, -(b.min[2] + b.max[2]) / 2 * q].map(v => +v.toFixed(4)) }; console.log(n, s.map(v => +(v * q).toFixed(2)), (fs.statSync(A + n + '.glb').size / 1024 | 0) + 'KB', d.getRoot().listAnimations().map(a => a.getName()).join());
}
fs.copyFileSync(T + 'assets/buildings/wildlife.glb', A + 'wildlife.glb');
{ // 海の橋の上にかかる2つの島だけ、横へずらしておく(z 130〜175 は +x、それより先は -x)
  const { EXTMeshoptCompression } = await im('@gltf-transform/extensions'), { MeshoptEncoder } = await im('meshoptimizer'); await MeshoptEncoder.ready; io.registerDependencies({ 'meshopt.encoder': MeshoptEncoder });
  const d = await io.read(T + 'assets/buildings/sunbay.glb'), n = d.getRoot().listNodes().find(n => n.getName() === 'Headlands'), m = n.getWorldMatrix(); let k = 0;
  for (const p of n.getMesh().listPrimitives()) { const a = p.getAttribute('POSITION'), e = [], W = []; for (let i = 0; i < a.getCount(); i++) { a.getElement(i, e); W.push([0, 1, 2].map(r => m[r] * e[0] + m[4 + r] * e[1] + m[8 + r] * e[2] + m[12 + r])); }
    // つながっている島ごとに、真ん中で決める
    const key = W.map(v => v.map(q => q.toFixed(2)).join()), par = new Map(), f = x => { while (par.get(x) !== x) x = par.get(x); return x; }; key.forEach(x => par.set(x, x)); const ix = p.getIndices(), N = ix ? ix.getCount() : a.getCount(), g = i => ix ? ix.getScalar(i) : i; for (let i = 0; i < N; i += 3) { const r = f(key[g(i)]); par.set(f(key[g(i + 1)]), r); par.set(f(key[g(i + 2)]), r); }
    const c = new Map(); W.forEach((v, i) => { const r = f(key[i]), o = c.get(r) || [0, 0]; o[0] += v[2]; o[1]++; c.set(r, o); });
    const q = new Float32Array(W.length * 3); W.forEach((v, i) => { const o = c.get(f(key[i])), z = o[0] / o[1], dx = z > 178 ? -74 : z > 132 ? 40 : 0; if (dx) k++; q.set([v[0] + dx, v[1], v[2]], i * 3); }); a.setArray(q).setNormalized(false); }
  n.setMatrix([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); if (n.getParentNode()) console.log('親あり', n.getParentNode().getName()); await io.write(A + 'sunbay.glb', d); console.log('ずらした点', k, (fs.statSync(A + 'sunbay.glb').size / 1024 | 0) + 'KB');
}
fs.writeFileSync(new URL('../src/fit.js', import.meta.url), '// 自動(tools/gen_fit.mjs)\nexport default ' + JSON.stringify(out) + ';\n');
