// タウンチェイス: 町じゅうの鬼ごっこ。決まりは match.js、場所と英語は places.js、3Dは view.js、音は sound.js
import { DT, RUNNERS, TOWN, RULE, game, distance, wrap } from './match.js';
import { AREAS_EN, LOOKS, KEYS, LINES } from './places.js';
import { loadHunter, field } from './view.js';
import { controls } from './controls.js';
import { townMap, paint } from './map.js';
import { sounds, fileURL } from './sound.js';
import { skin } from './skin.js';
export default { id: 'townchase', en: true, title: 'タウンチェイス', icon: '🕶️', desc: '英語の無線を聞いて、町じゅうで鬼ごっこ', start };
const clock = t => Math.floor(Math.ceil(t) / 60) + ':' + String(Math.ceil(t) % 60).padStart(2, '0');
const TEXT = Object.fromEntries(LINES.map(l => [l[0], l[1]]));
let mapReady; const loadMap = () => mapReady ??= fetch(fileURL('chase_map.json')).then(r => r.json()).then(townMap).catch(e => { mapReady = null; throw e; });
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
     <p><strong>逃走者</strong>　時間切れの時、牢屋の外にいれば勝ち。走ると遠くからでも怪しまれる。歩いて町人のふりをしよう。追われたら、角を曲がって見えなくなること。ただし、のぞきに来る。</p>
     <p>色の変わった町人に触ると元に戻せる。普通の町人に触ると足止めしてくれる。どちらも、少しあとに場所がハンターに知らされる。同じ場所に長くいても知らされる。</p>
     <p><strong>ミッション</strong>　英語の無線で届く。成功するとハンターが1体減り、失敗すると1体増える。</p>
     <p><strong>牢屋</strong>　鍵を見つけて開けると仲間を助けられる（1試合2回まで）。1人が助けてもらえるのは1回だけ。</p>
     <p><strong>ハンター</strong>　全員を牢屋に入れれば勝ち。町人に触ると仲間を増やせるが、${RULE.stun}秒走れない。</p>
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
     <div class="info"><div class="clock"></div><div class="stats"></div><div class="goal" hidden></div></div><div class="radio" hidden></div><div class="arrow" hidden>↑</div><div class="state" hidden></div>
     <div class="stick"><i></i></div><button class="dash">RUN</button><button class="hand" hidden></button><button class="radar">方向 ❶</button><div class="stam"><i></i></div></div>`;
    input = controls(find('.hud'), me); bind('.pause', pause); bind('.mini', bigmap); bind('.radar', () => (pending.scan = true)); find('.hand').onpointerdown = e => { e.stopPropagation(); pending.touch = true; };
    snd.music(false); snd.say(['start'], true); big(role ? 'HUNT!' : 'RUN!', role ? '逃走者8人をさがし出せ' : '時間まで逃げきれ', role ? 'red' : 'mint', 2.2); tick();
  }
  // ---- 見せ方 ----
  function big(t, sub, cls, sec, band) { F.big?.remove(); const b = F.big = el('big ' + cls + (band ? ' band' : ''), `<b>${t}</b>${sub ? `<span>${sub}</span>` : ''}`); setTimeout(() => b.remove(), sec * 1000); }
  function flash(color) { const f = el('flash', ''); f.style.background = color; setTimeout(() => f.remove(), 600); }
  // 無線: 英語はすぐ、日本語は少しあと。who: w=仲間 h=本部 p=町の放送
  const WHO = { w: '📻 仲間の無線', h: '🚨 本部の指令', p: '📢 町の放送' };
  function radio(who, keys, ja, wait = 5, stay = 9, first) {
    const en = keys.map(k => TEXT[k]).join(' '); F.heard.set(keys.join(), { en, ja, keys }); snd.say(keys, first);
    const r = find('.radio'); if (!r) return; r.hidden = false; r.className = 'radio ' + who; r.innerHTML = `<small>${WHO[who]}</small><b>${en}</b><i></i>`; r.style.animation = 'none'; r.offsetWidth; r.style.animation = ''; F.radio = { ja, at: match.time + wait }; F.radioEnd = match.time + stay;
  }
  const near = a => 'near' + a, areaJa = a => AREAS_EN[a].ja, person = id => LOOKS[match.players[id].look];
  const ON = {
    changing: e => { radio('w', ['chg' + e.look, near(e.area)], `${LOOKS[e.look].ja}が変わり始めた。${areaJa(e.area)}の近く`, 6, 12); },
    saved: e => { if (e.id !== undefined) radio('w', ['saved'], '元に戻った。よくやった！', 2, 4); },
    key: e => { radio('w', ['key' + e.i], KEYS[e.i].ja, 9, 15); F.keyAt = match.time; },
    gotkey: e => { snd.play('key'); if (e.id === me.id) { radio('w', ['gotkey'], '鍵を取った！噴水のそばの牢屋を開けよう', 3, 8); } },
    mission: e => { const m = e.m; F.misAt = match.time; snd.play('siren'); big('MISSION', TEXT['mis' + m.id], 'gold', 4, true); setTimeout(() => match && radio('w', ['mis' + m.id], m.ja, 10, 16), 900); },
    done: e => { snd.play('heal'); big('CLEAR!', e.kind === 'alarm' ? 'ハンターが1体減り、15秒走れない' : 'ハンターが1体減り、1分間地図に映る', 'mint', 2.8); radio('w', ['done'], e.id === me.id ? 'ミッション成功！' : `${person(e.id).name}がミッション成功！`, 1, 5); },
    fail: () => { radio('p', ['newh'], 'ミッション失敗。ハンターが1体増えた', 2, 6); },
    bag: e => { snd.play('key'); if (e.id === me.id) say('赤いかばんを持った（疲れやすい）'); },
    wrong: () => { snd.play('zap'); flash('#ff2348'); radio('w', ['wrong'], 'ちがう！音でばれた。逃げろ！', 2, 6, true); },
    stay: () => radio('w', ['stay'], '長くいすぎ。動かないと通報される', 2, 6), reported: () => say('通報された！場所を知られた', 'bad'),
    report: e => { if (!role) return; if (e.why === 'alarm' || e.why === 'jail') snd.play('zap', .6); radio('h', ['rpt' + e.area], `逃走者が${areaJa(e.area)}の近くにいる`, 5, 9); },
    spot: e => { if (role && e.by !== me.id && match.time > (F.spotAt || 0)) { F.spotAt = match.time + 14; radio('h', ['go' + e.area], `${areaJa(e.area)}へ向かえ！逃走者がいる`, 4, 8); } },
    something: () => role && radio('h', ['some'], '逃走者が何か始めた。気をつけろ', 4, 8), jam: () => { if (role) { snd.play('zap'); say('妨害電波！15秒走れない', 'bad'); } },
    retire: e => { radio('p', ['retire'], `ハンターが1体いなくなった（のこり${e.n}体）`, 2, 5); }, newhunter: e => { if (e.id !== undefined) { const p = match.players[e.id]; if (distance(p, me) < 45) snd.play('zap'); } radio('p', ['newh'], `ハンターが増えた（${e.n}体）`, 2, 5); },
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
      radio('p', ['caught'], `${e.id === 0 && !role ? 'あなた' : l.name}が捕まった。のこり${e.left}人`, 1.5, 5);
    },
    open: e => { snd.play('boom'); snd.play('cheer'); F.openAt = match.time; view.boom(7.6, 6.6); if (e.ids.includes(me.id) || e.by === me.id || distance(me, { x: 7.6, z: 6.6 }) < 14) F.shake = .3; if (e.ids.includes(me.id)) { cellOff(); big('FREE!', '助けてもらえるのは1回だけ。逃げろ！', 'mint', 2.2); input.reset(); } radio('p', ['open'], `牢屋が開いた！${e.n}人が脱走`, 2, 6, true); },
    overhear: e => quiz(e.area), warned: e => { const b = overlay?.querySelectorAll?.('[data-a]'); b?.forEach(x => { if (+x.dataset.a === e.area) x.classList.add('ok'); }); if (e.ok) { snd.play('heal'); snd.say(['warned']); } else snd.play('lose', .3); const s = find('.cell .note'); if (s) s.textContent = e.ok ? '警告が届いた！仲間が逃げていく' : `正解は「${areaJa(e.area)}」`; },
    last: () => { find('.hud').classList.add('last'); snd.play('bell'); big('LAST 60', 'ハンターが疲れなくなる', 'red', 2.4); radio('p', ['last'], 'のこり1分！', 1, 5, true); F.bell = match.time + 5; F.finale = true; }, end: () => { },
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
    const m = [], M = match.mission, k = match.key, t = match.time;
    if (role) { for (const h of match.hunters()) if (h !== me) m.push({ x: h.x, z: h.z, color: '#ff4868', label: '仲間' }); return m; }
    m.push({ x: 7.6, z: 6.6, color: '#8ea6c8', r: 4 }); for (const r of match.runners()) if (r !== me) m.push({ x: r.x, z: r.z, color: '#ff93dc', label: LOOKS[r.look].name });
    for (const h of match.hunters()) if (h.target === me || match.reveal) m.push({ x: h.x, z: h.z, color: '#ff2348', label: 'ハンター', r: 6 });
    for (const q of match.players) if (q.kind === 'town' && q.turnAt && t - q.turnFrom > 12) m.push({ x: q.x, z: q.z, color: '#c46bff', label: '変化中' });
    if (k && !k.by && t - F.keyAt > 18) m.push({ x: k.x, z: k.z, color: '#ffda54', label: '鍵', r: 6 }); if (k?.by === me) m.push({ x: 7.6, z: 9.7, color: '#ffda54', label: '牢屋を開ける', r: 7 });
    if (M?.state === 'on' && t - F.misAt > 25) { const g = M.kind === 'alarm' ? M.atP : M.kind === 'bag' ? (M.by ? M.by === me && M.toP : M.bag) : null; if (g) m.push({ x: g.x, z: g.z, color: '#5bf9d4', label: 'ミッション', r: 7 }); if (M.kind === 'avoid') m.push({ x: AREAS_EN[M.area].x, z: AREAS_EN[M.area].z, color: '#ff234866', label: '危険', r: 24 }); }
    return m;
  }
  function bigmap() { if (mode !== 'play' || overlay) return; sheet('<div class="row"><b>地図</b><button class="resume">閉じる</button></div><canvas class="map" width="840" height="888"></canvas><div class="note">見ている間も時間は進みます</div>'); F.map = 0; }
  // ---- 毎コマの表示 ----
  const HAND = { catch: 'タッチ', town: 'タッチ', key: '鍵を\n取る', jail: '牢屋を\n開ける', alarm: '警報を\n止める', decoy: '警報を\n止める', bag: 'かばんを\n持つ', deliver: '届ける', heal: '元に\n戻す', ask: '足止め\nを頼む' };
  function tick() {
    const t = match.time, left = match.duration - t;
    for (const e of match.events.splice(0)) if (e.to === 'a' || e.to === me.id || e.to === (role ? 'h' : 'r')) ON[e.type]?.(e); else if (e.to === 'fx' && e.id !== undefined && distance(match.players[e.id], me) < 18 && e.type !== 'ask') snd.play(e.type, .5);
    if (match.done) return;
    find('.clock').textContent = clock(left); const H = match.hunters(), st = `<span>🏃 ${match.runners().length}</span><span>🕶️ ${H.length}</span>${role ? '' : `<span>🔑 ${match.keysLeft}</span>`}`; if (st !== F.st) find('.stats').innerHTML = F.st = st;
    const M = match.mission, goal = find('.goal'); goal.hidden = role || !M || M.state !== 'on'; if (!goal.hidden) goal.textContent = `${M.kind === 'avoid' ? 'WARNING' : M.by === me ? 'DELIVER' : 'MISSION'} ${clock(M.end - t)}`;
    const r = find('.radio'); if (!r.hidden) { if (F.radio && t >= F.radio.at) { r.querySelector('i').textContent = F.radio.ja; F.radio = null; } if (t > F.radioEnd) r.hidden = true; }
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
    const S = F.say && F.say.end > t ? F.say : hunting ? { t: '追われている！角を曲がれ', cls: 'bad' } : seek ? { t: 'さがしている…動け', cls: 'look' } : null; s.hidden = !S || me.st !== 'free'; if (S) { s.textContent = S.t; s.className = 'state ' + S.cls; }
    // 近さ: 心音と、ふちの赤さ(点滅はさせない)
    const d = me.st === 'free' ? me.danger : 99, k = Math.max(0, 1 - d / (role ? 15 : 26)); find('.edge').style.opacity = role ? 0 : (k * k * .8).toFixed(2);
    if (k > 0 && t > F.beat) { F.beat = t + 1.15 - k * .72; snd.play('heart', .35 + k * .65); if (k > .45) snd.play('tom', k * .55, .9 + k * .25); }
    if (!role && me.st === 'free' && t > F.step) { const h = H.reduce((a, b) => (distance(a, me) < distance(b, me) ? a : b), H[0]); if (h) { const hd = distance(h, me); F.step = t + (h.speed > 3 ? .27 : .5); if (hd < 17 && h.speed > .3) snd.play('near', (1 - hd / 17) * 1.6, h.speed > 3 ? 1.15 : .9); } }
    if (me.spent && !role && t > (F.breath || 0) && me.st === 'free') { F.breath = t + 1.6; snd.play('breath', .7); }
    // 曲
    if (!(F.quiet > t)) { const on = F.finale || hunting || (role && me.st === 'free' && match.runners().some(r => distance(r, me) < 20 && r.speed > 3 && map.clear(me, r))); if (on) F.huntUntil = t + (role ? 3 : .6); snd.music(on || F.huntUntil > t); }
    if (F.finale && t > F.bell) { F.bell = t + 5; snd.play('bell', .8); } if (F.finale && t > (F.drum || 0)) { F.drum = t + .68; snd.play('tom', .55); }
    if (!F.count && left <= 10) { F.count = true; snd.say(['count'], true); } if (left <= 10 && Math.ceil(left) !== F.sec) { F.sec = Math.ceil(left); if (F.sec > 0) { snd.play('tick', 1); big(F.sec, '', F.sec < 4 ? 'red' : 'gold', .8); } }
  }
  function result(early) {
    if (mode === 'result') return; mode = 'result'; input?.stop(); input = null; const left = match.runners().length, won = role ? !left : !early && me.st === 'free'; snd.music(null); snd.hush(); snd.play(won ? 'win' : 'lose'); if (match.time >= match.duration) snd.say(['end']);
    const inside = match.players.filter(p => p.kind === 'run' && p.st !== 'free').length, heard = [...F.heard.values()].filter(h => !['start'].includes(h.keys[0])).slice(-14).reverse();
    finish({ seconds: match.time, role: role ? 'hunter' : 'runner', won, tags: me.tags, missions: match.plan.filter(m => m.state === 'done' && m.kind !== 'avoid').length });
    const free = role ? 0 : me.caught ? '捕まった回数　' + me.caught : '一度も捕まらなかった！';
    sheet(`<span class="stamp">TIME　${clock(match.time)}</span><div class="result ${won ? '' : 'bad'}">${role ? (won ? 'ALL CAUGHT' : 'TIME UP') : won ? 'ESCAPED' : 'CAUGHT'}</div>
     <h2>${role ? (won ? '全員確保！' : `${inside}人を確保、${left}人が逃走成功`) : won ? '逃げ切った！' : '逃げ切れなかった…'}</h2>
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
      if (now > holdUntil) { acc += dt; while (acc >= DT && !match.done) { const c = { ...input.sample(DT), ...pending }; pending = {}; if (overlay && !overlay.jail) { c.x = c.y = 0; } match.step({ [me.id]: c }); acc -= DT; } }
      find('.dash').classList.toggle('on', input.running); tick(); F.shake = Math.max(0, F.shake - dt);
      const t = match.time; view.draw(match, me.id, input.pitch, Math.min(dt, .1), { shake: F.shake, open: t - (F.openAt ?? -99) < 20, keyHint: t - F.keyAt > 18, misHint: t - F.misAt > 25 }); if (match.done) result();
    } else if (mode === 'menu' && !document.hidden && now - menuAt > 65) { view.draw(null, 0, 0, Math.min((now - menuAt) / 1000, .15)); menuAt = now; }
    raf = requestAnimationFrame(loop);
  }
  const visibility = () => { if (document.hidden) pause(); }; document.addEventListener('visibilitychange', visibility);
  ui.innerHTML = '<div class="shade">街を準備中…</div>';
  Promise.all([loadHunter(), loadMap()]).then(([g, m]) => { if (stopped) return; map = m; view = field(stage, town, g); menu(); prev = performance.now(); raf = requestAnimationFrame(loop); })
    .catch(e => { console.error(e); ui.innerHTML = '<div class="shade"><button class="back">読み込み失敗 • 戻る</button></div>'; bind('.back', exit); });
  return { stop() { stopped = true; cancelAnimationFrame(raf); cleanup(); document.removeEventListener('visibilitychange', visibility); snd.stop(); view?.stop(); host.replaceChildren(); } };
}
