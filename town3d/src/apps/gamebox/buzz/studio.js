import * as T from 'three';
// ワードバズの会場(3D)。8人→4人→2人。LEDの床と壁・光線・観客・花火・落とし穴
const X4 = [-2.07, -0.69, 0.69, 2.07];
const SPOTS = [
  [1, 0, 2, 3].map((k) => [X4[k], 0, 1.15]).concat(X4.map((x) => [x, 0.85, -1.25])), // 8人(前4・後ろ4)
  [1, 0, 2, 3].map((k) => [X4[k] * 0.98, 0, 0.6]),
  [
    [-1.12, 0, 0.6],
    [1.12, 0, 0.6],
  ],
  [[0, 0, 0.6]],
];
const CAM = [
  [13.9, 3.3],
  [13.0, 2.9],
  [9.1, 2.2],
  [7.4, 1.7],
]; // 遠さ・高さ
const THEME = [
  ['#19d7ff', '#2347ff', '#0a1650'],
  ['#ffb300', '#ff3d00', '#4a0d10'],
  ['#ff2d55', '#ffd400', '#4d0018'],
  ['#ffe14a', '#ff8a00', '#5a2600'],
];
const SEAT = [0x19c8ff, 0xff3d6e, 0x2fe08a, 0xffa21f, 0xb36bff, 0xffe03d, 0xff7ad9, 0x6fa8ff];
export function studio(canvas, town) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'low-power' });
  renderer.toneMapping = T.NeutralToneMapping;
  renderer.setPixelRatio(Math.min(1.5, devicePixelRatio));
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(50, 1, 0.1, 80),
    own = [],
    keep = (o) => (own.push(o), o);
  scene.background = new T.Color(0x05061a);
  scene.add(new T.HemisphereLight(0xffffff, 0xb9c4ff, 1.15));
  for (const [x, y, z, c, p] of [
    [-4, 6, 8, 0xfff3e2, 1.1],
    [4, 5, -4, 0x9fd0ff, 0.9],
  ]) {
    const l = new T.DirectionalLight(c, p);
    l.position.set(x, y, z);
    scene.add(l);
  }
  const add = (g, m, x = 0, y = 0, z = 0, p = scene) => {
    const o = new T.Mesh(keep(g), m);
    o.position.set(x, y, z);
    p.add(o);
    return o;
  };
  const lit = (color, metal = 0.1, glow = 0) =>
    keep(new T.MeshStandardMaterial({ color, metalness: metal, roughness: 0.34, emissive: color, emissiveIntensity: glow }));
  const flat = (o) => keep(new T.MeshBasicMaterial({ toneMapped: false, ...o }));
  const paint = (w, h, f) => {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    f(c.getContext('2d'), w, h);
    const t = keep(new T.CanvasTexture(c));
    t.colorSpace = T.SRGBColorSpace;
    return t;
  };
  // LEDの壁: 舞台ごとに色ちがいを1枚ずつ、最初に描いておく
  const wall = (th) =>
    paint(1024, 512, (b, w, h) => {
      const [a, c, d] = th;
      b.fillStyle = d;
      b.fillRect(0, 0, w, h);
      for (let i = 0; i < 40; i++) {
        b.fillStyle = i % 2 ? a : c;
        b.globalAlpha = 0.85;
        const q = (i / 40) * Math.PI * 2;
        b.beginPath();
        b.moveTo(w / 2, h * 0.62);
        b.lineTo(w / 2 + Math.cos(q) * 900, h * 0.62 + Math.sin(q) * 900);
        b.lineTo(w / 2 + Math.cos(q + 0.079) * 900, h * 0.62 + Math.sin(q + 0.079) * 900);
        b.fill();
      }
      b.globalAlpha = 1;
      const g = b.createRadialGradient(w / 2, h * 0.62, 20, w / 2, h * 0.62, 560);
      g.addColorStop(0, '#ffffffee');
      g.addColorStop(0.16, a + 'cc');
      g.addColorStop(0.5, d + '88');
      g.addColorStop(1, d);
      b.fillStyle = g;
      b.fillRect(0, 0, w, h);
      b.fillStyle = '#0007';
      for (let x = 0; x < w; x += 8) b.fillRect(x, 0, 2, h);
      for (let y = 0; y < h; y += 8) b.fillRect(0, y, w, 2);
    });
  const walls = THEME.map(wall),
    screen = flat({ map: walls[0], side: T.BackSide });
  add(new T.CylinderGeometry(9.5, 9.5, 10.5, 48, 1, true, Math.PI * 0.62, Math.PI * 0.76), screen, 0, 3.4, 1.5);
  // LEDの床
  const floors = THEME.map(([a, c, d]) =>
    paint(1024, 1024, (b, w) => {
      b.fillStyle = '#070a24';
      b.fillRect(0, 0, w, w);
      b.translate(w / 2, w / 2);
      for (let i = 0; i < 24; i++) {
        b.rotate(Math.PI / 12);
        const g = b.createLinearGradient(0, 0, 512, 0);
        g.addColorStop(0, c + 'dd');
        g.addColorStop(1, d + '66');
        b.fillStyle = i % 2 ? g : '#0a0e30';
        b.beginPath();
        b.moveTo(0, 0);
        b.arc(0, 0, 512, 0, Math.PI / 12);
        b.fill();
      }
      for (let r = 90; r < 512; r += 70) {
        b.beginPath();
        b.arc(0, 0, r, 0, 7);
        b.lineWidth = r % 140 ? 5 : 12;
        b.strokeStyle = r % 140 ? '#fff9' : a;
        b.stroke();
      }
    }),
  );
  const floorM = flat({ map: floors[0] }),
    floor = add(new T.CircleGeometry(4.6, 64), floorM, 0, -0.02, 0.4);
  floor.rotation.x = -Math.PI / 2;
  add(new T.CylinderGeometry(4.6, 4.9, 1.3, 64, 1, true), lit(0x0d1445, 0.4), 0, -0.68, 0.4);
  const edge = add(new T.TorusGeometry(4.63, 0.07, 8, 80), flat({ color: 0xffd400 }), 0, -0.03, 0.4);
  edge.rotation.x = Math.PI / 2;
  add(new T.CylinderGeometry(4.4, 4.8, 0.85, 48, 1, false, Math.PI * 0.5, Math.PI), lit(0x131a4a, 0.3), 0, 0.42, -0.35);
  // 電球の輪(アーチ)
  const bulbs = [];
  for (const [r, z, n] of [
    [4.1, -4.4, 46],
    [5.3, -3.2, 58],
  ]) {
    const ring = add(new T.TorusGeometry(r, 0.13, 10, 64), lit(0x20285e, 0.6), 0, 1.6, z),
      pts = [];
    for (let i = 0; i < n; i++) pts.push(Math.cos((i / n) * 6.2832) * r, Math.sin((i / n) * 6.2832) * r, 0.16);
    for (const k of [0, 1]) {
      const g = keep(new T.BufferGeometry());
      g.setAttribute('position', new T.Float32BufferAttribute(pts.flatMap((v, i) => (Math.floor(i / 3) % 2 === k ? [v] : [])), 3));
      const m = keep(new T.PointsMaterial({ size: 0.34, map: dot(), transparent: true, depthWrite: false, blending: T.AdditiveBlending, color: 0xffd870 }));
      ring.add(new T.Points(g, m));
      bulbs.push(m);
    }
  }
  function dot() {
    return (dot.t ??= paint(48, 48, (b) => {
      const g = b.createRadialGradient(24, 24, 1, 24, 24, 23);
      g.addColorStop(0, '#fff');
      g.addColorStop(0.3, '#fffc');
      g.addColorStop(1, '#fff0');
      b.fillStyle = g;
      b.fillRect(0, 0, 48, 48);
    }));
  }
  // 動く光線
  const beamT = paint(8, 128, (b) => {
    const g = b.createLinearGradient(0, 0, 0, 128);
    g.addColorStop(0, '#ffff');
    g.addColorStop(1, '#fff0');
    b.fillStyle = g;
    b.fillRect(0, 0, 8, 128);
  });
  const beams = [],
    beamG = keep(new T.CylinderGeometry(0.07, 0.95, 9, 20, 1, true).translate(0, -4.5, 0));
  for (let i = 0; i < 8; i++) {
    const m = flat({ map: beamT, color: 0xffffff, transparent: true, opacity: 0.3, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending }),
      o = new T.Mesh(beamG, m);
    o.position.set((i - 3.5) * 1.35, 7.6, -2.6 + (i % 2) * 1.2);
    scene.add(o);
    beams.push(o);
  }
  // 観客: 3つのかたまりごとに揺らす(1人ずつは動かさない)
  const crowd = [0, 1, 2].map((k) => {
    const g = new T.Group(),
      n = 56,
      body = new T.InstancedMesh(keep(new T.CapsuleGeometry(0.21, 0.34, 4, 10)), lit(0x2f3da0, 0.1, 0.25), n),
      stick = new T.InstancedMesh(keep(new T.CapsuleGeometry(0.035, 0.34, 2, 6)), flat({ color: 0xffffff }), n),
      q = new T.Matrix4(),
      c = new T.Color();
    for (let i = 0; i < n; i++) {
      const row = i % 4,
        x = (Math.floor(i / 4) - 6.5) * 0.62 + (row % 2) * 0.31 + k * 0.2 - 0.2,
        z = 5.5 + row * 0.75 + k * 0.22,
        y = -1.15 - row * 0.3 + ((i * 5) % 3) * 0.06;
      body.setMatrixAt(i, q.makeTranslation(x, y, z));
      stick.setMatrixAt(i, q.makeRotationZ(((i * 7) % 5) * 0.12 - 0.24).setPosition(x + 0.24, y + 0.55, z));
      stick.setColorAt(i, c.setHex(SEAT[(i + k) % 8]));
    }
    g.add(body, stick);
    scene.add(g);
    return g;
  });
  // 解答席
  const deskG = keep(new T.BoxGeometry(1.18, 0.86, 0.5)),
    topG = keep(new T.BoxGeometry(1.3, 0.1, 0.62)),
    lampG = keep(new T.CylinderGeometry(0.19, 0.22, 0.13, 24)),
    padG = keep(new T.CylinderGeometry(0.74, 0.78, 0.12, 32)),
    barG = keep(new T.BoxGeometry(1.0, 0.5, 0.04)),
    dark = lit(0x10163f, 0.4);
  const rigs = SEAT.map((hue, i) => {
    const rig = new T.Group(),
      pivot = new T.Group(),
      desk = new T.Group(),
      glow = lit(hue, 0.1, 0.55),
      face = lit(hue, 0.1, 0.35),
      bulb = lit(hue, 0, 0.3);
    scene.add(rig);
    rig.add(pivot, desk);
    desk.position.z = 0.62;
    const part = (g, m, y, z = 0) => {
      const o = new T.Mesh(g, m);
      o.position.set(0, y, z);
      desk.add(o);
      return o;
    };
    part(deskG, dark, 0.43);
    part(barG, face, 0.42, 0.255);
    part(topG, glow, 0.89);
    const lamp = part(lampG, bulb, 1.0, 0.08),
      pad = new T.Mesh(padG, glow);
    pad.position.y = 0.06;
    rig.add(pad);
    const spot = new T.Mesh(
      beamG,
      flat({ map: beamT, color: 0xfff1b0, transparent: true, opacity: 0.5, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending }),
    );
    spot.position.set(0, 8.4, 0);
    spot.visible = false;
    rig.add(spot);
    rig.visible = false;
    return { rig, pivot, desk, pad, lamp, bulb, face, spot, actor: null, fx: '', since: 0, token: 0, from: [0, 0, 0], to: [0, 0, 0], move: -9, gone: false, up: 0 };
  });
  // 優勝カップ
  const cup = new T.Group(),
    gold = lit(0xffc21a, 0.35, 0.3);
  scene.add(cup);
  cup.visible = false;
  add(
    new T.LatheGeometry(
      [[0, 0], [0.34, 0], [0.34, 0.1], [0.1, 0.2], [0.07, 0.42], [0.2, 0.5], [0.4, 0.78], [0.44, 1.12], [0.39, 1.12], [0.34, 0.8], [0, 0.6]].map((p) => new T.Vector2(...p)),
      36,
    ),
    gold,
    0,
    0,
    0,
    cup,
  );
  for (const s of [-1, 1]) add(new T.TorusGeometry(0.2, 0.045, 10, 24), gold, s * 0.47, 0.88, 0, cup);
  // 花火: 飛ぶ向きは最初に決めた表
  const N = 80,
    dir = Array.from({ length: N }, (_, i) => {
      const a = i * 2.39996,
        y = 1 - (i / N) * 1.4,
        r = Math.sqrt(Math.max(0, 1 - y * y));
      return [Math.sin(a) * r, y + 0.35, Math.cos(a) * r];
    }),
    bursts = Array.from({ length: 6 }, () => {
      const g = keep(new T.BufferGeometry());
      g.setAttribute('position', new T.BufferAttribute(new Float32Array(N * 3), 3));
      const o = new T.Points(g, keep(new T.PointsMaterial({ size: 0.26, map: dot(), transparent: true, depthWrite: false, blending: T.AdditiveBlending })));
      o.frustumCulled = o.visible = false;
      o.t = 9;
      scene.add(o);
      return o;
    });
  let bi = 0,
    theme = 0,
    disposed = false,
    width = 0,
    height = 0,
    clock = 0,
    view = { d: 13, y: 3 },
    want = CAM[0],
    look = 0,
    focus = -1,
    flash = 0,
    wide = 1, // 1=ゆかと客席まで見せる 0=問題の板の上に出演者を収める
    aim = 1,
    side = 0,
    lens = null;
  function burst(x, y, z, color = 0xffd84d) {
    const o = bursts[bi++ % bursts.length];
    o.t = 0;
    o.material.color.set(color);
    o.position.set(x, y, z);
  }
  async function assign(i, id) {
    const r = rigs[i],
      token = ++r.token;
    const a = town.actor(id);
    await a.glbReady;
    if (disposed || r.token !== token) return;
    r.pivot.clear();
    r.actor = a;
    r.pivot.add(a.root);
    a.root.visible = true;
    a.root.position.set(0, 0.1, 0);
    a.root.rotation.set(0, 0, 0);
  }
  // alive: 残っている人の番号(前から順)。stage: 0=8人 1=4人 2=2人 3=優勝者
  function place(alive, stage, now, quick) {
    theme = stage;
    screen.map = walls[stage];
    floorM.map = floors[stage];
    want = CAM[stage];
    focus = -1;
    flash = 1;
    beams.forEach((b, i) => b.material.color.set(THEME[stage][i % 2]));
    rigs.forEach((r, i) => {
      const k = alive.indexOf(i);
      r.gone = k < 0;
      r.up = 0;
      r.fx = '';
      r.spot.visible = false;
      r.face.emissiveIntensity = 0.35;
      if (r.gone) {
        r.rig.visible = false;
        return;
      }
      r.from = quick ? [SPOTS[stage][k][0], -2.6, SPOTS[stage][k][2]] : r.rig.position.toArray();
      r.to = SPOTS[stage][k];
      r.move = now + k * 0.07;
      r.rig.visible = true;
      r.pivot.position.set(0, 0, 0);
      r.pivot.rotation.set(0, 0, 0);
      r.desk.visible = r.pad.visible = stage < 3;
      r.desk.position.y = 0;
    });
    cup.visible = stage === 3;
    cup.t = now;
  }
  function react(i, e, t) {
    const r = rigs[i];
    r.fx = e;
    r.since = t;
    if (e === 'buzz') {
      focus = i;
      rigs.forEach((q, k) => (q.spot.visible = k === i));
    }
    if (e === 'win' || e === 'through') {
      r.actor?.wave?.();
      burst(r.rig.position.x, r.rig.position.y + 2.1, r.rig.position.z, SEAT[i]);
    }
    if (e === 'through') {
      r.up = 1;
      r.face.emissiveIntensity = 1.3;
    }
  }
  function clearFocus() {
    focus = -1;
    rigs.forEach((r) => (r.spot.visible = false));
  }
  const ease = (k) => 1 - (1 - k) ** 3;
  function draw(t, dt) {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    if (w !== width || h !== height) {
      renderer.setSize(w, h, false);
      cam.aspect = w / h;
      width = w;
      height = h;
    }
    clock += dt;
    const z = Math.min(1, dt * 3.2),
      f = focus >= 0 ? rigs[focus] : null;
    // 画面の横幅に入るように、縦長なら遠ざける
    const fit = Math.max(1, 0.462 / cam.aspect);
    view.d += (want[0] * fit * (f ? 0.86 : 1) - view.d) * z;
    view.y += (want[1] - view.y) * z;
    aim += (wide - aim) * z;
    look += ((side ? side : f ? f.rig.position.x * 0.3 : Math.sin(clock * 0.4) * 0.18) - look) * z;
    cam.position.set(look + Math.sin(clock * 0.31) * 0.35, view.y, view.d);
    cam.lookAt(look, 1.0 - view.d * (0.213 - aim * 0.125), 0);
    lens?.(cam); // サムネを撮る時だけ使う(tools/shot_thumbs.mjs)
    cam.updateProjectionMatrix();
    flash = Math.max(0, flash - dt * 1.4);
    screen.color.setScalar(0.72 + 0.12 * Math.sin(clock * 5.2) + flash);
    floor.rotation.z = clock * 0.12;
    beams.forEach((b, i) => {
      b.rotation.z = Math.sin(clock * 0.9 + i * 0.8) * 0.42;
      b.rotation.x = -0.18 + Math.sin(clock * 0.7 + i) * 0.16;
    });
    const beat = Math.floor(clock * 4.4) % 2;
    bulbs.forEach((m, i) => (m.opacity = i % 2 === beat ? 1 : 0.25));
    crowd.forEach((g, i) => (g.position.y = Math.abs(Math.sin(clock * 6.9 + i * 1.1)) * (flash > 0 || f ? 0.2 : 0.09)));
    rigs.forEach((r, i) => {
      if (!r.rig.visible) return;
      const m = ease(Math.max(0, Math.min(1, (t - r.move) / 0.7)));
      const [x, y, q] = r.from.map((v, k) => v + (r.to[k] - v) * m);
      const d = t - r.since,
        k = Math.max(0, 1 - d / 0.46);
      r.rig.position.set(x, y + Math.sin(m * Math.PI) * 0.5 + (r.up ? Math.min(1, d * 3) * 0.3 : 0), q);
      const hit = r.fx === 'buzz' ? Math.sin(k * Math.PI) : 0,
        joy = r.fx === 'win' || r.fx === 'through' ? Math.abs(Math.sin(d * 7)) * Math.max(0, 1 - d / 2) : 0,
        miss = r.fx === 'miss' ? k : 0;
      r.pivot.position.y = joy * 0.42 - hit * 0.1;
      r.pivot.rotation.set(hit * 0.12 + miss * 0.14, 0, miss * Math.sin(d * 30) * 0.12);
      r.lamp.scale.y = 1 - hit * 0.7;
      r.bulb.emissiveIntensity = 0.3 + hit * 3 + (focus === i ? 1.6 : 0) + joy;
      if (r.fx === 'drop') {
        // 床が開いて落ちる
        const s = Math.max(0, d - 0.35);
        r.pivot.position.y = d < 0.35 ? Math.sin(d * 60) * 0.03 : -9.5 * s * s;
        r.pivot.rotation.z = s * 3.2 * (i % 2 ? 1 : -1);
        r.desk.position.y = -2.2 * Math.min(1, s * 2.4);
        r.pad.visible = d < 0.35;
        if (s > 0.95) {
          r.rig.visible = false;
          r.gone = true;
        }
      }
      if (theme === 3) r.pivot.position.y = Math.abs(Math.sin(clock * 5)) * 0.24;
      r.actor?.update(dt, 0);
    });
    if (cup.visible) {
      const k = ease(Math.min(1, Math.max(0, (t - cup.t - 0.5) / 0.9)));
      cup.position.set(side ? -0.7 : 0.62, -1.4 + k * 1.4, 1.5);
      cup.scale.setScalar(0.72);
      cup.rotation.y = clock * 1.3;
    }
    for (const o of bursts) {
      o.t += dt;
      o.visible = o.t < 1.7;
      if (!o.visible) continue;
      const A = o.geometry.attributes.position,
        s = o.t * (3.2 - o.t) * 1.5;
      for (let i = 0; i < N; i++) A.setXYZ(i, dir[i][0] * s, dir[i][1] * s - o.t * o.t * 0.8, dir[i][2] * s);
      A.needsUpdate = true;
      o.material.opacity = Math.max(0, 1 - o.t / 1.7);
    }
    renderer.render(scene, cam);
  }
  return {
    assign,
    lens(f) {
      lens = f;
    },
    frame(w, x = 0) {
      wide = w;
      side = x;
    },
    place,
    react,
    clearFocus,
    draw,
    burst,
    pulse() {
      flash = 1;
    },
    dispose() {
      disposed = true;
      for (const r of rigs) r.pivot.clear();
      crowd.forEach((g) => g.children.forEach((o) => o.dispose()));
      own.forEach((o) => o.dispose?.());
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
