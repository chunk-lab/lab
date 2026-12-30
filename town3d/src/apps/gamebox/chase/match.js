export const DT = 1 / 30,
  RUNNERS = 8;
export const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
export const bearing = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);
export const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
export const words = [
  ['pick', '拾う', 'ダッシュが長続き'],
  ['up', '上へ', 'スタミナ回復が速い'],
  ['turn', '回す', 'ダッシュが少し速い'],
  ['on', 'オン', '歩きが速い'],
  ['put', '置く', '最大スタミナ増加'],
  ['away', '離れて', '足音が静か'],
  ['look', '見る', '警報が長く残る'],
  ['for', '〜を求めて', '単独での補充が速い'],
];
export const radio = [
  ['Check behind you.', '後ろを確認して'],
  ['Look straight ahead.', 'まっすぐ前を見て'],
  ['Turn left at the corner.', '角で左に曲がって'],
  ['Turn right at the corner.', '角で右に曲がって'],
  ['Go past the fountain.', '噴水を通り過ぎて'],
  ['Stop before the fountain.', '噴水の手前で止まって'],
  ['Slow down.', '速度を落として'],
  ['Speed up.', '速度を上げて'],
];
export const tasks = [
  ['Please', 'the keys.', '鍵を拾って。', 'pick up', 0, -54, '学校前'],
  ['Please', 'the lights.', '明かりをつけて。', 'turn on', -42, -9, '神社前'],
  ['Please', 'your toys.', 'おもちゃを片付けて。', 'put away', 38, 10, '公園'],
  ["Let's", 'the cat.', '猫を探そう。', 'look for', 0, 49, '映画館前'],
];
// One shared walkability grid. Skip isolated courtyards. Never use the minimap to locate opponents.
export function arena(colliders) {
  const walls = colliders;
  function blocked(x, z, r = 0.39, eye = false) {
    if (Math.abs(x) > 70 - r || z < -78 + r || z > 70 - r) return true;
    for (const c of walls) {
      if (eye && c.h < 1.25) continue;
      if (
        c.r != null
          ? (x - c.cx) ** 2 + (z - c.cz) ** 2 < (r + c.r) ** 2
          : x > c.x0 - r && x < c.x1 + r && z > c.z0 - r && z < c.z1 + r
      )
        return true;
    }
    return false;
  }
  const W = 141,
    N = W * 149,
    idx = (x, z) => Math.round(x) + 70 + (Math.round(z) + 78) * W;
  const cells = Array.from({ length: N }, (_, i) => ({ x: (i % W) - 70, z: Math.floor(i / W) - 78, i }));
  const open = cells.map((p) => !blocked(p.x, p.z, 0.59));
  const links = cells.map((p) =>
    open[p.i] ? [1, -1, W, -W].map((d) => d + p.i).filter((i) => open[i]) : [],
  );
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
    const i = idx(Math.max(-70, Math.min(70, p.x)), Math.max(-78, Math.min(70, p.z)));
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
    const steps = Math.ceil(distance(a, b) * 4);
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

export function sees(map, a, b) {
  return (
    !b.caught &&
    distance(a, b) <= 42 &&
    Math.abs(wrap(bearing(a, b) - a.yaw)) <= Math.PI / 4 &&
    map.clear(a, b)
  );
}
export function game(map, { duration = 600, role = 0, spawn, seed = 1, seats = [role ? 8 : 0] } = {}) {
  const random = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  const pick = (a) => a[Math.floor(random() * a.length)];
  const groups = [0, 1, 2, 3];
  for (let i = 3; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [groups[i], groups[j]] = [groups[j], groups[i]];
  }
  const issued = groups.flatMap((n) => (random() < 0.5 ? [2 * n, 2 * n + 1] : [2 * n + 1, 2 * n]));
  const humans = new Set(seats),
    players = [],
    events = [];
  const sites = tasks.map((t, i) => ({ ...map.near({ x: t[4], z: t[5] }), i, done: false }));
  const emit = (id, text) => events.push({ id, text });
  let elapsed = 0,
    over = false,
    next = 180,
    slowUntil = 0;
  function place(min, other) {
    let q;
    for (let i = 0; i < 500; i++) {
      q = pick(map.connected);
      if (players.every((p) => p.caught || distance(q, p) > (p.hunter !== other ? min : 8))) break;
    }
    return q;
  }
  function add(hunter, q) {
    const id = players.length,
      word = hunter ? -1 : issued[id];
    const p = {
      id,
      hunter,
      word,
      x: q.x,
      z: q.z,
      yaw: bearing(q, { x: 0, z: 0 }),
      speed: 0,
      stamina: word === 4 ? 10 : 8,
      max: word === 4 ? 10 : 8,
      spent: false,
      caught: false,
      tags: 0,
      radar: true,
      alert: false,
      until: 0,
      scan: null,
      focus: null,
      seen: null,
      nextThink: 0,
      route: 0,
      goal: null,
      job: null,
      call: null,
      radioAt: 0,
      quiz: hunter ? Math.floor(random() * radio.length) : null,
      freeze: 0,
      missionCount: 0,
    };
    players.push(p);
    return p;
  }
  const home = map.near(spawn || { x: 0, z: 10 });
  for (let i = 0; i < 8; i++) {
    let c = !role && !i ? home : place(35, false);
    if (role) for (let n = 0; distance(c, home) < 36 && n < 200; n++) c = place(35, false);
    add(false, c);
  }
  add(true, role ? home : place(37, true));
  add(true, place(37, true));
  for (const p of players) {
    const angle = p.yaw;
    for (const off of [0, 0.785, -0.785, 1.57, -1.57, 2.35, -2.35, Math.PI]) {
      const yaw = angle + off;
      if (map.clear(p, { x: p.x + Math.sin(yaw) * 4, z: p.z + Math.cos(yaw) * 4 }, 0.2, false)) {
        p.yaw = yaw;
        break;
      }
    }
  }
  const live = (p) => !p.caught;
  function nearest(p, filter) {
    let best = Infinity,
      target;
    for (const q of players)
      if (q.hunter !== p.hunter && live(q)) {
        const d = distance(p, q);
        if (d < best && filter(q, d)) {
          best = d;
          target = q;
        }
      }
    return target;
  }
  function scan(p) {
    if (!p.radar) return;
    const q = nearest(p, () => true);
    if (!q) return;
    p.radar = false;
    p.scan = { yaw: bearing(p, q), end: elapsed + 3 };
  }
  function sense(p) {
    const q = nearest(p, (q, d) => d <= (p.hunter ? 15 : 30));
    if (q) p.until = elapsed + (p.word === 6 ? 3 : 0.3);
    p.alert = elapsed < p.until;
  }
  function cooperate(p, i) {
    const site = sites[i];
    if (!site || site.done || p.hunter) return;

    p.call = { i, at: elapsed + 10 };
    emit(p.id, 'ペアに連絡中 • 10秒');
  }
  function answer(p, { i, ids }) {
    const s = sites[i];
    if (!s || s.done || p.hunter || distance(s, p) > 3 || p.freeze > elapsed) return;
    if (!Array.isArray(ids) || ids.length !== 2 || ids[0] !== i * 2 || ids[1] !== i * 2 + 1) {
      p.freeze = elapsed + 2;
      emit(p.id, 'もう一度、文の意味を確認しよう');
      return;
    }
    const nearby = players.filter((q) => !q.hunter && live(q) && distance(q, s) <= 3);
    const missing = ids.filter((w) => !nearby.some((q) => q.word === w));
    if (missing.length && (!p.job || p.job.i !== i || elapsed < p.job.at)) {
      if (p.job?.i === i) return;
      p.job = { i, at: elapsed + (p.word === 7 ? 5 : 10) };
      emit(p.id, '不足分を端末から補充中');
      return;
    }
    s.done = true;
    slowUntil = Math.max(elapsed, slowUntil) + 30;
    for (const q of nearby) {
      q.stamina = q.max;
      q.missionCount++;
    }
    for (const q of players)
      if (!q.hunter && live(q)) emit(q.id, '英文完成！ 30秒間、ハンターのダッシュを封印');
  }
  function brain(p, dt) {
    if (elapsed >= p.nextThink) {
      p.nextThink = elapsed + 0.22;
      const target = nearest(p, (q) => sees(map, p, q));
      if (target) {
        const same = p.focus === target.id;
        p.focus = target.id;
        p.seen = { x: target.x, z: target.z, until: elapsed + (p.hunter ? 2.3 : 4) };
        if (!same) {
          p.react = elapsed + 0.23;
          p.route = 0;
        }
      } else p.focus = null;
      if (p.alert && !target && !p.seen && p.turn == null && elapsed >= (p.checkAt || 0)) {
        p.turn = p.yaw + Math.PI;
        p.checkAt = elapsed + (p.hunter ? 5 : 4);
      }
      if (!target && p.radar && elapsed > duration * 0.55 && random() < 0.003) scan(p);
    }
    if (p.seen && elapsed >= p.seen.until) p.seen = null;
    const danger = p.seen && elapsed >= p.react;
    let goal = p.goal,
      run = false;
    if (danger && p.hunter) {
      goal = p.seen;
      run = p.focus !== null;
    } else if (danger) {
      run = true;
      if (!goal || distance(p, goal) < 2 || p.fleeUntil < elapsed || !p.fleeUntil) {
        let score = -Infinity;
        for (let i = 0; i < 14; i++) {
          const a = bearing(p.seen, p) + (random() - 0.5) * 2.8;
          const g = map.near({ x: p.x + Math.sin(a) * 13, z: p.z + Math.cos(a) * 13 });
          const value = distance(g, p.seen) + (map.clear(p, g, 0.41, false) ? 7 : 0);
          if (value > score) {
            goal = g;
            score = value;
          }
        }
        p.fleeUntil = elapsed + 1.6;
        p.goal = goal;
        p.route = 0;
      }
    } else if (p.invite && !sites[p.invite.i].done && elapsed < p.invite.end) {
      goal = sites[p.invite.i];
      if (distance(p, goal) < 2) return { yaw: p.yaw };
    } else if (p.scan) {
      goal = map.near({
        x: p.x + Math.sin(p.scan.yaw) * (p.hunter ? 15 : -15),
        z: p.z + Math.cos(p.scan.yaw) * (p.hunter ? 15 : -15),
      });
      p.goal = goal;
    } else if (p.turn !== undefined && p.turn !== null) {
      const d = wrap(p.turn - p.yaw);
      if (Math.abs(d) < 0.07) {
        p.turn = null;
        p.route = 0;
        p.rest = elapsed + 1;
      }
      return { yaw: p.yaw + Math.sign(d) * Math.min(Math.abs(d), dt * 1.5) };
    } else if (!goal || distance(p, goal) < 1.25 || elapsed > p.goUntil) {
      if (elapsed < p.rest) return { yaw: p.yaw };
      p.goal = goal = pick(map.connected);
      p.goUntil = elapsed + 25 + random() * 35;
      p.route = 0;
      if (p.hunter) p.turn = p.yaw + (random() - 0.5) * 5;
      else p.rest = elapsed + random() * 6;
    }
    if (!goal || (!danger && elapsed < p.rest)) return { yaw: p.yaw };
    if (p.route <= elapsed || !p.step || distance(p, p.step) < 0.45) {
      p.step = map.steer(p, goal);
      p.route = elapsed + (danger ? 0.32 : 1.2);
    }
    const d = wrap(bearing(p, p.step) - p.yaw),
      turn = (danger ? 2.8 : 1.8) * dt;
    return { yaw: p.yaw + Math.max(-turn, Math.min(turn, d)), y: Math.abs(d) < 1 ? 1 : 0, run };
  }
  function move(p, c, dt) {
    if (Number.isFinite(c.yaw)) p.yaw = wrap(c.yaw);
    let x = Number(c.x) || 0,
      y = Number(c.y) || 0,
      mag = Math.hypot(x, y);
    const sprint = mag > 0.05 && c.run && !p.spent && (!p.hunter || elapsed >= slowUntil);
    if (sprint) p.stamina = Math.max(0, p.stamina - dt * (p.word === 0 ? 0.75 : 1));
    else p.stamina = Math.min(p.max, p.stamina + dt * (p.word === 1 ? 1.1 : 0.74));
    if (!p.stamina) p.spent = true;
    else if (p.stamina > 2) p.spent = false;
    const speed = p.hunter
      ? sprint
        ? 4.45
        : 1.6
      : sprint
        ? p.word === 2
          ? 4.35
          : 4.05
        : p.word === 3
          ? 2.65
          : 2.35;
    const a = p.yaw,
      dx = ((y * Math.sin(a) - x * Math.cos(a)) * speed * dt) / Math.max(1, mag),
      dz = ((y * Math.cos(a) + x * Math.sin(a)) * speed * dt) / Math.max(1, mag);
    const before = { x: p.x, z: p.z };
    if (!map.blocked(p.x + dx, p.z)) p.x += dx;
    if (!map.blocked(p.x, p.z + dz)) p.z += dz;
    p.speed = distance(p, before) / dt;
    if (mag > 0.5 && p.speed < 0.05) {
      p.route = 0;
      p.goUntil = 0;
    }
  }
  function step(commands = {}) {
    if (over) return;
    elapsed += DT;
    if (elapsed >= duration - 1e-7) {
      elapsed = duration;
      over = true;
      return;
    }
    if (elapsed >= next - 1e-7) {
      add(true, place(34, true));
      next += 180;
      emit(-1, 'ハンターを1体追加');
    }
    for (const p of players.filter(live)) {
      sense(p);
      if (p.scan?.end <= elapsed) p.scan = null;
      if (p.job && distance(p, sites[p.job.i]) > 3) p.job = null;
      if (p.call && p.call.at <= elapsed) {
        const q = players[p.id ^ 1];
        if (live(q) && !humans.has(q.id)) {
          q.invite = { i: p.call.i, end: elapsed + 90 };
          q.route = 0;
          emit(p.id, 'ペアが向かいます');
        } else if (live(q)) emit(q.id, 'ペアから集合の依頼 • ' + tasks[p.call.i][6]);
        else emit(p.id, 'ペア確保済み • 端末から補充可能');
        p.call = null;
      }
      const c = humans.has(p.id) ? commands[p.id] || {} : brain(p, DT);
      if (c.scan) scan(p);
      if (p.hunter && c.listen != null && elapsed >= p.radioAt) {
        const correct = c.listen === p.quiz;
        if (correct) {
          p.spent = false;
          p.stamina = p.max;
          p.missionCount++;
        }
        emit(p.id, correct ? '聞き取り成功 • スタミナ全回復' : radio[p.quiz].join(' '));
        p.radioAt = elapsed + (correct ? 90 : 30);
        p.quiz = (p.quiz + 1 + Math.floor(random() * (radio.length - 1))) % radio.length;
      }
      if (c.call != null && !p.call) cooperate(p, c.call);
      if (c.answer) answer(p, c.answer);
      // A CPU pair can choose to cooperate when the human plays hunter.
      if (role && !humans.has(p.id) && !p.hunter && !p.alert) {
        const i = p.word >> 1,
          s = sites[i],
          slot = 45 + 105 * i;
        if (elapsed >= slot && elapsed < slot + 85 && !s.done) {
          if (!p.invite) p.invite = { i, end: slot + 85 };
          if (distance(p, s) < 2.6 && (!p.job || elapsed >= p.job.at))
            answer(p, { i, ids: [2 * i, 2 * i + 1] });
        }
      }
      move(p, c, DT);
    }
    for (const h of players.filter((p) => p.hunter)) {
      const q = nearest(h, (q, d) => d <= 1.35 && sees(map, h, q) && map.clear(h, q, 0.05, false));
      if (!q) {
        h.lock = null;
        continue;
      }
      if (h.lock !== q.id) {
        h.lock = q.id;
        h.tagAt = elapsed + 0.22;
      }
      if (elapsed >= h.tagAt) {
        q.caught = true;
        h.tags++;
        h.lock = null;
        emit(-1, '逃走者を1人確保');
      }
    }
    if (!players.slice(0, 8).some(live) || seats.every((i) => players[i].caught)) over = true;
  }
  function snapshot(id) {
    const me = players[id],
      pair = players[id ^ 1];
    return {
      time: elapsed,
      duration,
      done: over,
      me: { ...me, seen: undefined, goal: undefined, focus: undefined, step: undefined, invite: undefined },
      pair: pair && !pair.caught ? { x: pair.x, z: pair.z, word: pair.word } : null,
      visible: players
        .filter((q) => q !== me && sees(map, me, q))
        .map(({ id, hunter, x, z, yaw, speed }) => ({ id, hunter, x, z, yaw, speed })),
      sites: me.hunter ? [] : sites.map((s) => ({ ...s })),
    };
  }
  return {
    players,
    sites,
    step,
    events,
    snapshot,
    get time() {
      return elapsed;
    },
    get done() {
      return over;
    },
    get slow() {
      return Math.max(0, slowUntil - elapsed);
    },
    get next() {
      return next < duration ? next - elapsed : null;
    },
    duration,
  };
}
