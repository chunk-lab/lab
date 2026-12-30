import * as T from 'three';
export function studio(canvas, town) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: 'low-power',
  });
  renderer.toneMapping = T.NeutralToneMapping;
  renderer.setPixelRatio(Math.min(1.6, devicePixelRatio));
  const scene = new T.Scene(),
    cam = new T.OrthographicCamera(-2, 2, 1, -1, 0.1, 35);
  cam.position.set(0, 1.1, 12);
  cam.lookAt(0, 0, 0);
  scene.add(new T.HemisphereLight(0xfff6ee, 0xc7d7ff, 1.0));
  for (const [x, y, z, c, pow] of [
    [-4, 6, 7, 0xfff0dd, 1.0],
    [3, 4, -3, 0xc0ddff, 0.6],
  ]) {
    const light = new T.DirectionalLight(c, pow);
    light.position.set(x, y, z);
    scene.add(light);
  }
  const materials = [],
    geoms = [],
    rigs = [],
    cache = new Map();
  function cylinder(g, y, r, h, color, metal = 0) {
    const geo = new T.CylinderGeometry(r, r * 0.99, h, 48),
      mat = new T.MeshStandardMaterial({ color, metalness: metal, roughness: 0.32 });
    const mesh = new T.Mesh(geo, mat);
    mesh.position.y = y;
    g.add(mesh);
    geoms.push(geo);
    materials.push(mat);
    return mesh;
  }
  for (let i = 0; i < 4; i++) {
    const rig = new T.Group(),
      stand = new T.Group(),
      lamp = new T.Group(),
      pivot = new T.Group();
    const hue = [0x0084ff, 0xff225c, 0x11bd93, 0xff9010][i];
    scene.add(rig);
    rig.add(pivot, stand);
    stand.position.set(0, -0.67, 0.57);
    cylinder(stand, -0.44, 0.91, 0.82, 0x191958);
    cylinder(stand, -0.12, 0.925, 0.14, hue);
    cylinder(stand, -0.03, 0.94, 0.048, 0xffbf37, 0.32);
    cylinder(stand, 0.018, 0.91, 0.055, 0x452580);
    stand.add(lamp);
    lamp.position.set(0, 0.055, 0.23);
    cylinder(lamp, 0.025, 0.32, 0.08, 0xffbe43, 0.4);
    cylinder(lamp, 0.086, 0.28, 0.06, 0x30113c);
    const bulb = cylinder(lamp, 0.15, 0.25, 0.12, hue);
    bulb.material.emissive.setHex(hue);
    rigs.push({ rig, stand, pivot, lamp, bulb, actor: null, effect: '', since: 0, token: 0 });
  }
  let menu = true,
    disposed = false;
  async function assign(i, id) {
    const r = rigs[i],
      token = ++r.token;
    r.pivot.clear();
    r.actor = null;
    if (!cache.has(id))
      cache.set(
        id,
        Promise.resolve(town.actor(id)).then(async (actor) => {
          await actor.glbReady;
          return actor;
        }),
      );
    const a = await cache.get(id).catch((err) => {
      cache.delete(id);
      throw err;
    });
    if (disposed || r.token !== token) return;
    if (!a) throw Error('モデルを読み込めませんでした');
    r.pivot.clear();
    r.actor = a;
    r.effect = '';
    r.pivot.add(a.root);
    a.root.visible = true;
    a.root.position.set(0, 0, 0);
    a.root.rotation.set(0, 0, 0);
    r.pivot.scale.setScalar(2.55 / (a.height || 1.75));
    r.pivot.position.y = -1.81;
    if (menu && i === 1) {
      r.effect = 'enter';
      r.since = null;
    }
  }
  function react(i, e, t) {
    const r = rigs[i];
    r.effect = e;
    r.since = t;
    if (e === 'win') r.actor?.wave?.();
  }
  let width = 0,
    height = 0;
  function draw(t, dt) {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    if (w !== width || h !== height) {
      renderer.setSize(w, h, false);
      width = w;
      height = h;
    }
    const fy = menu ? 2.13 : 1.76,
      fx = (fy * w) / h;
    cam.left = -fx / 2;
    cam.right = fx / 2;
    cam.top = fy / 2;
    cam.bottom = -fy / 2;
    cam.updateProjectionMatrix();
    for (let i = 0; i < 4; i++) {
      const r = rigs[i];
      r.rig.visible = !menu || i === 1;
      if (!r.rig.visible) continue;
      if (r.since === null) r.since = t;
      const d = t - r.since,
        k = Math.max(0, 1 - d / 0.46),
        hit = r.effect === 'buzz' ? Math.sin(k * Math.PI) : 0;
      const win = r.effect === 'win' && d < 1.3 ? Math.abs(Math.sin(d * 8)) * (1 - d / 1.3) : 0;
      const miss = r.effect === 'miss' ? k : 0;
      r.rig.position.x = menu ? 0 : (i - 1.5) * fx * 0.25;
      r.rig.scale.setScalar(menu ? 1 : Math.min(1, fx / 7.36));
      r.pivot.rotation.y = menu ? 0.13 * Math.sin(t * 1.9) : 0.15 * (1.5 - i);
      r.pivot.position.y =
        -1.81 + win * 0.27 - hit * 0.1 - miss * 0.15 - (r.effect === 'enter' ? 0.45 * k * k : 0);
      r.pivot.rotation.x = hit * 0.095 + miss * 0.11;
      r.pivot.rotation.z = miss * Math.sin(d * 28) * 0.09;
      r.bulb.material.emissiveIntensity = hit * 3 + win * 1.7 + 0.24;
      r.lamp.scale.y = 1 - hit * 0.66;
      r.actor?.update(dt, 0);
    }
    renderer.render(scene, cam);
  }
  return {
    assign,
    draw,
    react,
    layout(select) {
      menu = select;
      for (const r of rigs) r.effect = '';
    },
    dispose() {
      disposed = true;
      for (const r of rigs) r.pivot.clear();
      materials.forEach((m) => m.dispose());
      geoms.forEach((g) => g.dispose());
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
