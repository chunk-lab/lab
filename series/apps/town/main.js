/* 街アプリ：真ん中に自宅、周りに学校・図書館・ショップ・ゲームセンター。建物をタップして施設に入る。
   施設の中身は PLACES を書きかえる（game＝games/index.js の id、opts＝ゲームに渡す指定） */
import { createCore } from '../../core/index.js';
import '../../core/ui.css';
import './town.css';
import { GAMES } from '../../games/index.js';
import { createBooks } from '../../games/library/books.js';
import { PLAYS, WANTS } from '../../core/plays.js';
import { createTour } from './tour.js';
import './tour.css';
import { PHRASES } from './phrases.js';
import { createStore } from '../../core/store.js';
import { createMode } from './mode.js';
import { watchUpdate } from './update.js';
watchUpdate();   // 新しい版が公開されていたら、開いたときに読み直す

const core = createCore(window.__APP__);
core.openGame = (g, o) => { if (!GAMES[g]) { core.ui.toast('このアプリには「' + g + '」が入っていません'); return; } Promise.resolve(core.host.open(GAMES[g], o || {})).catch(e => { console.error(e); core.ui.toast('開けませんでした:' + String(e && e.message || e).slice(0, 80)); }); };
core.books = createBooks(core);
// 英ラボなどは開いたときに読む。起動時に街と回線を取り合わない。
/* 施設：中身は遊びの属性表(core/plays.js)の place から作る（2Dも3Dも同じ）。extra は表にない入口 */
const PLACES = {
  school: { n: '学校', img: 'school', sub: '勉強する(身につける)', extra: [] },
  library: { n: '図書館', img: 'library', sub: '読む・調べる・登録する', extra: [{ t: 'My Texts・短文の登録と共有', game: 'chunkchunk', opts: { face: 'library' } }] },
  house: { n: '自宅', img: 'house', profile: true },
  shop: { n: 'ショップ', img: 'supermarket', sub: '買う', shop: true },
  game: { n: 'ゲームセンター', img: 'gamecenter', sub: 'ゲームで鍛える', extra: [{ t: 'Storyミング！(タイムアタック・単語練習)', game: 'stream' }] },
};
const BLD = [['school', 'bSchool', '学校'], ['library', 'bLibrary', '図書館'], ['house', 'bHouse', '自宅'], ['shop', 'bShop', 'ショップ'], ['game', 'bGame', 'ゲームセンター']];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

document.body.insertAdjacentHTML('afterbegin', `<div class="tw-view"><div class="tw-map" id="twMap">${BLD.map(([k, id, alt]) => `<button class="tw-bld" id="${id}" data-k="${k}"><img src="img/${PLACES[k].img}.webp" alt="${alt}"></button>`).join('')}<button class="tw-tree" id="twTree" aria-label="木"></button></div></div>
<div class="tw-top"><button class="tw-me" id="twMe"><img alt="" id="twMeImg"><span id="twMeName"></span></button><div class="tw-right"><span class="tw-coin" id="twCoin"></span><button class="tw-gear" id="twTo3d" aria-label="3Dの町へ">🏙</button><button class="tw-gear tw-help" id="twHelp" aria-label="街のツアー">？</button><button class="tw-gear" id="twDaily" aria-label="今日はここまで">🌙</button><button class="tw-gear" id="twGear" aria-label="設定">⚙</button></div></div>`);

const $ = id => document.getElementById(id);
const refreshMe = () => { $('twMeImg').src = core.profile.avatarURL(); $('twMeName').textContent = core.profile.name || 'なまえ未設定'; };
refreshMe();
const fmtN = n => (Math.floor(+n) || 0).toLocaleString('ja-JP');   // 丸めずに全部の桁(内部の数と表示をずらさない)   // 1万以上は1.2万、10万以上は10万↑
const showCoin = () => { $('twCoin').textContent = '🪙 ' + fmtN(core.wallet.get()) + ' 💎 ' + fmtN(core.member.gems()); }; showCoin(); core.wallet.onChange(showCoin); core.member.onChange(showCoin);
$('twMe').onclick = () => openStudy();
// 勉強部屋：自宅とアバターから開く。中の「練習する」などは、街と同じしくみでゲームを開く
function openStudy(o = {}) { core.study.open({ play: core.openGame, has: g => !!GAMES[g], ...o }); }
$('twGear').onclick = () => core.ui.settings();
$('twDaily').onclick = () => core.review.open({ mode: 'today' });   // 今日はここまで(どこからでも)
const tour = createTour(core);
$('twHelp').onclick = () => tour.menu();
document.addEventListener('change', e => { if (e.target && e.target.id === 'cs-name') setTimeout(refreshMe, 0); });

const fit = () => { const m = $('twMap'), vh = innerHeight, mh = m.offsetHeight; m.style.top = (mh <= vh ? vh - mh : Math.min(0, Math.max(vh - mh, vh / 2 - mh * .48))) + 'px'; };
addEventListener('resize', fit); fit();

function enter(k) {
  const p = PLACES[k];
  if (p.profile) { openStudy(); return; }
  if (p.shop) { shop(); return; }
  const plays = PLAYS.filter(x => x.place === k && (x.go.to === 'test' || x.go.to === 'role' || x.go.to === 'note' || (x.go.game && GAMES[x.go.game])));
  const groups = WANTS.map(w => [w, plays.filter(x => x.want === w.k)]).filter(g => g[1].length);
  const items = [...plays.map(x => ({ t: x.n, play: x })), ...p.extra.filter(x => GAMES[x.game])];
  core.ui.sheet(`<header class="tw-head"><img src="img/${p.img}.webp" alt=""><div><h3>${esc(p.n)}</h3><p>${esc(p.sub)}</p></div></header>` +
    groups.map(([w, l]) => `<p class="tw-grp">${esc(w.n)}</p><ul class="tw-list">${l.map(x => `<li><button data-i="${items.findIndex(it => it.play === x)}">${esc(x.n)}<small>${{ study: '勉強', both: '勉強・ゲーム', game: 'ゲーム', any: '' }[x.mood]} ›</small></button></li>`).join('')}</ul>`).join('') +
    (p.extra.length ? `<p class="tw-grp">ほかの入口</p><ul class="tw-list">${items.filter(it => !it.play).map(it => `<li><button data-i="${items.indexOf(it)}">${esc(it.t)}<small>入る ›</small></button></li>`).join('')}</ul>` : ''),
    (ov, close) => ov.querySelectorAll('button[data-i]').forEach(b => b.onclick = () => {
      const it = items[+b.dataset.i]; close();
      if (it.play) { if (it.play.go.game) tour.entering(it.play.go.game, it.play.go.opts); core.today.go(it.play); }
      else { tour.entering(it.game, it.opts); core.openGame(it.game, it.opts); }
    }));
}
// ショップ：コインとダイヤ。家具は3Dの町のショップ、アバターは作り直し中
function shop() {
  const M = core.member;
  core.ui.sheet(`<header class="tw-head"><img src="img/supermarket.webp" alt=""><div><h3>ショップ</h3><p>買う</p></div></header>
    <ul class="cs-stat"><li><span>コイン</span><b>${core.wallet.get()}</b></li><li><span>ダイヤ</span><b>${M.gems()}</b></li><li><span>会員</span><b>${M.isPaid() ? '有料会員' : '無料会員'}</b></li></ul>
    <p class="cs-note">・ダイヤと有料会員は、アプリにしたときにストアの課金とつなぎます。<br>・家具は3Dの町のショップで買えます(コイン)。<br>・ダイヤ教材(出版社などの正式な教材)は図書館に並びます。<br>・有料アバターは、アバターの作り直しのあとに並びます。${M.isPaid() ? '有料会員は月に1回、その月のアバターを枠に入れられます。' : ''}</p>
    ${mode.has3D !== false ? '<button class="cs-btn" data-3d>3Dの町のショップへ</button>' : ''}`, (ov, close) => { const b = ov.querySelector('[data-3d]'); if (b) b.onclick = () => { close(); mode.to3D(); }; });
}
document.querySelectorAll('.tw-bld').forEach(b => b.addEventListener('click', () => { tour.tapped(b.dataset.k); b.classList.remove('hop'); void b.offsetWidth; b.classList.add('hop'); setTimeout(() => enter(b.dataset.k), 260); }));
core.onClose = () => { refreshMe(); if (mode.is3D) mode.resume(); else tour.afterClose(); };

/* ひみつ：街の真ん中の木。タップするとりんごが落ちて、「今日のフレーズ」が出る（1日ひとつ。集めたフレーズも見られる） */
const tstore = createStore('town');
function dayNo() { const d = new Date(); return Math.floor(new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() / 864e5); }
$('twTree').onclick = () => {
  const m = $('twMap'), t = $('twTree');
  for (let i = 0; i < 9; i++) {
    const l = document.createElement('span'); l.className = 'tw-leaf'; l.textContent = '🍎';
    l.style.left = (44 + Math.random() * 12) + '%'; l.style.top = (58 + Math.random() * 4) + '%';
    l.style.setProperty('--dx', (Math.random() * 80 - 40) + 'px'); l.style.setProperty('--rot', (Math.random() * 360 - 180) + 'deg');
    l.style.animationDelay = (i * 0.07) + 's'; m.appendChild(l); setTimeout(() => l.remove(), 2200);
  }
  const idx = dayNo() % PHRASES.length, [en, ja] = PHRASES[idx];
  const v = Object.assign({ seen: false, got: {} }, tstore.get('tree') || {});
  const first = !v.seen; v.seen = true; v.got[idx] = 1; tstore.set('tree', v);
  const n = Object.keys(v.got).length;
  setTimeout(() => core.ui.sheet(`<h3>🍎 今日のフレーズ</h3><div class="tw-phrase">${first ? '<div class="secret">ひみつを見つけた！ りんごが落ちてきたよ</div>' : ''}<div class="en">${esc(en)}</div><div class="ja">${esc(ja)}</div>
    <button class="cs-btn" id="twSay">🔊 聞く</button><div class="cnt">あつめたフレーズ ${n} / ${PHRASES.length}　（毎日ちがうフレーズが出るよ）</div>
    <button class="cs-btn" id="twGotBtn">あつめたフレーズを見る</button><ul class="tw-got" id="twGot" hidden>${Object.keys(v.got).map(Number).sort((a, b) => a - b).map(i => `<li><b>${esc(PHRASES[i][0])}</b>　${esc(PHRASES[i][1])}</li>`).join('')}</ul></div>`,
    (ov) => { ov.querySelector('#twSay').onclick = () => { try { core.speech.speak(en, { rate: .9 }); } catch (e) { } }; ov.querySelector('#twGotBtn').onclick = () => { ov.querySelector('#twGot').hidden = false; }; }), 500);
};
/* はじめに「3Dの町」か「2Dの地図」かを選ぶ（apps/town/mode.js） */
const mode = createMode(core, { GAMES, enter, openStudy, start2D: () => { fit(); tour.auto(); } });
$('twTo3d').onclick = () => mode.to3D();
core.to3D = () => mode.to3D();
// 今日なにする?（2Dでも3Dでも、画面の下のまん中）と、おしゃべり（住人がいる3Dの町へ）
document.body.insertAdjacentHTML('beforeend', '<div class="tw-dock"><button class="tw-today" id="twToday">今日なにする?</button><button class="tw-chat" id="twChat" aria-label="住人とおしゃべり">💬</button></div>');
$('twToday').onclick = () => core.guide ? core.guide.today() : core.today.open({ has: g => !!GAMES[g] });   // そらが聞いてくれる
// 3Dの町: 「今日なにする?」は、歩く・さわる・会話・メニューなど何かしている間は出さない。
// 何もしていない状態が4秒「ずっと」続いたときだけ出す(タイマーは使わず、毎回いまの状態を見るので、変なタイミングでは出ない)
(() => {
  const IDLE_MS = 4000; let last = 0, was3d = false;
  const poke = e => { if (e && e.target && e.target.closest && e.target.closest('.tw-dock')) return; last = Date.now(); };
  ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach(k => addEventListener(k, poke, { capture: true, passive: true }));
  addEventListener('pointermove', e => { if (e.buttons) poke(e); }, { capture: true, passive: true });
  setInterval(() => {
    const b = document.body, on = b.classList.contains('md-3d-on');
    if (!on) { was3d = false; b.classList.remove('td-hide'); return; }
    if (!was3d) { was3d = true; last = 0; }   // 町に入った直後は、何もしていなければすぐ出す
    let ok = false, quiet = true; try { const t = window.town3d; ok = !!(t && t.idle && t.idle()) && !document.querySelector('.gd-ov, .cs-ov, .am-ov'); quiet = !t.sinceAct || t.sinceAct() >= IDLE_MS; } catch (e) { }
    if (!ok) last = Date.now();
    b.classList.toggle('td-hide', !(ok && quiet && Date.now() - last >= IDLE_MS));
  }, 200);
})();
$('twChat').setAttribute('aria-label', 'アミューズメント'); $('twChat').textContent = '🎮';
// アミューズメント：チャンクボックスのゲーム＋街の外遊び(旬のものは無料、季節外は有料会員のとくてん)
const SEASON_OF = { golf: 3, frisbee: 9, snow3d: 12 };   // はじまりの月
const inSeason = k => { const m = new Date().getMonth() + 1; return k === 'golf' ? m >= 3 && m <= 5 : k === 'frisbee' ? m >= 9 && m <= 11 : (m === 12 || m <= 2); };
function openAmuse() {
  document.querySelectorAll('.am-ov').forEach(e => e.remove());
  const paid = core.member && core.member.isPaid && core.member.isPaid();
  const box = [['cards', '🃏', 'チャンク・カード'], ['listen', '🎧', 'ランダムチャンク(聞き取り)']].filter(x => GAMES[x[0]]);
  const out = [['golf', '⛳', 'ミニゴルフ'], ['frisbee', '🥏', 'フリスビー'], ['snow3d', '⛄', '雪合戦']];
  const el = document.createElement('div'); el.className = 'am-ov';
  el.innerHTML = `<div class="am-sheet"><h2>🎮 アミューズメント</h2>
    <h3>チャンクボックス</h3>${box.map(x => `<button class="am-it" data-g="${x[0]}"><span>${x[1]}</span><b>${x[2]}</b></button>`).join('')}
    <h3>外遊び <small>(季節のものは無料・季節外は有料会員)</small></h3>${out.map(x => { const ok = paid || inSeason(x[0]); return `<button class="am-it${ok ? '' : ' am-lock'}" data-o="${x[0]}"><span>${x[1]}</span><b>${x[2]}</b><i>${inSeason(x[0]) ? 'いまが旬' : paid ? '' : '🔒 有料会員'}</i></button>`; }).join('')}
    <button class="am-close" data-x>とじる</button></div>`;
  el.onclick = async e => {
    if (e.target === el || e.target.closest('[data-x]')) { el.remove(); return; }
    const g = e.target.closest('[data-g]'), o = e.target.closest('[data-o]');
    if (g) { el.remove(); core.openGame(g.dataset.g); }
    else if (o) {
      const k = o.dataset.o; if (!(paid || inSeason(k))) { core.ui.toast('季節外の外遊びは、有料会員の特典です'); return; }
      if (!core.profile.name) { core.ui.toast('はじめに「街へ行く」で、名前を決めよう'); return; }
      el.remove(); await mode.to3D(); const t = window.town3d; if (t) { if (t.quickStart) t.quickStart(); t.launchOutdoor(k); }
    }
  };
  document.body.appendChild(el);
}
$('twChat').onclick = () => { if (mode.is3D) core.ui.toast('住人に近づいて、話しかけてみよう'); else openAmuse(); };
mode.start();

// 街を歩いているとき(キャラが動いている場面)だけ出る「使ってみる」ボタン(英語を打ち込む→AIが文を作る→英語脳で遊ぶ)。
// 占い・釣り・ゲーム・勉強部屋・会話・開始画面など、画面が重なっているときは出さない(文字が読めなくなるため)
try {
  const f = document.createElement('button'); f.textContent = '✨'; f.setAttribute('aria-label', '使ってみる');
  f.style.cssText = 'position:fixed;left:8px;bottom:calc(215px + env(safe-area-inset-bottom,0px));z-index:50;width:40px;height:40px;border-radius:50%;border:2px solid #fff;background:#7b5cff;color:#fff;font-size:20px;opacity:.85;box-shadow:0 2px 8px #0005;padding:0;display:none';
  f.onclick = () => core.useit.open({}); document.body.appendChild(f);
  // ヒカリの練習中だけ、いつものボタンを案内の手前に出す。
  let guiding = false;
  core.useit.tutorial = async () => {
    guiding = true;
    const shade = document.createElement('div');
    shade.style.cssText = 'position:fixed;inset:0;z-index:10000;background:#10142b99';
    shade.innerHTML = '<b style="position:absolute;left:58px;bottom:calc(212px + env(safe-area-inset-bottom,0px));background:#fffaf0;color:#4b3e58;padding:12px;border-radius:14px">👈 ✨を押してみよう！</b>';
    const normal = f.onclick, css = f.style.cssText;
    document.body.append(shade);
    f.style.display = 'block'; f.style.zIndex = '10001'; f.style.opacity = '1';
    try {
      await new Promise(resolve => { f.onclick = resolve; });
    } finally {
      guiding = false; shade.remove(); f.onclick = normal; f.style.cssText = css; f.style.display = 'none';
    }
    return new Promise(resolve => {
      try { core.useit.open({}, resolve); }
      catch (err) { console.error(err); core.ui.toast('練習画面を開けませんでした'); resolve(false); }
    });
  };
  const walking = () => {
    if (document.body.matches('.md-app-open,.md-story3d') || document.querySelector('.cs-ov')) return false;
    const x = 28, y = innerHeight - 235;   // ボタンの中心(隠れているときも位置は同じ)
    const top = document.elementsFromPoint(x, y).find(e => e !== f);
    return !!top && (top.tagName === 'CANVAS' || /tw-canvas/.test(top.className || ''));   // いちばん上が3Dの画面そのもの=何も重なっていない
  };
  setInterval(() => { if (guiding) return; let on = false; try { on = walking(); } catch (e) { } if (f.style.display !== (on ? 'block' : 'none')) f.style.display = on ? 'block' : 'none'; }, 400);
} catch (e) { console.error(e); }

// 第1話を終えたあと、英語脳を使える場所を「その場所そのもの」に指マークで示す(街の✨ボタン／勉強部屋の「英語脳で文を作る」)。1回ずつだけ。
try {
  const seen = k => { try { return !!localStorage.getItem('cs:tip:' + k); } catch (e) { return true; } };
  const mark = k => { try { localStorage.setItem('cs:tip:' + k, '1'); } catch (e) { } };
  const epDone = () => { try { return !!JSON.parse(localStorage.getItem('cs:town-episodes:first') || '{}').completed; } catch (e) { return false; } };
  let cur = null;
  const hideTip = () => { if (cur) { cur.els.forEach(e => e.remove()); document.removeEventListener('pointerdown', cur.dismiss, true); cur = null; } };
  const showTip = (key, el, text) => {
    const r = el.getBoundingClientRect(), upper = r.top < innerHeight * .5, pad = 6;
    const spot = document.createElement('div'), hand = document.createElement('div'), cap = document.createElement('div');
    spot.style.cssText = `position:fixed;z-index:2147483000;pointer-events:none;border-radius:16px;box-shadow:0 0 0 200vmax rgba(8,12,30,.62),0 0 0 3px #ffd36b;left:${r.left - pad}px;top:${r.top - pad}px;width:${r.width + pad * 2}px;height:${r.height + pad * 2}px`;
    hand.textContent = upper ? '👆' : '👇'; hand.style.cssText = `position:fixed;z-index:2147483001;pointer-events:none;font-size:42px;line-height:1;transform:translateX(-50%);left:${r.left + r.width / 2}px;top:${upper ? r.bottom + 4 : r.top - 54}px`;
    cap.textContent = text; cap.style.cssText = `position:fixed;z-index:2147483001;pointer-events:none;left:6%;right:6%;padding:10px 14px;border-radius:14px;background:#fffaf0;color:#4b3e58;font:700 16px/1.5 sans-serif;text-align:center;box-shadow:0 4px 16px rgba(0,0,0,.35)`;
    document.body.append(spot, hand, cap);
    const ch = cap.offsetHeight; cap.style.top = Math.max(8, Math.min(innerHeight - ch - 8, upper ? r.bottom + 58 : r.top - 54 - ch - 6)) + 'px';
    const dismiss = () => { mark(key); hideTip(); };   // どこかをタップしたら消える(タップ自体は止めない)
    cur = { key, el, els: [spot, hand, cap], dismiss }; document.addEventListener('pointerdown', dismiss, true);
  };
  setInterval(() => {
    try {
      if (!epDone() || document.body.classList.contains('md-story3d')) return;
      if (cur) { if (!cur.el.isConnected || !cur.el.offsetParent && cur.el.style.position !== 'fixed' || document.querySelector('.cs-ov,.tw-dialog')) hideTip(); return; }
      if (document.querySelector('.cs-ov,.tw-dialog,.ep-root,.md-app-open')) return;
      const sp = document.querySelector('button[aria-label="使ってみる"]');
      if (!seen('town') && sp && sp.style.display === 'block') return showTip('town', sp, '町を歩いているとき、この ✨ に英語を入れると、文にして絵で動かしてくれるよ(英ラボ)。');
      const row = document.querySelector('.hm-row[data-p="eigo"]');
      if (!seen('home') && row && row.offsetParent) { row.scrollIntoView({ block: 'center' }); return showTip('home', row, '英ラボは、ここ「英ラボで文を作る」から、いつでも開けるよ。'); }
    } catch (e) { }
  }, 700);
} catch (e) { console.error(e); }
