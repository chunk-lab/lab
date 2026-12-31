// タウンチェイスの決まり(画面・音はここに書かない)。逃走者8・町人8・ハンター2から始まる
import { distance, bearing, wrap } from './map.js';
import { LOOKS, KEYS, DOORS, MISSIONS, JAIL } from './places.js';
export { distance, bearing, wrap };
export const DT = 1 / 30, RUNNERS = 8, TOWN = 8;
// 難しさの数字は、ここだけ(tools/sim_chase.mjs で試合を回して決めた)
export const RULE = {
  walk: 2.35, run: 4.05, hWalk: 2.35, hRun: 4.5, stamina: 9, hStamina: 9, regen: .8,
  reach: 1.35, lag: 5, touch: 2, stun: 3, change: 180, maxHunters: 4,
  keys: 3, doorMin: 35, doorMax: 70, tell: 22,      // 鍵: 1試合の本数、扉までの遠さ、鍵を持つ人のエリアを知らせる間隔(秒)
  rev: 30, revRun: 6.4, revFlee: 3, revCrowd: 10, revChase: 4.7,   // 最後の逆転(秒、追う速さ、逃げる速さ、まわりに出るハンターの数、ハンターで遊ぶ時に追ってくる速さ)
  sure: 16, far: 45, fov: Math.PI / 4,          // 近い=分かる / 中くらい=走っている人だけ怪しむ / 遠い=気づかない
  search: 24, stay: 50, stayR: 25, block: 14, blockHold: 3.5, alarm: 100, bag: 130,
};
export function sees(map, a, b, max = RULE.far) { return distance(a, b) <= max && Math.abs(wrap(bearing(a, b) - a.yaw)) <= RULE.fov && map.clear(a, b); }
export function game(map, { duration = 600, role = 0, spawn, seed = 1, seats = [role ? RUNNERS + TOWN : 0] } = {}) {
  const random = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296, pick = a => a[Math.floor(random() * a.length)];
  const R = RULE, humans = new Set(seats), P = [], events = [], stat = { touched: 0, saved: 0, blocks: 0, keys: 0, taken: 0, drops: 0, wrong: 0, found: 0 };
  let now = 0, over = false, keysLeft = RULE.keys, rev = 0, won = false, cap = RULE.maxHunters, combo = 0, comboAt = 0, key = null, keyAt = 0, last = false, reveal = 0, quizAt = 0;
  const change = Math.min(R.change, duration * .3);
  // to: 'r'=逃走者だけ 'h'=ハンターだけ 'a'=全員 数字=その人だけ
  const emit = (to, type, d = {}) => events.push({ to, type, ...d });
  const runners = () => P.filter(p => p.kind === 'run' && p.st === 'free'), hunters = () => P.filter(p => p.kind === 'hunt'), changing = () => P.filter(p => p.kind === 'town' && p.turnAt);
  function add(kind, look, q) {
    const p = { id: P.length, kind, look, x: q.x, z: q.z, yaw: random() * 6.28, speed: 0, max: kind === 'hunt' ? R.hStamina : R.stamina, spent: false, stun: 0, st: 'free', caught: 0, goal: null, step: null, route: 0, rest: random() * 5, think: random() * .2, doubt: new Map(), task: null, safe: 0, trail: [], mark: 0, warned: false, radar: true, tags: 0, saves: 0, touches: 0, danger: 99, turnAt: 0, block: null, tired: 0, hold: null, brave: random() };
    p.stamina = p.max; P.push(p); return p;
  }
  const place = (min, from) => { let q; for (let i = 0; i < 300; i++) { q = pick(map.nodes); if (from.every(p => distance(p, q) > min) && distance(q, JAIL) > 14) break; } return q; };
  const home = map.near(spawn || { x: 0, z: 30 }), order = LOOKS.map((_, i) => i).sort(() => random() - .5);
  for (let i = 0; i < RUNNERS; i++) add('run', order[i], !role && !i ? home : place(14, P));
  for (let i = 0; i < TOWN; i++) add('town', order[i], place(9, P));
  for (let i = 0; i < 2; i++) add('hunt', -1, role && !i ? home : place(i ? 34 : 44, P.filter(p => p.kind === 'run' && (!role || !i ? true : true)).slice(0, role ? 8 : 1)));
  // ミッション: 種類のちがう2つ
  const kinds = ['alarm', 'bag', 'avoid'].sort(() => random() - .5).slice(0, 2);
  const plan = kinds.map((k, i) => ({ ...pick(MISSIONS.filter(m => m.kind === k)), start: duration * (i ? .6 : .26), state: 'wait' }));
  let mission = null;

  // ---- 知らせる ----
  const later = [];
  function report(p, why) {   // 逃走者がいるエリアを、ハンターだけに知らせる(少し遅れて届く。その間に離れる)
    later.push({ t: now + (why === 'stay' ? 0 : R.lag), why, area: map.areaOf(p), n: map.near(p) }); }
  function deliver({ why, area, n }) { emit('h', 'report', { area, why });
    hunters().filter(h => !humans.has(h.id) && h.mode !== 'chase').sort((a, b) => distance(a, n) - distance(b, n)).slice(0, why === 'jail' ? 3 : 1).forEach(h => send(h, n, true));
  }
  const tip = (p, n) => hunters().filter(h => !humans.has(h.id) && h.mode !== 'chase').sort((a, b) => distance(a, p) - distance(b, p)).slice(0, n).forEach(h => send(h, map.near(p), true));
  function send(h, n, run) { h.mode = 'go'; h.goal = n; h.hurry = run; h.route = 0; h.until = now + 45; }
  // ---- さわる ----
  function targetOf(p) {
    let best = null, bd = 9;
    const test = (q, d, what) => { if (d < bd && (d < .8 || Math.abs(wrap(bearing(p, q) - p.yaw)) < 1.15)) { bd = d; best = { q, what }; } };
    if (p.kind === 'hunt') { for (const q of P) if (q !== p && q.st === 'free') { const d = distance(p, q); if (d < R.touch) { if (q.kind === 'run' && now > q.safe) test(q, d - .5, 'catch'); else if (q.kind === 'town' && !q.turnAt) test(q, d, 'town'); } } return best; }
    if (key && !key.by && distance(p, key) < R.touch + .4) return { q: key, what: 'key' };
    if (key && key.by === p) for (let i = 0; i < DOORS.length; i++) if (!key.tried.has(i) && distance(p, map.at(DOORS[i].at)) < 2.6) return { q: map.at(DOORS[i].at), what: 'door', i };
    if (mission?.state === 'on') { const m = mission; if (m.kind === 'alarm') for (const k of ['at', 'wrong']) if (!(k === 'wrong' && m.missed) && distance(p, m[k + 'P']) < R.touch + .4) return { q: m[k + 'P'], what: k === 'at' ? 'alarm' : 'decoy' }; if (m.kind === 'bag') { if (!m.by && distance(p, m.bag) < R.touch + .4) return { q: m.bag, what: 'bag' }; if (m.by === p && distance(p, m.toP) < 3) return { q: m.toP, what: 'deliver' }; } }
    for (const q of P) if (q.kind === 'town') { const d = distance(p, q); if (d < R.touch) test(q, d - (q.turnAt ? 1 : 0), q.turnAt ? 'heal' : 'ask'); }
    return best && best.what === 'ask' && (best.q.block || best.q.tired > now) ? null : best;
  }
  function touch(p) {
    const t = targetOf(p); if (!t) return; const { q, what } = t;
    if (what === 'catch') return grab(p, q);
    if (what === 'town') {   // ハンターが町人に触れた: 数秒走れない。町人は色が変わり始める
      p.stamina = 0; p.spent = true; p.stun = now + R.stun; p.touches++; stat.touched++; q.block = null;
      q.turnAt = now + change; q.turnFrom = now; emit('r', 'changing', { look: q.look, area: map.areaOf(q), id: q.id });   // 上限でも、色は必ず変わる(ハンターになるのは、空きが出てから)
      emit(p.id, 'towns', {}); emit('fx', 'zap', { id: q.id }); return;
    }
    if (what === 'heal') { q.turnAt = 0; p.saves++; p.stamina = p.max; p.spent = false; stat.saved++; emit('r', 'saved', { id: q.id }); emit('fx', 'heal', { id: q.id }); report(p, 'touch'); }
    if (what === 'ask') { q.block = { until: now + R.block, used: 0, by: p.id }; q.route = 0; stat.blocks++; emit(p.id, 'ally', {}); emit('fx', 'ask', { id: q.id }); report(p, 'touch'); }
    if (what === 'key') { key.by = p; if (key.door < 0) { stat.taken++; const n = map.near(p), far = DOORS.map((d, i) => i).filter(i => { const d = distance(map.at(DOORS[i].at), n); return d >= R.doorMin && d <= R.doorMax; }); key.door = pick(far.length ? far : [0]); } key.tell = now + R.tell; emit('r', 'gotkey', { id: p.id, door: key.door }); emit('h', 'keyman', { look: p.look, area: map.areaOf(p) }); tip(p, 2); }
    if (what === 'door') { if (t.i === key.door) open(p); else { stat.wrong++; key.tried.add(t.i); emit(p.id, 'locked', {}); emit('h', 'report', { area: map.areaOf(p), why: 'alarm' }); tip(p, 2); } }
    if (what === 'alarm') { mission.state = 'done'; p.deeds = (p.deeds || 0) + 1; emit('r', 'done', { kind: 'alarm', id: p.id }); for (const h of hunters()) { h.stamina = 0; h.spent = true; h.stun = now + 15; } emit('h', 'jam', {}); reward(p); }
    if (what === 'decoy') { mission.missed = true; emit(p.id, 'wrong', {}); report(p, 'alarm'); }
    if (what === 'bag') { mission.by = p; emit('r', 'bag', { id: p.id }); }
    if (what === 'deliver') { mission.state = 'done'; reveal = now + 60; p.deeds = (p.deeds || 0) + 1; emit('r', 'done', { kind: 'bag', id: p.id }); reward(p); }
  }
  function reward(p, out = true) {   // 助けた人・ミッションをやりとげた人: 煙玉をもらい、いちばん近い機械のハンターが1体いなくなる
    const h = !out ? null : hunters().filter(h => !humans.has(h.id)).sort((a, b) => distance(a, p) - distance(b, p))[0]; p.stamina = p.max; p.spent = false; p.smoke = 1; emit(p.id, 'smoke', {});   // 煙玉を1つもらう: 次に捕まりそうな時、1回だけすり抜ける
    if (h && hunters().length > 1) { cap = Math.max(2, cap - 1); h.kind = 'gone'; h.st = 'gone'; h.target = null; h.speed = 0; emit('a', 'retire', { id: h.id, n: hunters().length }); }
  }
  function grab(h, q) {
    if (q.st !== 'free' || now < q.safe) return;
    if (q.smoke) { q.smoke = 0; q.safe = now + 4; q.stamina = q.max; q.spent = false; h.stamina = 0; h.spent = true; h.stun = now + 4; h.rest = now + 3; h.target = null; h.mode = 'patrol'; h.goal = null; h.doubt.clear(); stat.slip = (stat.slip || 0) + 1; emit('a', 'slip', { id: q.id, by: h.id, x: q.x, z: q.z }); return; }
    q.caught++; q.st = q.caught > 1 ? 'out' : 'jail'; q.inAt = now; h.tags++; q.chased = null; q.goal = null;
    const slot = P.filter(p => p.st !== 'free').length % 6; q.cx = q.x; q.cz = q.z; q.x = JAIL.x - 1.1 + (slot % 3) * 1.1; q.z = JAIL.z - .6 + Math.floor(slot / 3) * 1.2; q.yaw = 0; q.speed = 0;
    if (key?.by === q) { const n = map.near({ x: q.cx, z: q.cz }); key.by = null; key.x = n.x; key.z = n.z; key.ask = now + 8; stat.drops++; emit('r', 'dropped', { area: n.area }); }
    if (mission?.by === q) { mission.by = null; mission.bag = map.near({ x: q.cx, z: q.cz }); }
    h.mode = 'patrol'; h.goal = null; h.target = null; h.doubt.clear(); h.rest = now + 2.5;
    emit('a', 'caught', { id: q.id, by: h.id, look: q.look, out: q.st === 'out', left: runners().length });
  }
  function open(p) {   // 秘密の扉が開く: 捕まっている人が1人だけ出てくる(遊んでいる人が先、あとは早く捕まった順)
    const q = P.filter(q => q.kind === 'run' && q.st === 'jail').sort((a, b) => humans.has(b.id) - humans.has(a.id) || a.inAt - b.inAt)[0], d = map.at(DOORS[key.door].at), i = key.door; key = null; keysLeft--; stat.keys++; keyAt = now + 20; p.stamina = p.max; p.spent = false;
    if (q) { q.st = 'free'; q.x = d.x; q.z = d.z; q.yaw = p.yaw; q.stamina = q.max; q.spent = false; q.safe = now + 5; q.trail = []; q.goal = null; p.saves++; }
    emit('a', 'open', { by: p.id, id: q ? q.id : -1, look: q ? q.look : 0, x: d.x, z: d.z, door: i }); report(p, 'jail'); reward(p, !role);
  }
  // ---- 最後の逆転: 残った逃走者が、ハンターを追い回す ----
  function reverse() {
    const rs = runners(); won = role ? !rs.length : P[0].st === 'free'; if (!rs.length || (!role && !won)) { over = true; emit('a', 'end'); return; }
    for (const p of rs) p.stay = true;
    rev = now + R.rev; key = null; if (mission) { mission.state = 'over'; mission = null; } later.length = 0;
    for (const p of P) { if (p.kind === 'town') { p.turnAt = 0; p.block = null; } p.target = null; p.stun = p.slow = 0; p.spent = false; p.stamina = p.max; p.mode = 'patrol'; p.goal = null; p.hunted = false; p.safe = 0; }
    if (!role) while (hunters().length < R.revCrowd) crowd(); emit('r', 'reverse', { n: rs.length }); emit('h', 'reverse', { n: rs.length });
  }
  function crowd(old) {   // 残った人のまわりに、ハンターが出てくる
    const me = P[seats[0]], c = map.nodes.filter(n => { const d = distance(n, me); return d > 7 && d < 30; }), v = c.filter(n => map.clear(me, n)), n = pick(v.length && random() < .85 ? v : c.length ? c : map.nodes), h = old || add('hunt', -1, n); h.kind = 'hunt'; h.st = 'free'; h.x = n.x; h.z = n.z; h.goal = null; h.born = now; h.route = 0; h.mode = 'patrol'; h.target = null; }
  function escape(p, dt, from, v) {   // 相手から遠い点へ逃げる
    if (now >= (p.replan || 0) || !p.goal || distance(p, p.goal) < 1.3) { let b = -1e9; for (const n of map.links(map.near(p))) { const s = distance(n, from) - (Math.abs(wrap(bearing(p, n) - bearing(p, from))) < 1 ? 12 : 0) + random() * 5; if (s > b) { b = s; p.goal = n; } } p.replan = now + 1; p.route = 0; }
    return { ...go(p, p.goal, dt, true, 7), v };
  }
  function stepRev(cmd) {
    const rs = runners(), hs = hunters();
    for (const p of P) {
      if (p.kind === 'gone' || p.st !== 'free') { p.speed = 0; continue; }
      const c = humans.has(p.id) ? cmd[p.id] || {} : null; let k = c;
      const foe = (p.kind === 'hunt' ? rs : hs).reduce((a, b) => (!a || distance(b, p) < distance(a, p) ? b : a), null);
      if (!k) k = p.kind === 'town' ? { yaw: foe ? spin(p, bearing(p, foe), DT, 2) : p.yaw } : !foe ? { yaw: p.yaw } : p.kind === 'hunt' ? (distance(foe, p) < 30 ? escape(p, DT, foe) : stroll(p, DT)) : go(p, foe, DT, true, 7);
      p.stamina = p.max; p.spent = false; p.danger = foe ? distance(foe, p) : 99;
      move(p, k, DT, p.kind === 'run' ? (role ? R.revChase : R.revRun * (c ? 1 : .8)) : p.kind === 'hunt' && !c ? R.revFlee : 0);
    }
    for (const r of rs) for (const h of hs) if (h.kind === 'hunt' && now - (h.born ?? -9) > .4 && distance(r, h) < 1.7 && map.clear(r, h)) {
      h.kind = 'gone'; h.st = 'gone'; h.speed = 0; r.back = (r.back || 0) + 1; if (humans.has(r.id)) { combo = now - comboAt < 4 ? combo + 1 : 1; comboAt = now; } h.again = now + 1.2;
      emit('a', 'pow', { by: r.id, id: h.id, x: h.x, z: h.z, yaw: r.yaw, combo: humans.has(r.id) ? combo : 0 });
    }
    if (!role) for (const h of P) if (h.kind === 'gone' && h.again && now > h.again && hunters().length < R.revCrowd) { h.again = 0; crowd(h); }
    if (now >= rev || (role && !hunters().some(h => humans.has(h.id)))) { over = true; emit('a', 'end'); }
  }
  // ---- 機械の動き ----
  const spin = (p, to, dt, rate) => { const d = wrap(to - p.yaw); return p.yaw + Math.sign(d) * Math.min(Math.abs(d), dt * rate); };
  function go(p, goal, dt, run, rate = 5) {
    if (now >= p.route || !p.step || distance(p, p.step) < .5) { p.step = map.steer(p, goal); p.route = now + (run ? .25 : .8); }
    const to = bearing(p, p.step), yaw = spin(p, to, dt, rate); return { yaw, y: Math.abs(wrap(to - yaw)) < .9 ? 1 : .25, run };
  }
  function stroll(p, dt) {   // 町人と、追われていない逃走者は、同じ歩き方(見分けがつかない)
    if (now < p.rest) return { yaw: p.yaw };
    if (!p.goal || distance(p, p.goal) < 1.1 || now > p.until) { if (p.goal && random() < .55) p.rest = now + 1.5 + random() * 6; let g = pick(map.nodes); for (let i = 0; i < 6 && distance(g, p) > 45; i++) g = pick(map.nodes); p.goal = g; p.until = now + 50; p.route = 0; return { yaw: p.yaw }; }
    return go(p, p.goal, dt, false, 3);
  }
  function townBrain(p, dt) {
    if (p.block) {
      const b = p.block, h = hunters().filter(h => distance(h, p) < 26).sort((a, c) => (c.mode === 'chase') - (a.mode === 'chase') || distance(a, p) - distance(c, p))[0];
      if (now > b.until || b.used > R.blockHold) { p.block = null; p.tired = now + 25; p.goal = null; return { yaw: p.yaw }; }
      if (!h) return { yaw: p.yaw + dt };
      if (distance(h, p) < 1.6) { b.used += dt; h.slow = now + .15; return { yaw: spin(p, bearing(p, h), dt, 9), y: .3 }; }
      return go(p, { x: h.x + Math.sin(h.yaw) * 1.2, z: h.z + Math.cos(h.yaw) * 1.2 }, dt, true, 8);
    }
    return stroll(p, dt);
  }
  function runBrain(p, dt) {
    const hs = hunters(); let h = null, hd = 99; for (const q of hs) { const d = distance(q, p); if (d < hd) { hd = d; h = q; } }
    const hot = hs.some(q => q.target === p) || (h && hd < 8 && map.clear(p, h)) || p.flee > now;
    if (hot && h) {
      if (now >= (p.replan || 0) || !p.goal || distance(p, p.goal) < 1.5) {   // となりの点とその先から、ハンターから遠くて見えない所へ
        let best = -1e9, g = null; const here = map.near(p), c = map.links(here); for (let i = 0; i < 5; i++) c.push(pick(map.links(pick(c))));
        for (const n of c) { const v = distance(n, h) * 1.0 - (Math.abs(wrap(bearing(p, n) - bearing(p, h))) < .9 ? 14 : 0) + (map.clear(h, n) ? 0 : 7) - n.hide * .03 + random() * 4; if (v > best) { best = v; g = n; } }
        p.goal = g; p.replan = now + 1.3; p.route = 0; p.until = now + 20;
      }
      if (p.touchAt === undefined || now > p.touchAt) { const t = targetOf(p); p.touchAt = now + .5; if (t?.what === 'ask' && hd < 14 && random() < .5) return { ...go(p, p.goal, dt, true, 6), touch: true }; }
      return go(p, p.goal, dt, true, 6);
    }
    if (p.task) {
      const t = p.task, g = t.pos(); if (!g || now > t.until || (h && hd < 13 && p.brave < .6)) { p.task = null; p.goal = null; }
      else { if (distance(p, g) < (t.r || 1.6)) return { yaw: spin(p, bearing(p, g), dt, 8), touch: true }; return go(p, g, dt, p.stamina > 4 && !(h && hd < R.far), 5); }
    }
    if (h && hd < 20 && now >= (p.replan || 0) && map.clear(p, h)) { p.replan = now + 3; const a = bearing(h, p); p.goal = map.near({ x: p.x + Math.sin(a) * 16, z: p.z + Math.cos(a) * 16 }); p.rest = 0; p.until = now + 12; p.route = 0; }
    return stroll(p, dt);
  }
  // 手の空いている逃走者に頼む
  function assign(pos, chance, until, r) { const g = pos(); if (!g) return; const c = runners().filter(p => !humans.has(p.id) && !p.task && !p.flee).sort((a, b) => distance(a, g) - distance(b, g))[0] || null; if (c && random() < chance) c.task = { pos, until, r }; }
  function lose(p) {   // 見失った: 最後に見た所まで走り、逃げた向きの物陰を順にのぞく
    const s = p.seen; p.target = null; p.mode = 'search'; p.list = [{ x: s.x, z: s.z }, ...map.spots(s, s.yaw)]; p.goal = null; p.until = now + R.search; p.look = 0; p.zone = { x: s.x, z: s.z, until: now + 75 };
    const f = hunters().filter(h => h !== p && !humans.has(h.id) && (h.mode === 'patrol' || h.mode === 'go') && distance(h, s) < 55)[0]; if (f) send(f, map.spots(s, s.yaw)[1], true);
    if (s.p) emit(s.p.id, 'lost', {});
  }
  function hunterBrain(p, dt) {
    if (now >= p.think) {
      p.think = now + .2; let found = null, fd = 99;
      for (const q of P) {
        if (q.st !== 'free' || q === p || q.kind === 'hunt') continue;
        const d = distance(p, q), run = q.speed > 3; if (d > R.far || (d > R.sure && !run) || !(d < 2.6 ? map.clear(p, q) : sees(map, p, q))) { if (q !== p.target) p.doubt.delete(q); continue; }
        if (q.kind === 'run' && now > q.safe) {
          if (q === p.target) { if (d < fd - 3 || !found) { found = q; fd = d; } continue; }
          if (d <= R.sure) { const k = (p.doubt.get(q) || 0) + (key?.by === q ? .5 : .2) * (run ? 5 : d < 6 ? 2.2 : d < 12 ? .75 : .34); p.doubt.set(q, k); if (k >= 1 && d < fd) { found = q; fd = d; } continue; }
        }
        if (run && d > R.sure && !q.block && p.mode !== 'chase' && p.mode !== 'search' && now > (p.checkAt || 0)) { p.checkAt = now + 6; send(p, map.near(q), true); }
      }
      if (found) {
        if (p.target !== found) { p.target = found; p.mode = 'chase'; p.route = 0; stat.found++; emit(found.id, 'found', { id: p.id }); emit('h', 'spot', { area: map.areaOf(found), by: p.id }); const f = hunters().filter(h => h !== p && !humans.has(h.id) && h.mode !== 'chase').sort((a, b) => distance(a, p) - distance(b, p))[0]; if (f && distance(f, p) < 50) send(f, map.spots(found, found.yaw)[0], true); }   // 仲間を、逃げる先へ回りこませる
        p.seen = { x: found.x, z: found.z, yaw: found.speed > 1 ? bearing(p, found) : found.yaw, p: found, t: now };
      } else if (p.target && (p.target.st !== 'free' || now - p.seen.t > .7)) { if (p.target.st !== 'free') { p.target = null; p.mode = 'patrol'; p.goal = null; } else lose(p); }
    }
    if (p.mode === 'chase' && p.target) { const g = now - p.seen.t < .7 ? p.target : p.seen; return go(p, g, dt, true, 6); }
    if (now < p.rest) return { yaw: p.yaw + dt * .8 };
    if (p.mode === 'search') {
      if (now > p.until || !p.list.length) { p.mode = 'patrol'; p.goal = null; }
      else { const g = p.list[0]; if (distance(p, g) < 1.3) { p.look += dt; if (p.look > 1.5) { p.look = 0; p.list.shift(); p.route = 0; } return { yaw: p.yaw + dt * 3.6 }; } return go(p, g, dt, p.list.length > 3 || distance(p, g) > 14, 5); }   // 着いたら、ぐるっと見回す
    }
    if (p.mode === 'go' && !p.goal) p.mode = 'patrol';
    if (p.mode === 'go') { if (distance(p, p.goal) < 1.6 || now > p.until) { p.mode = 'search'; p.list = map.spots(p, p.yaw).slice(0, 2); p.until = now + 14; p.look = 0; } else return go(p, p.goal, dt, p.hurry && p.stamina > p.max * .45, 5); }
    // 見回り: 前に見失った所のまわりを多めに。ときどき、怪しい町人に触れる
    if (p.sus) { const q = p.sus; if (q.kind !== 'town' || q.turnAt || now > p.susEnd) p.sus = null; else { if (distance(p, q) < 1.6) { p.sus = null; return { yaw: bearing(p, q), touch: true }; } return go(p, q, dt, false, 5); } }
    if (now > (p.susAt ??= now + 25 + random() * 45)) { p.susAt = now + 45 + random() * 55; const q = P.filter(q => q.kind === 'town' && !q.turnAt && !q.block && sees(map, p, q, 24))[0]; if (q && changing().length < 2 && hunters().length + changing().length < cap + 1) { p.sus = q; p.susEnd = now + 15; } else p.susAt = now + 4; }
    if (!p.goal || distance(p, p.goal) < 1.3 || now > p.until) { const z = p.zone && p.zone.until > now && random() < .65 ? p.zone : null; let g = pick(map.nodes); for (let i = 0; i < 12 && (z ? distance(g, z) > 24 : distance(g, p) > 50 || distance(g, p) < 14); i++) g = pick(map.nodes); p.goal = g; p.until = now + 40; p.route = 0; p.rest = now + .5; }
    return go(p, p.goal, dt, false, 3);
  }
  function move(p, c, dt, fast = 0) {
    if (Number.isFinite(c.yaw)) p.yaw = wrap(c.yaw);
    const x = +c.x || 0, y = +c.y || 0, mag = Math.hypot(x, y), H = p.kind === 'hunt', tireless = H && last;
    const sprint = mag > .05 && c.run && !p.spent;
    if (sprint) p.stamina = tireless ? p.max : Math.max(0, p.stamina - dt * (mission?.by === p ? 1.5 : 1)); else if (now >= p.stun) p.stamina = Math.min(p.max, p.stamina + dt * R.regen);
    if (!p.stamina) p.spent = true; else if (p.stamina > 2) p.spent = false;
    let v = H ? (sprint ? R.hRun : R.hWalk) : sprint ? R.run : R.walk; if (p.slow > now) v *= .28; if (fast && mag > .05) v = fast;
    const a = p.yaw, m = Math.max(1, mag), dx = (y * Math.sin(a) - x * Math.cos(a)) * v * dt / m, dz = (y * Math.cos(a) + x * Math.sin(a)) * v * dt / m, bx = p.x, bz = p.z;
    if (!map.blocked(p.x + dx, p.z)) p.x += dx; if (!map.blocked(p.x, p.z + dz)) p.z += dz;
    p.speed = Math.hypot(p.x - bx, p.z - bz) / dt; if (mag > .5 && p.speed < .4 && !humans.has(p.id)) { p.route = 0; p.jam = (p.jam || 0) + dt; if (p.jam > 1) { p.jam = 0; const n = map.near(p); p.x = n.x; p.z = n.z; p.goal = null; } } else p.jam = 0;
  }
  // ---- 試合の流れ ----
  function missions() {
    if (!mission) { const m = plan.find(m => m.state === 'wait' && now >= m.start); if (!m) return; mission = m; m.state = 'on';
      m.end = now + (m.kind === 'alarm' ? R.alarm : m.kind === 'bag' ? R.bag : 45); if (m.at) m.atP = map.at(m.at); if (m.wrong) m.wrongP = map.at(m.wrong); if (m.to) { m.toP = map.at(m.to); m.bag = { ...m.atP }; }
      emit('r', 'mission', { m }); emit('h', 'something', {});
      if (m.kind === 'avoid') for (const h of hunters()) if (!humans.has(h.id) && h.mode !== 'chase') send(h, pick(map.nodes.filter(n => n.area === m.area)), true); return; }
    const m = mission;
    if (m.state === 'on') {
      if (m.kind !== 'avoid' && !m.asked && now > m.end - (m.kind === 'alarm' ? 70 : 100)) { m.asked = true; assign(() => m.state !== 'on' ? null : m.kind === 'alarm' ? m.atP : m.by ? null : m.bag, role ? .75 : .4, m.end, 2.2); }
      if (m.by && !humans.has(m.by.id) && !m.by.task) m.by.task = { pos: () => m.state === 'on' && m.toP, until: m.end, r: 2.4 };
      if (now >= m.end) { if (m.kind === 'avoid') m.state = 'done'; else { m.state = 'fail'; m.by = null; spawnHunter(); emit('r', 'fail', { m }); } }
    }
    if (m.state !== 'on') mission = null;
  }
  function spawnHunter() { if (hunters().length < R.maxHunters + 1) { cap = Math.min(R.maxHunters + 1, cap + 1); add('hunt', -1, place(38, runners())); emit('a', 'newhunter', { n: hunters().length }); } }
  function keys() {
    const jailed = P.some(q => q.kind === 'run' && q.st === 'jail'); if (!jailed) { if (key && !key.by) key = null; return; }
    if (!key && keysLeft && runners().length) { if (!keyAt || keyAt < now - 60) keyAt = now + 8; if (now >= keyAt) { const k = pick(KEYS.filter(k => runners().every(p => distance(p, map.at(k.at)) > 12))) || KEYS[0], n = map.at(k.at); key = { k, x: n.x, z: n.z, by: null, t: now, door: -1, tried: new Set() }; keyAt = 0; emit('r', 'key', { i: KEYS.indexOf(k) }); } return; }
    if (!key) return;
    if (!key.by) { if (now > (key.ask || (key.ask = now + (role ? 12 : 22)))) { key.ask = now + 14; assign(() => key && !key.by ? key : null, .55, now + 80, 2.2); } }
    else if (!humans.has(key.by.id) && !key.by.task) { const p = key.by; p.task = { pos: () => key?.by === p ? map.at(DOORS[key.door].at) : null, until: now + 120, r: 2 }; }
    if (key.by && now > key.tell) { key.tell = now + R.tell; emit('h', 'keyman', { look: key.by.look, area: map.areaOf(key.by) }); tip(key.by, 1); }
  }
  // 点数と順位。逃走者: 逃げた秒数×10・助けた/戻した1回1000・ミッション1000・時間まで残る3000・やり返し1体300 / ハンター: 確保1500・町人100
  function ranking() {
    const pts = p => p.kind === 'run' ? Math.round((p.alive || 0) * 10) + p.saves * 1000 + (p.deeds || 0) * 1000 + (p.stay ? 3000 : 0) + (p.back || 0) * 300 : p.tags * 1500 + p.touches * 100;
    return P.filter(p => p.kind === 'run' || (role && p.id >= RUNNERS + TOWN && p.id < RUNNERS + TOWN + 2)).map(p => ({ id: p.id, look: p.look, hunter: p.kind !== 'run', me: humans.has(p.id), pts: pts(p), state: p.kind !== 'run' ? `確保 ${p.tags}人` : p.stay ? '逃げ切り！' : p.st === 'free' ? '逃走中' : `${Math.floor((p.alive || 0) / 60)}分${Math.floor((p.alive || 0) % 60)}秒` })).sort((a, b) => b.pts - a.pts || b.me - a.me);
  }
  function step(cmd = {}) {
    if (over) return; now += DT;
    if (rev) return stepRev(cmd);
    if (now >= duration - 1e-7) { now = duration; return reverse(); }
    if (!last && now >= duration - 60) { last = true; emit('a', 'last'); }
    missions(); keys(); while (later.length && later[0].t <= now) deliver(later.shift());
    for (const p of P) {
      if (p.kind === 'gone') continue;
      if (p.kind === 'town' && p.turnAt && now >= p.turnAt && hunters().length < cap) { p.kind = 'hunt'; p.look = -1; p.turnAt = 0; p.max = p.stamina = R.hStamina; p.goal = null; p.mode = 'patrol'; p.rest = now + 1.5; p.block = null; p.sus = null; emit('a', 'newhunter', { id: p.id, n: hunters().length }); }
      const c = humans.has(p.id) ? cmd[p.id] || {} : null;
      if (p.kind === 'run' && p.st !== 'free') { p.speed = 0; if (c?.warn != null) warn(p, c.warn); if (c && Number.isFinite(c.yaw)) p.yaw = c.yaw; continue; }
      const k = c || (p.kind === 'hunt' ? hunterBrain(p, DT) : p.kind === 'town' ? townBrain(p, DT) : runBrain(p, DT));
      if (k.scan && p.radar) { const q = (p.kind === 'hunt' ? runners() : hunters()).sort((a, b) => distance(a, p) - distance(b, p))[0]; if (q) { p.radar = false; p.scan = { x: q.x, z: q.z, end: now + 4 }; } }
      if (p.scan && p.scan.end < now) p.scan = null;
      move(p, k, DT); if (k.touch) touch(p);
    }
    const hs = hunters(), rs = runners();
    for (const r of rs) {
      r.alive = (r.alive || 0) + DT; r.danger = 99; r.hunted = false; for (const h of hs) { const d = distance(h, r); if (d < r.danger) r.danger = d; if (h.target === r) r.hunted = true;
        if (d <= R.reach && now > r.safe && now > h.stun && (h.target === r || r.speed > 3 || !humans.has(h.id) && d < .9) && map.clear(h, r) && Math.abs(wrap(bearing(h, r) - h.yaw)) < 1.1) { h.lock = h.lock?.r === r ? h.lock : { r, t: now + .2 }; if (now >= h.lock.t) { h.lock = null; grab(h, r); break; } } else if (h.lock?.r === r) h.lock = null; }
      // この50秒間、今いる所から25m以内にしかいなかったら通報(エリアの境界で行き来しても、狭ければ同じ)。追われている間は数えない
      if (now >= r.mark) { r.mark = now + 2;
        if (r.hunted) r.trail = r.trail.filter(p => p.t > now - R.stay + 15); r.trail.push({ x: r.x, z: r.z, t: now }); if (r.trail.length > 40) r.trail.shift();
        let i = r.trail.length - 1; while (i > 0 && distance(r.trail[i - 1], r) < R.stayR) i--; const s = now - r.trail[i].t;
        if (s < R.stay - 12) r.warned = false; else if (!r.hunted && !r.warned) { r.warned = true; emit(r.id, 'stay', {}); }
        if (s >= R.stay && !r.hunted) { r.trail = r.trail.filter(p => p.t > now - R.stay + 32); report(r, 'stay'); emit(r.id, 'reported', {}); } }
    }
    for (const h of hs) { h.danger = 99; for (const r of rs) h.danger = Math.min(h.danger, distance(h, r)); }
    if (now > (help.at || 0)) { help.at = now + 3; help(); }
    if (!runners().length || (!role && seats.every(i => P[i].st === 'out'))) { over = true; won = !!role; emit('a', 'end'); }
  }
  // 色の変わり始めた町人を助けに行く人を、ときどき頼む
  function help() { for (const q of changing()) if (now - q.turnFrom > (role ? 15 : 35) && !(q.askAt > now)) { q.askAt = now + 40; assign(() => q.turnAt ? q : null, role ? .5 : .3, now + 45, 1.7); }
    // 牢屋の中の人には、ハンターの無線が聞こえてしまう(いま危ない仲間の場所)
    const inn = P.find(q => humans.has(q.id) && q.kind === 'run' && q.st === 'jail'); if (inn && now > quizAt) { let b = null, bd = 60; for (const r of runners()) for (const h of hunters()) { const d = distance(r, h); if (d < bd) { bd = d; b = r; } } if (b) { quizAt = now + 13; inn.quiz = { area: map.areaOf(b), id: b.id, end: now + 11 }; emit(inn.id, 'overhear', { area: inn.quiz.area }); } } }
  function warn(p, area) { const z = p.quiz; if (!z || now > z.end) return; p.quiz = null; const ok = z.area === area; emit(p.id, 'warned', { ok, area: z.area }); if (ok) { const r = P[z.id]; r.flee = now + 4; r.brave = 1; p.saves++; if (key && !key.by) key.ask = Math.min(key.ask || 0, now); } }
  return { ranking, players: P, events, step, stat, targetOf, runners, hunters, duration, plan, get time() { return now; }, get done() { return over; }, get key() { return key; }, get keysLeft() { return keysLeft; }, get mission() { return mission; }, get last() { return last; }, get rev() { return rev; }, get won() { return won; }, get reveal() { return reveal > now; } };
}
