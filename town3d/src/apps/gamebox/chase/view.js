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
export function field(host, town, gltf) {
  const { scene, renderer, city } = town, canvas = renderer.domElement, style = canvas.style.cssText, parent = canvas.parentNode, next = canvas.nextSibling;
  // The paused town sky has radius 400. Its center can be a town diagonal (~204) away.
  const camera = new T.PerspectiveCamera(70, 1, 0.045, 650), group = new T.Group(), folk = [], agents = new Map(), own = [];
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
  // 物: 鍵・かばん・警報・光の柱
  const glow = basic(0xffd84d, { transparent: true, opacity: .34, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide }), red = basic(0xff3355), beamG = keep(new T.CylinderGeometry(.8, .8, 60, 16, 1, true));
  const key = new T.Group(); group.add(key); mesh(new T.TorusGeometry(.2, .06, 8, 18), gold, 0, .28, 0, key); mesh(new T.BoxGeometry(.09, .55, .09), gold, 0, -.18, 0, key); mesh(new T.BoxGeometry(.24, .08, .08), gold, .1, -.4, 0, key); mesh(new T.BoxGeometry(.18, .08, .08), gold, .08, -.24, 0, key);
  const bag = new T.Group(); group.add(bag); const bagM = solid(0xe8203f); mesh(new T.BoxGeometry(.75, .5, .34), bagM, 0, .25, 0, bag); mesh(new T.TorusGeometry(.17, .035, 6, 14, Math.PI), iron, 0, .5, 0, bag);
  const alarms = [0, 1].map(() => { const a = new T.Group(); group.add(a); mesh(new T.CylinderGeometry(.09, .12, 1.1, 8), iron, 0, .55, 0, a); mesh(new T.BoxGeometry(.62, .5, .3), solid(0xf4f6fb), 0, 1.25, 0, a); a.lamp = mesh(new T.SphereGeometry(.2, 12, 8), red, 0, 1.62, 0, a); return a; });
  const beam = new T.Mesh(beamG, glow); group.add(beam); const beam2 = new T.Mesh(beamG, basic(0x5bf9d4, { transparent: true, opacity: .3, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide })); group.add(beam2);
  const signs = { hunt: mark('!', '#ff2348'), look: mark('?', '#ff9d1f'), ally: mark('✋', '#18b98a'), heat: mark('⚡', '#a020ff') }; for (const k in signs) { keep(signs[k]); keep(signs[k].map); }
  // 花火(牢屋が開いた時)。飛ぶ向きは、最初に決めた表を使う
  const N = 90, dir = Array.from({ length: N }, (_, i) => { const a = i * 2.39996, y = 1 - i / N * 1.3, r = Math.sqrt(Math.max(0, 1 - y * y)); return [Math.sin(a) * r, y + .3, Math.cos(a) * r]; }), pg = keep(new T.BufferGeometry()); pg.setAttribute('position', new T.BufferAttribute(new Float32Array(N * 3), 3)); const pm = keep(new T.PointsMaterial({ color: 0xffd84d, size: .55, map: keep(new T.CanvasTexture((() => { const c = document.createElement('canvas'); c.width = c.height = 32; const b = c.getContext('2d'), g = b.createRadialGradient(16, 16, 1, 16, 16, 15); g.addColorStop(0, '#fff'); g.addColorStop(.35, '#ffe48a'); g.addColorStop(1, '#ffb30000'); b.fillStyle = g; b.fillRect(0, 0, 32, 32); return c; })())), transparent: true, depthWrite: false, blending: T.AdditiveBlending })), burst = new T.Points(pg, pm); burst.frustumCulled = false; group.add(burst); let boomT = 9;
  host.prepend(canvas); canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;display:block';
  const RED = new T.Color(.62, .1, 1);   // 変わり始めた町人の色(紫。地図の印と同じ)
  function person(p) {   // 1つの見た目に、逃走者1人と町人1人
    const k = p.look * 2 + (p.kind === 'run' ? 0 : 1); if (folk[k]) return folk[k];
    const c = town.actor(LOOKS[p.look].key + '#' + (k & 1)), f = { c, sign: new T.Sprite(signs.ally), mats: null, tint: -1 }; f.sign.scale.setScalar(.6); f.sign.position.y = 2.25; f.sign.visible = false; c.root.add(f.sign); group.add(c.root); return folk[k] = f;
  }
  function tint(f, k) {   // 色を変える町人だけ、材質を分ける(同じ見た目の逃走者まで変わらないように)
    if (k === f.tint) return; if (!f.mats) { if (!k || !f.c.glb) return; f.mats = []; f.c.root.traverse(o => { if (!o.isMesh || !o.material || Array.isArray(o.material)) return; const m = o.material.clone(); m.onBeforeCompile = o.material.onBeforeCompile; f.mats.push([o, o.material, m, m.color.clone(), m.emissive?.clone()]); }); }
    f.tint = k; for (const [o, a, m, c, e] of f.mats) { o.material = k ? m : a; if (k) { m.color.copy(c).lerp(RED, k * .8); if (e) m.emissive.copy(e).lerp(RED, k); } }
  }
  function hunter(p) { let a = agents.get(p.id); if (!a) { a = agent(gltf); a.sign = new T.Sprite(signs.hunt); a.sign.scale.setScalar(.75); a.sign.position.y = 2.35; a.root.add(a.sign); group.add(a.root); agents.set(p.id, a); } return a; }
  const LOOK = { chase: 'hunt', search: 'look', go: 'look' };
  function draw(match, id, pitch, dt, show = {}) {
    const a = host.clientWidth / Math.max(1, host.clientHeight); if (!a) return; camera.aspect = a; hero.root.visible = !match; jail.visible = !!match;
    for (const f of folk) if (f) f.c.root.visible = false; for (const h of agents.values()) h.root.visible = false; key.visible = bag.visible = beam.visible = beam2.visible = alarms[0].visible = alarms[1].visible = false;
    if (!match) { camera.fov = 45; camera.position.set(-.22, 1.23, 12.7); camera.lookAt(-.22, 1.15, 10); hero.root.position.set(.04, 0, 10); hero.root.rotation.y = -.32; hero.update(dt, 0); }
    else {
      const me = match.players[id], t = match.time, H2 = me.kind === 'hunt'; camera.fov = T.MathUtils.radToDeg(2 * Math.atan(1 / a)); if (camera.fov > 92) camera.fov = 92;
      camera.position.set(me.x, city.groundH(me.x, me.z) + 1.5, me.z); camera.rotation.set(pitch, me.yaw + Math.PI + (show.shake ? Math.sin(show.shake * 70) * show.shake * .06 : 0), 0, 'YXZ');
      const list = match.players.filter(p => p.id !== id && p.kind !== 'gone' && p.st !== 'out' && distance(me, p) < 62).sort((p, q) => distance(me, p) - distance(me, q)).slice(0, 15);
      for (const p of list) {
        const y = city.groundH(p.x, p.z) + (p.st === 'jail' ? .14 : 0);
        if (p.kind === 'hunt') { const h = hunter(p); h.root.visible = true; h.root.position.set(p.x, y, p.z); h.root.rotation.y = p.yaw; h.update(dt, p.speed); const s = !H2 && (p.target === me ? 'hunt' : p.mode !== 'chase' && LOOK[p.mode]); h.sign.visible = !!s && distance(me, p) < 40; if (s) h.sign.material = signs[s]; continue; }
        const f = person(p), c = f.c; c.root.visible = true; c.root.position.set(p.x, y, p.z); c.root.rotation.y = p.yaw; c.update(dt, p.speed);
        if (p.kind === 'town') { const left = p.turnAt - t; tint(f, p.turnAt ? (left < 30 && t % .5 < .25 ? .25 : Math.min(1, .4 + .6 * (t - p.turnFrom) / Math.max(1, p.turnAt - p.turnFrom))) : 0); f.sign.visible = !!p.block || !!p.turnAt && !H2; f.sign.material = p.block ? signs.ally : signs.heat; }
      }
      door.position.y = show.open ? 9 : 0;
      if (!H2) {
        const k = match.key, m = match.mission, up = .12 * Math.sin(t * 3);
        if (k && !k.by) { key.visible = distance(me, k) < 45 || !!show.keyHint; key.position.set(k.x, city.groundH(k.x, k.z) + 1.15 + up, k.z); key.rotation.y = t * 2; if (show.keyHint) { beam.visible = true; beam.position.set(k.x, 30, k.z); } }
        else if (k && k.by === me) { const j = JAIL; beam.visible = true; beam.position.set(j.x, 30, j.z + H + .9); }
        if (m && m.state === 'on') { let g = null; if (m.kind === 'alarm') { [m.atP, m.wrongP].forEach((n, i) => { const o = alarms[i]; o.visible = !(i && m.missed); o.position.set(n.x, city.groundH(n.x, n.z), n.z); o.lamp.scale.setScalar(1 + .25 * Math.sin(t * 9)); }); g = m.atP; } if (m.kind === 'bag') { if (m.by) g = m.by === me ? m.toP : null; else { g = m.bag; bag.visible = true; bag.position.set(g.x, city.groundH(g.x, g.z) + .1 + Math.abs(up), g.z); bag.rotation.y = t; } } if (g && show.misHint) { beam2.visible = true; beam2.position.set(g.x, 30, g.z); } }
      }
    }
    if (match) for (const o of [beam, beam2]) if (o.visible && Math.hypot(o.position.x - match.players[id].x, o.position.z - match.players[id].z) < 5) o.visible = false;   // 近くでは光の柱を消す(中に入ると画面が光で埋まるため)
    boomT += dt; burst.visible = boomT < 1.9; if (burst.visible) { const A = pg.attributes.position, s = boomT * (3.6 - boomT) * 3.4; for (let i = 0; i < N; i++) A.setXYZ(i, dir[i][0] * s, dir[i][1] * s - boomT * boomT * 1.6, dir[i][2] * s); A.needsUpdate = true; pm.opacity = Math.max(0, 1 - boomT / 1.9); }
    camera.updateProjectionMatrix(); const restore = town.hide(); try { renderer.render(scene, camera); } finally { restore(); }
  }
  return {
    draw,
    // 人を1人ずつ用意する(試合の前に、間をあけて)
    async ready(tick) { for (let i = 0; i < LOOKS.length * 2; i++) { const f = person({ look: i >> 1, kind: i & 1 ? 'town' : 'run' }); f.c.root.visible = false; await Promise.race([f.c.glbReady, new Promise(r => setTimeout(r, 6000))]); await new Promise(r => setTimeout(r, 0)); tick?.((i + 1) / 16); } },
    boom(x, z) { boomT = 0; burst.position.set(x, city.groundH(x, z) + 3, z); },
    reset() { for (const f of folk) if (f) tint(f, 0); for (const a of agents.values()) { group.remove(a.root); a.dispose(); } agents.clear(); },
    stop() {
      scene.remove(group); for (const f of folk) if (f) { tint(f, 0); f.mats?.forEach(m => m[2].dispose()); f.c.root.remove(f.sign); group.remove(f.c.root); }
      for (const a of [...agents.values(), hero]) { group.remove(a.root); a.dispose(); } bars.dispose(); own.forEach(o => o.dispose?.());
      canvas.style.cssText = style; if (parent) parent.insertBefore(canvas, next?.parentNode === parent ? next : null); else canvas.remove();
    },
  };
}
