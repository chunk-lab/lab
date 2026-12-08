// 住人とのやりとり(プレゼント・頼みごと・お話)・町の「調べる」・宝探しの運営ツール。main.js から使う
import { VOICE } from '../game/voice.js';
import { portrait } from './portraits.js';
import { social, ITEMS, PREFS, NPC_NAME, EPISODES, LV_NAME, LV, PTS, memory, MEM, UNLOCKS, STAGE_LV } from '../game/social.js';
const UNLOCKS_OF = id => UNLOCKS[id];
import { finds, WORDS, PHRASES, PROVERBS, PASSAGES, TREASURES, dayKey } from '../game/finds.js';
import { weather, WX_INFO } from '../game/weather.js';
import { FISH } from '../apps/fishing/data.js';

const pick = a => a[Math.floor(Math.random() * a.length)];
const vo = (id, k) => VOICE[id] && VOICE[id][k];   // その人のセリフ(なければ標準)
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const REACT = {
  love: ['わあっ! これ、大好きなんだ! ありがとう!', 'えっ、うそ…! いちばん好きなやつ! ほんとにありがとう!'],
  like: ['ありがとう! これ、好きなんだ。', 'うれしいな。いただきます!'],
  normal: ['ありがとう。気持ちがうれしいよ。', 'わあ、ありがとう。'],
  no: ['あ…ありがとう。…じつは、ちょっとにがてなんだ。', 'う、うん…。気持ちだけ、もらっておくね。'],
};

export function createSocialUI({ openMerge, hud, wallet, audio, addNote, onAllFound, startDate, invite, setRain, areaName, getMe, canAct, ai = null, player = () => 'あなた', paid: paidFn = () => false, bondWeek: weekFn = () => false }) {
  if (!document.getElementById('tw-soc-css')) { const st = document.createElement('style'); st.id = 'tw-soc-css'; st.textContent = '.tw-in{border:1px solid #d9cfe8;border-radius:10px;padding:8px 10px;font:inherit;font-size:14px;background:#fff;color:#5a4a6b;box-sizing:border-box;min-width:0}'; document.head.appendChild(st); }
  const name = r => (r && r.def && r.def.name) || '';
  const heart = id => { const g = social.gauge(id); return `♥ Lv${g.lv} ${g.stName}`; };

  // ---- レベルが上がったとき:お話・解放 ----
  function levelUp(r, before, after, then) {
    const id = r.def.id, msgs = [];
    for (let l = before + 1; l <= after; l++) {
      if ((l === 1 || l === 3) && EPISODES[id] && social.seenEpisode(id, l)) { const ep = EPISODES[id][l === 1 ? 0 : 1]; if (ep) msgs.push(ep); }
      for (const u of social.unlocksOf(id).filter(u => u.lv === l)) {
        if (u.kind === 'gift') { if (social.once('thanks:' + id)) { const g = wallet.give(100, 'thanks'); msgs.push(`${vo(id, 'thanks') || 'いつもありがとう! これ、お礼だよ。'}(🪙+${g})`); } }
        else msgs.push(`🔓 ${u.text}`);
      }
    }
    const step = i => { if (i >= msgs.length) { then && then(); return; } hud.dialog({ name: name(r), role: `♥ ${LV_NAME[after]} になった!`, text: msgs[i], choices: [{ label: i + 1 < msgs.length ? 'つぎへ' : 'うん!', fn: () => step(i + 1) }] }); };
    audio.play('coin'); hud.toast(`💗 ${name(r)}と「${LV_NAME[after]}」になった!`);
    if (msgs.length) step(0); else then && then();
  }

  // ---- 話しかけたとき(その日はじめてなら、少しだけ仲良くなる) ----
  function onTalk(r) { if (!PREFS[r.def.id]) return; const res = social.talked(r.def.id); if (res && res.up) setTimeout(() => levelUp(r, res.before, res.after), 50); else if (res && res.lvUp) hud.toast(`💗 ${name(r)} なかよし Lv${res.lvAfter}!`); }

  // プレゼントを渡す。仲良し(デートが開く段階)で、好きなものなら「いっしょに食べよう」のイベントになる
  const canDate = r => (social.unlocksOf(r.def.id) || []).some(u => u.kind === 'date') || (r.def.menu || []).some(m => m.act === 'date');
  function giveItem(r, k) {
    const id = r.def.id, res = social.give(id, k); if (!res) return;
    audio.play(res.r === 'no' ? 'tap' : 'coin');
    const d = PTS[res.r], ev = !res.up && (res.r === 'love' || res.r === 'like') && canDate(r);
    hud.dialog({ name: name(r), role: `${heart(id)}`, text: pick((vo(id, 'gift') || REACT)[res.r] || REACT[res.r]) + (ev ? '\n' + (vo(id, 'eat') || 'ねえ、これ、いっしょに食べない?') : ''), choices: ev ? [{ label: '🏠 お家で食べる', fn: () => invite(r) }, { label: '☕ カフェに行く', fn: () => startDate(r) }] : [] });
    if (res.up) setTimeout(() => levelUp(r, res.before, res.after), 1600);
  }
  // 「仲良くなる」を開いたときの、住人の最初のひと言と、すぐ使えるボタン
  function bondTalk(r) {
    const id = r.def.id, P = PREFS[id]; if (!P) return { text: 'なあに?', extra: [] };
    const L = social.level(id), bag = social.bag(), mine = Object.keys(bag).filter(k => ITEMS[k] && !social.isItemLocked(k) && (P.love.includes(k) || P.like.includes(k))), extra = [];
    let text;
    if (L <= 1) {
      if (mine.length && social.canGive(id)) { const k = pick(mine); text = pick([`あ、それ、${itemName(k)}だよね。どこで買ったの?`, `${itemName(k)}、おいしいよね。ちょっと、うらやましいな。`]); extra.push({ label: `🎁 ${itemName(k)}をあげる`, fn: () => giveItem(r, k) }); }
      else text = pick([`${itemName(pick(P.love))}の話なら、いくらでもできちゃうんだ。`, `${itemName(pick(P.like))}も、わりと好きなんだよね。`, '好きなものの話、してもいい?']);
    } else if (L >= 4) text = pick(vo(id, 'hi') || ['きょうは、ゆっくり話せるね。', 'いっしょにいると、落ちつくな。']);
    else text = pick(vo(id, 'lo') || ['なにか話す? それとも、おみやげ?', 'きょうは、なにしようか。']);
    return { text, extra };
  }
  // ---- プレゼント ----
  function gift(r, back) {
    const id = r.def.id, bag = social.bag(), ks = Object.keys(bag);
    if (!social.canGive(id)) { hud.dialog({ name: name(r), role: heart(id), text: vo(id, 'already') || 'きょうはもう、いいものをもらったよ。また明日ね!', choices: [] }); return; }
    if (!ks.length) { hud.dialog({ name: name(r), role: heart(id), text: '(おみやげを持っていない…。カフェで買えるよ)', choices: [] }); return; }
    const K = social.knownPrefs();
    hud.dialog({ name: '🎁 なにをあげる?', role: `${NPC_NAME[id] || name(r)} ・ ${heart(id)}`, text: 'おみやげをえらんでね(1人に1日1回)', choices: ks.map(k => ({ label: `${social.isItemLocked(k) ? '🔒 ' : ''}${ITEMS[k].icon} ${ITEMS[k].name}${bag[k] > 1 ? ' ×' + bag[k] : ''}${K[id + ':' + k] === 'love' ? ' 💗' : K[id + ':' + k] === 'no' ? ' 💦' : ''}`, fn: () => {
      if (social.isItemLocked(k)) { hud.toast('🔒 ロック中だよ(カフェのバッグでロックをはずせるよ)'); return gift(r, back); }
      giveItem(r, k);
    } })) });
  }

  // ---- 頼みごと ----
  function ability(r, u) {
    const id = r.def.id, key = id + ':' + u.id;
    if (social.usedToday(key)) { hud.dialog({ name: name(r), role: heart(id), text: 'きょうはもうやったよ。また明日ね!', choices: [] }); return; }
    const say = (text, role) => hud.dialog({ name: name(r), role: role || heart(id), text, choices: [] });
    if (u.id === 'amagoi') {   // 天気おねがい:雨・晴れ・くもりから選ぶ。たまに失敗(失敗しても1日1回はつかう)
      const cur = weather.now(), L = social.level(id), p = Math.min(0.9, 0.6 + 0.1 * (L - 2));
      const opts = [['rain', '☔ 雨にしてもらう'], ['sun', '☀️ 晴れにしてもらう'], ['cloud', '☁️ くもりにしてもらう']].filter(o => o[0] !== cur);
      hud.dialog({ name: name(r), role: heart(id), text: `どんな天気にしましょう? ……うまくいくとは、かぎりませんけど…(いまは${WX_INFO[cur].name}・1日1回)`, choices: [...opts.map(([k, lb]) => ({ label: lb, fn: () => {
        social.markUsed(key);
        if (Math.random() < p) {
          weather.call(k); setRain(); audio.play('open');
          say({ rain: '…天の神さま、雨をおめぐみください〜! ……ほら、くもってきましたよ。', sun: '…おひさまさん、出てきてくださ〜い! ……ほら、光がさしてきましたよ。', cloud: '…ふわふわの雲さん、おいでください〜! ……ほら、くもってきましたよ。' }[k] + `(次の予報の時間まで${WX_INFO[k].name})`);
        } else if (k === 'rain' && cur === 'sun') {
          weather.call('cloud'); setRain(); audio.play('tap');
          say('あれれ…? くもっただけでした…。ごめんなさい、雨にはなりませんでした〜。(くもりになった)');
        } else { audio.play('tap'); say('あれ…? 神さまに、とどかなかったみたいです…。ごめんなさい。(天気はそのまま)'); }
      } })), { label: 'やめておく', fn: () => say('そうですか。また言ってくださいね。') }] });
      return;
    }
    if (u.id === 'luck') { social.markUsed(key); social.setLuck(); audio.play('coin'); say('えいっ! …運気、上がりましたよ。きょうは釣りで大物やレアが出やすいはずです!'); return; }
    if (u.id === 'pickup') {
      social.markUsed(key); const have = finds.treasures(), left = TREASURES.filter(t => !have.includes(t[1])), t = left.length ? pick(left) : null;
      if (t) { finds.addTreasure(t[1]); social.addInfo('たからもの', `${t[0]}${t[1]}:${t[2]}(ゴンからもらった)`); say(`ほらよ、きょうの拾いもんだ。「${t[0]} ${t[1]}」…${t[2]}。大事にしな!`); }
      else { const g = wallet.give(30, 'gon'); say(`もう町のたからものは全部そろってるじゃねえか! これでも持ってきな。(🪙+${g})`); }
      hud.closeOnOutside();   // 受け取ったあとは、枠の外をタップして閉じられる
      return;
    }
    if (u.id === 'bigfish') {
      social.markUsed(key); const rare = FISH.filter(f => f.kind === 'fish' && f.r >= 4), f = pick(rare);
      const tm = { day: '昼', night: '夜', morning: '朝', evening: '夕方', any: 'いつでも' }[f.time] || 'いつでも';
      const t = `きょうは「${f.name}」が近くまで来てるかもな。${tm}に${f.rain ? '、雨の日に' : ''}ねらってみな。`; social.setTip('bigfish', `${f.name}:${tm}${f.rain ? '・雨の日' : ''}`); say(t); return;
    }
    if (u.id === 'book') { social.markUsed(key); const p = pick(PASSAGES); addNote({ kind: 'sentence', text: p[0], meaning: p[1], npc: 'しおりさん' }); say(`この一節が好きなんです。「${p[0].slice(0, 60)}…」 ノートに書いておきましたね。`); return; }
    if (u.id === 'lesson') { social.markUsed(key); const p = pick(PHRASES); addNote({ kind: 'phrase', text: p[0], meaning: p[1], npc: 'こはる先生' }); say(`きょうの表現は「${p[0]}」。意味は「${p[1]}」です。ノートに入れておきましたよ。`); return; }
    if (u.id === 'hint') { social.markUsed(key); const a = finds.hint(areaName); say(a ? `…「${a}」のあたりで、なにかが光っていた気がします。探してごらんなさい。` : 'きょうは、もう何も隠れていないようです。'); return; }
  }

  // ---- 話しかけたときのメニューに足すもの ----
  function choices(r) {
    const id = r.def.id; if (!PREFS[id]) return [];
    const out = [{ k: 'bond', label: '📋 ステータス', fn: () => statusPanel(r) }, { k: 'bond', label: '🧩 マージで作って渡す', fn: () => { try { hud.closeDialog && hud.closeDialog(); } catch (e) { } r.talking = false; openMerge && openMerge(); } }, { k: 'bond', label: '🎁 プレゼントする', fn: () => gift(r) }];
    if ((ai && ai.ready) || memory.of(id).auto.length || memory.of(id).keep.length) out.push({ k: 'bond', label: '🗒 覚えていること', fn: () => memoryPanel(r) });
    if (id === 'gon') { out.push({ k: 'play', label: '🎒 ひろいものをたのむ', fn: () => gonAsk(r) }); out.push({ k: 'play', label: '🎒 たからもの', fn: () => treasurePanel() }); }
    for (const u of social.unlocksOf(id)) {
      if (u.kind === 'ability' && u.label && !['secret', 'discount', 'pickup'].includes(u.id)) out.push({ k: ['lesson', 'book', 'hint'].includes(u.id) ? 'study' : 'play', label: u.label, fn: () => ability(r, u) });
      if (u.kind === 'date' && !(r.def.menu || []).some(m => m.act === 'date')) out.push({ k: 'bond', label: u.label, fn: () => startDate(r) });
    }
    return out;
  }
  // ---- ステータス: 好感度・説明・覚えていること・好み・マージで わたした品 ----
  function statusPanel(r) {   // RPGのステータス画面のように: 顔・Lv・ゲージ・数字・好み・できること
    const id = r.def.id, L = social.level(id), G = social.gauge(id), mg = social.mergeOf(id), K = social.knownPrefs(), mem = memory.of(id);
    const N = v => Number(v).toLocaleString();
    const E = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const prefs = Object.keys(K).filter(k => k.startsWith(id + ':')).map(k => { const it = ITEMS[k.slice(id.length + 1)]; return it ? { t: it.icon + it.name, v: K[k] } : null; }).filter(Boolean);
    const PV = { love: ['大好物', 'love'], like: ['好き', 'like'], normal: ['ふつう', 'nm'], no: ['にがて', 'no'] };
    const un = social.unlocksOf(id).filter(u => u.label), nextU = (UNLOCKS[id] || []).find(u => u.label && L < u.lv);
    const big = mem.auto.filter(x => x.imp).slice(-2).map(x => x.t).concat(mem.keep.slice(-1).map(x => x.t || x));
    const pic = portrait(id) || portrait(r.def.name);
    if (!document.getElementById('tw-rpg-css')) { const st = document.createElement('style'); st.id = 'tw-rpg-css'; st.textContent = RPG_CSS; document.head.appendChild(st); }
    hud.panel(`<div class="rpg">
      <div class="rpg-head">${pic ? `<img src="${pic}" alt="">` : ''}<div class="rpg-hd">
        <div class="rpg-nm">${E(name(r))}</div><div class="rpg-role">${E(r.def.role || '')}</div>
        <div class="rpg-lv"><span>Lv</span><b>${G.lv}</b><small class="rpg-max">/ 99</small><em>${E(G.stName)}</em></div>
        <div class="rpg-bar"><i style="width:${G.pct}%"></i></div>
        <div class="rpg-exp">${G.hi != null ? `なかよしEXP ${N(G.aff - G.lo)} / ${N(G.hi - G.lo)} <small>つぎのLvまで あと <b>${N(G.toNext)}</b></small>` : 'Lv99 <small>いちばん なかよし!</small>'}</div></div></div>
      ${(() => { const o = social.oshi(), me1 = !!(o && o.id === id), wait = social.oshiWait(), M = social.mult(id), parts = [`遊んだ種類 ×${social.varietyMult()}`]; try { if (paidFn()) parts.push('有料会員 ×4'); } catch (e) { } try { if (weekFn()) parts.push('なかよしウィーク ×2'); } catch (e) { } if (o && o.id) parts.push(me1 ? '特別な人 ×2' : '特別な人ではない ×0.5');
        return `<div class="rpg-boost">💗 今日のハート <b>×${+M.toFixed(2)}</b><small>${parts.join(' ・ ')}</small></div><div class="rpg-oshi"><button data-oshi>${me1 ? '💗 特別な人をやめる' : '💗 特別な人にする'}</button><small>${wait > 0 ? `変えられるのは あと${Math.ceil(wait / 864e5)}日` : '選んだ1人は ×2、ほかの人は ×0.5(7日に1回 変えられる)'}</small></div>`; })()}
      <div class="rpg-steps">${LV_NAME.map((n, i) => `<div class="${i < L ? 'done' : i === L ? 'now' : ''}"><i>♥</i><b>${E(n)}</b><small>Lv${STAGE_LV[i]}</small></div>`).join('')}</div>
      ${G.nextSt ? `<p class="rpg-next">つぎは「<b>${E(G.nextSt.name)}</b>」(Lv${G.nextSt.lv})まで あと <b>${N(G.nextSt.left)}</b> EXP${nextU && nextU.lv === G.nextSt.st ? `<br>🔓 なると:${E(nextU.label)}` : ''}</p>` : '<p class="rpg-next">いちばん上の段階「だいすき」です</p>'}
      <div class="rpg-num"><div><small>🧩 わたした品</small><b>${mg.n || 0}</b></div><div><small>🎁 とっておき</small><b>${social.credit(id) || 0}</b></div><div><small>🍰 わかった好み</small><b>${prefs.length}</b></div></div>
      <h4>🍰 好み</h4>${prefs.length ? `<div class="rpg-chips">${prefs.map(p => `<span class="${PV[p.v] ? PV[p.v][1] : ''}">${E(p.t)}<small>${PV[p.v] ? PV[p.v][0] : ''}</small></span>`).join('')}</div>` : '<p class="rpg-no">まだ わからない(プレゼントで わかるよ)</p>'}
      <h4>🗝 できること</h4>${un.length ? `<div class="rpg-chips">${un.map(u => `<span class="ok">${E(u.label)}</span>`).join('')}</div>` : '<p class="rpg-no">まだ ない</p>'}${nextU ? `<p class="rpg-lock">🔒 Lv${STAGE_LV[nextU.lv]}(${E(LV_NAME[nextU.lv])})で:${E(nextU.label)}</p>` : ''}
      ${big.length ? `<h4>🗒 覚えていること</h4><ul class="rpg-mem">${big.map(t => `<li>${E(t)}</li>`).join('')}</ul>` : ''}
      <h4>📖 プロフィール</h4><p class="rpg-txt">${E(String(r.def.persona || r.def.role).split('。')[0])}。</p>
      <h4>💗 EXPのもと</h4><div class="rpg-src"><span>👋 その日はじめて話す<b>+${PTS.talk}</b></span><span>⚔ 聞き取りしょうぶに勝つ<b>+5</b><small>ノーミス+8</small></span><span>🧩 マージでほしい品をわたす<b>+1〜3</b></span><span>📖 物語を見る<b>+5</b><small>1話1回</small></span></div>
      <p class="rpg-tip">${mg.n ? '' : '🧩 マージゲームで、ほしい品を作ってわたすと、好感度が上がるよ。'}${social.credit(id) ? '' : ' 🎁 Lv5以上の品をわたすと、デートなど特別なことができるよ。'}</p>
      <button class="rpg-x" data-x>とじる</button></div>`, (e) => {
        if (e.target.closest('[data-x]')) hud.closePanel();
        else if (e.target.closest('[data-oshi]')) {
          const o = social.oshi(), me1 = !!(o && o.id === id), wait = social.oshiWait();
          if (wait > 0) { hud.toast(`特別な人を変えられるのは、あと${Math.ceil(wait / 864e5)}日だよ`); return; }
          hud.dialog({ name: '💗 特別な人', text: me1 ? `${name(r)}を「特別な人」からはずす?\n(つぎに変えられるのは7日後)` : `${name(r)}を「特別な人」にする?\n${name(r)}のハートは ×2、ほかの人は ×0.5 になるよ。\n(つぎに変えられるのは7日後)`, choices: [{ label: me1 ? 'はずす' : '特別な人にする', fn: () => { social.setOshi(me1 ? null : id); hud.toast(me1 ? '特別な人を はずしたよ' : `💗 ${name(r)}が 特別な人になった!`); setTimeout(() => statusPanel(r), 50); } }, { label: 'やめておく', fn: () => setTimeout(() => statusPanel(r), 50) }] });
        }
      });
  }
  // ---- ゴンのひろいもの: 何もしなくても1日1つ。たのむともう1つ。仲良しほど多く ----
  function gonGive(n) {
    const got = [];
    for (let i = 0; i < n; i++) {
      const have = finds.treasures(), left = TREASURES.filter(t => !have.includes(t[1]));
      if (left.length) { const t = pick(left); finds.addTreasure(t[1]); social.addInfo('たからもの', `${t[0]}${t[1]}:${t[2]}(ゴンがひろった)`); got.push(`${t[0]} ${t[1]}`); }
      else { const g = wallet.give(30, 'gon'); got.push(`🪙${g}`); }
    }
    return got;
  }
  function gonDaily() {   // 町に入ったとき・ゴンに話しかけたときに、きょうの分がまだなら、ひとつ(仲良しなら2つ)ひろってきてくれる
    if (!PREFS.gon || social.usedToday('gon:auto')) return '';
    social.markUsed('gon:auto'); const n = social.level('gon') >= 4 ? 2 : 1, got = gonGive(n);
    return `そうそう、きょうも拾っといたぜ。${got.join('と')}。たからものの棚に入れといたからな。`;
  }
  function gonAsk(r) {
    const key = 'gon:ask', L = social.level('gon');
    if (social.usedToday(key)) { hud.dialog({ name: name(r), role: heart('gon'), text: 'きょうはもう探してきたろ? また明日な!', choices: [] }); return; }
    social.markUsed(key); const got = gonGive(L >= 3 ? 2 : 1);
    hud.dialog({ name: name(r), role: heart('gon'), text: `しょうがねえな、ちょっくら行ってくらあ。……ほらよ、${got.join('と')}! 大事にしな!`, choices: [] }); hud.closeOnOutside();
  }
  // ---- 話しかけたときの、ひと言の足しもの(好みのにおわせ・お願い・ミイのプレゼント話) ----
  const itemName = k => ITEMS[k] ? ITEMS[k].icon + ITEMS[k].name : k;
  function hintLine(r) {
    const id = r.def.id, P = PREFS[id]; if (!P) return '';
    const K = social.knownPrefs(), known = it => !!K[id + ':' + it], others = Object.keys(PREFS).filter(o => o !== id && o !== 'sora' && o !== 'hana');
    if (id === 'mii' && Math.random() < 0.4) {   // ミイは、まだ仲良くない人の好みを教えてくれる
      const far = others.filter(o => social.level(o) <= 1 && PREFS[o].love.some(it => !K[o + ':' + it]));
      if (far.length) { const o = pick(far), it = pick(PREFS[o].love.filter(x => !K[o + ':' + x])); social.learnPref(o, it, 'love'); return `${NPC_NAME[o] || o}さんって、${itemName(it)}が大好物なんだって。まだあまり話してないなら、教えといてあげる。(好みを書きとめたよ)`; }
    }
    if (id === 'mii' && Math.random() < 0.7) {
      const o = pick(others), it = pick(PREFS[o].love);
      return pick([`この前、${NPC_NAME[o] || o}さんも${itemName(it)}を買ってくれたのよ。おすすめよ!`, `${itemName(it)}、${NPC_NAME[o] || o}さんにも人気なの。プレゼントにどう?`, `プレゼントに迷ったら、${itemName(pick(P.love))}はどう? 評判いいのよ。`]);
    }
    if (social.level(id) <= 1 && Math.random() < 0.4) {
      return pick([`…${itemName(pick(P.love))}が食べたいなぁ…。`, `…なにか、あまいもの、ないかなぁ…。`]);   // 他の人の好みのうわさは、ミイだけがする
    }
    if (Math.random() < 0.12) {
      const un = [...P.love, ...P.no].filter(it => !known(it));
      if (un.length) { const it = pick(un); return P.love.includes(it) ? pick([`${itemName(it)}の話をしてると、ついうれしくなっちゃうんだ。`, `さいきん、${itemName(it)}のことばかり考えてるんだ。`]) : pick([`${itemName(it)}は、ちょっと苦手かなあ…。`, `${itemName(it)}だけは、遠慮しとくよ。`]); }
    }
    return '';
  }
  // カードのメニュー(ミイ・男爵・ゴン)は、男爵と仲良くなってから
  const menuOk = m => m.app !== 'chunkcards' || social.gameOpen('cards');

  // ---- 調べる ----
  let cache = [], cacheT = 0;
  function nearFind(x, z) { const now = performance.now(); if (now - cacheT > 1000) { cache = finds.spots(); cacheT = now; } let best = null, bd = 1.6; for (const s of cache) { const d = Math.hypot(s.x - x, s.z - z); if (d < bd) { bd = d; best = s; } } return best; }
  function takeFind(s) {
    if (!finds.take(s)) return; cacheT = 0; audio.play('coin');
    const prize = ['word', 'phrase', 'proverb', 'passage'].includes(s.kind) ? wallet.give(10, 'find') : 0;   // かくしもの1つ見つけるごとに10コイン(きょうの12個ぜんぶで120)
    const c = s.c, n = (t, txt) => {
      txt += prize ? `\n(🪙+${prize})` : '';
      const last = finds.allDonePending();   // これで、きょうの分をぜんぶ見つけた
      if (last && onAllFound) { finds.markAllDone(); let gone = false; const go = () => { if (gone) return; gone = true; onAllFound(); }; hud.dialog({ name: '🔍 みつけた!', role: t, text: txt, choices: [{ label: 'つぎへ', fn: () => go() }] }); hud.closeOnOutside(go); }   // 外タップで閉じても「つぎへ」と同じ
      else { hud.dialog({ name: '🔍 みつけた!', role: t, text: txt, choices: [] }); hud.closeOnOutside(); }   // 枠の外をタップして閉じられる
    };
    if (s.kind === 'word') { addNote({ kind: 'word', text: c[0], meaning: c[1], npc: '調べる' }); n('単語', `「${c[0]}」= ${c[1]}(ことばノートに入れたよ)`); }
    else if (s.kind === 'phrase') { addNote({ kind: 'phrase', text: c[0], meaning: c[1], npc: '調べる' }); n(/[.!?]$/.test(c[0]) ? '表現' : '熟語', `「${c[0]}」= ${c[1]}(ことばノートに入れたよ)`); }
    else if (s.kind === 'proverb') { addNote({ kind: 'phrase', text: c[0], meaning: c[1] + '(' + c[2] + ')', npc: '格言' }); n('格言', `「${c[0]}」— ${c[2]}\n${c[1]}`); }
    else if (s.kind === 'passage') { addNote({ kind: 'sentence', text: c[0], meaning: c[1], npc: '調べる' }); n('ちいさな物語', `${c[0]}\n(ことばノートに入れたよ)`); }
    else if (s.kind === 'treasure') { social.addInfo('たからもの', `${c[0]}${c[1]}:${c[2]}`, 'tre:' + c[1]); n('町のたからもの', `${c[0]} ${c[1]} … ${c[2]}(${finds.treasures().length} / ${TREASURES.length})`); }
    else if (s.kind === 'hunt') { const coins = (+c.coins || 0) > 0 ? wallet.give(+c.coins, 'hunt') : 0; social.addInfo('宝探し', `${c.title || 'たから'}:${c.text || ''}`, 'hunt:' + c.id); n('🏆 宝探し大会', `${c.title || 'たからもの'}${c.text ? '\n' + c.text : ''}${c.ja ? '\n' + c.ja : ''}${coins ? `\n(🪙+${coins})` : ''}`); }
  }

  // ---- 運営テスト:宝探しのたからを置く ----
  function adminHunt() {
    const t = new Date(Date.now() - 4 * 36e5), today = `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;
    const draw = () => {
      const L = finds.localHunts(), me = getMe();
      const p = hud.panel(`<h2>🛠 宝探し大会(運営)</h2>
        <p class="tw-note">いま立っている場所(${me.x.toFixed(1)}, ${me.z.toFixed(1)})に隠す。日付を空にすると毎日出る。<br>ここで置いたものはこの端末だけ。全員に出すには、下のJSONを <b>town3d/src/game/hunt_data.js</b> の HUNTS に貼って公開する(Claudeに頼めばやります)。</p>
        <div style="display:grid;gap:6px;margin:8px 0"><input class="tw-in" data-f="title" placeholder="名前(例:金のどんぐり)"><input class="tw-in" data-f="text" placeholder="英語・メッセージ(例:You found it!)"><input class="tw-in" data-f="ja" placeholder="日本語(なくてもいい)"><div style="display:flex;gap:6px"><input class="tw-in" data-f="day" type="date" value="${today}" style="flex:1"><input class="tw-in" data-f="coins" type="number" value="100" style="width:90px" placeholder="コイン"></div></div>
        <div class="tw-actions"><button class="tw-btn main" data-h="put">📍 ここに隠す</button><button class="tw-btn" data-h="reset">見つけた記録をけす</button></div>
        <div style="max-height:30vh;overflow:auto;margin:8px 0">${L.length ? L.map(h => `<div class="tw-nrow"><div><b>${esc(h.title || 'たから')}</b> <small>${esc(h.day || '毎日')} ・ (${(+h.x).toFixed(1)}, ${(+h.z).toFixed(1)}) ・ 🪙${h.coins || 0}</small><br><small>${esc(h.text || '')}</small> <button class="tw-btn" data-del="${h.id}" style="padding:2px 9px;font-size:11px">けす</button></div></div>`).join('') : '<p class="tw-note">まだありません</p>'}</div>
        <textarea class="tw-in" readonly style="width:100%;height:80px;font-size:11px">${esc(JSON.stringify(L.map(({ id, x, z, day, title, text, ja, coins }) => ({ id, x: Math.round(x * 10) / 10, z: Math.round(z * 10) / 10, day, title, text, ja, coins })), null, 1))}</textarea>
        <div class="tw-actions"><button class="tw-btn" data-h="close">とじる</button></div>`);
      p.addEventListener('click', e => {
        const b = e.target.closest('button'); if (!b) return;
        if (b.dataset.h === 'close') return hud.closePanel();
        if (b.dataset.h === 'put') { const v = k => p.querySelector(`[data-f="${k}"]`).value.trim(); const m = getMe(); finds.addHunt({ x: m.x, z: m.z, day: v('day'), title: v('title') || 'たからもの', text: v('text'), ja: v('ja'), coins: +v('coins') || 0 }); cacheT = 0; hud.closePanel(); hud.toast('📍 隠した'); setTimeout(draw, 30); }
        if (b.dataset.h === 'reset') { finds.resetHuntFound(); cacheT = 0; hud.toast('見つけた記録をけした'); }
        if (b.dataset.del) { finds.removeHunt(b.dataset.del); cacheT = 0; hud.closePanel(); setTimeout(draw, 30); }
      });
    };
    draw();
  }
  // ---- 記憶:おしゃべりが終わったら、覚えておく話題をAIにまとめてもらう ----
  async function remember(r, hist) {
    const id = r.def.id; if (!PREFS[id] || !ai || !ai.ready) return;
    const said = hist.filter(h => h.role === 'user'); if (!said.length) return;
    const talk = hist.slice(-40).map(h => `${h.role === 'user' ? player() : r.def.name}:${h.text}`).join('\n').slice(-6000);
    const known = memory.of(id).auto.map(x => '- ' + x.t).join('\n');
    const system = `あなたは会話の記録係。${r.def.name}が、友だちの「${player()}」との会話から、次に会ったときにも覚えておくとよいことを書き出す。\n` +
      `- ${player()}本人のこと(出来事・予定・好み・悩み・家族・夢・約束など)や、ふたりで話した話題を、1つ1行・短い日本語で。\n- その人にとって大事そうなことは imp:1、ちょっとした話は imp:0。\n- すでに覚えていることと同じ内容は書かない。何もなければ空。\n` +
      `- 出力はJSONだけ:{"items":[{"t":"...","imp":1}]}\n(すでに覚えていること)\n${known || 'なし'}`;
    try {
      const out = await ai.chat({ system, messages: [{ role: 'user', text: talk }], maxTokens: 1500, maxChars: 4000, free: true });
      const j = JSON.parse((out.match(/\{[\s\S]*\}/) || ['{}'])[0]); const items = Array.isArray(j.items) ? j.items : [];
      if (!items.length) return;
      const big = memory.addAuto(id, items);
      if (big > MEM.BIG_SOFT) {   // 大事なことが多くなったら、消さずにまとめ直す
        const lines = memory.of(id).auto.filter(x => x.imp).map(x => '- ' + x.t).join('\n');
        const o2 = await ai.chat({ system: `次の「覚えていること」を、内容を1つも落とさずに、重なりをまとめて ${Math.round(MEM.BIG_SOFT / 2)} 行以内にする。出力はJSONだけ:{"items":["...","..."]}`, messages: [{ role: 'user', text: lines }], maxTokens: 2000, maxChars: 6000, free: true });
        const j2 = JSON.parse((o2.match(/\{[\s\S]*\}/) || ['{}'])[0]); if (Array.isArray(j2.items) && j2.items.length >= 3) memory.replaceBig(id, j2.items);
      }
    } catch (e) { }
  }
  // ---- 「覚えていること」の画面(見る・直す・消す・覚えておいてほしいことを書く) ----
  function memoryPanel(r) {
    const id = r.def.id;
    const draw = () => {
      const m = memory.of(id), n = memory.slots(id);
      const p = hud.panel(`<h2>🗒 ${esc(r.def.name)}が覚えていること</h2>
        <p class="tw-note">おしゃべりのあとに自動で覚える(★=大事なこと。消えない)。ちがっていたら、けしたり★を変えたりできる。この端末の中だけに保存。</p>
        <div style="max-height:34vh;overflow:auto">${m.auto.length ? m.auto.map((x, i) => `<div class="tw-nrow"><div style="display:flex;gap:6px;align-items:center;width:100%"><button class="tw-btn" data-imp="${i}" style="padding:2px 8px">${x.imp ? '★' : '☆'}</button><span style="flex:1">${esc(x.t)}</span><button class="tw-btn" data-del="${i}" style="padding:2px 9px;font-size:11px">けす</button></div></div>`).join('') : '<p class="tw-note">まだありません(AIとおしゃべりすると増えていく)</p>'}</div>
        <h3 style="margin:10px 0 4px;font-size:15px">💌 覚えておいてほしいこと(${m.keep.length} / ${n})</h3>
        <p class="tw-note">仲良くなるほど、たのめる数がふえる(${LV_NAME.map((l, i) => `${l}${i}`).join('・')})。</p>
        ${m.keep.map((t, i) => `<div style="display:flex;gap:6px;margin:4px 0"><input class="tw-in" data-k="${i}" value="${esc(t)}" style="flex:1"><button class="tw-btn" data-kd="${i}" style="padding:2px 9px;font-size:11px">けす</button></div>`).join('')}
        ${m.keep.length < n ? `<div style="display:flex;gap:6px;margin:4px 0"><input class="tw-in" data-new placeholder="例:わたしの誕生日は5月3日" style="flex:1"><button class="tw-btn main" data-add>たのむ</button></div>` : n ? '' : '<p class="tw-note">もう少し仲良くなると、たのめるようになるよ。</p>'}
        <div class="tw-actions"><button class="tw-btn" data-x>とじる</button></div>`);
      p.addEventListener('change', e => { const k = e.target.closest('[data-k]'); if (k) memory.setKeep(id, +k.dataset.k, k.value); });
      p.addEventListener('click', e => {
        const b = e.target.closest('button'); if (!b) return;
        if (b.dataset.x !== undefined) return hud.closePanel();
        if (b.dataset.imp) { memory.toggleImp(id, +b.dataset.imp); hud.closePanel(); setTimeout(draw, 20); }
        if (b.dataset.del) { memory.removeAuto(id, +b.dataset.del); hud.closePanel(); setTimeout(draw, 20); }
        if (b.dataset.kd) { memory.setKeep(id, +b.dataset.kd, ''); hud.closePanel(); setTimeout(draw, 20); }
        if (b.dataset.add !== undefined) { const v = p.querySelector('[data-new]').value.trim(); if (!v) return; const mm = memory.of(id); memory.setKeep(id, mm.keep.length, v); audio.play('coin'); hud.toast(`💌 ${r.def.name}が覚えてくれた`); hud.closePanel(); setTimeout(draw, 20); }
      });
    };
    draw();
  }
  // 好みメモ：占いやプレゼントでわかったその人の好みを、本人に話しかけたときに見られる
  function prefPanel(r) {
    const id = r.def.id, K = social.knownPrefs(), rows = Object.keys(K).filter(k => k.startsWith(id + ':')).map(k => ({ item: ITEMS[k.slice(id.length + 1)], r: K[k] })).filter(x => x.item);
    const grp = [['love', '大好物'], ['like', '好き'], ['no', 'にがて'], ['normal', 'ふつう']].map(([k, n]) => { const L = rows.filter(x => x.r === k); return L.length ? `<p style="margin:6px 0"><b>${n}</b>　${L.map(x => esc(x.item.icon + x.item.name)).join('　')}</p>` : ''; }).join('');
    const p = hud.panel(`<h2>💝 ${esc(r.def.name)}の好み</h2>${grp || '<p class="tw-note">まだ分かっていません。占いの館で聞くか、プレゼントをあげると、ここに書き込まれます。</p>'}<div class="tw-actions"><button class="tw-btn" data-x>とじる</button></div>`);
    p.addEventListener('click', e => { if (e.target.closest('[data-x]')) hud.closePanel(); });
  }
  function treasurePanel() {
    const have = finds.treasures(), p = hud.panel(`<h2>🎒 町のたからもの ${have.length} / ${TREASURES.length}</h2><p style="line-height:1.9">${TREASURES.map(t => have.includes(t[1]) ? `${esc(t[0])} ${esc(t[1])}` : '❔').join('　')}</p>
      ${have.length ? `<div style="max-height:30vh;overflow:auto">${TREASURES.filter(t => have.includes(t[1])).map(t => `<p class="tw-note" style="margin:3px 0">${esc(t[0] + ' ' + t[1])}:${esc(t[2])}</p>`).join('')}</div>` : ''}<div class="tw-actions"><button class="tw-btn" data-x>とじる</button></div>`);
    p.addEventListener('click', e => { if (e.target.closest('[data-x]')) hud.closePanel(); });
  }
  return { onTalk, choices, menuOk, hintLine, gonDaily, bondTalk, heart, nearFind, takeFind, adminHunt, gift, remember, memoryPanel, statusPanel };
}

export const RPG_CSS = `.tw-card:has(.rpg){background:transparent;box-shadow:none;padding:0;max-width:440px}
.rpg{background:#141a36f2;color:#fff;border:3px solid #fff;border-radius:14px;box-shadow:0 0 0 3px #141a36,0 10px 30px #0007;padding:16px 16px 14px;max-height:min(84vh,680px);overflow-y:auto;overscroll-behavior:contain;font-weight:700}
.rpg-head{display:flex;gap:12px;align-items:center}
.rpg-head img{width:84px;height:84px;object-fit:contain;flex:none;background:radial-gradient(#3a4a9a,#1d2766);border:3px solid #ffd166;border-radius:12px}
.rpg-hd{flex:1;min-width:0}
.rpg-nm{font-size:20px;font-weight:900;letter-spacing:.04em}
.rpg-role{font-size:12px;color:#c9d2ff;margin:1px 0 4px}
.rpg-lv{display:flex;align-items:baseline;gap:6px}.rpg-lv span{font-size:12px;color:#ffd166}.rpg-lv b{font-size:24px;color:#ffd166;line-height:1}.rpg-lv em{font-style:normal;font-size:13px;background:#ffd16622;border:1px solid #ffd166;color:#ffd166;border-radius:6px;padding:0 8px}
.rpg-bar{height:10px;border-radius:6px;background:#0b0f24;border:2px solid #fff;margin:6px 0 3px;overflow:hidden}.rpg-bar i{display:block;height:100%;background:linear-gradient(90deg,#ff7eb3,#ffd166)}
.rpg-boost{margin:8px 0 2px;font-size:13px;color:#ffb3d1}.rpg-boost b{font-size:16px;color:#fff;margin:0 4px}.rpg-boost small{display:block;color:#c9d2ff;font-size:11px}.rpg-oshi{display:flex;align-items:center;gap:8px;margin:4px 0 8px;flex-wrap:wrap}.rpg-oshi button{background:#ff6f9a;color:#fff;border:0;border-radius:999px;padding:6px 12px;font-weight:800}.rpg-oshi small{color:#c9d2ff;font-size:11px}
.rpg-exp{font-size:14px;color:#ff9cc8}.rpg-exp small{color:#c9d2ff;font-size:12px;margin-left:4px}
.rpg-max{font-size:12px;color:#c9d2ff}.rpg-exp b{color:#fff;font-size:14px}
.rpg-steps{display:grid;grid-template-columns:repeat(5,1fr);gap:4px;margin:12px 0 4px}.rpg-steps div{text-align:center;background:#0b0f24;border:2px solid #3a4170;border-radius:8px;padding:4px 0;color:#6a7199}.rpg-steps i{display:block;font-style:normal;font-size:16px}.rpg-steps b{display:block;font-size:11px}.rpg-steps small{font-size:10px}
.rpg-steps .done{border-color:#ff7eb3;color:#ff9cc8}.rpg-steps .now{border-color:#ffd166;color:#ffd166;background:#ffd16622;box-shadow:0 0 8px #ffd16677}
.rpg-next{font-size:13px;color:#c9d2ff;margin:6px 0 0;line-height:1.6;text-align:center}.rpg-next b{color:#ffd166}
.rpg-src{display:grid;gap:4px}.rpg-src span{display:flex;align-items:center;gap:6px;background:#0b0f24;border:2px solid #3a4580;border-radius:8px;padding:4px 8px;font-size:13px}.rpg-src b{margin-left:auto;color:#ff9cc8}.rpg-src small{font-size:11px;color:#c9d2ff}
.rpg-hearts{display:flex;justify-content:center;gap:10px;margin:10px 0 4px;font-size:20px}.rpg-hearts span{color:#3a4170}.rpg-hearts span.on{color:#ff7eb3;text-shadow:0 0 8px #ff7eb3aa}
.rpg-num{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin:8px 0}.rpg-num div{background:#0b0f24;border:2px solid #3a4580;border-radius:10px;padding:6px;text-align:center}.rpg-num small{display:block;font-size:11px;color:#c9d2ff}.rpg-num b{font-size:20px;color:#fff}
.rpg h4{margin:12px 0 6px;font-size:14px;color:#ffd166;border-bottom:2px solid #ffd16655;padding-bottom:3px}
.rpg-chips{display:flex;flex-wrap:wrap;gap:6px}.rpg-chips span{background:#232b5a;border:2px solid #4a56a0;border-radius:8px;padding:3px 9px;font-size:13px}.rpg-chips span small{margin-left:5px;font-size:11px;color:#c9d2ff}
.rpg-chips .love{border-color:#ff7eb3}.rpg-chips .like{border-color:#ffd166}.rpg-chips .no{border-color:#7a7f99;opacity:.8}.rpg-chips .ok{border-color:#7fe0b5}
.rpg-no,.rpg-txt,.rpg-tip{font-size:13px;color:#c9d2ff;margin:2px 0;line-height:1.6}.rpg-lock{font-size:13px;color:#9aa3cf;margin:6px 0 0}
.rpg-mem{margin:0;padding-left:18px;font-size:13px;line-height:1.6}
.rpg-tip:empty{display:none}
.rpg-x{display:block;margin:12px auto 0;background:#141a36;color:#fff;border:3px solid #fff;border-radius:10px;padding:9px 34px;font:800 15px inherit;box-shadow:0 0 0 3px #141a36}`;
