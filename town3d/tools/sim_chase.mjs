// タウンチェイスの難しさを、自動の試合で測る: node tools/sim_chase.mjs [1種類あたりの試合数]
import fs from 'fs'; import { townMap, distance, bearing } from '../src/apps/gamebox/chase/map.js'; import { game } from '../src/apps/gamebox/chase/match.js';
const map = townMap(JSON.parse(fs.readFileSync(new URL('../assets/gamebox/chase_map.json', import.meta.url)))), N = +process.argv[2] || 40;
const go = (m, me, g, run) => { const s = map.steer(me, g); return { yaw: bearing(me, s), y: 1, run }; };
const seen = (m, me) => m.hunters().filter(h => distance(h, me) < 32 && map.clear(h, me)).sort((a, b) => distance(a, me) - distance(b, me));
const walkAbout = (m, me, S) => { if (!S.g || distance(me, S.g) < 1.5) S.g = map.nodes[Math.floor(Math.random() * map.nodes.length)]; return go(m, me, S.g, false); };
const AI = {
  '動かない': () => ({}),
  'まっすぐ逃げる': (m, me, S) => { const h = seen(m, me)[0]; if (h && (me.hunted || distance(h, me) < 9)) { const a = bearing(h, me); return { ...go(m, me, map.near({ x: me.x + Math.sin(a) * 12, z: me.z + Math.cos(a) * 12 }), true) }; } return walkAbout(m, me, S); },
  '角を使う': (m, me, S) => {
    const hs = m.hunters().sort((a, b) => distance(a, me) - distance(b, me)), h = hs[0], vis = seen(m, me);
    if (me.hunted || (vis[0] && distance(vis[0], me) < 11) || S.run > m.time) { if (me.hunted) S.run = m.time + 5; if (!S.e || distance(me, S.e) < 1.5 || m.time > S.re) { let b = -1e9; const c = map.links(map.near(me)).flatMap(n => [n, ...map.links(n)]); for (const n of c) { let v = -n.hide * .05; for (const q of hs.slice(0, 3)) { v += Math.min(30, distance(n, q)) * (q === h ? 1 : .4) + (map.clear(q, n) ? 0 : 9); if (distance(q, n) < distance(me, n)) v -= 14; } if (v > b) { b = v; S.e = n; } } S.re = m.time + .8; } const t = m.targetOf(me); return { ...go(m, me, S.e, true), touch: t?.what === 'ask' && me.hunted && distance(h, me) < 9 }; }
    if (vis[0] && distance(vis[0], me) < 26) { const a = bearing(vis[0], me); return go(m, me, map.near({ x: me.x + Math.sin(a) * 14, z: me.z + Math.cos(a) * 14 }), false); }
    return walkAbout(m, me, S); },
};
AI['角を使う+英語で動く'] = (m, me, S) => { const calm = !me.hunted && !(seen(m, me)[0] && distance(seen(m, me)[0], me) < 24) && !(S.run > m.time); if (calm) { const M = m.mission, k = m.key; const g = k?.by === me ? map.at('jail') : k && !k.by ? k : M?.kind === 'alarm' ? M.atP : M?.kind === 'bag' && (!M.by || M.by === me) ? (M.by ? M.toP : M.bag) : m.players.find(q => q.kind === 'town' && q.turnAt && distance(q, me) < 70); if (g) return { ...go(m, me, g, false), touch: distance(g, me) < 2.2 }; } return AI['角を使う'](m, me, S); };
const D = +process.argv[3] || 600;
for (const [n, f] of Object.entries(AI)) { let win = 0, never = 0, left = 0, hn = 0, first = [], found = 0, saved = 0, keys = 0, end = 0;
  for (let i = 0; i < N; i++) { const m = game(map, { duration: D, seed: 1000 + i * 7919, spawn: map.nodes[(i * 97) % map.nodes.length] }), me = m.players[0], S = {}; let t = 0; while (!m.done) { m.step({ 0: f(m, me, S) }); if (me.caught && !t) t = m.time; for (const e of m.events.splice(0)) if (e.type === 'found' && e.to === 0) found++; } if (!me.caught) never++; if (me.st === 'free') win++; if (t) first.push(t); left += m.runners().length; hn += m.hunters().length; saved += m.stat.saved; keys += m.stat.keys; end += m.time; }
  first.sort((a, b) => a - b); console.log(n.padEnd(14), `勝ち ${Math.round(win / N * 100)}%  一度も捕まらず ${Math.round(never / N * 100)}%  最初に捕まる(中央) ${first.length ? Math.round(first[first.length >> 1]) : '-'}秒  見つかる ${(found / N).toFixed(1)}回  残り ${(left / N).toFixed(1)}人  ハンター ${(hn / N).toFixed(1)}  町人を戻した ${(saved / N).toFixed(1)}  牢屋 ${(keys / N).toFixed(1)}  長さ ${Math.round(end / N)}秒`); }

// 人がハンターの時: 逃走者を見たら追い、いなければ町を回る(人の代わりの簡単な動き)
for (const lv of ['ふつう', '遠くも見る']) { let tags = 0, all = 0, left = 0, end = 0, hn = 0;
  for (let i = 0; i < N; i++) { const m = game(map, { duration: D, role: 1, seed: 500 + i * 7919, spawn: { x: 0, z: 10 } }), me = m.players[16], S = {}; while (!m.done) { const q = m.runners().filter(r => distance(r, me) < (r.speed > 3 ? 50 : lv === 'ふつう' ? 9 : 20) && map.clear(me, r)).sort((a, b) => distance(a, me) - distance(b, me))[0]; let c; if (q) { S.last = { x: q.x, z: q.z, t: m.time }; c = go(m, me, q, distance(q, me) < 22); c.touch = m.targetOf(me)?.what === 'catch'; } else if (S.last && m.time - S.last.t < 6 && distance(me, S.last) > 1.5) c = go(m, me, S.last, true); else c = walkAbout(m, me, S); m.step({ 16: c }); m.events.length = 0; } tags += me.tags; if (!m.runners().length) all++; left += m.runners().length; end += m.time; hn += m.hunters().length; }
  console.log(('ハンター ' + lv).padEnd(12), `全員確保 ${Math.round(all / N * 100)}%  自分で確保 ${(tags / N).toFixed(1)}  残り ${(left / N).toFixed(1)}人  ハンター ${(hn / N).toFixed(1)}  長さ ${Math.round(end / N)}秒`); }
