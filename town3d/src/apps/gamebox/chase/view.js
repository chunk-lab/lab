import * as T from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js';
const hunterURL = new URL('gamebox/hunter_cuff.glb', document.currentScript?.src || document.baseURI).href;
import { distance } from './match.js';
import { LOOKS, JAIL } from './places.js';
let model;
export function loadHunter() {
  if (!model)
    model = new GLTFLoader().loadAsync(hunterURL).catch((e) => {
      model = null;
      throw e;
    });
  return model;
}
function agent(g) {
  const root = new T.Group(),
    body = clone(g.scene);
  root.add(body);
  body.scale.setScalar(1.85);
  const bones = {};
  body.traverse((o) => {
    if (o.isBone) bones[o.name.replace(/^mixamorig:?/, '')] = o;
    if (o.isSkinnedMesh) o.frustumCulled = false;
  });
  // Blend in the approved model's grip, keeping its wrists at rest.
  const mixer = new T.AnimationMixer(body);
  mixer.clipAction(g.animations[0]).play();
  mixer.setTime(0.93);
  const tmp = new T.Vector3(),
    q = new T.Quaternion(),
    X = new T.Vector3(1, 0, 0),
    Y = new T.Vector3(0, 1, 0);
  const rest = new Map();
  body.updateMatrixWorld(true);
  for (const b of Object.values(bones))
    rest.set(b, {
      local: b.quaternion.clone(),
      inv: b.parent.getWorldQuaternion(new T.Quaternion()).invert(),
    });
  function turn(key, angle, axis = X) {
    const b = bones[key];
    if (!b) return;
    const { local, inv } = rest.get(b);
    b.quaternion.copy(local).premultiply(q.setFromAxisAngle(tmp.copy(axis).applyQuaternion(inv), angle));
  }
  let cycle = 0,
    t = 0;
  return {
    root,
    update(dt, speed) {
      t += dt;
      cycle += dt * (speed > 0.1 ? 4.3 + 1.6 * speed : 0);
      const u = Math.min(1, speed / 3.9),
        a = Math.sin(cycle),
        b = Math.cos(cycle);
      for (const [side, k] of [
        ['Left', 1],
        ['Right', -1],
      ]) {
        turn(side + 'UpLeg', -k * a * u * 0.76 - 0.14 * u);
        turn(side + 'Leg', u * (0.15 + Math.max(0, k * b) * 0.95));
        turn(side + 'Foot', -0.11 * u);
        turn(side + 'Arm', k * a * u * 0.59 + 0.12 * u);
        turn(side + 'ForeArm', -0.08 - u * 0.84);
      }
      turn('Spine', u * 0.19);
      turn('Head', 0.08 * Math.sin(t * 1.8) * (1 - u), Y);
      body.position.y = 0.045 * Math.abs(a) * u + 0.004 * Math.sin(2 * t);
    },
    dispose() {
      mixer.stopAllAction();
      body.traverse((o) => o.skeleton?.dispose());
    },
  };
}

// 絵のしるし(頭の上の「!」など)。最初に1回だけ描く
function mark(text, color) { const c = document.createElement('canvas'); c.width = c.height = 96; const b = c.getContext('2d'); b.font = '900 78px Arial'; b.textAlign = 'center'; b.textBaseline = 'middle'; b.lineWidth = 14; b.strokeStyle = '#fff'; b.strokeText(text, 48, 52); b.fillStyle = color; b.fillText(text, 48, 52); return new T.SpriteMaterial({ map: new T.CanvasTexture(c), depthTest: false, transparent: true }); }
export function field(host, town, gltf, map) {
  const { scene, renderer, city } = town, canvas = renderer.domElement, style = canvas.style.cssText, parent = canvas.parentNode, next = canvas.nextSibling;
  // The paused town sky has radius 400. Its center can be a town diagonal (~204) away.
  const camera = new T.PerspectiveCamera(70, 1, 0.045, 650), group = new T.Group(), folk = [], agents = new Map(), pool = [], flying = new Map(), own = [];
  const keep = o => { own.push(o); return o; }, basic = (color, o = {}) => keep(new T.MeshBasicMaterial({ color, ...o })), solid = color => keep(new T.MeshToonMaterial({ color, emissive: color, emissiveIntensity: .25 }));
  const mesh = (g, m, x = 0, y = 0, z = 0, p = group) => { const o = new T.Mesh(keep(g), m); o.position.set(x, y, z); p.add(o); return o; };
  const hero = agent(gltf); group.add(hero.root); scene.add(group);
  // 牢屋: 床・屋根・柱と、鉄の棒(1つにまとめて描く)。扉は南
  const jail = new T.Group(), H = JAIL.half, iron = solid(0x33405c), gold = solid(0xffc93d); jail.position.set(JAIL.x, city.groundH(JAIL.x, JAIL.z), JAIL.z); group.add(jail);
  mesh(new T.BoxGeometry(H * 2 + .3, .14, H * 2 + .3), iron, 0, .07, 0, jail); mesh(new T.BoxGeometry(H * 2 + .5, .22, H * 2 + .5), iron, 0, 2.75, 0, jail);
  const spots = []; for (let i = 0; i <= 8; i++) { const t = -H + i * H / 4; spots.push([t, -H], [-H, t], [H, t]); if (i < 3 || i > 5) spots.push([t, H]); }
  const bars = new T.InstancedMesh(keep(new T.CylinderGeometry(.05, .05, 2.6, 6)), iron, spots.length), M = new T.Matrix4(); spots.forEach(([x, z], i) => bars.setMatrixAt(i, M.makeTranslation(x, 1.4, z))); jail.add(bars);
  const door = new T.Group(); door.position.set(0, 0, H); jail.add(door); for (let i = 0; i < 5; i++) mesh(new T.CylinderGeometry(.05, .05, 2.5, 6), gold, -.75 + i * .375, 1.4, 0, door); mesh(new T.BoxGeometry(1.7, .12, .1), gold, 0, 1.4, 0, door); mesh(new T.BoxGeometry(.34, .4, .16), gold, .45, 1.4, .06, door);
  { const c = document.createElement('canvas'); c.width = 256; c.height = 64; const b = c.getContext('2d'); b.fillStyle = '#ffda54'; b.fillRect(0, 0, 256, 64); b.fillStyle = '#0b1730'; b.font = '900 50px Arial'; b.textAlign = 'center'; b.fillText('JAIL', 128, 51); const m = basic(0xffffff, { map: keep(new T.CanvasTexture(c)) }); for (const [x, z, r] of [[0, H + .27, 0], [0, -H - .27, Math.PI], [H + .27, 0, Math.PI / 2], [-H - .27, 0, -Math.PI / 2]]) { const o = mesh(new T.PlaneGeometry(1.9, .48), m, x, 3.05, z, jail); o.rotation.y = r; } }
  const doors = new T.Group(); group.add(doors);
  // 物: 鍵・かばん・警報
  const red = basic(0xff3355);
  const key = new T.Group(); group.add(key); mesh(new T.TorusGeometry(.2, .06, 8, 18), gold, 0, .28, 0, key); mesh(new T.BoxGeometry(.09, .55, .09), gold, 0, -.18, 0, key); mesh(new T.BoxGeometry(.24, .08, .08), gold, .1, -.4, 0, key); mesh(new T.BoxGeometry(.18, .08, .08), gold, .08, -.24, 0, key);
  const bag = new T.Group(); group.add(bag); const bagM = solid(0xe8203f); mesh(new T.BoxGeometry(.75, .5, .34), bagM, 0, .25, 0, bag); mesh(new T.TorusGeometry(.17, .035, 6, 14, Math.PI), iron, 0, .5, 0, bag);
  const alarms = [0, 1].map(() => { const a = new T.Group(); group.add(a); mesh(new T.CylinderGeometry(.09, .12, 1.1, 8), iron, 0, .55, 0, a); mesh(new T.BoxGeometry(.62, .5, .3), solid(0xf4f6fb), 0, 1.25, 0, a); a.lamp = mesh(new T.SphereGeometry(.2, 12, 8), red, 0, 1.62, 0, a); return a; });
  // 秘密の扉: 12か所に最初から立っている(どれが開くかは、見た目では分からない)
  { const D = map.doors, q = new T.Matrix4();
    const put = (g, m, x, y) => { const o = new T.InstancedMesh(keep(g), m, D.length); D.forEach(([dx, dz, r], i) => o.setMatrixAt(i, q.makeRotationY(r).multiply(new T.Matrix4().makeTranslation(x, y, 0)).premultiply(new T.Matrix4().makeTranslation(dx, city.groundH(dx, dz), dz)))); o.frustumCulled = false; doors.add(o); };
    put(new T.BoxGeometry(1.25, 2.25, .12), gold, 0, 1.13); put(new T.BoxGeometry(.16, 2.5, .3), iron, -.7, 1.25); put(new T.BoxGeometry(.16, 2.5, .3), iron, .7, 1.25); put(new T.BoxGeometry(1.56, .18, .3), iron, 0, 2.42); const hole = basic(0x14203a); put(new T.CylinderGeometry(.13, .13, .16, 14).rotateX(Math.PI / 2), hole, 0, 1.36); put(new T.BoxGeometry(.11, .32, .16), hole, 0, 1.16); }
  const signs = { hunt: mark('!', '#ff2348'), look: mark('?', '#ff9d1f'), ally: mark('✋', '#18b98a'), heat: mark('⚡', '#a020ff') }; const count = []; for (const k in signs) { keep(signs[k]); keep(signs[k].map); }
  // 花火(牢屋が開いた時)。飛ぶ向きは、最初に決めた表を使う
  const N = 90, dir = Array.from({ length: N }, (_, i) => { const a = i * 2.39996, y = 1 - i / N * 1.3, r = Math.sqrt(Math.max(0, 1 - y * y)); return [Math.sin(a) * r, y + .3, Math.cos(a) * r]; });
  const dotMap = keep(new T.CanvasTexture((() => { const c = document.createElement('canvas'); c.width = c.height = 32; const b = c.getContext('2d'), g = b.createRadialGradient(16, 16, 1, 16, 16, 15); g.addColorStop(0, '#fff'); g.addColorStop(.35, '#fffd'); g.addColorStop(1, '#fff0'); b.fillStyle = g; b.fillRect(0, 0, 32, 32); return c; })()));
  const bursts = Array.from({ length: 7 }, () => { const g = keep(new T.BufferGeometry()); g.setAttribute('position', new T.BufferAttribute(new Float32Array(N * 3), 3)); const m = keep(new T.PointsMaterial({ size: .3, map: dotMap, transparent: true, depthWrite: false })), o = new T.Points(g, m); o.frustumCulled = false; o.visible = false; o.t = 9; group.add(o); return o; }); let bi = 0;
  const boom = (x, z, color = 0xffd84d, up = 3) => { const o = bursts[bi++ % bursts.length]; o.t = 0; o.material.color.set(color); o.position.set(x, city.groundH(x, z) + up, z); };
  host.prepend(canvas); canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;display:block';
  const RED = new T.Color(.62, .1, 1);   // 変わり始めた町人の色(紫。地図の印と同じ)
  function person(p) {   // 1つの見た目に、逃走者1人と町人1人
    const k = p.look * 2 + (p.kind === 'run' ? 0 : 1); if (folk[k]) return folk[k];
    const c = town.actor(LOOKS[p.look].key + '#' + (k & 1)), f = { c, sign: new T.Sprite(signs.ally), mats: null, tint: -1 }; f.sign.scale.setScalar(.6); f.sign.position.y = 2.08; f.sign.visible = false; c.root.add(f.sign); group.add(c.root); return folk[k] = f;
  }
  function tint(f, k) {   // 色を変える町人だけ、材質を分ける(同じ見た目の逃走者まで変わらないように)
    if (k === f.tint) return; if (!f.mats) { if (!k || !f.c.glb) return; f.mats = []; f.c.root.traverse(o => { if (!o.isMesh || !o.material || Array.isArray(o.material)) return; const m = o.material.clone(); m.onBeforeCompile = o.material.onBeforeCompile; m.emissiveMap = null; m.emissiveIntensity = .62; f.mats.push([o, o.material, m, m.color.clone(), m.emissive?.clone()]); }); }
    f.tint = k; for (const [o, a, m, c, e] of f.mats) { o.material = k ? m : a; if (k) { m.color.copy(c).lerp(RED, .7); if (e) m.emissive.copy(RED); } }
  }
  function hunter(p) { let a = agents.get(p.id); if (!a) { a = pool.pop() || spare(); agents.set(p.id, a); } return a; }
  function spare() { const a = agent(gltf); a.sign = new T.Sprite(signs.hunt); a.sign.scale.setScalar(.75); a.sign.position.y = 2.35; a.root.add(a.sign); a.root.visible = false; group.add(a.root); return a; }
  // 頭の上の残り秒数(数字の絵は、出た時に1回だけ作って使い回す)
  const number = n => count[n] ??= (() => { const c = document.createElement('canvas'); c.width = 160; c.height = 96; const b = c.getContext('2d'); b.font = '900 74px Arial'; b.textAlign = 'center'; b.textBaseline = 'middle'; b.lineWidth = 16; b.strokeStyle = '#fff'; b.strokeText(n, 80, 52); b.fillStyle = '#8a10ff'; b.fillText(n, 80, 52); return keep(new T.SpriteMaterial({ map: keep(new T.CanvasTexture(c)), depthTest: false, transparent: true })); })();
  const LOOK = { chase: 'hunt', search: 'look', go: 'look' };
  function draw(match, id, pitch, dt, show = {}) {
    const a = host.clientWidth / Math.max(1, host.clientHeight); if (!a) return; camera.aspect = a; hero.root.visible = !match; jail.visible = doors.visible = !!match;
    for (const f of folk) if (f) f.c.root.visible = false; for (const h of agents.values()) h.root.visible = false; key.visible = bag.visible = alarms[0].visible = alarms[1].visible = false;
    if (!match) { camera.fov = 45; camera.position.set(-.22, 1.23, 12.7); camera.lookAt(-.22, 1.15, 10); hero.root.position.set(.04, 0, 10); hero.root.rotation.y = -.32; hero.update(dt, 0); }
    else {
      const me = match.players[id], t = match.time, H2 = me.kind === 'hunt'; camera.fov = T.MathUtils.radToDeg(2 * Math.atan(1 / a)); if (camera.fov > 92) camera.fov = 92;
      camera.position.set(me.x, city.groundH(me.x, me.z) + 1.5, me.z); camera.rotation.set(pitch, me.yaw + Math.PI + (show.shake ? Math.sin(show.shake * 70) * show.shake * .06 : 0), 0, 'YXZ');
      const list = match.players.filter(p => p.id !== id && p.kind !== 'gone' && p.st !== 'out' && distance(me, p) < 62).sort((p, q) => distance(me, p) - distance(me, q)).slice(0, 15);
      for (const p of list) {
        const y = city.groundH(p.x, p.z) + (p.st === 'jail' ? .14 : 0);
        if (p.kind === 'hunt') { const h = hunter(p); h.root.visible = true; h.root.position.set(p.x, y, p.z); h.root.rotation.y = p.yaw; h.update(dt, p.speed); const s = !H2 && (p.target === me ? 'hunt' : p.mode !== 'chase' && LOOK[p.mode]); h.sign.visible = !!s && distance(me, p) < 40; if (s) h.sign.material = signs[s]; continue; }
        const f = person(p), c = f.c; c.root.visible = true; c.root.position.set(p.x, y, p.z); c.root.rotation.y = p.yaw; c.update(dt, p.speed);
        if (p.kind === 'town') { const left = p.turnAt - t; tint(f, p.turnAt ? 1 : 0); f.sign.visible = !!p.block || !!p.turnAt; f.sign.material = p.block ? signs.ally : number(Math.max(1, Math.ceil(left))); f.sign.scale.set(p.block ? .6 : .95, .6, 1); }
      }
      if (!H2) {
        const k = match.key, m = match.mission, up = .12 * Math.sin(t * 3);
        if (k && !k.by) { key.visible = distance(me, k) < 26; key.position.set(k.x, city.groundH(k.x, k.z) + 1.15 + up, k.z); key.rotation.y = t * 2; }
        if (m && m.state === 'on') { if (m.kind === 'alarm') { [m.atP, m.wrongP].forEach((n, i) => { const o = alarms[i]; o.visible = !(i && m.missed); o.position.set(n.x, city.groundH(n.x, n.z), n.z); o.lamp.scale.setScalar(1 + .25 * Math.sin(t * 9)); }); } if (m.kind === 'bag' && !m.by) { const g = m.bag; bag.visible = distance(me, g) < 26; bag.position.set(g.x, city.groundH(g.x, g.z) + .1 + Math.abs(up), g.z); bag.rotation.y = t; } }
      }
    }
    for (const [id, f] of flying) { f.t += dt; const a = f.a; if (f.t > 1) { flying.delete(id); a.root.visible = false; a.root.rotation.set(0, 0, 0); pool.push(a); continue; } a.root.visible = true; a.root.position.set(f.x + f.dx * f.t * 11, f.y + f.t * (9.5 - 8 * f.t), f.z + f.dz * f.t * 11); a.root.rotation.set(-f.t * 13, f.yaw, 0, 'YXZ'); a.sign.visible = false; }   // やり返されたハンターが飛んでいく
    sparks(dt);
    camera.updateProjectionMatrix(); const restore = town.hide(); try { renderer.render(scene, camera); } finally { restore(); }
  }
  function sparks(dt) {
    for (const o of bursts) { o.t += dt; o.visible = o.t < 1.9; if (!o.visible) continue; const A = o.geometry.attributes.position, s = o.t * (3.6 - o.t) * 3.4; for (let i = 0; i < N; i++) A.setXYZ(i, dir[i][0] * s, dir[i][1] * s - o.t * o.t * 1.6, dir[i][2] * s); A.needsUpdate = true; o.material.opacity = Math.max(0, 1 - o.t / 1.9); }
  }
  // ---- 結果発表: 広場の前の表彰台。上位3人が、呼ばれた順に台へ出てくる ----
  const PZ = 21, pod = new T.Group(), PLACE = [[0, 1.25], [-1.55, .85], [1.55, .55]]; pod.visible = false; pod.position.set(0, city.groundH(0, PZ), PZ); group.add(pod);
  { const cols = [0xffc933, 0xdfe7f5, 0xe08a4a]; PLACE.forEach(([x, h], i) => { mesh(new T.BoxGeometry(1.5, h, 1.5), solid(0x1a2b52), x, h / 2, 0, pod); mesh(new T.BoxGeometry(1.56, .12, 1.56), solid(cols[i]), x, h, 0, pod);
      const c = document.createElement('canvas'); c.width = c.height = 96; const g = c.getContext('2d'); g.font = 'italic 900 84px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#' + cols[i].toString(16).padStart(6, '0'); g.fillText(i + 1, 46, 52); mesh(new T.PlaneGeometry(h * .62, h * .62), basic(0xffffff, { map: keep(new T.CanvasTexture(c)), transparent: true }), x, h * .46, .77, pod); }); }
  const spot = [0, 1, 2].map(i => { const o = mesh(new T.CylinderGeometry(.28, 1.05, 9, 24, 1, true), basic([0xfff0a8, 0xcfe4ff, 0xffd0a0][i], { transparent: true, opacity: .1, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide }), PLACE[i][0], PLACE[i][1] + 4.4, 0, pod); o.visible = false; return o; });
  let stars = [];
  function podium(t, dt, shown) {   // shown[i]=その人が台に出た時刻(まだなら undefined)
    const a = host.clientWidth / Math.max(1, host.clientHeight); if (!a) return; camera.aspect = a; camera.fov = 58; hero.root.visible = jail.visible = doors.visible = key.visible = bag.visible = alarms[0].visible = alarms[1].visible = false; pod.visible = true;
    for (const f of folk) if (f) f.c.root.visible = false; for (const h of agents.values()) h.root.visible = false;
    const y = pod.position.y, close = shown[0] != null ? Math.min(1, (t - shown[0]) * 2.2) : 0; camera.position.set(Math.sin(t * .35) * .9 * (1 - close), y + 1.7, PZ + 10.6 - close * .9); camera.rotation.set(0, 0, 0); camera.lookAt(0, y - 1.35, PZ);
    stars.forEach((s, i) => { const at = shown[i]; spot[i].visible = at != null; if (at == null) { if (s) s.root.visible = false; return; } if (!s) return; const d = t - at, up = d < .45 ? -1.9 * (1 - d / .45) ** 2 : 0, hop = i ? Math.max(0, Math.sin(d * 5)) * (d < 2.4 ? .16 : 0) : Math.abs(Math.sin(d * 4.6)) * .3; s.root.visible = true; s.root.position.set(PLACE[i][0], y + PLACE[i][1] + .06 + up + hop, PZ); s.root.rotation.set(0, 0, 0); if (s.waveAt !== Math.floor(d / 3.4)) { s.waveAt = Math.floor(d / 3.4); s.c?.wave?.(); } s.update(dt, 0); });
    sparks(dt); camera.updateProjectionMatrix(); const restore = town.hide(); try { renderer.render(scene, camera); } finally { restore(); }
  }
  function cast(list) {   // list: ranking() の上位3人
    for (const f of folk) if (f) tint(f, 0);
    stars = list.map(p => { if (p.hunter && !p.me) { const h = hunter(p); h.sign.visible = false; h.root.scale.setScalar(.78); return { root: h.root, update: h.update }; } let c; if (p.me && !p.hunter) { c = town.actor(p.self); if (c.root.parent !== group) group.add(c.root); } else if (p.me) { const h = hunter(p); h.sign.visible = false; h.root.scale.setScalar(.78); return { root: h.root, update: h.update }; } else { const f = person({ look: p.look, kind: 'run' }); f.sign.visible = false; c = f.c; } return { c, root: c.root, update: (dt, v) => c.update(dt, v) }; });
  }
  function podiumOff() { pod.visible = false; for (const s of stars) if (s) { s.root.visible = false; s.root.scale.setScalar(1); s.root.rotation.set(0, 0, 0); } stars = []; }
  return {
    draw, podium, cast, podiumOff,
    // 人を1人ずつ用意する(試合の前に、間をあけて)
    async ready(tick) { for (let i = 0; i < LOOKS.length * 2; i++) { const f = person({ look: i >> 1, kind: i & 1 ? 'town' : 'run' }); f.c.root.visible = false; await Promise.race([f.c.glbReady, new Promise(r => setTimeout(r, 6000))]); await new Promise(r => setTimeout(r, 0)); tick?.((i + 1) / 26); } for (let i = agents.size + pool.length; i < 10; i++) { pool.push(spare()); await new Promise(r => setTimeout(r, 0)); tick?.((16 + i) / 26); } },
    boom,
    pow(e) { const a = agents.get(e.id); boom(e.x + Math.sin(e.yaw) * 5, e.z + Math.cos(e.yaw) * 5, [0xffd84d, 0xff5a8a, 0x5bf9d4, 0x8ab4ff][e.id % 4], 3); if (!a) return; agents.delete(e.id); flying.set(a, { a, t: 0, x: e.x, y: city.groundH(e.x, e.z), z: e.z, dx: Math.sin(e.yaw), dz: Math.cos(e.yaw), yaw: e.yaw }); },
    reset() { for (const f of folk) if (f) tint(f, 0); for (const a of agents.values()) { a.root.visible = false; pool.push(a); } for (const f of flying.values()) { f.a.root.visible = false; f.a.root.rotation.set(0, 0, 0); pool.push(f.a); } flying.clear(); agents.clear(); },
    stop() {
      scene.remove(group); for (const f of folk) if (f) { tint(f, 0); f.mats?.forEach(m => m[2].dispose()); f.c.root.remove(f.sign); group.remove(f.c.root); }
      for (const a of [...agents.values(), ...pool, ...[...flying.values()].map(f => f.a), hero]) { group.remove(a.root); a.dispose(); } bars.dispose(); own.forEach(o => o.dispose?.());
      canvas.style.cssText = style; if (parent) parent.insertBefore(canvas, next?.parentNode === parent ? next : null); else canvas.remove();
    },
  };
}
