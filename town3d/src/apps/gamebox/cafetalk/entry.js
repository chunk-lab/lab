// カフェの英会話(お試し)の本体。受け答えは brain.js、口パクは町と同じ faceSpeech.js、部屋と小物は店番と同じ。位置・カメラは決まった数字を置くだけ
import { createTalk, MENU } from './brain.js';
import { createReader } from '../../../game/faceSpeech.js';
import { ROOM } from '../shopkeep/data.js';
const CAM = { pos: [0, 1.95, 3.3], x: -0.13, fov: 40 }, WHO = [0, 0, -0.62], GIVE = [0.34, 0.86, 0.34];
const PROP = { coffee: 'red', latte: 'blue', tea: 'tea', juice: 'blue', donut: 'donut', cake: 'cake', sandwich: 'sand', cookie: 'donut' }, ITEMS = ['red', 'blue', 'tea', 'donut', 'cake', 'sand'];
const CSS = `
.ct [hidden]{display:none!important}
.ct{position:absolute;inset:0;display:flex;flex-direction:column;background:#f6dfc0;color:#4b3550;font-weight:800;overflow:hidden}
.ct .st{position:relative;flex:1;min-height:0;overflow:hidden}.ct canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
.ct .bub{position:absolute;left:12px;right:12px;top:10px;background:#fffdf6f2;border:2px solid #e6b98a;border-radius:18px;padding:10px 12px;font-size:17px;line-height:1.4;min-height:48px}
.ct .bub small{display:block;font-size:13px;color:#8a6a55;margin-top:3px}
.ct .bub .r{display:flex;gap:6px;margin-top:6px}
.ct .mini{border:0;border-radius:999px;padding:7px 12px;font:inherit;font-size:12px;background:#f1e3d2;color:#6b4a35}
.ct .menu{position:absolute;left:12px;right:12px;bottom:8px;background:#3d4a43ee;color:#fff;border-radius:12px;padding:7px 10px;font-size:12px;line-height:1.6;text-align:center}
.ct .menu span{white-space:nowrap;margin:0 5px}
.ct .pn{flex:none;background:#fffaf3;border-radius:20px 20px 0 0;padding:10px 14px calc(12px + env(safe-area-inset-bottom,0px));text-align:center;box-shadow:0 -3px 12px #0002}
.ct .you{min-height:24px;font-size:16px;line-height:1.4;overflow-wrap:anywhere}.ct .you em{font-style:normal;color:#a08672;font-size:13px}
.ct .hint{background:#fff1c9;border-radius:12px;padding:7px 10px;font-size:14px;margin:6px 0;line-height:1.5}.ct .hint b{font-size:17px;display:block}
.ct .ctl{display:flex;align-items:center;justify-content:center;gap:16px;margin-top:6px}
.ct .mic{width:76px;height:76px;border-radius:50%;border:0;font-size:32px;color:#fff;background:linear-gradient(160deg,#ff9db4,#f0688c);box-shadow:0 4px 0 #c94f72}
.ct .mic.on{background:linear-gradient(160deg,#6fdc9f,#2fb872);box-shadow:0 0 0 8px #2fb87240,0 4px 0 #238a55}.ct .mic:disabled{opacity:.4}
.ct .side{border:0;border-radius:14px;min-width:64px;min-height:48px;font:inherit;font-size:12px;background:#efe8f7;color:#4b3550}
.ct form{display:flex;gap:8px;margin-top:8px}.ct form[hidden]{display:none}.ct input{flex:1;min-width:0;font:inherit;font-size:16px;border:2px solid #d9c7b4;border-radius:12px;padding:9px 10px;background:#fff;color:#4b3550;user-select:text;-webkit-user-select:text}
.ct .cv{position:absolute;inset:0;overflow:auto;background:#fff3df;z-index:3;padding:22px 18px calc(22px + env(safe-area-inset-bottom,0px));text-align:center;touch-action:pan-y}
.ct .cv h2{margin:8px 0;font-size:22px}.ct .cv p{font-size:14px;line-height:1.7;margin:8px 0}.ct .cv .btn{margin:6px}
.ct .log{background:#fff;border-radius:14px;padding:9px 12px;margin:8px 0;text-align:left;font-size:15px;line-height:1.5;overflow-wrap:anywhere}.ct .log small{color:#8a6a55;display:block;font-size:12px}.ct .log u{text-decoration:none;color:#d2457a;display:block}`;

async function prepare(lib, box) {
  const { T } = lib, scene = new T.Scene(); scene.background = new T.Color(0xf6dfc0);
  const gltf = await new lib.GLTFLoader().setMeshoptDecoder(lib.MeshoptDecoder).loadAsync(lib.shop + 'shop.glb?v=' + encodeURIComponent(lib.rev));
  const M = {}, mats = new Set(), prop = new T.MeshToonMaterial({ vertexColors: true }); mats.add(prop);
  for (const o of [...gltf.scene.children]) { M[o.name] = o; o.traverse(m => { if (m.isMesh) m.material = prop; }); scene.add(o); }
  for (const k of ITEMS) if (M[k]) { M[k].position.fromArray(GIVE); M[k].visible = false; } for (const k of ['tray', 'basket']) if (M[k]) M[k].visible = false;
  const std = c => { const m = new T.MeshStandardMaterial({ color: c, roughness: 0.9 }); mats.add(m); return m; }, wall = new T.Mesh(new T.PlaneGeometry(9, 5), std(0xffe8d6)), floor = new T.Mesh(new T.PlaneGeometry(9, 8), std(0xb98a62));
  wall.position.set(0, 2.5, -2.6); floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, 1.2); scene.add(wall, floor);
  for (const [id, x, z, y] of ROOM) { const it = lib.ITEM[id]; if (!it) continue; const f = new T.Group(); it.build(f); f.position.set(x, y, z); scene.add(f); }
  scene.add(new T.HemisphereLight(0xffffff, 0xe8c0a0, 1.6)); const sun = new T.DirectionalLight(0xfff0d8, 1.2); sun.position.set(2.5, 5, 4); scene.add(sun);
  const ch = lib.useGlb(lib.makeCharacter(lib.LOOKS.mio), lib.who, { first: true }); ch.root.position.fromArray(WHO); scene.add(ch.root); await ch.glbReady;
  const gl = new T.WebGLRenderer({ antialias: true }); gl.setPixelRatio(Math.min(2, devicePixelRatio)); gl.outputColorSpace = T.SRGBColorSpace;
  const cam = new T.PerspectiveCamera(CAM.fov, 1, 0.1, 40); cam.position.fromArray(CAM.pos); cam.rotation.x = CAM.x;
  const drop = () => { ch.glbOff?.(); [wall, floor].forEach(m => m.geometry.dispose()); Object.values(M).forEach(o => o.traverse(x => x.geometry?.dispose())); mats.forEach(m => m.dispose()); gl.dispose(); gl.forceContextLoss?.(); gl.domElement.remove(); };
  return { drop, open: o => cafe(box, { scene, ch, gl, cam, M, drop }, o) };
}

function cafe(box, W, o) {
  const { ch, gl, scene, cam, M } = W, SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const el = document.createElement('div'); el.className = 'ct';
  el.innerHTML = `<style>${CSS}</style><div class="st"><div class="bub"><div data-en></div><small data-ja hidden></small><div class="r"><button class="mini" data-re>🔊 もう一回</button><button class="mini" data-slow>🐢 ゆっくり</button><button class="mini" data-tr>訳</button></div></div>
    <div class="menu">${Object.values(MENU).map(m => `<span>${m.icon} ${m.a.replace(/^an? (piece of )?/, '')} $${m.price}</span>`).join(' ')}</div></div>
    <div class="pn"><div class="you" data-you></div><div class="hint" data-hint hidden></div><div class="ctl"><button class="side" data-hb>💡<br>ヒント</button><button class="mic" data-mic aria-label="英語で話す">🎤</button><button class="side" data-kb>⌨️<br>文字で</button></div>
    <form data-f hidden><input data-in lang="en" autocomplete="off" autocapitalize="sentences" enterkeyhint="send" placeholder="英語で返事を書く" aria-label="英語で返事を書く"><button class="btn">送る</button></form></div><div class="cv" data-cv></div>`;
  box.appendChild(el); const $ = k => el.querySelector(`[data-${k}]`), st = el.querySelector('.st'); st.prepend(gl.domElement);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  let talk, line = null, live = true, rec = null, micOk = false, busy = false, hintN = -1, cb = null, raf = 0, last = 0, wait = 0, t0 = Date.now();
  // --- 声(読み上げと口パク) ---
  const reader = createReader(window, m => { if (reader.active || !cb) return; const f = cb; cb = null; ch.faceVoice?.(null); f(m); });
  const hush = () => { cb = null; reader.stop(); ch.faceVoice?.(null); };
  function say(text, rate, done, face = true) { hush(); cb = done || (() => { }); if (face) ch.faceVoice?.(reader.sample); reader.play(text, 'en-US', rate); }
  function speak(slow, then) { busy = true; paint(); say(line.en, slow ? 0.65 : 0.95, () => { busy = false; paint(); then && then(); }); }
  // --- 聞き取り(スマホ・ブラウザの音声認識) ---
  function stopMic() { const r = rec; rec = null; if (r) try { r.abort(); } catch (e) { } }
  function listen() {
    if (!SR || rec || !live || talk.S.done) return; hush(); busy = false;
    const r = rec = new SR(); let alts = [], text = '', err = ''; r.lang = 'en-US'; r.interimResults = true; r.continuous = false; r.maxAlternatives = 4;
    const guard = setTimeout(() => { try { r.stop(); } catch (e) { } }, 12000);
    r.onresult = e => { const R = [...e.results]; text = R.map(x => x[0].transcript).join(' ').trim(); const z = R[R.length - 1]; alts = R.length === 1 && z.isFinal ? [...z].map(a => a.transcript) : [text]; if (rec === r) $('you').innerHTML = `<em>聞いてるよ…</em> ${esc(text)}`; };
    r.onerror = e => { err = e.error; };
    r.onend = () => { clearTimeout(guard); if (rec !== r) return; rec = null; paint();
      if (text) { micOk = true; answer(alts.length ? alts : [text]); return; }
      if (err === 'not-allowed' || err === 'service-not-allowed') { micOk = false; you('マイクが使えないみたい。設定で許可するか、「文字で」答えてね。'); form(true); }
      else if (err === 'network' || err === 'language-not-supported' || err === 'audio-capture') { you('この端末では聞き取れないみたい。「文字で」答えてね。'); form(true); }
      else { micOk = false; you('ゆっくりで大丈夫。話せるときに 🎤 を押してね。'); } };
    try { r.start(); you('🎤 どうぞ、英語で話してね'); } catch (e) { clearTimeout(guard); rec = null; you('もう一度 🎤 を押してね。'); }
    paint();
  }
  const you = s => { $('you').innerHTML = `<em>${esc(s)}</em>`; };
  const form = on => { $('f').hidden = !on; };
  function paint() { const m = $('mic'); m.classList.toggle('on', !!rec); m.textContent = rec ? '👂' : '🎤'; m.disabled = !SR; }
  function show(l) { line = l; $('en').textContent = l.en; $('ja').textContent = l.ja; }
  function hint(n) {
    hintN = n; const h = $('hint'); h.hidden = n < 1; if (n < 1) return; const m = talk.model();
    h.innerHTML = n === 1 ? '💡 ' + talk.tip() : `<b>${esc(m.en)}</b>${esc(m.ja)}<br><button class="mini" data-m>🔊 お手本を聞く</button>`;
    const b = h.querySelector('[data-m]'); if (b) b.onclick = () => { stopMic(); busy = false; paint(); say(m.en, 0.8, null, false); };
  }
  function answer(alts) {
    const r = talk.reply(alts); if (!r) return; const e = talk.S.log[talk.S.log.length - 1];
    $('you').innerHTML = `<em>${r.ok ? 'あなた' : 'こう聞こえたよ'}:</em> ${esc(r.ok && e ? e.you : [].concat(alts)[0])}`;
    show(r.say); hint(r.ok ? 0 : r.hint);
    if (r.serve) { const m = M[PROP[r.serve]]; if (m) m.visible = true; o.sfx?.play('point'); } if (r.oops) ch.bow?.(); if (r.done) ch.wave?.();
    clearTimeout(wait); wait = setTimeout(() => { if (live) speak(r.slow, () => { if (r.done) end(); else if (micOk) listen(); }); }, 250);   // マイクを切ってすぐは、声が出ない端末がある
  }
  function begin() {
    talk = createTalk(); t0 = Date.now(); for (const k of ITEMS) if (M[k]) M[k].visible = false; $('cv').hidden = true; $('cv').style.display = 'none'; hint(0); form(!SR);
    you(SR ? '聞きおわったら 🎤 を押して、英語で答えてね' : 'この端末は声の聞き取りに対応していないので、文字で答えてね'); show(talk.start().say); ch.wave?.(); o.start?.(); speak(false, null); $('mic').focus?.();
  }
  function cover(html) { const c = $('cv'); c.innerHTML = html; c.hidden = false; c.style.display = ''; c.scrollTop = 0; c.querySelector('[data-go]').onclick = begin; c.querySelector('[data-x]').onclick = o.exit; }
  function end() {
    const L = talk.S.log, sold = talk.S.sold && !talk.S.where;
    for (const x of L) if (x.better) o.learn?.({ kind: 'sentence', en: x.better, ja: x.ja, src: 'カフェで英会話' });
    cover(`<div style="font-size:44px">☕</div><h2>${sold ? '売り切れ、残念!' : '注文できた!'}</h2><p>${sold ? 'でも、ちゃんと英語で断れたね。' : esc(talk.orderJa()) + ' ・ $' + talk.total()}</p>${L.map(x => `<div class="log"><small>店員さん: ${esc(x.q)}</small>${esc(x.you)}${x.better ? `<u>→ もっと自然に: ${esc(x.better)}</u>` : ''}${x.good ? `<u>→ ${x.good}</u>` : ''}</div>`).join('')}<button class="btn" data-go>もう一回</button><button class="btn sub" data-x>おわる</button>`);
    o.finish?.((Date.now() - t0) / 1000);
  }
  $('mic').onclick = () => { if (rec) { try { rec.stop(); } catch (e) { } } else { clearTimeout(wait); listen(); } };
  $('re').onclick = () => { stopMic(); speak(false); }; $('slow').onclick = () => { stopMic(); speak(true); };
  $('tr').onclick = () => { $('ja').hidden = !$('ja').hidden; }; $('hb').onclick = () => hint(Math.min(2, Math.max(0, hintN) + 1));
  $('kb').onclick = () => { stopMic(); paint(); form($('f').hidden); if (!$('f').hidden) $('in').focus(); };
  $('f').onsubmit = e => { e.preventDefault(); const v = $('in').value.trim(); if (!v || talk.S.done) return; stopMic(); hush(); paint(); $('in').value = ''; answer([v]); };
  cover(`<div style="font-size:52px">☕</div><h2>カフェで英会話</h2><p>店員さんに、英語で注文してみよう。<br>答え方は自由。短くても、まちがえても大丈夫。</p><p>「What do you recommend?」と、こちらから聞いてもOK。</p><button class="btn" data-go>お店に入る</button><button class="btn sub" data-x>やめる</button><p style="font-size:12px;color:#8a6a55">声の聞き取りは、スマホやブラウザの機能を使います。声が Apple や Google などに送られることがあります。</p>`);
  // --- 画面 ---
  const size = () => { const w = st.clientWidth, h = st.clientHeight; if (!w || !h) return; gl.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }, ro = new ResizeObserver(size); ro.observe(st); size();
  const hide = () => { if (document.hidden) { stopMic(); hush(); busy = false; paint(); } }; document.addEventListener('visibilitychange', hide);
  const f = ts => { if (!live) return; raf = requestAnimationFrame(f); const dt = Math.min(0.05, (ts - (last || ts)) / 1000); last = ts; ch.update(dt, 0); gl.render(scene, cam); }; raf = requestAnimationFrame(f);
  window.__cafe = () => ({ S: talk?.S, busy, listening: !!rec, speaking: reader.playing, mouth: reader.sample() });   // 点検用
  return { stop() { live = false; clearTimeout(wait); cancelAnimationFrame(raf); stopMic(); hush(); ro.disconnect(); document.removeEventListener('visibilitychange', hide); el.remove(); W.drop(); } };
}
window.CafeTalk = { prepare };
