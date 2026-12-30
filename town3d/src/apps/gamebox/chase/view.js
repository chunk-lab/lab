import * as T from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js';
const hunterURL = new URL('gamebox/hunter_cuff.glb', document.currentScript?.src || document.baseURI).href;
import { distance } from './match.js';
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
export function field(host, town, gltf) {
  const { scene, renderer, city } = town,
    canvas = renderer.domElement,
    style = canvas.style.cssText,
    parent = canvas.parentNode,
    next = canvas.nextSibling;
  // The paused town sky has radius 400. Its center can be a town diagonal (~204) away.
  const camera = new T.PerspectiveCamera(70, 1, 0.045, 650),
    group = new T.Group(),
    cast = [];
  const chars = ['self:mio', 'hana', 'sora', 'self:ren', 'koharu', 'gon', 'shiori', 'choco'];
  const hero = agent(gltf);
  group.add(hero.root);
  scene.add(group);
  const posts = Array.from({ length: 4 }, () => {
    const m = new T.Mesh(new T.OctahedronGeometry(0.42), new T.MeshBasicMaterial({ color: 0xffcf37 }));
    group.add(m);
    return m;
  });
  host.prepend(canvas);
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;display:block';
  function draw(match, id, pitch, dt) {
    const a = host.clientWidth / Math.max(1, host.clientHeight);
    if (!a) return;
    camera.aspect = a;
    hero.root.visible = !match;
    for (const c of cast) if (c) c.root.visible = false;
    posts.forEach((o) => (o.visible = false));
    if (!match) {
      camera.fov = 45;
      camera.position.set(-0.22, 1.23, 12.7);
      camera.lookAt(-0.22, 1.15, 10);
      hero.root.position.set(0.04, 0, 10);
      hero.root.rotation.y = -0.32;
      hero.update(dt, 0);
    } else {
      const me = match.players[id];
      camera.fov = T.MathUtils.radToDeg(2 * Math.atan(1 / a));
      camera.position.set(me.x, city.groundH(me.x, me.z) + 1.44, me.z);
      camera.rotation.set(pitch, me.yaw + Math.PI, 0, 'YXZ');
      for (const p of match.players) {
        if (p.id === id || p.caught || distance(me, p) > 66) continue;
        if (!cast[p.id]) {
          const c = p.hunter ? agent(gltf) : town.actor(chars[p.id]);
          group.add(c.root);
          cast[p.id] = c;
        }
        const c = cast[p.id];
        c.root.visible = true;
        c.root.position.set(p.x, city.groundH(p.x, p.z), p.z);
        c.root.rotation.y = p.yaw;
        c.update(dt, p.speed);
      }
      if (!me.hunter)
        match.sites.forEach((s, i) => {
          const o = posts[i];
          o.visible = !s.done && distance(me, s) < 24;
          o.position.set(s.x, city.groundH(s.x, s.z) + 1.35 + 0.12 * Math.sin(match.time * 3), s.z);
          o.rotation.y = match.time * 1.5;
        });
    }
    camera.updateProjectionMatrix();
    const restore = town.hide();
    try {
      renderer.render(scene, camera);
    } finally {
      restore();
    }
  }
  return {
    draw,
    stop() {
      scene.remove(group);
      for (const c of [...cast, hero])
        if (c) {
          group.remove(c.root);
          c.dispose?.();
        }
      posts.forEach((o) => {
        o.geometry.dispose();
        o.material.dispose();
      });
      canvas.style.cssText = style;
      if (parent) parent.insertBefore(canvas, next?.parentNode === parent ? next : null);
      else canvas.remove();
    },
  };
}
