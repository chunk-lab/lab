// 英語で店番の本体。位置・動き・さわる範囲は data.js の表(tools/gen_shopkeep.mjs)をそのまま置くだけ
import * as D from './data.js';
const GUESTS = ['mii', 'maru', 'gon', 'koharu', 'baron', 'yuzu', 'shiori', 'choco', 'luna', 'hana', 'sora', 'suna'];
const ITEMS = Object.keys(D.SLOTS), SPOTS = Object.keys(D.SPOTS), FPS = 60;
const RIVAL = [[7.5, 10], [5.5, 8], [4.2, 6]];   // 相手のお店が1人さばく秒数(相手の強さごと)
const PATIENCE = { 1: 15, 2: 17, 3: 22 };
const pick = a => a[Math.floor(Math.random() * a.length)], frame = (a, t) => a[Math.min(a.length - 1, Math.floor(t * FPS))];
let again = [];   // まちがえた注文。次に遊んだときも、また来る(リベンジ)

async function prepare(lib, host) {
  const { T } = lib, scene = new T.Scene(); scene.background = new T.Color(0xf6dfc0);
  const ld = new lib.GLTFLoader().setMeshoptDecoder(lib.MeshoptDecoder);
  const [gltf, wild] = await Promise.all([ld.loadAsync(lib.base + 'shop.glb?v=' + encodeURIComponent(lib.rev)), lib.wild().then(u => ld.loadAsync(u))]);
  const M = {}, mats = new Set(), prop = new T.MeshToonMaterial({ vertexColors: true }); mats.add(prop);
  for (const o of [...gltf.scene.children]) { M[o.name] = o; o.traverse(m => { if (m.isMesh) m.material = prop; }); scene.add(o); }   // 大きさ・向き・足元は、素材を作るときにそろえてある
  M.tray.position.set(D.SPOTS.tray[0], D.TOP, D.SPOTS.tray[2]); M.basket.position.set(D.SPOTS.basket[0], D.TOP, D.SPOTS.basket[2]);
  // 猫: 町の猫の部品(wildlife.glb)と同じ組み方
  M.cat = new T.Group(); { const g = new T.Group(); g.rotation.y = -Math.PI / 2; g.scale.setScalar(1.15); M.cat.add(g); let fur = null;
    const put = (n, x = 0, y = 0, z = 0, sz = 1) => { const o = wild.scene.getObjectByName(n); if (!o) return; const h = new T.Group(); h.position.set(x, y, z); h.scale.z = sz; const c = o.clone(); c.traverse(m => { if (m.isMesh) { if (!fur) { fur = new T.MeshToonMaterial({ map: m.material.map, vertexColors: m.material.vertexColors }); mats.add(fur); } m.material = fur; } }); h.add(c); g.add(h); };
    put('CatBody'); put('CatTail', -0.2086, 0.2778, -0.0383); put('CatFace'); put('CatDetails'); put('CatEyes');
    put('CatFore', 0.0839, 0.21, 0.0495); put('CatFore', 0.0839, 0.21, -0.0495, -1); put('CatHind', -0.1747, 0.231, -0.0646, -1); put('CatHind', -0.1747, 0.231, 0.0646); }
  M.cat.position.fromArray(D.CAT); scene.add(M.cat);
  // お店: 町の「カフェの中」と同じ家具・色
  const std = c => { const m = new T.MeshStandardMaterial({ color: c, roughness: 0.9 }); mats.add(m); return m; }, wall = new T.Mesh(new T.PlaneGeometry(9, 5), std(0xffe8d6)), floor = new T.Mesh(new T.PlaneGeometry(9, 8), std(0xb98a62));
  wall.position.set(0, 2.5, -2.6); floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, 1.2); scene.add(wall, floor);
  for (const [id, x, z, y] of D.ROOM) { const it = lib.ITEM[id]; if (!it) continue; const f = new T.Group(); it.build(f); f.position.set(x, y, z); scene.add(f); }
  scene.add(new T.HemisphereLight(0xffffff, 0xe8c0a0, 2.0)); const sun = new T.DirectionalLight(0xfff0d8, 1.9); sun.position.set(2.5, 5, 4); scene.add(sun);
  const shG = new T.CircleGeometry(0.2, 24), shM = new T.MeshBasicMaterial({ color: 0x5a3018, transparent: true, opacity: 0.22, depthWrite: false }); shG.rotateX(-Math.PI / 2);
  const shade = (x, z, k) => { const m = new T.Mesh(shG, shM); m.position.set(x, D.TOP + 0.004, z); m.scale.setScalar(k); scene.add(m); return m; };
  shade(D.CAT[0], D.CAT[2], 1.3); shade(D.SPOTS.tray[0], D.SPOTS.tray[2], 1.9); shade(D.SPOTS.basket[0], D.SPOTS.basket[2], 1.8);
  const under = Object.fromEntries(ITEMS.map(k => [k, shade(D.SLOTS[k][0], D.SLOTS[k][2], 1)]));
  const rgG = new T.RingGeometry(0.17, 0.225, 36), rgM = new T.MeshBasicMaterial({ color: 0xff5f91, transparent: true, opacity: 0.9, depthWrite: false }), okM = new T.MeshBasicMaterial({ color: 0x2fc37d, transparent: true, opacity: 1, depthWrite: false }); rgG.rotateX(-Math.PI / 2);
  const ring = Object.fromEntries(SPOTS.map(p => { const m = new T.Mesh(rgG, rgM), s = D.SPOTS[p]; m.position.set(s[0], s[1] + 0.012, s[2]); m.visible = false; scene.add(m); return [p, m]; }));
  // お客さん: この回に出る3人だけ読む。1人目がそろったら始める
  const me = host.players[1].cpu?.id, ids = GUESTS.filter(g => g !== me).sort(() => Math.random() - 0.5).slice(0, 3);
  const guests = ids.map(id => { const c = lib.useGlb(lib.makeCharacter(lib.LOOKS.mio), id, { first: true }); c.root.position.set(D.WALK_IN[0], 0, D.WHO[2]); c.root.visible = false; scene.add(c.root); return c; });
  await guests[0].glbReady;
  const gl = new T.WebGLRenderer({ antialias: true }); gl.setPixelRatio(Math.min(2, devicePixelRatio)); gl.domElement.style.cssText = 'position:absolute;pointer-events:none'; gl.outputColorSpace = T.SRGBColorSpace;
  const cam = new T.PerspectiveCamera(50, 0.5, 0.1, 40); cam.position.fromArray(D.CAMERA.pos); cam.quaternion.fromArray(D.CAMERA.q);
  const drop = () => { guests.forEach(c => c.glbOff?.()); gltf.scene.traverse(() => { }); Object.values(M).forEach(o => o.traverse(x => { x.geometry?.dispose(); })); mats.forEach(m => { m.map?.dispose(); m.dispose(); }); [shG, shM, rgG, rgM, okM].forEach(x => x.dispose()); gl.dispose(); gl.forceContextLoss?.(); gl.domElement.remove(); };
  return { drop, play: () => lib.mount(host, e => shop(e, { host, scene, cam, gl, M, under, ring, rgM, okM, guests, drop })) };
}

function shop(e, W) {
  const { host, scene, cam, gl, M, under, ring, rgM, okM, guests } = W, o = e.opt, lv = o.lv || 1, sub = o.sub !== 0, { box, label, wrap, meter } = e;
  host.box.prepend(gl.domElement);
  const all = D.ORDERS.filter(q => q[0] === lv), recent = [];
  let left = 60, q = null, step = 0, heard = -1, talk = false, mute = false, held = null, who = -1, phase = 'gap', pt = 0, wait = 0, bad = 0, missed = false, combo = 0, early = false, rival = 0, catT = 9, note = '', noteT = 0, rev = false, served = 0, h0 = 0, k0 = 0, zoom = 1, ended = false, drag = false;
  const state = Object.fromEntries(ITEMS.map(k => [k, { mode: 'slot', t: 0, spot: null }]));
  const next = () => { rival = RIVAL[e.level - 1][0] + Math.random() * (RIVAL[e.level - 1][1] - RIVAL[e.level - 1][0]); }; next();
  function resize() {   // 画面の大きさが変わったときだけ
    if (h0 === e.h && k0 === e.scale) return; h0 = e.h; k0 = e.scale; zoom = Math.min(1, e.h / 600);
    const w = 360 * e.scale, h = e.h * e.scale; gl.setSize(w, h); gl.domElement.style.left = e.left + 'px'; gl.domElement.style.top = e.top + 'px';
    cam.aspect = w / h; cam.fov = Math.atan(D.CAMERA.tan * h / w) * 360 / Math.PI; cam.zoom = zoom; cam.updateProjectionMatrix();
  }
  const at = ([x, y, w, h], a, b) => { const X = (a - 180) / zoom + 180, Y = (b - e.h / 2) / zoom; return X >= x && X <= x + w && Y >= y && Y <= y + h; };
  const spotXY = p => { const r = D.HIT.spot[p]; return [(r[0] + r[2] / 2 - 180) * zoom + 180, (r[1] + r[3] / 2) * zoom + e.h / 2]; };
  const show = (s, t = 1.1) => { note = s; noteT = t; };
  function come() {
    rev = again.length > 0 && served % 3 === 2; let n = rev ? again.shift() : null;
    if (!n || n[0] !== lv) { rev = false; do n = pick(all); while (recent.includes(n)); }
    recent.push(n); if (recent.length > 12) recent.shift();
    const ready = guests.map((c, i) => i).filter(i => guests[i].glb && i !== who); if (who >= 0) guests[who].root.visible = false; if (ready.length) who = pick(ready); else if (who < 0) who = 0;
    q = n; step = 0; heard = -1; bad = 0; missed = false; held = null; wait = PATIENCE[lv]; phase = 'in'; pt = 0;
    const c = guests[who]; c.root.visible = true; c.root.rotation.y = Math.PI / 2; e.sound('pick');
  }
  function say(i = 0) {
    talk = true; heard = Math.max(heard, i);
    e.say(q[1][i][0], o.sp || 0.95, ok => { if (!ok) mute = true; if (phase !== 'order') return; if (i + 1 < q[1].length && ok) say(i + 1); else { talk = false; if (!ok) heard = q[1].length - 1; } });
  }
  function leave(ok) {
    phase = 'out'; pt = 0; e.cancel(); talk = false; served++;
    host.learn?.({ kind: 'sentence', en: q[1].map(c => c[0]).join(' '), ja: q[1].map(c => c[1]).join(' / '), src: 'えいごで店番', miss: missed });
    if (missed || !ok) { if (!again.includes(q)) again.push(q); if (again.length > 8) again.shift(); }
    const c = guests[who]; if (ok) { combo++; const pts = (100 + 50 * (q[2].length - 1) + (early ? 50 : 0) + Math.min(5, combo - 1) * 20) * (rev && !missed ? 2 : 1); e.scores[0] += pts; e.burst(0, 180, e.h * 0.36, '#ffe05e', 22, '+' + pts); show(rev && !missed ? 'リベンジ成功！ 2倍' : early ? '先読み！' : 'Thank you!'); e.sound('point'); c.bow?.(); }
    else { combo = 0; show('待ちくたびれた…'); e.sound('lose'); }
  }
  function place(k, p) {
    held = null; const [ik, ip] = q[2][step], s = state[k];
    if (k === ik && p === ip) {
      if (step === 0) early = true; if (!talk) early = false;
      s.mode = 'put'; s.t = 0; s.spot = p; step++; bad = 0; e.sound('whoosh'); if (p === 'next' || p === 'front') catT = 0;
      if (step === q[2].length) { phase = 'done'; pt = 0; heard = q[1].length - 1; }
    } else { s.mode = 'miss'; s.t = 0; bad++; missed = true; combo = 0; wait -= 1.5; heard = q[1].length - 1; e.sound('ng'); catT = 0; show(k !== ik ? '品物がちがう！' : '場所がちがう！'); }
  }
  function input(_, type, x, y) {
    if (type === 'cancel') { drag = false; return; }
    if (phase !== 'order') return;
    if (type === 'down') {
      if (y > 50 && y < 52 + (q[1].length > 3 ? 122 : 92)) { if (!talk) say(); return; }
      if (held) { const p = SPOTS.find(p => at(D.HIT.spot[p], x, y)); if (p) { place(held, p); return; } }
      const k = ITEMS.find(k => state[k].mode === 'slot' && at(D.HIT.item[k], x, y));
      if (k) { held = held === k ? null : k; drag = !!held; e.sound('pick'); }
    } else if (type === 'up' && drag) { drag = false; const p = held && SPOTS.find(p => at(D.HIT.spot[p], x, y)); if (p) place(held, p); }
  }
  function tick(dt) {
    left -= dt; pt += dt; catT += dt; noteT -= dt;
    if ((rival -= dt) <= 0) { e.scores[1] += 100 + 50 * Math.floor(Math.random() * lv); next(); }
    if (left <= 0 && !ended) { ended = true; e.cancel(); talk = false; phase = 'over'; left = 0; e.end(served + '人をおもてなし'); return; }
    const c = who >= 0 ? guests[who] : null; let sp = 0;
    if (phase === 'gap' && pt > 0.25) come();
    else if (phase === 'in') { c.root.position.x = frame(D.WALK_IN, pt); sp = 2.4; if (pt * FPS >= D.WALK_IN.length) { phase = 'order'; pt = 0; c.root.rotation.y = 0; sp = 0; c.wave?.(); say(); } }
    else if (phase === 'order') { if ((wait -= dt) <= 0) leave(false); }
    else if (phase === 'done') { if (pt > 0.5) leave(true); }
    else if (phase === 'out' && pt > 0.7) {
      const t = pt - 0.7; c.root.rotation.y = Math.PI / 2; c.root.position.x = frame(D.WALK_OUT, t); sp = 2.4;
      if (t < 0.05) for (const k of ITEMS) if (state[k].mode === 'put') { state[k].mode = 'slot'; state[k].t = 0; }
      if (t * FPS >= D.WALK_OUT.length) { phase = 'gap'; pt = 0; }
    }
    for (const g of guests) if (g.root.visible) g.update(dt, g === c ? sp : 0);
    for (const k of ITEMS) {   // 品物: 表のその時刻の数字を置く
      const s = state[k], m = M[k]; s.t += dt;
      if (s.mode === 'put') m.position.fromArray(frame(D.PUT[k][s.spot], s.t));
      else if (s.mode === 'miss') { m.position.fromArray(frame(D.MISS[k], s.t)); if (s.t * FPS >= D.MISS[k].length) { s.mode = 'slot'; s.t = 0; } }
      else { m.position.fromArray(D.SLOTS[k]); if (held === k) m.position.y = D.TOP + D.BOB[Math.floor(e.t * FPS) % D.BOB.length]; }
      under[k].visible = s.mode === 'slot';
    }
    const z = frame(D.SQUASH, catT); M.cat.scale.set(z[0], z[1], z[0]);
    const help = phase === 'order' && bad >= 2 ? q[2][step] : null;   // 2回まちがえたら、正しい所を緑で教える
    for (const p of SPOTS) { ring[p].visible = !!held; ring[p].material = help && held === help[0] && p === help[1] ? okM : rgM; }
  }
  function bubble() {
    const n = q[1].length, two = n > 3, open = phase === 'done' || phase === 'out' || missed, H = two ? 122 : 92;   // 4つに分かれる文は2段
    box(8, 52, 344, H, '#fffdf6f2', 18, '#e6b98a', 2); e.poly('#fffdf6', 118, 51 + H, 146, 51 + H, 126, 68 + H);
    meter(20, 58, 320, 5, wait / PATIENCE[lv], wait < 5 ? '#ff6f73' : '#6ccf9a', '#0000001a');
    const w = two ? 162 : 324 / n, h = two ? 41 : 52; q[1].forEach((c, i) => {
      const seen = (sub || mute || open) && i <= heard, done = c[2] && c[2] <= step, x = 18 + w * (two ? i % 2 : i), y = 69 + (two ? Math.floor(i / 2) * 44 : 0);
      box(x + 2, y, w - 4, h, done ? '#d5f5e2' : i === heard && talk ? '#ffe9b0' : '#f5ecdf', 10);
      if (seen) wrap(c[0], x + w / 2, done || open ? y + (two ? 14 : 17) : y + h / 2, 16, '#4b3550', w - 12, two ? 1 : 2); else label(i <= heard ? '♪' : '…', x + w / 2, y + h / 2, 20, '#b99c86', w);
      if (done || open) label(c[1], x + w / 2, y + (two ? 31 : 42), 12, '#8a6a55', w - 8);
    });
    label(rev ? '★ リベンジの注文（2倍）' : talk ? '聞きながら動いてOK！' : 'ここをタップで もう一度聞く', 180, 40 + H, 11, rev ? '#e0457b' : '#a08672');
  }
  function draw() {
    resize(); gl.render(scene, cam);
    e.hud(0, Math.ceil(left) + ' 秒', combo > 1 ? combo + ' コンボ' : '売り上げ勝負');
    if (q && phase !== 'gap' && phase !== 'in' && phase !== 'over') bubble();
    if (held && phase === 'order') { const [x, y] = spotXY('give'); box(x - 31, y + 12, 62, 20, '#ff5f91', 10); label('手わたす', x, y + 22, 11, '#fff'); }
    if (noteT > 0) { box(80, 182, 200, 36, '#4b3550e8', 18); label(note, 180, 200, 18, '#ffe89a', 186); }
  }
  window.__shop = () => ({ phase, step, order: q, left, scores: e.scores, who, state, h: e.h, scale: e.scale, zoom, HIT: D.HIT, ready: guests.map(g => !!g.glb) });   // 点検用
  return { title: 'えいごで店番', guide: '英語の注文どおりに動こう！ 品物をタップ → 置く場所をタップ。全部聞き終わる前に動いてもOK！', clear: true, instant: true, start() { }, tick, input, draw, pause(p) { if (!p && phase === 'order') say(); }, stop() { W.drop(); } };
}
window.ShopKeep = { prepare };
