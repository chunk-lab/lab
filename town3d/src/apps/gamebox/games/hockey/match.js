// Board coordinates are independent of screen size. +y faces player 1.
export const X = 5, Y = 10.7, GOAL = 2.14, CORNER = .98, R = .44, M = .84;
export const BANK = 3.95, BAND = 1.58, GATE = .73, STEP = 1 / 180;
export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const len = Math.hypot;
const sign = s => s ? -1 : 1;
const speedOf = p => len(p.vx, p.vy);

function paddle(side) {
  const y = sign(side) * (Y - 2.45);
  return { x: 0, y, tx: 0, ty: y, vx: 0, vy: 0, side, charge: 0, pulse: 0 };
}
function disk(x, y, vx, vy) {
  return { x, y, vx, vy, spin: 0, fire: 0, warp: 0, lock: 0, owner: -1,
    slow: 0, pin: 0, across: 0, lastY: y, trail: [] };
}
function velocity(p, dx, dy, speed) {
  const k = speed / (len(dx, dy) || 1);
  p.vx = dx * k; p.vy = dy * k;
}
function move(m, v, dt, bumpers) {
  const d = sign(m.side);
  const tx = clamp(m.tx, M - X, X - M), ty = d * clamp(d * m.ty, M, Y - M);
  const dx = tx - m.x, dy = ty - m.y, k = Math.min(1 / dt, v / (len(dx, dy) || 1e-6));
  const x = m.x, y = m.y;
  m.x += dt * dx * k; m.y += dt * dy * k;
  if (bumpers) for (const b of bumpers) {
    const rx = m.x - b.x, ry = m.y - b.y, dist = len(rx, ry);
    if (dist >= M + GATE) continue;
    // Slide around the rim, never through the side wall or onto the opponent's half.
    m.x = b.x + (dist ? rx / dist : 0) * (M + GATE);
    m.y = b.y + (dist ? ry / dist : d) * (M + GATE);
    if (Math.abs(m.x) > X - M) {
      m.x = b.dir * (X - M);
      m.y = b.y + d * Math.sqrt((M + GATE) ** 2 - (m.x - b.x) ** 2);
    } else if (m.y * d < M) {
      m.y = M * d;
      m.x = b.x - b.dir * Math.sqrt((M + GATE) ** 2 - (m.y - b.y) ** 2);
    }
  }
  m.vx = (m.x - x) / dt; m.vy = (m.y - y) / dt;
}
function bounce(p, nx, ny, vx, vy, restitution) {
  const into = (vx - p.vx) * nx + (vy - p.vy) * ny;
  if (into <= 0) return false;
  p.vx += nx * into * (1 + restitution);
  p.vy += ny * into * (1 + restitution);
  return true;
}

export class Match {
  constructor({ opts, two, players }, emit = () => {}, random = Math.random) {
    this.emit = emit;
    this.rnd = random;
    this.two = !!two;
    this.level = clamp(players[1].cpu?.lv || 2, 1, 3);
    this.target = opts.trial ? 3 : opts.pts || 7;
    this.mode = opts.table || 'neon';
    this.arcade = this.mode !== 'classic';
    this.warp = this.mode === 'warp';
    this.speed = clamp(two ? ((opts.spd || 4) + (opts.spd2 || 4)) / 2 : opts.spd || 4, 1, 10);
    this.max = 12 + this.speed * 3.55;
    this.base = 6 + this.speed * 1.28;
    this.power = this.max * 1.16;
    this.time = this.debt = this.best = this.shots = 0;
    this.score = [0, 0];
    this.mallets = [paddle(0), paddle(1)];
    this.gates = this.arcade ? [-1, 1].map(dir => ({ x: dir * 3.12, y: 0, dir, vy: 0, pulse: 0 })) : [];
    this.rails = [];
    if (this.arcade) for (const sx of [-1, 1]) for (const sy of [-1, 1])
      this.rails.push({ x: sx * X, y: sy * BANK, pulse: 0 });
    this.serve(this.two && random() < .5 ? 1 : 0, true);
  }
  serve(side, first = false) {
    this.side = side;
    this.phase = 'serve';
    this.wait = first ? 1.4 : .86;
    this.rally = this.think = this.rushIn = 0;
    this.rush = this.arcade && (this.score[0] + this.score[1]) % 3 === 2;
    this.pucks = [disk(0, sign(side) * 2.35, 0, 0)];
    for (const m of this.mallets) {
      m.tx = 0; m.ty = sign(m.side) * (Y - 2.45);
    }
  }
  // Launch a mirrored pair, one toward each end. The first goal ends the entire rally.
  split() {
    this.rush = true;
    this.rushIn = 0;
    const v = this.base * .95;
    for (const d of [-1, 1]) {
      const p = disk(1.54 * d, 0, -d * v * .24, d * v);
      this.pucks.push(p);
      this.emit('split', p);
    }
  }
  aim(side, x, y) {
    const m = this.mallets[side];
    m.tx = x; m.ty = y;
  }
  cpu(dt) {
    this.think -= dt;
    if (this.think > 0) return;
    const lv = this.level;
    this.think = [0, .43, .32, .22][lv];
    // Reconsider only on a reaction tick, even during a rush or after a warp.
    const threat = p => (p.vy < 0 ? (p.y + Y) / -p.vy : 3 + (Y + p.y) / 8);
    const p = this.pucks.reduce((a, b) => threat(a) < threat(b) ? a : b);
    const home = 1.65 - Y, err = this.rnd() - .5;
    if (p.y < -.15 && (p.vy > -this.base * .68 || speedOf(p) < this.base * .8)) {
      this.aim(1, p.x + err * .65, p.y - .35);
    } else if (p.vy < 0) {
      if (this.rnd() < [0, .43, .32, .22][lv]) return;
      const w = X - R;
      let x = p.x + p.vx * Math.max(0, (home - p.y) / p.vy);
      x = w - Math.abs(((x + w) % (4*w) + 4*w) % (4*w) - 2*w);
      this.aim(1, clamp(x + err * [0, 5.8, 4.2, 2.9][lv], -3.1, 3.1), home);
    } else this.aim(1, p.x * .37, home);
  }
  strike(p, m) {
    const dx = p.x - m.x, dy = p.y - m.y, dist = len(dx, dy);
    if (dist >= M + R) return;
    const nx = dist ? dx / dist : 0, ny = dist ? dy / dist : -sign(m.side);
    p.x = m.x + nx * (M + R); p.y = m.y + ny * (M + R);
    if (!bounce(p, nx, ny, m.vx, m.vy, .91)) return;
    const fresh = p.lock <= 0 || p.owner !== m.side;
    const smash = fresh && m.charge === 2;
    const drive = Math.max(0, nx * m.vx + ny * m.vy);
    const v = smash ? this.power : Math.min(this.max, Math.max(this.base * .84, speedOf(p)));
    if (smash) {
      // Keep the direction of the swing, giving the shot a little forward drive.
      p.vy -= sign(m.side) * speedOf(p) * .26;
      p.fire = .62; this.shots++;
    } else if (fresh) p.fire = drive > 16 ? .19 : 0;
    velocity(p, p.vx, p.vy, v);
    if (!fresh) return;
    if (this.arcade && p.owner !== m.side) m.charge = smash ? 0 : m.charge + 1;
    else if (smash) m.charge = 0;
    m.pulse = 1;
    p.lock = .18; p.owner = m.side;
    this.best = Math.max(this.best, ++this.rally);
    this.emit(smash ? 'smash' : 'hit', p, m.side);
    if (this.arcade && !this.rush && this.rally === 6) this.rushIn = 1.05;
  }
  gatesAt(p) {
    for (const b of this.gates) {
      const dx = p.x - b.x, dy = p.y - b.y, d = len(dx, dy);
      if (this.warp) {
        if (d > GATE || p.warp > 0) continue;
        this.emit('enter', p);
        // Horizontal transfer. Never teleport straight into a goal or through a defender.
        p.x = -b.x; p.y = -b.y;
        p.vx = -p.vx;
        velocity(p, p.vx, p.vy, Math.min(this.power, speedOf(p) * 1.08));
        p.warp = .34; p.trail.length = 0;
        this.gates.forEach(g => { g.pulse = 1; });
        this.emit('exit', p);
        break;
      }
      if (d >= R + GATE) continue;
      const nx = d ? dx / d : -b.dir, ny = d ? dy / d : 0;
      p.x = b.x + nx * (R + GATE); p.y = b.y + ny * (R + GATE);
      if (!bounce(p, nx, ny, 0, b.vy, 1.04)) continue;
      velocity(p, p.vx, p.vy, clamp(speedOf(p) * 1.11, this.base, this.power));
      b.pulse = 1;
      this.emit('bumper', p);
    }
  }
  walls(p) {
    const sx = p.x < 0 ? -1 : 1, sy = p.y < 0 ? -1 : 1;
    const x = Math.abs(p.x), y = Math.abs(p.y);
    // Goal posts are rounded. A puck that went through the gap may finish crossing the line.
    if (y > Y - R && x < GOAL + R) {
      const dx = x - GOAL, dy = y - Y, d = len(dx, dy);
      if (y >= Y && x < GOAL) return this.goal(sy < 0 ? 0 : 1, p);
      if (dx < 0) {
        if (d < R) {
          const nx = dx / d * sx, ny = dy / d * sy;
          p.x = sx * GOAL + nx * R; p.y = sy * Y + ny * R;
          if (bounce(p, nx, ny, 0, 0, .94)) this.emit('wall', p);
        }
        return;
      }
    }
    if (x > X - CORNER && y > Y - CORNER) {
      const dx = x - X + CORNER, dy = y - Y + CORNER, d = len(dx, dy);
      if (d > CORNER - R) {
        const nx = -sx * dx / d, ny = -sy * dy / d;
        p.x += nx * (d - CORNER + R); p.y += ny * (d - CORNER + R);
        if (bounce(p, nx, ny, 0, 0, .96)) this.emit('wall', p);
      }
    } else if (x > X - R) {
      p.x = sx * (X - R);
      if (p.vx * sx <= 0) return;
      p.vx *= -.96;
      const rail = this.rails.find(r => r.x * sx > 0 && Math.abs(r.y - p.y) < BAND);
      if (rail && rail.pulse <= .01) {
        // A bank shot off a lit rail bends back toward the goal in its direction of travel.
        const dy = Math.sign(p.vy || -sy) * Y - p.y;
        velocity(p, -p.x * 1.18, dy, clamp(speedOf(p) * 1.25, this.max * .76, this.power));
        p.fire = .45; rail.pulse = 1;
        this.emit('bank', p);
      } else this.emit('wall', p);
    } else if (y > Y - R) {
      p.y = sy * (Y - R);
      if (bounce(p, 0, -sy, 0, 0, .96)) this.emit('wall', p);
    }
  }
  free(p, dt) {
    // A trapped puck, horizontal loop or dead spot should never require a restart.
    const pinned = (Math.abs(p.x) > X - R * 1.4 || Math.abs(p.y) > Y - R * 1.4)
      && this.mallets.some(m => len(m.x - p.x, m.y - p.y) < R + M + .12);
    p.pin = pinned ? p.pin + dt : Math.max(0, p.pin - dt * 2);
    p.slow = speedOf(p) < this.base * .44 ? p.slow + dt : 0;
    p.across += dt;
    if (Math.abs(p.y - p.lastY) > 1.3) { p.across = 0; p.lastY = p.y; }
    if (p.pin < .43 && p.slow < .65 && p.across < 1.55) return;
    if (p.pin >= .43) {
      p.x *= .45; p.y *= .6;
      p.trail.length = 0;
    }
    velocity(p, -p.x * .65 + this.rnd() - .5, p.y > 0 ? -6 : 6, this.base);
    p.pin = p.slow = p.across = 0;
    this.emit('free', p);
  }
  goal(side, p) {
    ++this.score[side];
    this.winner = side;
    this.phase = 'goal'; this.wait = 1.18;
    this.rushIn = 0;
    this.emit('goal', p, side);
  }
  step(dt) {
    if (this.phase === 'done') return;
    this.time += dt;
    for (const b of this.gates) {
      const a = this.time * 1.42;
      b.y = b.dir * Math.sin(a) * 1.3;
      b.vy = b.dir * Math.cos(a) * 1.846;
      b.pulse = Math.max(0, b.pulse - dt * 3);
    }
    for (const b of this.rails) b.pulse = Math.max(0, b.pulse - dt * 1.9);
    if (this.phase === 'goal') {
      if ((this.wait -= dt) <= 0) {
        if (this.score[this.winner] >= this.target) {
          this.phase = 'done'; this.emit('end', null, this.winner);
        } else this.serve(1 - this.winner);
      }
      return;
    }
    if (!this.two && this.phase === 'play') this.cpu(dt);
    for (const m of this.mallets) {
      const speed = m.side === 1 && !this.two ? [0, 7, 10, 13.75][this.level] * (.55 + .45 * this.speed / 8) : 54;
      move(m, speed, dt, !this.warp && this.gates); m.pulse = Math.max(0, m.pulse - dt * 4);
    }
    if (this.phase === 'serve') {
      if ((this.wait -= dt) > 0) return;
      this.phase = 'play';
      const p = this.pucks[0];
      velocity(p, this.rnd() - .5, sign(this.side) * 2.5, this.base * .58);
      this.emit('go', p);
      if (this.rush) this.split();
    }
    if (this.rushIn > 0 && (this.rushIn -= dt) <= 0) this.split();
    for (const p of this.pucks) {
      p.lock -= dt; p.fire = Math.max(0, p.fire - dt); p.warp = Math.max(0, p.warp - dt);
      p.x += p.vx * dt; p.y += p.vy * dt;
      p.spin += dt * (2 + p.vx * .65);
      const drag = 1 - dt * .205;
      p.vx *= drag; p.vy *= drag;
      for (const m of this.mallets) this.strike(p, m);
      this.gatesAt(p);
      this.walls(p);
      if (this.phase === 'goal') return;
      this.free(p, dt);
    }
    // Equal mass, elastic puck-puck impacts.
    for (let i = 0; i < this.pucks.length; i++) for (let j = 0; j < i; j++) {
      const a = this.pucks[i], b = this.pucks[j], dx = b.x - a.x, dy = b.y - a.y, d = len(dx, dy);
      if (d >= 2 * R) continue;
      const nx = d ? dx / d : 1, ny = d ? dy / d : 0, shift = R - d / 2;
      a.x -= nx * shift; a.y -= ny * shift;
      b.x += nx * shift; b.y += ny * shift;
      const v = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
      if (v > 0) {
        a.vx -= nx * v; a.vy -= ny * v;
        b.vx += nx * v; b.vy += ny * v;
        for (const p of [a, b]) if (speedOf(p) > this.power) velocity(p, p.vx, p.vy, this.power);
        this.emit('wall', a);
      }
    }
  }
  advance(dt) {
    this.debt += Math.min(.15, dt);
    while (this.debt >= STEP) { this.step(STEP); this.debt -= STEP; }
  }
}
