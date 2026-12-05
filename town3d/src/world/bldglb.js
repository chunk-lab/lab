// 建物の「新しい見た目」(Tripo で作ったモデル)。設定の「建物:新しい」のときだけ読む。
// モデルは assets/buildings/ に置く(組み立てで dist/buildings/ にそのまま入る)。
// 当たり判定・入口・テラス席は今までどおり city.js が作る。ここは見た目だけ。
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';

// 建物の id → モデル。rotY: モデルの正面を建物の正面に合わせる回転(ラジアン)
export const NEW_BLDG = {
  cafe: { url: 'buildings/cafe.glb', rotY: 0 },
};

const SCRIPT_SRC = (() => { try { return (document.currentScript && document.currentScript.src) || ''; } catch (e) { return ''; } })();
const urlOf = u => { try { return SCRIPT_SRC ? new URL(u, SCRIPT_SRC).href : u; } catch (e) { return u; } };
const loader = new GLTFLoader();
loader.setMeshoptDecoder(MeshoptDecoder);

// o: 建物の設計(x, z, w, d, face の向き ry)。モデルを建物の外形(w×d)に合わせて、地面に置く
export function placeBuildingModel(scene, id, o, ry) {
  const def = NEW_BLDG[id]; if (!def) return;
  loader.load(urlOf(def.url), g => {
    const m = g.scene;
    m.rotation.y = def.rotY || 0;
    m.updateMatrixWorld(true);
    const bb = new THREE.Box3().setFromObject(m), sz = bb.getSize(new THREE.Vector3());
    const sx = o.w / sz.x, sz2 = o.d / sz.z, sy = (sx + sz2) / 2;
    const inner = new THREE.Group(); inner.add(m);
    inner.scale.set(sx, sy, sz2);
    const c = bb.getCenter(new THREE.Vector3());
    m.position.set(-c.x, -bb.min.y, -c.z);
    const root = new THREE.Group(); root.add(inner);
    root.position.set(o.x, 0, o.z); root.rotation.y = ry;
    m.traverse(n => { if (n.isMesh) { n.castShadow = true; n.receiveShadow = true; } });
    scene.add(root);
  }, undefined, e => console.warn('建物モデルを読めませんでした', id, e));
}
