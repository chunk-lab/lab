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
import { canvasTexture } from './kit.js';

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
  return { S, pos, vel, predictDown, landT, netCross, launch, hit, toss, step, point, nextServe, C_pos_y: () => (S.seg ? pos()[1] : 0) };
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
const BLKP = { easy: 0.2, normal: 0.4, hard: 0.6 }, READ = { easy: 0.3, normal: 0.6, hard: 1.0 };   // 相手がブロックに跳ぶ割合 / 私のくせを読む強さ
const MATE = { q: [0.75, 1.0], sp: 5.4, miss: 0.04, spike: 0.8, dig: 0.6 };

export function createVolley({ scene, root, me, camera, places, audio, wallet, hud, onEnd }) {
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
.vb-hint{position:absolute;bottom:150px;left:10px;right:130px;text-align:left;font-weight:800;color:#fff;text-shadow:0 1px 4px rgba(0,0,0,.6);pointer-events:none;font-size:14px;line-height:1.35}
.vb-quit{position:absolute;left:12px;bottom:18px;border:0;border-radius:20px;background:#fff;padding:9px 16px;font:inherit;font-weight:800;color:#4a3c66;box-shadow:0 2px 6px rgba(0,0,0,.2)}
.vb-stick{position:absolute;width:96px;height:96px;margin:-48px 0 0 -48px;border-radius:50%;background:rgba(255,255,255,.25);border:2px solid rgba(255,255,255,.7);pointer-events:none;display:none}
.vb-stick b{position:absolute;left:50%;top:50%;width:44px;height:44px;margin:-22px 0 0 -22px;border-radius:50%;background:rgba(255,255,255,.85)}
.vb-tapfx{position:absolute;width:34px;height:34px;margin:-17px 0 0 -17px;border:3px solid #fff;border-radius:50%;pointer-events:none;animation:vbfx .45s forwards}@keyframes vbfx{to{transform:scale(1.8);opacity:0}}`;
  document.head.appendChild(css);
  const speak = en => { try { const u = new SpeechSynthesisUtterance(en); u.lang = 'en-US'; u.rate = 0.95; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) { } };
  const rng = seed => { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };
  const rr = (a, b) => a + V.R() * (b - a), pick = a => a[Math.floor(V.R() * a.length)];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  // ---- 見た目(コートはビーチに置いてある。ボール・影・輪は試合のときだけ作る) ----
  function ballTex() { const cols = ['#ffd23f', '#2f7fd8', '#ffffff']; return canvasTexture(256, 128, x => { for (let i = 0; i < 6; i++) { x.fillStyle = cols[i % 3]; x.fillRect(i * 256 / 6, 0, 256 / 6 + 1, 128); } }); }
  function makeObjs() {
    const o = {}, flat = (g, c, op) => { const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: op, depthWrite: false })); m.rotation.x = -Math.PI / 2; return m; };
    o.ball = new THREE.Mesh(new THREE.SphereGeometry(VB.R * 1.4, 20, 14), new THREE.MeshStandardMaterial({ map: ballTex(), roughness: 0.5 })); o.ball.castShadow = true;
    o.shadow = flat(new THREE.CircleGeometry(VB.R * 1.1, 20), 0x000000, 0.25);
    o.mark = flat(new THREE.RingGeometry(0.45, 0.6, 32), 0xff6f9c, 0.85);     // 自分がさわる所(ボールが来る所)
    o.go = flat(new THREE.RingGeometry(0.22, 0.32, 24), 0xffffff, 0.9);       // タップで向かう所
    o.blk = flat(new THREE.RingGeometry(0.4, 0.58, 32), 0xff5a5a, 0.9);   // ブロックに入る所(相手アタッカーの正面)
    o.aim = flat(new THREE.RingGeometry(0.5, 0.75, 32), 0xffe14d, 0.95);      // ねらう所(相手コート)
    const ringM = (c, op) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: op, depthWrite: false, depthTest: false, side: THREE.DoubleSide });
    o.ringT = new THREE.Mesh(new THREE.RingGeometry(0.3, 0.36, 40), ringM(0xffffff, 0.95)); o.ringT.renderOrder = 10;   // 合わせる輪(ボールのまわり)
    o.ringS = new THREE.Mesh(new THREE.RingGeometry(0.93, 1.0, 48), ringM(0xff6f9c, 0.95)); o.ringS.renderOrder = 11;  // 小さくなる輪
    for (const k of Object.keys(o)) { o[k].visible = false; scene.add(o[k]); }
    return o;
  }

  // ---- 画面: 地面をタップ=そこへ走る(相手コートをタップ=ねらう) / 右下のボタン=打つ(レシーブ・トス・ジャンプ・ブロック・サーブ) ----
  function makeHud(names) {
    const h = document.createElement('div'); h.className = 'vb-hud';
    h.innerHTML = `<div class="vb-score"><small>${names[0]}</small><span class="sv" data-s="0"></span><b data-sc="0">0</b><span>-</span><b data-sc="1">0</b><span class="sv" data-s="1"></span><small>${names[1]}</small></div>
<div class="vb-say"><span></span><small></small></div><div class="vb-msg"></div><div class="vb-hint"></div><button class="vb-quit">✕ やめる</button>`;
    root.appendChild(h);
    const ptr = new Map();   // 指ごとの状態(長押ししながら、べつの指でねらえる)
    h.addEventListener('pointerdown', e => {
      if (e.target.closest('.vb-quit') || !V) return; e.preventDefault();
      const p = courtAt(e.clientX, e.clientY), opp = !!p && p[0] < -0.3 && Math.abs(p[0]) <= VB.L + 1.5 && Math.abs(p[1]) <= VB.W + 1.5, c = ballCtx();
      if (c && (c === 'block' || !opp)) { const d = { id: e.pointerId, x: e.clientX, y: e.clientY, ball: true }; ballDown(d); if (d.ball) ptr.set(e.pointerId, d); return; }   // ブロックはどこでも / ほかは相手コート以外をおすと「ジャンプ・たたく」
      if (opp) groundTap(e.clientX, e.clientY);   // 相手コート=ねらう所(長押しの前でも、あとでも)
    });
    h.addEventListener('pointermove', e => { const d = ptr.get(e.pointerId); if (d && d.c === 'block' && V) V.blockLive = dirOf(e.clientX - d.x, e.clientY - d.y); });   // ブロック・ダイレクト: 指をすべらせている向き(いま)
    const up = e => { const d = ptr.get(e.pointerId); if (!d) return; ptr.delete(e.pointerId); ballUp(d, e.clientX - d.x, e.clientY - d.y); };
    h.addEventListener('pointerup', up); h.addEventListener('pointercancel', up);
    h.querySelector('.vb-quit').onclick = () => quit();
    return h;
  }
  function tapFx(x, y) { if (!V) return; const r = V.hud.getBoundingClientRect(), f = document.createElement('div'); f.className = 'vb-tapfx'; f.style.left = (x - r.left) + 'px'; f.style.top = (y - r.top) + 'px'; V.hud.appendChild(f); setTimeout(() => f.remove(), 500); }
  function say(actor, key) { if (!V || !actor) return; const [en, ja] = pick(SAY[key]); const el = V.hud.querySelector('.vb-say'); el.firstElementChild.textContent = `${actor.name}「${en}」`; el.lastElementChild.textContent = ja; el.style.opacity = 1; clearTimeout(V.sayT); V.sayT = setTimeout(() => { el.style.opacity = 0; }, 1600); if (!actor.human) speak(en); }
  function msg(t, sec = 1.3) { if (!V) return; const el = V.hud.querySelector('.vb-msg'); el.textContent = t; el.style.opacity = 1; clearTimeout(V.msgT); V.msgT = setTimeout(() => { el.style.opacity = 0; }, sec * 1000); }
  function hint(t) { if (V && V.hintNow !== t) { V.hintNow = t; V.hud.querySelector('.vb-hint').textContent = t || ''; } }
  function drawScore() { const S = V.core.S; for (const i of [0, 1]) { V.hud.querySelector(`[data-sc="${i}"]`).textContent = S.score[i]; V.hud.querySelector(`[data-s="${i}"]`).style.visibility = S.serveTeam === i ? 'visible' : 'hidden'; } }

  // ---- コートの座標 ⇔ 世界の座標 ----
  const W = (x, z) => [V.cx + x, V.cz + z];
  const netFace = team => (team === 0 ? -Math.PI / 2 : Math.PI / 2);   // ネットの方を向く向き
  const side = team => (team === 0 ? 1 : -1);
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), gp = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), hitP = new THREE.Vector3();
  function courtAt(cx, cy) {   // 画面の点 → コートの座標(地面)
    const r = root.getBoundingClientRect(); ndc.set((cx - r.left) / r.width * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera); if (!ray.ray.intersectPlane(gp, hitP)) return null; return [hitP.x - V.cx, hitP.z - V.cz];
  }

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
  function start({ mode = 2, level = 'normal', mates = [], opps = [], court, to = 5 }) {
    if (V) return false;
    V = { mode, level, to, sk: SKILL[level] || SKILL.normal, cx: court[0], cz: court[1], R: rng((Date.now() & 0xffffff) + 7), core: createVolleyCore({ mode, to }), actors: [], plan: null, press: null, aim: null, goTo: null, waitT: 1.2, cam: null, landFx: null, ts: 1 };
    const A = [actor(null, 0, 0, true), ...mates.slice(0, mode - 1).map((p, i) => actor(p, 0, i + 1, false)), ...opps.slice(0, mode).map((p, i) => actor(p, 1, i, false))];
    V.actors = A; V.me = A[0];
    for (const a of A) { if (!a.human) { a.save = { pos: a.ch.root.position.clone(), ry: a.ch.root.rotation.y, pose: a.ch.pose, lieKind: a.ch.lieKind, seatH: a.ch.seatH, vis: a.ch.root.visible }; a.p.volley = true; a.ch.pose = null; a.ch.root.visible = true; }
      a.sp = a.team === 0 ? (a.human ? 6.2 : MATE.sp) : V.sk.sp; const [x, z] = homeOf(a); place(a, x, z); }
    V.objs = makeObjs();
    const tn = t => A.filter(a => a.team === t).map(a => a.name).join('・');
    V.hud = makeHud([tn(0), tn(1)]); root.classList.add('vb-on');
    drawScore(); msg(`${mode}対${mode}  ${to}点先取!`, 1.8);
    audio?.play?.('open');
    return true;
  }
  function quit() { if (!V) return; end(true); }
  function end(quitted) {
    const S = V.core.S, win = S.winner === 0;
    for (const a of V.actors) { if (a.ch.clearOverlay) a.ch.clearOverlay(); else a.ch.ovl = null; a.ch.lookAt = null;
      if (!a.human) { const s = a.save; a.ch.root.position.copy(s.pos); a.ch.root.rotation.y = s.ry; a.ch.pose = s.pose; a.ch.lieKind = s.lieKind; a.ch.seatH = s.seatH; a.ch.root.visible = s.vis; a.p.volley = false; } }
    me.ch.root.position.y = 0;
    for (const o of Object.values(V.objs)) { scene.remove(o); o.geometry?.dispose(); o.material?.map?.dispose(); o.material?.dispose(); }
    V.hud.remove(); root.classList.remove('vb-on'); clearTimeout(V.sayT); clearTimeout(V.msgT);
    const res = { quit: quitted, win, score: S.score.slice(), mode: V.mode, level: V.level, opps: V.actors.filter(a => a.team === 1).map(a => a.name) };
    V = null; onEnd?.(res);
  }

  // ---- だれが次にさわるか・どこで・どう打つか ----
  function contactH(a, kind) { return kind === 'bump' || kind === 'bump2' ? a.h * 0.45 : kind === 'set' ? a.h * 1.12 : kind === 'spike' ? a.h * 1.25 + 0.55 : a.h * 1.1; }
  function teamOf(t) { return V.actors.filter(a => a.team === t); }
  // 私の打ち方のくせ(直近): 同じ打ち方・同じコースがつづくと、相手が読んで対応する
  const habit = kind => { const h = (V.hist || []).slice(-3); return h.length < 2 ? 0 : h.filter(x => x.k === kind).length / h.length; };
  const expectZ = () => { const h = (V.hist || []).slice(-3); return h.length ? h.reduce((s, x) => s + x.z, 0) / h.length : 0; };
  function planNext() {
    const C = V.core, S = C.S; V.plan = null; V.press = null;
    if (S.phase !== 'live' || !S.seg) return;
    // ボールが落ちる側のチームが、次にさわる
    const L = C.landT(); if (!L) return;
    const nc = C.netCross(), crossing = nc && nc.t > S.time && nc.y > VB.NET;
    const team = L.x > 0 ? 0 : 1;
    if (crossing && S.lastTeam === team) return;
    const n = S.lastTeam === team ? S.touches + 1 : 1;
    if (n > 3) return;
    const mem = teamOf(team), M = S.mode;
    let kind = n === 1 ? 'bump' : (M === 1 || n === 3) ? 'spike' : 'set';
    // さわる人: 1本目=近い人 / 2本目=1本目でない人 / 3本目=2本目でない人(1対1は同じ人)
    let who;
    if (M === 1) who = mem[0];
    else if (n === 1) { let best = 1e9; for (const a of mem) { const P = C.predictDown(contactH(a, 'bump')) || L, d = Math.hypot(P.x - a.x, P.z - a.z) + (a.human ? -0.4 : 0); if (d < best) { best = d; who = a; } } }
    else who = mem.find(a => a !== V.lastTouch) || mem[0];
    let P = C.predictDown(contactH(who, kind));
    if (!P && kind === 'spike') { kind = 'free'; P = C.predictDown(contactH(who, 'bump')); }
    if (!P && kind === 'set') { kind = 'bump2'; P = C.predictDown(contactH(who, 'bump')); }
    if (!P) P = C.predictDown(Math.min(C.pos()[1] - 0.05, who.h * 0.35));
    if (!P) return;
    // スパイクはネットの近く(3.6m より前)だけ。遠いときは、ふわっと返す
    if (kind === 'spike' && Math.abs(P.x) > 3.6) { kind = 'free'; const Q = C.predictDown(contactH(who, 'set')); if (Q) P = Q; }
    const out = Math.abs(L.x) > VB.L + 0.1 || Math.abs(L.z) > VB.W + 0.1;
    const letGo = n === 1 && out && !who.human && (who.team === 0 ? V.R() < 0.9 : V.R() > V.sk.miss * 2);
    const rd = READ[V.level] || 0.6, react = who.human ? 0 : V.lastKind === 'tip' && who.team === 1 ? Math.max(0.1, rr(0.35, 0.5) - 0.3 * habit('tip') * rd) : V.lastHow === 'quick' && who.team === 1 ? rr(0.3, 0.45) : V.lastKind === 'spike' ? (who.team === 1 ? rr(0.22, 0.4) : rr(0.15, 0.3)) : 0.08;   // 強いスパイクは、動きだすまで少しおくれる
    V.plan = { who, kind, n, t: P.t, x: P.x, y: P.y, z: P.z, letGo, out, done: false, react: S.time + react, team };
    if (!letGo && !who.human && kind !== 'spike' && V.R() < 0.7) say(who, n === 1 ? 'mine' : kind === 'set' ? 'set' : 'mine');
    if (kind === 'set') { const att = mem.find(a => a !== who); if (att && !att.human && V.R() < 0.6) setTimeout(() => V && say(att, 'call'), 350); }
    V.setSpot = null;
    if (team === 0 && n === 1) V.aimDone = false;   // 自分のチームの攻めがはじまる: ねらいを決めるまで、上からの視点
    // 相手のアタック: ネットの前にいればブロックできる
    V.blockAt = null;
    if (team === 1 && kind === 'spike') V.oppSpike = { t: P.t, z: P.z }; else V.oppSpike = null;
    // 自分のアタック: 相手がブロックに跳ぶかどうか(私が強打ばかりだと、読まれて跳んでくる)
    V.oppBlock = null;
    if (team === 0 && kind === 'spike') { const opp = teamOf(1), pg = (BLKP[V.level] || 0.4) * (M === 1 ? 0.5 : 1) + 0.35 * habit('spike') * (READ[V.level] || 0.6);
      if (V.R() < pg) { const bl = opp.reduce((b, o) => (Math.abs(o.z - P.z) < Math.abs(b.z - P.z) ? o : b), opp[0]); V.oppBlock = { a: bl, z: P.z, jumpAt: P.t - 0.05 }; } }
  }
  // AIや、ねらいなしのときの打ち先
  const dHab = () => { const h = (V.dAtt || []).slice(-3); return h.length < 2 ? 0 : h.filter(Boolean).length / h.length; };   // 私が早跳び(ダイレクト)をねらう くせ
  function autoTarget(a, kind) {
    const s = side(a.team), opp = teamOf(1 - a.team), M = V.core.S.mode, H = V.me;
    if (kind === 'bump' || kind === 'bump2') {   // 1本目: トスを上げる人の所へ(1対1は、自分が向かっている所の前。自分で打ちたい所へ動けばそこへ上がる)
      if (M === 1 && a.human) { const g = V.setSpot || [1.6, a.z]; return { tx: g[0], tz: g[1], apex: rr(4.4, 4.9) }; }
      const mate = M === 1 ? a : teamOf(a.team).find(b => b !== a) || a;
      return { tx: s * (1.9 + (a.team === 1 ? 1.2 * dHab() * (READ[V.level] || 0.6) : 0)), tz: clamp((M === 1 ? a.z : mate.z) * 0.4, -2.2, 2.2), apex: rr(4.2, 4.8) };
    }
    if (kind === 'set') {   // トス: 打つ人の所へ。自分が打つときは、自分が向かっている所(ネットの近く)へ上げる
      const att = teamOf(a.team).find(b => b !== a) || a;
      if (att.human) { const g = V.setSpot || [1.3, att.z]; return { tx: g[0], tz: g[1], apex: contactH(att, 'spike') + rr(1.6, 2.0) }; }
      return { tx: s * (1.1 + (a.team === 1 ? 1.5 * dHab() * (READ[V.level] || 0.6) : 0)), tz: clamp(att.z, -2.6, 2.6), apex: contactH(att, 'spike') + rr(1.4, 1.9) };
    }
    let best = null, bs = -1;
    if (a.team === 1 && V.R() < 0.45) { best = [-s * rr(1.2, VB.L - 0.6), rr(-VB.W + 0.5, VB.W - 0.5)]; return kind === 'free' ? { tx: -s * rr(4, VB.L - 1), tz: best[1], apex: rr(4.2, 5.2) } : kind === 'tip' ? { tx: -s * rr(1.2, 2.6), tz: best[1], apex: VB.NET + rr(0.6, 1.0) } : kind === 'serve' ? { tx: -s * rr(4, VB.L - 0.7), tz: best[1], apex: rr(3.6, 4.4) } : { tx: best[0], tz: best[1], T: 0.45 + Math.hypot(best[0], best[1]) * 0.02 }; }   // 相手は、ときどき適当にも打つ(ブロックが当たるように)
    for (let i = 0; i < 24; i++) { const tx = -s * rr(1.2, VB.L - 0.6), tz = rr(-VB.W + 0.5, VB.W - 0.5); const d = Math.min(...opp.map(o => Math.hypot(o.x - tx, o.z - tz))); if (d > bs) { bs = d; best = [tx, tz]; } }
    if (kind === 'serve') return { tx: -s * rr(4, VB.L - 0.7), tz: rr(-VB.W + 0.8, VB.W - 0.8), apex: rr(3.6, 4.4) };
    if (kind === 'free') return { tx: -s * rr(4, VB.L - 1), tz: best[1], apex: rr(4.2, 5.2) };
    if (kind === 'tip') return { tx: -s * rr(1.2, 2.6), tz: best[1], apex: VB.NET + rr(0.6, 1.0) };
    void H;
    return { tx: best[0], tz: best[1], T: 0.45 + Math.hypot(best[0], best[1]) * 0.02 };
  }
  function withError(t, kind, q) {
    const E = { bump: 3.2, bump2: 3.2, set: 1.8, spike: 3.2, tip: 1.6, free: 3, serve: 3.6 }[kind] || 2.5, e = Math.pow(1 - q, 1.3) * E, a = V.R() * Math.PI * 2, r = e * Math.sqrt(V.R());
    const o = { ...t, tx: t.tx + Math.cos(a) * r, tz: t.tz + Math.sin(a) * r };
    if (o.apex != null) o.apex += (V.R() - 0.5) * e * 0.5;
    if (o.T != null) o.T *= 1 + (V.R() - 0.5) * (1 - q) * 0.6;
    return o;
  }
  function clearNet(from, t, q) {
    const C = V.core; if (t.T == null) return t;
    for (let k = 0; k < 10; k++) { const v = C.launch(from, t.tx, t.tz, t); const d = -from[0] / v[0]; if (d <= 0) break; const y = from[1] + v[1] * d - 0.5 * G * d * d; if (y > VB.NET + VB.R + 0.12 * q) break; if (k > 1 && V.R() > 0.55 + q * 0.5) break; t = { ...t, T: t.T * 1.12 }; }
    return t;
  }
  function doHit(a, kind, q, aim) {
    const C = V.core, from = C.pos();
    let k2 = kind;
    if (kind === 'spike' && !a.human && V.R() > (a.team === 0 ? MATE.spike : V.sk.spike)) k2 = V.R() < 0.5 ? 'tip' : 'spike';
    if (kind === 'spike' && aim && aim.how === 'tip') k2 = 'tip';
    let t = aim ? (k2 === 'tip' ? { tx: Math.max(aim.tx * 0.45, -3), tz: aim.tz, apex: VB.NET + 0.85 } : k2 === 'spike' ? (aim.how === 'quick' ? { tx: Math.max(aim.tx, -4.5), tz: aim.tz, T: 0.36 } : { tx: aim.tx, tz: aim.tz, T: (0.62 - 0.22 * (aim.pow ?? 0.5)) + Math.hypot(aim.tx, aim.tz) * 0.015 }) : k2 === 'serve' ? { tx: aim.tx, tz: aim.tz, apex: 3.9 } : { tx: aim.tx, tz: aim.tz, apex: 4.6 }) : autoTarget(a, k2);
    t = withError(t, k2, q);
    if (k2 === 'spike' && a.team === 1 && t.T != null) t = { ...t, T: t.T * 1.3 };   // 相手のスパイクは少しゆっくり
    if (k2 === 'spike') t = clearNet(from, t, q);
    const ev = C.hit({ pid: a.idx + a.team * 10, team: a.team, kind: k2 === 'bump2' ? 'bump' : k2, from, tx: t.tx, tz: t.tz, apex: t.apex, T: t.T });
    if (a.team === 0 && (k2 === 'spike' || k2 === 'tip')) { (V.hist || (V.hist = [])).push({ k: k2 === 'tip' ? 'tip' : aim && aim.how === 'quick' ? 'quick' : 'spike', z: t.tz }); if (V.hist.length > 6) V.hist.shift(); V.lastHow = aim && aim.how; const nc2 = C.netCross(); if (V.oppBlock && nc2) V.oppBlockAt = { a: V.oppBlock.a, t: nc2.t, z: nc2.z, y: nc2.y, k: k2, how: aim && aim.how, bz: V.oppBlock.z, q, pow: aim && aim.pow }; V.oppBlock = null; } else if (a.team === 0) V.lastHow = null;
    V.lastTouch = a; V.lastKind = k2; V.lastQ = q; a.poseT = 0; a.pose = k2 === 'set' ? 'set' : k2 === 'spike' || k2 === 'tip' ? 'spikeHit' : 'bump'; a.poseHold = 0.35;
    audio?.play?.(k2 === 'spike' ? 'pop' : 'tap');
    handle(ev); planNext();
    // 相手のスパイク: ネットをこえる時に、自分がブロックで跳んでいれば止める
    if (a.team === 1 && (k2 === 'spike' || k2 === 'tip')) { const nc = C.netCross(); if (nc) V.blockAt = { t: nc.t, z: nc.z, y: nc.y }; }
  }

  // ---- 操作 ----
  const qOf = d => { const a = Math.abs(d); return a < 0.07 ? 1 : Math.max(0, 1 - (a - 0.07) / 0.3); };
  const qWord = q => (q >= 0.95 ? 'Perfect!' : q >= 0.7 ? 'Good!' : q >= 0.35 ? 'OK' : 'Bad...');
  // ボールの近く(画面で)か
  const bV = new THREE.Vector3();
  function nearBall(x, y) {
    if (!V || !V.objs.ball.visible) return false; bV.copy(V.objs.ball.position).project(camera); const r = root.getBoundingClientRect();
    const bx = r.left + (bV.x + 1) / 2 * r.width, by = r.top + (1 - bV.y) / 2 * r.height; return Math.hypot(x - bx, y - by) < 80 && !!ballCtx();
  }
  // ボールを押したら何をするか
  const dirOf = (dx, dy) => { const L = Math.hypot(dx, dy); return L < 36 ? null : Math.abs(dx) > Math.abs(dy) * 0.8 ? (dx > 0 ? 'R' : 'L') : dy > 0 ? 'D' : null; };   // 右(R)=コートの -z / 左(L)=+z / 下(D)=真下
  function atkWho() { const P = V.plan; return P && !P.done && !P.letGo && P.team === 0 && P.kind === 'spike' && !window.__vbAuto ? P.who : null; }
  function ballCtx() {
    const S = V.core.S, H = V.me, P = V.plan, sv = V.serve;
    if (S.phase === 'over' || S.phase === 'dead') return null;
    if (sv && sv.a === H) return sv.state === 'aim' ? 'toss' : sv.state === 'up' ? 'serve' : null;
    const A = atkWho(); if (A) return A.jumpT < 0 && !V.charge ? 'jump' : null;   // 味方がアタックするときも、跳ぶのは自分の指
    if (P && !P.done && P.who === H && !P.letGo) return 'hit';
    if (H.jumpT < 0 && H.x < 2.6 && (V.oppSpike || (S.phase === 'live' && S.lastTeam === 1))) return 'block';   // ネット前: 相手がボールを持っている間は、いつでも跳べる
    return null;
  }
  function ballDown(d) {
    const c = ballCtx(); if (!c) { d.ball = false; return; } const S = V.core.S, H = V.me, now = S.time; d.c = c;
    if (c === 'toss') { V.serve.state = 'tossing'; return; }
    if (c === 'serve') { V.serve.hitAt = now; return; }
    if (c === 'jump') { const A = atkWho(); A.jumpT = 0; V.charge = { t0: now, who: A }; V.aimDone = true; if (V.oppBlock) V.oppBlock.jumpAt = now + 0.3 - 0.1 * (READ[V.level] || 0.6); return; }   // 相手のブロッカーは、私が跳んだのを見てから跳ぶ(ためすぎると、先に降りてしまう)   // 押した瞬間にジャンプ。押している間は力をためる
    if (c === 'block') { V.blockDir = null; V.blockLive = null; H.dirUsed = false; { const P = V.plan; (V.dAtt || (V.dAtt = [])).push(!!(P && P.team === 1 && !P.done && P.t - now > 0.3)); if (V.dAtt.length > 4) V.dAtt.shift(); } H.jumpT = 0; V.blockJump = now; H.pose = 'cheer'; H.poseHold = 0.7; return; }
    if (c === 'hit') { if (!V.press) V.press = { t: now }; }
  }
  function ballUp(d, dx, dy) {
    if (V && d.c === 'block') { V.blockDir = dirOf(dx, dy) || V.blockDir; V.blockLive = null; return; }   // ブロック: 跳んだあとの フリック で、弾く向きを決める
    if (!V || d.c !== 'jump' || !V.charge || V.charge.rel != null) return;
    const now = V.core.S.time, L = Math.hypot(dx, dy);
    V.charge.rel = now; V.charge.how = L > 40 && dy < -Math.abs(dx) * 0.6 ? 'tip' : L > 40 && dy > Math.abs(dx) * 0.6 ? 'quick' : 'spike';   // 上フリック=フェイント / 下フリック=クイック / 離すだけ=強打
  }
  function groundTap(x, y) {   // 相手コートをタップ=ねらう所(いつでも変えられる。次のアタックまで残る)
    if (!V) return; const p = courtAt(x, y); if (!p) return; tapFx(x, y);
    if (p[0] < -0.3 && Math.abs(p[0]) <= VB.L + 1.5 && Math.abs(p[1]) <= VB.W + 1.5) { V.aim = { tx: p[0], tz: p[1] }; V.aimDone = true; }
  }

  // ---- サーブ ----
  function setupServe() {
    const S = V.core.S, mem = teamOf(S.serveTeam), a = mem[S.serveIdx[S.serveTeam] % mem.length], s = side(a.team);
    V.serve = { a, human: a.human, state: 'walk', t: 0, z: a.human ? 0 : rr(-2.5, 2.5) };
    V.serve.spot = [s * (VB.L + 1.1), V.serve.z];
    V.oppBlock = null; V.oppBlockAt = null; V.plan = null; V.press = null; V.lastTouch = null; V.oppSpike = null; V.blockAt = null; V.charge = null; V.setSpot = null;
    // 自分は、受ける位置(ホーム)へ自動でもどる
  }
  function stepServe(dt) {
    const sv = V.serve, a = sv.a, C = V.core, s = side(a.team);
    const hand = () => [a.x - s * 0.25, a.h * 0.95, a.z];
    if (sv.state === 'walk') { V.ballAt = hand(); if (Math.hypot(a.x - sv.spot[0], a.z - sv.spot[1]) < 0.25) { sv.state = a.human && !window.__vbAuto ? 'aim' : 'wait'; sv.t = 0; } return; }
    if (sv.state === 'aim' || sv.state === 'wait') { V.ballAt = hand(); sv.t += dt; if (sv.state === 'wait' && sv.t > 0.9) sv.state = 'tossing'; return; }
    if (sv.state === 'tossing') { C.toss(hand(), 4.2); sv.t0 = C.S.time; sv.apexT = C.S.time + 4.2 / G; a.pose = 'toss'; a.poseHold = 0.6; V.ballAt = null; sv.state = sv.human && !window.__vbAuto ? 'up' : 'aiToss'; return; }
    if (sv.state === 'aiToss') { if (C.S.time >= sv.apexT - 0.02) serveHit(a, rr(...(a.team === 0 ? MATE.q : V.sk.q)), null); return; }
    if (sv.state === 'up') {   // いちばん高い所でタップ
      if (sv.hitAt != null) { const q = qOf(sv.hitAt - sv.apexT); msg(qWord(q), 0.8); serveHit(a, q, V.aim); return; }
      if (C.C_pos_y() < a.h * 0.7) { sv.state = 'aim'; C.S.seg = null; msg('もう一回!', 0.8); }
    }
  }
  function serveHit(a, q, aim) {
    const C = V.core, from = C.pos();
    let t = aim ? { tx: aim.tx, tz: aim.tz, apex: 3.9 } : autoTarget(a, 'serve');
    t = withError(t, 'serve', q);
    const ev = C.hit({ pid: a.idx + a.team * 10, team: a.team, kind: 'serve', from, tx: t.tx, tz: t.tz, apex: t.apex });
    a.pose = 'spikeHit'; a.poseHold = 0.4; a.poseT = 0; V.serve = null; V.lastTouch = a; V.lastKind = 'serve'; V.press = null;
    audio?.play?.('pop'); handle(ev); planNext();
  }

  // ---- 点が入った・試合のおわり ----
  function handle(ev) {
    for (const e of ev) {
      (V.log || (V.log = [])).push(e.type === 'hit' ? e.cmd.kind.slice(0, 2) + (e.cmd.team) : e.type === 'point' ? `P${e.team}:${e.why}` : e.type);
      if (e.type === 'net') { msg('Net!', 1); say(V.lastTouch && !V.lastTouch.human ? V.lastTouch : teamOf(1 - (V.lastTouch?.team ?? 0))[0], 'net'); V.plan = null; planNext(); }
      if (e.type === 'land') { V.landFx = { x: e.x, z: e.z, t: 0 }; audio?.play?.('tap'); }
      if (e.type === 'point') {
        const S = V.core.S, mine = e.team === 0; drawScore(); V.plan = null; V.press = null; V.oppSpike = null; V.blockAt = null;
        const why = e.why === 'out' ? 'Out!' : e.why === 'four' ? 'Four touches!' : '';
        msg(mine ? `${why || 'Point!'}` : `${why || 'Point...'}`, 1.4);
        const mateA = teamOf(0).find(a => !a.human), oppA = teamOf(1)[0];
        if (mine) { if (mateA) say(mateA, 'nice'); else if (oppA) say(oppA, 'sorry'); } else if (mateA) say(mateA, 'sorry');
        for (const a of V.actors) { a.pose = a.team === e.team ? 'cheer' : 'sad'; a.poseHold = 1.6; a.poseT = 0; }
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
    const sc = S.score.slice(), mode = V.mode, level = V.level, to = V.to, opps = V.actors.filter(a => a.team === 1).map(a => a.p), mates = V.actors.filter(a => a.team === 0 && !a.human).map(a => a.p);
    end(false);
    hud?.dialog?.({ name: '🏐 ビーチバレー', text: `${win ? '勝ち! 🎉 You win!' : '負け… Good game!'}\n${sc[0]} - ${sc[1]}${give ? `\n🪙 +${give}` : ''}`, choices: [{ label: 'もう一回!', fn: () => setTimeout(() => V || start({ mode, level, mates, opps, court: places.court(), to }), 0) }, { label: 'おわる', fn: () => { } }] });
  }

  // ---- 毎コマ ----
  function update(dt0) {
    if (!V) return;
    const C = V.core, S = C.S; dt0 = Math.min(dt0, 0.05);
    // 自分がスパイクで跳んでいる間は、ゆっくり(ねらう所をタップする時間)
    const slow = atkWho() && V.charge && V.charge.rel == null;
    V.ts += ((slow ? 0.3 : 1) - V.ts) * Math.min(1, dt0 * 12);
    const dt = dt0 * V.ts;
    if (V.overT != null) { V.overT -= dt0; stepActors(dt); drawBall(dt); drawUi(); if (V.overT <= 0) finish(); return; }
    handle(C.step(dt));
    if (!V) return;
    if (S.phase === 'dead') { V.waitT -= dt; if (V.waitT <= 0) { C.nextServe(); setupServe(); } }
    else if (S.phase === 'serve') { if (!V.serve) { V.waitT -= dt; if (V.waitT <= 0) setupServe(); } else stepServe(dt); }
    else if (S.phase === 'live') { stepPlay(); stepDirect(); stepBlock(); stepOppBlock(); }
    stepActors(dt); drawBall(dt); drawUi();
  }
  // ブロック: 相手のスパイクがネットをこえるとき、自分が跳んでいて、横の位置が合っていれば止まる
  // ブロック: 相手のスパイクがネットをこえるとき、アタッカーの正面(左右 1.2m 以内)で跳んでいれば当たる
  //   ぴったり(跳ぶタイミング・正面) = シャットアウト / 少しずれ = ワンタッチ(勢いが落ちて、こちらに高く上がる)/ 外れ = すり抜け
  function stepBlock() {
    const B = V.blockAt, H = V.me, C = V.core, S = C.S; if (!B || S.time < B.t) return; V.blockAt = null;
    const dz = Math.abs(H.z - B.z), reach = H.h * 1.25 + 0.62 + 0.85;
    if (!(H.jumpT > 0.08 && H.jumpT < 0.85) || H.x > 2.2 || dz > 1.5 || B.y > reach) return;
    const tq = clamp(1 - Math.abs(H.jumpT - 0.45) / 0.35, 0, 1), zq = clamp(1 - (dz - 0.6) / 0.9, 0, 1);
    if (tq * zq < 0.5) { msg('ワンタッチ!', 0.8); audio?.play?.('tap'); const v = C.vel(); C.S.seg = { t0: S.time, p: [0.25, B.y, B.z], v: [Math.max(1.4, Math.abs(v[0]) * 0.3), 4.6, v[2] * 0.3] }; C.S.lastTeam = 0; C.S.touches = 1; C.S.netHit = true; V.lastTouch = H; V.lastKind = 'block'; planNext(); return; }
    const bd = V.blockDir || V.blockLive, sgn = bd === 'R' ? -1 : bd === 'L' ? 1 : 0, kill = bd === 'D' && tq * zq > 0.75;   // 右フリック=右へ弾く / 左フリック=左へ / 下フリック=真下に押し込む(ぴったりのときだけ)
    let tx = -rr(0.8, 2.8), tz = clamp(B.z + rr(-1.2, 1.2), -VB.W + 0.3, VB.W - 0.3), T = 0.55;
    if (sgn) { tx = -rr(2.6, 4.6); tz = clamp(B.z + sgn * rr(2.2, 3.4), -VB.W + 0.3, VB.W - 0.3); T = 0.5; msg(sgn < 0 ? 'Block → 右へ!' : 'Block → 左へ!', 1); }
    if (kill) { tx = -rr(0.6, 1.2); tz = clamp(B.z + rr(-0.6, 0.6), -VB.W + 0.3, VB.W - 0.3); T = 0.38; msg('Kill Block!', 1); }
    V.blockDir = null;
    const ev = C.hit({ pid: H.idx, team: 0, kind: 'block', from: [-0.25, B.y, B.z], tx, tz, T });
    C.S.touches = 0;   // ブロックはタッチに数えない
    if (!sgn && !kill) msg('Block!', 1); audio?.play?.('pop'); V.lastTouch = H; V.lastKind = 'block'; handle(ev); planNext();
  }
  // 相手のブロック: 私のスパイクがネットをこえるとき、相手が跳んでいて、コースが合えば止められる(フェイントは、跳んだ相手の上をこえる)
  function stepOppBlock() {
    const B = V.oppBlockAt, C = V.core, S = C.S; if (!B || S.time < B.t) return; V.oppBlockAt = null;
    const a = B.a; (V.log || (V.log = [])).push('obj:' + a.jumpT.toFixed(2)); if (B.k === 'tip' || !(a.jumpT > 0.05 && a.jumpT < 0.85)) return;
    const dz = Math.abs(B.z - B.bz), p = clamp(1 - dz / 1.5, 0, 1) * (B.how === 'quick' ? 0.3 : 1) * (0.6 + 0.4 * habit('spike')) * (1 - 0.4 * (B.pow || 0) * (B.q || 0));
    (V.log || (V.log = [])).push('ob:' + p.toFixed(2));
    if (V.R() > p) return;
    const r = V.R(); a.pose = 'cheer'; a.poseHold = 0.7; audio?.play?.('tap');
    if (r < 0.55) { msg('ブロックされた!', 1); const ev = C.hit({ pid: a.idx + 10, team: 1, kind: 'block', from: [0.25, B.y, B.z], tx: rr(1.6, 3.2), tz: clamp(B.z + rr(-1.4, 1.4), -VB.W + 0.3, VB.W - 0.3), T: 0.75 }); C.S.touches = 0; V.lastTouch = a; V.lastKind = 'block'; handle(ev); planNext(); }
    else { msg('ワンタッチ…', 0.9); const v = C.vel(); C.S.seg = { t0: S.time, p: [-0.25, B.y, B.z], v: [-Math.max(1.4, Math.abs(v[0]) * 0.3), 4.6, v[2] * 0.3] }; C.S.lastTeam = 1; C.S.touches = 1; C.S.netHit = true; V.lastTouch = a; V.lastKind = 'block'; planNext(); }
  }
  // ダイレクト: 相手のトス(や返球)が、ネットぎわの手の届く所に来た時に跳んでいれば、そのまま相手コートへ押しこむ
  function stepDirect() {
    const H = V.me, C = V.core, S = C.S; if (!S.seg || S.lastTeam !== 1 || H.dirUsed || !(H.jumpT > 0.12 && H.jumpT < 0.8) || H.x > 2.2) return;
    if (!['bump', 'bump2', 'set', 'free'].includes(V.lastKind)) return;
    const bp = C.pos(), hy = H.y + H.h * 1.25 + 0.55, dz = Math.abs(bp[2] - H.z);
    if (bp[0] < -1.4 || bp[0] > 0.25 || dz > 1.0 || Math.abs(bp[1] - hy) > 0.6 || bp[1] < VB.NET + 0.05) return;
    const q = clamp(1 - Math.abs(bp[1] - hy) / 0.6, 0, 1) * clamp(1 - dz / 1.0, 0, 1); if (q < 0.3) return;
    H.dirUsed = true; const bd = V.blockDir || V.blockLive, sgn = bd === 'R' ? -1 : bd === 'L' ? 1 : 0, from = [Math.min(bp[0], -0.1), bp[1], bp[2]];
    let tx, tz, T = 0.45;
    if (bd === 'D') { tx = -rr(0.5, 1.2); tz = clamp(bp[2] + rr(-0.5, 0.5), -VB.W + 0.4, VB.W - 0.4); T = 0.32; }
    else if (sgn) { tx = -rr(2.2, 4.6); tz = clamp(bp[2] + sgn * rr(2.0, 3.2), -VB.W + 0.4, VB.W - 0.4); }
    else { const t = autoTarget(H, 'spike'); tx = t.tx; tz = t.tz; T = t.T; }
    tx = Math.min(tx, from[0] - 0.6);
    let t = withError({ tx, tz, T }, 'spike', 0.5 + 0.5 * q); t = clearNet(from, t, q);
    const ev = C.hit({ pid: H.idx, team: 0, kind: 'spike', from, tx: t.tx, tz: t.tz, T: t.T });
    msg(bd === 'D' ? 'ダイレクト! 押しこみ!' : sgn ? (sgn < 0 ? 'ダイレクト → 右へ!' : 'ダイレクト → 左へ!') : 'ダイレクト!', 1); audio?.play?.('pop');
    H.pose = 'spikeHit'; H.poseHold = 0.35; H.poseT = 0; V.lastTouch = H; V.lastKind = 'spike'; V.lastHow = null; V.lastQ = q; V.blockDir = V.blockLive = null; V.oppSpike = null; V.blockAt = null;
    handle(ev); planNext();
  }
  function stepPlay() {
    const P = V.plan, C = V.core, now = C.S.time; if (!P || P.done) return;
    if (P.letGo) { if (now > P.t) { P.done = true; say(P.who, 'out'); } return; }
    const a = P.who, s = side(a.team), dist = () => Math.hypot(a.x - (P.x + s * 0.3), a.z - P.z), near = () => dist() < (a.human ? 1.25 : 1.0);
    const ctl = !window.__vbAuto && a.team === 0 && (a.human || P.kind === 'spike');   // 自分の操作: 自分が打つとき、と、味方がアタックするとき
    if (!ctl) {
      if (now >= P.t) { P.done = true; const sk = a.team === 0 ? MATE : V.sk, dig = V.lastKind !== 'spike' || V.R() < sk.dig + (1 - (V.lastQ ?? 1)) * 0.6; if (!near()) (V.log || (V.log = [])).push('far:' + a.name + ':' + dist().toFixed(1)); if (V.lastKind === 'tip' && a.jumpT > 0.1 && a.jumpT < 0.85) { /* 跳んでいて、拾えない */ } else if (near() && dig && V.R() > sk.miss) doHit(a, P.kind, rr(...sk.q), null); else if (V.R() < 0.6) setTimeout(() => V && say(a, 'sorry'), 600); }
      return;
    }
    // 自分: ボタンのタイミング × 立っている位置 でうまさが決まる
    const posQ = () => clamp(1 - (dist() - 0.35) / 0.9, 0, 1);
    if (P.kind === 'spike') {
      const ch = V.charge;
      if (!ch) { if (now >= P.t) { P.done = true; if (near()) { msg('ジャンプしなかった… ふわっと返した', 1); doHit(a, 'free', 0.45, null); } else msg('とどかない!', 0.9); } return; }
      const late = now > P.t + 0.3, rel = ch.rel != null ? ch.rel : late ? now : null; if (rel == null) return;
      P.done = true; V.charge = null;
      if (!near()) { msg('とどかない!', 0.9); return; }
      const d = rel - P.t; if (d < -0.45) { msg('早すぎ! 空ぶり…', 0.9); return; }
      const q = qOf(d) * (0.7 + 0.3 * posQ()), pow = clamp((rel - ch.t0) / 0.9, 0, 1), how = late ? 'spike' : ch.how;
      msg(how === 'tip' ? 'Feint!' : how === 'quick' ? 'Quick!' : qWord(q), 0.8);
      const aim = V.aim ? { ...V.aim } : autoTarget(a, 'spike');
      doHit(a, 'spike', late ? q * 0.5 : q, { tx: aim.tx, tz: aim.tz, how, pow: late ? 0.2 : pow }); return;
    }
    if (V.press) {
      const d = V.press.t - P.t;
      if (d < -0.5) { V.press = null; return; }   // 早すぎ(もう一回押せる)
      if (now >= P.t || d >= 0) {
        P.done = true;
        if (!near()) { msg('とどかない!', 0.9); return; }
        const q = qOf(d) * (0.55 + 0.45 * posQ()); msg(qWord(q), 0.8);
        doHit(a, P.kind, q, P.kind === 'free' ? V.aim : null);
      }
      return;
    }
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
      else if (V.oppBlock && V.oppBlock.a === a && S.phase === 'live') { tx = -0.9; tz = V.oppBlock.z; if (S.time >= V.oppBlock.jumpAt && a.jumpT < 0) { a.jumpT = 0; a.blk = true; a.pose = 'cheer'; a.poseHold = 0.7; } }   // ブロックに跳ぶ相手
      else if (V.oppBlockAt && V.oppBlockAt.a === a) { tx = -0.9; tz = V.oppBlockAt.bz; }
      else if (a.human && S.phase === 'live' && S.lastTeam === 1 && (V.oppSpike || (P && P.team === 1 && !P.done && P.kind === 'set'))) { tx = 0.9; tz = V.oppSpike ? V.oppSpike.z : 0; }   // 相手のトスがあがる前から、ネット前へ(ダイレクトもブロックもできる)   // ブロック: アタッカーの正面(ネット前)へ、じどうで
      else if (S.phase === 'live' && P && !P.done && P.who.team === a.team && S.mode === 2) {   // 仲間が取るとき: 次にさわる所の近くへ
        const other = teamOf(a.team).find(b => b !== a);
        if (P.kind === 'bump' || P.kind === 'bump2') [tx, tz] = [s * 1.6, clamp(P.z * 0.4 + (other && other.z > a.z ? -0.6 : 0.6), -2, 2)];
        else if (P.kind === 'set') [tx, tz] = [s * 2.6, other && other.z > 0 ? -1.5 : 1.5]; else [tx, tz] = homeOf(a);
      }
      else if (S.phase === 'serve' && V.serve) {
        const [hx, hz] = homeOf(a); tx = a.team === V.serve.a.team ? s * 1.8 : s * 5.2; tz = S.mode === 1 ? 0 : hz;
        if (a.team === V.serve.a.team && S.mode === 1) [tx, tz] = [hx, hz];
      }
      else {
        [tx, tz] = homeOf(a);
        if (a.team === 1 && V.hist && V.hist.length && S.phase === 'live') { const r = READ[V.level] || 0.6; tz = tz * (1 - 0.5 * r) + clamp(expectZ(), -3, 3) * 0.5 * r; tx += habit('tip') * r * 1.6; }   // 相手は、私のくせを読んで、そちらへ寄る
      }
      const dx = tx - a.x, dz = tz - a.z, d = Math.hypot(dx, dz);
      const want = d > 0.08 ? Math.min(a.sp, d * 5) : 0;
      a.speed += (want - a.speed) * Math.min(1, dt * 10);
      if (d > 0.02 && a.jumpT < 0) { const st = Math.min(d, a.speed * dt); a.x += dx / d * st; a.z += dz / d * st; }
      if (a.human) { a.x = clamp(a.x, 0.3, VB.L + 3); a.z = clamp(a.z, -VB.W - 2.5, VB.W + 2.5); }
      const runF = d > 1.2 && a.speed > 1.5; let ry = runF ? Math.atan2(dx, dz) : face;
      if (!runF && bp) { const bx = bp[0] - a.x, bz = bp[2] - a.z; if (Math.hypot(bx, bz) > 0.4) ry = Math.atan2(bx, bz); }   // ボールの方を向く
      a.ry += Math.atan2(Math.sin(ry - a.ry), Math.cos(ry - a.ry)) * Math.min(1, dt * 10);
      // ジャンプ(スパイク・ブロック): AI は打つ 0.45 秒前
      if (P && !P.done && P.who === a && P.kind === 'spike' && (a.team === 1 || window.__vbAuto) && a.jumpT < 0 && S.time >= P.t - 0.45) a.jumpT = 0;
      if (a.jumpT >= 0) { a.jumpT += dt; const T = 0.9, t = a.jumpT; a.y = Math.max(0, 4 * 0.62 * (t / T) * (1 - t / T)); const hold = !!V.charge && V.charge.rel == null && V.charge.who === a; if ((t < 0.45 || hold) && !a.blk && !(a.human && V.blockJump != null && S.time - V.blockJump < 1)) { a.pose = 'spikeBack'; a.poseHold = 0.2; } if (hold && t > 0.45) a.jumpT = 0.45;   // ためている間は、いちばん高い所で止まる
      if (t >= T) { a.jumpT = -1; a.y = 0; a.blk = false; if (a.human) V.blockJump = null; } }
      let want2 = a.pose;
      if (a.poseHold > 0) a.poseHold -= dt; else { want2 = 'ready'; if (P && !P.done && P.who === a && P.t - S.time < 0.5 && P.t - S.time > -0.1 && P.kind !== 'spike') want2 = P.kind === 'set' ? 'set' : 'bump'; a.pose = want2; }
      const moving = a.speed > 1.2;
      const kTarget = moving && want2 === 'ready' ? 0 : want2 === 'ready' ? 0.75 : 1;
      if (a.ovlName !== want2) { a.ovlName = want2; a.poseK = Math.min(a.poseK, 0.3); }
      a.poseK += (kTarget - a.poseK) * Math.min(1, dt * (want2 === 'spikeHit' || want2 === 'bump' ? 18 : 8));
      a.ch.ovl = POSE[want2] ? { ...POSE[want2], k: a.poseK } : null;
      const [wx, wz] = W(a.x, a.z), y = a.y - (a.ch.legDrop || 0);
      if (a.human) { me.x = wx; me.z = wz; me.ry = a.ry; me.speed = a.speed; V.meY = y; }
      else { a.ch.root.position.set(wx, y, wz); a.ch.root.rotation.y = a.ry; a.ch.update(dt, a.speed); }
      if (bp) { const [bx, bz] = W(bp[0], bp[2]); (a.lk || (a.lk = new THREE.Vector3())).set(bx, bp[1], bz); a.ch.lookAt = a.lk; }
    }
  }
  // ボタン・ヒント・ゲージ
  function drawUi() {
    const H = V.me, P = V.plan, S = V.core.S, sv = V.serve, c = ballCtx();
    let t = '';
    if (sv && sv.a === H) t = sv.state === 'aim' ? '相手コートをタップでねらう → ほかをタップでトス' : sv.state === 'up' ? 'いちばん高い所でタップ!' : '';
    else if (atkWho()) t = V.charge ? '離して打つ!(上フリック=フェイント・下フリック=クイック)・相手コートのタップでねらい直し' : '相手コートをタップでねらう → 輪が重なったら、ほかを長押しでジャンプ(離して打つ)';
    else if (P && !P.done && P.who === H) t = '輪が重なったらタップ';
    else if (c === 'block') t = '早めに跳ぶ=ダイレクト(トスを押しこむ) / 打つのに合わせて跳ぶ=ブロック。跳びながら 左右フリック=向き・下=押しこみ';
    else if (V.oppSpike && S.lastTeam === 1) t = 'ブロック準備! 正面へじどうで行くよ';
    hint(t);
  }
  // ボール・影・輪・印
  function drawBall(dt) {
    const C = V.core, S = C.S, O = V.objs, H = V.me; let bp = S.seg ? C.pos() : V.ballAt;
    if (!bp && V.landFx) { const f = V.landFx; f.t += dt; bp = [f.x, VB.R, f.z]; }
    O.ball.visible = O.shadow.visible = !!bp;
    if (bp) { const [x, z] = W(bp[0], bp[2]); O.ball.position.set(x, bp[1], z); O.ball.rotation.x += dt * 6; O.ball.rotation.z += dt * 3; O.shadow.position.set(x, 0.02, z); const k = Math.max(0.4, 1 - bp[1] / 8); O.shadow.scale.setScalar(k * 1.2); O.shadow.material.opacity = 0.28 * k; }
    const P = V.plan, mine = P && !P.done && !P.letGo && (P.who === H || !!atkWho()), sv = V.serve && V.serve.a === H && V.serve.state === 'up';
    const sp = !mine && V.setSpot; O.mark.visible = !!(mine || sp); if (mine) { const [x, z] = W(P.x + 0.3, P.z); O.mark.position.set(x, 0.03, z); } else if (sp) { const [x, z] = W(sp[0] + 0.3, sp[1]); O.mark.position.set(x, 0.03, z); }
    O.go.visible = false;
    let rem = null; if (mine) rem = (P.kind === 'spike' ? (V.charge ? P.t : P.t - 0.45) : P.t) - S.time; else if (sv) rem = V.serve.apexT - S.time;
    if (!mine && V.oppSpike && H.x < 2.0 && H.jumpT < 0) rem = V.oppSpike.t - 0.25 - S.time;
    const show = rem != null && rem < 1.3 && rem > -0.35 && bp;
    O.ringT.visible = O.ringS.visible = !!show;
    if (show && V.cam) { for (const r of [O.ringT, O.ringS]) { r.position.copy(O.ball.position); r.lookAt(V.cam.pos[0], V.cam.pos[1], V.cam.pos[2]); }
      const k = Math.max(0, rem); O.ringS.scale.setScalar(0.34 + k * 1.6); O.ringS.material.color.setHex(Math.abs(rem) < 0.07 ? 0x55e07a : 0xff6f9c); }
    O.blk.visible = !!V.oppSpike && S.lastTeam === 1; if (O.blk.visible) { const [x, z] = W(0.7, V.oppSpike.z); O.blk.position.set(x, 0.035, z); }
    O.aim.visible = !!V.aim; if (V.aim) { const [x, z] = W(V.aim.tx, V.aim.tz); O.aim.position.set(x, 0.03, z); O.aim.material.color.setHex(0xffe14d); }
  }
  // カメラ: 自分のチームの後ろから、ネットの向こうまで見えるように
  function cam(dt) {
    if (!V) return null; const C = V.core, S = C.S, bp = S.seg ? C.pos() : V.ballAt, bz = bp ? bp[2] : 0, bx = bp ? bp[0] : 0;
    const hm = V.me, back = hm ? Math.max(0, hm.x - 6) : 0, P = V.plan;
    const atk = (V.serve && V.serve.a.team === 0) || (S.phase === 'live' && S.lastTeam === 0 && !V.aimDone && P && !P.done && P.team === 0 && P.n >= 2);   // 攻めている間、ねらいを決めるまで上から(決めたら、すぐいつもの視点)
    V.atkK = (V.atkK || 0) + ((atk ? 1 : 0) - (V.atkK || 0)) * Math.min(1, dt * 2.5); const k2 = V.atkK;
    const d0 = { pos: [V.cx + VB.L + 5.0 + Math.max(Math.max(0, bx - 4) * 0.4, back * 0.8), 4.6 + back * 0.5, V.cz + bz * 0.35], look: [V.cx - 2.0 + Math.max(0, bx) * 0.25, 0.9, V.cz + bz * 0.3] };
    const d1 = { pos: [V.cx + Math.max(VB.L + 2.5, (hm ? hm.x : 0) + 7), 11, V.cz + (hm ? hm.z : 0) * 0.25], look: [V.cx - 3.2, 0, V.cz] };   // 上から: 相手コートがぜんぶ見える
    const want = { pos: d0.pos.map((v, i) => v + (d1.pos[i] - v) * k2), look: d0.look.map((v, i) => v + (d1.look[i] - v) * k2) };
    if (!V.cam) V.cam = { pos: want.pos.slice(), look: want.look.slice() };
    const k = Math.min(1, dt * 3); for (const key of ['pos', 'look']) for (let i = 0; i < 3; i++) V.cam[key][i] += (want[key][i] - V.cam[key][i]) * k;
    return V.cam;
  }
  return {
    get active() { return !!V; }, start, quit, update, cam, meY: () => (V ? V.meY || 0 : 0),
    setScore: (a, b) => { if (V) { V.core.S.score = [a, b]; drawScore(); } },   // 確認用
    debug: () => V && { apexT: V.serve && V.serve.apexT, bc: ballCtx(), charge: V.charge, setSpot: V.setSpot, act: V.actors.map(a => { const [x, z] = W(a.x, a.z); return { n: a.name, x, z, cx: a.x, cz: a.z, ry: a.ry, pose: a.ovlName, k: +a.poseK.toFixed(2), h: a.h, y: a.y, j: a.jumpT }; }), log: (V.log || []).join(' '), S: V.core.S, ts: V.ts, goTo: V.goTo, aim: V.aim, ob: V.oppBlock && { a: V.oppBlock.a.name, z: V.oppBlock.z, j: V.oppBlock.jumpAt }, oba: !!V.oppBlockAt, hist: V.hist, 
      plan: V.plan && { team: V.plan.team, kind: V.plan.kind, who: V.plan.who.name, t: V.plan.t, x: V.plan.x, z: V.plan.z, done: V.plan.done }, serve: V.serve && V.serve.state, oppSpike: V.oppSpike },
    // 確認用: 画面のタップと同じ(コートの座標で)
    tapCourt: (x, z, long) => { if (!V) return; const [wx, wz] = W(x, z), v = new THREE.Vector3(wx, 0, wz).project(camera), r = root.getBoundingClientRect(); groundTap(r.left + (v.x + 1) / 2 * r.width, r.top + (1 - v.y) / 2 * r.height, long); },
    ballDown: () => { const d = { ball: true }; ballDown(d); return d.c || null; }, ballUp: (dx = 0, dy = 0) => ballUp({ c: 'jump' }, dx, dy),
  };
}
