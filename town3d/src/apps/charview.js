// キャラを眺める画面(自宅から開く)。自分・住人・ほかのプレイヤーのキャラを1体ずつ回して見る。
// いずれ「着替え」もここに足す(服の選択を、下のならびに追加する)。
import * as THREE from 'three';
import { makeCharacter, makeChunkkun, LOOKS } from '../world/character.js';
import { useGlb, GLB_MODELS, useChunkkunGlb, loadAllMotions } from '../world/glbchar.js';
// 渡された動き30個の日本語名(主人公だけ、ぜんぶ選べる)
const ALL_JP = { 'Breathing Idle': '息をする', 'Falling To Roll': '倒れて前転', 'Female Laying Pose': '寝ている(女)', 'Female Walk': '歩く(女)', 'Frisbee Throw': 'フリスビー投げ', 'Golf Drive': 'ゴルフ ドライバー', 'Golf Putt': 'ゴルフ パット', 'HandRaiseGreeting': '手を上げてあいさつ', 'Idle': '立ちポーズ', 'Jump': 'ジャンプ', 'Laying Hand Gesture': '寝て手ぶり', 'MaleSittingTalking': '座って話す(男)', 'ManLaying Pose (1)': '寝ている(男)', 'ManSitting Idle': '座って待つ(男)', 'ManTalking': '話す(男)', 'OneHandWaving': '片手で手をふる', 'Picking Up': '拾う', 'Quick Formal Bow': 'おじぎ', 'Running': '走る', 'Seating': '座る', 'Stand Up': '立ち上がる', 'Standard Run': '走る(標準)', 'Standard Walk': '歩く(標準)', 'Throw In': 'スローイン', 'Throw Object': '物を投げる', 'Waving': '手をふる', 'WomanRunning': '走る(女)', 'WomanSitting Idle': '座って待つ(女)', 'WomanSitting Talking': '座って話す(女)', 'WomanTalking': '話す(女)' };
import { RESIDENTS } from '../game/npc.js';

const ink = '#5a4a6b';
const chip = (on) => `border:0;border-radius:999px;padding:8px 13px;font:inherit;font-size:13px;font-weight:800;white-space:nowrap;cursor:pointer;color:${on ? '#fff' : ink};background:${on ? 'linear-gradient(160deg,#c9b8ea,#8f7bd0)' : '#fff'};box-shadow:0 1px 6px #0002`;

// 有料で売る予定のMZ版。ふだんは読みこまない(運営のときだけ一覧に出て、選んだ時にはじめて読みこむ)。動きは、今の住人(はな)のものを借りる
const PAID = [['choco', 'ちょこ'], ['hana', 'はな'], ['mii', 'ミイ'], ['shiori', 'しおり'], ['luna', 'るな'], ['koharu', 'こはる'], ['yuzu', 'ゆず'], ['hikari', 'ヒカリ']];
// 浴衣のキャラ(ふだんは読みこまない。選んだ時にはじめて読みこむ)。ちょこは骨組みがちがうので、ダンスの動きファイルを動きとして使う。ほかは、はなの動きを借りる
const YUKATA = [['choco', 'ちょこ'], ['hana', 'はな'], ['mii', 'ミイ'], ['shiori', 'しおり'], ['luna', 'るな'], ['koharu', 'こはる'], ['yuzu', 'ゆず'], ['hikari', 'ヒカリ']];
const isAdmin = () => { try { return JSON.parse(localStorage.getItem('cs:core:admin')) === true; } catch (e) { return false; } };

// 見られるキャラの一覧
function roster(player) {
  const myLook = player && typeof player.look === 'string' && LOOKS[player.look] ? player.look : 'mio';
  const list = [{ key: 'me', name: '自分', glb: myLook === 'ren' ? 'self:ren' : 'self:mio', look: LOOKS[myLook] }];
  list.push({ key: 'pm', name: '他の人(女)', glb: 'player:mio', look: LOOKS.mio }, { key: 'pr', name: '他の人(男)', glb: 'player:ren', look: LOOKS.ren });
  for (const r of RESIDENTS) if (GLB_MODELS[r.id]) list.push({ key: r.id, name: r.name || r.id, glb: r.id, look: r.look });
  for (const [id, name] of YUKATA) { const k = 'paid:yk_' + id; list.push({ key: k, name: name + ' 浴衣', glb: k, look: id === 'choco' ? LOOKS.ren : LOOKS.mio }); }
  if (isAdmin()) for (const [id, name] of PAID) { const k = 'paid:' + id; list.push({ key: k, name: name + ' MZ版', glb: k, look: LOOKS.mio }); }
  if (isAdmin()) { const k = 'paid:idol_hikari'; list.push({ key: k, name: 'ヒカリ アイドル', glb: k, look: LOOKS.mio }); const kb = 'paid:boy_hikari'; list.push({ key: kb, name: 'ヒカリ 男の格好', glb: kb, look: LOOKS.mio }); }   // アイドル衣装(使い道は未定。運営のときだけ)
  const mk = RESIDENTS.find(r => r.mascot); if (mk) list.push({ key: 'chunkkun', name: mk.name || 'チャンクくん', mascot: true });
  return list;
}

export function openCharView(host, ctx = {}, onClose) {
  const list = roster(ctx.player);
  const root = document.createElement('div');
  root.style.cssText = `position:absolute;inset:0;z-index:20;display:flex;flex-direction:column;font-family:inherit;color:${ink};background:linear-gradient(#fdf0f3,#e4efff);touch-action:none`;
  root.innerHTML = `<div style="display:flex;align-items:center;gap:8px;padding:10px 12px 4px"><button data-x="back" style="${chip(false)}">← もどる</button><b class="nm" style="flex:1;text-align:center;font-size:15px"></b><button data-x="spin" style="${chip(true)}">🔄 まわる</button></div>
    <div class="cv" style="flex:1;position:relative;min-height:0"><div class="ld" style="position:absolute;left:0;right:0;top:45%;text-align:center;font-weight:800;font-size:15px;color:#8d7f9e;z-index:1;pointer-events:none;display:none"></div></div>
    <div style="text-align:center;font-size:11px;color:#8d7f9e;padding:2px">ドラッグでまわす(上下は真上・真下まで)・ピンチで大きさ</div>
    <div class="mo" style="display:flex;gap:8px;overflow-x:auto;touch-action:pan-x;scrollbar-width:none;padding:4px 12px;-webkit-mask-image:linear-gradient(90deg,transparent,#000 12px,#000 calc(100% - 22px),transparent);mask-image:linear-gradient(90deg,transparent,#000 12px,#000 calc(100% - 22px),transparent)"></div>
    <div class="ma" style="display:none;gap:6px;overflow-x:auto;touch-action:pan-x;scrollbar-width:none;padding:2px 12px"></div><style>.cvw .ma>button{flex:0 0 auto;white-space:nowrap;font-size:12px!important;padding:5px 10px!important}.cvw .mo>button,.cvw .ls>button{flex:0 0 auto;white-space:nowrap}.cvw .mo::-webkit-scrollbar{display:none}</style><div class="ls" style="display:flex;gap:8px;overflow-x:auto;touch-action:pan-x;padding:6px 12px calc(14px + env(safe-area-inset-bottom,0px))"></div>`;
  root.className = 'cvw'; host.appendChild(root);
  const cv = root.querySelector('.cv'), ld = root.querySelector('.ld'), nm = root.querySelector('.nm'), mo = root.querySelector('.mo'), ma = root.querySelector('.ma'), ls = root.querySelector('.ls'), spinB = root.querySelector('[data-x=spin]');

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.domElement.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;touch-action:none';
  cv.appendChild(renderer.domElement);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(32, 1, 0.05, 60);
  scene.add(new THREE.AmbientLight(0xffffff, 1.1)); const sun = new THREE.DirectionalLight(0xffffff, 1.3); sun.position.set(2, 4, 3); scene.add(sun);
  const floor = new THREE.Mesh(new THREE.CircleGeometry(1.1, 40), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55 })); floor.rotation.x = -Math.PI / 2; floor.position.y = 0.001; scene.add(floor);
  const stool = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.2, 0.45, 16), new THREE.MeshLambertMaterial({ color: 0xc9a28c })); stool.position.set(0, 0.225, 0); stool.visible = false; scene.add(stool);

  // 確認用(テストだけ): 体のいちばん低い点(皮膚の頂点・世界の高さ)を測る
  window.__cvCh = () => ch;   // テスト用
    window.__cvHips = () => { if (!ch) return null; ch.root.updateMatrixWorld(true); let h = null; ch.root.traverse(o => { if (!h && /^mixamorig:?Hips$/.test(o.name)) h = o; }); if (!h) return null; const v = new THREE.Vector3().setFromMatrixPosition(h.matrixWorld), r = new THREE.Vector3().setFromMatrixPosition(ch.root.matrixWorld); return [+(v.x - r.x).toFixed(3), +(v.z - r.z).toFixed(3)]; };   // テスト用: 腰の左右・前後のずれ
    window.__cvMinY = () => { if (!ch) return null; ch.root.updateMatrixWorld(true); let m = Infinity; const v = new THREE.Vector3(); ch.root.traverse(o => { if (!o.isSkinnedMesh || !o.visible) return; const pos = o.geometry.attributes.position; for (let i = 0; i < pos.count; i++) { v.fromBufferAttribute(pos, i); o.applyBoneTransform(i, v); v.applyMatrix4(o.matrixWorld); if (v.y < m) m = v.y; } }); return +m.toFixed(3); };
  let ch = null, cur = list[0], motion = 'idle', spin = true, yaw = 0.35, pitch = 0.12, zoom = 1, framed = false, h = 1.5, alive = true, last = performance.now(), waveT = 0;

  const built = new Map();   // 一度出したキャラは、この画面を閉じるまで捨てずに残す(もう一度見るときの組み直しをなくす)
  function show(c) {
    cur = c;
    if (ch) { scene.remove(ch.root); ch = null; }
    framed = false;
    ch = built.get(c.key); if (ch && ch.glbFailed) { built.delete(c.key); ch = null; }   // 前に読めなかった体は、えらび直したら読み直す
    if (!ch) { ch = c.mascot ? useChunkkunGlb(makeChunkkun()) : useGlb(makeCharacter(c.look), c.glb, { first: true }); built.set(c.key, ch); }   // えらんだ体は、町の読みこみより先に読む
    ch.root.position.set(0, 0, 0); scene.add(ch.root); setMotion('idle'); const c0 = ch;
    const done = !!ch.glb || !ch.glbReady; ch.root.visible = done; ld.style.display = done ? 'none' : ''; ld.textContent = '読み込み中…';   // 読みこみ中は、仮の人形ではなく「読み込み中」
    Promise.resolve(ch.glbReady).then(() => { if (ch !== c0) return; ch.root.visible = true; ld.style.display = 'none';
      if (ch.glbFailed) { ld.textContent = '読み込めませんでした。もう一度えらぶと読み直します'; ld.style.display = ''; ch.root.visible = false; }
      setMotion(motion === 'dance' && !ch.canDance ? 'idle' : motion); });
    nm.textContent = c.name; showAll();
    [...ls.children].forEach(b => { b.style.cssText = chip(b.dataset.k === c.key); });
  }
  // 1回で終わる動き: くり返す間(秒)
  const REP = { roll: 1.6, throw: 2.4, bowl: 2.8 }; let rep = 0, repT = 0, mPrev = 'idle';
  const once = m => { if (!ch) return; if (m === 'roll' && ch.roll) ch.roll(0.9); else if (m === 'throw' && ch.throwGo) ch.throwGo(0); else if (m === 'bowl' && ch.hold) { ch.hold('bowl', 0); } };
  // 主人公(自分・他の人)を選んだときだけ、2段目に「ぜんぶの動き」を出す
  const isHero = c => c && ['me', 'pm', 'pr'].includes(c.key);
  let allD = null;
  const showAll = () => {
    if (!isHero(cur)) { ma.style.display = 'none'; return; }
    loadAllMotions().then(D => { if (!D || !isHero(cur)) return; allD = D; const c0 = ch; Promise.resolve(c0 && c0.glbReady).then(() => { if (ch !== c0 || !ch.addMotions) return; ch.addMotions(D);
      ma.innerHTML = '<span style="flex:0 0 auto;font-size:11px;color:#8d7f9e;align-self:center">ぜんぶの動き:</span>' + Object.keys(D.rot).sort((a, b) => (ALL_JP[a] || a).localeCompare(ALL_JP[b] || b, 'ja')).map(k => `<button data-mm="${k.replace(/"/g, '&quot;')}" style="${chip(false)}">${ALL_JP[k] || k}</button>`).join(''); ma.style.display = 'flex'; }); });
  };
  ma.onclick = e => { const k = e.target.closest('[data-mm]')?.dataset.mm; if (k) setMotion('mm:' + k); };
  function setMotion(m) {
    motion = m; if (!ch) return;
    if (m.startsWith('mm:')) { ch.dancing = false; ch.pose = null; stool.visible = false; rep = 0; ch.playMotion && ch.playMotion(m.slice(3), true); [...mo.children].forEach(b => { b.style.cssText = chip(false); }); [...ma.querySelectorAll('[data-mm]')].forEach(b => { b.style.cssText = chip(b.dataset.mm === m.slice(3)); }); return; }
    if (ch.stopMotion) ch.stopMotion(); [...ma.querySelectorAll('[data-mm]')].forEach(b => { b.style.cssText = chip(false); });
    ch.dancing = m === 'dance';
    ch.pose = m === 'sit' ? 'sit' : (m === 'lie' || m === 'goro') ? 'lie' : null; ch.lieKind = m === 'goro' ? 'goro' : 'sleep'; ch.seatH = m === 'sit' ? 0.45 : null; stool.visible = m === 'sit';
    if (m === 'wave' && ch.wave) { ch.wave(); waveT = 3.2; }
    if (m === 'bow' && ch.bow) { ch.bow(); waveT = 2.4; }
    if (ch.free && (m === 'bowl' || mPrev === 'bowl')) ch.free(0.2);
    rep = REP[m] || 0; repT = 0.01;
    if (rep && ch.prepareMotion) {
      const target = ch;
      repT = Infinity;
      target.prepareMotion(m === 'throw' ? 'throwin' : m).then(() => {
        if (ch === target && motion === m) repT = 0;
      });
    }   // よける・投げる・ボウリングは、くり返して見せる
    mPrev = m;
    [...mo.children].forEach(b => { b.style.cssText = chip(b.dataset.m === m) + (b.dataset.m === 'dance' && !(ch && ch.canDance) ? ';display:none' : ''); });
    mo.querySelector(`[data-m="${m}"]`)?.scrollIntoView({ block: 'nearest', inline: 'nearest' });   // 選んだ動きが端に隠れないように
  }
  mo.innerHTML = [['idle', 'たつ'], ['walk', 'あるく'], ['wave', '手をふる'], ['bow', 'おじぎ'], ['sit', 'すわる'], ['lie', 'ねる'], ['goro', 'ゴロゴロ'], ['dance', 'おどる'], ['run', 'はしる'], ['roll', 'よける(前転)'], ['throw', 'なげる(スローイン)'], ['bowl', 'ボウリング']].map(([m, t]) => `<button data-m="${m}" style="${chip(false)}">${t}</button>`).join('');
  ls.innerHTML = list.map(c => `<button data-k="${c.key}" style="${chip(false)}">${c.name}</button>`).join('');
  mo.onclick = e => { const m = e.target.closest('[data-m]')?.dataset.m; if (m) setMotion(m); };
  ls.onclick = e => { const k = e.target.closest('[data-k]')?.dataset.k; const c = list.find(x => x.key === k); if (c) show(c); };
  spinB.onclick = () => { spin = !spin; spinB.style.cssText = chip(spin); };

  // ドラッグ=回す、ピンチ=大きさ
  const ptr = new Map(); let pd = 0;
  const el = renderer.domElement;
  el.onpointerdown = e => { el.setPointerCapture(e.pointerId); ptr.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (ptr.size === 2) { const [a, b] = [...ptr.values()]; pd = Math.hypot(a.x - b.x, a.y - b.y); } spin = false; spinB.style.cssText = chip(false); };
  el.onpointermove = e => {
    const p = ptr.get(e.pointerId); if (!p) return;
    const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
    if (ptr.size === 1) { yaw -= dx * 0.012; pitch = Math.max(-1.45, Math.min(1.45, pitch + dy * 0.006)); }
    else if (ptr.size === 2) { const [a, b] = [...ptr.values()], d = Math.hypot(a.x - b.x, a.y - b.y); if (pd > 0) zoom = Math.max(0.5, Math.min(2.6, zoom * d / pd)); pd = d; }
  };
  el.onpointerup = el.onpointercancel = e => { ptr.delete(e.pointerId); pd = 0; };
  el.onwheel = e => { e.preventDefault(); zoom = Math.max(0.5, Math.min(2.6, zoom * (e.deltaY < 0 ? 1.1 : 0.9))); };

  let sw = 0, sh = 0;
  function frame(now) {
    if (!alive) return; requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    const w = cv.clientWidth, hh = cv.clientHeight; if (w && hh && (w !== sw || hh !== sh)) { sw = w; sh = hh; renderer.setSize(w, hh, false); cam.aspect = w / hh; cam.updateProjectionMatrix(); }
    if (ch) {
      if (!framed && (ch.glb || cur.mascot)) { framed = true; h = cur.mascot ? 1.0 : (ch.height || 1.5); }
      if (waveT > 0) { waveT -= dt; if (waveT <= 0 && (motion === 'wave' || motion === 'bow')) setMotion('idle'); }
      if (rep > 0) { repT -= dt; if (repT <= 0) { repT = rep; once(motion); } }
      ch.update(dt, motion === 'walk' ? 1.6 : motion === 'run' ? 5 : 0);
    }
    if (spin) yaw += dt * 0.6;
    const R = h * 3.0 / zoom, ty = h * (motion === 'sit' ? 0.5 : (motion === 'lie' || motion === 'goro') ? 0.2 : 0.52);
    cam.position.set(Math.sin(yaw) * Math.cos(pitch) * R, ty + Math.sin(pitch) * R, Math.cos(yaw) * Math.cos(pitch) * R); cam.lookAt(0, ty, 0);
    floor.scale.setScalar(h / 1.5); floor.visible = pitch > -0.02;   // 下から見るときは、ゆかの円を消す
    renderer.render(scene, cam);
  }
  requestAnimationFrame(frame);
  show(cur);

  const close = () => { alive = false; if (ch) scene.remove(ch.root); built.forEach(x => { try { x.glbOff && x.glbOff(); } catch (e) { } }); built.clear(); renderer.dispose(); root.remove(); onClose?.(); };
  root.querySelector('[data-x=back]').onclick = close;
  return { close };
}
