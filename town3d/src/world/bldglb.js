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
export const bldVersions = () => verP || (verP = fetch(urlOf('buildings/versions.json'), { cache: 'no-cache' }).then(r => (r.ok ? r.json() : {})).catch(() => ({})));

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

// ===== 木(Tripo のモデル)。同じモデルをまとめて描く(InstancedMesh)ので、本数が多くても重くなりにくい =====
// 季節: 葉(緑の所)だけ色を変える。秋=紅葉、冬=白っぽく(雪)。幹の色はそのまま
const TREE_MODELS = [{ url: 'buildings/tree1.glb', h: 5.0 }, { url: 'buildings/tree2.glb', h: 4.6 }, { url: 'buildings/tree3.glb', h: 6.0 }];
const treeMats = [];
let treeSeason = null;   // いまの季節(木があとから読みこまれても、この季節の色にする)
const TREE_GLOW = 0.32;   // 木は葉の黄緑が強いので、建物より光りを弱める
const TREE_TINT = { autumn: [0xf0a040, 0.85], winter: [0xf4f8fb, 0.8], summer: [0x78cf86, 0.15] };
function tintOf(u) { const t = TREE_TINT[treeSeason]; u.uTint.value.set(t ? t[0] : 0xffffff); u.uAmt.value = t ? t[1] : 0; }
export function setTreeSeason(s) {
  treeSeason = s;
  for (const m of treeMats) if (m.userData.u) tintOf(m.userData.u);
}
function treeMat(src) {
  const m = src.clone();
  m.emissive = new THREE.Color(0xffffff); m.emissiveIntensity = TREE_GLOW; m.userData.day = TREE_GLOW; glow.bld.push(m);
  m.onBeforeCompile = sh => {
    sh.uniforms.uTint = { value: new THREE.Color(0xffffff) }; sh.uniforms.uAmt = { value: 0 }; m.userData.u = sh.uniforms;
    tintOf(sh.uniforms);
    sh.fragmentShader = 'uniform vec3 uTint; uniform float uAmt;\n' + sh.fragmentShader
      .replace('#include <map_fragment>', '#include <map_fragment>\n  float gb = smoothstep(0.05, 0.15, diffuseColor.g - diffuseColor.b);\n  float gm = gb * max(smoothstep(-0.14, -0.04, diffuseColor.g - diffuseColor.r), smoothstep(0.62, 0.75, dot(diffuseColor.rgb, vec3(0.3, 0.55, 0.15))));\n  diffuseColor.rgb = mix(diffuseColor.rgb, uTint * (0.55 + 0.45 * dot(diffuseColor.rgb, vec3(0.33))), gm * uAmt);')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance *= diffuseColor.rgb;');
  };
  const key = 'tree' + treeMats.length; m.customProgramCacheKey = () => key;   // 木ごとに別の組み立てにする(同じだと2本目から色変えが効かない)
  treeMats.push(m);
  return m;
}
// list: [{x, z, s}]  s=大きさ。モデルは場所で決まる(毎回同じ木が同じ場所に立つ)
export function placeTrees(scene, list) {
  if (!list.length) return;
  bldVersions().then(v => TREE_MODELS.forEach((def, mi) => {
    const mine = list.filter(t => ((Math.floor(t.x * 7.3 + t.z * 3.1) % 3) + 3) % 3 === mi); if (!mine.length) return;
    const f = def.url.split('/').pop();
    loader.load(urlOf(def.url) + (v[f] ? '?v=' + v[f] : ''), g => {
      const meshes = []; g.scene.updateMatrixWorld(true); g.scene.traverse(n => { if (n.isMesh) meshes.push(n); });
      const bb = new THREE.Box3().setFromObject(g.scene), c = bb.getCenter(new THREE.Vector3()), k = def.h / (bb.max.y - bb.min.y);
      const base = new THREE.Matrix4().makeScale(k, k, k).multiply(new THREE.Matrix4().makeTranslation(-c.x, -bb.min.y, -c.z));
      const M = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0);
      for (const n of meshes) {
        const im = new THREE.InstancedMesh(n.geometry, treeMat(n.material), mine.length);
        mine.forEach((t, i) => { q.setFromAxisAngle(up, (t.x * 1.7 + t.z * 2.3) % 6.28); M.compose(new THREE.Vector3(t.x, 0, t.z), q, new THREE.Vector3(t.s, t.s, t.s)).multiply(base).multiply(n.matrixWorld); im.setMatrixAt(i, M); });
        im.castShadow = true; im.receiveShadow = true; im.computeBoundingSphere(); scene.add(im);
      }
    }, undefined, e => console.warn('木のモデルを読めませんでした', def.url, e));
  }));
}
