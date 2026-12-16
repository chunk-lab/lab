// 建物の「新しい見た目」(Tripo で作ったモデル)。設定の「建物:新しい」のときだけ読む。
// モデルは assets/buildings/ に置く(組み立てで dist/buildings/ にそのまま入る)。
// 当たり判定・入口・テラス席は今までどおり city.js が作る。ここは見た目だけ。
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { textTexture, glow } from './kit.js';
import { regObj, regInst, keyOf } from './edits.js';
import { pm, pmBox } from './premeas.js';   // 前もって測った値(大きさ・高さ)。読み込みでは当てるだけ
// 配置モードで出す名前
export const LABELS = { vhouse: '家', vshop: 'お店', gapt1: 'アパート', cafe: 'カフェ', school: '学校', gamecenter: 'ゲームセンター', shop: 'お店(大)', library: '図書館', home: '家(大)', cinema: '映画館',
  shrine_u: '神社', saisen: '賽銭箱', tent: '占いの館', clock: '時計台', bench: 'ベンチ', piano: 'ピアノ', flowerbed: '花壇', rock: '石', rockf: '岩', tree: '木', flowers: '花', tree1: '木1', tree2: '木2', tree3: '木3', tree_bare: '木(Tripo)', fountain: '噴水',
  'grass1.webp': '草1', 'grass2.webp': '草2', 'grass3.webp': '草3' };
const lab = n => LABELS[n] || n;

// 明るさ: Tripo の絵は光と影を取りのぞくので、もとの絵より暗い。キャラと同じく、絵の色を自分で光らせてパステルの明るさにもどす
export const BLDG_LOOK = { glow: 0.5 };
const NO_GLOW = new Set(['rock', 'rockf']);

// 建物の id → モデル。rotY: モデルの正面を建物の正面(+z)に合わせる回転(ラジアン)
// doorX: ドアの中心の位置(正面の幅に対する割合。中央が0、右が+)。書かなければ今の建物と同じ位置
// sign: モデルの空の看板に字を重ねる位置(正面から見た幅・高さに対する割合。x は中央が0、y は地面が0)
export const NEW_BLDG = {
  cafe: { url: 'buildings/cafe.glb', rotY: -Math.PI / 2, doorX: 0.34, sign: { x: -0.026, y: 0.652, w: 0.3, h: 0.08 } },
  school: { url: 'buildings/school.glb', rotY: -Math.PI / 2 },
  gamecenter: { url: 'buildings/gamecenter.glb', rotY: -Math.PI / 2 },
  shop: { url: 'buildings/shop.glb', rotY: -Math.PI / 2, doorX: 0.26, sign: { x: 0, y: 0.809, w: 0.36, h: 0.08, fg: '#4a6b8a' } },
  library: { url: 'buildings/library.glb', rotY: -Math.PI / 2, doorX: 0, sign: { x: 0, y: 0.402, w: 0.14, h: 0.04, fg: '#6b5a7e' } },
  home: { url: 'buildings/home.glb', rotY: -Math.PI / 2, doorX: 0.26 },
  cinema: { url: 'buildings/cinema.glb', rotY: -Math.PI / 2, sign: { x: -0.2, y: 0.435, w: 0.36, h: 0.08, fg: '#3b3556' } },
};

const SCRIPT_SRC = (() => { try { return (document.currentScript && document.currentScript.src) || ''; } catch (e) { return ''; } })();
const urlOf = u => { try { return SCRIPT_SRC ? new URL(u, SCRIPT_SRC).href : u; } catch (e) { return u; } };
const loader = new GLTFLoader();
loader.setMeshoptDecoder(MeshoptDecoder);
// 建物の版ごとに元のバイト列を保存する。保存できない端末でもそのまま描ける。
const pending = new Set();
// 最初の画面だけを待つ。画面外の建物は近い順に少しずつ追加する。
const starts = new WeakMap();
export function planTownStart(scene, x, z, radius) {
  const later = [];
  const distance = (a, b) => Math.hypot(a - x, b - z);
  const defer = (d, fn) => {
    if (!(d > radius)) return false;
    later.push({ d, fn });
    return true;
  };
  starts.set(scene, { distance, defer });
  return {
    distance, radius,
    resume(stopped) {
      starts.delete(scene);
      later.sort((a, b) => a.d - b.d);
      const next = async () => {
        if (stopped() || !later.length) return;
        try {
          for (const job of later.splice(0, 3)) job.fn();
          await sceneryReady();
        } catch (e) { console.warn('遠景', e); }
        if (later.length && !stopped()) setTimeout(next, 32);
      };
      setTimeout(next, 0);
    },
  };
}
function outside(scene, x, z, size, start) {
  const plan = starts.get(scene);
  return plan && plan.defer(plan.distance(x, z) - size / 2, start);
}
let store;
async function modelBytes(url) {
  const versioned = url.includes('?v=');
  let cache;
  if (versioned) {
    try { cache = await (store ||= caches.open('town-scenery-v1').catch(() => null)); } catch {}
  }
  if (cache) {
    try {
      const saved = await cache.match(url);
      if (saved) return await saved.arrayBuffer();
    } catch {}
  }
  const response = await fetch(url, { cache: versioned ? 'default' : 'no-cache' });
  if (!response.ok) throw Error('GLB ' + response.status);
  if (cache) {
    cache.put(url, response.clone()).then(async () => {
      const old = await cache.keys(url, { ignoreSearch: true });
      for (const key of old) if (key.url !== url) await cache.delete(key);
    }).catch(() => {});
  }
  return response.arrayBuffer();
}
function loadSceneFile(url, ready, _, failed) {
  url = new URL(url, document.baseURI).href;
  const job = modelBytes(url).then(bytes => loader.parseAsync(bytes, new URL('.', url).href))
    .then(ready).catch(error => {
      if (store) store.then(c => c?.delete(url)).catch(() => {});
      if (failed) failed(error); else console.warn('景色の読み込み失敗', url, error);
    });
  pending.add(job);
  job.then(() => pending.delete(job), () => pending.delete(job));
}
// 池を置いた後に読む岩なども含める。
export async function sceneryReady() {
  await bldVersions();
  while (pending.size) await Promise.allSettled([...pending]);
}
// 版の印(組み立てで作る buildings/versions.json)。毎回たしかめるので、作り直した建物がすぐ届く
let verP = null;
// 建物の絵 2K/1K(運営の切りかえ)。1K は buildings/NAME_1k.glb(元の2Kはそのまま残す)
export const BLD1K = (() => { try { return JSON.parse(localStorage.getItem('town:settings') || '{}').bldgTex === '1k'; } catch (e) { return false; } })();
export const bldFile = (f, v) => { const g = BLD1K && v[f.replace('.glb', '_1k.glb')] ? f.replace('.glb', '_1k.glb') : f; return 'buildings/' + g + (v[g] ? '?v=' + v[g] : ''); };
export const bldVersions = () => verP || (verP = fetch(urlOf('buildings/versions.json'), { cache: 'no-cache' }).then(r => (r.ok ? r.json() : {})).catch(() => ({})).then(v => (BV = v)));
let BV = {}; export const bldVer = name => BV[name + '.glb'] || '';   // モデルの版の印(前もって測った値の鍵に入れる。差し替えたら測り直し)

// o: 建物の設計(x, z, w, d, face の向き ry)。モデルを建物の外形(w×d)に合わせて、地面に置く
export function placeBuildingModel(scene, id, o, ry, onDepth) {
  if (outside(scene, o.x, o.z, Math.hypot(o.w, o.d || o.w), () => placeBuildingModel(scene, id, o, ry, onDepth))) return;
  const def = NEW_BLDG[id]; if (!def) return;
  bldVersions().then(v => { const f = def.url.split('/').pop(); loadSceneFile(urlOf(bldFile(f, v)), g => {
    const m = g.scene;
    m.rotation.y = def.rotY || 0;
    m.updateMatrixWorld(true);
    const bb = pmBox(`bld:${f}@${v[f] || ''}:${def.rotY || 0}`, m), sz = bb.getSize(new THREE.Vector3()), c = bb.getCenter(new THREE.Vector3());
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
      const fz = pm(`sign:${f}@${v[f] || ''}:${def.rotY || 0}:${o.w}:${o.d}`, () => { const hits = new THREE.Raycaster(new THREE.Vector3(sx, sy, o.d / 2 + 5), new THREE.Vector3(0, 0, -1)).intersectObject(inner, true); return hits.length ? hits[0].point.z : o.d / 2; });
      const mt = new THREE.MeshBasicMaterial({ map: textTexture(o.sign, { bg: 'rgba(0,0,0,0)', fg: def.sign.fg || '#7a4a32', font: 'bold 70px sans-serif' }), transparent: true, depthWrite: false });
      const pl = new THREE.Mesh(new THREE.PlaneGeometry(def.sign.w * W, def.sign.h * W), mt);
      pl.position.set(sx, sy, fz + 0.06); root.add(pl);
    }
    root.position.set(o.x, 0, o.z); root.rotation.y = ry;
    scene.add(root); regObj(keyOf(id, o.x, o.z), lab(id), root, o.x, o.z, Math.hypot(o.w, o.d || o.w) / 2);
  }, undefined, e => console.warn('建物モデルを読めませんでした', id, e)); });
}

// 町の外の家と木は5区画。座標・向き・寸法は GLB に焼き込み済み。西の道は空けてある。
// 町の当たり判定・影・輪郭には入れない。各区画は同じ窓と木の材質を共有する。
const HORIZON_NAMES = { East: '東', South: '南', SW: '南西', NW: '北西', North: '北' };
const HORIZON_GREEN = { spring: 0xd2f6a1, summer: 0x95db9b, autumn: 0xf6be76, winter: 0xe6f2fa };
let horizonLeaves;
export function placeHorizon(scene) {
  if (starts.get(scene)?.defer(Infinity, () => placeHorizon(scene))) return;
  bldVersions().then(v => loadSceneFile(urlOf(bldFile('horizon.glb', v)), ({ scene: horizon }) => {
    const [houses, trees] = horizon.getObjectByName('East').children;
    glow.window.push(houses.material);
    horizonLeaves = trees.material;
    horizonLeaves.color.setHex(HORIZON_GREEN[treeSeason] ?? HORIZON_GREEN.spring);
    scene.add(horizon);
    for (const block of horizon.children) {
      if (block.name === 'Mountains') continue;
      const { x, z } = block.userData;
      regObj(keyOf('遠景', x, z), '町並み・' + HORIZON_NAMES[block.name], block, x, z, 1);
    }
  }, undefined, e => console.warn('町の遠景を読めませんでした', e)));
}

// ===== 木(Tripo のモデル)。同じモデルをまとめて描く(InstancedMesh)ので、本数が多くても重くなりにくい =====
// 季節: 葉(緑の所)だけ色を変える。秋=紅葉、冬=白っぽく(雪)。幹の色はそのまま
const treeMats = [];
let treeSeason = null;   // いまの季節(木があとから読みこまれても、この季節の色にする)
const TREE_GLOW = 0.32;   // 木は葉の黄緑が強いので、建物より光りを弱める
const TREE_TINT = { autumn: [0xf0a040, 0.85], winter: [0xf4f8fb, 0.8], summer: [0x78cf86, 0.15] };
function tintOf(m) { const u = m.userData.u; if (!u) return; const t = m.userData.pink && treeSeason === 'spring' ? [0xffc4dc, 0.95] : TREE_TINT[treeSeason]; u.uTint.value.set(t ? t[0] : 0xffffff); u.uAmt.value = t ? t[1] : 0; }
// 葉の画像は上から緑・桜・紅葉・雪。季節が変わったときだけ参照先を切り替える。
const ROWS = { spring: [0, 0.25], summer: [0, 0], autumn: [0.5, 0.5], winter: [0.75, 0.75] };
let canopyMaps;
function applyCanopySeason() {
  if (!canopyMaps) return;
  const [green, pink] = ROWS[treeSeason] || ROWS.summer;
  canopyMaps[0].offset.y = green;
  canopyMaps[1].offset.y = pink;
}
export { urlOf as sceneryUrl };
export function loadScenery(name, ready, failed) {
  bldVersions().then(v => loadSceneFile(urlOf(bldFile(name + '.glb', v)), g => ready(g.scene, g.animations),
    undefined, e => { console.warn('景色のモデルを読めませんでした', name, e); failed?.(); }));
}
export function setTreeSeason(s) {
  if (horizonLeaves) horizonLeaves.color.setHex(HORIZON_GREEN[s] ?? HORIZON_GREEN.spring);
  treeSeason = s;
  applyCanopySeason();
  for (const m of treeMats) tintOf(m);
}
function treeMat(src) {
  const m = src.clone();
  m.emissive = new THREE.Color(0xffffff); m.emissiveIntensity = TREE_GLOW; m.userData.day = TREE_GLOW; glow.bld.push(m);
  m.onBeforeCompile = sh => {
    sh.uniforms.uTint = { value: new THREE.Color(0xffffff) }; sh.uniforms.uAmt = { value: 0 }; m.userData.u = sh.uniforms;
    tintOf(m);
    sh.fragmentShader = 'uniform vec3 uTint; uniform float uAmt;\n' + sh.fragmentShader
      .replace('#include <map_fragment>', '#include <map_fragment>\n  float gb = smoothstep(0.05, 0.15, diffuseColor.g - diffuseColor.b);\n  float gm = gb * max(smoothstep(-0.14, -0.04, diffuseColor.g - diffuseColor.r), smoothstep(0.62, 0.75, dot(diffuseColor.rgb, vec3(0.3, 0.55, 0.15))));\n  diffuseColor.rgb = mix(diffuseColor.rgb, uTint * (0.55 + 0.45 * dot(diffuseColor.rgb, vec3(0.33))), gm * uAmt);')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance *= diffuseColor.rgb;');
  };
  const key = 'tree' + treeMats.length; m.customProgramCacheKey = () => key;   // 木ごとに別の組み立てにする(同じだと2本目から色変えが効かない)
  treeMats.push(m);
  return m;
}
// ===== 木: 幹と枝(A=コードで作る/B=幹と葉を作成済みのモデル) + 葉は「葉っぱの絵を貼った板」をたくさん重ねる =====
const texL = new THREE.TextureLoader();
const tex = (u, rep) => { const t = texL.load(urlOf(u)); t.colorSpace = u.includes('_n') ? THREE.NoColorSpace : THREE.SRGBColorSpace; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; } t.anisotropy = 4; return t; };
let leafM = null, leafP = null, barkM = null;
const leafMat = () => leafM || (leafM = treeMat(new THREE.MeshStandardMaterial({ map: tex('trees/leaf.png'), alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.95 })));
const leafMatPink = () => leafP || (leafP = (() => { const m = new THREE.MeshStandardMaterial({ map: tex('trees/leaf.png'), alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.95 }); const t = treeMat(m); t.userData.pink = true; return t; })());   // 桜: 春だけ桜色
const barkMat = () => barkM || (barkM = treeMat(new THREE.MeshStandardMaterial({ map: tex('trees/bark.jpg', 1), normalMap: tex('trees/bark_n.jpg', 1), roughness: 0.92 })));
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
// 葉の板: 中心のまわりに向きばらばらの四角を置く。光は「木全体を1つの球」として当てる(ふんわり丸く見える)
function leafCards(pts, center, r) {
  const P = [], N = [], U = [], I = [];
  const v = new THREE.Vector3(), d = new THREE.Vector3(), e1 = new THREE.Vector3(), e2 = new THREE.Vector3(), nn = new THREE.Vector3();
  for (const c of pts) for (let i = 0; i < c.n; i++) {
    v.set(r() * 2 - 1, r() * 2 - 1, r() * 2 - 1).normalize().multiplyScalar(c.rad * Math.cbrt(r())).add(c.p);
    // ひと塊 = 軸のまわりに45度ずつ回した4枚(上から見ると8方向の羽)+ 軸に直交する1枚(保険)。
    // 塊ごとに軸の向きをばらばらにし、板も1枚ずつ少し傾け・ずらし・大きさを変えて、ふぞろいな立体にする
    d.set(r() * 2 - 1, r() * 2 - 1, r() * 2 - 1).normalize();   // 塊の軸
    e1.set(0, 1, 0).cross(d); if (e1.lengthSq() < 0.01) e1.set(1, 0, 0); e1.normalize(); e2.copy(d).cross(e1).normalize();
    nn.copy(v).sub(center).normalize();
    const quad = (o, A, Bv, h) => { const b = P.length / 3; for (const [a1, a2, uu, vv] of [[-1, -1, 0, 0], [1, -1, 1, 0], [1, 1, 1, 1], [-1, 1, 0, 1]]) { P.push(o.x + (A.x * a1 + Bv.x * a2) * h, o.y + (A.y * a1 + Bv.y * a2) * h, o.z + (A.z * a1 + Bv.z * a2) * h); N.push(nn.x, nn.y, nn.z); U.push(uu, vv); } I.push(b, b + 1, b + 2, b, b + 2, b + 3); };
    const sp = r() * Math.PI;
    for (let k = 0; k < 5; k++) {
      const jit = () => (r() - 0.5) * 0.35, o = v.clone().addScaledVector(e1, jit() * c.size * 0.5).addScaledVector(e2, jit() * c.size * 0.5).addScaledVector(d, jit() * c.size * 0.4);
      const h = c.size / 2 * (0.8 + r() * 0.4);
      if (k < 4) {   // 軸を含む板。45度ずつ回す(少しぶらす)
        const an = sp + k * Math.PI / 4 + (r() - 0.5) * 0.25, w = e1.clone().multiplyScalar(Math.cos(an)).addScaledVector(e2, Math.sin(an)).normalize();
        const ax = d.clone().addScaledVector(w.clone().cross(d), (r() - 0.5) * 0.3).normalize();
        quad(o, w, ax, h);
      } else {   // 軸に直交する1枚(どこから見ても隙間を埋める)
        const t1 = e1.clone().addScaledVector(d, (r() - 0.5) * 0.4).normalize(), t2 = e2.clone().addScaledVector(d, (r() - 0.5) * 0.4).normalize();
        quad(o, t1, t2, h);
      }
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); return g;
}
// A: 幹と枝をコードで作る(先ほど細くなる筒。木の皮の絵と凹凸を貼る)
function makeTreeA(seed, kind) {
  const r = rng(seed), P = [], N = [], U = [], I = [], tips = [];
  const tube = (pts, r0, r1) => {
    const SEG = 6, b = P.length / 3; let len = 0;
    for (let k = 0; k < pts.length; k++) {
      const t = (pts[Math.min(k + 1, pts.length - 1)].clone().sub(pts[Math.max(k - 1, 0)])).normalize();
      const a = Math.abs(t.y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
      const n1 = new THREE.Vector3().crossVectors(t, a).normalize(), n2 = new THREE.Vector3().crossVectors(t, n1).normalize();
      if (k) len += pts[k].distanceTo(pts[k - 1]);
      const rad = r0 + (r1 - r0) * (k / (pts.length - 1));
      for (let j = 0; j <= SEG; j++) { const an = j / SEG * Math.PI * 2, nx = n1.clone().multiplyScalar(Math.cos(an)).add(n2.clone().multiplyScalar(Math.sin(an))); P.push(pts[k].x + nx.x * rad, pts[k].y + nx.y * rad, pts[k].z + nx.z * rad); N.push(nx.x, nx.y, nx.z); U.push(j / SEG, len * 0.7); }
    }
    for (let k = 0; k < pts.length - 1; k++) for (let j = 0; j < SEG; j++) { const a0 = b + k * (SEG + 1) + j, a1 = a0 + SEG + 1; I.push(a0, a1, a0 + 1, a0 + 1, a1, a1 + 1); }
  };
  const grow = (p0, dir, L, n, up) => { const pts = [p0.clone()]; const d = dir.clone(); for (let i = 0; i < n; i++) { d.add(new THREE.Vector3((r() - 0.5) * 0.35, up, (r() - 0.5) * 0.35)).normalize(); pts.push(pts[pts.length - 1].clone().addScaledVector(d, L / n)); } return pts; };
  const S = [{ H: 2.1, nb: 5, L: 1.7, tilt: 0.75, sub: 2 }, { H: 1.7, nb: 5, L: 2.3, tilt: 1.05, sub: 3 }, { H: 2.9, nb: 4, L: 1.1, tilt: 0.6, sub: 2 }][kind];
  const trunk = grow(new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 1, 0), S.H, 4, 0.25);
  tube([new THREE.Vector3(0, -0.1, 0), ...trunk], 0.42, 0.2);
  const top = trunk[trunk.length - 1];
  for (let i = 0; i < S.nb; i++) {
    const an = i / S.nb * Math.PI * 2 + r() * 0.6, tl = S.tilt * (0.8 + r() * 0.4);
    const base = kind === 2 ? trunk[1 + (i % 3)].clone() : top.clone();
    const dir = new THREE.Vector3(Math.cos(an) * Math.sin(tl), Math.cos(tl), Math.sin(an) * Math.sin(tl));
    const br = grow(base, dir, S.L * (0.8 + r() * 0.4), 3, 0.12); tube(br, 0.17, 0.07); tips.push(br[br.length - 1]);
    for (let j = 0; j < S.sub; j++) {
      const from = br[1 + Math.floor(r() * 2)], sd = dir.clone().add(new THREE.Vector3(r() - 0.5, 0.4, r() - 0.5)).normalize();
      const sb = grow(from, sd, S.L * 0.55, 2, 0.15); tube(sb, 0.07, 0.035); tips.push(sb[sb.length - 1]);
    }
  }
  if (kind === 2) tips.push(top.clone().add(new THREE.Vector3(0, 0.5, 0)));
  const center = tips.reduce((a, b) => a.add(b), new THREE.Vector3()).multiplyScalar(1 / tips.length);
  const bark = new THREE.BufferGeometry(); bark.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); bark.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); bark.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); bark.setIndex(I);
  return { bark, leaf: leafCards(tips.map(p => ({ p, n: 13, rad: 0.85, size: 1.5 })), center, r) };
}
// _flex は房の中心(x,z)、枝先までの曲がりやすさ、葉の縁のたわみ。幹の根元は重み0。
// 同一の木でも風上から風下へ3時点の波をずらして渡す。配置用行列は変更しない。
function windMaterial(mat) {
  mat.customProgramCacheKey = () => 'canopy-wind-1';
  mat.onBeforeCompile = shader => {
    shader.vertexShader = `attribute vec4 _flex;
      attribute vec4 windKeys;
    ` + shader.vertexShader.replace('#include <begin_vertex>', `
      #include <begin_vertex>
      #ifdef USE_INSTANCING
        if (windKeys.w > 0.0 && _flex.z > 0.0) {
          vec3 breeze = vec3(0.944, 0., 0.33);
          vec2 axis = vec2(dot(instanceMatrix[0].xyz, breeze), dot(instanceMatrix[2].xyz, breeze));
          float side = clamp(dot(_flex.xy, axis) * .78, -1., 1.);
          float push = mix(windKeys.y, side < 0. ? windKeys.x : windKeys.z, abs(side));
          float lift = (windKeys.x - windKeys.z) * _flex.w;
          transformed.xz += axis * (push * _flex.z + .38 * lift);
          transformed.y += .48 * lift - .16 * push * _flex.z;
        }
      #endif
    `);
  };
}
const placeInst = (scene, geo, mat, mine, crown = false, name = 'tree') => {
  if (!mine.length) return;
  const keys = geo.hasAttribute('_flex') ? new THREE.InstancedBufferAttribute(new Float32Array(mine.length * 4), 4) : null;
  if (keys) { geo.setAttribute('windKeys', keys); windMaterial(mat); }
  const im = new THREE.InstancedMesh(geo, mat, mine.length), M = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0);
  mine.forEach((t, i) => { q.setFromAxisAngle(up, (t.x * 1.7 + t.z * 2.3) % 6.28); M.compose(new THREE.Vector3(t.x, 0, t.z), q, new THREE.Vector3(t.s, t.s, t.s)); im.setMatrixAt(i, M); });
  // 町の木はすべてこの範囲内。葉同士の影による縞を防ぎ、地面には影を落とす。
  im.castShadow = true; im.receiveShadow = !mat.alphaTest;
  im.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 4, 0), 110);
  scene.add(im);
  mine.forEach((t, i) => {
    regInst(keyOf(name, t.x, t.z), lab(name), im, i, t.x, t.z, 1.6 * (t.s || 1));
    if (keys) t[crown ? 'crown' : 'trunk'] = { keys, i };
  });
};
// list: [{x, z, s}]  s=大きさ。種類は場所で決まる(毎回同じ木が同じ場所に立つ)
export function placeTrees(scene, list, style = 'A') {
  if (!list.length) return;
  const pick = (t, n) => ((Math.floor(t.x * 7.3 + t.z * 3.1) % n) + n) % n;
  if (style === 'mix') {   // 見くらべ用: AとBを半分ずつ
    const half = t => ((Math.floor(t.x * 1.9 + t.z * 5.7) % 2) + 2) % 2;
    placeTrees(scene, list.filter(t => !half(t)), 'A'); placeTrees(scene, list.filter(half), 'B'); return;
  }
  if (style === 'A') {
    for (let k = 0; k < 3; k++) { const mine = list.filter(t => pick(t, 3) === k); if (!mine.length) continue; const T = makeTreeA(101 + k * 17, k); placeInst(scene, T.bark, barkMat(), mine); placeInst(scene, T.leaf, leafMat(), mine, true); }
    return;
  }
  // B: 幹・枝と葉群の位置、形、色、向きはすべてモデルに収録。木の配置キーは共通。
  loadScenery('canopy', model => {
    const trunk = model.getObjectByName('Trunk'), crown = model.getObjectByName('Crown');
    placeInst(scene, trunk.geometry, trunk.material, list);
    const normal = list.filter(t => !t.pink), pink = list.filter(t => t.pink);
    const green = crown.material, blossom = green.clone();
    blossom.map = green.map.clone();
    canopyMaps = [green.map, blossom.map];
    applyCanopySeason();
    placeInst(scene, crown.geometry, green, normal, true);
    placeInst(scene, model.getObjectByName('Bloom').geometry, blossom, pink, true);
  });
}

// ===== 小物(花壇など): モデルの長い辺を x にそろえて、長い辺を len(m)にする =====
export const showroomUrl = () => urlOf('showroom.html');
// 地面に貼る絵(草のかたまりなど)。透明なところは抜く。同じ絵は1回だけ読む
const decalTex = {};
export function groundDecal(scene, file, x, z, w, ry, y = 0.03, hAt = null, noReg = false) {   // hAt(x,z): その場所の地面の高さ。あれば絵を地面の形に沿わせて曲げる
  const t = decalTex[file] || (decalTex[file] = new THREE.TextureLoader().load(urlOf('buildings/' + file)));
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1, 16, 16), new THREE.MeshStandardMaterial({ map: t, transparent: true, alphaTest: 0.35, depthWrite: false, roughness: 1 }));
  m.receiveShadow = true; m.renderOrder = 1; scene.add(m); if (!noReg) regObj(keyOf(file, x, z), lab(file), m, x, z, w / 2);
  const build = asp => {   // 縦横比が分かってから、世界の座標で形を作る
    const g = m.geometry, P = g.attributes.position, c = Math.cos(ry), s = Math.sin(ry);
    for (let k = 0; k < P.count; k++) { const u = P.getX(k) * w, v = -P.getY(k) * w * asp, wx = x + u * c + v * s, wz = z - u * s + v * c;
      P.setXYZ(k, wx, (hAt ? hAt(wx, wz) : 0) + y, wz); }
    P.needsUpdate = true; g.computeVertexNormals(); g.computeBoundingSphere(); };
  const go = () => { const im = t.image; if (im && im.width) { build(im.height / im.width); return true; } };
  if (!go()) { const iv = setInterval(() => { if (go()) clearInterval(iv); }, 200); }
  return m;
}
   // 建物の見本(運営の確認用)
function loadModel(name, cb, failed = e => console.warn('モデルを読めませんでした', name, e)) {
  bldVersions().then(v => loadSceneFile(urlOf(bldFile(name + '.glb', v)), g => {
    g.scene.traverse(n => { if (!n.isMesh) return; n.castShadow = true; n.receiveShadow = true; n.material = withGlow(n.material); });
    cb(g.scene);
  }, undefined, failed)).catch(failed);
}
function withGlow(mt) { if (mt && mt.map && !mt.userData.bldGlow) { mt.userData.bldGlow = true; mt.userData.day = BLDG_LOOK.glow; mt.emissive = new THREE.Color(0xffffff); mt.emissiveMap = mt.map; mt.emissiveIntensity = mt.userData.day; glow.bld.push(mt); } return mt; }
function fitGroup(m, len, rotLong = true, key = '') {   // key: モデルの名前(前もって測った外形の箱を引く)
  let bb = pmBox(`fit:${key}@${bldVer(key.split(":")[0])}:${m.rotation.x || 0}:0`, m), sz = bb.getSize(new THREE.Vector3());
  if (rotLong && sz.z > sz.x) { m.rotation.y = Math.PI / 2; bb = pmBox(`fit:${key}@${bldVer(key.split(":")[0])}:${m.rotation.x || 0}:90`, m); sz = bb.getSize(new THREE.Vector3()); }
  const k = len / Math.max(sz.x, sz.z), c = bb.getCenter(new THREE.Vector3());
  const inner = new THREE.Group(); inner.add(m); inner.scale.setScalar(k); m.position.set(-c.x, -bb.min.y, -c.z);
  return inner;
}
export function placeProp(scene, name, x, z, ry, len) {
  if (outside(scene, x, z, len, () => placeProp(scene, name, x, z, ry, len))) return;
  placeLoaded(name, src => { let m = src.clone(true); if (MODEL_RX[name]) { const w = new THREE.Group(); m.rotation.x = MODEL_RX[name]; w.add(m); m = w; } const root = new THREE.Group(); root.add(fitGroup(m, len, true, name + (MODEL_RX[name] ? ':rx' : ''))); root.position.set(x, 0, z); root.rotation.y = ry; scene.add(root); regObj(keyOf(name, x, z), lab(name), root, x, z, len / 2 + 0.5); });
}
// 同じモデルを何か所にも置く物(ベンチなど)は、1回だけ読んで写す
const MCACHE = new Map();
function loadOnce(name) {
  const cached = MCACHE.get(name);
  if (cached) return cached;
  const job = new Promise((resolve, reject) => loadModel(name, resolve, reject));
  MCACHE.set(name, job);
  job.catch(error => {
    // 失敗した要求だけを外し、次に必要になったときに読み直す。
    if (MCACHE.get(name) === job) MCACHE.delete(name);
    console.warn('モデルを読めませんでした', name, error);
  });
  return job;
}
// 読み込み失敗は共有元で一度だけ報告し、配置を見送る。
function placeLoaded(name, place) {
  loadOnce(name).then(place, () => {}).catch(e => console.warn('モデルの配置失敗', name, e));
}
// 置く物: fit = { len: 長い辺(m) } か { h: 高さ(m) }。ry はモデルの向きの補正(MODEL_RY)をたしてから回す
export function placeModel(scene, name, x, z, ry, fit, onPlaced) {
  if (outside(scene, x, z, fit.len || fit.h || 2, () => placeModel(scene, name, x, z, ry, fit, onPlaced))) return;
  placeLoaded(name, src => {
    const m = src.clone(true); let g;
    if (fit.h != null) { const bb = pmBox(`h:${name}@${bldVer(name)}`, m), sz = bb.getSize(new THREE.Vector3()), c = bb.getCenter(new THREE.Vector3()), k = fit.h / sz.y; g = new THREE.Group(); g.add(m); m.position.set(-c.x, -bb.min.y, -c.z); g.scale.setScalar(k); }
    else g = fitGroup(m, fit.len, false, name);
    if (fit.sy) g.scale.y *= fit.sy;   // 高さだけつぶす(池の岸など)
    const root = new THREE.Group(); root.add(g); root.position.set(x, fit.y || 0, z); root.rotation.y = ry + (MODEL_RY[name] ?? -Math.PI / 2); scene.add(root);
    if (NO_GLOW.has(name)) root.traverse(n => { if (n.isMesh && n.material) { n.material.userData.day = 0; n.material.emissiveIntensity = 0; } });   // 石などは自分で光らせない(夜・雨で地面と同じように暗くなる)
    if (!fit.noReg && name !== 'pond') regObj(keyOf(name, x, z), lab(name), root, x, z, (fit.len || fit.h || 2) / 2 + 0.5);
    onPlaced && onPlaced(root);
  });
}
// 神社(ユーザーが用意したモデル。正面が+Z): 本殿を幅 w で置き、正面の階段の前に賽銭箱を置く
export function placeShrine(scene, x, z, w) {
  if (outside(scene, x, z, w, () => placeShrine(scene, x, z, w))) return;
  loadModel('shrine_u', m => {
    let bb = pmBox('shrine_u@' + bldVer('shrine_u'), m); const sz = bb.getSize(new THREE.Vector3()), c = bb.getCenter(new THREE.Vector3());
    const k = w / sz.x, g = new THREE.Group(); g.add(m); m.position.set(-c.x, -bb.min.y, -c.z); g.scale.setScalar(k); g.position.set(x, 0, z); scene.add(g); regObj(keyOf('shrine_u', x, z), lab('shrine_u'), g, x, z, w / 2 + 1);
    const front = z + sz.z * k / 2;
    loadModel('saisen', s => { const sg = fitGroup(s, 1.6, false, 'saisen'); sg.position.set(x, 0, front + 0.7); scene.add(sg); regObj(keyOf('saisen', x, front + 0.7), lab('saisen'), sg, x, front + 0.7, 1.2); });
  });
}
// 噴水: モデルを置いてから、上から光線を当てて「水槽の底」「皿の底」「皿のふち」「てっぺん」の高さを測り、そこに水を張る
export function placeFountain(scene, x, z, R, makeWater) {
  if (outside(scene, x, z, 2 * R, () => placeFountain(scene, x, z, R, makeWater))) return;
  loadModel('fountain', m => {
    const g = fitGroup(m, R * 2, false, 'fountain'); g.updateMatrixWorld(true);
    const { top, poolFloor, rim, edge, dishFloor } = pm(`fountain@${bldVer('fountain')}:${R}`, () => {   // 前もって測った高さ(表にないときだけ、上から光線を当てて測る)
      const ray = new THREE.Raycaster(), dn = new THREE.Vector3(0, -1, 0);
      const hitY = (rx) => { ray.set(new THREE.Vector3(rx, 50, 0), dn); const h = ray.intersectObject(g, true); return h.length ? h[0].point.y : 0; };
      const top = hitY(0), poolFloor = hitY(R * 0.72), rim = hitY(R * 0.985);
      let edge = R * 0.2, dishFloor = hitY(R * 0.22);
      for (let rx = R * 0.22; rx < R * 0.8; rx += R * 0.02) { const y = hitY(rx); if (y < dishFloor - 0.4) break; edge = rx; }
      return { top, poolFloor, rim, edge, dishFloor }; });
    const pool = Math.min(poolFloor + 0.3, rim - 0.06), bowlY = dishFloor + 0.12;
    makeWater({ pool, poolR: R * 0.93, bowlY, bowlR: Math.max(0.3, edge - 0.08), sheetR: edge + 0.02, spray: top + 0.05 });
    const root = new THREE.Group(); root.add(g); root.position.set(x, 0, z); scene.add(root);
  });
}

// ===== 町並みの建物(店・アパート・家): 種類ごとに数種類のモデルを、同じモデルはまとめて描く =====
export const GEN = { shop: ['vshop'], apt: ['gapt1'], house: ['vhouse'] };
// モデルの向き(省略は Tripo の向き=正面が+X)。正面が+Zのモデルは 0
export const MODEL_RY = { vhouse: 0, vshop: 0, shrine_u: 0, saisen: 0, flowerbed: 0, bench: 0, clock: 0 };   // bench: 長い向きがもともと横(元のベンチと同じ向き)
export const MODEL_RX = { flowerbed: -Math.PI / 2 };   // 立てた形で届いたモデルを寝かせる

// 色違い: 1つのモデルの「壁」「屋根」「ひさし」の色だけを替える(形と絵は1つを使い回す)
// どの点がそのパーツかは「同系色か」で決める: 色相が近く、鮮やかさが範囲内。明るさは見ない(陰の濃い所も同じ壁)。
//   木の茶色は壁と同じオレンジ系なので、鮮やかさ(木のほうが濃い)で分ける。
// pick: [色相(度), 色相の幅(度), 鮮やかさの下限, 上限]  base: そのパーツの基本の色(Lab)  L: 元の色の建物の絵の明るさ
// baseTop: 建物の高さのうち下からこの割合までは土台(石)なので壁として塗らない
// roofUp: 屋根は上を向いた面だけにする(よろい戸など、屋根と同じ色の別の物を塗らない)
// roofMin: 屋根は建物の高さのこの割合より上だけ(窓など、屋根と同じ色の別の物を塗らない)
// wood: 木(塗らない部分)の判定。壁の範囲に入っていても、ここに入った点は塗らない。str: どれくらい優先するか
// keep: 塗らない色 [色相, 幅, 鮮やかさの下限, 上限](同系色かで判定。明るさは見ない)
// list: 色違い。null=元の色。値は もらった建物の絵の色(Lab)。色味は「新しい色+元の点のずれ」、明るさは「元の点+絵どうしの明るさの差」
export const VARIANTS = {
  vhouse: { baseTop: 0.13, keep: [[39, 5, 0.18, 0.62]], wood: { pick: [32, 10, 0.53, 0.95], str: 0 }, wall: { pick: [28, 6, 0.30, 0.56], base: [74, 17, 38], L: 84 }, roof: { pick: [111, 35, 0.10, 1.01], base: [56, -16, 14], L: 69 },
    // 色2・色3 は調整パネルで詰めてもらった数字(12/7)
    list: [null, {"wall": [91, -11, 16], "roof": [61, 31, 22], "tune": {"wall": {"pick": [26, 6, 0.3, 0.56], "base": [74, 17, 38], "L": 84, "x": [0, 1.01], "c": [0, 1, 0, 1, 0, 1], "f": [2, 0.03, 0.03, 0.12], "g": [0.02, 0.01]}, "roof": {"pick": [111, 35, 0.1, 1.01], "base": [56, -16, 14], "L": 69, "x": [0, 1.01], "c": [0, 1, 0, 1, 0, 1], "f": [2, 0.03, 0.03, 0.12], "g": [0.02, 0.01]}, "wood": {"pick": [32, 10, 0.53, 0.95], "str": 0, "x": [0, 1.01], "c": [0, 1, 0, 1, 0, 1], "f": [2, 0.03, 0.03, 0.12], "g": [0.02, 0.01]}, "keep": [[39, 5, 0.18, 0.62]], "baseTop": 0.12, "roofMin": 0, "roofUp": false}}, {"wall": [84, 8, -7], "roof": [59, 1, -16], "tune": {"wall": {"pick": [28, 6, 0.3, 0.56], "base": [74, 17, 38], "L": 84, "x": [0, 1.01], "c": [0, 1, 0, 1, 0, 1], "f": [2, 0.03, 0.03, 0.12], "g": [0.02, 0.01]}, "roof": {"pick": [111, 35, 0.1, 1.01], "base": [56, -16, 14], "L": 69, "x": [0, 1.01], "c": [0, 1, 0, 1, 0, 1], "f": [2, 0.03, 0.03, 0.12], "g": [0.02, 0.01]}, "wood": {"pick": [32, 10, 0.53, 0.95], "str": 0, "x": [0, 1.01], "c": [0, 1, 0, 1, 0, 1], "f": [2, 0.03, 0.03, 0.12], "g": [0.02, 0.01]}, "keep": [[39, 5, 0.18, 0.62]], "baseTop": 0.12, "roofMin": 0.25, "roofUp": false}}] },   // 元(ghouse3)・ghouse1・ghouse2
  vshop: { baseTop: 0.07, roofUp: true, roofMin: 0.63, keep: [[39, 5, 0.18, 0.62]], wood: { pick: [26, 10, 0.57, 1.01], str: 0 }, wall: { pick: [28, 6, 0.36, 0.58], base: [78, 14, 33], L: 83 }, roof: { pick: [134, 22, 0.12, 1.01], base: [65, -17, 10], L: 69 }, awn: { pick: [14, 7, 0.45, 1.01], base: [60, 36, 40], L: 76 },
    // 色2・色3 は調整パネルで詰めてもらった数字(12/7)
    list: [null, {"wall": [79, -21, 20], "roof": [49, 42, 25], "awn": [58, -12, 26], "tune": {"wall": {"pick": [28, 6, 0.36, 0.58], "base": [78, 14, 33], "L": 83, "x": [0, 1.01], "c": [0, 1, 0, 1, 0, 1], "f": [2, 0.03, 0.03, 0.12], "g": [0.02, 0.01]}, "roof": {"pick": [134, 22, 0.12, 1.01], "base": [65, -17, 10], "L": 69, "x": [0, 1.01], "c": [0, 1, 0, 1, 0, 1], "f": [2, 0.03, 0.03, 0.12], "g": [0.02, 0.01]}, "awn": {"pick": [14, 7, 0.45, 1.01], "base": [60, 36, 40], "L": 76, "x": [0, 1.01], "c": [0, 1, 0, 1, 0, 1], "f": [2, 0.03, 0.03, 0.12], "g": [0.02, 0.01]}, "wood": {"pick": [26, 10, 0.57, 1.01], "str": 0, "x": [0, 1.01], "c": [0, 1, 0, 1, 0, 1], "f": [2, 0.03, 0.03, 0.12], "g": [0.02, 0.01]}, "keep": [[39, 5, 0.18, 0.62]], "baseTop": 0.07, "roofMin": 0.17, "roofUp": true}}, {"wall": [77, -14, -17], "roof": [48, 3, -17], "awn": [52, 6, -22], "tune": {"wall": {"pick": [28, 6, 0.36, 0.58], "base": [78, 14, 33], "L": 83, "x": [0, 1.01], "c": [0, 1, 0, 1, 0, 1], "f": [2, 0.03, 0.03, 0.12], "g": [0.02, 0.2]}, "roof": {"pick": [134, 50, 0.12, 1.01], "base": [65, -17, 10], "L": 69, "x": [0, 1.01], "c": [0, 1, 0, 1, 0, 1], "f": [2, 0.03, 0.03, 0.12], "g": [0.02, 0.01]}, "awn": {"pick": [14, 7, 0.45, 1.01], "base": [60, 36, 40], "L": 76, "x": [0, 1.01], "c": [0, 1, 0, 1, 0, 1], "f": [2, 0.03, 0.03, 0.12], "g": [0.02, 0.01]}, "wood": {"pick": [26, 10, 0.57, 1.01], "str": 0, "x": [0, 1.01], "c": [0, 1, 0, 1, 0, 1], "f": [2, 0.03, 0.03, 0.12], "g": [0.02, 0.01]}, "keep": [[39, 5, 0.18, 0.62]], "baseTop": 0.07, "roofMin": 0.18, "roofUp": true}}] },   // 元(gshop1)・gshop2・gshop3
  gapt1: { roofMin: 0.8, wall: { pick: [11, 9, 0.28, 0.48], base: [70, 28, 17], L: 74 }, roof: { pick: [160, 28, 0.12, 1.01], base: [55, -25, 4], L: 60 },
    list: [null, { wall: [73, -2, -13], roof: [63, -2, -3] }] },   // 元(gapt1)・gapt2
};
const RECOL_GLSL = `
uniform vec4 uWP; uniform vec3 uWB; uniform vec4 uWD; uniform vec4 uRP; uniform vec3 uRB; uniform vec4 uRD; uniform vec4 uAP; uniform vec3 uAB; uniform vec4 uAD; uniform vec4 uWX; uniform vec4 uRX; uniform vec4 uAX; uniform vec3 uWC0; uniform vec3 uWC1; uniform vec3 uRC0; uniform vec3 uRC1; uniform vec3 uAC0; uniform vec3 uAC1; uniform vec4 uKP; uniform vec4 uKX; uniform vec3 uKC0; uniform vec3 uKC1; uniform float uKS; uniform float uKHi; uniform vec4 uWF; uniform vec4 uRF; uniform vec4 uAF; uniform vec4 uKF; uniform vec4 uK[6]; uniform float uDbg; uniform vec3 uHy; uniform float uUpOnly; uniform float uRoofMin; varying float vHy; varying float vNy;
vec3 rgb2hsv_(vec3 c){vec4 K=vec4(0.,-1./3.,2./3.,-1.);vec4 p=mix(vec4(c.bg,K.wz),vec4(c.gb,K.xy),step(c.b,c.g));vec4 q=mix(vec4(p.xyw,c.r),vec4(c.r,p.yzx),step(p.x,c.r));float d=q.x-min(q.w,q.y);return vec3(abs(q.z+(q.w-q.y)/(6.*d+1e-10)),d/(q.x+1e-10),q.x);}
vec3 lin2lab_(vec3 c){ vec3 x=mat3(0.4124,0.2126,0.0193,0.3576,0.7152,0.1192,0.1805,0.0722,0.9505)*c; x/=vec3(0.95047,1.,1.08883);
  vec3 f=mix(x*7.787+16./116.,pow(max(x,1e-6),vec3(1./3.)),step(0.008856,x)); return vec3(116.*f.y-16.,500.*(f.x-f.y),200.*(f.y-f.z)); }
vec3 lab2lin_(vec3 l){ float fy=(l.x+16.)/116.; vec3 f=vec3(fy+l.y/500.,fy,fy-l.z/200.);
  vec3 x=mix((f-16./116.)/7.787,f*f*f,step(0.206893,f))*vec3(0.95047,1.,1.08883);
  return max(mat3(3.2406,-0.9689,0.0557,-1.5372,1.8758,-0.2040,-0.4986,0.0415,1.0570)*x,0.); }
// F: 境目のぼかし幅 [色相(度), 鮮やかさ下限側, 鮮やかさ上限側, これより暗い所は除外]  G: [明るさのぼかし, 赤緑青の割合のぼかし]
float w_(vec3 h, vec4 P){ if (P.y <= 0.) return 0.; float dh=abs(fract(h.x-P.x+.5)-.5)*360.;
  return (1.-smoothstep(P.y-2.,P.y,dh))*smoothstep(P.z-.03,P.z,h.y)*(1.-smoothstep(P.w,P.w+.03,h.y))*step(.12,h.z); }
float wf_(vec3 h, vec4 P, vec4 F){ if (P.y <= 0.) return 0.; float dh=abs(fract(h.x-P.x+.5)-.5)*360.;
  return (1.-smoothstep(P.y-max(F.x,1e-3),P.y,dh))*smoothstep(P.z-max(F.y,1e-4),P.z,h.y)*(1.-smoothstep(P.w,P.w+max(F.z,1e-4),h.y))*step(F.w,h.z); }
// X: [明るさの下限, 上限]  C0/C1: 赤・緑・青の割合(合計1)の下限/上限
float x_(vec3 h, vec3 c, vec4 X, vec3 C0, vec3 C1){ vec3 r=c/max(c.r+c.g+c.b,1e-4); float gx=max(X.z,1e-4), gc=max(X.w,1e-4);
  vec3 lo=smoothstep(C0-gc,C0,r), hi=1.-smoothstep(C1,C1+gc,r);
  return smoothstep(X.x-gx,X.x,h.z)*(1.-smoothstep(X.y,X.y+gx,h.z))*lo.r*lo.g*lo.b*hi.r*hi.g*hi.b; }
vec3 to_(vec3 p, vec3 B, vec4 T){ return vec3(p.x+T.x-T.w, T.y+p.y-B.y, T.z+p.z-B.z); }
float roofOK_(){ if (uUpOnly < .5 && uRoofMin <= 0.) return 1.;   // 屋根: 上を向いた面か、軒より上の所
  float up = uUpOnly > .5 ? smoothstep(.15,.3,abs(vNy)) : 0., hi = uRoofMin > 0. ? smoothstep(uRoofMin-.01,uRoofMin,vHy) : 0.; return max(up,hi); }
vec3 recol_(vec3 lin){
  vec3 sc=pow(max(lin,0.),vec3(1./2.2)), h=rgb2hsv_(sc), lab=lin2lab_(lin);
  float kw=0.; for (int i=0;i<6;i++) kw=max(kw,w_(h,uK[i]));   // 塗らない色(同系色かで判定)
  kw=max(kw,wf_(h,uKP,uKF)*x_(h,sc,uKX,uKC0,uKC1)*uKS);   // 木(調整パネルの「木」): ここに入った点は塗らない
  float base=1.-smoothstep(uHy.z,uHy.z+.01,vHy);   // 土台(建物の下の方)は壁として塗らない
  float aw=wf_(h,uAP,uAF)*x_(h,sc,uAX,uAC0,uAC1)*(1.-kw), ww=wf_(h,uWP,uWF)*x_(h,sc,uWX,uWC0,uWC1)*(1.-aw)*(1.-kw)*(1.-base), rw=wf_(h,uRP,uRF)*x_(h,sc,uRX,uRC0,uRC1)*(1.-ww)*(1.-aw)*(1.-kw)*roofOK_();   // 屋根は上を向いた面だけ(よろい戸などは塗らない)
  if (uDbg > 0.5) { vec3 o=lin*.35; o=mix(o,vec3(1.,0.,1.),ww); o=mix(o,vec3(0.,.9,1.),rw); o=mix(o,vec3(1.,.9,0.),aw); o=mix(o,vec3(1.,0.,0.),max(kw,base*wf_(h,uWP,uWF)*x_(h,sc,uWX,uWC0,uWC1))*.8); return o; }   // 確認用: 壁=ピンク 屋根=水色 ひさし=黄 塗らない=赤
  if (uKHi > 0.5 && kw > 0.) return mix(lin, vec3(1.,0.,0.), kw*.75);   // 「木」タブを開いている間: 塗らない所を赤で見せる
  if (aw+ww+rw <= 0.) return lin;
  vec3 p=lab, q=p; q=mix(q,to_(p,uAB,uAD),aw); q=mix(q,to_(p,uWB,uWD),ww); q=mix(q,to_(p,uRB,uRD),rw);
  return lab2lin_(q);
}`;
// 池の岸などの明るすぎる黄緑を、芝生の色(色相95°・鮮やかさ0.33・明るさ0.71 くらい)に寄せる
// from: [色相(度), 幅(度), これより鮮やかな所だけ]  to: [色相(度), 鮮やかさの倍率, 明るさの倍率]
export function toneMaterial(mat, from = [66, 18, 0.4], to = [95, 0.52, 0.85]) {
  const m = mat.clone();
  const G = `uniform vec3 uTF; uniform vec3 uTT;
vec3 tone_(vec3 lin){ vec3 c=pow(max(lin,0.),vec3(1./2.2));
  vec4 K=vec4(0.,-1./3.,2./3.,-1.);vec4 p=mix(vec4(c.bg,K.wz),vec4(c.gb,K.xy),step(c.b,c.g));vec4 q=mix(vec4(p.xyw,c.r),vec4(c.r,p.yzx),step(p.x,c.r));float d=q.x-min(q.w,q.y);
  vec3 h=vec3(abs(q.z+(q.w-q.y)/(6.*d+1e-10)),d/(q.x+1e-10),q.x);
  float dh=abs(fract(h.x-uTF.x+.5)-.5)*360., w=(1.-smoothstep(uTF.y*.7,uTF.y,dh))*smoothstep(uTF.z-.08,uTF.z,h.y);
  vec3 n=vec3(uTT.x,h.y*uTT.y,min(h.z*uTT.z,1.)); vec3 pp=abs(fract(n.xxx+vec3(1.,2./3.,1./3.))*6.-3.); vec3 r=n.z*mix(vec3(1.),clamp(pp-1.,0.,1.),n.y);
  return pow(mix(c,r,w),vec3(2.2)); }`;
  const u = { uTF: { value: new THREE.Vector3(from[0] / 360, from[1], from[2]) }, uTT: { value: new THREE.Vector3(to[0] / 360, to[1], to[2]) } };
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, u);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + G)
      .replace('#include <map_fragment>', '#include <map_fragment>\n  diffuseColor.rgb = tone_(diffuseColor.rgb);')
      .replace('#include <emissivemap_fragment>', '#ifdef USE_EMISSIVEMAP\n  totalEmissiveRadiance *= tone_(texture2D(emissiveMap, vEmissiveMapUv).rgb);\n#endif');
  };
  m.customProgramCacheKey = () => 'tone1';
  if (m.userData.bldGlow) glow.bld.push(m);
  return m;
}
const varCache = new Map(), recolMats = [];
let recolWoodHi = false;
let recolDbg = typeof location !== 'undefined' && /[?&]mask/.test(location.search);
// 色違いの uniform を、今の VARIANTS の値から作る(調整パネルで値を変えたら呼び直す)
function fillRecolU(ent) {
  const { name, vi, geo, u } = ent, V0 = VARIANTS[name], to = V0.list[vi];
  // 色違いごとの数字(調整パネルで色違いごとに変えたもの)があればそちらを使う
  const T = to.tune || {}, V = { ...V0, ...T };
  const P = part => new THREE.Vector4(...(part ? [part.pick[0] / 360, part.pick[1], part.pick[2], part.pick[3]] : [0, 0, 0, 0]));
  const g = part => part && part.g ? part.g : [0.02, 0.01];
  const X = part => new THREE.Vector4(...(part && part.x ? part.x : [0, 1.01]), ...g(part));
  const F = part => new THREE.Vector4(...(part && part.f ? part.f : [2, 0.03, 0.03, 0.12]));   // 境目のぼかし幅(パネルで変えられる)
  const C = (part, j) => { const c = part && part.c ? part.c : [0, 1, 0, 1, 0, 1]; return new THREE.Vector3(c[j], c[j + 2], c[j + 4]); };   // [赤下,赤上,緑下,緑上,青下,青上]
  const B = part => new THREE.Vector3(...(part ? part.base : [0, 0, 0])), D = (v, part) => new THREE.Vector4(...(v || [0, 0, 0]), part ? part.L : 0);
  const pw = to.wall && V.wall, pr = to.roof && V.roof, pa = to.awn && V.awn;
  const set = (k, v) => { if (u[k]) u[k].value = v; else u[k] = { value: v }; };
  set('uWP', P(pw)); set('uWX', X(pw)); set('uWC0', C(pw, 0)); set('uWC1', C(pw, 1)); set('uWF', F(pw)); set('uWB', B(pw)); set('uWD', D(to.wall, pw));
  set('uRP', P(pr)); set('uRX', X(pr)); set('uRC0', C(pr, 0)); set('uRC1', C(pr, 1)); set('uRF', F(pr)); set('uRB', B(pr)); set('uRD', D(to.roof, pr));
  set('uAP', P(pa)); set('uAX', X(pa)); set('uAC0', C(pa, 0)); set('uAC1', C(pa, 1)); set('uAF', F(pa)); set('uAB', B(pa)); set('uAD', D(to.awn, pa));
  const pk = V.wood && V.wood.pick ? V.wood : null;
  set('uKP', P(pk)); set('uKX', X(pk)); set('uKC0', C(pk, 0)); set('uKC1', C(pk, 1)); set('uKF', F(pk)); set('uKS', pk ? (pk.str ?? 1) : 0);
  set('uK', [...Array(6)].map((_, i) => V.keep && V.keep[i] ? P({ pick: V.keep[i] }) : new THREE.Vector4()));
  let hy = new THREE.Vector3(0, 1, -1);
  if (geo) { geo.computeBoundingBox(); const b = geo.boundingBox; hy = new THREE.Vector3(b.min.y, 1 / (b.max.y - b.min.y), V.baseTop ?? -1); }
  set('uHy', hy); set('uKHi', recolWoodHi ? 1 : 0); set('uUpOnly', V.roofUp ? 1 : 0); set('uRoofMin', V.roofMin || 0); set('uDbg', recolDbg ? 1 : 0);
}
export function refreshVariants(name) { for (const e of recolMats) if (!name || e.name === name) fillRecolU(e); }   // 調整パネル用
export function setRecolWoodHi(on) { recolWoodHi = !!on; for (const e of recolMats) e.u.uKHi.value = on ? 1 : 0; }   // 木(塗らない所)を赤で見せる
export function setRecolDebug(on) { recolDbg = !!on; for (const e of recolMats) e.u.uDbg.value = on ? 1 : 0; }   // 塗る場所の色分け表示
export function variantMaterial(mat, name, vi, geo) {
  const V = VARIANTS[name], to = V && V.list[vi]; if (!to || !mat.map) return mat;
  const key = name + ':' + vi + ':' + mat.uuid + ':' + (geo ? geo.uuid : ''); if (varCache.has(key)) return varCache.get(key);
  const m = mat.clone(), u = {};
  const ent = { m, name, vi, geo, u }; recolMats.push(ent); fillRecolU(ent);
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform vec3 uHy; varying float vHy; varying float vNy;').replace('#include <begin_vertex>', '#include <begin_vertex>\n  vHy = (position.y - uHy.x) * uHy.y; vNy = normalize(objectNormal).y;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + RECOL_GLSL)
      .replace('#include <map_fragment>', '#include <map_fragment>\n  diffuseColor.rgb = recol_(diffuseColor.rgb);')
      .replace('#include <emissivemap_fragment>', '#ifdef USE_EMISSIVEMAP\n  totalEmissiveRadiance *= recol_(texture2D(emissiveMap, vEmissiveMapUv).rgb);\n#endif');
  };
  m.customProgramCacheKey = () => 'recol20';   // 組み立ては共通。色は uniform で変える
  if (m.userData.bldGlow) glow.bld.push(m);
  varCache.set(key, m); return m;
}
const vIndex = (t, n) => ((Math.floor(t.x * 7.1 + t.z * 3.3) % n) + n) % n;
// 場所ごとに使うモデルを決める("x,z" → モデル名)
export const GEN_PIN = {};
// list: [{kind, x, z, ry, w, d}]  正面の幅を w に合わせ、正面を建物の正面の線にそろえる。onDepth(t, 奥行き) で当たり判定を広げる
export function placeGeneric(scene, list, onDepth) {
  const pick = t => { const p = GEN_PIN[Math.round(t.x) + ',' + Math.round(t.z)]; if (p) return p; const a = GEN[t.kind], n = a.length; return a[((Math.floor(t.x * 3.7 + t.z * 5.3) % n) + n) % n]; };
  for (const kind in GEN) GEN[kind].forEach(name => {
    const mine = list.filter(t => GEN[t.kind] && pick(t) === name);
    if (!mine.length) return;
    const build = () => loadModel(name, m => {
      m.rotation.y = MODEL_RY[name] ?? -Math.PI / 2; m.updateMatrixWorld(true);
      const bb = pmBox(`gen:${name}@${bldVer(name)}:${m.rotation.y}`, m), c = bb.getCenter(new THREE.Vector3());
      const W = bb.max.x - bb.min.x, D = bb.max.z - bb.min.z;
      const meshes = []; m.traverse(o => { if (o.isMesh) meshes.push(o); });
      const M = new THREE.Matrix4(), L = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0);
      const nv = VARIANTS[name] ? VARIANTS[name].list.length : 1;
      for (let vi = 0; vi < nv; vi++) {
        const sub = mine.filter(t => vIndex(t, nv) === vi); if (!sub.length) continue;   // 色違いごとに1回で描く
        for (const o of meshes) {
          const im = new THREE.InstancedMesh(o.geometry, variantMaterial(o.material, name, vi, o.geometry), sub.length);
          sub.forEach((t, i) => {
            const k = t.w / W;
            L.makeTranslation(0, 0, t.d / 2).multiply(new THREE.Matrix4().makeScale(k, k, k)).multiply(new THREE.Matrix4().makeTranslation(-c.x, -bb.min.y, -bb.max.z)).multiply(o.matrixWorld);
            q.setFromAxisAngle(up, t.ry); M.compose(new THREE.Vector3(t.x, 0, t.z), q, new THREE.Vector3(1, 1, 1)).multiply(L); im.setMatrixAt(i, M);
          });
          im.castShadow = true; im.receiveShadow = true; im.computeBoundingSphere(); scene.add(im);
          sub.forEach((t, i) => regInst(keyOf(name, t.x, t.z), lab(name), im, i, t.x, t.z, Math.hypot(t.w, t.d) / 2));
        }
      }
      if (onDepth) for (const t of mine) onDepth(t, D * t.w / W);
    });
    const plan = starts.get(scene);
    if (!plan || !plan.defer(Math.min(...mine.map(t => plan.distance(t.x, t.z) - t.w)), build)) build();
  });
}
