// 舞台: 部屋・街・海の3つのセットと、キャラ・カメラ。位置や動きの数字は表(shots.js / fit.js)を置くだけ
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { makeCharacter, LOOKS } from '../../town3d/src/world/character.js';
import { useGlb, useChunkkunGlb, GLB_MODELS } from '../../town3d/src/world/glbchar.js';
import { gardenMap } from '../../town3d/src/world/kit.js';
import FIT from './fit.js';
import { SHOTS, HF } from './shots.js';
export const addShots = o => Object.assign(SHOTS, o);

GLB_MODELS.luna.animFrom = 'hana'; GLB_MODELS.tetsu.animFrom = GLB_MODELS.suna.animFrom = 'sora'; GLB_MODELS['paid:idol_hikari'].dance = null;
GLB_MODELS['self:mio'].animFrom = GLB_MODELS['self:ren'].animFrom = null;   // 動きは、主人公のモデルの中に入れてある(tools/gen_models.mjs)
const base = (() => { try { return new URL('.', document.currentScript.src).href; } catch (e) { return './'; } })();
export const url = f => base + f + '?v=' + (window.__REV || '2');
const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder), glb = new Map();
export const loadGlb = f => glb.get(f) || (glb.set(f, loader.loadAsync(url('assets/' + f + '.glb')).catch(e => { glb.delete(f); throw e; })), glb.get(f));

export const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(50, .5, .05, 1400);
export let gl = null;
// 描く細かさ。重いスマホでは、自動で1段ずつ下げる(上げ直しはしない=ちらつかない)
const STEP = [1.6, 1.3, 1.05, .85]; let step = 0, slow = 0, seen = 0, ratio = Math.min(window.devicePixelRatio || 1, STEP[0]);
export function pace(ms) { if (ms > 200) return; seen++; if (ms > 21) slow++; if (seen < 90) return; if (slow > 36 && step < 3) { ratio = Math.min(window.devicePixelRatio || 1, STEP[++step]); gl.setPixelRatio(ratio); gl.setSize(view.px, view.h * view.k, false); lampPut(); } seen = slow = 0; }
export const warm = g => gl.compileAsync(g, cam, scene).catch(() => { });   // 場面を出す前に、絵の準備をすませる(切りかわりで止まらない)
// ===== 時を止めたときの白黒。まわり(world)とキャラごとに別のつまみ =====
export const gray = { world: { value: 0 }, sora: { value: 0 }, cat: { value: 0 }, hero: { value: 0 } };
const grayed = new WeakSet();
export function grayable(root, u) {
  root.traverse(o => { if (!o.isMesh && !o.isPoints) return; for (const m of [].concat(o.material)) { if (!m || grayed.has(m)) continue; grayed.add(m); const old = m.onBeforeCompile, key = m.customProgramCacheKey?.bind(m);
    m.onBeforeCompile = (sh, r) => { old && old.call(m, sh, r); sh.uniforms.uGray = u; sh.fragmentShader = sh.fragmentShader.replace('void main() {', 'uniform float uGray;\nvoid main() {').replace('#include <dithering_fragment>', '#include <dithering_fragment>\n gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(dot(gl_FragColor.rgb, vec3(.3,.59,.11))) * vec3(.82,.92,1.14) * .92, uGray);'); };
    m.customProgramCacheKey = () => (key ? key() : '') + 'gray'; m.needsUpdate = true; } });
}
const basic = (o = {}) => new THREE.MeshBasicMaterial({ vertexColors: true, ...o });
export const toonProp = new THREE.MeshToonMaterial({ vertexColors: true }), toonProp2 = new THREE.MeshToonMaterial({ vertexColors: true, color: new THREE.Color(1.42, 1.42, 1.42) });   // 2=クリームなどの白が、くすまないように

// ===== 画面の大きさ =====
export const view = { w: 360, h: 720, k: 1, zoom: 1 };
let hf = HF; export const tilt = { v: 0, to: 0 };   // ことばを出している間、絵を下へずらす(上に文字の場所をあける)
export function setLens(v) { hf = v; lens(); }
function lens() { cam.aspect = view.w / view.h; cam.fov = Math.atan(Math.tan(hf * Math.PI / 360) / cam.aspect) * 360 / Math.PI; cam.updateProjectionMatrix(); cam.projectionMatrix.elements[9] = tilt.v; }
export function resize(box) { const W = box.clientWidth, Hh = box.clientHeight, w = Math.min(W, Hh * .72); view.k = w / 360; view.w = 360; view.h = Hh / view.k; view.px = w; gl.setSize(w, Hh, false); gl.domElement.style.width = w + 'px'; gl.domElement.style.height = Hh + 'px'; lens(); lampPut(); }

export function init(canvas) {
  gl = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: false }); gl.setPixelRatio(ratio);
  scene.add(new THREE.HemisphereLight(0xffffff, 0xe0b8b0, 1.35)); const d = new THREE.DirectionalLight(0xffe7c4, 1.15); d.position.set(3, 5, 6); scene.add(d);
}

// ===== カメラの表を1コマずつ置く(1秒60コマ) =====
let sh = null, shT = 0, shLoop = false;
export function shot(name, loop = false) { sh = SHOTS[name]; if (!sh) throw Error('shot ' + name); shT = 0; shLoop = loop; put(0); return sh.n / 60; }
export const shotAt = (name, k) => { sh = null; const s = SHOTS[name], i = Math.max(0, Math.min(s.n - 1, Math.round(k * (s.n - 1)))); setFrame(s, i); };
export const rel = { x: 0, y: 0, z: 0 };   // 走っている間は、主人公の場所を足すだけ
function setFrame(s, i) { cam.position.fromArray(s.p, i * 3); cam.position.x += rel.x; cam.position.y += rel.y; cam.position.z += rel.z; cam.quaternion.fromArray(s.q, i * 4); if (s.f[i] !== hf) { hf = s.f[i]; lens(); } }
const put = t => { let i = Math.floor(t * 60); if (i >= sh.n) i = shLoop ? i % sh.n : sh.n - 1; setFrame(sh, i); };
export function camTick(dt) { if (Math.abs(tilt.to - tilt.v) > .002) { tilt.v += (tilt.to - tilt.v) * Math.min(1, dt * 11); cam.projectionMatrix.elements[9] = tilt.v; NU.uSh.value = tilt.v * gl.domElement.height / 2; } if (sh) { shT += dt; put(shT); } }
export const camFree = () => { sh = null; };

// ===== セット =====
const G = n => { const g = new THREE.Group(); g.name = n; g.visible = false; scene.add(g); return g; };
export const room = G('room'), town = G('town'), sea = G('sea'), sky = new THREE.Mesh(new THREE.SphereGeometry(900, 40, 24), null);
export const P = {};   // 小物(名前で引く)
export async function loadCommon() {
  const [pr, tex] = await Promise.all([loadGlb('props'), new THREE.TextureLoader().loadAsync(url('assets/sky.webp'))]);
  for (const o of [...pr.scene.children]) { o.material = toonProp; P[o.name] = o; }
  tex.colorSpace = THREE.SRGBColorSpace; sky.material = new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide, fog: false, depthWrite: false }); sky.renderOrder = -5; sky.frustumCulled = false; grayable(sky, gray.world); scene.add(sky);
}
export const prop = (n, parent, x = 0, y = 0, z = 0, ry = 0, s = 1) => { const m = P[n].clone(); m.position.set(x, y, z); m.rotation.y = ry; m.scale.setScalar(s); parent.add(m); return m; };

// 第2話のセット(第2話を始めたときだけ読む)
export const SET2 = { kitchen: G('kitchen'), gift: G('gift'), hall: G('hall'), inn: G('inn'), guest: G('guest'), road: G('road'), flat: G('flat'), lib: G('lib'), live: G('live') };
export const RP = {};   // 走る道の区画
export async function loadRoad() { if (RP.townA) return; const [g] = await Promise.all([loadGlb('road'), loadProps4(), loadBridge()]); for (const o of [...g.scene.children]) { o.material = o.name === 'tunnel2' ? basic({ side: THREE.DoubleSide }) : basic(); RP[o.name] = o; } }
let four = null; export const loadProps4 = () => four || (four = go4().catch(e => { four = null; throw e; })); async function go4() { const [pr] = await Promise.all([loadGlb('props4'), fetch(url('assets/shots4.json')).then(r => r.json()).then(addShots)]); for (const o of [...pr.scene.children]) { o.material = toonProp2; P[o.name] = o; } }
export async function loadSet(n) { const s = SET2[n]; if (s.children.length) return s; const g = await loadGlb(n); if (s.children.length) return s; g.scene.traverse(o => { if (o.isMesh) o.material = basic(); }); s.add(g.scene); return s; }
export async function loadProps2() { if (P.bowl) return; const pr = await loadGlb('props2'); for (const o of [...pr.scene.children]) { o.material = toonProp2; P[o.name] = o; } }

let five = null; const GLOW = ['lantern', 'lampH', 'fire', 'cball', 'mball'], PLAIN = ['frontA', 'frontB', 'frontC', 'wallp', 'doorP', 'winP', 'hillR', 'isle', 'sack', 'mbox', 'mboxO', 'curt', 'rice', 'sign5', 'icebox', 'postr', 'booth', 'iceT', 'ice'], glowM = basic();
export const loadProps5 = () => five || (five = (async () => { const [pr] = await Promise.all([loadGlb('props5'), fetch(url('assets/shots5.json')).then(r => r.json()).then(addShots)]); for (const o of [...pr.scene.children]) { o.material = GLOW.includes(o.name) ? glowM : PLAIN.includes(o.name) ? toonProp : toonProp2; P[o.name] = o; } })().catch(e => { five = null; throw e; }));
// ===== 夜(第5話)。絵ぜんたいを青くし、明かりのある所だけ元の色にもどす。明かりの場所は、画面の決まった位置 =====
const NU = { uNight: { value: 0 }, uLamp: { value: [0, 1, 2, 3].map(() => new THREE.Vector4(-9999, 0, 1, 0)) }, uSh: { value: 0 }, uDim: { value: 0 } }; export const nightU = { value: 0 }, chunkU = { value: 0 }; let lampsNow = [];
const nighted = new WeakSet(), hooked = new WeakSet(), NG = 'uniform float uNight; uniform vec4 uLamp[4]; uniform float uSh; uniform float uDim;\nvoid main() {', NF = `#include <dithering_fragment>
 { float nl = 0.; for (int i = 0; i < 4; i++) { vec2 nd = gl_FragCoord.xy - vec2(uLamp[i].x, uLamp[i].y - uSh); nl = max(nl, uLamp[i].w * (1. - smoothstep(.2, 1., length(nd) / max(1., uLamp[i].z)))); } vec3 nc = gl_FragColor.rgb; gl_FragColor.rgb = mix(nc, mix(mix(nc * vec3(.25, .34, .68) + vec3(.01, .018, .06), nc * vec3(.03, .035, .075) + vec3(.004, .005, .016), uDim), nc * vec3(1.06, .95, .74), nl), uNight); }`;
export function nightable(root, U = nightU) { root.traverse(o => { if (!o.isMesh && !o.isPoints) return; for (const m of [].concat(o.material)) { if (!m || nighted.has(m) || m === glowM || m.userData.lit) continue; nighted.add(m); const old = m.onBeforeCompile, key = m.customProgramCacheKey?.bind(m); m.onBeforeCompile = (sh, r) => { old && old.call(m, sh, r); sh.uniforms.uNight = U; sh.uniforms.uLamp = NU.uLamp; sh.uniforms.uSh = NU.uSh; sh.uniforms.uDim = NU.uDim; sh.fragmentShader = sh.fragmentShader.replace('void main() {', NG).replace('#include <dithering_fragment>', NF); }; m.customProgramCacheKey = () => (key ? key() : '') + 'night'; m.needsUpdate = true; } }); }
const lampPut = () => { const k = gl.domElement.height / view.h; NU.uLamp.value.forEach((v, i) => { const l = lampsNow[i]; l ? v.set(l[0] * k, (view.h / 2 - l[1]) * k, l[2] * k, l[3] ?? 1) : v.set(-9999, 0, 1, 0); }); };
export function night(v, lamps = []) { nightU.value = chunkU.value = v; lampsNow = lamps; if (gl) lampPut(); if (S.stars) S.stars.visible = v > .3; }
export const dim = v => { NU.uDim.value = v; if (S.stars) { S.stars.children[0].material.opacity = 1 - v * .75; S.stars.children[1].material.opacity = 1 - v * .8; } };   // 停電のふかさ(0=月夜 1=ほぼ真っ暗)
export const lampAt = (i, x, y, r, w = 1) => { lampsNow[i] = [x, y, r, w]; lampPut(); };
export function nightReady() { for (const g of [town, sea, room, ...Object.values(SET2), S.cat]) g && nightable(g); nightable(sky); nightable(new THREE.Mesh(new THREE.BufferGeometry(), [toonProp, toonProp2])); for (const [id, c] of Object.entries(S.cast)) { const U = id === 'chunk' ? chunkU : nightU; nightable(c.root, U); c.root.traverse(o => { if (o.isSkinnedMesh && !hooked.has(o)) { hooked.add(o); let m = o.material; Object.defineProperty(o, 'material', { configurable: true, enumerable: true, get: () => m, set(v) { m = v; nightable(o, U); } }); } }); }   // 顔の絵は あとから別の材質に入れかわるので、入れかわったときに 夜の絵をつけ直す
   if (!S.stars) { const n = 420, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const t = i * 2.399, y = .06 + .94 * ((i * 37 % n) / n), r = Math.sqrt(1 - y * y); a.set([Math.cos(t) * r * 700, y * 700, Math.sin(t) * r * 700], i * 3); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(a, 3)); S.stars = new THREE.Group(); S.stars.add(new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size: 2.4, sizeAttenuation: false, fog: false, transparent: true }))); const mo = new THREE.Mesh(new THREE.CircleGeometry(34, 40), new THREE.MeshBasicMaterial({ color: 0xfff6d8, fog: false, transparent: true })); mo.position.set(-190, 330, -520); mo.lookAt(0, 0, 0); S.stars.add(mo); S.stars.visible = false; S.stars.traverse(o => { o.frustumCulled = false; o.renderOrder = -4; }); scene.add(S.stars); } }

export async function loadProps3() { if (P.taxi) return; const pr = await loadGlb('props3'); for (const o of [...pr.scene.children]) { o.material = toonProp2; P[o.name] = o; } }

export async function loadRoom() {
  if (room.children.length) return; const g = await loadGlb('room'); g.scene.traverse(o => { if (o.isMesh) o.material = basic(); }); room.add(g.scene);
  // 窓から入る光のすじ
  const c = document.createElement('canvas'); c.width = 64; c.height = 128; const x = c.getContext('2d'), a = x.createLinearGradient(0, 0, 0, 128); a.addColorStop(0, 'rgba(255,214,150,.55)'); a.addColorStop(1, 'rgba(255,190,130,0)'); x.fillStyle = a; x.fillRect(0, 0, 64, 128); const e = x.createLinearGradient(0, 0, 64, 0); e.addColorStop(0, 'rgba(0,0,0,1)'); e.addColorStop(.25, 'rgba(0,0,0,0)'); e.addColorStop(.75, 'rgba(0,0,0,0)'); e.addColorStop(1, 'rgba(0,0,0,1)'); x.globalCompositeOperation = 'destination-out'; x.fillStyle = e; x.fillRect(0, 0, 64, 128);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.MeshBasicMaterial({ map: t, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  for (const [px, w] of [[.1, .62], [.95, .7], [.55, 1.7]]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, 4.6), m); p.position.set(px - .52, 1.12, -.85); p.rotation.set(-1.05, 0, .24); room.add(p); }
}
export async function loadTown() {
  if (town.children.length) return; const names = ['cafe', 'shop', 'vhouse', 'library', 'tree1', 'tree3', 'bench', 'clock', 'bus'], gs = await Promise.all(names.map(loadGlb)), M = {};
  names.forEach((n, i) => { const g = gs[i].scene, f = FIT[n]; g.scale.setScalar(f.s); g.position.fromArray(f.p); const w = new THREE.Group(); w.add(g); g.traverse(o => { if (!o.isMesh) return; o.frustumCulled = false; const m = o.material; o.material = new THREE.MeshToonMaterial({ map: m.map, color: m.map ? 0xffffff : m.color, vertexColors: m.vertexColors, emissive: 0xffffff, emissiveMap: m.map, emissiveIntensity: m.map ? .42 : 0, transparent: m.transparent, opacity: m.opacity }); }); M[n] = w; });
  const at = (n, x, z, ry, s = 1) => { const o = M[n].clone(); o.position.set(x, 0, z); o.rotation.y = ry; o.scale.setScalar(s); town.add(o); return o; }, H = Math.PI / 2;
  const plane = (w, d, y, x, z, o) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial(o)); m.rotation.x = -H; m.position.set(x, y, z); town.add(m); return m; };
  plane(120, 60, -.02, 0, -14, { map: gardenMap('walk', 40, 20), color: 0xffe9d6 }); plane(120, 7, 0, 0, 4.2, { color: 0x8a90a8 }); plane(120, .25, .02, 0, .75, { color: 0xffffff }); for (let i = -14; i < 14; i++) plane(1.7, .16, .01, i * 3.4, 4.2, { color: 0xfff3cf }); plane(120, 40, -.02, 0, 27.7, { map: gardenMap('meadow', 30, 10) });
  at('cafe', -7.6, -8.4, -H); at('shop', 5.6, -9.2, -H); at('vhouse', 16, -8.6, -H); at('library', -18.6, -9, -H); at('tree1', -2.1, -5.2, .4); at('tree3', 12.0, -4.2, 0); at('tree1', -13, -4.2, 2); S.bench = at('bench', 3.4, -1.7, 0); at('clock', 1.0, -4.6, -H);
  S.sign = prop('sign', town, 1.7, 0, -.15, 0);
  S.bus = M.bus; town.add(S.bus); S.bus.visible = false; grayable(town, gray.world);
}
export const D = 1.4;   // 橋の床の高さ
export async function loadBridge() {   // 題字の画面でも使う: 橋と海だけ
  if (S.bridge) return; const b = await loadGlb('bridge'), B = {}; for (const o of [...b.scene.children]) { o.material = o.name === 'tunnel' || o.name === 'flags' ? basic({ side: THREE.DoubleSide }) : basic(); B[o.name] = o; } S.bridge = B;
  // 橋の区画は同じ形をくり返し置く。噴水の広場(z 268〜292)と入れかわる2区画だけ別
  const mk = (o, zs, dy = 0) => { const m = new THREE.InstancedMesh(o.geometry, o.material, zs.length), t = new THREE.Matrix4(); zs.forEach((z, i) => m.setMatrixAt(i, t.makeTranslation(0, D + dy, z))); m.frustumCulled = false; sea.add(m); return m; }, all = Array.from({ length: 49 }, (_, i) => 76 + i * 12), hole = [280, 292], keep = all.filter(z => !hole.includes(z));
  { const N = 9, t = new THREE.Matrix4(), im = (o, n) => { const m = new THREE.InstancedMesh(o.geometry, o.material, n); m.frustumCulled = false; sea.add(m); return m; }, nd = im(B.deck, N), fd = im(B.deckFar, keep.length), nl = im(B.lamp, N), fl = im(B.lampFar, keep.length); let was = -1;
    S.near = z => { let i = 0; while (i < keep.length - N && keep[i] < z - 92) i++; if (i === was) return; was = i; let f = 0; keep.forEach((q, j) => { t.makeTranslation(0, D, q); const k = j - i; if (k >= 0 && k < N) { nd.setMatrixAt(k, t); nl.setMatrixAt(k, t); } else { fd.setMatrixAt(f, t); fl.setMatrixAt(f++, t); } }); fd.count = fl.count = f; for (const m of [nd, nl, fd, fl]) m.instanceMatrix.needsUpdate = true; }; S.near(628); } mk(B.flags, keep.filter((z, i) => i % 2 === 0), .5); S.holeDeck = mk(B.deck, hole);
  const floor = (w, d, y, z, o, ro = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial(o)); m.rotation.x = -Math.PI / 2; m.position.set(0, y, z); m.renderOrder = ro; sea.add(m); return m; };
  floor(1700, 1500, -.02, 801, { color: 0x3b9fd0 }); S.waveT = gardenMap('seaglint', 90, 90); floor(1000, 1000, .05, 560, { map: S.waveT, transparent: true, opacity: .75, depthWrite: false }, 2);
  grayable(sea, gray.world);
}
export async function loadSea() {
  await loadBridge(); if (S.bay) return; const [bay, ft] = await Promise.all([loadGlb('sunbay'), loadGlb('fountain'), loadCat()]); const B = S.bridge; S.bay = bay.scene;
  B.pier.position.set(0, D, 26); sea.add(B.pier); B.lighthouse.position.set(7.6, -.2, 41); B.lighthouse.scale.setScalar(1.15); sea.add(B.lighthouse);
  bay.scene.traverse(o => { if (o.isMesh) { const m = o.material; o.material = new THREE.MeshToonMaterial({ map: m.map, color: m.color, vertexColors: m.vertexColors, emissive: m.map ? 0xffffff : m.color, emissiveMap: m.map, emissiveIntensity: .3, transparent: m.transparent, opacity: m.opacity, side: m.side }); } }); for (const n of ['Cape']) { const o = bay.scene.getObjectByName(n); if (o) o.visible = false; } sea.add(bay.scene); S.seaMix = new THREE.AnimationMixer(sea); for (const c of bay.animations) S.seaMix.clipAction(c, bay.scene).play();
  const floor = (w, d, y, z, o, ro = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial(o)); m.rotation.x = -Math.PI / 2; m.position.set(0, y, z); m.renderOrder = ro; sea.add(m); return m; };
  const lag = gardenMap('lagoon', 39, 1); lag.wrapT = THREE.ClampToEdgeWrapping;
  floor(260, 60, 0, -8, { map: gardenMap('seasand', 34, 10) }); floor(400, 200, -.03, -128, { color: 0x83b66c }); floor(468, 42, .035, 30.2, { map: lag, transparent: true });
  S.foam = floor(260, 3.3, .079, 9.2, { map: gardenMap('breaker', 22, 1), transparent: true, depthWrite: false, opacity: .82 }, 3);
  { const f = ft.scene, k = FIT.fountain; f.scale.setScalar(k.s); f.position.fromArray(k.p); f.traverse(o => { if (o.isMesh) { const m = o.material; o.material = new THREE.MeshToonMaterial({ map: m.map, emissive: 0xffffff, emissiveMap: m.map, emissiveIntensity: .45 }); } }); S.fountain = new THREE.Group(); S.fountain.add(f); }
  grayable(sea, gray.world);
}

// ===== キャラ =====
export const S = { bus: null, bridge: null, cast: {} };
export function person(id, first = true) { if (S.cast[id]) return S.cast[id]; const c = id === 'chunk' ? useChunkkunGlb(makeCharacter(LOOKS.mio)) : useGlb(makeCharacter(LOOKS.mio), id, { first }); c.root.visible = false; scene.add(c.root); c.spd = 0; c.on = false; S.cast[id] = c; return c; }
export const place = (c, x, y, z, ry) => { c.root.visible = true; c.root.position.set(x, y, z); if (ry != null) c.root.rotation.y = ry; return c; };
export async function loadCat() {
  if (S.cat) return S.cat; const w = await loadGlb('wildlife'), root = new THREE.Group(), g = new THREE.Group(); g.rotation.y = -Math.PI / 2; g.scale.setScalar(1.5); root.add(g); let fur = null; const legs = [];
  const add = (n, x = 0, y = 0, z = 0, sz = 1, leg) => { const o = w.scene.getObjectByName(n); if (!o) return; const h = new THREE.Group(); h.position.set(x, y, z); h.scale.z = sz; const c = o.clone(); c.traverse(m => { if (m.isMesh) { if (!fur) fur = new THREE.MeshToonMaterial({ map: m.material.map, vertexColors: m.material.vertexColors, emissive: 0x442211, emissiveIntensity: .5 }); m.material = fur; } }); h.add(c); g.add(h); if (leg) legs.push(h); return h; };
  add('CatBody'); S.catTail = add('CatTail', -.2086, .2778, -.0383); add('CatFace'); add('CatDetails'); add('CatEyes'); add('CatFore', .0839, .21, .0495, 1, 1); add('CatFore', .0839, .21, -.0495, -1, 1); add('CatHind', -.1747, .231, -.0646, -1, 1); add('CatHind', -.1747, .231, .0646, 1, 1);
  root.visible = false; scene.add(root); S.cat = root; S.catLegs = legs; S.catIn = g; grayable(root, gray.cat); return root;
}
