// 時計台の文字盤の位置(高さ・半径・前と後ろの面)を前もって測る。町では、この数値で針を置くだけ(計算しない)
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
(async () => {
  const L = new GLTFLoader(); L.setMeshoptDecoder(MeshoptDecoder);
  const m = (await L.loadAsync(window.__URL)).scene; m.updateMatrixWorld(true);
  // placeModel と同じ置き方(高さ 4.9・まん中・足元0)。root の中の座標で測る(root の回転なし)
  const bb = new THREE.Box3().setFromObject(m), sz = bb.getSize(new THREE.Vector3()), c = bb.getCenter(new THREE.Vector3()), k = 4.9 / sz.y;
  const g = new THREE.Group(); g.add(m); m.position.set(-c.x, -bb.min.y, -c.z); g.scale.setScalar(k); g.updateMatrixWorld(true);
  const ray = new THREE.Raycaster(), ys = [];
  // 前のコードは世界の +z 側(x+0.4)から測っていた。root は y で PI 回るので、root の中では -z 側・x-0.4
  for (let y = 2; y < 4.9; y += 0.03) { ray.set(new THREE.Vector3(-0.4, y, -5), new THREE.Vector3(0, 0, 1)); if (ray.intersectObject(g, true).length) ys.push(y); }
  const cy = (Math.min(...ys) + Math.max(...ys)) / 2, rad = (Math.max(...ys) - Math.min(...ys)) / 2;
  const hit = dir => { ray.set(new THREE.Vector3(0, cy, dir * 5), new THREE.Vector3(0, 0, -dir)); const h = ray.intersectObject(g, true); return h.length ? h[0].point.z : dir * 0.1; };
  const r4 = v => Math.round(v * 1e4) / 1e4;
  window.__OUT = { cy: r4(cy), k: r4(Math.max(0.6, Math.min(1.4, rad / 0.6))), zA: r4(hit(-1) - 0.03), zB: r4(hit(1) + 0.03) };   // zA: 世界の前(+z)側の面(root の中の -z)、zB: うしろ
})().catch(e => { window.__ERR = String(e.stack || e); });
