// 題名の「ラン」: 足で走り、来た物に合う技を指で決めて、ぶち破る。どこまで行けたかを競う
// 決まり: 速さは2つだけ。いつもの速さ(RUN)と、技を入れてから その物に当たるまでの加速(DASH)。当たったら いつもの速さに戻る。積み上げない。例外は激突だけ: HALT 秒 止まって、次を見る時間にする
// 決まり: 違う技・違う向き・鉄へ払ったら、1回目は入らずに看板が赤くなる(当たるまでに入れ直せる)。2回目も違えば、そのまま突っこんで激突する(何回でも直せるようにすると、払い続けるだけで通れてしまう)
// ゲージ: 技が合った加速中に壊した物の数と、遠いほうの列の星でたまる。満タンでバリアが1つ(激突を1回ふせぐ。持てるのは1つ)
// 指: 横=列を動く、まっすぐ=今の列で技、斜め=1つ横へ動きながら技。2つ横は、先に横、それから斜め
// 決まり: 押しても効かない時間を作らない。技は遠くからでも効き、跳んでいる間・くぐっている間も、先の並びの分まで続けて入れておける
// 並びは全部くじ引き。並びの間(秒)は、何番目の並びかだけで決まる(腕やミスでは変えない)
// 指の図は、物の正面の看板に大きく描く。画面の上には、ハートと点のほか何も出さない。揺れるのは、大岩とハートが減った時だけ
import * as THREE from 'three'; import * as T from './stage.js'; import { S, P, shot, place, rel, view } from './stage.js'; import C from './course.js'; import { EX6 } from './expr6.js'; import { audio, sfx } from './sound.js';
import { streak, burst, confetti, shake, flash, lines, manga, pop, el, color, hi, $ } from './fx.js'; import { alive, newScene, wait, cy, toast, setInput } from './ui.js'; import { G, hero, save, keep, title, MN, only, wear } from './main.js'; import { menu, leave, cover } from './flow.js';
import { world, roadAt } from './ride.js'; import { load3 } from './ep3.js'; import { reset2, stage } from './cuts2.js'; import { icon, loadCore } from './coreimg.js';
const LANE = C.LANE, H = Math.PI / 2, PI = Math.PI, sin = Math.sin, rnd = a => a[Math.random() * a.length | 0]; SEE = 95; let D = null, B = null, TB = null; export const peekDash = () => D;
// k=物 → 技・指。up/down=1本指 up2/down2/open=2本指 tap=物をさわる
const TECH = { hurd: ['r_jump_over', 'up'], beamW: ['r_go_under', 'down'], wall: ['r_break_through', 'up2'], bdoor: ['r_break_down', 'down2'], rock: ['r_break_apart', 'open'], truck: ['r_jump_on', 'tap'], stop: ['r_jump_off', 'tap'], ironW: ['r_break_through', 'up2'] };
// 指の図: 丸=指、矢印=動かす向き
const dot = (x, y) => `<circle cx="${x}" cy="${y}" r="5"/>`, arr = (x, y, a, n = 17) => `<path transform="translate(${x} ${y}) rotate(${a})" d="M0 0V-${n}M-5 -${n - 5}L0 -${n + 1}L5 -${n - 5}"/>`, GL = g => `<svg class="fg" viewBox="0 0 46 32" width="46" height="32">${{ up: dot(23, 26) + arr(23, 20, 0), down: dot(23, 6) + arr(23, 12, 180), up2: dot(13, 26) + dot(33, 26) + arr(13, 20, 0) + arr(33, 20, 0), down2: dot(13, 6) + dot(33, 6) + arr(13, 12, 180) + arr(33, 12, 180), open: dot(17, 16) + dot(29, 16) + arr(11, 16, -90, 9) + arr(35, 16, 90, 9), tap: dot(23, 16) + '<circle cx="23" cy="16" r="10" class="r"/>' }[g]}</svg>`;
const HOW = { up: '1本で 上へ', down: '1本で 下へ', up2: '2本で 上へ', down2: '2本で 下へ', open: '2本を 左右に開く', tap: '車を さわる' }, THEME = ['sea', 'town', 'hill'];
// ===== 物 =====
let six = null; const load6 = () => six || (six = Promise.all([T.loadGlb('props6'), fetch(T.url('assets/smash.json')).then(r => r.json())]).then(([g, j]) => { for (const o of [...g.scene.children]) { o.material = T.toonProp2; P[o.name] = o; } TB = j; T.addShots(j.shots); TB.w = j.wall.map(b => { const s = atob(b), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return new Int16Array(u.buffer); }); }).catch(e => { six = null; throw e; }));
const BR = ['#ff8a5c', '#f2734a', '#ffa06b', '#e8603f', '#ffb27d'].map(c => new THREE.Color(c)), M4 = new THREE.Matrix4(), Q4 = new THREE.Quaternion(), V3 = new THREE.Vector3(), ONE = new THREE.Vector3(.49, .66, .8);
const SR = ['#5d6689', '#4a5278', '#7480a8', '#3c4463', '#8b97bf'].map(c => new THREE.Color(c));
function wallAt(m, f, k) { if (m.f === f && m.t === k) return; m.f = f; m.t = k; const a = TB.w[k]; for (let i = 0; i < TB.n; i++) { const o = (i * TB.fr + f) * 7; M4.compose(V3.set(a[o] / 200, a[o + 1] / 200, a[o + 2] / 200), Q4.set(a[o + 3] / 3e4, a[o + 4] / 3e4, a[o + 5] / 3e4, a[o + 6] / 3e4), ONE); m.setMatrixAt(i, M4); } m.instanceMatrix.needsUpdate = true; }
// 看板: 指の図を大きく描いた板。遠くからでも読める色にする
const SG = { up: '#f08a00', down: '#0a9a86', up2: '#1769ff', down2: '#7a35e8', open: '#e0218a', tap: '#12a150', ok: '#ffb400' }, sgM = {};
function signM(g0) { if (sgM[g0]) return sgM[g0]; const gold = g0.startsWith('q_'), red = g0.startsWith('x_'), g = gold || red ? g0.slice(2) : g0; const c = document.createElement('canvas'); c.width = 256; c.height = 208; const x = c.getContext('2d'), R = (a, b, w, h, r) => { x.beginPath(); x.roundRect(a, b, w, h, r); x.fill(); }; x.fillStyle = '#fff'; R(2, 2, 252, 204, 44); x.fillStyle = red ? '#ff2d46' : gold ? '#ffb400' : SG[g]; R(14, 14, 228, 180, 34); x.fillStyle = x.strokeStyle = '#fff'; x.lineWidth = 24; x.lineCap = x.lineJoin = 'round';
  const dt = (a, b) => { x.beginPath(); x.arc(a, b, 21, 0, 7); x.fill(); }, ar = (a, b, dx, dy, n) => { const ex = a + dx * n, ey = b + dy * n, s = 27; x.beginPath(); x.moveTo(a, b); x.lineTo(ex, ey); x.moveTo(ex - dx * s + dy * s, ey - dy * s + dx * s); x.lineTo(ex, ey); x.lineTo(ex - dx * s - dy * s, ey - dy * s - dx * s); x.stroke(); };
  if (g === 'ok') { x.lineWidth = 34; x.beginPath(); x.moveTo(70, 108); x.lineTo(112, 150); x.lineTo(190, 62); x.stroke(); } if (g === 'up') { dt(128, 160); ar(128, 146, 0, -1, 104); } if (g === 'down') { dt(128, 48); ar(128, 62, 0, 1, 104); } if (g === 'up2') for (const a of [76, 180]) { dt(a, 160); ar(a, 146, 0, -1, 104); } if (g === 'down2') for (const a of [76, 180]) { dt(a, 48); ar(a, 62, 0, 1, 104); } if (g === 'open') { dt(104, 104); dt(152, 104); ar(94, 104, -1, 0, 56); ar(162, 104, 1, 0, 56); } if (g === 'tap') { dt(128, 104); x.lineWidth = 17; for (const r of [44, 72]) { x.beginPath(); x.arc(128, 104, r, 0, 7); x.stroke(); } }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return sgM[g0] = new THREE.MeshBasicMaterial({ map: t, transparent: true }); }
function make(k) {
  const cl = n => { const m = P[n].clone(); m.visible = true; m.position.set(0, 0, 0); m.rotation.set(0, 0, 0); return m; };
  if (k.startsWith('sg_')) { const m = new THREE.Mesh(B.pg = B.pg || new THREE.PlaneGeometry(1.8, 1.46), signM(k.slice(3))); m.renderOrder = 3; return m; }
  if (k === 'ironW') { const g = new THREE.Group(); for (const x of LANE) { const c = cl('iron'); c.position.x = x; g.add(c); } return g; }
  if (k === 'wall' || k === 'swall') { const m = new THREE.InstancedMesh(P.blk.geometry, P.blk.material, TB.n), CS = k === 'wall' ? BR : SR; for (let i = 0; i < TB.n; i++) m.setColorAt(i, CS[(i * 7 + (i / 4 | 0) * 3) % 5]); m.frustumCulled = false; return m; }
  if (k === 'rock') { const g = new THREE.Group(); g.l = cl('rockL'); g.r = cl('rockR'); g.add(g.l, g.r); return g; }
  if (k === 'truck') { const g = new THREE.Group(), q = new THREE.Group(); q.rotation.y = H; g.add(q); q.add(cl('truck')); g.w = [[-1.3, .72], [-1.3, -.72], [1.3, .72], [1.3, -.72]].map(([a, b]) => { const w = cl('tire'); w.position.set(a, .3, b); q.add(w); return w; }); g.scale.setScalar(1.12); return g; }
  if (k === 'stop') { const g = new THREE.Group(); for (const [x, y, r] of [[-2.2, 0, .1], [-.75, 0, -.1], [.75, 0, .08], [2.2, 0, -.06], [-1.5, 1.02, -.1], [0, 1.02, .12], [1.5, 1.02, 0], [-.7, 2.04, .1], [.75, 2.04, -.12]]) { const c = cl('crate'); c.scale.setScalar(1.45); c.position.set(x, y, 0); c.rotation.y = r; g.add(c); } for (const x of LANE) { const h = cl('hurd'); h.position.set(x, 0, 1.1); g.add(h); } return g; }
  const m = cl(k); m.scale.setScalar({ crate: 1.2, cone: 1.2, heart: 1.25 }[k] || 1); return m;
}
const take = k => { const a = B.pool[k] = B.pool[k] || []; let m = a.find(x => !x.busy); if (!m) { m = make(k); B.g.add(m); a.push(m); } m.busy = m.visible = true; m.rotation.set(0, 0, 0); m.f = -1; if (k === 'wall' || k === 'swall') wallAt(m, 0, 0); if (k === 'rock') { m.l.position.x = m.r.position.x = 0; m.l.rotation.z = m.r.rotation.z = 0; } return m; }, free = o => { if (o.b) { o.b.busy = o.b.visible = false; o.b = null; } if (o.m) { o.m.busy = o.m.visible = false; o.m = null; } };
// ===== 並び(全部くじ引き) =====
// gapAt=i 番目の並びまでの間(秒。いつもの速さで走った時)。止まらずに詰まる。人が決めるのにかかる時間を結果の画面で見て、数字を直す
const RUN = 14, DASH = 46, HALT = .6, FULL = 50, STAR = 10, GAP0 = 2.1, HALF = 75, gapAt = i => GAP0 / (1 + i / HALF);
const add = (s, k, o = {}) => D.obs.push({ s, k, x: 0, ...o }), R1 = (a, b) => a + Math.random() * (b - a);
// c=3つの列の物の名前。1つだけなら、3列とも同じ1つの物(岩・鉄の壁・木箱の山・トラック)
const row = (s, c, x = {}) => { const q = { s }; if (typeof c === 'string') { const o = { s, k: c, x: 0, ...x }; D.obs.push(o); q.c = [o, o, o]; } else q.c = c.map((k, i) => { const o = { s, k, x: LANE[i], l: i }; D.obs.push(o); return o; }); q.i = D.ri++; fill(D.ls, s); D.rows.push(q); D.ls = s; return q; };
// 並びの間を、はね飛ばす物でいっぱいにする。どれも痛くない(加速中は、道幅ごと全部ふっ飛ぶ)
const JUNK = ['crate', 'barrel', 'cone', 'crate', 'barrel']; function fill(a, b) { for (let z = a + 6; z < b - 7; z += 3.4) for (const x of LANE) if (Math.random() < .5) add(z + R1(-1, 1), rnd(JUNK), { x: x + R1(-.35, .35) }); }
const HB = ['hurd', 'beamW', 'wall', 'bdoor'];
function chunk() {
  const r = D, s = r.ls, n = r.ri, V = RUN, g = gapAt(n), q = Math.min(1, n / 40);
  if (n > r.nt && P.truck) return truckPart(s + (g + .9) * V);
  if (n > r.nr) { row(s + (g + .3) * V, 'rock'); r.nr = n + R1(9, 15); r.lead = .5; return; }
  if (n > r.nh && n < 80) { const l = rnd([0, 1, 2].filter(i => Math.abs(i - r.gl) < 2)); add(s + g * .5 * V, 'heart', { x: LANE[l], y: .95 }); r.nh = n + R1(13, 22); }
  let t; do t = rnd(HB); while (t === r.t1 && t === r.t2); r.t2 = r.t1; r.t1 = t; const u = rnd(HB.filter(k => k !== t)), z = Math.random(); const gl0 = r.gl; let c, move = 0;
  if (z < .3 + q * .45) { const L = [0, 1, 2].filter(i => i !== r.gl && (Math.abs(i - r.gl) < 2 || Math.random() < q * .5)), l = Math.random() < .2 ? r.gl : rnd(L.length ? L : [1]); move = Math.abs(l - r.gl); c = [0, 1, 2].map(i => i === l ? t : 'iron'); r.gl = l; }
  else if (z < .75 + q * .2) { const i = Math.random() * 3 | 0, a = [0, 1, 2].filter(j => j !== i); c = []; c[i] = 'iron'; c[a[0]] = t; c[a[1]] = u; if (Math.random() < .5) [c[a[0]], c[a[1]]] = [u, t]; if (i === r.gl) { const l = rnd(a.filter(j => Math.abs(j - r.gl) < 2)); move = 1; r.gl = l; } }
  else c = [t, t, t];
  const nq = row(s + (g * (move ? 1 : .78) + (move > 1 ? .2 : 0) + r.lead) * V, c); r.lead = 0; const ok = nq.c.filter(o => o.k !== 'iron'); if (ok.length === 1) ok[0].solo = 1; else if (Math.random() < .45) { const dl = ok.map(o => Math.abs(o.l - gl0)), m = Math.max(...dl); if (m > Math.min(...dl)) { const f = rnd(ok.filter((o, i) => dl[i] === m)); nq.star = f; add(f.s, 'star', { x: f.x, y: 3.25, pick: nq }); } }
}
// 車: さわって乗る → 走りでは壊せない鉄の壁を、⇑ で続けてぶち破る(枚数はくじ。外しても連続が切れるだけ) → さわって高く飛び降りる
function truckPart(s) { const r = D, V = RUN, g = gapAt(r.ri), l = rnd([0, 1, 2]), n = 4 + (Math.random() * 4 | 0); row(s, 'truck', { x: LANE[l], tl: l }); let z = s + 1.7 * V; for (let i = 0; i < n; i++) { row(z, 'ironW', { big: i === n - 1 ? 1.3 : 1, no: i + 1, of: n });  z += (g * .5 + .3) * V; } row(z + .8 * V, 'stop'); r.part = { s, e: r.ls }; r.lead = 1.2; r.gl = 1; r.nt = r.ri + R1(15, 26); r.nr = Math.max(r.nr, r.ri + 3); }
const ahead = () => { while (D.ls < D.s + 190) chunk(); D.obs.sort((a, b) => a.s - b.s); };
// ===== 始める =====
const load = () => Promise.all([load3(), T.loadProps2(), T.loadRoad(), load6(), loadCore()]);
export async function startDash(o = {}) {
  leave(); cover(true); const m0 = alive(); try { await load(); } catch (e) { console.error(e); cover(false); toast('読み込めませんでした。もう一度 ためしてください', 3000); return title(); } cover(false); if (m0 !== alive()) return; newScene(); reset2(); G.ep = 0; wear(false); stage('road'); world(); G.ride = true; document.body.classList.add('dsh');
  if (!B) { B = { g: new THREE.Group(), pool: {} }; world().g.add(B.g); } B.g.visible = true; world().my && (world().my.visible = false); for (const c of [hero(), S.cast.chunk]) c.pose = null; T.sky.rotation.y = 0; T.night(0); audio.loadVoiceN(6); T.loadProps5().catch(() => { }); audio.song('chase');
  const n0 = o.n || 0, s = 0; D = { mode: 'in', t: 0, s, s0: s, ri: n0, x: 0, lane: 1, vl: 1, gz: 0, sh: 0, shs: 0, kz: 0, v: 0, dash: false, ta: 0, y: 0, j: -1, pow: 1, roll: 0, inv: 0, hp: 3, pt: 0, chain: 0, top: 0, fever: 0, obs: [], rows: [], ls: s + 14, lead: .4, gl: 1, nt: n0 + R1(9, 17), nr: n0 + R1(6, 10), nh: n0 + 8, done: {}, miss: {}, ride: null, spin: 0, cy: 0, best: save.dash6 || 0, th: 0, log: [], t0: 0 };
  ahead(); hud(); shot('eRunI'); lines.to = 0; G.wind = 12; G.ts = 1; G.tick = tick; tick(0, 0); $('#wipe').style.opacity = 0; audio.say('ready'); tell('横＝動く　斜め＝となりへ動きながら技', 2600); await wait(2.35); if (!D || D.mode !== 'in') return; manga('GO!', 180, cy(60), { s: 100, ms: 420 }); sfx.turbo(); D.mode = 'go'; D.v = RUN; input();
}
export function stopDash() { document.body.classList.remove('dsh', 'fev'); if (B) { if (B.sh) B.sh.visible = false; B.g.visible = false; for (const k in B.pool) for (const m of B.pool[k]) m.busy = m.visible = false; } D = null; }
// ===== 画面の数字 =====
const hud = () => { $('#hud').innerHTML = `<div class="rh"><span></span><b></b><small></small><i class="gz"><u></u></i></div><div class="ch"></div><div class="lg"></div>${MN}`; legend(); $('.mn').onclick = menu; D.hs = D.dn = D.cs = D.gs = -1; draw(); };
// 画面の下に、技と指を いつも出しておく。いまの列の物が光る
function legend() { const L = D.ride ? ['ironW', 'stop'] : ['hurd', 'beamW', 'wall', 'bdoor', 'rock', 'truck']; $('.lg').innerHTML = L.map(k => { const [a, b] = EX6[TECH[k][0]].b.split('|'), g = TECH[k][1]; return `<div data-k="${k}" style="--g:${SG[g]}">${GL(g)}<b>${a}<br><u>${b}</u></b></div>`; }).join('') + '<p>横＝動く　　斜め＝となりへ動きながら技</p>'; D.lk = ''; }
function draw() { const g = D, n = Math.floor(g.pt); if (g.hs !== g.hp) { g.hs = g.hp; $('.rh span').innerHTML = [0, 1, 2].map(i => `<svg viewBox="0 0 24 22" class="${i < g.hp ? '' : 'x'}"><path d="M12 21C2 13 1 8 4 4.500S11 3 12 7c1-4 5-6 8-2.500S22 13 12 21z"/></svg>`).join(''); } if (g.dn !== n) { g.dn = n; $('.rh b').textContent = n; $('.rh small').textContent = Math.floor(g.s - g.s0) + 'm'; } const gk = g.sh ? 'F' + g.gz : g.gz; if (g.gs !== gk) { g.gs = gk; $('.gz u').style.width = g.gz / FULL * 100 + '%'; $('.gz').classList.toggle('on', !!g.sh); } const fv = g.fever > 0, ck = g.chain + (fv ? 'f' : ''); if (g.cs !== ck) { g.cs = ck; $('.ch').innerHTML = (g.chain > 1 ? `<b>${g.chain}</b>れんぞく` : '') + (fv ? '<em>点2倍</em>' : ''); $('.ch').classList.remove('go'); void $('.ch').offsetWidth; $('.ch').classList.add('go'); } }
// ===== 指 =====
// 指の読み取り: ふれてすぐには決めない。55px動くか、指を離した所で、始まりから終わりまでの向きで決める(弧を描いても、指の本数も、まちがえにくい)。1回の払いで出るのは1つだけ
let FS = new Map(), st = 0, dt0 = 0;   // FS=今の払いに使っている指 st: 0=まだ 1=決めた
// その技を今の並びに入れたら通れるか(向きが どちらとも読める時だけ使う)
const fits = (d, h) => { const q = aimRow(), n = D.vl + h, o = q && n >= 0 && n < 3 && q.c[n]; return !!(o && TECH[o.k] && TECH[o.k][1] === d); };
function read(end) {
  const q = [...FS.values()], two = q.length > 1, v = q.slice(0, 2).map(f => [f.b[0] - f.a[0], f.b[1] - f.a[1]]); let x = v[0][0], y = v[0][1];
  if (two) { const [a, b] = q, op = Math.hypot(a.b[0] - b.b[0], a.b[1] - b.b[1]) - Math.hypot(a.a[0] - b.a[0], a.a[1] - b.a[1]), n0 = Math.hypot(...v[0]), n1 = Math.hypot(...v[1]); x = (v[0][0] + v[1][0]) / 2; y = (v[0][1] + v[1][1]) / 2; const opp = v[0][0] * v[1][0] + v[0][1] * v[1][1] < 0, ro = fits('open', 0); if (op > (end || ro ? 24 : 40) && (ro ? op > Math.hypot(x, y) * .8 : opp && op > Math.hypot(x, y) * 1.4)) { st = 1; return fire('open'); } if (!end && Math.min(n0, n1) < 22) return; if (n0 < 9 && n1 > 20) [x, y] = v[1]; else if (n1 < 9 && n0 > 20) [x, y] = v[0]; }
  const n = Math.hypot(x, y); if (n < (end ? 18 : two ? 48 : 55)) return; if (!two && !end) { const g = (y > 0 ? 'down' : 'up'), k = Math.sign(x); if (Math.abs(y) > Math.abs(x) * .5 && !fits(g, 0) && !fits(g, k) && (fits(g + '2', 0) || fits(g + '2', k))) return; }   // 2本の技の所で1本しか見えていない時は、離すまで2本目を待つ
  const A = Math.atan2(Math.abs(x), Math.abs(y)) * 57.3, h = Math.sign(x), d = (y > 0 ? 'down' : 'up') + (two ? '2' : ''), tech = k => { st = 1; dt0 = D.t; fire(d, null, k); }, side = () => { st = 1; dt0 = D.t; fire(h > 0 ? 'right' : 'left'); };
  if (A < 24) return tech(0); if (A > 74) return side(); if (A < 40) return tech(fits(d, 0) ? 0 : fits(d, h) ? h : A < 32 ? 0 : h); if (A < 56) return tech(h); return fits(d, h) ? tech(h) : side();   // 24〜40度と56〜74度は、どちらとも読める所。通れるほうで読む
}
function input() { setInput({ dir: d => fire(d) }); if (input.on) return; input.on = 1; const R = $('#frame'), at = e => { const r = R.getBoundingClientRect(); return [(e.clientX - r.left) / view.k, (e.clientY - r.top) / view.k]; }, live = () => D && D.mode === 'go' && !G.pause;
  R.addEventListener('pointerdown', e => { if (!live() || e.target.closest('button,.menu,.rres')) return; const p = at(e), f = { a: p, b: p, on: 1 };
    if (st && FS.size === 1 && D.t - dt0 < .1 && [...FS.values()][0].on) { undo(); st = 0; } else if (st || ![...FS.values()].some(g => g.on)) { FS.clear(); st = 0; }   // 決めた直後(0.1秒)に2本目がふれたら読み直す。それより後にふれた指は、次の払い
    if (FS.size < 2) FS.set(e.pointerId, f); }, true);
  R.addEventListener('pointermove', e => { const f = FS.get(e.pointerId); if (!f || !f.on || !live()) return; f.b = at(e); if (st === 0) read(false); }, true);
  for (const n of ['pointerup', 'pointercancel']) R.addEventListener(n, e => { const f = FS.get(e.pointerId); if (!f) return; if (live() && st === 0 && n === 'pointerup') { f.b = at(e); if (FS.size === 1 && Math.hypot(f.b[0] - f.a[0], f.b[1] - f.a[1]) < 18) { st = 1; fire('tap', f.a); } else read(true); } f.on = 0; if (n === 'pointercancel') st = 1; }, true);
  for (const n of ['gesturestart', 'touchmove']) R.addEventListener(n, e => { if (D && D.mode === 'go' && e.cancelable) e.preventDefault(); }, { passive: false });
  window.addEventListener('keydown', e => { const k = { w: 'up2', s: 'down2', a: 'open', ' ': 'tap' }[e.key]; if (k && live()) fire(k); });
}
// 相手にする並び: まだ技を決めていない、いちばん手前の並び。列は、これから動く先(vl)で見る
const HAND = { hurd: 1, beamW: 1 }, NV = new THREE.Vector3(), aimRow = () => D.rows.find(q => !q.end && !q.set), target = () => { const q = aimRow(); return q && q.c[D.vl]; };
// 物が画面のどこにあるか(さわる技だけに使う)
const spot = o => { const m = o.k === 'stop' ? D.ride && D.ride.m : o.m; if (!m) return null; m.getWorldPosition(NV); NV.y += .9; NV.project(T.cam); return [(NV.x + 1) * 180, (1 - NV.y) / 2 * view.h]; };
export function fire(d, p, h = 0) {
  const r = D; if (!r || r.mode !== 'go') return; const q = aimRow(), dist = q ? q.s - r.s : 999, tap = q && TECH[q.c[r.vl].k] && TECH[q.c[r.vl].k][1] === 'tap'; r.und = { q: null, vl: r.vl, lane: r.lane, t: r.t };
  // 左右: 手前の並びをもう決めてあるなら、抜けた瞬間に動く。決めていなければ、いま動く
  if (d === 'left' || d === 'right') { const to = r.vl + (d === 'left' ? -1 : 1); if (to < 0 || to > 2) return; r.vl = to; sfx.lane(); if (!r.rows.some(z => !z.end && z.set)) r.lane = to; return; }
  if (d === 'tap') { const o = q && q.c[r.vl]; if (!tap || dist > 60) return; if (p) { const z = spot(o); if (!z || Math.hypot(z[0] - p[0], z[1] - p[1]) > (o.k === 'stop' ? 130 : 95)) return; } return arm(q, o, d); }
  if (tap || dist > SEE) { if (d === 'up') hop(.75); else if (d === 'down') duck(.6); else sfx.boing(); return; }
  const n = r.vl + h >= 0 && r.vl + h < 3 ? r.vl + h : r.vl, o = q.c[n];
  if (!(TECH[o.k] && TECH[o.k][1] === d) && !q.fix) { q.fix = 1; o.err = .55; o.ed = d; sfx.stick(); sfx.boing(); tell('ちがう！ あと1回 入れ直せる', 1000); return; }
  if (n !== r.vl) { r.vl = n; sfx.lane(); } arm(q, o, d);
}
// 1本指と読んだ直後の取り消し(2本目がふれた時だけ使う)
function undo() { const r = D, u = r.und; r.und = null; if (!u || r.t - u.t > .15) return; const q = u.q; if (q) { if (q.end) return; unset(q); } r.vl = u.vl; r.lane = u.lane; r.j = -1; }
const unset = q => { q.set = q.bad = q.go = 0; for (const o of q.c) { if (!o.hit) o.ok = 0; o.in = null; if (o.b) { o.b.busy = o.b.visible = false; o.b = null; } } };
// 跳ぶ・くぐる。空中でも、くぐっている間でも、いつでも出せる
const hop = T => { const r = D; r.y0 = r.y; r.j = 0; r.pow = (T / .722) ** 2; r.roll = 0; r.bd = 0; sfx.jump(); }, duck = T => { const r = D; r.y0 = 0; r.j = -1; r.fly = 0; r.roll = T; r.bd = 0; hero().roll(T); sfx.slide(); };
// 技を決めた: 遠くからでも効く。その瞬間に速くなり、間の物を全部はね飛ばして突っこむ。物は、体が当たった瞬間に壊れる
function arm(q, o, d) {
  const r = D, k = o.k, good = TECH[k] && TECH[k][1] === d; q.set = 1; if (good) o.ok = 1; else q.bad = 1; o.in = d; if (k === 'truck' && good) r.vl = o.tl; q.pl = r.vl; if (r.und) r.und.q = q; r.halt = 0; o.fast = (o.s - r.s) / RUN > gapAt(q.i) * .75; if (k !== 'truck' && k !== 'stop') r.log.push(r.t - r.ta); r.ta = r.t; sfx.turbo(); sfx.ding(); burst(180, view.h * .66, 16, { v: 520, c: ['#ffb400', '#fff'] }); if (r.rows.find(z => !z.end) === q) begin(q); }
// 手前の並びを抜けた(または、いちばん手前の並びに技を決めた): 決めてある列へ動く
const begin = q => { D.lane = q && q.set ? q.pl : D.vl; };
// 決めてある跳ぶ・くぐる・飛び乗りを、ちょうどの時に出す
function act() { const r = D, q = r.rows.find(z => !z.end); if (!q || !q.set || q.go || q.bad) return; const o = q.c[q.pl], k = o.k, T = (o.s - r.s) / r.v; if (k === 'hurd' && T < .42) { q.go = 1; hop(Math.max(.5, T * 2)); } else if (k === 'beamW' && T < .26) { q.go = 1; duck(.58); } else if (k === 'bdoor' && T < .3) { q.go = 1; hop(Math.max(.45, T * 1.7)); } else if (k === 'truck' && T < .6) { q.go = 1; hop(Math.max(.5, T)); r.fly = 1; sfx.whoosh(); } else if (k === 'stop' && T < .55) { q.go = 1; r.ride.off = 1; r.ride = null; r.y = .84; hop(1.15); r.fly = 1; sfx.whoosh(); legend(); } }
const COL = { wall: ['#ff8a5c', '#fff', '#ffd23d'], bdoor: ['#c98249', '#ffd23d', '#fff'], rock: ['#fff', '#ffd94a', '#938fb9'], ironW: ['#8b97bf', '#fff', '#ffd23d'] };
function score(o) {
  const r = D, k = o.k, id = TECH[k][0], big = COL[k], rw = r.rows.find(q => q.c.includes(o)); r.done[k] = (r.done[k] || 0) + 1; r.chain++; r.top = Math.max(r.top, r.chain); o.hit = 1; o.ht = 0; for (const z of rw.c) if (z !== o && z.k === 'iron') { z.ok = 1; z.side = z.x < r.x ? -1 : 1; throwOff(z); } if (big) for (const z of rw.c) if (z !== o && z.k === k) { z.ok = z.hit = 1; z.ht = 0; }
  r.pt += (big ? 150 : 100) * (1 + Math.floor(r.chain / 5) * .5) * (r.fever > 0 ? 2 : 1) * (o.fast ? 1.5 : 1) * (k === 'ironW' ? 2 : 1);
  const q = [180 + (r.x - rel.x) * 50, view.h * .6]; if (big) { sfx.crash(); sfx.boom(); if (k === 'rock' || k === 'ironW') sfx.stomp(); burst(q[0], q[1], k === 'rock' ? 60 : 38, { v: 900, c: big, r: 13 }); if (k === 'rock') { shake(22); flash('#fff', 300); } else { flash(k === 'ironW' ? '#ffffff48' : '#fff6d85c', 130); if (!r.ride) shake(8); } if (k === 'ironW') steel(o); if (k === 'bdoor') { r.bd = .4; r.j = -1; } } else { sfx.clash(); burst(q[0], q[1], 14, { v: 420, c: ['#fff', '#ffd23d'] }); }
  { const c = big ? big[0] : '#fff', d = el('sw'); d.style.cssText = `left:${q[0]}px;top:${q[1]}px;--c:${c}`; setTimeout(() => d.remove(), 420); } audio.rate(1 + Math.min(.12, .012 * r.chain)); sfx.star(Math.min(7, r.chain % 8)); document.querySelectorAll('.tell').forEach(x => x.remove()); pop(id, { e: EX6[id] }); const tag = t => $('.pop') && $('.pop').insertAdjacentHTML('beforeend', `<i>${t}</i>`); if (o.fast && !(o.no && o.no === o.of)) tag('はやい！'); if (r.chain % 10 === 0) fever(); if (k === 'ironW') { r.iron = (r.iron || 0) + 1; if (o.no === o.of && r.iron === o.of) { r.pt += 1000; sfx.fan(); confetti(60); tag('ぜんぶ 破った！ ＋1000'); } }
}
// 鉄の壁が、くだけて左右へ飛ぶ
function steel(o) { const r = D; for (let i = 0; i < 3; i++) { add(o.s, 'swall', { x: LANE[i], hit: 1, ht: 0 }); const q = { s: o.s, k: 'iron', x: LANE[i] * 1.2, side: i === 1 ? rnd([-1, 1]) : i - 1 }; NEW.push(q); throwOff(q); } free(o); o.dead = 1; r.obs.sort((a, b) => a.s - b.s); }
function fever() { D.fever = 7; confetti(50); sfx.fan(); audio.say('v_fever', .9); document.body.classList.add('fev'); }
// ハートが減る。減った直後は、続けては減らない
function hurt(o) { const r = D; if (r.sh && r.inv <= 0) { r.sh = 0; r.inv = HALT + .35; sfx.crash(); sfx.ding(); sfx.whoosh(); flash('#59c8ff90', 260); shake(10); burst(180, view.h * .6, 46, { v: 760, c: ['#59c8ff', '#fff', '#b8ecff'] }); hero().roll(.6); setTimeout(() => D === r && tell('バリアで ふせいだ！', 1300), 30); charge(0); return; } r.chain = 0; r.fever = 0; document.body.classList.remove('fev'); audio.rate(1); if (o && TECH[o.k]) r.miss[o.k] = (r.miss[o.k] || 0) + 1; sfx.crash(); if (r.inv > 0) return; r.hp--; r.inv = HALT + .35; shake(16); flash('#ff3d5e90', 200); hero().roll(.6); draw(); if (r.hp <= 0) over(); }
// 激突: その場で止まる。先に入れてあった分は消す(止まった直後に、勝手に突っこまないように)。止まっている間も、入れればすぐ走り出す
function crash() { const r = D; if (!D || r.mode !== 'go') return; r.halt = HALT; r.v = 0; for (const q of r.rows) if (!q.end && q.set) unset(q); r.vl = r.lane; r.ta = r.t; r.roll = 0; }
const tell = (t, ms = 1500) => { document.querySelectorAll('.tell,.pop').forEach(x => x.remove()); const d = el('tell', t); setTimeout(() => d.remove(), ms); };
function missed(o, q) {
  const r = D, k = o.k, [v, p] = EX6[TECH[k][0]].b.split('|'); o.ok = o.hit = 1; o.ht = 0; o.weak = 1;
  if (k === 'truck') { o.gone = 1; r.chain = 0; sfx.honk(); const { s, e } = r.part, cut = e - s; r.obs = r.obs.filter(z => z === o || z.s <= s || z.s > e || (free(z), 0)); r.rows = r.rows.filter(z => z.s <= s || z.s > e); for (const z of [...r.obs, ...r.rows]) if (z !== o && z.s > e) z.s -= cut; r.ls -= cut; tell('車を さわると、飛び乗れる'); return; }
  if (k === 'ironW') { r.chain = 0; r.miss[k] = (r.miss[k] || 0) + 1; sfx.crash(); steel(o); return; }
  if (k === 'stop') { r.chain = 0; r.miss[k] = (r.miss[k] || 0) + 1; r.ride.off = 1; r.ride = null; legend(); o.boom = 1; sfx.crash(); sfx.boom(); tell(`${v} ${p}＝${HOW.tap}`); return; }
  tell(`${v} ${p}＝${HOW[TECH[k][1]]}`); hurt(o); crash(); void q;
}
// 鉄にぶつかった: はじかれて、通れる列へ
function bump(q) { const r = D, l = [r.lane - 1, r.lane + 1, 1, 0, 2].find(i => i >= 0 && i < 3 && q.c[i].k !== 'iron') ?? 1, n = q.c[l]; if (!n.ok) { n.ok = n.hit = n.weak = 1; n.ht = 0; } r.lane = r.vl = l; tell('鉄は壊せない。左右で よける'); sfx.stomp(); hurt(null); crash(); }
// ゲージ: n だけためる。満タンでバリア(もう持っている時は、満タンのまま待つ)
function charge(n) { const r = D; r.gz = Math.min(FULL, r.gz + n); if (r.gz >= FULL && !r.sh) { r.gz = 0; r.sh = 1; r.shs++; sfx.fan(); confetti(24); tell('バリア！ 次の激突を1回ふせぐ', 1500); } }
// 並びを通りぬける瞬間
function cross(q) { const r = D, o = q.c[q.set ? q.pl : r.lane], k = o.k; q.end = 1; if (!o.ok) { if (k === 'iron') bump(q); else missed(o, q); } else if (k === 'truck') { if (!o.weak) { r.ride = o; r.fly = 0; r.j = -1; r.y = 0; r.iron = 0; sfx.stomp(); sfx.honk(); legend(); score(o); } } else if (!o.weak) { score(o); if (q.star === o) { const z = r.obs.find(z => z.pick === q); if (z) { free(z); z.dead = z.hit = z.end = 1; } sfx.star(7); sfx.ding(); burst(180 + (r.x - rel.x) * 50, view.h * .5, 26, { v: 560, k: 'star', c: ['#ffd23d', '#fff', '#59c8ff'] }); charge(STAR); } if (k === 'rock') r.th++; }
  if (D !== r || r.mode !== 'go') return; begin(r.rows.find(z => !z.end)); }
// ===== 毎コマ =====
function tick(w0, dt) {
  const r = D; if (!r) return; r.t += dt; const h = hero(), ch = S.cast.chunk, w = dt;
  if (r.mode === 'go') {
    ahead(); // いちばん手前の並びに技が入っている間だけ加速。続けて入れてあれば、次の物へもそのままつなぐ
    const z0 = r.rows.find(z => !z.end), da = !!(z0 && z0.set), V = r.v = da ? DASH : r.halt > 0 ? 0 : RUN; r.halt = Math.max(0, (r.halt || 0) - w); if (da !== r.dash) { r.dash = da; lines.c = '255,255,255'; lines.y = .3; lines.to = da ? 1 : 0; G.wind = da ? 30 : 13; if (da) sfx.whoosh(); } act(); if (da) for (let i = 0; i < 3; i++) streak(180 + (r.x - rel.x) * 50 + R1(-16, 16), view.h * .66 + R1(-46, 26), rnd(['#fff', '#ffd23d', '#ff7a2f', '#3fc7ff'])); if (r.fever > 0 && (r.fever -= w) <= 0) document.body.classList.remove('fev'); r.s += V * w; r.pt += V * w * .5; r.bd = Math.max(0, (r.bd || 0) - w); r.inv = Math.max(0, r.inv - w); r.x += (LANE[r.lane] - r.x) * Math.min(1, w * 17);
    if (r.j >= 0) { r.j += w * 54 / Math.sqrt(r.pow); if (r.j >= 39) { r.j = -1; r.y0 = 0; if (r.fly && !r.ride) { r.fly = 0; sfx.stomp(); burst(180, view.h * .7, 24, { v: 460, c: ['#fff', '#ffd23d'] }); } } } r.roll = Math.max(0, r.roll - w); r.y = r.bd > 0 && r.j < 0 ? .22 : r.j >= 0 ? C.JUMP[Math.min(39, r.j | 0)] * r.pow + (r.y0 || 0) * (1 - r.j / 39) : 0;
    const o = target();
    const q = r.rows.find(q => !q.end); if (q && r.s >= q.s - (q.c[0].k === 'truck' ? 0 : .45)) { cross(q); if (D !== r || r.mode !== 'go') return; } while (r.rows.length && r.rows[0].s < r.s - 5) r.rows.shift();
    for (const z of r.obs) { if (z.s > r.s + (r.dash ? 2.4 : 1.4)) break; if (z.pick || z.hit || z.end || TECH[z.k] || z.l != null || z.k === 'swall') continue; meet(z); if (D !== r || r.mode !== 'go') return; }
    const kk = o && o.s - r.s < 70 ? o.k : ''; if (kk !== r.lk) { r.lk = kk; document.querySelectorAll('.lg div').forEach(x => x.classList.toggle('on', x.dataset.k === kk)); } tapRing(o); draw(); path(); step(w);
  } else { path(); step(w); }
  const on = r.ride, by = on ? .84 + Math.abs(sin(r.t * 13)) * .015 : 0, lean = LANE[r.lane] - r.x, bl = r.inv > 0 && (r.inv * 14 | 0) % 2; roadAt(THEME[r.th % 3], r.s); rel.x = r.x * .5; r.cy += ((on ? .7 : 0) + r.y * .45 - r.cy) * Math.min(1, dt * 8); rel.y = r.cy; rel.z = 0;
  place(h, r.x, r.y + by, on ? .5 : 0, PI - lean * .28); h.root.rotation.x = 0; h.root.visible = !bl; h.spd = r.mode === 'over' || on || r.halt > 0 && !r.dash ? 0 : r.dash ? 13 : 8; const sd = r.x > .3 ? -1 : 1; r.fx = (r.fx ?? 1.2) + (r.x + sd * 1.25 - (r.fx ?? 1.2)) * Math.min(1, dt * 5); if (!B.sh) { B.sh = new THREE.Mesh(new THREE.SphereGeometry(1.15, 22, 14), new THREE.MeshBasicMaterial({ color: '#4cc8ff', transparent: true, opacity: .6, depthWrite: false, side: THREE.BackSide })); B.sh.renderOrder = 4; T.SET2.road.add(B.sh); } B.sh.visible = !!r.sh && r.mode === 'go'; B.sh.position.set(r.x, r.y + by + .85, on ? .5 : 0); B.sh.scale.setScalar(1 + sin(r.t * 6) * .03); place(ch, r.fx, 1.0 + sin(r.t * 9) * .1 + (r.y + by) * .8, 1.1, PI); ch.root.scale.setScalar(.5);
}
// さわる技の時だけ、さわる所に輪を出す
function tapRing(o) { const r = D, on = o && TECH[o.k] && TECH[o.k][1] === 'tap' && o.s - r.s < 60; if (!on) { if (r.gd) { r.gd.remove(); r.gd = null; } return; } if (!r.gd) r.gd = el('dg g-tap', '<i></i>'); const q = spot(o); if (q) { r.gd.style.left = q[0] + 'px'; r.gd.style.top = Math.min(view.h - 120, q[1]) + 'px'; } }
// 先に入れた分の道すじ: 決めた列を、道の上の光る線でつなぐ。次にねらう列は、白い線で少しだけ
const LN = []; function path() {
  const r = D; if (!B.lm) { B.lg = new THREE.PlaneGeometry(1, 1).rotateX(-H); B.lm = [new THREE.MeshBasicMaterial({ color: '#ffc21a', transparent: true, opacity: .85, depthWrite: false }), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .55, depthWrite: false })]; for (let i = 0; i < 12; i++) { const m = new THREE.Mesh(B.lg, B.lm[0]); m.renderOrder = 1; B.g.add(m); LN.push(m); } }
  let n = 0, x = r.x, s = r.s + .6; const seg = (x1, s1, k) => { if (n >= 12 || s1 - s < .3) { x = x1; return; } const m = LN[n++], dx = x1 - x, dz = s1 - s; m.visible = true; m.material = B.lm[k]; m.position.set((x + x1) / 2, .05, r.s - (s + s1) / 2); m.scale.set(k ? .3 : .5, 1, Math.hypot(dx, dz) + .1); m.rotation.y = -Math.atan2(dx, dz); x = x1; s = s1; };
  if (r.mode === 'go') { let any = 0; for (const q of r.rows) { if (q.end || q.s < s) continue; const w = q.set, X = LANE[w ? q.pl : r.vl]; if (!w && !any && Math.abs(X - r.x) < .3) break; const b = Math.min(q.s - .8, s + 5); if (!w) { seg(X, b, 1); seg(X, Math.min(q.s - .8, s + 7), 1); break; } if (q.s - r.s > SEE) break; any = 1; seg(X, b, 0); seg(X, q.s - .8, 0); } }
  for (let i = n; i < 12; i++) LN[i].visible = false; }
// 物を動かす(飛び方は表を順に当てるだけ)
const NEW = [], SY = { hurd: 1.5, beamW: 1.65, wall: 1.3, bdoor: 1.3, rock: 2.2, truck: 2.7, ironW: 1.5 };
const sgn = o => o.in ? 'q_' + o.in : o.err > 0 ? 'x_' + o.ed : TECH[o.k] ? TECH[o.k][1] : '';
function step(w) {
  const r = D; r.spin += w * 3.4; const fr = t => Math.min(49, t * 30 | 0);
  for (const o of r.obs) {
    if (o.k === 'truck') { if (o === r.ride) { o.s = r.s; o.x = r.x; } else if (o.gone) o.s += 40 * w; else if (o.off) { o.v = Math.max(0, (o.v ?? RUN) - 30 * w); o.s += o.v * w; } }
    const d = o.s - r.s; if (o.dead) continue; if (d < -9) { free(o); o.dead = 1; continue; } if (d > 100) { if (o.gone) { free(o); o.dead = 1; continue; } if (o.k !== 'truck') break; continue; } if (!o.m) { o.m = take(o.k); if (o.k === 'ironW') o.m.scale.setScalar(o.big); } if (o.err > 0) o.err -= w; if (!o.b && !o.hit && !o.end && (TECH[o.k] && o.k !== 'stop' || o.in || o.err > 0)) { const g = sgn(o); o.b = take('sg_' + g); o.sgk = g; } const m = o.m;
    // 看板: 近づくと引っこむ(跳ぶ・くぐるのじゃまをしない)
    if (o.b) { const wide = o.k === 'rock' || o.k === 'ironW', far = Math.min(wide || o.solo ? 2 : 1.06, Math.max(1, d / 24)), n = (o.k === 'truck' ? 1 : Math.min(1, Math.max(0, (d - 2.5) / 2))) * (o.in ? Math.min(1, d / 20) : far), g = sgn(o); if (g !== o.sgk) { o.b.busy = o.b.visible = false; o.b = take('sg_' + (g || 'up')); o.sgk = g; } if (o.hit || !g) { o.b.busy = o.b.visible = false; o.b = null; } else { if (o.err > 0) o.sh = o.err; const z = (wide ? 1.7 : 1) * n + .001; o.b.scale.setScalar(z); o.b.position.set(o.x + (o.sh > 0 ? sin(o.sh * 60) * .16 : 0), (SY[o.k] || 1.3) * (o.big || 1) + (far - 1) * .7, .75 - d + (wide ? .8 : 0)); o.b.rotation.x = -.42; } }
    if (o.fly != null) { o.fly += w; m.position.set(o.x + o.vx * o.fly, .4 + o.vy * o.fly - 9 * o.fly * o.fly, -(o.fs + o.vz * o.fly - r.s)); m.rotation.set(o.fly * 9, o.fly * 4, o.fly * 7); if (o.fly > 1.1) { free(o); o.dead = 1; } continue; }
    m.position.set(o.x, o.y || 0, -d); if (o.k === 'star' || o.k === 'heart') { m.rotation.y = r.spin; if (o.pick) m.scale.setScalar(2.1); continue; }
    if (o.k === 'truck') { m.w.forEach(q => { q.rotation.z -= w * (o === r.ride ? r.v : o.gone || o.off ? 14 : 0) / .3; }); m.rotation.y = o === r.ride ? (r.x - LANE[r.lane]) * .16 : 0; continue; }
    if (o.hit) { o.ht += w; if ((COL[o.k] || o.k === 'swall') && !o.weak) { const c = o.k === 'bdoor' ? (o.ht < .3 ? 1 : 0) : o.ht < .16 ? 1 : Math.max(0, 1 - (o.ht - .16) * 2.6); o.s += r.v * w * c; m.position.z = r.s - o.s; } if (o.ht > 1.75) { free(o); o.dead = 1; continue; } if (o.k === 'wall' || o.k === 'swall') wallAt(m, Math.min(TB.fr - 1, o.ht * 30 | 0), o.weak ? 1 : 0); if (o.k === 'bdoor') m.rotation.x = TB.door[fr(o.ht)]; if (o.k === 'rock') { const [x, a] = TB.rock[fr(o.ht * 1.4)]; m.r.position.x = x; m.l.position.x = -x; m.r.rotation.z = a; m.l.rotation.z = -a; }
      if (o.boom) { free(o); o.dead = 1; for (let i = 0; i < 9; i++) { const q = { s: r.s + 1 + (i % 3) * .3, k: 'crate', x: (i % 3 - 1) * 1.6 }; NEW.push(q); throwOff(q); } continue; } if (o.weak && (o.k === 'hurd' || o.k === 'beamW')) m.rotation.x = TB.door[fr(o.ht)]; }
  }
  while (NEW.length) r.obs.unshift(NEW.pop()); while (r.obs.length && r.obs[0].dead) r.obs.shift();
}
const throwOff = q => { q.fly = 0; q.hit = 1; q.fs = q.s; q.vx = (q.side || (q.x < D.x ? -1 : q.x > D.x ? 1 : rnd([-1, 1]))) * (9 + Math.random() * 6); q.vy = 6 + Math.random() * 4; q.vz = RUN + 12; };
function meet(q) {
  const r = D, item = q.k === 'star' || q.k === 'heart', wide = r.dash || r.ride; if (Math.abs(q.x - r.x) > (q.any || wide ? 9 : 1.05) || q.s < r.s - 3) return;
  if (item) { if (!q.any && !wide && r.y > 1.6) return; q.hit = 1; q.end = 1; free(q); q.dead = 1; if (q.k === 'heart') { sfx.ding(); if (r.hp < 3) r.hp++; burst(180, view.h * .62, 22, { v: 420, c: ['#ff4f6d', '#fff'] }); return; } r.sn = (r.sn || 0) + 1; r.pt += r.fever > 0 ? 20 : 10; sfx.star(r.sn % 8); burst(180 + (r.x - rel.x) * 50, view.h * (r.y > 1 ? .45 : .62), 5, { v: 260, c: ['#ffd23d', '#fff'] }); return; }
  if (r.y > .8 && !wide) return; throwOff(q); if (r.dash) { const z = r.rows.find(z => !z.end); if (z && z.set && !z.bad) { r.kz++; charge(1); } } r.pt += r.fever > 0 ? 20 : 10; if (r.t - (r.kt || 0) > .045) { r.kt = r.t; r.kn = wide ? (r.kn || 0) + 1 : 0; wide ? (r.kn % 2 ? sfx.crash : sfx.clash)() : sfx.boing(); if (wide) burst(180 + (q.x - rel.x) * 46, view.h * .57, 7, { v: 620, c: ['#ff9a4d', '#ffd23d', '#fff'] }); }
}
// ===== 終わり =====
async function over() {
  const r = D, my = alive(); r.mode = 'over'; r.end = gapAt((r.rows.find(z => !z.end) || { i: r.ri }).i); setInput(null); if (r.gd) { r.gd.remove(); r.gd = null; } document.body.classList.remove('fev'); audio.rate(.6); sfx.sad(); r.ride = null; r.y = 0; hero().pose = 'sit'; hero().seatH = 0; manga('ここまで！', 180, cy(-90), { s: 66, ms: 1400 }); await wait(1.5); if (my !== alive() || D !== r) return; audio.rate(1); const n = Math.floor(r.s - r.s0), best = n > r.best; if (best) { save.dash6 = n; confetti(120); sfx.fan(); } keep(); audio.song('day'); result(r, n, best);
}
function result(r, n, best) {
  document.querySelectorAll('#ui>*').forEach(x => x.remove()); $('#hud').innerHTML = ''; const ks = Object.keys(TECH).filter(k => r.done[k] || r.miss[k]).sort((a, b) => (r.miss[b] || 0) - (r.miss[a] || 0)), row = k => { const id = TECH[k][0], e = EX6[id], [v, p] = e.b.split('|'); return `<button data-v="${id}" class="${r.miss[k] ? '' : 'ok'}"><b>${v} <u style="--c:${color(p)}">${p}</u></b><span>${k === 'ironW' ? '鉄の壁を ' : ''}${e.m}</span><small>${hi(e.en)}<i>${r.done[k] || 0}回</i></small></button>`; }, lg = r.log.slice(-15), av = lg.length ? (lg.reduce((a, b) => a + b, 0) / lg.length).toFixed(2) : '–';
  const p = el('rres dr', `<h2>${best ? '新記録！' : 'きょうの記録'}</h2><div class="dm">${n}<small>m</small></div><p>${Math.floor(r.pt)}点　${r.top}れんぞく　最高 ${Math.max(n, r.best)}m<br>こわした ${r.kz}個　バリア ${r.shs}回</p><p class="tm">決めるまで <b>${av}</b>秒　終わりの間 <b>${r.end.toFixed(2)}</b>秒</p><button class="btn" data-r>もう一回</button><div class="ls">${ks.map(row).join('')}</div><button class="tt" data-t>題名へ</button>`);
  p.querySelectorAll('[data-v]').forEach(b => { b.onclick = () => { audio.say('ann:' + b.dataset.v); setTimeout(() => audio.say(G.who + ':' + b.dataset.v), 1000); }; }); p.querySelector('[data-r]').onclick = () => { sfx.clash(); startDash(); }; p.querySelector('[data-t]').onclick = () => { sfx.tap(); leave(); title(); };
}
void only; void icon;
