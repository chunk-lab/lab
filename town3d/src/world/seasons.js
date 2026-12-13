// きせつ:春(桜)・夏・秋(紅葉)・冬(雪・雪だるま)。木の色・地面の色・ふってくるもの・雪だるま。
import * as THREE from 'three';
import { gardenMap } from './kit.js';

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
    const maple = gardenMap('maple_tip'), sakura = gardenMap('sakura_tip');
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
    // 突風: 町で共通。木(幹と葉)を風下へしならせる量のコマ列(毎秒30コマ。前もって作った数字)。
    //   0.35秒でビューっと倒れ、吹いている間はざわめき、やむと逆へしなり返して止まる。風向きは WX・WZ(葉もこの向きへ飛ぶ)
    const gust = [0.0,0.007,0.021,0.04,0.064,0.092,0.123,0.157,0.194,0.234,0.277,0.321,0.348,0.346,0.319,0.29,0.277,0.279,0.285,0.285,0.283,0.293,0.317,0.342,0.347,0.322,0.281,0.251,0.251,0.279,0.312,0.329,0.326,0.316,0.311,0.31,0.304,0.285,0.262,0.256,0.278,0.318,0.349,0.351,0.323,0.287,0.266,0.269,0.3,0.27,0.227,0.176,0.121,0.066,0.014,-0.032,-0.069,-0.097,-0.115,-0.124,-0.123,-0.115,-0.101,-0.082,-0.061,-0.038,-0.017,0.003,0.02,0.033,0.042,0.048,0.05,0.048,0.044,0.037,0.029,0.02,0.012,0.003,-0.004,-0.01,-0.015,-0.018,-0.02,-0.02,-0.018,-0.016,-0.013,-0.01,-0.007,-0.003,0.0,0.003,0.005,0.007,0.007,0.008,0.008,0.007,0.006,0.005,0.003,0.002,0.001,-0.001,-0.002,-0.002,0];
    const WX = 0.944, WZ = 0.330, GPEAK = 0.35, GFPS = 30;
    let gustTime = -7, frame = -1, wind = 0, nearby = [], gustNear = [], bending = [];
    function breeze(dt, cam) {
      gustTime += dt;
      if (gustTime < 0) return;
      const key = Math.min(gust.length - 1, Math.floor(gustTime * GFPS));
      if (key === frame) return;
      if (frame < 0) {
        gustNear = trees.filter(t => Math.hypot(t.x - cam.x, t.z - cam.z) < 28);   // 吹きはじめに1回だけ選ぶ
        for (const tree of gustNear) {
          for (const ref of [tree.crown, tree.trunk]) {   // 幹も葉も同じだけ(根元からしなる)
            if (!ref) continue;
            const { buffer, index: i } = ref, data = buffer.array;
            if (!data[i + 5]) continue;
            ref.x = data[i + 4]; ref.z = data[i + 6];
            bending.push(ref);
          }
        }
      }
      frame = key;
      wind = gust[key];
      if (key === 9) gustBurst(gustNear);   // いちばん強く吹きはじめたところで、葉がちぎれて飛ぶ
      for (const { buffer, index: i, x, z, s } of bending) {
        buffer.array[i + 4] = x + wind * WX * s;
        buffer.array[i + 6] = z + wind * WZ * s;
        buffer.needsUpdate = true;
      }
      if (key === gust.length - 1) {
        bending.length = 0; frame = -1; gustTime = -13 - Math.random() * 16;
        gustNear = [];
      }
    }
    // 突風でちぎれて飛ぶ葉: 近くの木の葉のふちから、風下へ勢いよく飛ばす(季節の色。冬はなし)
    const GN = 40, gl = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.42, 0.42), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, map: maple, alphaTest: 0.42 }), GN);
    gl.frustumCulled = false; gl.visible = false; scene.add(gl); for (let i = 0; i < GN; i++) gl.setColorAt(i, new THREE.Color(1, 1, 1));   // 色の欄を最初から作る(あとから足すと色が出ない)
    const gs = Array.from({ length: GN }, () => ({ life: 0 })), GCOL = { spring: [0xffc6d9, 0xffd6e4, 0xf9b8cc, 0x9ccf6a], summer: [0xb8e070, 0xcbe88a, 0x9fd06c, 0xe0f0a0], autumn: [0xe8603a, 0xf2c94c, 0xd9433a, 0xf0803c] };
    function gustBurst(trs) {
      const cols = GCOL[season]; if (!cols || !trs.length) return; const c = new THREE.Color();
      gs.forEach((g, i) => {
        const tr = trs[i % trs.length], a = Math.random() * 6.28, s = tr.s || 1;
        Object.assign(g, { life: 2.2 + Math.random() * 1.2, x: tr.x + Math.cos(a) * 2.3 * s, z: tr.z + Math.sin(a) * 2.3 * s, y: (2.4 + Math.random() * 2) * s,
          vx: (6 + Math.random() * 4) * WX, vz: (6 + Math.random() * 4) * WZ, vy: 1 + Math.random() * 1.5, p: Math.random() * 6 });
        gl.setColorAt(i, c.setHex(cols[i % cols.length]));
      });
      gl.instanceColor.needsUpdate = true; gl.visible = true;
    }
    function gustLeaves(dt) {
      if (!gl.visible) return; let alive = 0;
      gs.forEach((g, i) => {
        if (g.life > 0) { g.life -= dt; g.vy -= 2.2 * dt; g.vx *= 1 - 0.5 * dt; g.vz *= 1 - 0.5 * dt; g.x += g.vx * dt; g.y = Math.max(0.03, g.y + g.vy * dt); g.z += g.vz * dt; g.p += dt * 9; alive++; }
        dummy.position.set(g.x || 0, g.y || -9, g.z || 0); dummy.rotation.set(Math.sin(g.p) * 1.4, g.p, Math.cos(g.p * 1.3) * 1.1); dummy.scale.setScalar(g.life > 0 ? Math.min(1, g.life * 2) : 0.001); dummy.updateMatrix(); gl.setMatrixAt(i, dummy.matrix);
      });
      gl.instanceMatrix.needsUpdate = true; if (!alive) gl.visible = false;
    }
    function spawn(l, cam) {
      if (!near.length) { l.y = -9; l.wait = 1; return; }
      const tr = near[Math.floor(Math.random() * near.length)], a = Math.random() * 6.28, r = (1.0 + Math.random() * 0.6) * tr.s;   // 葉のかたまりのふちから
      Object.assign(l, { x: tr.x + Math.cos(a) * r, z: tr.z + Math.sin(a) * r, y: (2.0 + Math.random() * 1.4) * tr.s, t: 0, ground: 0, p: Math.random() * 6, ry: Math.random() * 6, v: 0.45 + Math.random() * 0.35 });
    }
    try { window.__gustNow = () => { bending.forEach(({ buffer, index: i, x, z }) => { buffer.array[i + 4] = x; buffer.array[i + 6] = z; buffer.needsUpdate = true; }); bending.length = 0; gustTime = 0; frame = -1; }; } catch (e) { }   // 確認用: 突風をすぐ起こす
    return {
      on(v) { autumnOn = !!v; sync(); },   // 秋:イチョウ・モミジ
      petal(v) { petalOn = !!v; sync(); },   // 春:桜の花びら(桜の木からだけ)
      update(dt, cam, night = 0, focus = null) {
        if (on && (nearT -= dt) <= 0) {
          nearT = 1;
          nearby = trees.filter(t => Math.hypot(t.x - cam.x, t.z - cam.z) < 28);
          near = mode === 'spring' ? nearby.filter(t => t.pink) : nearby;
        }
        breeze(dt, focus || cam); gustLeaves(dt);   // 突風でしなる木は、自分のまわり
        if (!on) return;
        const k0 = 1 - 0.6 * night; sets.forEach(m => m.material.color.setScalar(k0));
        const count = mode === 'spring' ? N : autumnCount;
        for (let i = 0; i < count; i++) {
          const l = st[i];
          if (l.wait > 0) { l.wait -= dt; if (l.wait <= 0) spawn(l, cam); }
          else if (!l.ground) {
            const w = Math.max(0, wind) / GPEAK;   // 突風の強さ(0〜1)
            l.t += dt; l.y -= dt * (l.v * (0.8 + 0.4 * Math.sin(l.t * 2.3 + l.p)) - w * 1.4); l.x += Math.sin(l.t * 1.6 + l.p) * 0.5 * dt + (0.12 + w * 7 * WX) * dt; l.z += (Math.cos(l.t * 1.2 + l.p) * 0.35 + w * 7 * WZ) * dt;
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
    update(dt, c, night = 0, focus = null) {
      for (let i = flyers.length - 1; i >= 0; i--) {
        const f = flyers[i]; f.life -= dt; f.v.y -= 9.8 * dt; const pv = f.p.clone(); f.p.addScaledVector(f.v, dt); const hit = !f.frag && f.check ? f.check(pv, f.p) : null; if (hit) f.p.copy(hit.p); f.g.position.copy(f.p); f.g.rotation.x += dt * 4;
        if (hit || (f.frag ? (f.p.y <= 0.05 || f.life <= 0) : (f.p.y <= 0.03 || f.life <= 0))) {
          scene.remove(f.g); flyers.splice(i, 1);
          if (!f.frag) { f.onLand?.(f.p.x, f.p.z, hit);
            for (let k = 0; k < 7; k++) { const an = k / 7 * Math.PI * 2 + Math.random() * 0.4, m = new THREE.Mesh(fragGeo, fragMat); m.scale.setScalar(0.11); m.position.set(f.p.x, 0.3, f.p.z); scene.add(m);
              flyers.push({ g: m, p: m.position.clone(), v: new THREE.Vector3(Math.cos(an) * 5, 2.4, Math.sin(an) * 5), life: 0.7, frag: true }); } }
        }
      }
      leaves.update(dt, c, night, focus);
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
