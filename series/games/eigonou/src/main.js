/* 英語脳アプリの入口。ファイルの順番どおりに init_◯◯() を動かす（もとの1つのスクリプトと同じ順番） */
import './eigo.css';
import { mountPicture, openPictureExamples, unmountPicture } from './picture/index.js';
import { ENV, attach, detach } from './env.js';
import { PR } from './prac.js';
import { esc, go } from './play.js';
import './words.js';
import { init_i18n } from './i18n.js';
import { init_vocab } from './vocab.js';
import { init_vocab_a1 } from './vocab_a1.js';
import { init_vocab_a2 } from './vocab_a2.js';
import { init_cefr_map } from './cefr_map.js';
import { init_engine } from './engine.js';
import { init_pv_user } from './pv_user.js';
import { init_idioms } from './idioms.js';
import { init_vcomp } from './vcomp.js';
import { init_loc } from './loc.js';
import { init_of } from './of.js';
import { init_emoji_fix } from './emoji_fix.js';
import { init_common } from './common.js';
import { init_noto_map } from './noto_map.js';
import { init_pack } from './pack.js';
import { init_addword } from './addword.js';
import { init_play } from './play.js';
import { init_motion } from './motion.js';
import { init_reel } from './reel.js';
import { init_fuku } from './fuku.js';
import { init_embed } from './embed.js';
import { init_big } from './big.js';
import { init_bigdict } from './bigdict.js';
import { init_objrank } from './objrank.js';
import { init_qbar } from './qbar.js';
import { init_qfw } from './qfw.js';
import { init_qsp } from './qsp.js';
import { init_qfr } from './qfr.js';
import { init_qfx } from './qfx.js';
import { init_coord } from './coord.js';
import { init_prac_data } from './prac_data.js';
import { init_prac } from './prac.js';
import { init_drill } from './drill.js';
import { init_geo } from './geo.js';
import { init_slot } from './slot.js';
import { buildLex } from './engine.js';
import { openList, closeStudy } from './batches.js';
import { drainInbox } from './inbox.js';
import { cleanDB } from './clean.js';
import { openTry, saveMemo, showPlays, prepareExpression } from './playsent.js';
import { startEpisodePractice } from './episode-practice.js';
const INITS = [init_i18n, init_vocab, init_vocab_a1, init_vocab_a2, init_cefr_map, init_engine, init_pv_user, init_idioms, init_vcomp, init_loc, init_of, init_emoji_fix, init_common, init_noto_map, init_pack, init_addword, init_play, init_motion, init_reel, init_fuku, init_embed, init_big, init_bigdict, init_objrank, init_qbar, init_qfw, init_qsp, init_qfr, init_qfx, init_coord, init_prac_data, init_prac, init_drill, init_geo, init_slot];
// 辞書・文法だけ先に初期化できる。画面と保存データは実際に開くまで触らない。
const firstUI = INITS.indexOf(init_common);
let ready;
function warm() {
  return ready ||= (async () => {
    for (const f of INITS.slice(0,firstUI)) {
      const start=performance.now(); f();
      if (performance.now()-start>5) await new Promise(r=>setTimeout(r,0));
    }
    buildLex([]);
  })();
}
let started = false, opened = false;
const coreLabel = ctx => ctx.core.config?.appId === 'town' ? '📥 届いた表現' : '📚 学習リスト';
let pracSess = null;   // 町から「練習」を直接ひらいたとき: 5問以上やってから閉じたら「やった」と知らせる(誘った住人の好感度が上がる)
window.__EIGONOU = {
  practice: startEpisodePractice,
  async prepare(item) {
    await warm();
    if (!ENV.mounted) return prepareExpression(item);
  },
  async start(root, ctx) {
    Object.assign(ENV, { root, ctx, core: ctx.core, store: ctx.store });
    await warm();
    attach();
    if (!started) {   // 35個の初期化を、少しずつ進める（一気に動かすと画面が固まるため）
      started = true; let t = performance.now();
      for (const f of INITS.slice(firstUI)) { f(); if (performance.now() - t > 12) { await new Promise(r => setTimeout(r, 0)); t = performance.now(); } }
    }
    mountPicture(root);
    try { cleanDB(); } catch (e) { }
    try {
      const top = root.querySelector('.top');
      if (top && !top.querySelector('.eg-try-b')) {
        const mk = (cls, label, fn) => { const b = document.createElement('button'); b.className = 'ib ' + cls; b.textContent = label; b.style.cssText = 'font-size:12px;padding:4px 8px;white-space:nowrap;width:auto;height:34px;flex:0 0 auto'; b.onclick = fn; top.appendChild(b); };
        if (ctx.core.config?.appId !== 'town') mk('eg-memo-b', '☆ 保存', () => saveMemo());   // 単独アプリ:上は「保存」だけ(さがす・一覧は「ことば」の画面)
        else { mk('eg-study-b', coreLabel(ctx), () => openList()); mk('eg-try-b', '✨ 使ってみる', () => openTry()); mk('eg-memo-b', '💾 記憶', () => saveMemo()); mk('eg-pl', '📚 記憶した文', () => showPlays()); }
        // 上はすっきり:Lv・最初から・保存・遊び方などは隠して、「…」1つの中から押す(中身は今のボタンをそのまま押すだけ)
        top.classList.add('tidy');
        const more = document.createElement('button'); more.className = 'ib eg-more'; more.textContent = '…'; more.setAttribute('aria-label', 'メニュー'); top.appendChild(more);
        const quick = (cls, text, selector) => {
          const b=document.createElement('button');
          b.type='button';b.className='ib lab-shortcut '+cls;b.textContent=text;
          b.onclick=typeof selector==='function'?selector:()=>root.querySelector('#slot '+selector)?.click();
          top.insertBefore(b,more);
        };
        quick('quick-example','例文',openPictureExamples);
        quick('quick-lookup','辞書','.quick-target');
        quick('quick-orbit','絵に戻る','.lookup .quick-target');
        more.onclick = () => {
          const L = [['#bUndo', '⟲ 最初から'], ['.eg-memo-b', null], ['.eg-how', '❓ 遊び方'], ['.eg-study-b', null], ['.eg-try-b', null], ['.eg-pl', null]].map(([q, l]) => [top.querySelector(q), l]).filter(([b]) => b);
          // Only the completed-picture view folds these native controls away.
          // Forward taps to the same elements, retaining batch and town behaviour.
          const app = root.querySelector('#app');
          const draft=app?.querySelector('#slot:not([hidden]) .orb.story');
          let speech;
          if (draft && !app.classList.contains('lab-wide')) {
            const items=[];
            // Forward to the live controls: the word, clause, and undo history
            // are preserved even when this panel changes during a gesture.
            for(const b of draft.querySelectorAll('.pic-top button:not(.quick-target):not(.pic-example),.pic-footer button.in-menu')){
              if(!b.disabled)items.push([b,b.dataset.menuLabel||b.textContent]);
            }
            if(draft.querySelector('.pic-reset'))L.splice(0,1);
            for(const [q,label] of [['.nav [data-v="words"]','ことば'],['.nav [data-v="make"]','つくる']]){
              const b=app.querySelector(q);if(b)items.push([b,label]);
            }
            const note=document.querySelector('button[aria-label="勉強ノート"]');
            if(note)items.push([note,'勉強ノート']);
            L.unshift(...items);
            speech=draft.querySelector('.orb-sound');
          }
          if (app?.classList.contains('lab-wide')) {
            const expanded = app.classList.contains('lab-tools');
            const toggle = {click: () => {
              app.classList.toggle('lab-tools', !expanded);
              app.querySelector('#scene')?.dispatchEvent(new Event('lab-resize'));
            }};
            const items = [[toggle, expanded ? '絵を大きく表示' : 'チャンクと操作欄を表示']];
            for (const [q, label] of [['#slbr', 'ランダム'], ['#slbd', ''], ['.trrow [data-fa="tr"]', '訳をなおす'], ['.nav [data-v="words"]','ことば'], ['.nav [data-v="make"]','つくる']]) {
              const target = app.querySelector(q);
              if (!target || target.disabled) continue;
              const reset = q === '#slbd' && target.textContent.includes('最初から');
              items.push([target, reset ? '記録して最初から' : label]);
            }
            const notebook = document.querySelector('button[aria-label="勉強ノート"]');
            if (notebook && !expanded) items.push([notebook, '📒 勉強ノート']);
            L.unshift(...items);
          }
          const d = document.createElement('div'); d.className = 'idmcard';
          d.innerHTML = `<div class="box eg-menu">${L.map(([b, l], i) => `<button data-i="${i}">${esc(l || b.textContent)}</button>`).join('')}<button data-cfg>⚙ 設定(文法のレベルなど)</button><button class="x">とじる</button></div>`;
          if(speech){
            const choose=speech.cloneNode(true);choose.value=speech.value;
            const settings=document.createElement('label');settings.textContent='読み上げ';settings.append(choose);
            choose.onchange=()=>{d.remove();speech.value=choose.value;speech.dispatchEvent(new Event('change'))};
            d.querySelector('.eg-menu').prepend(settings);
          }
          root.appendChild(d);
          d.onclick = e => { if (e.target === d) d.remove(); };
          d.querySelectorAll('[data-i]').forEach(x => x.onclick = () => { d.remove(); L[+x.dataset.i][0].click(); });
          d.querySelector('[data-cfg]').onclick = () => { d.remove(); go('settings'); };
          d.querySelector('.x').onclick = () => d.remove();
        };
      }
    } catch (e) { }
    // ほかの所から「練習」を指定して開いたとき(そら君などの誘い): 英ラボのトップではなく、その練習をすぐ始める
    try { const o = ctx.opts || {}; if (o.view === 'prac') { PR.mode = o.pmode || 'pv'; PR.cur = null; PR.sessN = 0; pracSess = { t0: Date.now(), play: o.play || 'eigo.prac' }; go('prac'); } else if (o.view === 'make') { opened = true; go('make'); } else if (!opened) { opened = true; go('words'); } } catch (e) { }   // 開いたら、まず「ことば」
    requestAnimationFrame(() => {
      if (ENV.mounted && ENV.ctx === ctx) drainInbox().catch(e => console.error('英ラボ受信', e));
    });   // 受信分を学習リストへ
  },
  stop() { unmountPicture(); try { if (pracSess && (PR.sessN || 0) >= 5) ENV.ctx.report('done', { play: pracSess.play, min: Math.round((Date.now() - pracSess.t0) / 6e3) / 10, words: PR.sessN, finished: true }); } catch (e) { } pracSess = null; closeStudy(); detach(); }
};
