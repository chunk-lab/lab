// きせつ:春(桜)・夏・秋(紅葉)・冬(雪・雪だるま)。木の色・地面の色・ふってくるもの・雪だるま。
import * as THREE from 'three';
import { gardenMap } from './kit.js';
import GPATH from './gustpaths.json';   // 突風で飛ぶ葉の飛び方(tools/gen_gustpaths.py で作る。町では当てるだけ)

export const SEASONS = { auto: 'いまの季節', spring: '🌸 春', summer: '🌻 夏', autumn: '🍁 秋', winter: '⛄ 冬' };
export const seasonOf = (d = new Date()) => { const m = d.getMonth() + 1; return m >= 3 && m <= 5 ? 'spring' : m >= 6 && m <= 8 ? 'summer' : m >= 9 && m <= 11 ? 'autumn' : 'winter'; };

const AUTUMN = [0xe8803a, 0xd9503a, 0xf0b53c, 0xc96a2e];
const MAX_MEN = 8;
const rnd = (a, b) => a + Math.random() * (b - a);

function dotTex() {
  const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d', { willReadFrequently: true }), gr = g.createRadialGradient(16, 16, 0, 16, 16, 16);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.55, 'rgba(255,255,255,0.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 32, 32); return new THREE.CanvasTexture(c);
}

// opts: foliage(fn)=葉の材質を順にわたす / groundMats=地面の材質 / colliders=町の当たり判定 / storage
export function createSeasons(scene, { eachFoliage, eachTex = () => {}, trees = [], groundMats = [], colliders = [], storage, onSeason = () => {} }) {
  const base = new Map();   // 材質→もとの色
  const baseOf = m => { if (!base.has(m)) base.set(m, m.color.clone()); return base.get(m); };
  let season = 'summer';

  // ---- ふってくるもの ----
  const N = 1100, BOX = 56, H = 26;
  const pos = new Float32Array(N * 3), col = new Float32Array(N * 3), seed = Array.from({ length: N }, () => ({ x: rnd(-BOX / 2, BOX / 2), y: rnd(0, H), z: rnd(-BOX / 2, BOX / 2), p: rnd(0, 6.28), v: rnd(0.6, 1.4) }));
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const mat = new THREE.PointsMaterial({ size: 0.3, map: dotTex(), vertexColors: true, transparent: true, depthWrite: false, sizeAttenuation: true, alphaTest: 0.02 });
  const pts = new THREE.Points(geo, mat); pts.frustumCulled = false; pts.visible = false; pts.renderOrder = 4; scene.add(pts);
  let kind = null, count = 0, t = 0;
  function setFall(k) {
    kind = k; pts.visible = !!k; if (!k) return;
    count = k === 'snow' ? 1000 : k === 'sakura' ? 420 : 300;
    mat.size = k === 'snow' ? 0.26 : k === 'sakura' ? 0.42 : 0.55;
    const c = new THREE.Color();
    for (let i = 0; i < N; i++) {
      if (k === 'snow') c.setRGB(1, 1, 1);
      else if (k === 'sakura') c.set([0xffc6d9, 0xffd9e6, 0xffb3cc][i % 3]);
      else c.set(AUTUMN[i % 4]);
      col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
    }
    geo.attributes.color.needsUpdate = true; geo.setDrawRange(0, count);
  }

  // ---- 秋:木から落ちる葉(イチョウ・モミジ)。ペラペラの板がひらひら落ちて、地面にしばらく残る ----
  const leaves = (() => {
    const N = 96, autumnCount = 48;
    // イチョウは従来の扇形。カエデと桜は透過画像を使い、輪郭を事前に描いておく。
    const ginkgoS = new THREE.Shape(); ginkgoS.moveTo(0, -0.17); ginkgoS.lineTo(-0.012, -0.05);
    for (let k = 0; k <= 12; k++) { const a = Math.PI * (0.86 - k * 0.72 / 12) , r = k === 6 ? 0.13 : 0.17; ginkgoS.lineTo(Math.cos(a) * r, -0.05 + Math.sin(a) * r); }
    ginkgoS.lineTo(0.012, -0.05); ginkgoS.lineTo(0, -0.17);
    const maple = gardenMap('maple_tip'), sakura = gardenMap('sakura_tip'), leafTip = gardenMap('leaf_tip');   // leaf_tip=普通の形の葉(tools/gen_leaf_tip.py)
    const petal = new THREE.PlaneGeometry(0.094, 0.132);
    const mk = ([geo, cols, map = null]) => {
      const m = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, map, alphaTest: map ? 0.42 : 0 }), N / 2);
      m.frustumCulled = false; m.visible = false; const c = new THREE.Color();
      for (let i = 0; i < N / 2; i++) { c.setHex(cols[i % cols.length]); m.setColorAt(i, c); }
      scene.add(m); return m;
    };
    const autumnSets = [[new THREE.ShapeGeometry(ginkgoS), [0xf2c94c, 0xf5d65e, 0xe9b23a, 0xffe08a]], [new THREE.PlaneGeometry(0.36, 0.36), [0xe8603a, 0xd9433a, 0xf0803c, 0xc9382e], maple]].map(mk);
    const springSets = [[petal, [0xffc6d9, 0xffd6e4, 0xf9b8cc, 0xffe0ea], sakura], [petal, [0xfff0f5, 0xffcfdd, 0xf7aec4, 0xffdbe6], sakura]].map(mk);
    autumnSets.forEach(m => { m.count = autumnCount / 2; });
    let sets = autumnSets;
    const st = Array.from({ length: N }, () => ({ t: 0, wait: Math.random() * 6, x: 0, y: -9, z: 0, p: Math.random() * 6, ry: Math.random() * 6, ground: 0 }));
    const dummy = new THREE.Object3D(); let on = false, near = [], nearT = 0, autumnOn = false, petalOn = false, mode = null;
    const sync = () => { const m = autumnOn ? 'autumn' : petalOn ? 'spring' : null; if (m === mode) return; mode = m; on = !!m; autumnSets.forEach(x => { x.visible = m === 'autumn'; }); springSets.forEach(x => { x.visible = m === 'spring'; }); if (m) sets = m === 'autumn' ? autumnSets : springSets; near = []; nearT = 0; st.forEach(l => { l.wait = Math.random() * 4; l.y = -9; l.ground = 0; }); };
    // 共通の風向き。枝・葉は同じ波を追い、枝が少し遅れて戻る。単位はメートル。
    const gust = [0,.005,.018,.041,.073,.112,.155,.194,.213,.219,.214,.193,.171,.15,.128,.119,.123,.146,.166,.174,.171,.158,.134,.105,.084,.07,.069,.076,.085,.092,.09,.082,.068,.05,.032,.016,.004,-.008,-.016,-.021,-.022,-.02,-.016,-.011,-.006,0,.004,.006,.005,.003,.001,0];
    const WX = .944, WZ = .33, GPEAK = .219, GFPS = 20;
    let gustTime = -7, frame = -1, wind = 0, nearby = [], gustNear = [];
    function breeze(dt, cam) {
      gustTime += dt;
      if (gustTime < 0) return;
      const key = Math.floor(gustTime * GFPS);
      if (key === frame) return;
      if (frame < 0) {
        gustNear = trees.filter(t => t.crown && Math.hypot(t.x - cam.x, t.z - cam.z) < 28);
        for (const t of gustNear) {
          t.delay = Math.round(7 + .24 * ((t.x - cam.x) * WX + (t.z - cam.z) * WZ));
        }
      }
      if (frame < 13 && key >= 13 && cam) gustBurst(season === 'spring' ? gustNear.filter(t => t.pink) : gustNear, cam);
      frame = key; wind = gust[key - 10] || 0;
      for (const t of gustNear) {
        const n = key - t.delay;
        const a = gust[n] || 0, b = gust[n - 3] || 0, c = gust[n - 6] || 0;
        t.crown.keys.setXYZW(t.crown.i, a, b, c, a || b || c ? 1 : 0);
        t.crown.keys.needsUpdate = true;
        if (t.trunk) {
          const d = gust[n - 9] || 0;
          t.trunk.keys.setXYZW(t.trunk.i, b, c, d, b || c || d ? 1 : 0);
          t.trunk.keys.needsUpdate = true;
        }
      }
      if (key >= gust.length + 24) { frame = -1; gustTime = -13 - Math.random() * 16; gustNear = []; }
    }
    // 突風でちぎれて飛ぶ葉: 近くの木の葉のふちから、風下へ勢いよく飛ばす(季節の色。冬はなし)
    const GT = 20, GN = 36, gl = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.27, 0.27), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, map: maple, alphaTest: 0.42 }), GN);   // 0〜19=木から、20〜=地面から舞い上がる
    gl.frustumCulled = false; gl.visible = false; scene.add(gl); for (let i = 0; i < GN; i++) gl.setColorAt(i, new THREE.Color(1, 1, 1));   // 色の欄を最初から作る(あとから足すと色が出ない)
    const gs = Array.from({ length: GN }, () => ({ f: -1, land: 0 })), GCOL = { spring: [0xffc6d9, 0xffd6e4, 0xf9b8cc, 0xfff0fa], summer: [0x418e64, 0x4f9a5c, 0x67b755, 0x3a8466], autumn: [0xe8603a, 0xf2c94c, 0xd9433a, 0xf0803c] };
    const GP = GPATH.p, GPN = GPATH.n, GPF = GPATH.fps;
    function gustBurst(trs, cam) {
      const cols = GCOL[season]; if (!cols) return; const c = new THREE.Color();
      gl.material.map = season === 'spring' ? sakura : season === 'summer' ? leafTip : maple;   // 緑の木からは、枝の葉と同じ色の普通の形の葉
      const lying = on ? st.filter(l => l.ground && l.ground < 5 && Math.hypot(l.x - cam.x, l.z - cam.z) < 12) : [];   // 地面に落ちている葉・花びらも、いっしょに舞い上がる
      gs.forEach((g, i) => {
        let x, y, z;
        if (i < GT) { if (!trs.length) { g.f = -1; return; } const tr = trs[i % trs.length], a = Math.random() * 6.28, s = tr.s || 1; x = tr.x + Math.cos(a) * 2.3 * s; z = tr.z + Math.sin(a) * 2.3 * s; y = Math.min(4.5, (2.4 + Math.random() * 2) * s); }
        else { const l = lying[i - GT]; if (l) { x = l.x; z = l.z; l.y = -9; l.ground = 0; l.wait = 2 + Math.random() * 3; } else { const a = Math.random() * 6.28, r = 2 + Math.random() * 7; x = cam.x + Math.cos(a) * r - WX * 3; z = cam.z + Math.sin(a) * r - WZ * 3; } y = 0.03; }
        Object.assign(g, { x0: x, y0: y, z0: z, k: i % GP.length, f: (i % 7) * 2, land: 0, x, y, z, p: Math.random() * 6 });
        gl.setColorAt(i, c.setHex(cols[i % cols.length]));
      });
      gl.instanceColor.needsUpdate = true; gl.visible = true;
    }
    function gustLeaves(dt) {
      if (!gl.visible) return; let alive = 0;
      gs.forEach((g, i) => {
        if (g.f >= 0 && !g.land) {   // 表の位置を当てるだけ(風下=WX,WZ / 横=それと直角)
          g.f += dt * GPF; const j = Math.min(GPN - 1, Math.floor(g.f)) * 3, P = GP[g.k];
          g.x = g.x0 + P[j] * WX - P[j + 2] * WZ; g.z = g.z0 + P[j] * WZ + P[j + 2] * WX; g.y = g.y0 + P[j + 1]; g.p += dt * 9;
          if ((g.y <= 0.03 && g.f > 40) || j >= (GPN - 1) * 3) { g.y = 0.03; g.land = 0.001; }
        } else if (g.land) { g.land += dt; if (g.land > 3) { g.land = 0; g.f = -1; } }
        const fly = g.f >= 0; if (fly) alive++;
        dummy.position.set(g.x || 0, fly ? g.y : -9, g.z || 0);
        if (g.land) dummy.rotation.set(-Math.PI / 2, 0, g.p); else dummy.rotation.set(Math.sin(g.p) * 1.4, g.p, Math.cos(g.p * 1.3) * 1.1);
        dummy.scale.setScalar(fly ? (season === 'spring' ? .44 : .95) * (g.land > 2 ? Math.max(0.001, 3 - g.land) : 1) : 0.001); dummy.updateMatrix(); gl.setMatrixAt(i, dummy.matrix);
      });
      gl.instanceMatrix.needsUpdate = true; if (!alive) gl.visible = false;
    }
    function spawn(l, cam) {
      if (!near.length) { l.y = -9; l.wait = 1; return; }
      const tr = near[Math.floor(Math.random() * near.length)], a = Math.random() * 6.28, r = (1.0 + Math.random() * 0.6) * tr.s;   // 葉のかたまりのふちから
      Object.assign(l, { x: tr.x + Math.cos(a) * r, z: tr.z + Math.sin(a) * r, y: (2.0 + Math.random() * 1.4) * tr.s, t: 0, ground: 0, p: Math.random() * 6, ry: Math.random() * 6, v: 0.45 + Math.random() * 0.35 });
    }
    if (typeof window !== "undefined") window.__gustNow = () => { if (frame >= 0) breeze(5, null); gustTime = 0; frame = -1; };
    return {
      on(v) { autumnOn = !!v; sync(); },   // 秋:イチョウ・モミジ
      petal(v) { petalOn = !!v; sync(); },   // 春:桜の花びら(桜の木からだけ)
      update(dt, cam, night = 0, focus = null, quiet = false) {
        if (on && (nearT -= dt) <= 0) {
          nearT = 1;
          nearby = trees.filter(t => Math.hypot(t.x - cam.x, t.z - cam.z) < 28);
          near = mode === 'spring' ? nearby.filter(t => t.pink) : nearby;
        }
        if (quiet) { if (gl.visible) { gl.visible = false; gs.forEach(g => { g.f = -1; g.land = 0; }); } } else { breeze(dt, focus || cam); gustLeaves(dt); }   // ビーチ・ゴルフ場など場所の中では、町の突風の葉は出さない   // 突風でしなる木は、自分のまわり
        if (!on) return;
        const k0 = 1 - 0.6 * night; sets.forEach(m => m.material.color.setScalar(k0));
        const count = mode === 'spring' ? N : autumnCount;
        for (let i = 0; i < count; i++) {
          const l = st[i];
          if (l.wait > 0) { l.wait -= dt; if (l.wait <= 0) spawn(l, cam); }
          else if (!l.ground) {
            const w = Math.max(0, wind) / GPEAK;   // 突風の強さ(0〜1)
            l.t += dt; l.y -= dt * (l.v * (0.8 + 0.4 * Math.sin(l.t * 2.3 + l.p)) - w * .85); l.x += Math.sin(l.t * 1.6 + l.p) * 0.5 * dt + (0.12 + w * 3 * WX) * dt; l.z += (Math.cos(l.t * 1.2 + l.p) * 0.35 + w * 3 * WZ) * dt;
            if (l.y <= 0.03) { l.y = 0.03; l.ground = 0.001; }
          } else { l.ground += dt; if (l.ground > 6 + (i % 5)) { l.wait = Math.random() * 3; l.y = -9; } }
          dummy.position.set(l.x, l.y, l.z);
          if (l.ground) dummy.rotation.set(-Math.PI / 2, 0, l.ry);
          else dummy.rotation.set(Math.sin(l.t * 2.6 + l.p) * 1.1, l.ry + l.t * 0.8 + wind * 6, Math.cos(l.t * 3.1 + l.p) * 0.9);   // ひらひら回る
          const k = l.ground > 5 ? Math.max(0.001, 1 - (l.ground - 5)) : l.y < -5 ? 0.001 : 1;
          dummy.scale.setScalar(k); dummy.updateMatrix();
          sets[i & 1].setMatrixAt(i >> 1, dummy.matrix);
        }
        sets.forEach(m => { m.instanceMatrix.needsUpdate = true; });
      },
      dispose() { autumnSets.concat(springSets).forEach(m => scene.remove(m)); },
    };
  })();

  // ---- 雪だるま ----
  const men = [];   // {g, x, z, born, built}
  const snowM = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95 });
  const coalM = new THREE.MeshStandardMaterial({ color: 0x2a2630, roughness: 0.8 });
  const noseM = new THREE.MeshStandardMaterial({ color: 0xff8a3c, roughness: 0.7 });
  const scarfM = new THREE.MeshStandardMaterial({ color: 0xe86a8a, roughness: 0.9 });
  function makeMan() {
    const g = new THREE.Group(), s = (r, y, m = snowM) => { const o = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 14), m); o.position.y = y; o.castShadow = true; g.add(o); return o; };
    const b = s(0.5, 0.45), mid = s(0.36, 1.1), head = s(0.27, 1.62);
    const eye = x => { const e = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), coalM); e.position.set(x, 1.68, 0.24); head.parent.add(e); return e; };
    eye(-0.09); eye(0.09);
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.22, 10), noseM); nose.rotation.x = Math.PI / 2; nose.position.set(0, 1.62, 0.34); g.add(nose);
    const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.05, 8, 20), scarfM); scarf.rotation.x = Math.PI / 2; scarf.position.y = 1.39; g.add(scarf);
    for (const dy of [0.95, 1.2]) { const bt = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), coalM); bt.position.set(0, dy, 0.35 - (dy - 0.95) * 0.1); g.add(bt); }
    g.userData.parts = [b, mid, head, nose, scarf];
    return g;
  }
  let held = null;   // 町で持っている雪だるま
  const fragGeo = new THREE.SphereGeometry(1, 8, 6), fragMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.75 });
  const flyers = [];   // 投げた雪だるま
  const save = () => storage && storage.set('snowmen', men.map(m => ({ x: +m.x.toFixed(2), z: +m.z.toFixed(2) })));
  function addMan(x, z, instant) {
    if (men.length >= MAX_MEN) removeMan(0, true);
    const g = makeMan(); g.position.set(x, 0, z); g.rotation.y = rnd(0, 6.28); g.visible = season === 'winter'; scene.add(g);
    const col = { cx: x, cz: z, r: 0.55 }; if (season === 'winter') colliders.push(col);
    if (!instant) g.userData.parts.forEach(p => p.scale.setScalar(0.001));
    g.children.forEach(ch => { if (!instant && ch.material === coalM) ch.scale.setScalar(0.001); });
    men.push({ g, x, z, born: instant ? -9 : 0, col });
    save(); return men[men.length - 1];
  }
  function removeMan(i, quiet) {
    const m = men[i]; if (!m) return; scene.remove(m.g); const k = colliders.indexOf(m.col); if (k >= 0) colliders.splice(k, 1); men.splice(i, 1); if (!quiet) save(); else save();
  }
  try { const l = storage && storage.get('snowmen'); if (Array.isArray(l)) l.slice(-MAX_MEN).forEach(o => addMan(o.x, o.z, true)); } catch (e) { }

  // 地面(芝生・池の岸・草の絵)の季節の色。あとから読み込まれた物にも、その場で当てる
  // 緑が絵に入っている物(池の岸・草の絵)は、色をかけても白くならないので、冬は絵の上から雪の白を重ねる
  const snowOf = g => { if (g.userData.snowU) return g.userData.snowU; const u = g.userData.snowU = { value: 0 }, uc = g.userData.snowC = { value: new THREE.Color(0xedf2fa) }, prev = g.onBeforeCompile, key = g.customProgramCacheKey;
    g.onBeforeCompile = (sh, r) => { if (prev) prev.call(g, sh, r); sh.uniforms.uSnow = u; sh.uniforms.uSnowC = uc; sh.fragmentShader = 'uniform float uSnow; uniform vec3 uSnowC;\n' + sh.fragmentShader.replace('#include <alphamap_fragment>', 'diffuseColor.rgb = mix(diffuseColor.rgb, uSnowC, uSnow);\n#include <alphamap_fragment>'); };
    g.customProgramCacheKey = () => (key ? key.call(g) : '') + '|snow'; g.needsUpdate = true; (g.userData.rcClones || []).forEach(c => c.needsUpdate = true); return u; };
  const tintGround = g => {
    const surfaces = g.userData.surfaces;
    if (surfaces) g.map = season === 'winter' ? surfaces.white : season === 'autumn' ? surfaces.autumn : season === 'summer' && surfaces.summer ? surfaces.summer : surfaces.green;
    if (g.userData.texGreen) { const u = snowOf(g); u.value = season === 'winter' ? 0.8 : season === 'autumn' ? 0.7 : 0; g.userData.snowC.value.setHex(season === 'autumn' ? 0xdc9a42 : 0xedf2fa); }   // 冬=雪の白、秋=枯れ草の黄
    const b = baseOf(g); g.color.copy(b); if (g.userData.rock) { if (season === 'winter') g.color.lerp(new THREE.Color(0xf6f9ff), 0.45); return; }   // 石は冬に雪の白みを少しだけ
    if (season === 'winter') g.color.lerp(new THREE.Color(0xf6f9ff), 0.88); else if (season === 'autumn') g.color.lerp(new THREE.Color(0xd8c98a), 0.35); else if (season === 'spring') g.color.lerp(new THREE.Color(0xd5eca8), 0.25); }
  groundMats.add = g => { if (!groundMats.includes(g)) groundMats.push(g); tintGround(g); };
  const api = {
    get season() { return season; },
    men,
    // 季節を変える
    set(s) {
      season = s;
      onSeason(s);   // モデルの木の葉の色
      eachFoliage(m => {
        const b = baseOf(m);
        const tint = s === 'autumn' ? new THREE.Color(AUTUMN[Math.abs(b.getHex()) % 4]) : s === 'winter' ? new THREE.Color(0xeaf2f0) : null;
        m.color.copy(b); if (tint) m.color.lerp(tint, s === 'autumn' ? 0.8 : 0.82); else if (s === 'summer') m.color.lerp(new THREE.Color(0x78cf86), 0.22);
      });
      for (const [pre, k] of [['pave', 0.6], ['roof', 0.62]]) eachTex(pre, m => { const b = baseOf(m); m.color.copy(b); if (s === 'winter') m.color.lerp(new THREE.Color(0xffffff), k); });
      for (const g of groundMats) tintGround(g);
      setFall(s === 'winter' ? 'snow' : null);   // 春の桜は既存の「桜」(木と花びら)、秋の落ち葉は木から(leaves)
      leaves.on(s === 'autumn');
      if (s !== 'winter' && held) { scene.remove(held); held = null; }
      for (const m of men) { m.g.visible = s === 'winter'; const k = colliders.indexOf(m.col); if (s === 'winter' && k < 0) colliders.push(m.col); if (s !== 'winter' && k >= 0) colliders.splice(k, 1); }
    },
    // 雪だるまを作る(x,z に)。ほかの雪だるまとかさならないよう少しずらす
    build(x, z) {
      if (season !== 'winter') return null;
      for (let k = 0; k < 6; k++) { if (!men.some(m => Math.hypot(m.x - x, m.z - z) < 1.1)) break; x += 0.9; z += 0.4; }
      return addMan(x, z, false);
    },
    // 雪だるまを持つ(町)。持っている間は、頭の上にちいさく見える。もう一度で置く
    lift(i) { const m = men[i]; if (!m || held) return false; scene.remove(m.g); const k = colliders.indexOf(m.col); if (k >= 0) colliders.splice(k, 1); men.splice(i, 1); held = makeMan(); held.scale.setScalar(0.5); scene.add(held); return true; },
    carrying: () => !!held,
    holdAt(x, z, ry) { if (held) { held.position.set(x, 1.85, z); held.rotation.y = ry; } },
    // 持っている雪だるまを (to) へ投げる。着いたら onLand(x,z) のあと、そこに立つ
    building: () => men.some(m => m.born >= 0),   // つくっている最中(完成するまで持てない)
    launch(from, to, onLand, check) {   // 雪合戦と同じ放物線(T=0.55+距離/18, 重力9.8)。回りながら飛んで、着いたらくだける
      if (!held) return false; const g = held; held = null; const d = Math.hypot(to.x - from.x, to.z - from.z), T = 0.55 + d / 18, G = 9.8;
      const v = new THREE.Vector3((to.x - from.x) / T, (to.y - from.y) / T + G * T / 2, (to.z - from.z) / T);
      flyers.push({ g, p: from.clone(), v, life: 4, onLand, check }); return true; },
    put(x, z) { if (!held) return null; scene.remove(held); held = null; return api.build(x, z); },
    nearest(x, z, r = 1.6) { let b = null, bd = r; men.forEach((m, i) => { const d = Math.hypot(m.x - x, m.z - z); if (d < bd) { bd = d; b = { i, m }; } }); return b; },
    remove: i => removeMan(i),
    // 毎フレーム。c=カメラの位置
    update(dt, c, night = 0, focus = null, quiet = false) {
      for (let i = flyers.length - 1; i >= 0; i--) {
        const f = flyers[i]; f.life -= dt; f.v.y -= 9.8 * dt; const pv = f.p.clone(); f.p.addScaledVector(f.v, dt); const hit = !f.frag && f.check ? f.check(pv, f.p) : null; if (hit) f.p.copy(hit.p); f.g.position.copy(f.p); f.g.rotation.x += dt * 4;
        if (hit || (f.frag ? (f.p.y <= 0.05 || f.life <= 0) : (f.p.y <= 0.03 || f.life <= 0))) {
          scene.remove(f.g); flyers.splice(i, 1);
          if (!f.frag) { f.onLand?.(f.p.x, f.p.z, hit);
            for (let k = 0; k < 7; k++) { const an = k / 7 * Math.PI * 2 + Math.random() * 0.4, m = new THREE.Mesh(fragGeo, fragMat); m.scale.setScalar(0.11); m.position.set(f.p.x, 0.3, f.p.z); scene.add(m);
              flyers.push({ g: m, p: m.position.clone(), v: new THREE.Vector3(Math.cos(an) * 5, 2.4, Math.sin(an) * 5), life: 0.7, frag: true }); } }
        }
      }
      leaves.update(dt, c, night, focus, quiet);
      t += dt;
      if (kind) {
        const cx = c.x, cz = c.z, cy = Math.max(0, c.y - 6);
        for (let i = 0; i < count; i++) {
          const s = seed[i];
          if (kind === 'snow') { s.y -= (1.3 + s.v * 0.9) * dt; s.x += Math.sin(t * 0.7 + s.p) * 0.35 * dt; s.z += Math.cos(t * 0.5 + s.p) * 0.25 * dt; }
          else if (kind === 'sakura') { s.y -= (0.7 + s.v * 0.5) * dt; s.x += (0.9 + Math.sin(t * 1.3 + s.p) * 0.6) * dt; s.z += Math.cos(t * 0.9 + s.p) * 0.4 * dt; }
          else { s.y -= (1.2 + s.v * 0.8) * dt; s.x += Math.sin(t * 1.6 + s.p) * 1.1 * dt; s.z += Math.cos(t * 1.1 + s.p) * 0.6 * dt; }
          if (s.y < 0) { s.y += H; }
          if (s.x > BOX / 2) s.x -= BOX; else if (s.x < -BOX / 2) s.x += BOX;
          if (s.z > BOX / 2) s.z -= BOX; else if (s.z < -BOX / 2) s.z += BOX;
          // カメラのまわりの箱でくり返す
          const wx = cx + ((s.x - cx + BOX * 1000 + BOX / 2) % BOX) - BOX / 2, wz = cz + ((s.z - cz + BOX * 1000 + BOX / 2) % BOX) - BOX / 2;
          pos[i * 3] = wx; pos[i * 3 + 1] = s.y + cy * 0 + 0.05; pos[i * 3 + 2] = wz;
        }
        geo.attributes.position.needsUpdate = true;
      }
      for (const m of men) {   // 作るところ:下から順にふくらむ
        if (m.born >= 0 || m.born === undefined) { m.born += dt * 1.8; const a = m.born; const [b, mid, head, nose, scarf] = m.g.userData.parts, e = x => Math.min(1, Math.max(0, x)), o = x => { const k = e(x); return 1 - Math.pow(1 - k, 3) * (1 + 0.3 * Math.sin(k * 9)); };
          b.scale.setScalar(Math.max(0.001, o(a / 0.7))); mid.scale.setScalar(Math.max(0.001, o((a - 0.7) / 0.7))); head.scale.setScalar(Math.max(0.001, o((a - 1.4) / 0.7)));
          const f = Math.max(0.001, o((a - 2.0) / 0.5)); nose.scale.setScalar(f); scarf.scale.setScalar(f);
          m.g.children.forEach(ch => { if (ch.geometry && ch.geometry.type === 'SphereGeometry' && ch.material === coalM) ch.scale.setScalar(f); });
          if (a > 2.7) m.born = -9; }
      }
    },
    petals(on) { leaves.petal(on); },   // 桜の花びら(桜の木からだけ落ちる)
    dispose() { leaves.dispose(); scene.remove(pts); geo.dispose(); mat.dispose(); for (const m of men) scene.remove(m.g); },
  };
  return api;
}
