// ビーチバレー(1対1・2対2)。ビーチの住人(水着)と、自分のキャラで遊ぶ
//
// 作りは2つに分けてある:
//   [試合の進行 core]  ボール・タッチ数・得点・サーブ権。「だれが・どの球を・どこへ・どの高さで打ったか(命令)」だけで進む。
//                      ボールの飛び方は命令から計算で決まる(毎回同じ)ので、ネット対戦にするときは相手の命令を通信で受けとって
//                      core.hit() にわたすだけでよい(自分の命令は送る)。
//   [見た目と操作 view] キャラの動き・ポーズ・カメラ・画面のボタン・コンピューター(AI)の判断。
//
// 操作(スマホ): ボールに輪が出る → 輪が小さくなって重なったときにタップ。アタックとサーブは、スワイプした向きにねらえる。
import * as THREE from 'three';

export const VB = { L: 8, W: 4, NET: 2.35, R: 0.16, G: 5.2 };   // コート(半分の長さ・半分の幅)・ネットの高さ・ボールの半径・重力(少しゆっくり)
const G = VB.G;

// ================= 試合の進行(core) =================
// コートの座標: X=コートの長い向き(ネットが X=0。チーム0 は X>0 側、チーム1 は X<0 側) / Z=横 / Y=高さ
export function createVolleyCore({ mode = 2, to = 11 } = {}) {
  const S = {
    mode, to, time: 0, score: [0, 0], serveTeam: 0, serveIdx: [0, 0], server: null,
    phase: 'serve',   // serve=サーブを待つ / live=ボールが飛んでいる / dead=点が入った / over=試合おわり
    seg: null,        // ボールの飛び方: { t0, p:[x,y,z], v:[vx,vy,vz] }(t0 からの経過で位置が決まる)
    touches: 0, lastTeam: -1, lastPid: null, winner: -1, netHit: false,
  };
  const pos = (t = S.time) => { const s = S.seg; if (!s) return null; const d = t - s.t0; return [s.p[0] + s.v[0] * d, s.p[1] + s.v[1] * d - 0.5 * G * d * d, s.p[2] + s.v[2] * d]; };
  const vel = (t = S.time) => { const s = S.seg; if (!s) return null; const d = t - s.t0; return [s.v[0], s.v[1] - G * d, s.v[2]]; };
  // 下りながら高さ h になるとき(いまより後)。なければ null
  function predictDown(h, from = S.time) {
    const s = S.seg; if (!s) return null; const a = -0.5 * G, b = s.v[1], c = s.p[1] - h, D = b * b - 4 * a * c; if (D < 0) return null;
    const d = (-b - Math.sqrt(D)) / (2 * a), t = s.t0 + d; if (t < from - 1e-6) return null;
    const p = pos(t); return { t, x: p[0], y: h, z: p[2] };
  }
  const landT = () => predictDown(VB.R);
  // ネットをこえるとき(X=0 を通るとき)の高さ
  function netCross() { const s = S.seg; if (!s || Math.abs(s.v[0]) < 1e-4) return null; const d = -s.p[0] / s.v[0]; if (d <= 0) return null; const t = s.t0 + d; return { t, y: pos(t)[1], z: pos(t)[2] }; }
  // 打った球の速さを決める: apex=いちばん高い所の高さ / T=着くまでの時間(どちらか)
  function launch(p0, tx, tz, { apex, T }) {
    const ty = VB.R;
    if (apex != null) { const H = Math.max(apex, p0[1] + 0.15, ty + 0.15), vy = Math.sqrt(2 * G * (H - p0[1])), tt = vy / G + Math.sqrt(2 * (H - ty) / G); return [(tx - p0[0]) / tt, vy, (tz - p0[2]) / tt]; }
    return [(tx - p0[0]) / T, (ty - p0[1] + 0.5 * G * T * T) / T, (tz - p0[2]) / T];
  }
  // 命令: { pid, team, kind: 'serve'|'bump'|'set'|'spike'|'tip'|'free', from:[x,y,z], tx, tz, apex?, T? }
  function hit(cmd) {
    if (S.phase === 'over' || S.phase === 'dead') return [];
    const ev = [];
    if (cmd.kind === 'serve') { S.touches = 0; S.lastTeam = cmd.team; S.phase = 'live'; }
    else { if (S.lastTeam === cmd.team) S.touches++; else { S.touches = 1; S.lastTeam = cmd.team; } }
    S.lastPid = cmd.pid; S.netHit = false;
    S.seg = { t0: S.time, p: cmd.from.slice(), v: launch(cmd.from, cmd.tx, cmd.tz, cmd) };
    ev.push({ type: 'hit', cmd, n: S.touches });
    if (S.touches > 3) ev.push(...point(1 - cmd.team, 'four'));
    return ev;
  }
  function toss(p0, up) { S.seg = { t0: S.time, p: p0.slice(), v: [0, up, 0] }; }   // サーブのトス(まだ試合は動かない)
  function point(team, why) {
    if (S.phase === 'dead' || S.phase === 'over') return [];
    S.score[team]++; const ev = [{ type: 'point', team, why, score: S.score.slice() }];
    const [a, b] = S.score, top = Math.max(a, b);
    if ((top >= S.to && Math.abs(a - b) >= 2) || top >= S.to + 4) { S.phase = 'over'; S.winner = a > b ? 0 : 1; ev.push({ type: 'over', winner: S.winner }); }
    else { S.phase = 'dead'; if (S.serveTeam !== team) { S.serveTeam = team; S.serveIdx[team] = (S.serveIdx[team] + 1) % S.mode; } }
    return ev;
  }
  function step(dt) {
    S.time += dt; const ev = [];
    if (S.phase !== 'live' || !S.seg) return ev;
    const s = S.seg;
    // ネット: 低すぎると当たって、打った側に落ちる
    if (!S.netHit) { const p = pos(), pp = pos(S.time - dt); if (pp && (pp[0] > 0) !== (p[0] > 0) && Math.abs(p[2]) < VB.W + 0.4) {
      const d = -pp[0] / (p[0] - pp[0]), y = pp[1] + (p[1] - pp[1]) * d, z = pp[2] + (p[2] - pp[2]) * d;
      if (y < VB.NET + VB.R * 0.6 && y > 0.9) { S.netHit = true; const v = vel(); S.seg = { t0: S.time, p: [Math.sign(pp[0]) * (VB.R + 0.02), y, z], v: [-v[0] * 0.18, Math.min(0.6, v[1] * 0.3), v[2] * 0.4] }; ev.push({ type: 'net' }); } } }
    const p = pos();
    if (p[1] <= VB.R && vel()[1] < 0) {
      const inside = Math.abs(p[0]) <= VB.L + 0.08 && Math.abs(p[2]) <= VB.W + 0.08, side = p[0] > 0 ? 0 : 1;
      ev.push({ type: 'land', x: p[0], z: p[2], in: inside, side });
      if (inside) ev.push(...point(1 - side, 'in'));
      else ev.push(...point(S.lastTeam === -1 ? 1 - side : 1 - S.lastTeam, 'out'));
      S.seg = null;
    }
    void s;
    return ev;
  }
  function nextServe() { if (S.phase === 'dead') { S.phase = 'serve'; S.seg = null; S.touches = 0; S.lastTeam = -1; } }
  return { S, pos, vel, predictDown, landT, netCross, launch, hit, toss, step, point, nextServe };
}

// ================= 見た目と操作(view) =================
const SAY = {   // チームメイト・相手のかけ声(英語+日本語)
  mine: [['Mine!', 'わたしが取る!'], ['I got it!', 'まかせて!'], ['Got it!', '取るよ!']],
  set: [['Set!', 'トス!'], ['Up!', '上げるよ!'], ['Hit it!', '打って!']],
  call: [['Here!', 'こっち!'], ['Give it to me!', 'ちょうだい!'], ['Over here!', 'こっちだよ!']],
  nice: [['Nice!', 'ナイス!'], ['Good job!', 'よくやった!'], ['Great spike!', 'いいスパイク!'], ['Yes!', 'やった!'], ['Well done!', 'おみごと!']],
  sorry: [['Sorry!', 'ごめん!'], ['My bad!', 'わたしのミス!'], ['Next one!', '次いこう!'], ["Don't worry!", 'ドンマイ!']],
  out: [['Out!', 'アウト!']], net: [['Net!', 'ネット!']], in: [['In!', 'イン!']],
};
const NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'];
const num = n => NUM[n] || String(n);

// ポーズ(キャラから見た向き: x=左 y=上 z=前)。左右は x の符号を反対にするだけ
const mir = o => ({ ...o, R: Object.fromEntries(Object.entries(o.L).map(([k, v]) => [k, [-v[0], v[1], v[2]]])) });
const POSE = {
  ready: mir({ lean: 0.35, L: { arm: [0.2, -0.85, 0.45], fore: [0.0, -0.35, 1], thigh: [0.14, -0.88, 0.45], shin: [0.05, -0.96, -0.28], foot: [0, -0.2, 1] } }),
  bump: mir({ lean: 0.55, L: { arm: [0.12, -0.6, 0.8], fore: [-0.06, -0.55, 0.84], thigh: [0.2, -0.6, 0.78], shin: [0.06, -0.95, -0.32], foot: [0, -0.2, 1] } }),
  set: mir({ lean: -0.12, L: { arm: [0.4, 0.55, 0.75], fore: [-0.3, 0.7, 0.65], thigh: [0.1, -0.95, 0.25], shin: [0.03, -0.99, -0.12] } }),
  cheer: mir({ L: { arm: [0.5, 0.85, 0.1], fore: [0.35, 0.93, 0.1] } }),
  sad: mir({ lean: 0.25, L: { arm: [0.12, -1, 0.05], fore: [0.05, -1, 0.15] } }),
  spikeBack: { lean: -0.3, L: { arm: [0.25, 0.9, 0.35], fore: [0.12, 0.92, 0.35], thigh: [0.1, -0.95, 0.2], shin: [0, -0.7, -0.7] }, R: { arm: [-0.45, 0.75, -0.35], fore: [0.1, 0.55, -0.85], thigh: [-0.1, -0.95, 0.1], shin: [0, -0.75, -0.65] } },
  spikeHit: { lean: 0.4, L: { arm: [0.3, -0.9, 0.25], fore: [0.1, -0.8, 0.5], thigh: [0.1, -0.9, 0.4], shin: [0, -0.8, -0.6] }, R: { arm: [-0.12, 0.25, 0.97], fore: [0, 0.0, 1], thigh: [-0.1, -0.95, 0.25], shin: [0, -0.8, -0.6] } },
  toss: { lean: -0.05, L: { arm: [0.15, 0.95, 0.3], fore: [0.05, 0.95, 0.3] }, R: { arm: [-0.5, 0.2, -0.6], fore: [-0.1, 0.6, -0.8] } },
};

const SKILL = { easy: { q: [0.45, 0.85], sp: 4.2, miss: 0.1, spike: 0.45, dig: 0.3 }, normal: { q: [0.6, 0.95], sp: 5.0, miss: 0.04, spike: 0.7, dig: 0.5 }, hard: { q: [0.75, 1.0], sp: 5.8, miss: 0.015, spike: 0.9, dig: 0.72 } };   // dig=強いスパイクを拾える割合
const MATE = { q: [0.75, 1.0], sp: 5.4, miss: 0.04, spike: 0.8, dig: 0.6 };

export function createVolley({ scene, root, me, places, audio, wallet, hud, onEnd }) {
  let V = null;
  const css = document.createElement('style');
  css.textContent = `.vb-on .tw-emotes,.vb-on .tw-snowb,.vb-on .tw-action,.vb-on .tw-find,.vb-on .tw-corner,.vb-on .tw-labels,.vb-on .tw-top{display:none!important}
.vb-hud{position:absolute;inset:0;z-index:40;touch-action:none;user-select:none;-webkit-user-select:none;font-family:inherit}
.vb-score{position:absolute;top:10px;left:50%;transform:translateX(-50%);display:flex;gap:8px;align-items:center;background:rgba(255,255,255,.92);border-radius:16px;padding:6px 12px;box-shadow:0 2px 8px rgba(0,0,0,.15);font-weight:800;color:#4a3c66;white-space:nowrap;pointer-events:none}
.vb-score b{font-size:26px;min-width:30px;text-align:center}.vb-score small{font-size:11px;font-weight:700;max-width:96px;overflow:hidden;text-overflow:ellipsis}
.vb-score .sv{display:inline-block;width:10px;height:10px;border-radius:50%;background:#ffcc33;margin:0 2px;visibility:hidden}
.vb-say{position:absolute;top:66px;left:50%;transform:translateX(-50%);background:#fff;border-radius:14px;padding:6px 12px;font-weight:800;color:#4a3c66;box-shadow:0 2px 6px rgba(0,0,0,.15);text-align:center;opacity:0;transition:opacity .2s;pointer-events:none;white-space:nowrap}
.vb-say small{display:block;font-size:11px;color:#8a7fa6;font-weight:700}
.vb-msg{position:absolute;top:36%;left:0;right:0;text-align:center;font-size:30px;font-weight:900;color:#fff;text-shadow:0 2px 6px rgba(0,0,0,.45);opacity:0;transition:opacity .2s;pointer-events:none}
.vb-hint{position:absolute;bottom:96px;left:0;right:0;text-align:center;font-weight:800;color:#fff;text-shadow:0 1px 4px rgba(0,0,0,.5);pointer-events:none;font-size:15px}
.vb-quit{position:absolute;left:12px;bottom:18px;border:0;border-radius:20px;background:#fff;padding:9px 16px;font:inherit;font-weight:800;color:#4a3c66;box-shadow:0 2px 6px rgba(0,0,0,.2)}
.vb-arrow{position:absolute;pointer-events:none;height:6px;background:#ff6f9c;border-radius:3px;transform-origin:0 50%;opacity:0}`;
  document.head.appendChild(css);
  const speak = en => { try { const u = new SpeechSynthesisUtterance(en); u.lang = 'en-US'; u.rate = 0.95; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) { } };
  const rng = seed => { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };
  const rr = (a, b) => a + V.R() * (b - a), pick = a => a[Math.floor(V.R() * a.length)];

  // ---- 見た目(コートはビーチに置いてある。ボール・影・輪は試合のときだけ作る) ----
  function ballTex() { const c = document.createElement('canvas'); c.width = 256; c.height = 128; const x = c.getContext('2d'); const cols = ['#ffd23f', '#2f7fd8', '#ffffff']; for (let i = 0; i < 6; i++) { x.fillStyle = cols[i % 3]; x.fillRect(i * 256 / 6, 0, 256 / 6 + 1, 128); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
  function makeObjs() {
    const o = {};
    o.ball = new THREE.Mesh(new THREE.SphereGeometry(VB.R * 1.4, 20, 14), new THREE.MeshStandardMaterial({ map: ballTex(), roughness: 0.5 })); o.ball.castShadow = true;
    o.shadow = new THREE.Mesh(new THREE.CircleGeometry(VB.R * 1.1, 20), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.25, depthWrite: false })); o.shadow.rotation.x = -Math.PI / 2;
    o.mark = new THREE.Mesh(new THREE.RingGeometry(0.45, 0.6, 32), new THREE.MeshBasicMaterial({ color: 0xff6f9c, transparent: true, opacity: 0.85, depthWrite: false })); o.mark.rotation.x = -Math.PI / 2;
    const ringM = (c, op) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: op, depthWrite: false, depthTest: false, side: THREE.DoubleSide });
    o.ringT = new THREE.Mesh(new THREE.RingGeometry(0.3, 0.36, 40), ringM(0xffffff, 0.95)); o.ringT.renderOrder = 10;   // 合わせる輪(ボールのまわり)
    o.ringS = new THREE.Mesh(new THREE.RingGeometry(0.93, 1.0, 48), ringM(0xff6f9c, 0.95)); o.ringS.renderOrder = 11;  // 小さくなる輪
    o.aim = new THREE.Mesh(new THREE.RingGeometry(0.35, 0.5, 32), new THREE.MeshBasicMaterial({ color: 0xffe14d, transparent: true, opacity: 0.9, depthWrite: false })); o.aim.rotation.x = -Math.PI / 2;
    for (const k of Object.keys(o)) { o[k].visible = false; scene.add(o[k]); }
    return o;
  }

  // ---- 画面 ----
  function makeHud(names) {
    const h = document.createElement('div'); h.className = 'vb-hud';
    h.innerHTML = `<div class="vb-score"><small>${names[0]}</small><span class="sv" data-s="0"></span><b data-sc="0">0</b><span>-</span><b data-sc="1">0</b><span class="sv" data-s="1"></span><small>${names[1]}</small></div>
<div class="vb-say"><span></span><small></small></div><div class="vb-msg"></div><div class="vb-hint"></div><div class="vb-arrow"></div><button class="vb-quit">✕ やめる</button>`;
    root.appendChild(h);
    let down = null;
    h.addEventListener('pointerdown', e => { if (e.target.closest('.vb-quit')) return; e.preventDefault(); down = { x: e.clientX, y: e.clientY, t: V ? V.core.S.time : 0 }; tapDown(down); });
    h.addEventListener('pointermove', e => { if (!down) return; swipeShow(down, e.clientX - down.x, e.clientY - down.y); });
    h.addEventListener('pointerup', e => { if (!down) return; const dx = e.clientX - down.x, dy = e.clientY - down.y; swipeShow(null); tapUp(down, dx, dy); down = null; });
    h.addEventListener('pointercancel', () => { down = null; swipeShow(null); });
    h.querySelector('.vb-quit').onclick = () => quit();
    return h;
  }
  function swipeShow(d, dx, dy) { if (!V) return; const a = V.hud.querySelector('.vb-arrow'); if (!d || Math.hypot(dx, dy) < 25) { a.style.opacity = 0; return; } a.style.left = d.x + 'px'; a.style.top = d.y + 'px'; a.style.width = Math.min(160, Math.hypot(dx, dy)) + 'px'; a.style.transform = `rotate(${Math.atan2(dy, dx)}rad)`; a.style.opacity = 0.85; }
  function say(actor, key) { if (!V || !actor) return; const [en, ja] = pick(SAY[key]); const el = V.hud.querySelector('.vb-say'); el.firstElementChild.textContent = `${actor.name}「${en}」`; el.lastElementChild.textContent = ja; el.style.opacity = 1; clearTimeout(V.sayT); V.sayT = setTimeout(() => { el.style.opacity = 0; }, 1600); if (!actor.human) speak(en); }
  function msg(t, sec = 1.3) { if (!V) return; const el = V.hud.querySelector('.vb-msg'); el.textContent = t; el.style.opacity = 1; clearTimeout(V.msgT); V.msgT = setTimeout(() => { el.style.opacity = 0; }, sec * 1000); }
  function hint(t) { if (V) V.hud.querySelector('.vb-hint').textContent = t || ''; }
  function drawScore() { const S = V.core.S; for (const i of [0, 1]) { V.hud.querySelector(`[data-sc="${i}"]`).textContent = S.score[i]; V.hud.querySelector(`[data-s="${i}"]`).style.visibility = S.serveTeam === i ? 'visible' : 'hidden'; } }

  // ---- コートの座標 ⇔ 世界の座標 ----
  const W = (x, z) => [V.cx + x, V.cz + z];
  const netFace = team => (team === 0 ? -Math.PI / 2 : Math.PI / 2);   // ネットの方を向く向き
  const side = team => (team === 0 ? 1 : -1);

  // ---- 人(自分・住人) ----
  function actor(p, team, idx, human) {
    const ch = human ? me.ch : p.ch, h = ch.glb ? ch.height || 1.7 : 1.6;
    return { p, ch, team, idx, human, name: human ? 'あなた' : p.def.name, h, x: 0, z: 0, ry: netFace(team), speed: 0, y: 0, jumpT: -1, pose: 'ready', poseK: 0, poseT: 0, sp: 5 };
  }
  function place(a, x, z) { a.x = x; a.z = z; a.ry = netFace(a.team); }
  function homeOf(a) {
    const s = side(a.team), M = V.core.S.mode;
    if (M === 1) return [s * 4.6, 0];
    return [s * 4.4, (a.idx === 0 ? -1 : 1) * 2.0];
  }

  // ---- 試合をはじめる ----
  function start({ mode = 2, level = 'normal', mates = [], opps = [], court }) {
    if (V) return false;
    V = { mode, level, sk: SKILL[level] || SKILL.normal, cx: court[0], cz: court[1], R: rng((Date.now() & 0xffffff) + 7), core: createVolleyCore({ mode }), actors: [], plan: null, tap: null, aim: null, waitT: 1.2, cam: null, ballV: null, landFx: null };
    const A = [actor(null, 0, 0, true), ...mates.slice(0, mode - 1).map((p, i) => actor(p, 0, i + 1, false)), ...opps.slice(0, mode).map((p, i) => actor(p, 1, i, false))];
    V.actors = A;
    for (const a of A) { if (!a.human) { a.save = { pos: a.ch.root.position.clone(), ry: a.ch.root.rotation.y, pose: a.ch.pose, lieKind: a.ch.lieKind, seatH: a.ch.seatH, vis: a.ch.root.visible }; a.p.volley = true; a.ch.pose = null; a.ch.root.visible = true; }
      a.sp = a.team === 0 ? (a.human ? 5.6 : MATE.sp) : V.sk.sp; const [x, z] = homeOf(a); place(a, x, z); }
    V.objs = makeObjs();
    const tn = t => A.filter(a => a.team === t).map(a => a.name).join('・');
    V.hud = makeHud([tn(0), tn(1)]); root.classList.add('vb-on');
    drawScore(); msg(`${mode}対${mode}  11点先取!`, 1.8);
    audio?.play?.('open');
    return true;
  }
  function quit() { if (!V) return; end(true); }
  function end(quitted) {
    const S = V.core.S, win = S.winner === 0;
    for (const a of V.actors) { a.ch.ovl = null; a.ch.lookAt = null;
      if (!a.human) { const s = a.save; a.ch.root.position.copy(s.pos); a.ch.root.rotation.y = s.ry; a.ch.pose = s.pose; a.ch.lieKind = s.lieKind; a.ch.seatH = s.seatH; a.ch.root.visible = s.vis; a.p.volley = false; } }
    me.ch.root.position.y = 0;
    for (const o of Object.values(V.objs)) { scene.remove(o); o.geometry?.dispose(); o.material?.map?.dispose(); o.material?.dispose(); }
    V.hud.remove(); root.classList.remove('vb-on'); clearTimeout(V.sayT); clearTimeout(V.msgT);
    const res = { quit: quitted, win, score: S.score.slice(), mode: V.mode, level: V.level, opps: V.actors.filter(a => a.team === 1).map(a => a.name) };
    V = null; onEnd?.(res);
  }

  // ---- だれが次にさわるか・どこで・どう打つか ----
  function contactH(a, kind) { return kind === 'bump' ? a.h * 0.45 : kind === 'set' ? a.h * 1.12 : kind === 'spike' ? a.h * 1.25 + 0.55 : a.h * 1.1; }
  function teamOf(t) { return V.actors.filter(a => a.team === t); }
  function planNext() {
    const C = V.core, S = C.S; V.plan = null;
    if (S.phase !== 'live' || !S.seg) return;
    // ボールが落ちる側のチームが、次にさわる
    const L = C.landT(); if (!L) return;
    const nc = C.netCross(), crossing = nc && nc.t > S.time && nc.y > VB.NET;
    const team = L.x > 0 ? 0 : 1;
    if (crossing && S.lastTeam === team) return;   // 打った側にもどってくることはない(念のため)
    const n = S.lastTeam === team ? S.touches + 1 : 1;
    if (n > 3) return;
    const mem = teamOf(team), M = S.mode;
    let kind = n === 1 ? 'bump' : (M === 1 || n === 3) ? 'spike' : 'set';
    if (M === 1 && n === 3) kind = 'spike';
    // さわる人: 1本目=近い人 / 2本目=1本目でない人 / 3本目=2本目でない人(1対1は同じ人)
    let who;
    if (M === 1) who = mem[0];
    else if (n === 1) { let best = 1e9; for (const a of mem) { const P = C.predictDown(contactH(a, 'bump')) || L, d = Math.hypot(P.x - a.x, P.z - a.z); if (d < best) { best = d; who = a; } } }
    else who = mem.find(a => a !== V.lastTouch) || mem[0];
    // 打つ高さで届くか。届かない(低い球)なら、低い打ち方にかえる
    let P = C.predictDown(contactH(who, kind));
    if (!P && kind === 'spike') { kind = 'free'; P = C.predictDown(contactH(who, 'bump')); }
    if (!P && kind === 'set') { kind = 'bump2'; P = C.predictDown(contactH(who, 'bump')); }
    if (!P) P = C.predictDown(Math.min(C.pos()[1] - 0.05, who.h * 0.35));
    if (!P) return;
    // スパイクはネットの近く(3.6m より前)だけ。遠いときは、ふわっと返す
    if (kind === 'spike' && Math.abs(P.x) > 3.6) { kind = 'free'; const Q = C.predictDown(contactH(who, 'set')); if (Q) P = Q; }
    // 相手コートに入らない(アウトになる)球を、AIは見送ることがある
    const out = Math.abs(L.x) > VB.L + 0.1 || Math.abs(L.z) > VB.W + 0.1;
    const letGo = n === 1 && out && !who.human && (who.team === 0 ? V.R() < 0.9 : V.R() > V.sk.miss * 2);
    const react = who.human ? 0 : V.lastKind === 'spike' ? (who.team === 1 ? rr(0.22, 0.4) : rr(0.15, 0.3)) : 0.08;   // 強いスパイクは、動きだすまで少しおくれる
    V.plan = { who, kind, n, t: P.t, x: P.x, y: P.y, z: P.z, letGo, out, done: false, react: S.time + react };
    if (!letGo && !who.human && kind !== 'spike' && V.R() < 0.7) say(who, n === 1 ? 'mine' : kind === 'set' ? 'set' : 'mine');
    if (who.human) { V.tap = null; hint(kind === 'spike' ? '輪が重なる少し前にタップ!(スワイプでねらう)' : '輪が重なったらタップ!'); }
    else hint('');
    // 2本目のトスの前に、打つ人が「こっち!」
    if (kind === 'set') { const att = mem.find(a => a !== who); if (att && !att.human && V.R() < 0.6) setTimeout(() => V && say(att, 'call'), 350); }
  }
  // AIや、ねらいなしのときの打ち先
  function autoTarget(a, kind) {
    const s = side(a.team), opp = teamOf(1 - a.team), M = V.core.S.mode;
    if (kind === 'bump' || kind === 'bump2') {   // 1本目: トスを上げる人の所へ(1対1は自分の前)
      const mate = M === 1 ? a : teamOf(a.team).find(b => b !== a) || a;
      return { tx: s * 1.9, tz: Math.max(-2.2, Math.min(2.2, (M === 1 ? a.z : mate.z) * 0.4)), apex: rr(4.2, 4.8) };
    }
    if (kind === 'set') { const att = teamOf(a.team).find(b => b !== a) || a; return { tx: s * 1.1, tz: Math.max(-2.6, Math.min(2.6, att.z)), apex: contactH(att, 'spike') + rr(1.4, 1.9) }; }
    // 相手のいない所(相手から遠い点)
    let best = null, bs = -1;
    for (let i = 0; i < 24; i++) { const tx = -s * rr(1.2, VB.L - 0.6), tz = rr(-VB.W + 0.5, VB.W - 0.5); const d = Math.min(...opp.map(o => Math.hypot(o.x - tx, o.z - tz))); if (d > bs) { bs = d; best = [tx, tz]; } }
    if (kind === 'serve') return { tx: -s * rr(4, VB.L - 0.7), tz: rr(-VB.W + 0.8, VB.W - 0.8), apex: rr(3.6, 4.4) };
    if (kind === 'free') return { tx: -s * rr(4, VB.L - 1), tz: best[1], apex: rr(4.2, 5.2) };
    if (kind === 'tip') return { tx: -s * rr(1.2, 2.6), tz: best[1], apex: VB.NET + rr(0.6, 1.0) };
    return { tx: best[0], tz: best[1], T: 0.45 + Math.hypot(best[0], best[1]) * 0.02 };
  }
  // ねらいの誤差(うまさ q: 1=ぴったり)
  function withError(t, kind, q) {
    const E = { bump: 3.2, bump2: 3.2, set: 1.8, spike: 3.2, tip: 1.6, free: 3, serve: 3.6 }[kind] || 2.5, e = Math.pow(1 - q, 1.3) * E, a = V.R() * Math.PI * 2, r = e * Math.sqrt(V.R());
    const o = { ...t, tx: t.tx + Math.cos(a) * r, tz: t.tz + Math.sin(a) * r };
    if (o.apex != null) o.apex += (V.R() - 0.5) * e * 0.5;
    if (o.T != null) o.T *= 1 + (V.R() - 0.5) * (1 - q) * 0.6;
    return o;
  }
  // スパイクがネットにかからないように(うまい人ほど、ちょうどよく直せる)
  function clearNet(from, t, q) {
    const C = V.core; if (t.T == null) return t;
    for (let k = 0; k < 10; k++) { const v = C.launch(from, t.tx, t.tz, t); const d = -from[0] / v[0]; if (d <= 0) break; const y = from[1] + v[1] * d - 0.5 * G * d * d; if (y > VB.NET + VB.R + 0.12 * q) break; if (k > 1 && V.R() > 0.55 + q * 0.5) break; t = { ...t, T: t.T * 1.12 }; }
    return t;
  }
  function doHit(a, kind, q, aim) {
    const C = V.core, from = C.pos();
    let k2 = kind;
    if (kind === 'spike' && !a.human && V.R() > (a.team === 0 ? MATE.spike : V.sk.spike)) k2 = V.R() < 0.5 ? 'tip' : 'spike';
    let t = aim || autoTarget(a, k2 === 'bump2' ? 'bump' : k2);
    t = withError(t, k2, q);
    if (k2 === 'spike') t = clearNet(from, t, q);
    const ev = C.hit({ pid: a.idx + a.team * 10, team: a.team, kind: k2 === 'bump2' ? 'bump' : k2, from, tx: t.tx, tz: t.tz, apex: t.apex, T: t.T });
    V.lastTouch = a; V.lastKind = k2; V.lastQ = q; a.poseT = 0; a.pose = k2 === 'set' ? 'set' : k2 === 'spike' || k2 === 'tip' ? 'spikeHit' : 'bump'; a.poseHold = 0.35;
    audio?.play?.(k2 === 'spike' ? 'pop' : 'tap');
    handle(ev); planNext();
  }

  // ---- タップ・スワイプ ----
  function tapDown(d) {
    if (!V) return; const S = V.core.S;
    if (S.phase === 'over') return;
    if (V.serve && V.serve.human) { if (V.serve.state === 'hold') { V.serve.state = 'toss'; return; } if (V.serve.state === 'toss') V.tap = { t: d.t, x: d.x, y: d.y }; return; }
    if (V.plan && V.plan.who.human && !V.plan.done) { if (!V.tap) V.tap = { t: d.t }; if (V.plan.kind === 'spike' && V.plan.who.jumpT < 0) V.plan.who.jumpT = 0; }
  }
  function tapUp(d, dx, dy) {
    if (!V) return; const len = Math.hypot(dx, dy); if (len < 30) return;
    // 画面のスワイプ → 相手コートのどこか(カメラは自分のチームの後ろ。上=奥・右=画面の右)
    const s = 1, ux = dx / len, uy = dy / len, far = Math.min(1, len / 180);
    const tx = -s * (1.4 + (VB.L - 2.2) * (0.35 + 0.65 * Math.max(0, -uy) * far)), tz = -ux * (VB.W - 0.6);
    V.aim = { tx, tz: Math.max(-VB.W + 0.4, Math.min(VB.W - 0.4, tz)), soft: uy > 0.6 };
  }
  const qOf = d => { const a = Math.abs(d); return a < 0.07 ? 1 : Math.max(0, 1 - (a - 0.07) / 0.3); };
  const qWord = q => (q >= 0.95 ? 'Perfect!' : q >= 0.7 ? 'Good!' : q >= 0.35 ? 'OK' : 'Bad...');

  // ---- サーブ ----
  function setupServe() {
    const S = V.core.S, mem = teamOf(S.serveTeam), a = mem[S.serveIdx[S.serveTeam] % mem.length], s = side(a.team);
    V.serve = { a, human: a.human, state: a.human ? 'walk' : 'walk', t: 0, z: a.human ? 0 : rr(-2.5, 2.5) };
    V.serve.spot = [s * (VB.L + 1.1), V.serve.z];
    V.plan = null; V.tap = null; V.aim = null; V.lastTouch = null;
    hint(a.human ? 'タップでトス → 輪が重なったらタップ!(スワイプでねらう)' : '');
  }
  function stepServe(dt) {
    const sv = V.serve, a = sv.a, C = V.core, s = side(a.team);
    if (sv.state === 'walk') { if (Math.hypot(a.x - sv.spot[0], a.z - sv.spot[1]) < 0.25) { sv.state = a.human && !window.__vbAuto ? 'hold' : 'wait'; sv.t = 0; } return; }
    const hand = () => [a.x - s * 0.25, a.h * 0.95, a.z];
    if (sv.state === 'hold' || sv.state === 'wait') { V.ballAt = hand(); sv.t += dt; if (sv.state === 'wait' && sv.t > 0.9) sv.state = 'toss'; return; }
    if (sv.state === 'toss' && !sv.tossed) { const p = hand(); C.toss(p, 4.2); sv.tossed = true; sv.t0 = C.S.time; a.pose = 'toss'; a.poseHold = 0.6; sv.apexT = C.S.time + 4.2 / G; V.ballAt = null; return; }
    if (sv.tossed) {
      const now = C.S.time, ideal = sv.apexT;
      if (!sv.human || window.__vbAuto) { if (now >= ideal - 0.02) serveHit(a, rr(...V.sk.q), null); return; }
      if (V.tap) { const d = V.tap.t - ideal; if (d < -0.45) { V.tap = null; return; } if (now >= ideal || d >= 0) { const q = qOf(d); msg(qWord(q), 0.8); serveHit(a, q, V.aim); } return; }
      if (now > ideal + 0.4) { sv.tossed = false; sv.state = 'hold'; sv.t = 0; hint('もう一回! タップでトス'); }   // 打たずに落ちた → やり直し(反則にしない)
    }
  }
  function serveHit(a, q, aim) {
    const C = V.core, from = C.pos(); let t = aim ? { tx: aim.tx, tz: aim.tz, apex: aim.soft ? 4.6 : 3.6 } : autoTarget(a, 'serve');
    t = withError(t, 'serve', q);
    const ev = C.hit({ pid: a.idx + a.team * 10, team: a.team, kind: 'serve', from, tx: t.tx, tz: t.tz, apex: t.apex });
    a.pose = 'spikeHit'; a.poseHold = 0.4; a.poseT = 0; V.serve = null; V.lastTouch = a; V.lastKind = 'serve'; V.tap = null; V.aim = null; hint('');
    audio?.play?.('pop'); handle(ev); planNext();
  }

  // ---- 点が入った・試合のおわり ----
  function handle(ev) {
    for (const e of ev) {
      (V.log || (V.log = [])).push(e.type === 'hit' ? e.cmd.kind[0] + (e.cmd.team) : e.type === 'point' ? `P${e.team}:${e.why}` : e.type);
      if (e.type === 'net') { msg('Net!', 1); say(V.lastTouch && !V.lastTouch.human ? V.lastTouch : teamOf(1 - (V.lastTouch?.team ?? 0))[0], 'net'); V.plan = null; planNext(); }
      if (e.type === 'land') { V.landFx = { x: e.x, z: e.z, t: 0 }; audio?.play?.('tap'); }
      if (e.type === 'point') {
        const S = V.core.S, mine = e.team === 0; drawScore(); V.plan = null; V.tap = null; hint('');
        const why = e.why === 'out' ? 'Out!' : e.why === 'four' ? 'Four touches!' : '';
        msg(mine ? `${why || 'Point!'}` : `${why || 'Point...'}`, 1.4);
        const mateA = teamOf(0).find(a => !a.human), oppA = teamOf(1)[0];
        if (mine) { if (mateA) say(mateA, 'nice'); else if (oppA) say(oppA, 'sorry'); } else if (mateA) say(mateA, e.why === 'out' && V.lastTouch?.team === 0 ? 'sorry' : 'sorry');
        for (const a of V.actors) { a.pose = a.team === e.team ? 'cheer' : 'sad'; a.poseHold = 1.6; a.poseT = 0; }
        // 点数を英語で(サーブする側の点を先に)
        if (S.phase !== 'over') setTimeout(() => { if (!V) return; const s = V.core.S, a = s.score[s.serveTeam], b = s.score[1 - s.serveTeam]; speak(a === b ? `${num(a)} all` : `${num(a)}, ${num(b)}`); }, 1500);
        V.waitT = 2.6;
      }
      if (e.type === 'over') { V.overT = 2.2; }
    }
  }
  function finish() {
    const S = V.core.S, win = S.winner === 0;
    const coin = win ? (V.level === 'hard' ? 40 : V.level === 'easy' ? 15 : 25) : 5;
    let st = { d: '', n: 0 }; try { st = JSON.parse(localStorage.getItem('town:volley:coin')) || st; } catch (e) { } const dk = new Date().toDateString(); if (st.d !== dk) st = { d: dk, n: 0 };
    const give = st.n < 5 ? coin : 0; if (give) { st.n++; try { localStorage.setItem('town:volley:coin', JSON.stringify(st)); } catch (e) { } try { wallet?.add?.(give, 'volley'); } catch (e) { } }
    speak(win ? 'You win! Great game!' : 'Good game! Let\'s play again!');
    const sc = S.score.slice(), mode = V.mode, level = V.level, opps = V.actors.filter(a => a.team === 1).map(a => a.p), mates = V.actors.filter(a => a.team === 0 && !a.human).map(a => a.p);
    end(false);
    hud?.dialog?.({ name: '🏐 ビーチバレー', text: `${win ? '勝ち! 🎉 You win!' : '負け… Good game!'}\n${sc[0]} - ${sc[1]}${give ? `\n🪙 +${give}` : ''}`, choices: [{ label: 'もう一回!', fn: () => setTimeout(() => V || start({ mode, level, mates, opps, court: places.court() }), 0) }, { label: 'おわる', fn: () => { } }] });
  }

  // ---- 毎コマ ----
  function update(dt) {
    if (!V) return;
    const C = V.core, S = C.S; dt = Math.min(dt, 0.05);
    if (V.overT != null) { V.overT -= dt; stepActors(dt); drawBall(dt); if (V.overT <= 0) finish(); return; }
    handle(C.step(dt));
    if (!V) return;
    if (S.phase === 'dead') { V.waitT -= dt; if (V.waitT <= 0) { C.nextServe(); setupServe(); } }
    else if (S.phase === 'serve') { if (!V.serve) { V.waitT -= dt; if (V.waitT <= 0) setupServe(); } else stepServe(dt); }
    else if (S.phase === 'live') stepPlay(dt);
    stepActors(dt); drawBall(dt);
  }
  function stepPlay() {
    const P = V.plan, C = V.core, now = C.S.time; if (!P || P.done) return;
    if (P.letGo) { if (now > P.t) { P.done = true; say(P.who, 'out'); } return; }
    const a = P.who, s = side(a.team);
    // 打つ位置(ボールが体の少し前に来る所)にいるか
    const near = () => Math.hypot(a.x - (P.x + s * 0.3), a.z - P.z) < (a.human ? 1.25 : 1.0);
    if (!a.human || window.__vbAuto) {
      if (now >= P.t) { P.done = true; if (!near()) (V.log || (V.log = [])).push('far:' + a.name + ':' + Math.hypot(a.x - (P.x + s * 0.3), a.z - P.z).toFixed(1)); const sk = a.team === 0 ? MATE : V.sk, dig = V.lastKind !== 'spike' || V.R() < sk.dig + (1 - (V.lastQ ?? 1)) * 0.6; if (near() && dig && V.R() > sk.miss) doHit(a, P.kind, rr(...(a.team === 0 ? MATE.q : V.sk.q)), null); else if (V.R() < 0.6) setTimeout(() => V && say(a, 'sorry'), 600); }
      return;
    }
    // 自分: タップのタイミングでうまさが決まる。スパイクは、ジャンプのために 0.45 秒早く
    const ideal = P.kind === 'spike' ? P.t - 0.45 : P.t;
    if (V.tap) {
      const d = V.tap.t - ideal;
      if (d < -0.5) { V.tap = null; return; }   // 早すぎ(もう一回タップできる)
      if (P.kind === 'spike' ? now >= P.t : (now >= P.t || d >= 0)) {
        P.done = true;
        if (!near()) { msg('とどかない!', 0.9); return; }
        const q = qOf(d); msg(qWord(q), 0.8);
        let aim = null;
        if ((P.kind === 'spike' || P.kind === 'free') && V.aim) aim = V.aim.soft ? { tx: V.aim.tx * 0.45 + side(a.team) * -0.6, tz: V.aim.tz, apex: VB.NET + 0.9 } : P.kind === 'spike' ? { tx: V.aim.tx, tz: V.aim.tz, T: 0.45 + Math.hypot(V.aim.tx, V.aim.tz) * 0.02 } : { tx: V.aim.tx, tz: V.aim.tz, apex: 4.6 };
        doHit(a, P.kind === 'spike' && V.aim?.soft ? 'tip' : P.kind, q, aim);
      }
      return;
    }
    // タップしないまま: スパイクは、おくれたら「とりあえず返す」/ ほかは 0.3 秒すぎたら空ぶり
    if (P.kind === 'spike' && now >= P.t) { P.done = true; if (near()) { msg('おしい! ふわっと返した', 0.9); doHit(a, 'free', 0.45, null); } return; }
    if (now > P.t + 0.3) { P.done = true; msg('Miss...', 0.9); }
  }
  // 人の動き(行く所へ走る・向き・ジャンプ・ポーズ)
  function stepActors(dt) {
    const C = V.core, S = C.S, P = V.plan, bp = S.seg ? C.pos() : V.ballAt;
    for (const a of V.actors) {
      let tx, tz, face = netFace(a.team);
      const s = side(a.team);
      if (V.serve && V.serve.a === a) { [tx, tz] = V.serve.spot; }
      else if (P && !P.done && !P.letGo && P.who === a) { if (S.time < P.react) { tx = a.x; tz = a.z; } else { tx = P.x + s * 0.3; tz = P.z; } }
      else if (S.phase === 'live' && P && !P.done && P.who.team === a.team && S.mode === 2) {   // 仲間が取るとき: 次にさわる所の近くへ
        if (P.kind === 'bump' || P.kind === 'bump2') [tx, tz] = [s * 1.6, Math.max(-2, Math.min(2, P.z * 0.4 + (a.idx === 0 ? -0.6 : 0.6)))]; else if (P.kind === 'set') [tx, tz] = [s * 2.6, a.idx === 0 ? -1.5 : 1.5]; else [tx, tz] = homeOf(a);
      }
      else if (S.phase === 'serve' && V.serve) {   // サーブを待つ: 受ける側は後ろ・打つ側の仲間は前
        const [hx, hz] = homeOf(a); tx = a.team === V.serve.a.team ? s * 1.8 : s * 5.2; tz = S.mode === 1 ? 0 : hz;
        if (a.team === V.serve.a.team && S.mode === 1) [tx, tz] = [hx, hz];
      }
      else [tx, tz] = homeOf(a);
      const dx = tx - a.x, dz = tz - a.z, d = Math.hypot(dx, dz);
      const want = d > 0.08 ? Math.min(a.sp, d * 5) : 0;
      a.speed += (want - a.speed) * Math.min(1, dt * 10);
      if (d > 0.02) { const st = Math.min(d, a.speed * dt); a.x += dx / d * st; a.z += dz / d * st; }
      const runF = d > 1.2 && a.speed > 1.5; let ry = runF ? Math.atan2(dx, dz) : face;
      if (!runF && bp) { const bx = bp[0] - a.x, bz = bp[2] - a.z; if (Math.hypot(bx, bz) > 0.4) ry = Math.atan2(bx, bz); }   // ボールの方を向く
      a.ry += Math.atan2(Math.sin(ry - a.ry), Math.cos(ry - a.ry)) * Math.min(1, dt * 10);
      // ジャンプ(スパイク): 自分はタップしたとき・AI は打つ 0.45 秒前
      if (P && !P.done && P.who === a && P.kind === 'spike' && (!a.human || window.__vbAuto) && a.jumpT < 0 && S.time >= P.t - 0.45) a.jumpT = 0;
      if (a.jumpT >= 0) { a.jumpT += dt; const T = 0.9, t = a.jumpT; a.y = Math.max(0, 4 * 0.62 * (t / T) * (1 - t / T)); if (t < 0.45) { a.pose = 'spikeBack'; a.poseHold = 0.2; } if (t >= T) { a.jumpT = -1; a.y = 0; } }
      // ポーズ: 打つ前は、打ち方の形を早めに作っておく
      let want2 = a.pose;
      if (a.poseHold > 0) a.poseHold -= dt; else { want2 = 'ready'; if (P && !P.done && P.who === a && P.t - S.time < 0.5 && P.t - S.time > -0.1 && P.kind !== 'spike') want2 = P.kind === 'set' ? 'set' : 'bump'; a.pose = want2; }
      const moving = a.speed > 1.2;
      const kTarget = moving && want2 === 'ready' ? 0 : want2 === 'ready' ? 0.75 : 1;
      if (a.ovlName !== want2) { a.ovlName = want2; a.poseK = Math.min(a.poseK, 0.3); }
      a.poseK += (kTarget - a.poseK) * Math.min(1, dt * (want2 === 'spikeHit' || want2 === 'bump' ? 18 : 8));
      a.ch.ovl = POSE[want2] ? { ...POSE[want2], k: a.poseK } : null;
      // 体を置く
      const [wx, wz] = W(a.x, a.z), y = a.y - (a.ch.legDrop || 0);
      if (a.human) { me.x = wx; me.z = wz; me.ry = a.ry; me.speed = a.speed; V.meY = y; }
      else { a.ch.root.position.set(wx, y, wz); a.ch.root.rotation.y = a.ry; a.ch.update(dt, a.speed); }
      if (bp) { const [bx, bz] = W(bp[0], bp[2]); (a.lk || (a.lk = new THREE.Vector3())).set(bx, bp[1], bz); a.ch.lookAt = a.lk; }
    }
  }
  // ボール・影・輪
  function drawBall(dt) {
    const C = V.core, S = C.S, O = V.objs; let bp = S.seg ? C.pos() : V.ballAt;
    if (!bp && V.landFx) { const f = V.landFx; f.t += dt; bp = [f.x, VB.R, f.z]; }   // 落ちたボールは、その場に残す
    O.ball.visible = O.shadow.visible = !!bp;
    if (bp) { const [x, z] = W(bp[0], bp[2]); O.ball.position.set(x, bp[1], z); O.ball.rotation.x += dt * 6; O.ball.rotation.z += dt * 3; O.shadow.position.set(x, 0.02, z); const k = Math.max(0.4, 1 - bp[1] / 8); O.shadow.scale.setScalar(k * 1.2); O.shadow.material.opacity = 0.28 * k; }
    // 自分が打つ球: 落ちる所の印と、小さくなる輪
    const P = V.plan, mine = P && !P.done && P.who.human && !P.letGo, sv = V.serve && V.serve.human && V.serve.tossed;
    O.mark.visible = !!mine; if (mine) { const [x, z] = W(P.x, P.z); O.mark.position.set(x, 0.03, z); }
    let rem = null; if (mine) rem = (P.kind === 'spike' ? P.t - 0.45 : P.t) - S.time; else if (sv) rem = V.serve.apexT - S.time;
    const show = rem != null && rem < 1.3 && rem > -0.35 && bp;
    O.ringT.visible = O.ringS.visible = !!show;
    if (show && V.cam) { for (const r of [O.ringT, O.ringS]) { r.position.copy(O.ball.position); r.lookAt(V.cam.pos[0], V.cam.pos[1], V.cam.pos[2]); }
      const k = Math.max(0, rem); O.ringS.scale.setScalar(0.34 + k * 1.6); O.ringS.material.color.setHex(Math.abs(rem) < 0.07 ? 0x55e07a : 0xff6f9c); }
    // ねらい(スワイプした先)
    O.aim.visible = !!V.aim && (mine || sv); if (O.aim.visible) { const [x, z] = W(V.aim.tx, V.aim.tz); O.aim.position.set(x, 0.03, z); }
  }
  // カメラ: 自分のチームの後ろから、ネットの向こうまで見えるように
  function cam(dt) {
    if (!V) return null; const C = V.core, bp = C.S.seg ? C.pos() : V.ballAt, bz = bp ? bp[2] : 0, bx = bp ? bp[0] : 0;
    const hm = V.actors.find(a => a.human), back = hm ? Math.max(0, hm.x - 6) : 0;   // 自分が後ろ(サーブ)にいるときは、少し引いて高く
    const want = { pos: [V.cx + VB.L + 5.0 + Math.max(Math.max(0, bx - 4) * 0.4, back * 0.8), 4.6 + back * 0.5, V.cz + bz * 0.35], look: [V.cx - 2.0 + Math.max(0, bx) * 0.25, 0.9, V.cz + bz * 0.3] };
    if (!V.cam) V.cam = { pos: want.pos.slice(), look: want.look.slice() };
    const k = Math.min(1, dt * 3); for (const key of ['pos', 'look']) for (let i = 0; i < 3; i++) V.cam[key][i] += (want[key][i] - V.cam[key][i]) * k;
    return V.cam;
  }
  return {
    get active() { return !!V; }, start, quit, update, cam, meY: () => (V ? V.meY || 0 : 0),
    setScore: (a, b) => { if (V) { V.core.S.score = [a, b]; drawScore(); } },   // 確認用
    debug: () => V && { act: V.actors.map(a => { const [x, z] = W(a.x, a.z); return { n: a.name, x, z, ry: a.ry, pose: a.ovlName, k: +a.poseK.toFixed(2), h: a.h, y: a.y }; }), log: (V.log || []).join(' '), S: V.core.S, plan: V.plan && { kind: V.plan.kind, who: V.plan.who.name, t: V.plan.t }, serve: V.serve && V.serve.state, sh: !!(V.serve && V.serve.human), apexT: V.serve && V.serve.apexT, human: !!(V.plan && V.plan.who.human && !V.plan.done) },
  };
}
