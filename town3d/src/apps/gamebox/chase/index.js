// タウンチェイス: 町じゅうの鬼ごっこ。決まりは match.js、場所と英語は places.js、3Dは view.js、音は sound.js
import { DT, RUNNERS, TOWN, RULE, game, distance, wrap } from './match.js';
import { AREAS_EN, LOOKS, KEYS, DOORS, MISSIONS, LINES } from './places.js';
import { loadHunter, field } from './view.js';
import { controls } from './controls.js';
import { townMap, paint } from './map.js';
import { sounds, fileURL } from './sound.js';
import { skin } from './skin.js';
export default { id: 'townchase', en: true, title: 'タウンチェイス', icon: '🕶️', desc: '英語の無線を聞いて、町じゅうで鬼ごっこ', start };
const clock = t => Math.floor(Math.ceil(t) / 60) + ':' + String(Math.ceil(t) % 60).padStart(2, '0');
const TEXT = Object.fromEntries(LINES.map(l => [l[0], l[1]]));
let mapReady; const loadMap = bldg => mapReady ??= fetch(fileURL(bldg === 'new' ? 'chase_map_new.json' : 'chase_map.json')).then(r => r.json()).then(townMap).catch(e => { mapReady = null; throw e; });
function start({ host, town, ctx, enter, exit, finish }) {
  host.className = 'cb-chase';
  host.innerHTML = '<style>' + skin + '</style><div class="stage"><div class="ui"></div><div class="rotate">スマホを縦にしてね</div></div>';
  const stage = host.querySelector('.stage'), ui = stage.firstElementChild, find = s => ui.querySelector(s), bind = (s, f) => { const e = find(s); if (e) e.onclick = f; };
  const snd = sounds(ctx.audio || {});
  host.chase = { get match() { return match; }, get view() { return view; } };   // 確認用(tools/test_chase.mjs)
  let map, view, folkReady, stopped = false, mode = 'loading', match, me, input, raf, hideTimer, duration = 600, role = 0, spawn, prev, acc = 0, pending = {}, menuAt = 0, overlay = null, holdUntil = 0;
  let F = {};   // 1試合ぶんの、見せ方の覚え書き
  const vertical = () => !matchMedia('(orientation:landscape) and (pointer:coarse)').matches;
  const el = (cls, html, parent = find('.hud')) => { const d = document.createElement('div'); d.className = cls; d.innerHTML = html; parent?.append(d); return d; };
  function cleanup() { clearInterval(hideTimer); input?.stop(); input = null; overlay = null; pending = {}; match = null; snd.hush(); }
  function menu() {
    cleanup(); mode = 'menu'; view.reset(); snd.music(null);
    ui.innerHTML = `<div class="cover"><div class="row"><button class="back">‹ もどる</button><button class="help">遊び方</button></div>
     <div class="ch-logo">TOWN<b>CHASE</b><small>タウンチェイス</small></div>
     <div class="bottom"><div class="timepick">${[6, 10, 15].map(m => `<button data-min="${m}" class="${duration === m * 60 ? 'sel' : ''}">${m}分</button>`).join('')}</div>
     <div class="kind">逃走者 8人　vs　ハンター 2人から　＋　町人 8人</div>
     <div class="choice"><button class="go runner">逃走者<small>RUNNER</small></button><button class="danger hunter">ハンター<small>HUNTER</small></button></div>
     <div class="note">英語の無線を聞きのがすな</div></div></div>`;
    bind('.back', exit); bind('.help', help);
    for (const b of ui.querySelectorAll('[data-min]')) b.onclick = () => { duration = 60 * +b.dataset.min; menu(); };
    ['runner', 'hunter'].forEach((k, i) => bind('.' + k, () => { snd.unlock(); role = i; spawn = map.near({ x: 0, z: i ? 10 : 30 }); role ? enter(prepare) : setup(); }));
  }
  function help() {
    ui.innerHTML = `<div class="shade"><div class="sheetx"><h2>遊び方</h2><div class="rules">
     <p><strong>町人</strong>　逃走者とそっくりの人が町を歩いている。ハンターが触ると色が変わり始め、放っておくとハンターになる。</p>
     <p><strong>逃走者</strong>　時間まで牢屋の外にいれば勝ち。走ると遠くからでも怪しまれる。歩いて町人のふりをしよう。追われたら、角を曲がって見えなくなること。ただし、のぞきに来る。</p>
     <p>色の変わった町人に触ると元に戻せる。普通の町人に触ると足止めしてくれる。どちらも、少しあとに場所がハンターに知らされる。同じ場所に長くいても知らされる。</p>
     <p><strong>ミッション</strong>　英語の無線で届く。日本語は試合のあとに出る。右上の英文を押すと、もう一度聞ける。成功するとハンターが1体減り、失敗すると1体増える。</p>
     <p><strong>鍵と秘密の扉</strong>　鍵を取ると、秘密の扉の場所が英語で流れる。町に12ある扉のうち、開くのは1つだけ。開けると仲間が1人出てくる。鍵を取った人はハンターに知らされる。1人が助けてもらえるのは1回だけ。</p>
     <p><strong>煙玉</strong>　仲間を助けるか、ミッションに成功するともらえる。捕まりそうな時に1回だけすり抜ける。</p>
     <p><strong>最後の30秒</strong>　時間まで残ると立場が逆転。ハンターを追いかけて、ふっ飛ばせ！</p>
     <p><strong>ハンター</strong>　全員を牢屋に入れれば勝ち。残すと、最後の30秒はその人数に追い回される。町人に触ると仲間を増やせるが、${RULE.stun}秒走れない。</p>
     <p><strong>操作</strong>　左で移動、右をなぞって見回す、RUNで走る。近づくとボタンが出る。ハンターは、タッチするまで逃走者か町人か分からない（走っている逃走者は、追いつけば自動で確保）。</p></div>
     <button class="go wide back">もどる</button></div></div>`;
    bind('.back', menu);
  }
  function setup() {
    mode = 'setup'; let left = 30;
    ui.innerHTML = `<div class="shade"><div class="sheetx"><span class="stamp">START　/　<span class="left">30</span>s</span><h2>始める場所をタップ</h2><canvas class="map" width="560" height="592"></canvas><div class="area"></div>
     <div class="row"><button class="cancel">もどる</button><button class="go ready">ここで開始</button></div></div></div>`;
    const c = find('.map'), show = () => { paint(c, map, { ...spawn, yaw: Math.PI }, []); find('.area').textContent = map.area(map.areaOf(spawn)).ja; };
    c.onpointerdown = e => { const b = c.getBoundingClientRect(); spawn = map.near({ x: (e.clientX - b.left) * 140 / b.width - 70, z: (e.clientY - b.top) * 148 / b.height - 78 }); show(); };
    const ready = () => { clearInterval(hideTimer); enter(prepare); };
    hideTimer = setInterval(() => { if (!document.hidden && vertical()) { find('.left').textContent = --left; if (!left) ready(); } }, 1000);
    show(); bind('.cancel', menu); bind('.ready', ready);
  }
  async function prepare() {
    clearInterval(hideTimer); mode = 'wait'; ui.innerHTML = '<div class="shade"><div class="sheetx"><h2>みんなが集まっています…</h2><div class="stam" style="position:relative;left:0;width:100%;bottom:0"><i style="transform:scaleX(.05)"></i></div></div></div>';
    folkReady ??= view.ready(k => { F.load = k; const i = mode === 'wait' && find('.stam i'); if (i) i.style.transform = `scaleX(${k})`; }); await folkReady; if (!stopped && mode === 'wait') begin();
  }
  function begin() {
    mode = 'play'; acc = 0; prev = performance.now(); F = { heard: new Map(), beat: 0, step: 0, map: 0, foundBy: {}, count: false, shake: 0, radioEnd: 0 };
    match = game(map, { duration, role, spawn, seed: Math.random() * 2 ** 32 }); me = match.players[role ? RUNNERS + TOWN : 0];
    ui.innerHTML = `<div class="hud"><div class="dusk"></div><div class="edge"></div><button class="mini" aria-label="地図を大きくする"><canvas width="300" height="300"></canvas></button><button class="pause" aria-label="一時停止">II</button>
     <div class="info"><div class="clock"></div><div class="stats"></div></div><div class="feed"><button class="goal" hidden></button><div class="radio" hidden></div></div><div class="arrow" hidden>↑</div><div class="state" hidden></div>
     <div class="stick"><i></i></div><button class="dash">RUN</button><button class="hand" hidden></button><button class="radar">方向 ❶</button><div class="stam"><i></i></div></div>`;
    input = controls(find('.hud'), me); bind('.pause', pause); bind('.mini', bigmap); bind('.radar', () => (pending.scan = true)); bind('.goal', () => F.goal && snd.say(F.goal, true)); find('.hand').onpointerdown = e => { e.stopPropagation(); pending.touch = true; };
    snd.music(false); snd.say(['start'], true); big(role ? 'HUNT!' : 'RUN!', role ? '逃走者8人をさがし出せ' : '時間まで逃げきれ', role ? 'red' : 'mint', 2.2); tick();
  }
  // ---- 見せ方 ----
  function big(t, sub, cls, sec, band) { F.big?.remove(); const b = F.big = el('big ' + cls + (band ? ' band' : ''), `<b>${t}</b>${sub ? `<span>${sub}</span>` : ''}`); setTimeout(() => b.remove(), sec * 1000); }
  function flash(color) { const f = el('flash', ''); f.style.background = color; setTimeout(() => f.remove(), 600); }
  // 無線: 試合中は英語だけ。日本語は結果の画面で。who: w=仲間 h=本部 p=町の放送
  const WHO = { w: '📻 仲間の無線', h: '🚨 本部の指令', p: '📢 町の放送' };
  function radio(who, keys, ja, stay = 9, first) {
    const en = keys.map(k => TEXT[k]).join(' '); F.heard.set(keys.join(), { en, ja, keys }); snd.say(keys, first);
    const r = find('.radio'); if (!r) return; r.hidden = false; r.className = 'radio ' + who; r.innerHTML = `<small>${WHO[who]}</small><b>${en}</b>`; r.style.animation = 'none'; r.offsetWidth; r.style.animation = ''; F.radioEnd = match.time + stay;
  }
  // 鍵・扉・ミッションの英文は「目当て」の札に出し続けるので、無線の札には出さない
  function note(keys, ja, first) { F.heard.set(keys.join(), { en: keys.map(k => TEXT[k]).join(' '), ja, keys }); snd.say(keys, first); }
  const near = a => 'near' + a, areaJa = a => AREAS_EN[a].ja, person = id => LOOKS[match.players[id].look];
  const ON = {
    changing: e => { radio('w', ['chg' + e.look, near(e.area)], `${LOOKS[e.look].ja}が変わり始めた。${areaJa(e.area)}の近く`, 12); },
    saved: e => { if (e.id !== undefined) radio('w', ['saved'], '元に戻った。よくやった！', 4); },
    key: e => { note(['key' + e.i], KEYS[e.i].ja); F.key = e.i; },
    gotkey: e => { F.door = e.door; if (e.id !== me.id) return; snd.play('key'); note(['gotkey', 'door' + e.door], '鍵を取った！ ' + DOORS[e.door].ja, true); F.doorAt = match.time + 16; big('KEY!', TEXT['door' + e.door], 'gold', 2.6); },
    dropped: e => { note(['drop', near(e.area)], `鍵が落ちている。${areaJa(e.area)}の近く`); F.key = -1; F.drop = e.area; },
    locked: () => { snd.play('zap'); flash('#ff2348'); radio('w', ['locked'], 'その扉じゃない！ほかを試せ', 5, true); F.doorAt = match.time + 5; },
    keyman: e => { if (!role) return; snd.play('zap', .6); radio('h', ['has' + e.look, 'rpt' + e.area], `${LOOKS[e.look].ja}が鍵を持っている。${areaJa(e.area)}の近くにいる`, 14); },
    smoke: () => { F.smokeSay = match.time; say('煙玉を1つもらった！'); },
    slip: e => { view.boom(e.x, e.z, 0xffffff, 1); if (e.id === me.id) { snd.play('boom', .8); flash('#fff'); big('ESCAPE!', '煙玉ですり抜けた！今だ、走れ！', 'mint', 1.6); } else if (e.by === me.id) { snd.play('boom', .6); flash('#fff'); say('煙玉で逃げられた！', 'bad'); } },
    reverse: e => { F.rev = match.time; find('.hud').classList.remove('last'); find('.hud').classList.add('rev'); F.finale = false; snd.play('boom'); snd.play('cheer'); radio(role ? 'h' : 'w', [role ? 'revh' : 'revr'], role ? 'やつらが来るぞ！逃げろ！' : '今度はこっちの番だ！ハンターを捕まえろ！', 6, true); flash(role ? '#ff2348' : '#ffda54'); big(role ? 'RUN AWAY!' : 'PAYBACK!', role ? `残った${e.n}人が追ってくる！` : 'ハンターをふっ飛ばせ！', role ? 'red' : 'gold', 2); cellOff(); },
    pow: e => { view.pow(e); if (e.by === me.id) { snd.play('boom', .9, Math.min(1.7, .95 + e.combo * .08)); snd.play('key', .5, Math.min(1.8, .8 + e.combo * .1)); F.pow = (F.pow || 0) + 1; big(e.combo > 1 ? `${e.combo} COMBO` : 'POW!', '', ['gold', 'mint', 'red'][e.combo % 3], .7); } else if (distance(e, me) < 25) snd.play('boom', .35); if (e.id === me.id) { flash('#fff'); F.shake = .3; } },
    mission: e => { const m = e.m; snd.play('siren'); big('MISSION', TEXT['mis' + m.id], 'gold', 3.4, true); setTimeout(() => match && note(['mis' + m.id], m.ja), 900); },
    done: e => { snd.play('heal'); big('CLEAR!', e.kind === 'alarm' ? 'ハンターが1体減り、15秒走れない' : 'ハンターが1体減り、1分間地図に映る', 'mint', 2.8); radio('w', ['done'], e.id === me.id ? 'ミッション成功！' : `${person(e.id).name}がミッション成功！`, 5); },
    fail: () => { radio('p', ['newh'], 'ミッション失敗。ハンターが1体増えた', 6); },
    bag: e => { snd.play('key'); if (e.id === me.id) say('赤いかばんを持った（疲れやすい）'); },
    wrong: () => { snd.play('zap'); flash('#ff2348'); radio('w', ['wrong'], 'ちがう！音でばれた。逃げろ！', 6, true); },
    stay: () => radio('w', ['stay'], '長くいすぎ。動かないと通報される', 6), reported: () => say('通報された！場所を知られた', 'bad'),
    report: e => { if (!role) return; if (e.why === 'alarm' || e.why === 'jail') snd.play('zap', .6); radio('h', ['rpt' + e.area], `逃走者が${areaJa(e.area)}の近くにいる`, 9); },
    spot: e => { if (role && e.by !== me.id && match.time > (F.spotAt || 0)) { F.spotAt = match.time + 14; radio('h', ['go' + e.area], `${areaJa(e.area)}へ向かえ！逃走者がいる`, 8); } },
    something: () => role && radio('h', ['some'], '逃走者が何か始めた。気をつけろ', 8), jam: () => { if (role) { snd.play('zap'); say('妨害電波！15秒走れない', 'bad'); } },
    retire: e => { radio('p', ['retire'], `ハンターが1体いなくなった（のこり${e.n}体）`, 5); }, newhunter: e => { if (e.id !== undefined) { const p = match.players[e.id]; if (distance(p, me) < 45) snd.play('zap'); } radio('p', ['newh'], `ハンターが増えた（${e.n}体）`, 5); },
    towns: e => { snd.play('zap'); flash('#7b2cff'); say(e.full ? '町人だった！これ以上は増やせない' : '町人だった！あとでハンターになる', 'look'); }, ally: () => { snd.play('heal', .7); say('町人が足止めしてくれる！'); },
    found: e => {   // 全部入りは最初の1回だけ。同じハンターにすぐ見つかった時は、曲だけ
      const again = match.time - (F.foundBy[e.id] ?? -99) < 15; F.foundBy[e.id] = match.time; if (again) return;
      if (!F.found) { F.found = true; snd.music(null); snd.play('found'); flash('#ff0f38'); big('FOUND YOU!', '', 'red', 1.3); F.quiet = match.time + .45; } else snd.play('again');
    },
    lost: e => { if (!me.hunted) { F.lost = match.time; snd.play('breath', .9); } },
    caught: e => {
      const l = LOOKS[e.look];
      if (e.id === me.id) { F.shake = .5; snd.play('slam'); snd.play('cuff'); flash('#fff'); big('CAUGHT!', e.out ? '2回目。ここで終わり' : '牢屋の中へ', 'red', 2.4); holdUntil = performance.now() + 700; if (!e.out) setTimeout(() => match && cell(), 1500); return; }
      if (e.by === me.id) { snd.play('cuff'); snd.play('slam', .7); big('CAUGHT!', `${l.name}を確保！のこり${e.left}人`, 'gold', 1.8); return; }
      radio('p', ['caught'], `${e.id === 0 && !role ? 'あなた' : l.name}が捕まった。のこり${e.left}人`, 5);
    },
    open: e => {
      view.boom(e.x, e.z); const mine = e.id === me.id, by = e.by === me.id; if (mine || by || distance(e, me) < 25) { snd.play('boom'); snd.play('cheer'); }
      if (mine) { F.shake = .3; cellOff(); input.reset(); big('FREE!', '助けてもらえるのは1回だけ。逃げろ！', 'mint', 2.2); } else if (by) big('RESCUE!', `${LOOKS[e.look].name}を助けた！`, 'mint', 1.8);
      radio('p', ['open'], '牢屋から1人が脱走した', 6, mine || by);
    },
    overhear: e => quiz(e.area), warned: e => { const b = overlay?.querySelectorAll?.('[data-a]'); b?.forEach(x => { if (+x.dataset.a === e.area) x.classList.add('ok'); }); if (e.ok) { snd.play('heal'); snd.say(['warned']); } else snd.play('lose', .3); const s = find('.cell .note'); if (s) s.textContent = e.ok ? '警告が届いた！仲間が逃げていく' : `正解は「${areaJa(e.area)}」`; },
    last: () => { find('.hud').classList.add('last'); snd.play('bell'); big('LAST 60', 'ハンターが疲れなくなる', 'red', 2.4); radio('p', ['last'], 'のこり1分！', 5, true); F.bell = match.time + 5; F.finale = true; }, end: () => { },
  };
  function say(t, cls = '') { F.say = { t, cls, end: match.time + 3.2 }; }
  // ---- 牢屋の中: ハンターの無線を聞いて、仲間に知らせる ----
  function cell() { if (me.st !== 'jail') return; for (const s of ['.stick', '.dash', '.radar', '.stam', '.hand']) find(s).style.display = 'none'; overlay?.remove(); overlay = el('cell', `<h2>牢屋の中</h2><div class="note">ハンターの無線が聞こえてくる。場所を聞き取って、仲間に知らせよう</div><div class="en"></div><div class="options"></div><button class="give wide">待たずに結果を見る</button>`); overlay.jail = true; overlay.querySelector('.give').onclick = () => result(true); }
  function cellOff() { if (overlay?.jail) { overlay.remove(); overlay = null; } for (const s of ['.stick', '.dash', '.radar', '.stam', '.hand']) find(s).style.display = ''; }
  function quiz(area) {
    if (!overlay?.jail) return; const pickN = [area]; while (pickN.length < 4) { const a = Math.floor(Math.random() * AREAS_EN.length); if (!pickN.includes(a)) pickN.push(a); } pickN.sort(() => Math.random() - .5);
    snd.play('tick'); snd.say(['go' + area], true); F.heard.set('go' + area, { en: TEXT['go' + area], ja: `${areaJa(area)}へ行け！逃走者がいる`, keys: ['go' + area] }); overlay.querySelector('.en').textContent = snd.muted ? TEXT['go' + area] : '「…! …!」'; F.quizText = { t: TEXT['go' + area], at: match.time + 4.5 }; overlay.querySelector('.note').textContent = '仲間があぶない！どこ？';
    const o = overlay.querySelector('.options'); o.innerHTML = pickN.map(a => `<button data-a="${a}">${areaJa(a)}</button>`).join(''); for (const b of o.children) b.onclick = () => { if (o.dataset.done === String(match.time)) return; pending.warn = +b.dataset.a; b.classList.add('ng'); for (const x of o.children) x.disabled = true; };
  }
  // ---- 止める・地図 ----
  function sheet(html, onclose) { overlay?.remove(); overlay = el('shade', '<div class="sheetx">' + html + '</div>', ui); input?.reset(); const b = overlay.querySelector('.resume'); if (b) b.onclick = () => { overlay?.remove(); overlay = null; onclose?.(); }; }
  function pause() {
    if (mode !== 'play') return; mode = 'pause'; snd.sleep(true); const back = overlay?.jail;
    sheet(`<h2>一時停止</h2><button class="go resume wide">続ける</button><button class="mute wide">音 ${snd.muted ? 'OFF' : 'ON'}</button><button class="quit wide">試合をやめる</button>`, () => { mode = 'play'; prev = performance.now(); snd.sleep(false); if (back && me.st === 'jail') cell(); });
    bind('.mute', () => { snd.mute(!snd.muted); find('.mute').textContent = '音 ' + (snd.muted ? 'OFF' : 'ON'); }); bind('.quit', () => { snd.sleep(false); menu(); });
  }
  function marks() {
    const m = [];
    if (role) { for (const h of match.hunters()) if (h !== me) m.push({ x: h.x, z: h.z, color: '#ff4868', label: '仲間' }); return m; }
    m.push({ x: 7.6, z: 6.6, color: '#8ea6c8', r: 4 }); for (const r of match.runners()) if (r !== me) m.push({ x: r.x, z: r.z, color: '#ff93dc', label: LOOKS[r.look].name });
    for (const h of match.hunters()) if (h.target === me || match.reveal) m.push({ x: h.x, z: h.z, color: '#ff2348', label: 'ハンター', r: 6 });
    return m;
  }
  function bigmap() { if (mode !== 'play' || overlay) return; sheet('<div class="row"><b>地図</b><button class="resume">閉じる</button></div><canvas class="map" width="840" height="888"></canvas><div class="note">見ている間も時間は進みます</div>'); F.map = 0; }
  // ---- 毎コマの表示 ----
  const HAND = { catch: 'タッチ', town: 'タッチ', key: '鍵を\n取る', door: '扉を\n開ける', alarm: '警報を\n止める', decoy: '警報を\n止める', bag: 'かばんを\n持つ', deliver: '届ける', heal: '元に\n戻す', ask: '足止め\nを頼む' };
  function tick() {
    const t = match.time, left = match.duration - t;
    for (const e of match.events.splice(0)) if (e.to === 'a' || e.to === me.id || e.to === (role ? 'h' : 'r')) ON[e.type]?.(e); else if (e.to === 'fx' && e.id !== undefined && distance(match.players[e.id], me) < 18 && e.type !== 'ask') snd.play(e.type, .5);
    if (match.done) return;
    find('.clock').textContent = clock(match.rev ? match.rev - t : left); const H = match.hunters(), st = `<span>🏃 ${match.runners().length}</span><span>🕶️ ${H.length}</span>${role ? '' : `<span>🔑 ${match.keysLeft}</span>${me.smoke ? '<span>💨</span>' : ''}`}${match.rev && !role ? `<span>💥 ${F.pow || 0}</span>` : ''}`; if (st !== F.st) find('.stats').innerHTML = F.st = st;
    // いまの目当て(英文のまま)。押すと、もう一度聞ける
    const M = match.mission, K = match.key, goal = find('.goal'), G = role || match.rev || me.st !== 'free' ? null : K?.by === me ? ['🔑', 'door' + K.door] : K && !K.by ? ['🔑', ...(F.key >= 0 ? ['key' + F.key] : ['drop', near(F.drop)])] : M?.state === 'on' && !(M.by && M.by !== me) ? [clock(M.end - t), 'mis' + M.id] : null;
    goal.hidden = !G; if (G) { const h = G[0] + G[1]; if (h !== F.goalText) { F.goalText = h; goal.innerHTML = `<small>${G[0].length > 2 ? '⏱ ' + G[0] : G[0]}　押すともう一度 🔊</small><b>${G.slice(1).map(k => TEXT[k]).join(' ')}</b>`; } F.goal = G.slice(1); }
    if (K?.by === me && t > F.doorAt) { F.doorAt = t + 16; snd.say(['door' + K.door]); }
    const r = find('.radio'); if (!r.hidden) { if (t > F.radioEnd) r.hidden = true; }
    if (F.quizText && t > F.quizText.at) { const e = find('.cell .en'); if (e) e.textContent = F.quizText.t; F.quizText = null; }
    // 地図(小さいほうは1秒に6回)
    if (t - F.map > .16) { F.map = t; const mk = marks(); paint(find('.mini canvas'), map, me, mk, 2.3); const b = overlay?.querySelector?.('.map'); if (b) paint(b, map, me, mk); }
    // 触るボタン
    const g = me.st === 'free' && match.targetOf(me), hand = find('.hand'); hand.hidden = !g; if (g && HAND[g.what] !== HAND[F.what]) { hand.textContent = HAND[g.what]; hand.classList.toggle('red', role === 1); snd.play('touch', .6); } F.what = g?.what;
    const dash = find('.dash'); dash.textContent = me.stun > t ? Math.ceil(me.stun - t) + '秒' : me.spent ? '息切れ' : 'RUN'; dash.classList.toggle('off', me.spent || me.stun > t);
    find('.stam i').style.transform = `scaleX(${me.stamina / me.max})`; find('.stam').classList.toggle('low', me.stamina < me.max * .3); find('.radar').hidden = !me.radar;
    const arrow = find('.arrow'); arrow.hidden = !me.scan; if (me.scan) arrow.style.transform = `rotate(${wrap(me.yaw - Math.atan2(me.scan.x - me.x, me.scan.z - me.z))}rad)`;
    // いまの様子(1行)
    const s = find('.state'), hunting = !role && me.hunted, seek = !role && !hunting && match.hunters().some(h => h.mode === 'search' && distance(h, me) < 32);
    const S = match.rev ? null : F.say && F.say.end > t ? F.say : hunting ? { t: '追われている！角を曲がれ', cls: 'bad' } : seek ? { t: 'さがしている…動け', cls: 'look' } : null; s.hidden = !S || me.st !== 'free'; if (S) { s.textContent = S.t; s.className = 'state ' + S.cls; }
    // 近さ: 心音と、ふちの赤さ(点滅はさせない)
    const d = me.st === 'free' && !(match.rev && !role) ? me.danger : 99, k = Math.max(0, 1 - d / (role ? 15 : 26)); find('.edge').style.opacity = role ? 0 : (k * k * .8).toFixed(2);
    if (k > 0 && t > F.beat) { F.beat = t + 1.15 - k * .72; snd.play('heart', .35 + k * .65); if (k > .45) snd.play('tom', k * .55, .9 + k * .25); }
    if (!role && !match.rev && me.st === 'free' && t > F.step) { const h = H.reduce((a, b) => (distance(a, me) < distance(b, me) ? a : b), H[0]); if (h) { const hd = distance(h, me); F.step = t + (h.speed > 3 ? .27 : .5); if (hd < 17 && h.speed > .3) snd.play('near', (1 - hd / 17) * 1.6, h.speed > 3 ? 1.15 : .9); } }
    if (me.spent && !role && t > (F.breath || 0) && me.st === 'free') { F.breath = t + 1.6; snd.play('breath', .7); }
    // 曲
    if (!(F.quiet > t)) { const on = F.finale || match.rev || hunting || (role && me.st === 'free' && match.runners().some(r => distance(r, me) < 20 && r.speed > 3 && map.clear(me, r))); if (on) F.huntUntil = t + (role ? 3 : .6); snd.music(on || F.huntUntil > t); }
    if (F.finale && t > F.bell) { F.bell = t + 5; snd.play('bell', .8); } if (F.finale && t > (F.drum || 0)) { F.drum = t + .68; snd.play('tom', .55); }
    if (!match.rev && !F.count && left <= 10) { F.count = true; snd.say(['count'], true); } if (!match.rev && left <= 10 && Math.ceil(left) !== F.sec) { F.sec = Math.ceil(left); if (F.sec > 0) { snd.play('tick', 1); big(F.sec, '', F.sec < 4 ? 'red' : 'gold', .8); } }
  }
  function result(early) {
    if (mode === 'result') return; mode = 'result'; input?.stop(); input = null; const left = match.runners().length, won = !early && match.won, pows = F.pow || 0, KEY = 'chase:' + (role ? 'hunter' : 'runner'), old = ctx.storage?.get?.(KEY) || 0, score = role ? me.tags : won ? pows : 0, best = score > old; if (best) try { ctx.storage.set(KEY, score); } catch { } snd.music(null); snd.hush(); snd.play(won ? 'win' : 'lose'); 
    const inside = match.players.filter(p => p.kind === 'run' && p.st !== 'free').length, heard = [...F.heard.values()].filter(h => !['start'].includes(h.keys[0])).slice(-14).reverse();
    finish({ seconds: match.time, role: role ? 'hunter' : 'runner', won, tags: me.tags, missions: match.plan.filter(m => m.state === 'done' && m.kind !== 'avoid').length });
    const free = role ? 0 : me.caught ? '捕まった回数　' + me.caught : '一度も捕まらなかった！';
    sheet(`<span class="stamp">TIME　${clock(match.time)}</span><div class="result ${won ? '' : 'bad'}">${role ? (won ? 'ALL CAUGHT' : 'TIME UP') : won ? 'ESCAPED' : 'CAUGHT'}</div>
     <h2>${role ? (won ? '全員確保！' : `${inside}人を確保、${left}人が逃走成功`) : won ? '逃げ切った！' : '逃げ切れなかった…'}</h2>
     ${won && !role ? `<p style="font-size:20px">💥 やり返した　<strong>${pows}体</strong></p>` : ''}${best && score ? '<p style="color:var(--gold);font-size:17px">★ 自己ベスト更新！</p>' : old ? `<p class="note">自己ベスト　${old}${role ? '人' : '体'}</p>` : ''}
     <p>${role ? `自分で確保　${me.tags}人　／　町人に触った　${me.touches}回` : `${free}　／　人助け　${me.saves}回　／　逃げ切った人　${left}人`}</p>
     ${heard.length ? `<b>聞こえた英語（押すともう一度）</b><div class="heard">${heard.map((h, i) => `<button data-h="${i}">${h.en}<br><small>${h.ja}</small></button>`).join('')}</div>` : ''}
     <div class="row"><button class="leave">終了</button><button class="go retry">もう一度</button></div>`);
    for (const b of ui.querySelectorAll('[data-h]')) b.onclick = () => snd.say(heard[+b.dataset.h].keys, true);
    bind('.retry', menu); bind('.leave', exit);
  }
  function loop(now) {
    if (stopped) return; const dt = Math.min(.25, Math.max(0, (now - prev) / 1000)); prev = now;
    if (mode === 'play' && (!vertical() || document.hidden)) pause();
    if (mode === 'play') {
      if (now > holdUntil) { acc += dt; while (acc >= DT && !match.done) { const c = { ...input.sample(DT), ...pending }; pending = {}; if (overlay && !overlay.jail) { c.x = c.y = 0; } if (match.rev) c.run = true; match.step({ [me.id]: c }); acc -= DT; } }
      find('.dash').classList.toggle('on', input.running); tick(); F.shake = Math.max(0, F.shake - dt);
      const t = match.time; view.draw(match, me.id, input.pitch, Math.min(dt, .1), { shake: F.shake }); if (match.done) result();
    } else if (mode === 'menu' && !document.hidden && now - menuAt > 65) { view.draw(null, 0, 0, Math.min((now - menuAt) / 1000, .15)); menuAt = now; }
    raf = requestAnimationFrame(loop);
  }
  const visibility = () => { if (document.hidden) pause(); }; document.addEventListener('visibilitychange', visibility);
  ui.innerHTML = '<div class="shade">街を準備中…</div>';
  Promise.all([loadHunter(), loadMap(town.bldg)]).then(([g, m]) => { if (stopped) return; map = m; view = field(stage, town, g, map); menu(); prev = performance.now(); raf = requestAnimationFrame(loop); })
    .catch(e => { console.error(e); ui.innerHTML = '<div class="shade"><button class="back">読み込み失敗 • 戻る</button></div>'; bind('.back', exit); });
  return { stop() { stopped = true; cancelAnimationFrame(raf); cleanup(); document.removeEventListener('visibilitychange', visibility); snd.stop(); view?.stop(); host.replaceChildren(); } };
}
