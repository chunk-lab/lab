import * as T from 'three';
import { barriers, LIMIT } from './match.js';

// Borrow the paused town renderer. No second WebGL context or world camera changes.
export function field(host, town, map, points, cast) {
  const { scene, renderer, city } = town,
    canvas = renderer.domElement;
  const parent = canvas.parentNode,
    next = canvas.nextSibling,
    style = canvas.style.cssText;
  const camera = new T.PerspectiveCamera(61, 1, 0.055, 185),
    group = new T.Group();
  const blue = '#33f6f1',
    red = '#ff355a',
    team = (i) => (i < 3 ? blue : red);
  const box = new T.BoxGeometry(),
    ring = new T.TorusGeometry(1, 0.028, 6, 48);
  const materials = new Map();
  function add(geo, color, x, y, z, w = 1, h = 1, d = 1) {
    if (!materials.has(color)) materials.set(color, new T.MeshBasicMaterial({ color }));
    const o = new T.Mesh(geo, materials.get(color));
    o.position.set(x, y, z);
    o.scale.set(w, h, d);
    group.add(o);
    return o;
  }
  function label(text, color) {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 80;
    const b = c.getContext('2d');
    b.fillStyle = '#10162f';
    b.fillRect(0, 0, 256, 80);
    b.fillStyle = color;
    b.fillRect(0, 72, 256, 8);
    b.font = 'italic 900 47px Arial';
    b.textAlign = 'center';
    b.fillText(text, 128, 54);
    const tex = new T.CanvasTexture(c);
    tex.colorSpace = T.SRGBColorSpace;
    const o = new T.Sprite(new T.SpriteMaterial({ map: tex }));
    group.add(o);
    return o;
  }
  const marks = cast.map((actor, i) => {
    group.add(actor.root);
    const halo = add(ring, team(i), 0, 0, 0, 0.68, 0.68, 0.68);
    halo.rotation.x = -Math.PI / 2;
    const flag = label(i < 3 ? 'RUN' : 'HUNT', team(i));
    flag.scale.set(1.16, 0.36, 1);
    return { actor, halo, flag };
  });
  const beacons = points.map((g) => {
    const halo = add(ring, g.color, g.x, 0.12, g.z, 2.26, 2.26, 2.26);
    halo.rotation.x = -Math.PI / 2;
    const tag = label(g.word.toUpperCase(), g.color);
    tag.scale.set(3.9, 1.2, 1);
    for (let j = 0; j < 2; j++) {
      const x = g.x + (g.z ? (j ? 2.25 : -2.25) : 0),
        z = g.z + (g.x ? (j ? 2.25 : -2.25) : 0);
      add(box, '#141936', x, 1.6, z, 0.38, 3.2, 0.38);
      add(box, g.color, x, 1.7, z, 0.4, 2.65, 0.4);
    }
    return tag;
  });
  for (const [x, z, w, d] of barriers) {
    add(box, '#293854', x, 1.24, z, w, 2.48, d);
    for (const y of [0.18, 2.23]) add(box, '#ffa92a', x, y, z, w + 0.04, 0.15, d + 0.04);
    for (let i = -1; i <= 1; i++)
      add(
        box,
        '#526681',
        x + i * w * 0.29,
        1.22,
        z + i * d * 0.29,
        w > d ? 0.1 : w + 0.03,
        1.75,
        w > d ? d + 0.03 : 0.1,
      );
  }
  for (const s of [-LIMIT, LIMIT])
    for (const y of [0.13, 1.08]) {
      add(box, '#ff5475', s, y, 0, 0.07, 0.08, 64);
      add(box, '#ff5475', 0, y, s, 64, 0.08, 0.07);
    }
  scene.add(group);
  host.prepend(canvas);
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;display:block';
  function draw(state, id, yaw, pitch, dt, menu = false) {
    const p = state.players[id],
      sn = Math.sin(yaw),
      cs = Math.cos(yaw);
    const aspect = host.clientWidth / Math.max(1, host.clientHeight);
    if (aspect && aspect !== camera.aspect) {
      camera.aspect = aspect;
      camera.fov = aspect < 0.62 ? 68 : 59;
      camera.updateProjectionMatrix();
    }
    let dist = menu ? 4.5 : 3.85;
    for (let j = 0.22; j < dist; j += 0.12)
      if (map.blocked(p.x - sn * j, p.z + cs * j, 0.15, true)) {
        dist = Math.max(0.04, j - 0.2);
        break;
      }
    const base = city.groundH(p.x, p.z);
    camera.position.set(p.x - dist * sn, base + 1.64 + dist * 0.235, p.z + dist * cs);
    camera.rotation.set(-pitch, -yaw, 0, 'YXZ');
    for (const q of state.players) {
      const { actor, flag, halo } = marks[q.id],
        here = q.id === id;
      const visible = !q.caught && (!here || dist > 1.05);
      actor.root.visible = visible;
      halo.visible = visible && !menu;
      flag.visible = visible && !here && !menu;
      if (!visible) continue;
      const y = city.groundH(q.x, q.z);
      actor.root.position.set(q.x, y, q.z);
      actor.root.rotation.y = q.yaw;
      actor.update(dt, q.speed);
      halo.position.set(q.x, y + 0.095, q.z);
      flag.position.set(q.x, y + (actor.height || 1.8) + 0.34, q.z);
    }
    points.forEach((g, i) => beacons[i].position.set(g.x, 3.58 + 0.1 * Math.sin(state.tick * 0.09 + i), g.z));
    const restore = town.hide();
    try {
      renderer.render(scene, camera);
    } finally {
      restore();
    }
  }
  function stop() {
    scene.remove(group);
    for (const { actor } of marks) group.remove(actor.root);
    for (const obj of group.children)
      if (obj.isSprite) {
        obj.material.map.dispose();
        obj.material.dispose();
      }
    box.dispose();
    ring.dispose();
    materials.forEach((m) => m.dispose());
    canvas.style.cssText = style;
    if (parent) parent.insertBefore(canvas, next?.parentNode === parent ? next : null);
  }
  return { draw, stop };
}
