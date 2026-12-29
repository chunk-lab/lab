// 海の橋の3Dラン。コース・ジャンプの高さ・噴水のまわりの道は course.js の表
import * as THREE from 'three';
import * as T from './stage.js'; import { S, P, view, shot, shotAt, place, gray, D, rel } from './stage.js'; import C from './course.js';
import { EX } from './expr.js'; import { audio, sfx } from './sound.js';
import { pop, manga, burst, shake, flash, wipe, lines, el, color, confetti } from './fx.js';
import { wait, setInput, trace, tip, untip, toast, cy, core, ff, ffEnd } from './ui.js'; import { soloAfter } from './flow.js';
import { G, hero, got, show, hud, hudClock, spend, only, motion, calm, wear, play, items as hudItems, catHat, catLegs } from './main.js';

const Z = s => C.ZS - s, LANE = C.LANE; let O = null, R = null; export let runTick = null; export const peek = () => [R, O]; export const stopRun = () => { runTick = null; R = null; };   // 点検用
// ---- 物を前もって並べる(海の場面を読んだときに1回) ----
export function sign(t) { const c = document.createElement('canvas'); c.width = 512; c.height = 232; const x = c.getContext('2d'), a = t.split(' ')[0], b = t.split(' ').slice(1).join(' '), k = color(b); x.fillStyle = k; x.fillRect(0, 0, 512, 232); x.fillStyle = '#ffffff22'; for (let i = -4; i < 12; i++) { x.save(); x.translate(i * 64, 0); x.transform(1, 0, -.5, 1, 0, 0); x.fillRect(0, 0, 30, 232); x.restore(); } x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; const f = (s, y, z) => { x.font = z + 'px Dela'; x.strokeStyle = '#2a1240'; x.lineWidth = 22; x.strokeText(s, 256, y, 480); x.fillStyle = '#fff'; x.fillText(s, 256, y, 480); }; f(a, 66, 92); f(b, 166, 104); const m = new THREE.CanvasTexture(c); m.colorSpace = THREE.SRGBColorSpace; m.anisotropy = 4; return new THREE.MeshBasicMaterial({ map: m }); }
export function prepareRun() {
  if (O || !S.bay) return; const g = new THREE.Group(); T.sea.add(g); O = { g, items: [], gates: [] };
  const add = (n, x, y, z, ry = 0, s = 1) => { const m = P[n].clone(); m.position.set(x, D + y, z); m.rotation.y = ry; m.scale.setScalar(s); g.add(m); return m; };
  O.items = C.ITEMS.map(([s, l, k, y]) => { const o = { s, l, k, y, m: add(k, LANE[l], k === 'star' || k === 'watch' ? y : 0, Z(s), 0, k === 'crate' ? 1.25 : k === 'watch' ? 1.35 : k === 'beam' ? .92 : 1) }; if (k === 'crate') { const t = P.crate.clone(); t.position.set(.06, 1, 0); t.rotation.y = .3; o.m.add(t); } return o; });
  const gate = (s, l, t) => { const m = add('gate', LANE[l], 0, Z(s)), q = new THREE.Mesh(new THREE.PlaneGeometry(1.96, .86), sign(t)); q.position.set(0, 2.65, .1); m.add(q); m.scale.setScalar(.95); return m; };
  O.gates = C.GATES.map(([s, cue, op]) => { const ord = [0, 1, 2].sort(() => Math.random() - .5); return { s, cue, op: ord.map(i => op[i]), m: ord.map((i, l) => gate(s, l, op[i][0])) }; });
  O.fork = [gate(C.FORK, 0, 'RUN THROUGH'), gate(C.FORK, 2, 'RUN AROUND')]; for (const [x, y] of [[0, 0], [0, 1.25], [0, 2.5]]) add('crate', x, y, Z(C.FORK), y * .4, 1.25);
  const B = S.bridge; O.tunnel = new THREE.Group(); for (const z of [Z(322), Z(338)]) { const t = B.tunnel.clone(); t.position.set(0, D, z); O.tunnel.add(t); } O.tunnel.visible = false; g.add(O.tunnel);
  O.plaza = new THREE.Group(); B.plaza.position.set(0, D, 280); B.plaza.scale.set(1.32, 1, 1.32); S.fountain.position.set(0, D - .1, 280); S.fountain.scale.setScalar(1.45); O.plaza.add(B.plaza, S.fountain); O.plaza.visible = false; g.add(O.plaza); O.around = O.plaza;
  B.ramp.position.set(0, D, Z(C.RAMP)); g.add(B.ramp); for (let i = 0; i < 16; i++) { const m = P.buoy.clone(); m.position.set((i % 2 ? 1 : -1) * (9 + (i * 7) % 11), 0, 600 - i * 36); g.add(m); } T.grayable(g, gray.world);
}
// ---- 指 ----
const swipe = () => { let p = null; setInput({ down(x, y) { p = [x, y]; }, move(x, y) { if (!p) return; const a = x - p[0], b = y - p[1]; if (Math.hypot(a, b) < 26) return; p = null; this.dir(Math.abs(a) > Math.abs(b) ? (a > 0 ? 'right' : 'left') : b > 0 ? 'down' : 'up'); }, up() { p = null; }, dir(d) { if (!R) return; if (R.mode === 'ramp' && d === 'up') { R.leap = 1; return; } if (R.mode !== 'go') return; if (d === 'left' && R.lane > 0) { R.lane--; sfx.lane(); } if (d === 'right' && R.lane < 2) { R.lane++; sfx.lane(); } if (d === 'up' && R.j < 0 && R.roll <= 0) { R.j = 0; sfx.jump(); } if (d === 'down' && R.roll <= 0) { if (R.j >= 0) R.j = 36; R.roll = .72; hero().roll && hero().roll(.72); sfx.slide(); } } }); };
const cue = (t, c = '#ff3d5e', ops = null) => { document.querySelectorAll('.cue').forEach(x => x.remove()); const d = el('cue', `<span>${t}</span>` + (ops ? `<div>${ops.map(o => { const [a, b] = o.split(' '); return `<b style="--c:${b ? color(b) : 'transparent'}${b ? '' : ';box-shadow:none;opacity:0'}">${a}<br>${b || ''}</b>`; }).join('')}</div>` : '')); if (ops) R.chips = [...d.querySelectorAll('div b')]; d.querySelector('span').style.boxShadow = '0 0 0 4px ' + c; return d; }, uncue = () => { document.querySelectorAll('.cue').forEach(x => x.remove()); if (R) R.chips = null; };
const first = id => { pop(id, { fresh: got(id, .2), who: G.who }); soloAfter(id); };

export async function runScene() {
  only('sea'); hud(); audio.song('chase'); const h = hero(), so = S.cast.sora, ch = S.cast.chunk; wear(G.cape); catHat().visible = true; for (const o of O.items) { o.m.visible = false; o.hit = 0; } for (const g of O.gates) g.m.forEach(m => { m.visible = true; }); O.tunnel.visible = O.plaza.visible = false; S.holeDeck.visible = true;
  R = { s: 0, x: 0, lane: 1, j: -1, roll: 0, v: 0, boost: 0, mul: 1, mulT: 0, inv: 0, mode: 'in', i: 0, gi: 0, stars: 0, chain: 0, ct: 0, spin: 0, gap: 17, cat: 1, leg: 0, fork: 0, did: {}, y: 0, cued: 0, h, so, ch }; if (G.msg) G.t = Math.max(0, G.t - 2);
  if (ff.on && ff.t.from) return from(ff.t.from);
  G.wind = 12; T.setLens(50); runTick = tick; shot('runIn'); place(h, 0, D, Z(0), Math.PI); wipe(0, '#fff', 420); await wait(1.2); audio.say('ready'); await wait(1.35); manga('RUN!!', 180, cy(-150), { s: 100, ms: 800 }); sfx.turbo(); shake(12); R.mode = 'go'; R.v = 9; shot('run'); swipe(); cue('← → よける<br>↑ ジャンプ　↓ くぐる'); setTimeout(() => { if (R && !R.chips) uncue(); }, 3000);
}
// 途中から走る(アルバムの「ここで選ぶ」)
function from(s) { R.s = s; R.i = O.items.findIndex(o => o.s > s + 6); if (R.i < 0) R.i = O.items.length; R.gi = O.gates.findIndex(g => g.s > s); if (R.gi < 0) R.gi = O.gates.length; R.cued = R.gi; R.fork = R.fc = s > C.FORK ? 1 : 0; R.met = s > C.CHUNK[0] ? 1 : 0; if (R.met) G.chunk = true; if (s >= 212) { R.cat = 1; } G.wind = 12; T.setLens(50); runTick = tick; R.mode = 'go'; R.v = 10; R.inv = .2; R.from = s; ffEnd(); hudItems(); shot('run'); swipe(); sfx.turbo(); manga('GO!', 180, cy(-60), { s: 90, ms: 600 }); }
const boost = s => { R.boost = Math.max(R.boost, s); sfx.turbo(); shot('runFast'); lines.c = '255,255,255'; lines.y = .4; lines.to = 1; G.wind = 26; audio.rate(1.12); flash('#fff3c4', 220); };
function smashItem(o) { o.m.visible = false; o.hit = 1; burst(180, cy(30), 26, { v: 560, k: 'paper', g: 1100, c: ['#e8b27a', '#c98a55', '#fff'] }); sfx.crash(); shake(12); }
function crash(o) { smashItem(o); if (R.inv > 0) return; R.inv = 1.5; R.boost = 0; R.mul = .3; R.mulT = .8; R.chain = 0; R.h.roll && R.h.roll(1.0); R.j = -1; flash('#ff3d5e', 260); lines.to = 0; spend(.35); if (!R.did.fall) { R.did.fall = 1; first('fall_down'); } else manga('いたっ！', 180, cy(-90), { s: 52, ms: 700 }); audio.rate(1); }

function tick(w, dt) {
  if (!R) return; const h = R.h; R.spin += w * 3.4;
  if (R.mode === 'go' || R.mode === 'ramp') {
    if (R.mulT > 0 && (R.mulT -= w) <= 0) { R.mul = 1; audio.rate(1); } const was = R.boost; if (R.boost > 0) R.boost -= w; if (was > 0 && R.boost <= 0) { shot('runSlow'); lines.to = 0; G.wind = 12; audio.rate(1); }
    const want = (12 + R.s * .0045 + (R.boost > 0 ? 7.5 : 0)) * R.mul; R.v += (want - R.v) * Math.min(1, w * 5); R.s += R.v * w; G.t += w * .22; hudClock(); R.inv = Math.max(0, R.inv - w); R.ct -= w; if (R.ct < 0) R.chain = 0;
    R.x += (LANE[R.lane] - R.x) * Math.min(1, w * 14); if (R.j >= 0) { R.j += w * 60 * (40 / 44); if (R.j >= 39) { R.j = -1; burst(180, cy(110), 8, { v: 160, c: ['#fff'] }); } } R.roll = Math.max(0, R.roll - w); R.y = R.j >= 0 ? C.JUMP[R.j | 0] : 0;
    if (R.from && R.s > R.from + 100 && G.solo) soloAfter(null, 0);
    if (G.t >= 26 && !R.out) { R.out = 1; first('run_out'); el('vig'); }
    for (; R.i < O.items.length && O.items[R.i].s <= R.s + .3; R.i++) meet(O.items[R.i]);
    const g = O.gates[R.gi]; if (g) { if (R.s > g.s - 46 && R.cued <= R.gi) { R.cued = R.gi + 1; cue(g.cue, '#ff3d5e', g.op.map(o => o[0])); sfx.count(); } if (R.s >= g.s) { R.gi++; uncue(); passGate(g); } }
    if (!R.fork) { if (R.s > C.FORK - 46 && !R.fc) { R.fc = 1; cue('どっちの道で行く？', '#8a4dff', ['RUN THROUGH', '', 'RUN AROUND']); sfx.count(); } if (R.s >= C.FORK - .5) { R.fork = 1; uncue(); route(R.lane === 1 ? (R.x < 0 ? 0 : 1) : R.lane === 0 ? 0 : 1); } }
    if (!R.met && R.s >= C.CHUNK[0] - .8) { R.met = 1; if (Math.abs(R.x - LANE[C.CHUNK[1]]) < 1.1) meetChunk(); else R.miss = 1; }
    if (R.mode === 'go' && R.s >= C.RAMP - 20) rampUp();
    if (R.s > C.RAMP) R.y = Math.min(1.45, (R.s - C.RAMP) * .33);
  }
  if (R.mode === 'back') { R.s -= w * 6; G.t += w * .2; }
  if (R.mode === 'free') return;
  if (R.chips) for (let i = 0; i < 3; i++) R.chips[i].classList.toggle('on', i === R.lane);
  // 置く
  const z = Z(R.s); S.near(z); const lean = (LANE[R.lane] - R.x) * -.28; if (R.mode !== 'round') { rel.z = z; rel.x = R.mode === 'go' || R.mode === 'ramp' || R.mode === 'in' ? R.x * .6 : R.x; place(h, R.x, D + R.y, z, (R.mode === 'back' ? 0 : Math.PI) + lean); h.spd = R.mode === 'gag' ? 0 : R.mode === 'in' ? 0 : Math.max(4.5, R.v * .55); h.root.visible = !(R.inv > .2 && R.inv < 1.3 && (R.inv * 14 | 0) % 2); }
  for (const o of O.items) { const d = o.s - R.s; o.m.visible = !o.hit && d > -5 && d < 75; if (o.m.visible && (o.k === 'star' || o.k === 'watch')) o.m.rotation.y = R.spin; }
  friends(w, z);
}
const LB = [0, .08, .15, .2, .22, .2, .15, .08, 0, -.08, -.15, -.2, -.22, -.2, -.15, -.08];
function friends(w, z) {
  const side = R.x > .3 ? -1 : 1; R.fx = (R.fx ?? 1.2) + (R.x + side * 1.3 - (R.fx ?? 1.2)) * Math.min(1, w * 5);
  if (R.mode !== 'round') { if (G.sora) { place(R.so, R.fx, D + (R.sy || 0), z + .1, Math.PI); R.so.spd = R.h.spd; } R.b = ((R.b || 0) + w * 12) % 16; if (G.chunk) { place(R.ch, R.x - side * 1.15, D + 1.55 + LB[R.b | 0] + R.y * .6, z + .5, Math.PI); R.ch.root.scale.setScalar(.6); } }
  if (!G.chunk && !R.miss && R.mode !== 'gag') place(R.ch, LANE[C.CHUNK[1]], D + .05, Z(C.CHUNK[0]), 0); else if (R.miss) R.ch.root.visible = R.s < C.CHUNK[0] + 4;
  if (R.cat && S.cat) { if (R.mode === 'go') R.gap += ((R.boost > 0 ? 10 : 17) - R.gap) * Math.min(1, w * 1.4); if (R.flee) R.gap += w * 26; R.leg = (R.leg + w * 15) % 10; S.cat.visible = R.gap < 90; if (R.mode !== 'grab') S.cat.position.set(LB[(R.s * .5 | 0) % 16] * 7, D, z - R.gap); S.cat.rotation.y = Math.PI; S.catLegs.forEach((l, i) => { l.rotation.z = catLegs[(R.leg + (i === 1 || i === 2 ? 5 : 0)) % 10 | 0]; }); S.catIn.position.y = Math.abs(catLegs[R.leg | 0]) * .14; } else if (S.cat) S.cat.visible = false;
}
function meet(o) {
  if (o.hit || Math.abs(LANE[o.l] - R.x) > 1.05) return;
  if (o.k === 'star' || o.k === 'watch') { if (Math.abs(R.y + .85 - o.y) > 1.25) return; o.hit = 1; o.m.visible = false; if (o.k === 'watch') { sfx.ding(); spend(-.5); burst(180, cy(20), 26, { v: 460, c: ['#7dffb8', '#fff', '#ffd23d'] }); manga('−30秒！', 180, cy(-60), { s: 46, c: '#0fa95f', ms: 800 }); return; } R.chain++; R.ct = .9; sfx.star(R.chain % 8); burst(180, cy(40), 7, { v: 300, c: ['#ffd23d', '#fff'] }); if (++R.stars % 12 === 0) { spend(-.25); } return; }
  if (R.shield > 0 || R.boost > 1.2) { smashItem(o); manga('どかーん！', 180, cy(-80), { s: 44, c: '#ffc83d', ms: 500, cls: 'dark' }); return; }
  if (o.k === 'barrel') { if (R.y < .7) crash(o); else if (!R.did.jump) { R.did.jump = 1; first('jump_over'); } else sfx.star(6); }
  else if (o.k === 'beam') { if (R.roll <= .02) crash(o); else if (!R.did.under) { R.did.under = 1; first('go_under'); } else sfx.star(6); }
  else crash(o);
}
// ---- 門: 選んだことばの通りに、本当にそうなる ----
async function passGate(g) {
  const [, id, good] = g.op[R.lane]; g.m.forEach((m, i) => { m.visible = i === R.lane; }); burst(180, cy(-120), 24, { v: 520, c: [color(EX[id].b.split('|')[1]), '#fff'] }); shake(8); const gag = async (pose, s, fn) => { R.mode = 'gag'; const v = R.v; R.v = 0; lines.to = 0; R.boost = 0; audio.rate(.75); shot(R.lane === 2 ? 'gagL' : 'gag'); if (pose === 'lie') { R.h.pose = 'lie'; R.h.lieKind = 'sleep'; } if (pose === 'sit') { R.h.pose = 'sit'; R.h.seatH = 0; } fn && fn(); await wait(s); calm(R.h); audio.rate(1); shot('run'); flash('#fff', 180); R.mode = 'go'; R.v = v * .4; spend(.4); };
  if (id === 'speed_up') { first(id); boost(4); }
  if (id === 'slow_down') { first(id); sfx.sad(); audio.rate(.7); R.mul = .38; R.mulT = 2; R.boost = 0; }
  if (id === 'turn_back') { first(id); sfx.boing(); R.mode = 'back'; await wait(1.1); R.mode = 'go'; R.v = 3; R.i = Math.min(R.i, O.items.findIndex(o => o.s > R.s)); spend(.3); toast('そっちは うちだ！', 1100); }
  if (id === 'catch_up') await grab();
  if (id === 'lie_down') { sfx.snore(); first(id); manga('Zzz', 250, cy(-60), { c: '#8fb4ff', s: 60, ms: 1500 }); await gag('lie', 1.7); }
  if (id === 'give_up') { first(id); sfx.sad(); await gag('sit', 1.6); }
  if (id === 'watch_out') { first(id); boost(3); R.shield = 4.2; const iv = setInterval(() => { manga(['バサッ', 'クワーッ', 'ひょいっ'][Math.random() * 3 | 0], 60 + Math.random() * 240, cy(-140 + Math.random() * 160), { s: 34, c: '#4f8dff', ms: 420, r: Math.random() * 30 - 15 }); burst(Math.random() * 360, cy(-100), 10, { v: 380, c: ['#fff', '#dff1ff'] }); sfx.throwW(); }, 330); await wait(1.7); clearInterval(iv); await wait(2.5); if (R) R.shield = 0; }
  if (id === 'calm_down') { first(id); await gag('', 1.5, () => { R.h.bow && R.h.bow(); setTimeout(() => { manga('ゴツン！', 200, cy(-120), { s: 58, ms: 800 }); sfx.crash(); shake(18); }, 1000); }); }
  if (id === 'sit_down') { first(id); await gag('sit', 1.6, () => setTimeout(() => { sfx.throwW(); manga('スカッ', 240, cy(-170), { s: 50, c: '#4f8dff', ms: 800 }); toast('座ったら、当たらなかった！', 1200); }, 700)); }
  if (!good && g.s === 247) { R.flee = 1; sfx.cat(); }
}
async function grab() {
  if (!R.cat) { first('catch_up'); boost(3); return; } R.mode = 'grab'; lines.to = 1; sfx.turbo(); shot(R.lane === 2 ? 'grabL' : 'grab'); G.ts = .45; const z = Z(R.s); S.cat.position.set(R.x + .05, D, z - 1.15); S.cat.visible = true; motion(R.h, 'Picking Up'); await wait(.45); S.hat.visible = false; G.hat = true; sfx.ding(); sfx.cat(); burst(200, cy(40), 40, { v: 560, c: ['#ffd98a', '#ff4f5e', '#fff'] }); await show('catch_up'); calm(R.h); R.cat = 0; G.ts = 1; R.mode = 'go'; R.lane = R.lane; toast('カメラを、取り返した！', 1700, cy(170)); hudItems(); boost(3); swipe();
}
async function meetChunk() { R.mode = 'gag'; R.v = 0; lines.to = 0; sfx.boing(); shake(20); shot('meet'); flash('#fff', 220); place(R.ch, R.x, D, Z(R.s) - 1.15, 0); manga('ぽよん！', 230, cy(-40), { s: 60, c: '#ff8fb8', ms: 900 }); burst(180, cy(20), 36, { v: 480, c: ['#fff', '#ffd5e4'] }); await show('run_into'); G.chunk = true; hudItems(); toast('チャンクくんが ついてきた！', 1500, cy(170)); shot('run'); R.mode = 'go'; boost(2.4); swipe(); }
async function route(k) {
  G.route = k; flash('#fff', 420); R.boost = 0; lines.to = 0; R.lane = 1; R.x = 0; R.y = 0; R.j = -1; R.roll = 0; G.wind = 16;
  if (k === 0) { O.tunnel.visible = true; R.s = 321; R.mode = 'tun'; R.v = 10; const adv = G.tick; G.tick = w => { R.s = Math.min(352, R.s + w * 11); }; shot('through'); G.ts = .5; const c = core('THROUGH', cy(-310)); await trace('arch', { say: '虹のアーチを、くぐる', word: 'THROUGH' }); c.remove(); G.ts = .7; confetti(50); await show('run_through'); G.tick = adv; }
  else { O.plaza.visible = true; S.holeDeck.visible = false; R.mode = 'round'; rel.x = 0; rel.z = 280; const put = q => { const f = C.RING[Math.round(q * 120)]; place(R.h, f[0], D, 280 + f[1], f[2]); shotAt('around2', q); if (G.sora) { const b = C.RING[Math.max(0, Math.round(q * 120) - 12)]; place(R.so, b[0] * 1.12, D, 280 + b[1] * 1.12, b[2]); } if (G.chunk) { const b = C.RING[Math.min(120, Math.round(q * 120) + 8)]; place(R.ch, b[0] * .86, D + 1.5, 280 + b[1] * .86, b[2]); } }; put(0); R.h.spd = R.so.spd = 5.5; const iv = setInterval(() => burst(180, cy(-60), 5, { v: 340, c: ['#bfeaff', '#fff'], g: 900 }), 200); const c = core('AROUND', cy(-310)); await trace('round', { say: '噴水のまわりを、ぐるっと', word: 'AROUND', onP: put }); c.remove(); sfx.splash(); burst(180, cy(-40), 70, { v: 760, c: ['#9fdcff', '#fff', '#5bb8ff'], g: 1100 }); await show('run_around'); clearInterval(iv); }
  G.ts = 1; R.s = 360; R.i = O.items.findIndex(o => o.s > 360); R.v = 14; R.mode = 'go'; shot('run'); flash('#fff', 320); O.plaza.visible = k === 1; S.holeDeck.visible = k === 0; boost(3.2); swipe();
}
async function rampUp() {
  R.mode = 'ramp'; R.lane = 1; boost(4); const c = cue('TAKE ＿＿＿！', '#ff3d81'); await wait(.55); G.ts = .32; const t = tip('↑ 上へはらって 飛べ！', cy(120)); const t0 = performance.now(); await new Promise(r => { const iv = setInterval(() => { if (R.leap || R.s >= C.RAMP + 4.4) { clearInterval(iv); r(); } }, 16); }); const good = R.leap; void t0; c.remove(); t.remove(); if (good) { while (R.s < C.RAMP + 3.6) { G.ts = 1.3; await wait(.02); } }
  R.mode = 'free'; setInput(null); G.ts = 1; lines.to = 0; sfx.go(); sfx.boom(); flash('#fff', 320); shake(24); if (!good) { spend(.4); } manga(good ? 'TAKE OFF!!' : 'うわあああ！', 180, cy(-200), { s: good ? 60 : 48, c: '#ff3d81', ms: 900 }); G.wind = 30; shot('fly'); motion(R.h, 'Jump'); let f = 0; const s0 = C.RAMP + 4.4; let spin = 0; G.tick = w => { f = Math.min(C.FLY.length - 1, f + w * 60 * .92); const [y, z] = C.FLY[f | 0]; spin = Math.min(1, spin + w * (good ? 1.1 : .5)); R.s = s0 + z; rel.z = Z(R.s); rel.x = 0; rel.y = Math.max(0, y) * .9 + .25; place(R.h, 0, D + Math.max(0, y), Z(R.s), Math.PI - (good ? spin * Math.PI * 2 : 0)); if (G.sora) place(R.so, 1.3, D + Math.max(0, y - .3), Z(R.s) + 1, Math.PI); if (G.chunk) place(R.ch, -1.3, D + 1.4 + Math.max(0, y), Z(R.s) + .5, Math.PI); if (S.cat) S.cat.visible = false; };
  G.ts = .8; await wait(.35); G.ts = .5; await show('fly_off', { hold: 1.5 }); G.ts = 1; while (f < C.FLY.length - 2) await wait(.03); burst(180, cy(60), 40, { v: 600, c: ['#fff', '#ffe2b8'] }); sfx.crash(); shake(18); G.tick = null; await wait(.15); await wipe(1, '#fff', 280); calm(R.h); runTick = null; R = null; for (const o of O.items) o.m.visible = false; audio.rate(1); play('port');
}
void untip;
