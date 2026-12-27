// 英会話の画面(練習・会話・場面ごとの一覧)。場面の中身は kits.js、3Dは world.js から受け取る。口パクは町と同じ faceSpeech.js
import { modelOf } from './practice.js';
import { createReader } from '../../../game/faceSpeech.js';
export const CSS = `
.ct[hidden],.ct [hidden]{display:none!important}
.ct{position:absolute;inset:0;display:flex;flex-direction:column;background:#f6dfc0;color:#4b3550;font-weight:800;overflow:hidden}
.ct .st{position:relative;flex:1;min-height:0;overflow:hidden}.ct canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
.ct .bub{position:absolute;left:12px;right:12px;top:46px;background:#fffdf6f2;border:2px solid #e6b98a;border-radius:18px;padding:10px 12px;font-size:17px;line-height:1.4;min-height:48px}
.ct .bub small{display:block;font-size:13px;color:#8a6a55;margin-top:3px}
.ct .bub .r{display:flex;gap:6px;margin-top:6px;flex-wrap:wrap}
.ct .mini{border:0;border-radius:999px;padding:7px 12px;font:inherit;font-size:12px;background:#f1e3d2;color:#6b4a35}
.ct .low{position:absolute;left:12px;right:12px;bottom:8px}
.ct .top{position:absolute;left:12px;right:12px;top:8px;display:flex;align-items:center;gap:8px;font-size:13px}.ct .top [data-tag]{background:#fffdf6f2;border-radius:999px;padding:5px 12px}.ct .bgi{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}.ct .cdx h3.s{font-size:18px}.ct h2,.ct h3,.ct h4{color:#4b3550;background:none;text-shadow:none}.ct .top .mini{background:#fffdf6f2;min-height:32px}
.ct .goal{margin-bottom:6px;font-size:13px;line-height:2;text-align:center}.ct .goal span{background:#fffdf6f2;border-radius:999px;padding:3px 9px;margin:0 3px;white-space:nowrap}.ct .goal span.on{background:#c9f2d8;color:#1f6b45}
.ct .menu{background:#3d4a43ee;color:#fff;border-radius:12px;padding:7px 10px;font-size:12px;line-height:1.6;text-align:center}
.ct .menu span{white-space:nowrap;margin:0 5px}
.ct .pn{flex:none;background:#fffaf3;border-radius:20px 20px 0 0;padding:10px 14px calc(12px + env(safe-area-inset-bottom,0px));text-align:center;box-shadow:0 -3px 12px #0002}
.ct .you{min-height:24px;font-size:16px;line-height:1.4;overflow-wrap:anywhere}.ct .you em{font-style:normal;color:#a08672;font-size:13px}
.ct .cdx{max-height:52vh;overflow:auto;touch-action:pan-y}.ct .cdx p{margin:4px 0 8px;font-size:14px;line-height:1.65;text-align:left}.ct .cdx h3{margin:2px 0 6px;font-size:21px}.ct .cdx h4{margin:4px 0;font-size:13px;color:#8a6a55}.ct .cdx .btn{margin-top:6px;min-width:200px}
.ct .rep button{display:block;width:100%;border:0;border-radius:12px;background:#f1e3d2;color:#4b3550;font:inherit;font-size:14px;padding:8px 10px;margin:5px 0;text-align:left}.ct .rep b{font-size:16px}.ct .rep small{display:block;font-size:12px;color:#8a6a55}
.ct .pr{font-size:14px;line-height:1.55;margin-bottom:4px}.ct .pr i{display:block;font-style:normal;font-size:12px;color:#c0567c}.ct .pr b{font-size:20px}.ct .pr .bl{font-size:17px}
.ct .hint .rep b{display:inline;font-size:15px}.ct .hint p{margin:4px 0;font-size:13px;text-align:left}.ct .hint{max-height:38vh;overflow:auto;touch-action:pan-y;background:#fff1c9;border-radius:12px;padding:7px 10px;font-size:14px;margin:6px 0;line-height:1.5}.ct .hint b{font-size:17px;display:block}
.ct .ctl{display:flex;align-items:center;justify-content:center;gap:16px;margin-top:6px}
.ct .mic{width:76px;height:76px;border-radius:50%;border:0;font-size:32px;color:#fff;background:linear-gradient(160deg,#ff9db4,#f0688c);box-shadow:0 4px 0 #c94f72}
.ct .mic.on{background:linear-gradient(160deg,#6fdc9f,#2fb872);box-shadow:0 0 0 8px #2fb87240,0 4px 0 #238a55}.ct .mic:disabled{opacity:.4}
.ct .side{border:0;border-radius:14px;min-width:64px;min-height:48px;font:inherit;font-size:12px;background:#efe8f7;color:#4b3550}
.ct form{display:flex;gap:8px;margin-top:8px}.ct form[hidden]{display:none}.ct input{flex:1;min-width:0;font:inherit;font-size:16px;border:2px solid #d9c7b4;border-radius:12px;padding:9px 10px;background:#fff;color:#4b3550;user-select:text;-webkit-user-select:text}
.ct .cv{position:absolute;inset:0;overflow:auto;background:#fff3df;z-index:3;padding:22px 18px calc(22px + env(safe-area-inset-bottom,0px));text-align:center;touch-action:pan-y}
.ct .em{font-size:44px}.ct .sec{background:#fff;border-radius:18px;padding:12px;margin:10px 0}.ct .cv .sec h3{margin:0;font-size:16px}.ct .cv .sec p{margin:4px 0 8px;font-size:13px}.ct .ch{border:2px solid #ead7c2;border-radius:14px;background:#fffaf3;color:#4b3550;font:inherit;font-size:15px;min-height:44px;padding:8px 13px;margin:4px}.ct .ch.ok{background:#e6f7ec;border-color:#a9dfbd}.ct .ch.nx{background:linear-gradient(160deg,#ffb3c6,#f58aa8);border-color:#d0688a;color:#fff}
.ct .goal.in{line-height:2.2}.ct .cv .goal span{background:#fff}.ct .cv .goal span.on{background:#c9f2d8}
.ct .cv h2{margin:8px 0;font-size:22px}.ct .cv p{font-size:14px;line-height:1.7;margin:8px 0}.ct .cv .btn{margin:6px}
.ct .log{background:#fff;border-radius:14px;padding:9px 12px;margin:8px 0;text-align:left;font-size:15px;line-height:1.5;overflow-wrap:anywhere}.ct .log small{color:#8a6a55;display:block;font-size:12px}.ct .log u{text-decoration:none;color:#d2457a;display:block}
.ct .cat{margin:16px 2px 6px;text-align:left;font-size:15px}.ct .tls{display:grid;grid-template-columns:1fr 1fr;gap:8px}.ct .tl{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:space-between;gap:4px;border:2px solid #ead7c2;border-radius:16px;background:#fff;color:#4b3550;font:inherit;font-size:14px;line-height:1.35;min-height:104px;padding:10px 8px 9px}
.ct .tl i{font-style:normal;font-size:28px;line-height:1.1}.ct .tl u{display:block;width:80%;height:6px;border-radius:9px;background:#f1e3d2;text-decoration:none;overflow:hidden}.ct .tl u b{display:block;height:100%;background:#6fdc9f;border-radius:9px}.ct .tl.ok{background:#eefaf2;border-color:#a9dfbd}.ct .tl:disabled{opacity:.55}.ct .tl.go{border-color:#f58aa8;opacity:1}`;

// K=場面の中身(kits.js)、W=3Dの部屋(world.js)、o=町とのつなぎ
export function play(box, W, K, o) {
  const { ch, gl, scene, cam } = W, SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const el = document.createElement('div'); el.className = 'ct';
  el.innerHTML = `<style>${CSS}</style><div class="st"><div class="top"><button class="mini" data-hm>← もどる</button><span data-tag></span></div>
    <div class="bub" data-bub><div data-en></div><small data-ja hidden></small><div class="r"><button class="mini" data-re>🔊 もう一回</button><button class="mini" data-slow>🐢 ゆっくり</button><button class="mini" data-tr>訳</button><button class="mini" data-nt>❓ 解説</button></div></div>
    <div class="low"><div class="goal" data-goal></div><div class="menu" data-menu>${K.board || ''}</div></div></div>
    <div class="pn"><div class="cdx" data-card hidden></div><div data-play><div class="pr" data-pr hidden></div><div class="you" data-you></div><div class="hint" data-hint hidden></div><div class="ctl"><button class="side" data-hb>💡<br>ヒント</button><button class="mic" data-mic aria-label="英語で話す">🎤</button><button class="side" data-kb>⌨️<br>文字で</button></div>
    <form data-f hidden><input data-in lang="en" autocomplete="off" autocapitalize="sentences" enterkeyhint="send" placeholder="英語で返事を書く" aria-label="英語で返事を書く"><button class="btn">送る</button></form></div></div><div class="cv" data-cv></div>`;
  box.appendChild(el); const $ = k => el.querySelector(`[data-${k}]`), st = el.querySelector('.st'); st.prepend(...(W.back ? [W.back] : []), gl.domElement);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const memo = Object.assign({ done: {}, talk: 0 }, o.memo?.get()), keep = () => { try { o.memo?.set(memo); } catch (e) { } };
  // onHear=声(文字)を受け取る相手。会話(talkHear)か、練習(drillHear)
  let noted = false, talk = null, D = null, stuck = new Set(), line = null, live = true, rec = null, micOk = false, onHear = null, hintN = -1, cb = null, raf = 0, last = 0, wait = 0, t0 = Date.now();
  const later = (f, ms) => { clearTimeout(wait); wait = setTimeout(() => { if (live) f(); }, ms); };
  // --- 声(読み上げと口パク) ---
  const reader = createReader(window, m => { if (reader.active || !cb) return; const f = cb; cb = null; ch.faceVoice?.(null); f(m); });
  const hush = () => { cb = null; reader.stop(); ch.faceVoice?.(null); };
  function say(text, rate, done, face = true) { hush(); cb = done || (() => { }); if (face) ch.faceVoice?.(reader.sample); reader.play(text, 'en-US', rate); }
  function speak(slow, then) { say(line.en, slow ? 0.65 : 0.95, () => then && then()); }
  const autoListen = () => { if (micOk) listen(); };
  // --- 聞き取り(スマホ・ブラウザの音声認識) ---
  function stopMic() { const r = rec; rec = null; if (r) try { r.abort(); } catch (e) { } }
  function listen() {
    if (!SR || rec || !live || !onHear) return; hush();
    const r = rec = new SR(); let alts = [], text = '', err = ''; r.lang = 'en-US'; r.interimResults = true; r.continuous = false; r.maxAlternatives = 4;
    const guard = setTimeout(() => { try { r.stop(); } catch (e) { } }, 12000);
    r.onresult = e => { const R = [...e.results]; text = R.map(x => x[0].transcript).join(' ').trim(); const z = R[R.length - 1]; alts = R.length === 1 && z.isFinal ? [...z].map(a => a.transcript) : [text]; if (rec === r) $('you').innerHTML = `<em>聞いてるよ…</em> ${esc(text)}`; };
    r.onerror = e => { err = e.error; };
    r.onend = () => { clearTimeout(guard); if (rec !== r) return; rec = null; paint();
      if (text) { micOk = true; onHear?.(alts.length ? alts : [text]); return; }
      if (err === 'not-allowed' || err === 'service-not-allowed') { micOk = false; you('マイクが使えないみたい。設定で許可するか、「文字で」答えてね。'); form(true); }
      else if (err === 'network' || err === 'language-not-supported' || err === 'audio-capture') { you('この端末では聞き取れないみたい。「文字で」答えてね。'); form(true); }
      else { micOk = false; you('ゆっくりで大丈夫。話せるときに 🎤 を押してね。'); } };
    try { r.start(); you('🎤 どうぞ、英語で話してね'); } catch (e) { clearTimeout(guard); rec = null; you('もう一度 🎤 を押してね。'); }
    paint();
  }
  const you = s => { $('you').innerHTML = s ? `<em>${esc(s)}</em>` : ''; };
  const form = on => { $('f').hidden = !on; };
  function paint() { const m = $('mic'); m.classList.toggle('on', !!rec); m.textContent = rec ? '👂' : '🎤'; m.disabled = !SR; }
  function show(l, secret) { line = l; $('bub').hidden = !l; if (!l) return; $('en').textContent = secret ? '🔊 ……' : l.en; $('ja').textContent = l.ja; $('ja').hidden = true; }
  const quiet = () => { clearTimeout(wait); stopMic(); hush(); paint(); };
  const menu = on => { $('menu').hidden = !on || !K.board; };
  // 説明の札(押すまで待つ)。札が出ている間は、マイクを出さない
  function card(html, btn, go) { onHear = null; const c = $('card'); c.innerHTML = html + `<button class="btn" data-ok>${btn}</button>`; c.hidden = false; $('play').hidden = true; c.querySelectorAll('[data-say]').forEach(b => { b.onclick = () => { quiet(); say(b.dataset.say, 0.85, null, false); }; }); c.querySelector('[data-ok]').onclick = go; }
  const uncard = () => { $('card').hidden = true; $('play').hidden = false; };
  const rep = L => `<div class="rep">${L.map(([en, ja]) => `<button data-say="${esc(en)}">🔊 <b>${esc(en)}</b><small>${esc(ja)}</small></button>`).join('')}</div>`;
  const box2 = html => { const h = $('hint'); h.hidden = !html; h.innerHTML = html || ''; h.querySelectorAll('[data-say]').forEach(b => { b.onclick = () => { quiet(); say(b.dataset.say, 0.8, null, false); }; }); return h; };

  // ===== 練習 =====
  function drill(list, title, key) {
    quiet(); D = { list: [...list], i: -1, title, key, need: [], help: [] }; talk = null; t0 = Date.now(); closeCover(); W.clear?.(); $('goal').hidden = $('menu').hidden = $('nt').hidden = true; form(!SR); o.start?.(); step();
  }
  function step() {
    quiet(); D.i++; D.miss = 0;
    if (D.i >= D.list.length) { if (D.second || !D.need.length) return drillEnd(); D.second = true; D.list.push(...D.need); }   // 言えなかった物だけ、最後にもう1回
    const it = D.list[D.i], p = it.p, f = it.f; box2(''); you(''); $('pr').hidden = true; onHear = null;
    $('tag').textContent = `${D.second ? 'もう一度・' : ''}${D.title}　${D.i + 1}/${D.list.length}`;
    if (it.t === 'card') { show({ en: p.en, ja: p.ja }); $('ja').hidden = false; card(`<p>${esc(p.why)}</p><h4>返し方</h4>${rep(p.rep)}`, '返してみる', step); speak(false); return; }
    if (it.t === 'intro') { show(null); card(`<h3>${esc(f.en)}</h3><p><b>${esc(f.ja)}</b><br>${esc(f.feel)}</p>${rep([[f.items[0].en, f.items[0].ja]])}`, '練習する', step); say(f.items[0].en, 0.9); return; }
    uncard(); onHear = drillHear; const pr = $('pr'); pr.hidden = false;
    const blank = f && K.blank(it);
    if (it.t === 'reply') { show(p); pr.innerHTML = `<i>返事をしよう</i>${p.rep.map(r => esc(r[1])).join('<br>')}`; speak(false, autoListen); }
    else if (it.t === 'rush') { show(p, true); pr.innerHTML = '<i>声だけ聞いて、すぐ返そう</i>'; speak(false, autoListen); }
    else if (it.t === 'copy') { show(null); pr.innerHTML = `<i>まねして言おう</i><b>${esc(it.en)}</b><br>${esc(it.ja)}`; say(it.en, 0.85, autoListen); }
    else {
      pr.innerHTML = it.t === 'swap' ? `<i>入れかえて言おう</i><b>${it.icon} ${esc(it.it)}</b>${blank ? `<br><span class="bl">${esc(blank)}</span>` : ''}` : `<i>こんな時、何て言う?</i><b>${it.icon} ${esc(it.it)}</b>`;
      show(it.ask ? { en: it.ask[0], ja: it.ask[1] } : null); if (it.ask) speak(false, it.t === 'swap' ? autoListen : null); else if (it.t === 'swap') later(autoListen, 500);
    }
    if (!micOk && SR) you('🎤 を押して、英語で言ってね');
  }
  function answerCard() {   // 答えを見せる。もう一度言ってもいいし、つぎへ進んでもいい
    const it = D.list[D.i], m = modelOf(it); if (!D.need.includes(it)) { D.need.push(it); D.help.push(m); o.learn?.({ kind: 'sentence', en: m.en, ja: m.ja, src: K.src }); }
    if (it.t === 'rush') $('en').textContent = it.p.en;
    box2(`<b>${esc(m.en)}</b>${esc(m.ja)}<br><button class="mini" data-say="${esc(m.en)}">🔊 お手本</button> <button class="mini" data-nx>つぎへ</button>`).querySelector('[data-nx]').onclick = step;
  }
  function drillHear(alts) {
    const it = D.list[D.i], j = K.judge(it, alts); if (!j) return;
    $('you').innerHTML = `<em>${j.ok ? 'あなた' : 'こう聞こえたよ'}:</em> ${esc(j.you)}`;
    if (j.ok) { onHear = null; if (it.t === 'rush') $('en').textContent = it.p.en; const m = modelOf(it); box2(`✅ ${esc(j.msg)}${it.p ? '' : `<b>${esc(m.en)}</b>`}`); o.sfx?.play('point'); later(step, j.msg === '通じた!' ? 1300 : 2300); return; }
    D.miss++; if (D.miss >= 2) { answerCard(); later(() => say(modelOf(it).en, 0.8, autoListen, false), 250); }
    else { box2('💡 ' + esc(j.msg)); if (line) later(() => speak(true, autoListen), 250); else later(autoListen, 1200); }
  }
  function drillEnd() {
    const d = D, sec = (Date.now() - t0) / 1000; onHear = null; if (d.key) { memo.done[d.key] = 1; keep(); }
    const n = nextUp();
    cover(`<div class="em">🎉</div><h2>${esc(d.title)}、できた!</h2>${d.help.length ? `<p>もう一度見ておこう</p>${d.help.map(m => `<div class="log"><b>${esc(m.en)}</b><small>${esc(m.ja)}</small></div>`).join('')}` : '<p>ぜんぶ、自分の力で通じたね!</p>'}<button class="btn" data-a="${n.a}">つぎ: ${esc(n.ja)}</button><br><button class="btn sub" data-a="again">もう一回</button><button class="btn sub" data-a="home">一覧へ</button>`, { again: () => drill(d.list.slice(0, d.list.length - (d.second ? d.need.length : 0)), d.title, d.key) });
    o.finish?.(sec);
  }

  // ===== 会話 =====
  const mission = () => K.missions[memo.talk % K.missions.length];
  const goals = () => { $('goal').innerHTML = '🎯 ' + talk.goals().map(g => `<span class="${g.ok ? 'on' : ''}">${g.ok ? '✅ ' : ''}${esc(g.ja)}</span>`).join(''); };
  const at = () => K.at(talk);
  function hint(n) {
    hintN = n; menu(true); noted = false; if (n < 1) return box2(''); stuck.add(at()); const m = talk.model();
    box2(n === 1 ? '💡 ' + esc(talk.tip()) : `<b>${esc(m.en)}</b>${esc(m.ja)}<br><button class="mini" data-say="${esc(m.en)}">🔊 お手本を聞く</button>`);
  }
  function talkHear(alts) {
    const a = at(), r = talk.reply(alts); if (!r) return; const e = talk.S.log[talk.S.log.length - 1]; if (!r.ok) stuck.add(a);
    $('you').innerHTML = `<em>${r.ok ? 'あなた' : 'こう聞こえたよ'}:</em> ${esc(r.ok && e ? e.you : [].concat(alts)[0])}`;
    show(r.say); hint(r.ok ? 0 : r.hint); goals();
    if (r.serve) { W.serve?.(r.serve); o.sfx?.play('point'); } if (r.oops) ch.bow?.(); if (r.done) { onHear = null; if (K.bow) ch.bow?.(); }
    later(() => speak(r.slow, () => { if (r.done) end(); else autoListen(); }), 250);   // マイクを切ってすぐは、声が出ない端末がある
  }
  function begin() {
    quiet(); D = null; const m = mission(); talk = K.talk(memo.talk); stuck = new Set(); t0 = Date.now(); W.clear?.(); closeCover(); hintN = 0; box2(''); $('pr').hidden = true; form(!SR); $('tag').textContent = K.place;
    $('goal').hidden = $('nt').hidden = false; menu(true); goals(); show(null); o.start?.();
    card(`${K.lead ? `<p>${esc(K.lead)}</p>` : ''}<h4>🎯 今回の目的</h4><h3${K.lead ? ' class="s"' : ''}>${esc(m.ja)}</h3><p>言い方は自由。伝わると、上の札に ✅ がつくよ。<br>分からないセリフは「❓ 解説」を押してね。</p>`, K.go, () => { uncard(); onHear = talkHear; you(SR ? '聞きおわったら 🎤 を押して、英語で答えてね' : 'この端末は声の聞き取りに対応していないので、文字で答えてね'); show(talk.start().say); speak(false, autoListen); });
  }
  function end() {
    const L = talk.S.log, G = talk.goals(), all = G.every(g => g.ok), weak = K.weak(stuck), fin = K.end(talk, all); memo.talk++; memo.done.talk = 1; keep();
    for (const x of L) if (x.better) o.learn?.({ kind: 'sentence', en: x.better, ja: x.ja, src: K.src });
    cover(`<div class="em">${all ? '🎯' : K.icon}</div><h2>${esc(fin[0])}</h2><p>${esc(fin[1])}</p><p class="goal in">${G.map(g => `<span class="${g.ok ? 'on' : ''}">${g.ok ? '✅' : '・'} ${esc(g.ja)}</span>`).join('')}</p>
      ${weak.length ? '<button class="btn" data-a="weak">つまずいた所を練習する</button><br>' : ''}<button class="btn${weak.length ? ' sub' : ''}" data-a="talk">つぎの目的でもう一回</button><button class="btn sub" data-a="home">一覧へ</button>
      ${L.map(x => `<div class="log"><small>${esc(K.role)}: ${esc(x.q)}</small>${esc(x.you)}${x.better ? `<u>→ ${K.better}: ${esc(x.better)}</u>` : ''}${x.good ? `<u>→ ${x.good}</u>` : ''}</div>`).join('')}`, { weak: () => drill(weak, 'つまずいた所', null) });
    o.finish?.((Date.now() - t0) / 1000);
  }

  // ===== 一覧 =====
  const nextUp = () => K.plan.find(x => !memo.done[x.a]) || K.plan[K.plan.length - 1];
  const RUN = { talk: begin, home, exit: () => (o.back || o.exit)?.() };
  for (const x of K.plan) if (x.list) RUN[x.a] = () => drill(x.list(), x.title, x.a);
  function closeCover() { $('cv').hidden = true; $('cv').style.display = 'none'; }
  function cover(html, more = {}) { onHear = null; const c = $('cv'); c.innerHTML = html; c.hidden = false; c.style.display = ''; c.scrollTop = 0; c.querySelectorAll('[data-a]').forEach(b => { b.onclick = more[b.dataset.a] || RUN[b.dataset.a]; }); }
  function home() {
    quiet(); D = null; talk = null; const n = nextUp().a, b = (a, ja) => `<button class="ch${memo.done[a] ? ' ok' : ''}${n === a ? ' nx' : ''}" data-a="${a}">${memo.done[a] ? '✅ ' : ''}${esc(ja)}</button>`;
    cover(`<div class="em">${K.icon}</div><h2>${esc(K.title)}</h2><p>${esc(K.lead || '練習してから、お店に入ろう。すぐにお店へ行ってもOK。')}</p>
      <div class="sec"><h3>1. ${K.head1}</h3><p>${K.text1}</p>${b('p', 'おぼえる')}${b('r', '声だけで返す')}</div>
      <div class="sec"><h3>2. 自分の言い回し</h3><p>まねする → 入れかえる → 場面だけ見て言う。</p>${K.plan.filter(x => x.frame).map(x => b(x.a, x.ja)).join('')}</div>
      <div class="sec"><h3>3. ${K.place}</h3><p>🎯 ${esc(mission().ja)}</p>${b('talk', K.enter)}</div>
      <button class="btn sub" data-a="exit">← ほかの場面</button><p style="font-size:12px;color:#8a6a55">声の聞き取りは、スマホやブラウザの機能を使います。声が Apple や Google などに送られることがあります。</p>`);
  }
  const moving = () => !onHear && $('card').hidden;   // 通じたあと、つぎへ進む途中。ここでボタンを押されても、進む合図を消さない
  $('mic').onclick = () => { if (moving()) return; if (rec) { try { rec.stop(); } catch (e) { } } else { clearTimeout(wait); listen(); } };
  $('re').onclick = () => { if (moving()) return; clearTimeout(wait); stopMic(); paint(); speak(false); }; $('slow').onclick = () => { if (moving()) return; clearTimeout(wait); stopMic(); paint(); speak(true); };
  $('tr').onclick = () => { $('ja').hidden = !$('ja').hidden; }; $('hm').onclick = home;
  $('nt').onclick = $('en').onclick = () => { const n = talk && onHear && K.note(at()); if (!n) return; if (noted) return hint(0); quiet(); noted = $('menu').hidden = true; box2(`<b>${esc(n.en)}</b>${esc(n.ja)}<p>${esc(n.why)}</p>返し方${rep(n.rep)}`); };
  $('hb').onclick = () => { if (D) { if (onHear) answerCard(); } else if (talk && onHear) hint(Math.min(2, Math.max(0, hintN) + 1)); };
  $('kb').onclick = () => { stopMic(); paint(); form($('f').hidden); if (!$('f').hidden) $('in').focus(); };
  $('f').onsubmit = e => { e.preventDefault(); const v = $('in').value.trim(); if (!v || !onHear) return; quiet(); $('in').value = ''; onHear([v]); };
  home();
  // --- 画面 ---
  const size = () => { const w = st.clientWidth, h = st.clientHeight; if (!w || !h) return; gl.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }, ro = new ResizeObserver(size); ro.observe(st); size();
  const hide = () => { if (document.hidden) return quiet(); if (!$('cv').hidden || !moving()) return; if (D) step(); else if (talk?.S.done) end(); };   // 進む途中で画面を閉じても、もどったら続きから
  document.addEventListener('visibilitychange', hide);
  const f = ts => { if (!live) return; raf = requestAnimationFrame(f); const dt = Math.min(0.05, (ts - (last || ts)) / 1000); last = ts; ch.update(dt, 0); gl.render(scene, cam); }; raf = requestAnimationFrame(f);
  window.__cafe = () => ({ S: talk?.S, model: D ? D.list[D.i] && modelOf(D.list[D.i]) : talk?.model(), drill: D && { i: D.i, n: D.list.length, t: D.list[D.i]?.t }, listening: !!rec, speaking: reader.playing, mouth: reader.sample() });   // 点検用
  return { stop() { live = false; clearTimeout(wait); cancelAnimationFrame(raf); stopMic(); hush(); ro.disconnect(); document.removeEventListener('visibilitychange', hide); el.remove(); W.drop(); } };
}
