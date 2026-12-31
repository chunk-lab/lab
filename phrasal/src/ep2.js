// 第2話「はなには、ないしょ」の流れ。1つ1つの出来事の見せ方は cuts2.js
import * as T from './stage.js'; import { S, shot, place, rel } from './stage.js';
import { EX } from './expr.js'; import { audio, sfx } from './sound.js';
import { burst, confetti, shake, flash, wipe, bars, lines, manga, pop, $, el, color } from './fx.js';
import { ff, ffEnd, ffAt, skipT, alive, newScene, wait, waitTap, wheel, hot, tip, untip, toast, setInput, cy } from './ui.js'; import { gest } from './gest.js';
import { G, hero, got, show, only, save, keep, grab, title, album, TOTALS, clearSnap, aim, MN, wear } from './main.js';
import { F, reset2, CUT, cut, stage, kit, shop, street, party, cakeOn, add, cakeAt, statue, loadBox, carry, dark, setMoves, me, so, ha, ch, BOXY, TOWER } from './cuts2.js';
import { snap3 } from './cuts3.js'; import { visit, soloAfter, soloPanel } from './flow.js'; import { ride, boost, loadCart } from './ride.js'; import { digest } from './digest.js'; import { quiz } from './quiz.js'; import { oneByOne } from './ts.js';
const H = Math.PI / 2, part = id => EX[id].b.split('|')[1], io = k => k * k * (3 - 2 * k), u = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));

// ===== 読みこみ(第2話を選んだときだけ) =====
let ready = null; export function load2() { return ready || (ready = Promise.all([T.loadProps2(), T.loadSet('kitchen'), T.loadCat(), S.cast.sora.glbReady, S.cast.hana.glbReady, S.cast.chunk.glbReady, fetch(T.url('assets/shots2.json')).then(r => r.json()).then(j => T.addShots(j)), fetch(T.url('assets/moves2.json')).then(r => r.json()).then(setMoves)]).then(() => T.warm(T.SET2.kitchen)).catch(e => { ready = null; throw e; })); }
const later = n => (n === 'town' ? T.loadTown().then(() => T.warm(T.town)) : T.loadSet(n).then(() => T.warm(T.SET2[n]))).catch(() => { });

// ===== 上の表示: はなの様子 =====
const FACE = ['<path d="M9 21q7 6 14 0"/><circle cx="11" cy="13" r="1.6"/><circle cx="21" cy="13" r="1.6"/>', '<path d="M11 22h10"/><path d="M8 9l6 2M24 9l-6 2"/><circle cx="11.500" cy="14" r="1.6"/><circle cx="20.500" cy="14" r="1.6"/>', '<path d="M10 21q6 5 13-2"/><path d="M8 14h6M18 14h6"/>'];
export function hud2(on, icon) { $('#hud').innerHTML = on ? (F.ep === 5 ? `<div class="lamps"><b>あつめた 明かり</b><span></span><i>${'<em></em>'.repeat(15)}</i></div>` : `<div class="sus"><svg viewBox="0 0 32 32"></svg><b>${{ 3: 'さわぎ', 4: 'どたばた', 5: 'あかり' }[F.ep] || 'はな'}</b><span></span><i><em></em></i></div>`) + `<div class="cnt"><b></b> / ${TOTALS[F.ep]}</div><button class="snd" aria-label="音">${icon}</button>${MN}` : ''; if (on) { susDraw(); if (F.ep === 5) import('./ep5.js').then(m => m.lampHud()); } }
const susDraw = () => { const d = $('.sus'); if (!d) return; const s = F.sus, l = s >= 100 ? 2 : s >= 50 ? 1 : 0; d.dataset.l = l; d.querySelector('svg').innerHTML = `<circle cx="16" cy="16" r="15" style="stroke:none" fill="${['#ffd0e0', '#ffd98a', '#d9b8ff'][l]}" stroke="none"/>` + FACE[l]; d.querySelector('span').textContent = ({ 3: ['しずか', 'ざわざわ', '大さわぎ'], 4: ['のんびり', 'ばたばた', '大さわぎ'], 5: ['まっくら', 'ぽつぽつ', 'きらきら'] }[F.ep] || ['気づいてない', 'あやしい…', '……ふふっ'])[l]; d.querySelector('em').style.width = Math.max(3, s) + '%'; };
export function sus(n) { if (!n || F.ep === 5) return; const was = F.sus; F.sus = Math.max(0, Math.min(100, was + n)); susDraw(); const d = document.createElement('div'); d.className = 'cost' + (n < 0 ? ' good' : ''); d.style.left = '18px'; d.style.top = '66px'; d.textContent = F.ep === 5 ? '＋あかり' : n > 0 ? (F.ep > 2 ? '！' : '？').repeat(n > 15 ? 3 : n > 9 ? 2 : 1) : 'ほっ'; $('#hud').appendChild(d); setTimeout(() => d.remove(), 1200); if (was < 50 && F.sus >= 50) F.catch = 1; }
export const SUS = { b_boil_over: 8, b_show_off: 5, b_set_off: 12, b_knock_over: 12, b_give_in: 10, b_hang_up: 22, b_hang_out: 12, b_go_on: 5, b_call_off: 5, b_laugh_off: 16, b_take_off: 15, b_trip_over: 10, b_let_go: 6, b_get_on: 6, b_get_down: -12, b_run_into: 12, b_show_in: 3, b_knock_out: 5, b_set_up: 4, b_set_out: 4, b_wrap_around: 4, b_dig_up: 3, b_let_out: 30, b_let_down: 10, b_blow_up2: 8, b_roll_over: 6, b_slip_on: 4, b_slip_out: 18, b_push_over: 8 };

// ===== 1つの出来事: 指で動かす → 本当に起きる → ことば =====
export const log = id => F.log.push({ id, f: SNAP[F.ep] ? SNAP[F.ep]() : { cake: F.cake, gift: F.gift, pile: F.pile, boom: F.boom } }), done = id => F.log.some(x => x.id === id);
export async function act(id, { g = true, y = 170, say, toy, rest = .25, after = null } = {}) { if (ff.on) { if (ff.t.act !== id) return; ffEnd(); } if (g) await gest(part(id), { y, say, toy }); log(id); const c = cut(id); await wait(c.hit); await show(id); if (after) after(); sus(SUS[id]); if (EX[id].k) F.trouble++; await wait(rest); await tell(); }
export async function tell() { if (F.catch === 1 && (F.ep === 2 || F.ep === 3 && F.open)) { F.catch = 2; await act(F.ep === 3 ? 'c_break_out' : 'b_catch_on', { g: false }); } }   // 気づかれ度が半分をこえた
export async function pick(verb, map, { title = '', y = 164, limit = 0, ok = Object.values(map)[0], why = '', goal = true, free = false } = {}) { if (ff.on) { if (ff.t.pick === verb) ffEnd(); else { const c = ff.t.choose || {}; return verb in c ? c[verb] : ok; } } free ? (G.aim = null) : aim(ok, why); const o = {}; for (const [d, id] of Object.entries(map)) o[d] = [part(id), done(id)]; const k = await wheel(verb, o, { title, y, limit, goal: free ? 'ask' : goal }); return map[k] || null; }
export const base = (set, sh, loop, tick) => { const o = set(); shot(sh, loop); let t = 0; if (tick) { tick(o, 0, 0); G.tick = w => { t += w; tick(o, t, w); }; } return o; };
export const says = async (who, text, key, s = 1.5) => { if (ff.on) return skipT(); const d = el('talk', `<i>${who}</i><b>${text}</b>`); const n = key ? audio.say(key) : 0; await waitTap(Math.max(s, n + .3), .35); d.remove(); };

export const SC2 = {
  // ---------- 1. 台所 ----------
  async kitchen() {
    later('gift'); audio.song('day'); base(kit, 'kIn'); $('#wipe').style.opacity = 1; $('#wipe').style.background = '#fff'; wipe(0, '#fff', 450); const c = el('chapter', '<b>1</b><span>ケーキを作る</span>'); setTimeout(() => c.remove(), 2100); await wait(1.5); so().wave(); await says('そら', 'しーっ！ 今日のパーティーは、はなには ないしょだよ', 's_shh', 2.2);
    // 台所を自由にさわる。なべは、ほうっておくと…
    let pot = 0, mixed = false, dug = false; const kt = () => { const o = kit(); o.bowl = add('bowl', -.45, .62, -.3); o.cream = add('cream', -.45, .745, -.3); if (dug) o.cream.scale.set(.4, .25, .4); add('jar', .1, .62, -.45); add('jar', .38, .62, -.45); add('tin', .72, .62, -.25); return o; }, live = (o, t) => { const k = pot === 0 ? Math.min(1, t / 16) : 0; o.lid.position.y = 1.32 + Math.abs(Math.sin(t * (12 + k * 24))) * .05 * k; };
    const t0 = performance.now(); for (; !mixed;) {
      base(kt, 'kWide', true, live); const list = [{ k: 'mix', at: [198, -8], t: 'MIX', c: '#ff7a2f', sub: '砂糖' }]; if (!dug) list.push({ k: 'dig', at: [104, 20], t: 'DIG', c: '#00a7c7', sub: 'クリーム' }); if (!pot) list.push({ k: 'pot', at: [286, -52], t: 'WATCH', c: '#f0a400', sub: 'なべ' }); const tp = tip('台所の物に さわってみよう', T.view.h - 118); const w = await hot(list); tp.remove();
      if (w === 'dig') { dug = true; await act(await pick('DIG', { right: 'b_dig_in', up: 'b_dig_up' }, { title: '味見だ！ クリームを 食べはじめよう', why: '食べはじめるなら' })); } if (w === 'pot') { pot = 1; await act('b_watch_over', { g: false }); }
      if (w === 'mix') { const id = await pick('MIX', { right: 'b_mix_in', up: 'b_mix_up' }, { title: '砂糖を 生地に混ぜ入れよう', why: '混ぜ入れるなら' }); await act(id); F.salt = id === 'b_mix_up'; mixed = true; }
      if (!pot && (mixed || performance.now() - t0 > 24000)) { pot = 2; await act('b_boil_over', { g: false }); toast('なべから 目をはなしていた…', 1500, cy(200)); await wait(1.2); }
    }
    base(() => { const o = kit(); o.tin = add('tin', 0, .62, -.35, 0, 1.2); return o; }, 'kCake'); const id = await pick('PUT', { right: 'b_put_in', up: 'b_put_on', left: 'b_put_away' }, { title: 'オーブンの中に 入れよう', why: '中に入れるなら' }); await act(id);
    if (id === 'b_put_in') { await act('b_take_out', { say: 'オーブンから、引っぱり出す' }); F.cake = 'ok'; } if (id === 'b_put_on') { F.cake = 'head'; toast('チャンクくんの あたたかさで、ふくらんだ…！', 1900, cy(190)); await wait(1.6); } if (id === 'b_put_away') { F.cake = 'none'; F.none = 'away'; await wait(.2); toast('「あとで かざろうっと」', 1700, cy(190)); await wait(1.5); }
    if (F.cake !== 'none') await tower(); await go('shop');
  },
  // ---------- 2. 店 ----------
  async shop() {
    await T.loadSet('gift'); later('town'); base(shop, 'gIn'); audio.song('day'); wipe(0, '#fff', 400); const c = el('chapter', '<b>2</b><span>プレゼントを選ぶ</span>'); setTimeout(() => c.remove(), 2100); await wait(1.6);
    let has = false, off = false, toy = false, tower = false; const st = () => { const o = shop(); if (has) { o.hat.position.set(-.45, 1.47, -.33); o.hat.scale.setScalar(1.42); } if (toy === 1) o.jl.rotation.x = -2.2; if (tower === 1) o.par.forEach((p, i) => { p.position.set(1.75 - i * .42, 0, -.45 + (i % 2 ? .35 : -.1)); p.rotation.set(0, i, 0); }); return o; };
    for (; ;) {
      base(st, 'gWide', true); const l = []; if (!off) l.push({ k: 'hat', at: has ? [126, -104] : [60, -28], t: has ? 'SHOW' : 'TRY', c: has ? '#ff3d81' : '#19b56b', sub: has ? 'かぶったまま' : 'ぼうし' }); if (!toy) l.push({ k: 'toy', at: [256, 116], t: 'SET', c: '#ff3d81', sub: '青い箱' }); if (!tower) l.push({ k: 'box', at: [290, 20], t: 'KNOCK', c: '#f0a400', sub: '箱の山' }); if (has) l.push({ k: 'ok', at: [180, 236], t: 'これにする', c: '#2a1240' });
      const w = await hot(l); if (w === 'hat') { if (!has) { has = true; await act('b_try_on', { g: false }); } else { off = true; base(st, 'gWide'); await act(await pick('SHOW', { left: 'b_show_off', up: 'b_show_around', right: 'b_show_in' }, { title: 'かぶった ぼうしを 見せびらかそう', why: '見せびらかすなら' })); } } if (w === 'toy') { base(st, 'gWide'); const id = await pick('SET', { left: 'b_set_off', up: 'b_set_up', right: 'b_set_out' }, { title: 'びっくり箱を 作動させよう', why: '作動させるなら' }); toy = id === 'b_set_off' ? 1 : 2; await act(id); } if (w === 'box') { base(st, 'gWide'); const id = await pick('KNOCK', { left: 'b_knock_off', up: 'b_knock_over', right: 'b_knock_out' }, { title: '上の箱だけ、たたき落とそう', why: 'たたき落とすなら' }); tower = id === 'b_knock_off' ? 2 : 1; await act(id); if (id === 'b_knock_out') { toast('……3分後に、起きた', 1400, cy(190)); await wait(1.2); } } if (w === 'ok') break;
    }
    cut('_statue'); await wait(1.0); await says('そら', 'だめだめ！ ぜんぶ金色の、こっちにしようよ！', 's_this', 2); const id = await pick('GIVE', { left: 'b_give_back', down: 'b_give_in', right: 'b_give_away' }, { title: 'いらない。そらに返そう', why: '返すなら' }); await act(id); F.gift = { b_give_back: 'hat', b_give_in: 'statue', b_give_away: 'cat' }[id]; if (id === 'b_give_away') { toast('ネコが すっかり気に入ってしまった…', 1700, cy(190)); await wait(1.4); }
    base(shop, 'gWide'); { const p = await pick('PAY', { right: 'b_pay_for', left: 'b_pay_back', up: 'b_pay_off' }, { title: 'プレゼントの 代金を払おう', why: '代金を払うなら' }); await act(p); if (p !== 'b_pay_for') { toast(p === 'b_pay_back' ? '返したら、足りない！ また 借りて 払った' : '「がんばったから、タダ？」……ふつうに 払った', 1900, cy(190)); await wait(1.7); } }
    if (F.gift !== 'cat') { base(shop, 'gWide'); const q = await pick('WRAP', { up: 'b_wrap_up', right: 'b_wrap_around' }, { title: 'プレゼントを きれいに包もう', why: '包むなら' }); await act(q); if (q === 'b_wrap_around') { toast('お店の人が、包み直してくれた', 1500, cy(190)); await wait(1.3); } } await go('phone');
  },
  // ---------- 3. 電話 ----------
  async phone() {
    await T.loadTown(); later('hall'); const st = () => { const o = stage('town'); place(me(), -.62, 0, .6, .35); place(so(), .55, 0, .6, -.35); return o; }; base(st, 'pTalk'); wipe(0, '#fff', 350); const c = el('chapter', '<b>3</b><span>はなから、電話</span>'); setTimeout(() => c.remove(), 1900); audio.stopSong(.3); await wait(.9);
    const d = el('call', '<div><i></i><b>はな</b><span>電話が かかってきた</span></div>'); sfx.ring(); shake(8); me().root.position.y = .1; await wait(.8); sfx.ring(); await wait(.9); d.querySelector('span').textContent = '「今、何してるの？」'; d.classList.add('on'); const n = audio.say('h_what'); await waitTap(Math.max(1.7, n), .5);
    const id = await pick('HANG', { up: 'b_hang_up', right: 'b_hang_on', left: 'b_hang_out' }, { ok: 'b_hang_on', title: '切らずに 待ってもらおう', why: '待ってもらうなら', y: 170 }); d.remove(); await act(id);
    if (id === 'b_hang_up') { cut('_angry'); audio.say('h_angry'); await wait(1.7); F.early = 'angry'; toast('はなが、怒って こっちへ向かってくる！', 1800, cy(190)); await wait(1.5); }
    if (id === 'b_hang_out') { audio.say('h_sure'); await act('b_come_over', { g: false }); F.early = 'happy'; toast('さそってしまった…。急がないと！', 1700, cy(190)); await wait(1.4); }
    if (id === 'b_hang_on') { const e = el('call on', '<div><i></i><b>はな</b><span>「それでね、ネコがいてね、かわいくて…」</span></div>'); base(st, 'pTalk'); audio.say('h_and'); let w = await pick('CALL', { left: 'b_call_back', down: 'b_call_off' }, { title: '話が長い。あとで かけ直そう', why: 'かけ直すなら', y: 170, limit: 9 }); if (!w) { await act('b_go_on', { g: false }); base(st, 'pTalk'); w = await pick('CALL', { left: 'b_call_back', down: 'b_call_off' }, { title: 'まだ話してる！ かけ直そう', why: 'かけ直すなら', y: 170 }); } e.remove(); await act(w); if (w === 'b_call_off') { base(st, 'pTalk'); so().bow(); await says('そら', 'え…？ 中止…？', 's_no', 1.4); toast('「うそうそ！ やるよ！」', 1400, cy(190)); me().wave(); so().wave(); await wait(1.2); } else audio.say('h_ok'); }
    await go('road');
  },
  // ---------- 4. 道 ----------
  async road() {
    await T.loadTown(); later('hall'); audio.song('chase'); const c = el('chapter', '<b>4</b><span>こっそり運ぶ</span>'); setTimeout(() => c.remove(), 1900); base(() => { const o = street(0); loadBox(o); return o; }, 'sStart', false, (o, t) => carry(o, 0, 0, t)); wipe(0, '#fff', 350); await wait(1.7);
    if (F.cake === 'none') await act('b_take_along'); else { base(() => { const o = street(0); loadBox(o); return o; }, 'sFront', false, (o, t) => carry(o, 0, 0, t)); const id = await pick('TAKE', { right: 'b_take_along', up: 'b_take_off', left: 'b_take_apart' }, { title: '会場まで 持っていこう', why: '持っていくなら', y: 170 }); await act(id); if (id === 'b_take_off') { F.cake = 'none'; F.none = 'sky'; F.pile = 0; } if (id === 'b_take_apart') { F.cake = 'pieces'; F.pile = 0; toast('つくりは わかった。元には もどせない', 1700, cy(190)); await wait(1.4); } }
    await ride({ kind: 'cart', theme: 'hill', track: 'cart', end: 236, top: 10.5, act, intro: 's_hill', hint: '左右に よける　↑で 飛ぶ', on: { crash: () => { manga('ガタン！', 180, cy(-90), { s: 48, ms: 700 }); }, spill }, gates: [
      { s: 54, verb: 'ROLL', title: '坂を 転がり下りよう', why: '転がり下りるなら', map: ['b_roll_down', 'b_roll_over', 'b_roll_up'], after: id => { if (id === 'b_roll_over' && F.cake !== 'none') { F.cake = 'mess'; F.pile = 0; loadCart(); } if (id === 'b_roll_up') F.rug = 1; if (id === 'b_roll_down') boost(2.4); } },
      { s: 134, verb: 'SLIP', title: 'はなだ！ こっそり抜け出そう', why: 'こっそり抜け出すなら', map: ['b_slip_away', 'b_slip_on', 'b_slip_out'], after: id => { if (id === 'b_slip_on') { F.pile = Math.max(0, F.pile - 2); loadCart(); } } },
      { s: 212, verb: 'PUSH', title: '強い風！ かまわず先へ', why: '先へ進むなら', map: ['b_push_on', 'b_push_over', 'b_push_back'] }] });
    if (!ff.on) wipe(0, '#fff', 320); audio.song('sneak'); await sneak(); await go('party');
  },
  // ---------- 5. パーティー ----------
  async party() {
    await T.loadSet('hall'); base(() => party(0), 'hIn'); audio.song('day'); wipe(0, '#000', 500); const c = el('chapter', '<b>5</b><span>はなが来るまえに</span>'); setTimeout(() => c.remove(), 2000); await wait(1.7); await balloons();
    // ケーキの箱をあける
    const none = F.cake === 'none'; base(() => { const o = party(0); o.bx = add('box', 0, .6, -.35, 0, .95); o.ld = add('lid', 0, .65, -.35, 0, .95); if (!none) { o.c = cakeAt(F.cake, 0, .64, -.35); } place(ch(), 1.7, .75, -.75, -.4); return o; }, 'hTable', false, (o, t) => { const k = u(t, .5, 1.0); o.ld.position.y = .65 + io(k) * 2.4; o.ld.rotation.z = k * .6; if (o.c) o.c.visible = t > .5; }); await wait(.55); sfx.pop(); await wait(.5);
    if (none) { sfx.sting(); shake(16); manga('からっぽ！？', 180, cy(-190), { s: 54, ms: 1400, cls: 'jit' }); await says('そら', F.none === 'sky' ? 'ケーキは…空の かなただった！' : 'あれ、ケーキは？ …戸だなの中だ！', 's_empty', 2); } else { const w = { ok: ['ケーキ、ぶじ！', 1], head: ['ケーキ、ぶじ！', 1], mess: ['……まあ、味は同じ', 0], pieces: ['組み立て式ケーキ', 0] }[F.cake]; if (w[1]) { sfx.ding(); burst(180, cy(0), 40, { v: 460 }); } else sfx.sad(); toast(w[0], 1700, cy(190)); await wait(1.5); }
    if (none || F.cake === 'mess' || F.cake === 'pieces') for (; ;) { base(() => { const o = party(0); if (!none) o.c = cakeAt(F.cake, .0, .6, -.35); place(ch(), none ? 0 : 1.15, none ? .9 : .75, none ? -.35 : -.4, 0); return o; }, 'hTable'); const id = await pick('STAND', { right: 'b_stand_in', left: 'b_stand_out', down: 'b_stand_by' }, { title: none ? 'ケーキの代わりを たのもう' : 'くずれた！ 代わりを たのもう', why: '代わりを つとめるなら' }); await act(id); if (id === 'b_stand_in') { F.cake = 'chunk'; await act('b_turn_into', { g: false }); break; } if (id === 'b_stand_by' && !none) { toast('だれも 何も言わなかった。このまま いく！', 1700, cy(190)); await wait(1.4); break; } }
    // はなが来た
    base(() => { const o = party(0); o.c = cakeOn(o, false); place(me(), -1.2, 0, -1.7, -.9); return o; }, 'hWide'); sfx.knock(); shake(10); manga('コンコン', 90, cy(-120), { s: 46, ms: 1200 }); await wait(.8); audio.say('h_hello'); await wait(1.1); for (; ;) { const id = await pick('LET', { right: 'b_let_in', up: 'b_let_out', down: 'b_let_down' }, { title: 'ドアの前に はな。中に入れよう', why: '中に入れるなら' }); await act(id); if (id === 'b_let_in') break; toast(id === 'b_let_out' ? 'ドアの向こうまで 聞こえたかも…' : 'はなが、まだ外で待ってる！', 1500, cy(190)); await wait(1.2); base(() => { const o = party(0); cakeOn(o, false); place(me(), -1.2, 0, -1.7, -.9); return o; }, 'hWide'); sfx.knock(); }
    base(() => { const o = party(0); cakeOn(o); place(ha(), 0, 0, -1.25, 0); me().root.visible = so().root.visible = false; return o; }, 'hJump'); toast('まっくら。今だ！', 1300, cy(190)); await wait(.5); const j = await pick('JUMP', { left: 'b_jump_out', right: 'b_jump_into', up: 'b_jump_on' }, { title: '飛び出して おどろかせよう', why: '飛び出すなら' }); await act(j); if (j === 'b_jump_into' && F.cake !== 'chunk') F.cake = 'mess';
    // プレゼント → ろうそく
    cut('_gift'); await wait(CUT._gift.hit); toast({ hat: 'ぼうし、よく似合ってる！', statue: '床が ぬけなくて よかった', cat: 'プレゼントは、ネコの頭の上にあった' }[F.gift], 1700, cy(190)); await wait(1.5); audio.song('title', true); base(() => { const o = party(1); cakeOn(o); place(ha(), 0, 0, -1.25, 0); dark(.4); return o; }, 'hBlow', false, (o, t) => o.fl.forEach((f, i) => { f.scale.y = 1.15 + Math.sin(t * 19 + i * 2) * .22; })); await wait(.6);
    F.boom = 'cake'; const b = await pick('BLOW', { up: 'b_blow_up2', left: 'b_blow_away', right: 'b_blow_out' }, { title: 'ろうそくの火を 吹き消そう', ok: 'b_blow_out', why: '吹き消すなら' }); if (b === 'b_blow_away') F.windy = 1; if (b === 'b_blow_up2') F.cream = 1; await act(b); if (b === 'b_blow_away') { F.cake = F.cake === 'chunk' ? 'chunk' : 'pieces'; } if (b === 'b_blow_up2' && F.cake !== 'chunk') F.cake = 'mess';
    if (F.salt) { await act('b_run_for', { say: '水の方へ、矢印を 向ける' }); }
    await finale();
  },
};
// ---- いちごの塔: どこでやめるか ----
async function tower() { if (ffAt('tower')) return;
  const limit = 4 + (Math.random() * 3 | 0); F.pile = 0; base(() => { const o = kit(); if (o.top) o.top.visible = false; cakeAt('ok', 0, .62, -.35); return o; }, 'kCake'); toast('いちごを のせよう。たくさんのせると 豪華になる', 2000, cy(196)); await wait(.9);
  for (; ;) { const k = F.pile ? await wheel('PILE', { up: ['UP', false], down: ['ここまで', false] }, { title: ['', 'もっと のせる？', 'いい感じ。もっと？', 'ぐらぐらしてきた…', 'あぶない！ まだやる？', 'もう むりかも…', 'えっ、まだ？'][F.pile] || 'まだ…？', y: 176, word: F.pile ? 'UP' : null }) : 'up'; if (k === 'down') { sfx.ding(); toast(F.pile >= 4 ? 'すごい塔になった！' : 'かわいくできた！', 1200, cy(190)); await wait(1); if (G.solo) await soloPanel(G.solo.id); return; }
    F.pile++; if (F.pile > limit) { F.pile = 0; await act('b_fall_apart', { g: false }); await act('b_put_together', { say: 'くずれたケーキを、まん中へ よせる' }); F.cake = 'mess'; F.pile = 0; return; }
    const first = !done('b_pile_up'); if (first) await act('b_pile_up', { g: false }); else { cut('b_pile_up'); await wait(.85); } }
}
// ---- 風船: おしている間ふくらむ ----
async function balloons() { if (ffAt('balloons')) return;
  let k = 0, hold = false, res; const o = base(() => { const o = party(0); o.b = add('balloon0', 0, 1.05, -.2, 0, .2); place(me(), 0, 0, -1.0, 0); return o; }, 'hTable'), g = el('blow', '<div><i></i><em></em></div><b>UP</b><p>おして ふくらます。みどりで はなす</p>'); const bar = g.querySelector('i'); g.style.setProperty('--c', color('UP'));
  const p = new Promise(r => { res = r; }); let ns = 0; setInput({ down() { hold = true; }, move() { }, up() { if (hold && k > .1) { hold = false; res(k >= .62 ? 'ok' : 'small'); } hold = false; }, dir() { hold = true; setTimeout(() => { hold = false; res('ok'); }, 900); } });
  G.tick = (w, dt) => { if (hold) { k += dt * .52; ns -= dt; if (ns < 0) { ns = .09; sfx.trace(k); } } o.b.scale.setScalar(.2 + k * 1.9 + (k > .85 ? Math.sin(performance.now() / 18) * .05 : 0)); o.b.position.y = 1.05 + k * .3; bar.style.height = Math.min(100, k * 100) + '%'; if (k >= 1) { hold = false; res('boom'); } }; const r = await p; setInput(null); g.remove(); if (r === 'boom') { F.boom = 'balloon'; await act('b_blow_up2', { g: false }); toast('……もう1つ、そっと ふくらませよう', 1500, cy(190)); await wait(1.2); } else if (r === 'small') { toast('ちょっと小さいけど、まあいいか', 1200, cy(190)); await wait(.9); } await act('b_blow_up', { g: false });
}
// 台車がゆれすぎた: いちごが落ちる → いちごが無ければ、ケーキがくずれる
function spill(r) { if (F.pile > 0) { F.pile--; loadCart(); sfx.plop(); burst(180, cy(20), 16, { v: 420, c: ['#f0304e', '#ff8fab', '#fff'] }); manga('ぽろっ', r.bal > 0 ? 250 : 110, cy(-40), { s: 46, ms: 800, c: '#f0304e' }); } else if ((F.cake === 'ok' || F.cake === 'head') && Math.abs(r.bal) > 1.15) { F.cake = 'mess'; loadCart(); sfx.squish(); sfx.crash(); shake(24); manga('ぐしゃっ！', 180, cy(-60), { s: 60, ms: 1100, cls: 'jit' }); } else { sfx.boing(); manga('おっとっと', 180, cy(-60), { s: 40, ms: 700, c: '#5b8cff' }); } }
// ---- はなが振り返ったら、止まる ----
async function sneak() { let from = 0; if (ff.on) { if (ff.t.at === 'sneak') ffEnd(); else if (ff.t.act === 'b_let_go' || ['COME', 'HOLD', 'RUN'].includes(ff.t.pick)) { await gust(); from = 1; } else if (ff.t.pick === 'GET') { const id = await pick('GET', { right: 'b_get_away', up: 'b_get_on', down: 'b_get_down' }, { title: 'はなが来る！ 逃げよう', why: '逃げるなら' }); return getOut(id); } else return; }
  const W = F.early ? [[1.0, .55, 1.3], [.9, .5, 1.5], [.7, .45, 1.2]] : [[1.3, .7, 1.2], [1.2, .6, 1.4], [.8, .55, 1.2]], X0 = -13, s = { x: X0 + from * 10.2, hx: X0 + from * 10.2 + 6.6, spd: 0, m: 'walk', t: 0, i: 0, ev: from * 2, look: 0, hot: 0, tt: 0 }; let o, cur = null, pad;
  const set = () => { o = street(s.x); loadBox(o, s.x); shot('sBack'); pad = pad && pad.isConnected ? pad : el('hold', '<b>おしている間、歩く</b><i></i>'); s.spd = 0; s.hold = false; setInput({ down() { s.hold = true; }, move() { }, up() { s.hold = false; }, dir(d) { s.hold = d === 'up'; } }); G.tick = step; if (cur) S.cat.visible = false; }, clear = () => { G.tick = null; setInput(null); s.hold = false; if (pad) pad.remove(); pad = null; document.querySelectorAll('.eye').forEach(x => x.remove()); }, eye = (t, c) => { document.querySelectorAll('.eye').forEach(x => x.remove()); if (t) { const d = el('eye ' + c, `<b>${t}</b>`); d.style.top = cy(-172) + 'px'; } };
  let out; const wait1 = () => new Promise(r => { out = r; });
  function step(w) {
    s.tt += w; s.spd += ((s.hold ? 2.5 : 0) - s.spd) * Math.min(1, w * 16); s.x += s.spd * w; if (pad) pad.classList.toggle('on', s.hold); const hv = s.m === 'walk' ? 1.9 : 0; s.hx = Math.max(s.x + 5, Math.min(s.x + 8, s.hx + hv * w)); carry(o, s.x, s.spd > .4 ? s.spd : 0, s.tt); rel.x = s.x; if (s.spd > .4 && (s.tt * 5 | 0) !== s.st) { s.st = s.tt * 5 | 0; sfx.step(); }
    if (s.ev === .5) { // ネコが横切る
      s.ct += w; const z = -3.6 + s.ct * 2.1; S.cat.visible = true; S.cat.position.set(s.cx, 0, z); S.cat.rotation.y = 0; const L = Math.sin(s.ct * 16) * .7; S.catLegs.forEach((l, i) => { l.rotation.z = i % 3 ? L : -L; }); if (F.gift === 'cat' && S.catIn) S.catIn.position.y = 0; if (Math.abs(s.x - s.cx) < .62 && Math.abs(z + .9) < .62 && s.spd > .5) return out('trip'); if (z > 1.4) return out('pass'); place(ha(), s.hx, 0, -.9, H); ha().spd = 1.9; return; }
    s.t += w; const [a, b, c] = W[s.i % W.length]; if (s.m === 'walk' && s.t > a) { s.m = 'warn'; s.t = 0; sfx.tick(); eye('ん…？', 'w'); } else if (s.m === 'warn' && s.t > b) { s.m = 'look'; s.t = 0; sfx.sting(); eye('ジーッ', 'l'); shake(6); lines.c = '255,90,110'; lines.to = .5; if (!s.look) { audio.say('h_hm'); } s.look++; } else if (s.m === 'look') { if (s.t > .16 && s.spd > .7) return out('caught'); if (s.t > c) { s.m = 'walk'; s.t = 0; s.i++; eye(null); lines.to = 0; sfx.star(3); if (s.look === 1 && !done('b_look_back')) { log('b_look_back'); pop('b_look_back', { fresh: got('b_look_back', .1), who: G.who }); soloAfter('b_look_back'); } } }
    place(ha(), s.hx, 0, -.9, s.m === 'look' ? H - Math.PI * io(u(s.t, 0, .16)) : s.m === 'warn' ? H - .5 * io(u(s.t, 0, .2)) : H); ha().spd = hv; const d = s.x - X0; if (s.m === 'walk') { if (d > 5 && s.ev === 0) return out('cat'); if (d > 10 && s.ev === 1) return out('wind'); if (d > 13 && s.ev === 2) return out('end'); }
  }
  shot('sBack'); set(); const tp = tip('はなの うしろを、こっそり進む', 104, '振り返ったら、指をはなして 止まる'); setTimeout(() => tp.remove(), 4200);
  for (; ;) {
    const r = await wait1(); lines.to = 0; eye(null);
    if (r === 'caught') { clear(); untip(); audio.say('h_hey'); if (!done('b_laugh_off')) await act('b_laugh_off', { g: false }); else { cut('b_laugh_off'); await wait(1.3); sus(SUS.b_laugh_off); if (F.catch === 1) { F.catch = 2; await act('b_catch_on', { g: false }); } } s.m = 'walk'; s.t = 0; s.i++; set(); }
    if (r === 'cat') { s.ev = .5; s.ct = 0; s.cx = s.x + 2.7; const T1 = tip('ネコが通る！ 止まって！', 104); sfx.cat(); setTimeout(() => T1.remove(), 1900); }
    if (r === 'trip') { clear(); untip(); s.ev = 1; await act('b_trip_over', { g: false }); if (F.cake !== 'none') { F.cake = 'mess'; F.pile = 0; toast('……箱の中は、見ないでおこう', 1600, cy(190)); } else toast('なんか、軽い音がした…？', 1500, cy(190)); await wait(1.3); s.m = 'walk'; s.t = 0; set(); }
    if (r === 'pass') { s.ev = 1; S.cat.visible = F.gift === 'cat'; log('b_pass_by'); pop('b_pass_by', { fresh: got('b_pass_by', .1), who: G.who }); soloAfter('b_pass_by'); s.m = 'walk'; s.t = 0; }
    if (r === 'wind') { clear(); untip(); s.ev = 2; await gust(); s.m = 'walk'; s.t = 0; set(); }
    if (r === 'end') { clear(); s.ev = 3; break; }
  }
  // 最後: はなが こっちへ来る
  base(() => { const o = street(0); loadBox(o); return o; }, 'sHana', false, (o, t) => { carry(o, 0, 0, t); place(ha(), Math.max(6.6, 8.6 - t * .55), 0, -.9, -H); ha().spd = 1.4; }); sfx.sting(); shake(14); manga('！！', 260, cy(-150), { s: 90, ms: 1000, cls: 'jit' }); audio.say('s_run'); await wait(1.1);
  const id = await pick('GET', { right: 'b_get_away', up: 'b_get_on', down: 'b_get_down' }, { title: 'はなが来る！ 逃げよう', why: '逃げるなら' }); await getOut(id);
}
// ---- 強い風: 箱が手をはなれて飛ぶ → 1つずつ選ぶ ----
export async function gust() {
  await act('b_let_go', { g: false }); const r = await oneByOne({ ep: 2, draw: ['me', 'sora', 'box'], txt: { b_come_down: ['The box [came down]!', '箱が 落ちてきた！'] }, steps: [
    { k: 'sora', verb: 'RUN', title: 'そらに 箱を追いかけてもらおう', why: '追いかけるなら', map: { right: 'b_run_after', left: 'b_run_away', up: 'b_run_into' } },
    { k: 'box', verb: 'COME', title: '箱に もどってもらおう', why: 'もどってくるなら', map: { left: 'b_come_back', down: 'b_come_down', right: 'b_come_apart' } },
    ({ box }) => ({ k: 'me', verb: 'HOLD', map: { up: 'b_hold_on', right: 'b_hold_out', left: 'b_hold_up' }, ...(box === 'b_come_back' ? { ok: 'b_hold_on', title: 'また風だ！ しっかり つかもう', why: 'しっかり つかむなら' } : { ok: 'b_hold_out', title: '両うでを 出して、受けとめよう', why: '両うでを 出すなら' }) })] }); if (ff.on) return;
  const safe = r.me !== 'b_hold_on', none = F.cake === 'none'; let t = r.box === 'b_come_back' ? '箱は、ちゃんと もどってきた' : none ? 'もともと、箱は からっぽだ' : r.box === 'b_come_apart' ? r.me === 'b_hold_out' ? 'ばらばらでも、ぜんぶ 受けとめた！' : 'ひろって、ぜんぶ 箱に 入れた' : safe ? '受けとめた！ ケーキは ぶじ' : '……箱の中は、見ないでおこう';
  if (!none && r.box === 'b_come_apart' && F.cake !== 'mess') { F.cake = 'pieces'; F.pile = 0; } if (!none && r.box === 'b_come_down' && !safe) { F.cake = 'mess'; F.pile = 0; } if (r.sora === 'b_run_away') t += '。そらは、まだ走っている'; toast(t, 1900, cy(190)); await wait(1.7);
}
async function getOut(id) {
  await act(id); if (id === 'b_get_on') { await act('b_get_off', { g: false }); toast('1周して もどってきた。はなより先に着いた！', 1900, cy(190)); await wait(1.5); } if (id === 'b_get_down') { toast('はなは 満足して 帰っていった', 1700, cy(190)); await wait(1.4); }
}
// ---- 結末 ----
const ENDS = { known: ['ぜんぶ、お見通し', 'はなは、はじめから知っていた'], cream: ['クリームまみれの誕生日', 'そうじは、あしたにしよう'], salt: ['しょっぱい誕生日', '砂糖と塩は、似ている'], chunk: ['チャンクくんケーキ', '食べられない。でも、ふわふわ'], cat: ['ネコの誕生日？', 'いちばん喜んだのは、ネコだった'], good: ['サプライズ大成功', 'はなには、ないしょにできた'] };
async function finale() {
  const e = F.sus >= 100 ? 'known' : F.cream ? 'cream' : F.salt ? 'salt' : F.cake === 'chunk' ? 'chunk' : F.gift === 'cat' ? 'cat' : 'good'; F.end = e; if (e === 'known') { await act('b_find_out', { g: false, after: () => audio.say('h_knew') }); await wait(.6); }
  base(() => { const o = party(1); cakeOn(o, e === 'good'); place(ha(), 0, 0, -1.25, 0); return o; }, 'hWide'); await wait(.3); toast('最後に、みんなで 1枚！', 1300, cy(196)); await wait(1.3); log('b_get_together'); const o = CUT.b_get_together.set(); if (F.cream) for (const [x, z] of [[-.72, -.85], [.72, -.85], [0, -1.1]]) for (let i = 0; i < 3; i++) add('foam', x + (i - 1) * .13, 1.13 + (i % 2) * .1, z, i, .62); void o; shot('hPhoto'); G.tick = null; for (const c of [me(), so(), ha()]) { c.root.visible = true; } await wait(.45); for (const c of [me(), so(), ha()]) c.wave(); await wait(.75); const img = await new Promise(r => { G.after = () => r(grab()); }); sfx.shutter(); flash('#fff', 800); await show('b_get_together'); newScene(); $('#hud').innerHTML = ''; lines.to = 0; { const lg = F.log.slice(), fl = { ...F }; await digest(lg, { ep: 2, known: e === 'known' }); await quiz(lg, { ep: 2 }); Object.assign(F, fl); } result(img, e);
}
function result(img, e) {
  newScene(); $('#hud').innerHTML = ''; base(() => { const o = party(1); cakeOn(o, false); place(ha(), 0, 0, -1.25, 0); return o; }, 'hOrbit', true); audio.song('sunset', true); if (e !== 'known') confetti(110); save.end2 = { ...(save.end2 || {}), [e]: 1 }; const n = new Set(F.log.map(x => x.id)), hid = [...n].filter(i => EX[i].k).length, k = Object.keys(save.end2).length, [a, b] = ENDS[e]; keep();
  const p = el('polaroid', `<img src="${img}"><p>${a}<small>${b}</small></p>`), w = Math.min(284, (T.view.h - 262 - 52 - 100) / 1.08 + 28); p.style.cssText = `top:52px;width:${w}px;left:${180 - w / 2}px`; setTimeout(() => { sfx.boom(); shake(12); }, 1050); const s = el('stamp end', `<small>結末</small>${k}<small>/ 6</small>`); s.style.top = '40px';
  const r = el('res', `今回おこした事件 <b>${hid}</b>　つかった表現 <b>${n.size}</b><br>${k < 6 ? 'ちがう選び方をすると、結末が変わる' : '結末を ぜんぶ見た！'}`); r.style.top = 'calc(var(--h) - 242px)'; const f = el('foot', '<div class="row"><button class="btn" data-r>もう一回</button><button class="btn sub" data-a>アルバム</button></div><div class="row"><button class="btn sub mini" data-d>動画をもう一度</button><button class="btn sub mini" data-t>題名へ</button></div>'); f.style.cssText = 'width:360px;left:0;top:calc(var(--h) - 152px);bottom:auto;gap:16px'; const lg = F.log.slice(), fl = { ...F };
  f.querySelector('[data-r]').onclick = () => { sfx.clash(); start2(); }; f.querySelector('[data-a]').onclick = () => { sfx.tap(); album(() => { Object.assign(F, fl); result(img, e); }, 2); }; f.querySelector('[data-t]').onclick = () => { sfx.tap(); title(); }; f.querySelector('[data-d]').onclick = async () => { sfx.tap(); newScene(); await digest(lg, { ep: 2, known: e === 'known' }); Object.assign(F, fl); result(img, e); };
}
export async function go(s) { if (G.solo && !ff.on) await soloPanel(G.solo.id); await wipe(1, F.ep === 5 && s !== 'home5' ? '#05040c' : '#fff', 300); play2(s); }
export async function play2(s) { newScene(); const my = alive(), n = SC2[s].ep || 2, L = LD[n]; G.ep = n; if (n !== 5) audio.mellow(); wear(false); visit(s); clearSnap(); try { if (L) { if (!L.ok()) { $('#wipe').style.cssText = 'background:#2a1240;opacity:1'; const d = el('busy', `<b>第${n}話を 用意しています</b><i></i>`); await L.load(); d.remove(); } } else if (!ready || !T.SET2.kitchen.children.length) { $('#wipe').style.cssText = 'background:#2a1240;opacity:1'; const d = el('busy', '<b>第2話を 用意しています</b><i></i>'); await load2(); d.remove(); } audio.loadVoiceN(n); for (const q of NEED[s] || []) await q(); if (my !== alive()) return; G.on = true; HUD(); await SC2[s](); } catch (e) { console.error(e); toast('エラー: ' + e.message, 6000); } }
export const NEED = { shop: [() => T.loadSet('gift')], phone: [() => T.loadTown()], road: [() => T.loadTown(), () => T.loadRoad()], party: [() => T.loadSet('hall'), () => T.loadTown()] };
export const L3 = { ok: null, load: null }, L4 = { ok: null, load: null }, L5 = { ok: null, load: null }, LD = { 3: L3, 4: L4, 5: L5 }, SNAP = { 3: snap3 };
let HUD = () => { }; export const setHud = f => { HUD = f; };
export const start2 = () => { reset2(); G.order = []; G.cape = false; play2('kitchen'); };
export const jump2 = (s, st) => { reset2(); Object.assign(F, st || {}); G.order = []; G.cape = false; play2(s); };
void bars; void statue; void TOWER; void BOXY; void S;
