/* エンカウント戦闘(ドラクエ風の英語クイズ): 住人が近づいてきて「クイズ、いい?」と聞く。
   受ける→全画面の戦闘。4択を連続で出し、正解なら例文を呪文のように唱えて(音声)相手にダメージ、まちがえたら自分がダメージ。
   問題は opt.battleQs(n)(本体側:単語テストと同じ4択づくり。その人のレベル帯の単語。例文があれば q.ex={en,ja})から取る。
   例文がない単語は、単語そのものを唱える。例文は core/dict/ex.js に足せば、そのまま使われる。
   戦闘中は町(3D)を止める(enc.active を main の frame が見る)。曲は戦闘が始まってから、終わったら街の曲にもどす。 */
import { questionVoice } from './faceSpeech.js';
import { social } from './social.js';
import { LINES } from '../apps/merge/data.js';
const MG_TOOLS = [['cut', '✂️', 'ハサミ'], ['up', '⬆️', 'アップグレード'], ['swap', '🔄', 'しゅるい変換'], ['sup', '🌟', '特別な星']];   // マージのお助けアイテム
import { portrait } from '../ui/portraits.js';
import { listenQs, listenRecord, listenText, loadListen } from './listen.js';

export const ENC = {
  n: 10,                 // (単語問題のときだけ)1回の問題数。聞き取りは1つの文のチャンクの数
  enemyHp: 60, hit: 10,  // 相手の体力と、正解1つぶんのダメージ(聞き取りは チャンクの数×hit。最後に文全体を唱えて、とどめ)
  myHp: 30, hurt: 10,    // 自分の体力と、まちがい1つぶんのダメージ(3回まちがえると負け)
  win: 3, perfect: 1,    // 勝ったときの好感度(ノーミスなら、さらに +perfect)
  say: 1, sayN: 3,       // 文を声に出して言うごとの好感度と、その回数(上限)
  decline: -2,           // ことわったときの好感度
  cool: [120, 240],      // つぎのエンカウントまでの秒数(下限・上限)
};
const LV_NAME = ['しりあい', 'なかよし', 'ともだち', 'しんゆう', 'だいすき'];
const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const wait = ms => new Promise(r => setTimeout(r, ms));

const CSS = `
.eb{position:fixed;inset:0;z-index:60;display:flex;flex-direction:column;background:linear-gradient(#1b1340,#2b1d63 55%,#150e33);color:#fff;font-family:inherit;padding:max(10px,env(safe-area-inset-top)) 12px max(10px,env(safe-area-inset-bottom));box-sizing:border-box;user-select:none;touch-action:manipulation}
.eb *{box-sizing:border-box}
.eb.eb3{background:transparent}
body.eb-on .tw-root>*:not(.tw-toast):not(.tw-canvas){visibility:hidden}/* 戦闘中は、町の画面のボタンや名前をかくす(外側の画面ぶんは series/apps/town/town.css) */
.eb-top{flex:1 1 0;min-height:0;display:flex;flex-direction:column;align-items:center;justify-content:center;position:relative}
.eb-pic{max-height:100%;max-width:70%;object-fit:contain;filter:drop-shadow(0 6px 14px #0008)}
.eb-pic.hit{animation:ebshake .4s}
.eb-bar{height:12px;width:100%;background:#0006;border:2px solid #fff;border-radius:8px;overflow:hidden}
.eb-bar i{display:block;height:100%;width:100%;background:#59d36e;transition:width .5s,background .5s}
.eb-en{width:min(88%,360px);margin:6px auto 0;text-align:left}
.eb-en b,.eb-me b{font-size:15px}
.eb-dmg{position:absolute;left:50%;top:30%;transform:translateX(-50%);font-size:44px;font-weight:900;color:#ffe066;text-shadow:0 3px 0 #b3541e,0 0 12px #ff9;opacity:0;pointer-events:none}
.eb-dmg.go{animation:ebdmg .9s ease-out}
.eb-msg{margin:8px 0;min-height:96px;border:3px solid #fff;border-radius:10px;background:#000c;padding:10px 12px;font-size:16px;line-height:1.55;font-weight:700;white-space:pre-wrap}
.eb-msg small{font-weight:600;color:#ffd9a0;font-size:13px}
.eb-ch{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.eb-ch button,.eb-end button{border:3px solid #fff;border-radius:10px;background:#000c;color:#fff;font-size:16px;font-weight:800;padding:12px 6px;min-height:52px;line-height:1.25;font-family:inherit;cursor:pointer}
.eb-ch button:active,.eb-end button:active{background:#3a2a8a}
.eb-ch button.ok{background:#2c8a46}.eb-ch button.ng{background:#a33}
.eb-ch button:disabled{opacity:.92}
.eb-me{margin-top:8px;width:min(88%,360px);align-self:center;display:flex;align-items:center;gap:8px}
.eb-me .eb-bar{flex:1}.eb-me span{font-size:13px;font-weight:800;min-width:56px;text-align:right}
.eb-built{display:flex;flex-wrap:wrap;gap:4px 6px;justify-content:center;margin:6px 0 0}.eb-built:empty{display:none}.eb-built span{background:#000a;border:2px solid #ffd166;border-radius:8px;padding:2px 7px;font-size:14px;font-weight:800;line-height:1.3;text-align:center}.eb-built span small{display:block;font-size:11px;color:#ffd9a0}.eb-built span.ng{border-color:#e5533d}.eb-built span.q{border-style:dashed;border-color:#fff8;color:#fff8}
.eb-tl{display:flex;gap:8px;justify-content:center;margin:0 0 8px}.eb-tl button{border:2px solid #fff;border-radius:999px;background:#000a;color:#fff;font:800 14px inherit;padding:7px 14px}.eb-tl button.on{background:#ffd166;color:#1b1340}
.eb-say{position:absolute;left:10px;right:10px;top:16%;bottom:10px;z-index:5;background:#141a36;border:3px solid #fff;border-radius:16px;padding:14px 12px calc(12px + env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:10px;color:#fff;overflow-y:auto}
.eb-pop{position:absolute;left:50%;top:30%;transform:translateX(-50%);z-index:8;font:900 34px sans-serif;color:#ff6b9a;text-shadow:0 2px 0 #fff,0 0 12px #fff;pointer-events:none;animation:ebpop 1.1s ease-out forwards}@keyframes ebpop{0%{opacity:0;transform:translate(-50%,10px) scale(.6)}20%{opacity:1;transform:translate(-50%,0) scale(1.15)}100%{opacity:0;transform:translate(-50%,-60px) scale(1)}}.eb-ban{position:absolute;inset:0;z-index:9;background:#0d1230ee;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;color:#fff;text-align:center;animation:ebban .4s ease-out}.eb-ban div{font:900 34px/1.35 sans-serif;color:#ffd166;text-shadow:0 3px 0 #b5651d}.eb-ban small{font:800 20px sans-serif;color:#ff9ec0}.eb-ban em{font-style:normal;font-size:13px;opacity:.7;margin-top:18px}@keyframes ebban{from{opacity:0;transform:scale(1.2)}to{opacity:1;transform:none}}.eb-say .gift{display:flex;flex-direction:column;align-items:center;gap:8px;margin:auto 0}.eb-say .gi{font-size:72px}
.eb-say .h{font-size:15px;color:#ffd166;font-weight:800;text-align:center}
.eb-say .chips{display:flex;flex-wrap:wrap;gap:6px;justify-content:center}.eb-say .chips span{padding:4px 9px;border-radius:9px;border:2px solid #ffffff44;opacity:.45;font-size:14px}
.eb-say .chips span.on{opacity:1;border-color:#ffd166;background:#ffd16633;font-weight:800}.eb-say .chips span.done{opacity:.85}.eb-say .chips span.done::after{content:' ✓';color:#7ee787}
.eb-say .big{font-size:30px;font-weight:900;text-align:center;line-height:1.3;word-break:break-word;margin-top:8px}.eb-say .big.jp{font-size:26px}
.eb-say .ja{font-size:17px;text-align:center;opacity:.9;line-height:1.4}.eb-say .dots{text-align:center;font-size:22px;letter-spacing:8px;color:#ffd166}
.eb-say .peek{font-size:18px;text-align:center;color:#bcd3ff}
.eb-say .bt{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:auto}.eb-say button{border:3px solid #fff;border-radius:10px;background:#000c;color:#fff;font-size:16px;font-weight:800;padding:12px 6px;min-height:52px;font-family:inherit}
.eb-say button.ok{background:#2c8a46}.eb-say button.sk{background:none;border:none;min-height:0;padding:4px;font-size:13px;opacity:.8;text-decoration:underline}
.eb-end{display:flex;justify-content:center;margin-top:6px}.eb-end button{padding:12px 36px}
.eb.flash{animation:ebflash .35s}
@keyframes ebshake{0%,100%{transform:translateX(0)}20%{transform:translateX(-12px)}40%{transform:translateX(10px)}60%{transform:translateX(-7px)}80%{transform:translateX(5px)}}
@keyframes ebdmg{0%{opacity:0;transform:translate(-50%,10px) scale(.6)}20%{opacity:1;transform:translate(-50%,-6px) scale(1.2)}100%{opacity:0;transform:translate(-50%,-46px) scale(1)}}
@keyframes ebflash{0%,100%{background-color:transparent}30%{background-color:#f003}}`;
let cssOn = false;

export function createEncounter(env) {   // env: { hud, opt, name(自分の名前), hold(r), release(r), music(on), stage(3Dの舞台) }
  let cache = [], loading = false, active = false;
  const refill = async () => {
    if (loading) return; loading = true;
    try { const lv = env.opt.listenLv ? env.opt.listenLv() : 1; const s = await listenQs(lv); if (s.length >= 2) cache = s; } catch (e) { }
    if (cache.length < 3 && env.opt.battleQs) try { const s = await env.opt.battleQs(ENC.n); if (Array.isArray(s) && s.length) cache = s; } catch (e) { }   // チャンクが読めないときだけ、前の単語問題
    loading = false;
  };
  const heart = (r, n) => {   // 好感度を動かして、上がったらひと言
    const res = social.addAff(r.def.id, n);
    if (res.up) env.hud.toast(`💗 ${r.def.name}と、${LV_NAME[res.after]}になった!`); else if (res.lvUp) env.hud.toast(`💗 ${r.def.name} なかよし Lv${res.lvAfter}!`);
    return res;
  };
  const end = (r, text, label) => { env.hold(r); env.hud.dialog({ name: r.def.name, role: r.def.role, text, choices: [{ label: label || 'またね', fn: () => { } }] }); };

  // ---- 戦闘 ----
  async function battle(r) {
    if (cache.length < 3) await refill();
    const qs = cache.splice(0); refill();
    if (qs.length < 2) return end(r, 'あれ、問題を忘れちゃった。また今度ね!');
    if (!cssOn) { cssOn = true; const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st); }
    const me = env.name() || 'あなた', pic = portrait(r.def.name);
    const ov = document.createElement('div'); ov.className = 'eb';
    ov.innerHTML = `<div class="eb-top">${pic ? `<img class="eb-pic" alt="" src="${pic}">` : `<div style="font-size:90px">🙂</div>`}<div class="eb-dmg"></div></div>
      <div class="eb-en"><b>${esc(r.def.name)}</b><div class="eb-bar"><i id="eb-eh"></i></div></div>
      <div class="eb-built" id="eb-built"></div><div class="eb-msg" id="eb-msg"></div><div class="eb-ch" id="eb-ch"></div>
      <div class="eb-me"><b>${esc(me)}</b><div class="eb-bar"><i id="eb-mh"></i></div><span id="eb-mt"></span></div>`;
    document.body.appendChild(ov); document.body.classList.add('tw-talking', 'eb-on'); active = true;
    try { env.hud.closeDialog(); } catch (e) { }
    const d3 = !!(env.stage && env.stage.begin(r));   // 相手だけ3Dで(だめなら顔絵)
    const voice = questionVoice(env.opt, d3 ? r.ch : null);
    if (d3) { ov.classList.add('eb3'); const im = ov.querySelector('.eb-pic'); if (im) im.remove(); }
    const act = k => { if (d3) try { env.stage.act(k); } catch (e) { } };
    env.music(true);   // 曲は、戦闘が始まってから
    const $ = s => ov.querySelector(s), msgEl = $('#eb-msg'); let chEl = $('#eb-ch'); const picEl = ov.querySelector('.eb-pic'), dmgEl = $('.eb-dmg');
    const LS = qs[0].kind === 'listen', EH = LS ? (qs.length + 1) * ENC.hit : ENC.enemyHp, PH = ENC.myHp;   // 聞き取りは、チャンクの数+とどめの1回ぶん
    let E = EH, P = PH, typeT = 0, alive = true;
    const bar = (id, v, max) => { const el = $(id); el.style.width = Math.max(0, v / max * 100) + '%'; el.style.background = v / max > .5 ? '#59d36e' : v / max > .25 ? '#f0c040' : '#e5533d'; };
    const draw = () => { bar('#eb-eh', E, EH); bar('#eb-mh', P, PH); $('#eb-mt').textContent = `HP ${Math.max(0, P)}`; };
    const say = (html, fast) => new Promise(res => {   // 文字送り(<small>だけ書式として使う)
      clearInterval(typeT); const chars = []; html.split(/(<small>[\s\S]*?<\/small>)/).filter(Boolean).forEach(p => { if (p.startsWith('<small>')) chars.push({ raw: p }); else [...p].forEach(c => chars.push({ c })); });
      let i = 0; const tick = () => { i++; msgEl.innerHTML = chars.slice(0, i).map(x => x.raw || esc(x.c)).join(''); if (i >= chars.length) { clearInterval(typeT); res(); } };
      typeT = setInterval(tick, fast ? 8 : 22); tick();
    });
    const pop = (txt, hitEnemy) => { dmgEl.textContent = txt; dmgEl.classList.remove('go'); void dmgEl.offsetWidth; dmgEl.classList.add('go'); if (hitEnemy && picEl) { picEl.classList.remove('hit'); void picEl.offsetWidth; picEl.classList.add('hit'); } };
    const speak = (text, minMs) => new Promise(res => {   // 音声で読んで、読み終わる(最低でも minMs)まで待つ
      let done = false, timer = null; const t0 = Date.now();
      const fin = () => { if (done) return; done = true; clearTimeout(timer); const rest = minMs - (Date.now() - t0); rest > 0 ? setTimeout(res, rest) : res(); };
      timer = setTimeout(fin, 9000);
      try { env.opt.speak ? env.opt.speak(text, { onend: fin }) : fin(); } catch (e) { fin(); }
    });
    const close = () => {
      voice.release(); alive = false; clearInterval(typeT); try { env.opt.speakStop && env.opt.speakStop(); } catch (e) { }
      ov.remove(); document.body.classList.remove('tw-talking', 'eb-on'); if (d3) try { env.stage.end(); } catch (e) { } active = false; env.music(false); env.release(r);
    };
    const finish = async (win, nOk, bonus = 0, goMerge = false) => {
      let line;
      if (win) { const g = ENC.win + (nOk >= qs.length && P >= PH ? ENC.perfect : 0) + bonus; const res = heart(r, g), G = social.gauge(r.def.id), gg = (res && res.gained != null) ? res.gained : g; line = `${r.def.name}は ${me}の えいごに かんしんした!\n💗 なかよし +${gg}${gg !== g ? `<small>(${g}×倍率)</small>` : ''}${res.lvUp ? `  ⤴ Lv${G.lv} になった!` : ''}\n<small>Lv${G.lv}(${G.stName})  つぎのLvまで あと${G.toNext.toLocaleString()}</small>`; }
      else line = `${me}は やられてしまった…\nでも ぜんぶ きろくに のこったよ。またちょうせんしてね!`;
      act(win ? 'bow' : 'cheer');
      chEl.innerHTML = ''; await say(`${win ? '🎉 しょうり!' : '💦 まけてしまった…'}\n${line}\n<small>せいかい ${nOk} / ${qs.length}</small>`);
      if (!alive) return; const b = document.createElement('div'); b.className = 'eb-end'; b.innerHTML = goMerge ? '<button>🧩 マージへ行く</button>' : '<button>もどる</button>'; chEl.replaceWith(b); b.firstChild.onclick = () => { close(); if (goMerge) try { env.openMerge && env.openMerge(); } catch (e) { } };
    };
    draw();
    await say(`${r.def.name}が あらわれた!\n<small>聞き取りで しょうぶ!</small>`); await wait(900);
    let nOk = 0;
    const builtEl = $('#eb-built'), built = LS ? qs.map(() => null) : null;   // 聞き取り: できていく文(英語と意味)
    const drawBuilt = () => { if (!LS) return; builtEl.innerHTML = qs.map((q, j) => built[j] ? `<span class="${built[j].ok ? '' : 'ng'}">${esc(q.w.en)}<small>${esc(q.ans)}</small></span>` : `<span class="q">？</span>`).join(''); };
    drawBuilt();
    for (let i = 0; i < qs.length && alive; i++) {
      const Q = qs[i];
      act('throw');   // 問題を出すたびに、相手が「なげる」ような動き
      const L = Q.kind === 'listen', tl = L ? document.createElement('div') : null;
      if (L) {   // 聞き取り: 文字は出さず、相手が文を チャンクごとに順に話す。🔁でもう一回、📝で文字を出す(音が出せないとき)
        let txt = listenText.get();
        const q = () => say(`🎧 ${i + 1}/${qs.length}  ${i ? 'つづき…' : `${r.def.name}が 話しかけてきた!`}\n${txt ? `「${Q.w.en}」\n` : ''}<small>なんて言った?</small>`, true);
        tl.className = 'eb-tl'; tl.innerHTML = `<button data-t="re">🔁 もう一回</button><button data-t="tx" class="${txt ? 'on' : ''}">📝 文字で見る</button>`;
        chEl.before(tl); tl.onclick = e => { const b = e.target.closest('button'); if (!b) return;
          if (b.dataset.t === 're') { try { voice.read(Q.w.en); } catch (er) { } }
          else { txt = !txt; listenText.set(txt); b.classList.toggle('on', txt); q(); } };
        await q();
      } else await say(`Q${i + 1}/${qs.length}\n「${Q.w.en}」の いみは?`, true);
      try { voice.read(Q.w.en); } catch (e) { }
      const tQ = Date.now();   // 答えるまでの時間(10秒以上なやんだ言葉は、あとでもう一度出す)
      const k = await new Promise(res => {
        chEl.innerHTML = Q.ch.map((c, j) => `<button data-k="${j}">${esc(c)}</button>`).join('');
        chEl.querySelectorAll('button').forEach(b => b.onclick = () => res(+b.dataset.k));
      });
      if (!alive) return;
      voice.release();
      const ok = Q.ch[k] === Q.ans; chEl.querySelectorAll('button').forEach(b => { b.disabled = true; if (Q.ch[+b.dataset.k] === Q.ans) b.classList.add('ok'); else if (+b.dataset.k === k) b.classList.add('ng'); });
      if (tl) tl.remove();
      if (!L) try { env.opt.battleRecord && env.opt.battleRecord(Q, ok, (Date.now() - tQ) / 1000 > 10); } catch (e) { }
      if (L) { built[i] = { ok }; drawBuilt(); }
      if (ok) {   // 単語: 例文を唱えて ダメージ / 聞き取り: 聞いたチャンクをくり返して ダメージ
        nOk++; const t = L ? Q.w.en : (Q.ex ? Q.ex.en : Q.w.en);
        const sp = speak(t, Math.min(4500, Math.max(L ? 1200 : 1700, t.length * 55)));
        E -= ENC.hit; pop(`-${ENC.hit}`, true); draw(); act('hit');
        await say(L ? `⭕「${Q.w.en}」= ${Q.ans}\n✨ ${me}の こうげき!` : `✨ ${me}は じゅもんを となえた!\n「${t}」\n<small>${Q.ex && Q.ex.ja ? Q.ex.ja : `${Q.w.en} = ${Q.ans}`}</small>`);
        await sp;
      } else {
        P -= ENC.hurt; act('strike'); ov.classList.remove('flash'); void ov.offsetWidth; ov.classList.add('flash'); draw();
        await say(`ざんねん! ${r.def.name}の こうげき!\n${me}は ${ENC.hurt}の ダメージを うけた\n<small>「${Q.w.en}」= ${Q.ans}</small>`);
        await wait(1300);
      }
      if (!alive) return;
      if (P <= 0) { if (L) try { listenRecord(Q.sent.id, false); } catch (e) { } return finish(false, nOk); }
      if (!L && E <= 0) return finish(true, nOk);
    }
    if (!alive) return;
    if (LS) {   // 文ができたら、文全体を唱えて とどめ(残りの体力ぜんぶ)
      const S0 = qs[0].sent; try { listenRecord(S0.id, nOk >= qs.length); } catch (e) { }
      const sp = speak(S0.en, Math.min(6500, Math.max(2200, S0.en.length * 60)));
      pop(`-${Math.max(0, E)}`, true); E = 0; draw(); act('hit');
      await say(`✨ ${me}は 文ぜんぶを じゅもんにして となえた!\n「${S0.en}」\n<small>${esc(S0.ja)}</small>`);
      await sp; if (!alive) return;
      const { bonus, goMerge } = await sayPractice(qs, S0, { ov, msgEl, chEl, builtEl, speak, alive: () => alive });   // 声に出す練習(まとまりごと→つなげる→気持ちを込めて)
      if (!alive) return;
      return finish(true, nOk, bonus, goMerge);
    }
    finish(E <= 0, nOk);
  }

  // 声に出す練習(練習中だけ、大きなカードで見せる)
  //   ① まとまりごとに3回ずつ(①を3回 → ②を3回 → …)
  //   ② 積み上げ: ① → ①② → …… → 1文
  //   ③ 最後に気持ちを込めて: お手本は英語を見ながら聞き、自分が言うときは日本語だけを見て言う(「英語を見る」で英語も出せる)
  //   区切りごとに好感度 +ENC.say(まとまり1つを3回言うたび・積み上げ1段ごと・最後の1回)。最後はマージのアイテムも1つ
  // 特別ボーナス: お助けアイテム か Lv3以上のマージ品を1つ。マージを開いたときに「🎁とどいた」へ入る
  function giveGift() {
    let g;
    if (Math.random() < 0.5) { const k = MG_TOOLS[Math.floor(Math.random() * MG_TOOLS.length)]; g = { item: { t: 'tool', k: k[0] }, icon: k[1], name: k[2] }; }
    else {
      const lk = Object.keys(LINES), ln = lk[Math.floor(Math.random() * lk.length)], items = LINES[ln].items, lv = Math.min(items.length, 3 + Math.floor(Math.random() * 2)), it = items[lv - 1];
      g = { item: { t: 'it', ln, lv }, icon: it[1], name: `${it[0]}(Lv${lv})` };
    }
    try { const a = JSON.parse(localStorage.getItem('town:mergeGift') || '[]'); a.push(g.item); localStorage.setItem('town:mergeGift', JSON.stringify(a)); } catch (e) { }
    return g;
  }
  async function sayPractice(qs, S0, ctx) {
    const { ov, msgEl, chEl, builtEl, speak, alive } = ctx;
    const C = qs.map(q => ({ en: q.w.en, ja: q.ans })), N = C.length, steps = [];
    C.forEach((c, i) => { for (let n = 1; n <= 3; n++) steps.push({ k: 'chunk', a: i, b: i, n }); });
    for (let k = 1; k <= N; k++) steps.push({ k: 'build', a: 0, b: k - 1, n: k });
    steps.push({ k: 'feel', a: 0, b: N - 1 });
    const card = document.createElement('div'); card.className = 'eb-say'; ov.appendChild(card);
    msgEl.style.visibility = 'hidden'; if (builtEl) builtEl.style.visibility = 'hidden'; chEl.innerHTML = '';
    let bonus = 0, gift = null, goMerge = false;
    const pop = (t) => { const e = document.createElement('div'); e.className = 'eb-pop'; e.textContent = t; ov.appendChild(e); setTimeout(() => e.remove(), 1100); };
    const banner = () => new Promise(res => {
      const b = document.createElement('div'); b.className = 'eb-ban'; b.innerHTML = '<div>最後に<br>気持ちを込めて<br>言ってみよう!</div><small>(特別ボーナスあり)</small><em>タップで はじめる</em>';
      ov.appendChild(b); let done = false; const go = () => { if (done) return; done = true; b.remove(); res(); }; b.onclick = go; setTimeout(go, 3500);
    });
    const btn = () => new Promise(res => card.querySelectorAll('button').forEach(b => b.onclick = () => {
      const t = b.dataset.t;
      if (t === 're') { try { env.opt.speak && env.opt.speak(b.dataset.say || ''); } catch (e) { } }
      else if (t === 'peek') { const p = card.querySelector('.peek'); if (p) p.style.visibility = 'visible'; b.remove(); }
      else res(t);
    }));
    for (let si = 0; si < steps.length && alive(); si++) {
      const s = steps[si], part = C.slice(s.a, s.b + 1), text = part.map(c => c.en).join(' '), whole = s.a === 0 && s.b === N - 1;
      const ja = whole ? S0.ja : part.map(c => c.ja).join(' ／ ');
      const head = s.k === 'chunk' ? `${s.a + 1}つめの まとまりを 言ってみよう` : s.k === 'build' ? `つなげて 言ってみよう(${s.n}/${N})` : '最後に 気持ちを込めて 言ってみよう!(特別ボーナスあり)';
      const chips = C.map((c, j) => `<span class="${j >= s.a && j <= s.b ? 'on' : s.k === 'chunk' && j < s.a ? 'done' : ''}">${esc(c.en)}</span>`).join('');
      const dots = s.k === 'chunk' ? `<div class="dots">${'●'.repeat(s.n)}${'○'.repeat(3 - s.n)}</div>` : '';
      const btns = `<div class="bt"><button class="ok" data-t="ok">🎤 言った!</button><button data-t="re" data-say="${esc(text)}">🔊 もう一度聞く</button></div><button class="sk" data-t="skip">今日は声を出せない</button>`;
      // お手本(英語を見ながら聞く)
      card.innerHTML = `<div class="h">${head}</div><div class="chips">${chips}</div><div class="big">${esc(text)}</div><div class="ja">${esc(ja)}</div>${dots}${s.k === 'feel' ? '<div class="h" style="color:#fff">まずは お手本を 聞いてね</div>' : btns}`;
      if (s.k === 'feel') {
        await speak(text, Math.min(6500, Math.max(1500, text.length * 60))); if (!alive()) break;
        // 自分が言う番: 日本語だけを大きく(英語は「英語を見る」で)
        card.innerHTML = `<div class="h">${head}</div><div class="big jp">${esc(S0.ja)}</div><div class="peek" style="visibility:hidden">${esc(text)}</div><button data-t="peek">英語を見る</button>${btns}`;
      } else speak(text, 0);
      const a = await btn(); if (a === 'skip' || !alive()) break;
      if ((s.k === 'chunk' && s.n === 3) || s.k === 'build' || s.k === 'feel') { bonus += ENC.say; pop(s.k === 'feel' ? `❤+${ENC.say} ✨` : `❤+${ENC.say}`); }
      if (s.k === 'feel') gift = giveGift();
      // つぎが「最後に気持ちを込めて」なら、いったん真ん中に大きく出して区切る
      if (steps[si + 1] && steps[si + 1].k === 'feel' && alive()) await banner();
    }
    if (gift && alive()) {   // 特別ボーナス: マージのアイテム
      card.innerHTML = `<div class="gift"><div class="gi">${gift.icon}</div><div class="h">🎁 特別ボーナス!</div><div class="big" style="font-size:24px">${esc(gift.name)}</div><div class="ja">マージの「🎁とどいた」に 入れておいたよ</div></div><div class="bt"><button class="ok" data-t="merge">🧩 マージへ行く</button><button data-t="later">あとで</button></div>`;
      const a = await btn(); goMerge = a === 'merge';
    }
    card.remove(); msgEl.style.visibility = ''; if (builtEl) builtEl.style.visibility = '';
    return { bonus, goMerge };
  }

  return {
    testNoHurt: () => { ENC.hurt = 0; },   // 点検用
    get active() { return active; },
    ready: () => true,   // 問題は、住人が近づいてくる間に読む(起動のときは読まない)
    warm: () => { loadListen(); refill(); },
    ask(r) {   // 近づいてきて、聞く(受ける/ことわる)。曲はまだ鳴らさない
      env.hold(r);
      env.hud.dialog({
        name: r.def.name, role: r.def.role, text: ['ちょっと待って! 英語で話しかけるから、聞き取れるか しょうぶしない?', 'あっ、いたいた! 英語で ひと言いうから、聞き取ってみて!', 'ねえねえ、英語の聞き取りで しょうぶしよう!'][Math.floor(Math.random() * 3)],
        choices: [{ label: '⚔ うけて立つ!', fn: () => battle(r) }, { label: 'ことわる', fn: () => { heart(r, ENC.decline); end(r, 'そっか…。また今度ね。', 'ごめんね'); } }]
      });
    },
  };
}
