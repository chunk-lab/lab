// 建物の「新しい見た目」(Tripo で作ったモデル)。設定の「建物:新しい」のときだけ読む。
// モデルは assets/buildings/ に置く(組み立てで dist/buildings/ にそのまま入る)。
// 当たり判定・入口・テラス席は今までどおり city.js が作る。ここは見た目だけ。
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { textTexture, glow } from './kit.js';

// 明るさ: Tripo の絵は光と影を取りのぞくので、もとの絵より暗い。キャラと同じく、絵の色を自分で光らせてパステルの明るさにもどす
export const BLDG_LOOK = { glow: 0.5 };

// 建物の id → モデル。rotY: モデルの正面を建物の正面(+z)に合わせる回転(ラジアン)
// doorX: ドアの中心の位置(正面の幅に対する割合。中央が0、右が+)。書かなければ今の建物と同じ位置
// sign: モデルの空の看板に字を重ねる位置(正面から見た幅・高さに対する割合。x は中央が0、y は地面が0)
export const NEW_BLDG = {
  cafe: { url: 'buildings/cafe.glb', rotY: -Math.PI / 2, doorX: 0.34, sign: { x: -0.04, y: 0.64, w: 0.3, h: 0.08 } },
  school: { url: 'buildings/school.glb', rotY: -Math.PI / 2 },
  gamecenter: { url: 'buildings/gamecenter.glb', rotY: -Math.PI / 2 },
  shop: { url: 'buildings/shop.glb', rotY: -Math.PI / 2, doorX: 0.26, sign: { x: 0, y: 0.745, w: 0.36, h: 0.08, fg: '#4a6b8a' } },
  library: { url: 'buildings/library.glb', rotY: -Math.PI / 2, doorX: 0, sign: { x: 0, y: 0.41, w: 0.14, h: 0.04, fg: '#6b5a7e' } },
  home: { url: 'buildings/home.glb', rotY: -Math.PI / 2, doorX: 0.26 },
  cinema: { url: 'buildings/cinema.glb', rotY: -Math.PI / 2, sign: { x: -0.2, y: 0.435, w: 0.36, h: 0.08, fg: '#3b3556' } },
};

const SCRIPT_SRC = (() => { try { return (document.currentScript && document.currentScript.src) || ''; } catch (e) { return ''; } })();
const urlOf = u => { try { return SCRIPT_SRC ? new URL(u, SCRIPT_SRC).href : u; } catch (e) { return u; } };
const loader = new GLTFLoader();
loader.setMeshoptDecoder(MeshoptDecoder);
// 版の印(組み立てで作る buildings/versions.json)。毎回たしかめるので、作り直した建物がすぐ届く
let verP = null;
const bldVersions = () => verP || (verP = fetch(urlOf('buildings/versions.json'), { cache: 'no-cache' }).then(r => (r.ok ? r.json() : {})).catch(() => ({})));

// o: 建物の設計(x, z, w, d, face の向き ry)。モデルを建物の外形(w×d)に合わせて、地面に置く
export function placeBuildingModel(scene, id, o, ry, onDepth) {
  const def = NEW_BLDG[id]; if (!def) return;
  bldVersions().then(v => { const f = def.url.split('/').pop(); loader.load(urlOf(def.url) + (v[f] ? '?v=' + v[f] : ''), g => {
    const m = g.scene;
    m.rotation.y = def.rotY || 0;
    m.updateMatrixWorld(true);
    const bb = new THREE.Box3().setFromObject(m), sz = bb.getSize(new THREE.Vector3()), c = bb.getCenter(new THREE.Vector3());
    const k = o.w / sz.x;   // 形をゆがめないよう同じ倍率で、正面の幅を建物の幅(w)に合わせる
    m.position.set(-c.x, -bb.min.y, o.d / 2 / k - bb.max.z);   // 正面を建物の正面の線にそろえる(奥行きが違っても、通りや歩道にはみ出さない)
    const inner = new THREE.Group(); inner.add(m); inner.scale.setScalar(k);
    if (onDepth) onDepth(sz.z * k);   // モデルの奥行き(元の建物より深いときは、当たり判定を後ろへ広げる)
    const root = new THREE.Group(); root.add(inner);
    m.traverse(n => {
      if (!n.isMesh) return;
      n.castShadow = true; n.receiveShadow = true;
      for (const mt of [].concat(n.material)) if (mt && mt.map && !mt.userData.bldGlow) {
        mt.userData.bldGlow = true; mt.userData.day = def.glow ?? BLDG_LOOK.glow;
        mt.emissive = new THREE.Color(0xffffff); mt.emissiveMap = mt.map; mt.emissiveIntensity = mt.userData.day;
        mt.needsUpdate = true; glow.bld.push(mt);
      }
    });
    if (def.sign && o.sign) {   // 看板の字(正面の壁に当たる所を探して、その少し手前に貼る)
      inner.updateMatrixWorld(true);
      const W = sz.x * k, H = sz.y * k, sx = def.sign.x * W, sy = def.sign.y * H;
      const hits = new THREE.Raycaster(new THREE.Vector3(sx, sy, o.d / 2 + 5), new THREE.Vector3(0, 0, -1)).intersectObject(inner, true);
      const fz = hits.length ? hits[0].point.z : o.d / 2;
      const mt = new THREE.MeshBasicMaterial({ map: textTexture(o.sign, { bg: 'rgba(0,0,0,0)', fg: def.sign.fg || '#7a4a32', font: 'bold 70px sans-serif' }), transparent: true, depthWrite: false });
      const pl = new THREE.Mesh(new THREE.PlaneGeometry(def.sign.w * W, def.sign.h * W), mt);
      pl.position.set(sx, sy, fz + 0.06); root.add(pl);
    }
    root.position.set(o.x, 0, o.z); root.rotation.y = ry;
    scene.add(root);
  }, undefined, e => console.warn('建物モデルを読めませんでした', id, e)); });
}
