// 主人公用: 渡された動き30個(all30.json)を、全員共通の骨の数値にした決まったデータにする(町・キャラを見るでは計算しない)
// 出力: assets/models/motions_all.json { rot: 動き→骨→{t,v}, dur, hips: 体のファイル→動き→{t,v} }
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { bodyFrames, retargetRot } from './retarget.js';
import SEAT from './seat_anims.json';
import ALL from './all30.json';
const REST = SEAT.rest, q4 = a => new THREE.Quaternion(a[0], a[1], a[2], a[3]), norm = n => n.replace(':', '');
const r4 = a => Array.from(a, x => Math.round(x * 1e4) / 1e4);
const FPS = 15;
(async () => {
  const L = new GLTFLoader(), rot = {}, dur = {}, hips = {}, diff = {};
  for (const [file] of window.__BODIES) {
    const model = (await L.loadAsync(window.__BASE + file)).scene; model.updateMatrixWorld(true);
    const inv = new THREE.Matrix4().copy(model.matrixWorld).invert(), m = new THREE.Matrix4(), T = {};
    model.traverse(b => { if (b.isBone) T[norm(b.name)] = { b }; });
    const hb = T.mixamorigHips.b, fr = bodyFrames(model, 0);
    const hipsW = new THREE.Vector3().setFromMatrixPosition(m.multiplyMatrices(inv, hb.matrixWorld));
    const kk = hipsW.y / REST.mixamorigHips.y, pInv = new THREE.Matrix4().multiplyMatrices(inv, hb.parent.matrixWorld).invert();
    hips[file] = {};
    for (const [key, c] of Object.entries(ALL)) {
      const rest = new Map(Object.entries(REST).filter(([n]) => T[n]).map(([n, r]) => [T[n].b.name, q4(r.s)]));
      const src = { rest, top: new Map([[hb.name, q4(REST.mixamorigHips.p)]]), tracks: new Map() };
      // 15コマ/秒に間引く(ファイルを軽く)
      const pick = tr => { const t = [], v = [], w = tr.v.length / tr.t.length; tr.t.forEach((x, i) => { if (i % (30 / FPS) === 0 || i === tr.t.length - 1) { t.push(x); for (let j = 0; j < w; j++) v.push(tr.v[i * w + j]); } }); return { t, v }; };
      for (const [n, tr] of Object.entries(c.tr)) if (tr.quaternion && T[n]) { const p = pick(tr.quaternion); src.tracks.set(T[n].b.name, { times: p.t, values: p.v }); }
      dur[key] = c.d;
      for (const t of retargetRot(fr, src)) {
        const b = t.name.replace('.quaternion', ''); rot[key] = rot[key] || {}; const e = rot[key][b];
        if (!e) { rot[key][b] = { t: r4(t.times), v: r4(t.values) }; continue; }
        let d = 0; for (let i = 0; i < t.values.length; i++) d = Math.max(d, Math.abs(t.values[i] - e.v[i])); diff[key] = Math.max(diff[key] || 0, d);
      }
      const hp = c.tr.mixamorigHips && c.tr.mixamorigHips.position;
      if (hp) { const p = pick(hp), p0 = REST.mixamorigHips.pos, out = [], vv = new THREE.Vector3();
        for (let i = 0; i < p.t.length; i++) { vv.set(hipsW.x + (p.v[i * 3] - p0[0]) * kk, hipsW.y + (p.v[i * 3 + 1] - p0[1]) * kk, hipsW.z + (p.v[i * 3 + 2] - p0[2]) * kk).applyMatrix4(pInv); out.push(vv.x, vv.y, vv.z); }
        hips[file][key] = { t: r4(p.t), v: r4(out) }; }
    }
  }
  window.__OUT = { rot, dur, hips, diff };
})().catch(e => { window.__ERR = String(e.stack || e); });
