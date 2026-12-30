// Host simulation. One command per controlled seat per tick. Positions are metres, +z is south.
export const DT = 1 / 30,
  LIMIT = 32,
  TIME = 75;
export const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
export const gates = [
  { x: 0, z: -25, color: '#29b4ff', word: 'blue', ja: '青', dir: 'N', place: 'library', name: '図書館' },
  { x: 24, z: 0, color: '#ff4561', word: 'red', ja: '赤', dir: 'E', place: 'park', name: '公園' },
  { x: 0, z: 25, color: '#ffd037', word: 'yellow', ja: '黄', dir: 'S', place: 'arcade', name: 'ゲームセンター' },
  { x: -24, z: 0, color: '#2de493', word: 'green', ja: '緑', dir: 'W', place: 'west road', name: '西通り' },
];
export const barriers = [
  [-11, 6, 4, 2],
  [11, -6, 4, 2],
  [-7, -12, 2, 4],
  [7, 12, 2, 4],
  [18, 8, 2, 6],
  [-19, -6, 2, 6],
  [-12, 16, 5, 2],
  [14, -15, 5, 2],
];
export const orders = [
  [
    ['Take the gate!', 'ゲートを頼む'],
    ['Follow me!', 'ついてきて'],
    ['Draw them away!', 'おとりになって'],
    ['Spread out!', '散らばって'],
  ],
  [
    ['Guard the gate!', 'ゲートを守れ'],
    ['Follow me!', 'ついてこい'],
    ['Cut them off!', '先回りしろ'],
    ['Search the area!', '周囲を探せ'],
  ],
];
export function clue(s, hunter) {
  const g = s.gates[s.route[s.stage]],
    next = s.gates[s.route[s.stage + 1]];
  const action = hunter ? 'Defend' : s.stage === 2 ? 'Escape through' : 'Reach';
  const dir = ['north', 'east', 'south', 'west'][s.route[s.stage]];
  const dest =
    s.stage === 1
      ? 'the gate near the ' + g.place
      : s.stage === 2
        ? 'the gate ' + dir + ' of the fountain'
        : 'the ' + g.word + ' gate';
  return [
    action + ' ' + dest + '!' + (next && s.stage === 0 ? ' Then head for the ' + next.place + '.' : ''),
    (s.stage === 1 ? g.name + '近くの' : s.stage === 2 ? '噴水の' + '北東南西'[s.route[2]] + 'の' : g.ja + 'の') +
      'ゲート' +
      (hunter ? 'を守れ' : s.stage === 2 ? 'から脱出しろ' : 'に向かえ') +
      (s.stage === 0 ? ' → 次は' + next.name : ''),
  ];
}

// One shared walkability grid. Skip isolated courtyards. Never use the minimap to locate opponents.
export function arena(colliders) {
  const walls = colliders
    .filter((c) =>
      c.r != null
        ? Math.abs(c.cx) < LIMIT + c.r && Math.abs(c.cz) < LIMIT + c.r
        : c.x1 > -LIMIT && c.z1 > -LIMIT && c.x0 < LIMIT && c.z0 < LIMIT,
    )
    .map(({ cx, cz, r, x0, x1, z0, z1, h }) => ({ cx, cz, r, x0, x1, z0, z1, h }));
  for (const [x, z, w, d] of barriers)
    walls.push({ x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2, h: 2.5 });
  function blocked(x, z, r = 0.39, eye = false) {
    if (Math.max(Math.abs(x), Math.abs(z)) > LIMIT - r) return true;
    for (const c of walls) {
      if (eye && c.h < 1.35) continue;
      if (
        c.r != null
          ? (x - c.cx) ** 2 + (z - c.cz) ** 2 < (r + c.r) ** 2
          : x > c.x0 - r && x < c.x1 + r && z > c.z0 - r && z < c.z1 + r
      )
        return true;
    }
    return false;
  }
  const W = 65,
    N = W * W,
    idx = (x, z) => Math.round(x) + 32 + (Math.round(z) + 32) * W;
  const cells = Array.from({ length: N }, (_, i) => ({ x: (i % W) - 32, z: Math.floor(i / W) - 32, i }));
  const open = cells.map((p) => !blocked(p.x, p.z, 0.59));
  const links = cells.map((p) => (open[p.i] ? [1, -1, W, -W].map((d) => d + p.i).filter((i) => open[i]) : []));
  const queue = new Int32Array(N),
    prev = new Int32Array(N);
  function flood(a, b) {
    prev.fill(-1);
    prev[a] = a;
    queue[0] = a;
    let n = 1;
    for (let j = 0; j < n; j++) {
      const k = queue[j];
      if (k === b) break;
      for (const i of links[k])
        if (prev[i] < 0) {
          prev[i] = k;
          queue[n++] = i;
        }
    }
  }
  const origin = cells
    .filter((c) => open[c.i])
    .sort((a, b) => distance(a, { x: 0, z: 10 }) - distance(b, { x: 0, z: 10 }))[0];
  flood(origin.i, -1);
  const connected = cells.filter((c) => prev[c.i] >= 0),
    ok = Array.from(prev, (v) => v >= 0);
  function near(p) {
    const i = idx(p.x, p.z);
    if (ok[i]) return cells[i];
    let best = Infinity,
      out = origin;
    for (const c of connected) {
      const d = (p.x - c.x) ** 2 + (p.z - c.z) ** 2;
      if (d < best) {
        best = d;
        out = c;
      }
    }
    return out;
  }
  function clear(a, b, r = 0.05, eye = true) {
    const steps = Math.ceil(distance(a, b) * 3);
    for (let j = 1; j < steps; j++)
      if (blocked(a.x + ((b.x - a.x) * j) / steps, a.z + ((b.z - a.z) * j) / steps, r, eye)) return false;
    return true;
  }
  function steer(a, b) {
    if (clear(a, b, 0.41, false)) return b;
    const start = near(a).i,
      end = near(b).i;
    flood(end, start);
    let k = start;
    for (let j = 0; j < 7 && k !== end; j++) {
      const n = prev[k];
      if (n < 0 || !clear(a, cells[n], 0.4, false)) break;
      k = n;
    }
    return cells[k];
  }
  return { walls, near, clear, blocked, steer, connected };
}

export function game(map, seed = 1) {
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const route = [0, 1, 2, 3];
  for (let i = 3; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [route[i], route[j]] = [route[j], route[i]];
  }
  const points = gates.map((g) => ({ ...g, ...map.near(g) }));
  const players = [
    [0, 12],
    [-8, 10],
    [10, 9],
    [0, -13],
    [-11, -9],
  ].map(([x, z], id) => ({
    id,
    team: +(id >= 3),
    ...map.near({ x, z }),
    yaw: id < 3 ? Math.PI : 0,
    speed: 0,
    caught: false,
    energy: 1,
    tired: false,
    order: -1,
    until: 0,
  }));
  let tick = 0,
    stage = 0,
    winner = -1;
  const minds = players.map(() => ({})),
    events = [];
  const live = () => players.filter((p) => !p.team && !p.caught);
  const nearest = (a, list) => list.reduce((b, p) => (!b || distance(a, p) < distance(a, b) ? p : b), null);
  const emit = (kind, id, value) => events.push({ tick, kind, id, value });
  function plan(p, m, inputs) {
    const hunter = p.team,
      goal = points[route[stage]],
      enemies = hunter ? live() : players.slice(3);
    const seen = nearest(
      p,
      enemies.filter((q) => distance(p, q) < 25 && map.clear(p, q)),
    );
    const range = seen ? distance(p, seen) : Infinity;
    if (seen) {
      m.last = { x: seen.x, z: seen.z };
      m.lost = tick + 70;
    }
    const order = tick < p.until ? p.order : -1;
    let target;
    if (hunter) {
      const decoy = nearest(
        p,
        enemies.filter((q) => tick < q.until && q.order === 2 && distance(q, p) < 22),
      );
      if (range < 2.8) target = seen;
      else if (decoy && order === -1) target = decoy;
      else if (order === 0) target = goal;
      else if (order === 1) target = players[p.leader];
      else if (order === 2 && seen)
        target = map.near({ x: seen.x + Math.sin(seen.yaw) * 4, z: seen.z + Math.cos(seen.yaw) * 4 });
      else if (seen) target = seen;
      else if (order === 2) target = goal;
      else if (tick < m.lost) target = m.last;
      else if (order !== 3 && p.id === 3 && tick % 390 < 270) target = goal;
      else if (tick % 240 < 8) {
        // Periodic zone report, not an exact position through a wall.
        const q = nearest(p, enemies);
        if (q) {
          m.last = map.near({ x: Math.round(q.x / 10) * 10, z: Math.round(q.z / 10) * 10 });
          m.lost = tick + 95;
          target = m.last;
        }
      }
      m.dash = range < 7 && range > 2;
    } else {
      if (range < (order === 0 ? 4 : 8) && distance(p, goal) > 2.3) {
        // Prefer an escape route around cover rather than a dead end against the arena wall.
        let best = -Infinity;
        for (let j = 0; j < 16; j++) {
          const a = (j * Math.PI) / 8,
            c = map.near({ x: p.x + Math.sin(a) * 6, z: p.z + Math.cos(a) * 6 });
          if (!map.clear(p, c, 0.42, false)) continue;
          const score =
            distance(c, seen) -
            0.28 * distance(c, goal) -
            0.65 * Math.max(0, Math.abs(c.x) - 26, Math.abs(c.z) - 26);
          if (score > best) {
            best = score;
            target = c;
          }
        }
        m.dash = true;
      } else {
        m.dash = distance(p, goal) < 6;
        if (order === 1) target = players[p.leader];
        else if (order === 2) target = points[route[(stage + (p.id % 2) + 1) % 4]];
        else if (
          order !== 3 &&
          (order === 0 ||
            (!players.some((q) => !q.team && inputs[q.id]) && (p.id === live()[0].id || tick % 540 > 360)))
        )
          target = goal;
      }
    }
    if (!target) {
      if (!m.patrol || distance(p, m.patrol) < 2 || tick >= m.change) {
        m.patrol = map.connected[Math.floor(random() * map.connected.length)];
        m.change = tick + 150;
      }
      target = m.patrol;
    }
    m.to = map.steer(p, target);
  }
  function command(p, code, inputs) {
    if (!Number.isInteger(code) || !orders[p.team][code] || tick < (p.next || 0)) return;
    p.next = tick + 45;
    for (const q of players)
      if (!q.caught && q.team === p.team && q !== p && !inputs[q.id]) {
        q.order = code;
        q.leader = p.id;
        q.until = tick + 210;
        minds[q.id].to = null;
        minds[q.id].patrol = null;
      }
    if (code === 2 && !p.team) for (const h of players.slice(3)) minds[h.id].to = null;
    emit('order', p.id, code);
  }
  function step(inputs = {}) {
    events.length = 0;
    if (winner !== -1) return events;
    tick++;
    for (const p of players) if (!p.caught && inputs[p.id]) command(p, inputs[p.id].order, inputs);
    for (const p of players) {
      if (p.caught) continue;
      const m = minds[p.id],
        cmd = inputs[p.id];
      let dx, dz, dash;
      if (cmd) {
        dx = Number.isFinite(cmd.x) ? cmd.x : 0;
        dz = Number.isFinite(cmd.z) ? cmd.z : 0;
        dash = cmd.dash;
      } else {
        if (!m.to || (tick + p.id) % 7 === 0) plan(p, m, inputs);
        dx = m.to.x - p.x;
        dz = m.to.z - p.z;
        dash = m.dash;
      }
      const len = Math.hypot(dx, dz),
        boost = dash && !p.tired && len > 0.1;
      p.energy = Math.max(0, Math.min(1, p.energy + DT * (boost ? -0.31 : 0.16)));
      if (!p.energy) p.tired = true;
      else if (p.energy > 0.38) p.tired = false;
      const pace =
        (p.team ? 5.05 : 5.1) * (p.team && tick < 75 ? 0.52 : 1) * (cmd ? 1.09 : 1) * (boost ? 1.56 : 1);
      const step = (pace * DT) / Math.max(len, cmd ? 1 : pace * DT);
      const x = p.x,
        z = p.z;
      if (!map.blocked(x + dx * step, z)) p.x += dx * step;
      if (!map.blocked(p.x, z + dz * step)) p.z += dz * step;
      p.speed = Math.hypot(p.x - x, p.z - z) / DT;
      if (p.speed > 0.08) p.yaw = Math.atan2(p.x - x, p.z - z);
    }
    for (const p of live()) {
      const h = nearest(p, players.slice(3));
      if (distance(p, h) < 1.48 && map.clear(p, h, 0.12, false)) {
        p.caught = true;
        p.speed = 0;
        emit('catch', h.id, p.id);
        continue;
      }
      if (distance(p, points[route[stage]]) < 2.35 && map.clear(p, points[route[stage]], 0.12, false)) {
        emit('gate', p.id, route[stage]);
        stage++;
        for (const m of minds) m.to = null;
        for (const q of players) if (q.order === 0) q.until = tick;
        if (stage === 3) {
          winner = 0;
          break;
        }
      }
    }
    if (!live().length) winner = 1;
    if (tick >= TIME / DT && winner < 0) winner = 0;
    if (winner >= 0) emit('end', winner, stage);
    return events;
  }
  const snapshot = () => ({ tick, stage, winner, players: players.map((p) => ({ ...p })), gates: points, route });
  return { step, snapshot };
}
