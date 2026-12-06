// 建物の見本(運営の確認用)。平らな地面に、町の新しい建物を1列に並べて、回して見る。
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { variantMaterial } from './world/bldglb.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

// [ファイル名, 表示名, 正面の幅(m), 高さで合わせるときの高さ, 向き(省略=Tripo の向き。正面が+Zのモデルは 0)]
const ITEMS = [
  ...[0, 1, 2].map(v => ['vhouse', `家 色${v + 1}`, 7, 0, 0, 0, v]),
  ...[0, 1, 2].map(v => ['vshop', `店 色${v + 1}`, 8, 0, 0, 0, v]),
  ...[0, 1].map(v => ['gapt1', `アパート 色${v + 1}`, 8, 0, undefined, 0, v]),
  ['shrine_u', '神社', 8, 0, 0], ['saisen', '賽銭箱', 1.6, 0, 0], ['flowerbed', '花壇', 4.6, 0, 0, -Math.PI / 2], ['tent', '占いの館', 6], ['clock', '時計台', 0, 6],
];
const GAP = 24;

const ren = new THREE.WebGLRenderer({ antialias: true });
ren.setPixelRatio(Math.min(devicePixelRatio, 2)); ren.setSize(innerWidth, innerHeight);
ren.shadowMap.enabled = true; ren.outputColorSpace = THREE.SRGBColorSpace;
document.body.appendChild(ren.domElement);
const scene = new THREE.Scene(); scene.background = new THREE.Color(0xcfe8ff);
const cam = new THREE.PerspectiveCamera(45, innerWidth / innerHeight, 0.1, 500);
scene.add(new THREE.HemisphereLight(0xffffff, 0xb8d8a0, 1.6));
const sun = new THREE.DirectionalLight(0xffffff, 1.6); sun.position.set(30, 50, 40); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -120, right: 120, top: 30, bottom: -30 }); scene.add(sun, sun.target);
const ground = new THREE.Mesh(new THREE.PlaneGeometry(ITEMS.length * GAP + 60, 80), new THREE.MeshLambertMaterial({ color: 0xa8d890 }));
ground.rotation.x = -Math.PI / 2; ground.position.x = (ITEMS.length - 1) * GAP / 2; ground.receiveShadow = true; scene.add(ground);
const ctl = new OrbitControls(cam, ren.domElement); ctl.maxPolarAngle = Math.PI * 0.49; ctl.enableDamping = true;

function label(text) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 96; const g = c.getContext('2d');
  g.fillStyle = 'rgba(255,255,255,.9)'; g.fillRect(0, 0, 512, 96); g.fillStyle = '#4a4060'; g.font = 'bold 44px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 256, 50);
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c) })); s.scale.set(6, 1.1, 1); return s;
}

const v = await fetch('buildings/versions.json').then(r => r.json()).catch(() => ({}));
const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);
const heights = [];
ITEMS.forEach(([name, title, w, h, ry = -Math.PI / 2, rx = 0, vi = 0], i) => {
  const x = i * GAP; heights[i] = 6;
  const lb = label(title); lb.position.set(x, 0.8, 6); scene.add(lb);
  if (!v[name + '.glb']) { lb.material.opacity = 0.4; return; }   // まだ作っていない
  loader.load(`buildings/${name}.glb?v=${v[name + '.glb']}`, g => {
    let m = g.scene; m.rotation.y = ry; if (rx) { const wr = new THREE.Group(); m.rotation.x = rx; wr.add(m); m = wr; } m.updateMatrixWorld(true);   // Tripo の正面(+X)を手前(+Z)へ
    m.traverse(o => { if (!o.isMesh) return; o.castShadow = o.receiveShadow = true; const mt = o.material; if (mt.map) { mt.emissive = new THREE.Color(0xffffff); mt.emissiveMap = mt.map; mt.emissiveIntensity = 0.5; } o.material = variantMaterial(mt, name, vi, o.geometry); });
    const bb = new THREE.Box3().setFromObject(m), sz = bb.getSize(new THREE.Vector3()), c = bb.getCenter(new THREE.Vector3());
    const k = h ? h / sz.y : w / sz.x;
    const grp = new THREE.Group(); grp.add(m); m.position.set(-c.x, -bb.min.y, -c.z); grp.scale.setScalar(k); grp.position.x = x; scene.add(grp);
    heights[i] = sz.y * k; if (i === cur) go(i);
  });
});

// 見る建物を切りかえる(◀ ▶)
let cur = 0;
function go(i) {
  cur = (i + ITEMS.length) % ITEMS.length; const x = cur * GAP, h = Math.max(heights[cur], 5);
  ctl.target.set(x, h * 0.45, 0); cam.position.set(x + h * 0.9, h * 0.8, h * 2.2 + 6); ctl.update();
  nm.textContent = `${cur + 1}/${ITEMS.length} ${ITEMS[cur][1]}`;
}
const ui = document.createElement('div'); ui.style.cssText = 'position:fixed;left:0;right:0;bottom:24px;display:flex;justify-content:center;gap:12px;align-items:center;font:bold 16px sans-serif;color:#4a4060';
const btn = (t, f) => { const b = document.createElement('button'); b.textContent = t; b.style.cssText = 'font:bold 22px sans-serif;width:56px;height:48px;border:0;border-radius:14px;background:#fff;color:#4a4060;box-shadow:0 2px 6px #0002'; b.onclick = f; return b; };
const nm = document.createElement('span'); nm.style.cssText = 'background:#fffd;padding:10px 14px;border-radius:12px;min-width:150px;text-align:center';
ui.append(btn('◀', () => go(cur - 1)), nm, btn('▶', () => go(cur + 1))); document.body.appendChild(ui);
window.showroomGo = go;
window.showroomOrbit = a => { const t = ctl.target, d = cam.position.clone().sub(t); d.applyAxisAngle(new THREE.Vector3(0, 1, 0), a); cam.position.copy(t).add(d); ctl.update(); };   // 確認の撮影用: 建物のまわりを回る
go(0);
addEventListener('resize', () => { cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); ren.setSize(innerWidth, innerHeight); });
ren.setAnimationLoop(() => { ctl.update(); ren.render(scene, cam); });
