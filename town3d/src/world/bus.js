// 町のバス(潮見さんが運転)。models/bus.glb: 動き=Door_OpenClose(ドア) / Drive_GentleLoop(走りのゆれ)
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { urlModels } from './glbchar.js';
import { pmBox } from './premeas.js';   // 前もって測った外形の箱

const LEN = 6.5;   // 車道(片側4m)に収まる幅(約3m)にした
const _OLD_LEN = 9;   // バスの長さ(m)。モデルは 1 くらいの大きさなので、ここまで拡大する
export function createBusCar(scene) {
  let g = null, loading = null, mixer = null, door = null, sway = null, doorT = 0, doorGoal = 0;
  const root = new THREE.Group(); root.visible = false; scene.add(root);
  const inner = new THREE.Group(); root.add(inner);   // inner: 向きの補正(モデルの前が +X のとき)
  async function load() {
    if (g) return g; if (loading) return loading;
    loading = new Promise((ok, ng) => new GLTFLoader().load(urlModels('models/bus.glb'), gl => {
      g = gl.scene; const box = pmBox('bus.glb', g), sz = box.getSize(new THREE.Vector3()), long = Math.max(sz.x, sz.z), s = LEN / long;
      g.scale.setScalar(s); g.position.set(-(box.min.x + box.max.x) / 2 * s, -box.min.y * s, -(box.min.z + box.max.z) / 2 * s);
      if (sz.z > sz.x) inner.rotation.y = Math.PI / 2;   // 長いほうが Z のとき、前を +X にそろえる
      g.traverse(o => { if (o.isMesh) { o.frustumCulled = false; o.castShadow = false; for (const m of [].concat(o.material)) if (m && !m.transparent) m.side = THREE.FrontSide; } });   // うら向きの面は描かない(看板などが、うらから透けて見えるのをふせぐ)
      inner.add(g); mixer = new THREE.AnimationMixer(g);
      for (const c of gl.animations) { const a = mixer.clipAction(c); if (c.name === 'Door_OpenClose') { door = a; a.setLoop(THREE.LoopOnce, 1); a.clampWhenFinished = true; a.play(); a.paused = true; a.time = 0; } if (c.name === 'Drive_GentleLoop') { sway = a; a.setLoop(THREE.LoopRepeat, Infinity); a.play(); a.paused = true; } }
      mixer.update(0); ok(g);
    }, undefined, ng));
    return loading;
  }
  // ドアは 0〜1.25秒でひらき、1.25〜2.3秒はそのまま、2.3〜3.3秒でしまる
  const open = () => { doorGoal = 1.25; }, close = () => { doorGoal = 3.3; };
  function update(dt) {
    if (!mixer) return;
    if (door) { if (doorT < doorGoal) doorT = Math.min(doorGoal, doorT + dt); if (doorGoal === 3.3 && doorT < 2.3) doorT = 2.3; door.time = Math.min(doorT, 3.29); }
    if (sway) sway.paused = !root.visible || !sway.enabled || !sway._on;
    mixer.update(dt);
  }
  const swayOn = on => { if (sway) { sway._on = on; sway.paused = !on; } };
  const fade = k => { root.traverse(o => { if (!o.isMesh) return; for (const m of [].concat(o.material)) { if (!m) continue; const u = m.userData; if (!u.bo) u.bo = { t: m.transparent, o: m.opacity, w: m.depthWrite }; if (k >= 1) { m.transparent = u.bo.t; m.opacity = u.bo.o; m.depthWrite = u.bo.w; } else { m.transparent = true; m.opacity = u.bo.o * Math.max(0, k); m.depthWrite = k > 0.5 && u.bo.w; } m.needsUpdate = true; } }); };   // 1=ふつう 0=消える
  const reset = () => { doorT = 0; doorGoal = 0; if (door) door.time = 0; fade(1); };
  return { root, load, open, close, update, swayOn, reset, fade, get ready() { return !!g; } };
}
