// 第4話「引っこし、終わらない」の流れ。1つ1つの出来事の見せ方は cutsD.js
import * as T from './stage.js'; import { S, shot, place } from './stage.js'; import { EX } from './expr.js'; import { audio, sfx } from './sound.js';
import { confetti, shake, flash, wipe, lines, manga, $, el } from './fx.js'; import { ff, newScene, wait, hot, toast, cy } from './ui.js'; import { gest } from './gest.js';
import { G, show, save, keep, grab, title, album } from './main.js'; import { F, CUT, me, so, ha, ch, setMoves, dark } from './cuts2.js';
import { reset4, snap4, old, house, lot, newHouse, flat, toast4, photo4, ma, go as gon, ba } from './cutsD.js';
import { act, pick, base, says, log, SUS, SC2, go, play2, L4, NEED, SNAP } from './ep2.js'; import { ride, insert, boost } from './ride.js'; import { digest } from './digest.js'; import { quiz } from './quiz.js'; import { soloPanel } from './flow.js'; import { oneByOne } from './ts.js';
let ready = null; export const load4 = () => ready || (ready = Promise.all([T.loadProps2(), T.loadProps3(), T.loadProps4(), T.loadProps5(), T.loadTown(), T.loadCat(), S.cast.sora.glbReady, S.cast.hana.glbReady, S.cast.chunk.glbReady, ...['maru', 'gon', 'baron'].map(i => T.person(i, false).glbReady), fetch(T.url('assets/moves2.json')).then(r => r.json()).then(setMoves)]).then(() => T.warm(T.town)).catch(e => { ready = null; throw e; }));
L4.load = load4; L4.ok = () => ready && S.cast.maru && T.P.mbox && T.town.children.length; SNAP[4] = snap4;
const later = n => T.loadSet(n).then(() => T.warm(T.SET2[n])).catch(() => { }), chap = (n, t) => { const c = el('chapter', `<b>${n}</b><span>${t}</span>`); setTimeout(() => c.remove(), 2100); }, done = id => F.log.some(x => x.id === id), say = async (t, s = 1.6) => { toast(t, s * 1000 + 200, cy(190)); await wait(s); };
Object.assign(SUS, { d_throw_on: 6, d_throw_up: 8, d_tear_down: 16, d_tear_up: 4, d_wash_away: 14, d_wash_up: 10, d_lock_out: 8, d_lock_in: 14, d_fall_for: 3, d_carry_away: 10, d_carry_on: 6, d_put_back: 12, d_put_up: -4, d_hold_out: 6, d_hold_off: 4, d_cut_out: 8, d_cut_back: 10, d_get_through: 10, d_get_into: 10, d_fall_off: 5, d_break_through: 16, d_break_up: 6, d_open_up: 3, d_plug_in: 8, d_put_up_with: 10, d_fall_through: 12, d_sit_back: -8, d_sort_out: -6, d_come_off: 12, d_come_back: 6, d_bring_back: 14, d_turn_out: 16, d_get_away_with: 8, d_get_back_to: 6, d_clean_up: -5, d_clean_out: 6, d_clean_off: 2, d_pick_on: 5, d_pick_up: 4, d_move_in: 8, d_fall_over: 6, d_fall_into: 7, d_head_back: 5, d_head_off: 8, d_lay_off: 8, d_lay_down: -3 });
export const still = id => { const c = CUT[id]; return base(() => { const o = c.set(); c.tick(o, 0); return o; }, c.sh); };   // その場面の、始まる直前の絵
const SC4 = {
  // ---------- 1. 古い部屋 ----------
  async pack() {
    audio.song('day'); base(old, 'uIn'); $('#wipe').style.background = '#fff'; $('#wipe').style.opacity = 1; wipe(0, '#fff', 450); chap(1, '引っこしの日'); await wait(1.5); so().wave(); await says('そら', '引っこしの日だ！ さあ、やるぞ！', 'm_go', 1.8); let b = false, p = false;
    for (; ;) { base(old, 'uWide', true); const l = [{ k: 'trash', at: [180, 150], t: 'THROW', c: '#3b7bff', sub: 'いらない物' }]; if (!b) l.push({ k: 'broom', at: [66, 96], t: 'CLEAN', c: '#ff7a2f', sub: 'ほうき' }); if (!p) l.push({ k: 'dress', at: [292, -40], t: 'PICK', c: '#e9492f', sub: '服' }); const w = await hot(l); if (w === 'broom') { b = true; base(old, 'uMid'); await act(await pick('CLEAN', { up: 'd_clean_up', right: 'd_clean_out', left: 'd_clean_off' }, { title: '部屋を きれいに 片づけよう', why: '片づけるなら' })); continue; } if (w === 'dress') { p = true; base(old, 'uMid'); await act(await pick('PICK', { right: 'd_pick_out', left: 'd_pick_on', up: 'd_pick_up' }, { title: '持っていく 帽子を 選び出そう', why: '選び出すなら' })); continue; }
      base(old, 'uMid'); const id = await pick('THROW', { right: 'd_throw_out', left: 'd_throw_on', up: 'd_throw_up' }, { title: '古い時計は いらない。捨てよう', why: '捨てるなら' }); await act(id); if (id === 'd_throw_on') { F.curt = 1; await say('気に入ったので、着ていくことにした'); } if (id === 'd_throw_up') await say('古い あめは、食べないほうがいい', 1.5); break; }
    still('d_tear_off'); let id = await pick('TEAR', { left: 'd_tear_off', down: 'd_tear_down', up: 'd_tear_up' }, { title: 'かべの ポスターを はぎ取ろう', why: 'はぎ取るなら' }); await act(id); if (id === 'd_tear_down') { F.wall = 1; await say('かべの むこうに、人が住んでいた', 1.6); }
    still('d_wash_off'); id = await pick('WASH', { left: 'd_wash_off', right: 'd_wash_away', up: 'd_wash_up' }, { title: 'らくがきを 洗い落とそう', why: '洗い落とすなら' }); await act(id); if (id === 'd_wash_away') await say('部屋は、とても きれいになった', 1.5); if (id === 'd_wash_up') await say('いかだを作って、帰ってきた', 1.5);
    base(() => house('frontA', 1.6), 'uFront'); id = await pick('LOCK', { up: 'd_lock_up', right: 'd_lock_out', down: 'd_lock_in' }, { title: '出発だ。戸締まりをしよう', why: '戸締まりなら' }); await act(id); if (id === 'd_lock_out') await say('荷物は、窓から出した', 1.5); if (id === 'd_lock_in') { F.sora = 1; await say('だれか 忘れているような…？', 1.6); }
    base(() => house('frontA', 1.6), 'uFront'); id = await pick('MOVE', { right: 'd_move_out', left: 'd_move_in', up: 'd_move_over' }, { title: '荷物を持って、引っ越して 出よう', why: '引っ越して出るなら' }); await act(id); if (id !== 'd_move_out') await say(id === 'd_move_in' ? 'もどってどうする！ もう1回、荷物を 出した' : '1歩だけ、引っこした', 1.6); await go('load');
  },
  // ---------- 2. 荷物を積む ----------
  async load() {
    T.loadRoad().catch(() => { }); base(() => lot(3), 'uTruck'); audio.song('day'); wipe(0, '#fff', 400); chap(2, 'トラックに積む'); await wait(1.4); ma().wave(); await says('マルさん', 'やあ！ トラックを 持ってきたよ！', 'm_maru', 1.8); let a = false, b = false;
    for (; ;) { base(() => lot(3), 'uTruckL', true); const l = [{ k: 'sofa', at: [96, 164], t: 'CARRY', c: '#e9492f', sub: '運ぶ' }]; if (!a) l.push({ k: 'maru', at: [296, 60], t: 'WARM', c: '#ff7a2f', sub: 'マルさん' }); if (!b) l.push({ k: 'love', at: [84, 24], t: 'FALL', c: '#e2a200', sub: 'ソファを見る' }); const w = await hot(l); if (w === 'maru') { a = true; await act('d_warm_up', { g: false }); continue; } if (w === 'love') { b = true; base(() => lot(3), 'uTruck'); const id = await pick('FALL', { right: 'd_fall_for', up: 'd_fall_over', down: 'd_fall_into' }, { title: 'いいソファだ！ ほれこもう', why: 'ほれこむなら' }); if (id === 'd_fall_for') F.love = 1; await act(id); continue; }
      base(() => lot(3), 'uTruck'); const id = await pick('CARRY', { right: 'd_carry_out', left: 'd_carry_away', up: 'd_carry_on' }, { title: 'ソファを 外へ運び出そう', why: '運び出すなら' }); await act(id); if (id === 'd_carry_away') { F.gon = 1; await say('…あとで 返してくれた', 1.4); } if (id === 'd_carry_on') await say('となりの町まで 行ってしまった', 1.5); break; }
    still('d_put_down'); const id = await pick('PUT', { down: 'd_put_down', left: 'd_put_back', up: 'd_put_up' }, { title: '重い！ いったん 下に置こう', why: '下に置くなら' }); await act(id); if (id === 'd_put_back') await say('ぜんぶ、もう1回 運んだ', 1.5); if (id === 'd_put_up') { F.flag = 1; await say('旗は、トラックに 立てていく', 1.4); }
    await act('d_stick_out', { g: false }); still('d_head_out'); const h = await pick('HEAD', { right: 'd_head_out', left: 'd_head_back', up: 'd_head_off' }, { title: '荷物は積んだ。さあ、出発しよう', why: '出発するなら' }); await act(h); if (h !== 'd_head_out') await say(h === 'd_head_back' ? 'わすれ物は、なかった。もう1回 出発！' : 'わすれ物を 届けてくれた。こんどこそ 出発！', 1.6); await go('bed');
  },
  // ---------- 3. 荷台 ----------
  async bed() {
    if (F.load == null) F.load = 6; F.th = 'town';
    const on = { spill: async r => { F.load = r.load; if (!done('d_fall_off') && r.mode === 'go') await insert(() => act('d_fall_off', { g: false })); } };
    if (!ff.on) $('#wipe').style.opacity = 0; audio.song('chase'); await ride({ kind: 'truck', theme: 'town', track: 'truck', end: 272, at: [{ s: 122, fn: r => tumble(r), pick: ['HOLD', 'CUT'] }], top: 10.5, act, on, intro: 'm_hold', hint: 'かたむいた側へ はらって、押さえる', gates: [
      { s: 222, verb: 'GET', title: '目の前に 山！ 乗りこえよう', why: '乗りこえるなら', map: ['d_get_over', 'd_get_through', 'd_get_into'], after: id => { if (id === 'd_get_over') boost(2); } }] });
    if (!ff.on) { base(newHouse, 'uFront'); wipe(0, '#fff', 260); await say(F.load >= 5 ? '荷物は、ほとんど ぶじ！' : F.load >= 2 ? '荷物が、少し へった…' : '荷物が、ほとんど ない…！', 1.6); } await go('flat');
  },
  // ---------- 4. 新しい部屋 ----------
  async flat() {
    await T.loadSet('flat'); later('flat'); F.sora = 0; base(newHouse, 'uFront'); audio.song('day'); wipe(0, '#fff', 400); chap(3, '新しい部屋'); await wait(1.4); so().bow(); await says('そら', '待って。かぎは どこ？', 'm_key', 1.7);
    let id = await pick('BREAK', { down: 'd_break_into', right: 'd_break_through', up: 'd_break_up' }, { title: 'かぎがない！ 部屋に 押し入ろう', why: '押し入るなら' }); await act(id); if (id === 'd_break_through') { F.hole = 1; await say('かべの穴は、窓ということにした', 1.6); } if (id === 'd_break_up') { F.split = 1; await say('5秒で 仲直りした', 1.4); }
    const seen = {}; for (; ;) { base(flat, 'uFlWide', true); const l = [{ k: 'plug', at: [312, -8], t: 'PLUG', c: '#00a7c7', sub: 'トースター' }]; if (!seen.box) l.push({ k: 'box', at: [70, 60], t: 'OPEN', c: '#ff7a2f', sub: '箱' }); if (!seen.rug) l.push({ k: 'rug', at: [180, 168], t: 'LAY', c: '#e9492f', sub: 'じゅうたん' }); if (!seen.sort) l.push({ k: 'sort', at: [66, -70], t: 'SORT', c: '#e9492f', sub: 'たくさんの箱' }); const w = await hot(l); seen[w] = 1; if (w === 'box') { await act('d_open_up', { g: false }); continue; } if (w === 'rug') { base(flat, 'uFlWide'); const id = await pick('LAY', { right: 'd_lay_out', down: 'd_lay_down', left: 'd_lay_off' }, { title: '荷物を 床に 並べて広げよう', why: '並べて広げるなら' }); await act(id); if (id !== 'd_lay_off') F.rug = 1; else await say('3秒後に、もう1回 やとった', 1.4); continue; } if (w === 'sort') { await act('d_sort_out', { g: false }); continue; } break; }
    await act('d_plug_in', { g: false }); still('d_put_out'); id = await pick('PUT', { right: 'd_put_out', up: 'd_put_up_with' }, { title: '火事だ！ 火を消そう', why: '消すなら' }); await act(id); if (id === 'd_put_up_with') { await say('床が、ちょっと こげた…', 1.4); await act('d_fall_through', { g: false }); F.burn = 1; await say('下の部屋の人に、お茶を もらってきた', 1.6); }
    await act('d_take_up', { g: false }); F.sofa = 1; await act('d_sit_back', { g: false }); await go('iwai');
  },
  // ---------- 5. 引っこし祝い ----------
  async iwai() {
    await T.loadSet('flat'); base(() => toast4(0), 'uFlWide'); audio.song('day'); wipe(0, '#fff', 400); chap(4, '引っこし祝い'); await wait(1.5); await act('d_drop_by', { g: false });
    let id = await (base(() => toast4(0), 'uFlDoor'), pick('COME', { down: 'd_come_in', left: 'd_come_off', up: 'd_come_back' }, { title: '来た来た！ 中に 入ってもらおう', why: '入ってもらうなら' })); await act(id); if (id === 'd_come_off') { F.off = 1; await say('ドアは、もう いらないことにした'); } if (id === 'd_come_back') { F.late = 1; await say('ねむい目で、お祝いが始まった'); }
    await act('d_bring_back', { g: false }); await act('d_turn_out', { g: false });
    still('d_turn_out'); id = await pick('GET', { right: 'd_get_out_of', up: 'd_get_away_with', left: 'd_get_back_to' }, { title: 'ここは 男爵の部屋！ 抜け出そう', why: '抜け出すなら' }); await act(id); if (id === 'd_get_away_with') { F.baron = 1; await say('男爵は、いっしょに住むことにした', 1.7); } else { await say(id === 'd_get_out_of' ? '本当の部屋は、となりだった！' : '返事は、となりの部屋から した', 1.6); await act('d_start_over', { g: false }); await say('……2時間後', 1.1); }
    base(photo4, 'uPhoto'); toast('最後に、みんなで 1枚！', 1300, cy(196)); await wait(1.4); audio.say('m_cheese'); await wait(.9); log('d_end_up'); photo4(); shot('uPhoto'); G.tick = null; await wait(.3); for (const c of [me(), so(), ma(), ha(), gon()]) c.wave(); await wait(.75); const img = await new Promise(r => { G.after = () => r(grab()); }); sfx.shutter(); flash('#fff', 800); await show('d_end_up'); await finale(img);
  },
};
// ---- 荷台の箱が くずれる → 1つずつ選ぶ ----
export async function tumble(rd) {
  if (!ff.on) { still('t:d_hold_back'); sfx.sting(); shake(20); manga('グラグラグラッ！！', 180, cy(-190), { s: 46, ms: 900, cls: 'jit' }); await wait(.5); }
  const r = await oneByOne({ ep: 4, draw: ['box', 'rope', 'chunk'], steps: [
    { k: 'rope', verb: 'CUT', title: 'からんだ ロープを 切ろう', why: '切り離すなら', map: { left: 'd_cut_off', right: 'd_cut_out', down: 'd_cut_back' } },
    { k: 'box', verb: 'HOLD', title: 'くずれる！ 荷物を 押さえよう', why: '押さえておくなら', map: { left: 'd_hold_back', right: 'd_hold_out', up: 'd_hold_off' } },
    { k: 'chunk', verb: 'THROW', title: 'さむい！ さっと着よう', why: 'さっと着るなら', map: { up: 'd_throw_on', right: 'd_throw_out', down: 'd_throw_up' } }],
    txt: { d_hold_out: ['I [held out] a box to Gon!', 'ゴンに 箱を 差し出した！'], d_throw_on: ['I [threw on] Chunk like a coat!', 'チャンクくんを 上着みたいに 着た！'], d_throw_out: ['I [threw] Chunk [out]!', 'チャンクくんを 外へ 投げちゃった！'], d_throw_up: ['Chunk [threw up] candy!', 'チャンクくんが あめを 吐いた！'] } }); if (ff.on) return;
  let n = 0; if (r.box === 'd_hold_out') { n += 2; F.gon = 1; } if (r.rope === 'd_cut_back') { n += 3; F.light = 1; } F.load = Math.max(1, (rd ? rd.load : F.load) - n); if (rd) rd.load = F.load;
  await say(r.chunk === 'd_throw_out' ? 'チャンクくんは、はずんで もどってきた' : r.rope === 'd_cut_out' ? 'エンジンは、すぐ また かかった' : n ? `箱が、${n}つ へった` : '荷物は、ぜんぶ ぶじ！', 1.5);
}
const ENDS = { baron: ['男爵と、同居', '部屋は、とても せまい'], hole: ['風通しのいい部屋', 'かべの穴は、そのまま'], burn: ['床に、穴がある部屋', '下の人とも、仲良くなった'], curt: ['カーテンの人', 'とうとう 最後まで 着ていた'], none: ['からっぽの引っこし', '荷物は、みんな 道の上'], good: ['結局、ふえた', '捨てた物が、ぜんぶ もどってきた'] };
async function finale(img) { const e = F.baron ? 'baron' : F.hole ? 'hole' : F.burn ? 'burn' : F.curt ? 'curt' : F.load < 2 ? 'none' : 'good'; F.end = e; newScene(); $('#hud').innerHTML = ''; lines.to = 0; dark(0); const lg = F.log.slice(), fl = { ...F }; await digest(lg, { ep: 4 }); await quiz(lg, { ep: 4 }); Object.assign(F, fl); result4(img, e); }
// 結果の画面(第4話・第5話)
export function resultN(img, e, { ep, ENDS, set, sh, song = 'sunset', again, extra = null }) {
  newScene(); $('#hud').innerHTML = ''; base(set, sh, true); audio.song(song, true); confetti(110); const K = 'end' + ep; save[K] = { ...(save[K] || {}), [e]: 1 }; const n = new Set(F.log.map(x => x.id)), hid = [...n].filter(i => EX[i].k).length, k = Object.keys(save[K]).length, [a, b] = ENDS[e], N = Object.keys(ENDS).length; keep(); extra && extra();
  const p = el('polaroid', `<img src="${img}"><p>${a}<small>${b}</small></p>`), w = Math.min(284, (T.view.h - 262 - 52 - 100) / 1.08 + 28); p.style.cssText = `top:52px;width:${w}px;left:${180 - w / 2}px`; setTimeout(() => { sfx.boom(); shake(12); }, 1050); const s = el('stamp end', `<small>結末</small>${k}<small>/ ${N}</small>`); s.style.top = '40px';
  const r = el('res', `今回おこした事件 <b>${hid}</b>　つかった表現 <b>${n.size}</b><br>${k < N ? 'ちがう選び方をすると、結末が変わる' : '結末を ぜんぶ見た！'}`); r.style.top = 'calc(var(--h) - 242px)'; const f = el('foot', '<div class="row"><button class="btn" data-r>もう一回</button><button class="btn sub" data-a>アルバム</button></div><div class="row"><button class="btn sub mini" data-d>動画をもう一度</button><button class="btn sub mini" data-t>題名へ</button></div>'); f.style.cssText = 'width:360px;left:0;top:calc(var(--h) - 152px);bottom:auto;gap:16px'; const lg = F.log.slice(), fl = { ...F }, me2 = () => resultN(img, e, { ep, ENDS, set, sh, song, again, extra });
  f.querySelector('[data-r]').onclick = () => { sfx.clash(); again(); }; f.querySelector('[data-a]').onclick = () => { sfx.tap(); album(() => { Object.assign(F, fl); me2(); }, ep); }; f.querySelector('[data-t]').onclick = () => { sfx.tap(); title(); }; f.querySelector('[data-d]').onclick = async () => { sfx.tap(); newScene(); await digest(lg, { ep }); Object.assign(F, fl); me2(); };
}
const result4 = (img, e) => resultN(img, e, { ep: 4, ENDS, set: photo4, sh: 'uFlWide', again: () => start4() });
Object.assign(NEED, { pack: [() => T.loadRoom()], bed: [() => T.loadRoad()], flat: [() => T.loadSet('flat')], iwai: [() => T.loadSet('flat')] }); for (const k in SC4) SC4[k].ep = 4; Object.assign(SC2, SC4);
export const jump4 = (s, st) => { reset4(); Object.assign(F, st || {}); G.order = []; G.cape = false; play2(s); }, start4 = () => jump4('pack');
void ch; void ba; void place; void soloPanel; void manga;
