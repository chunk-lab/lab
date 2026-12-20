// 「ことば」の画面(英ラボを開いたら、まずここ)
//  単語集:例文のある3,895語を、段階(3つ)→ 20語のセット → 語 の順にたどる。語をタップ → 例文が「つくる」に入る。
//         「つくる」で完成させた語に ✓ が付く(DB.excDone)。いちばん上の「つぎ」は、まだ ✓ のない最初の語。
//  自分 :さがした・登録した言葉と、保存した文。
//  並びは core/dict/exc/index.js(pack.py が作る。見出し語の順だけ)。開いたときに1回だけ読む。
import { ENV } from './env.js';
import { DB, refreshLex, save, toast } from './common.js';
import { APP, VIEWS, esc, go } from './play.js';
import { playExc, loadPlay, openTry, runTry } from './playsent.js';

const SET_N = 20, STAGE = ['段階1', '段階2', '段階3'];
const W = { tab: 'list', open: {}, idx: null };
let idxP = null;
const loadIdx = () => idxP || (idxP = new Promise((ok, ng) => { const s = document.createElement('script'); s.src = ENV.core.base + 'core/dict/exc/index.js'; s.onload = () => ok(window.__csExcIdx || []); s.onerror = () => { idxP = null; ng(new Error('index')); }; document.head.appendChild(s); }));
const done = h => !!(DB.excDone && DB.excDone[h]);
const sets = list => { const o = []; for (let i = 0; i < list.length; i += SET_N) o.push(list.slice(i, i + SET_N)); return o; };
function nextWord(idx) { for (let s = 0; s < idx.length; s++) for (let i = 0; i < idx[s].length; i++) if (!done(idx[s][i])) return { s, set: Math.floor(i / SET_N), h: idx[s][i] }; return null; }

// 語の例文を「つくる」に入れる(AIなし)
async function playWord(h, btn) {
  if (btn) btn.disabled = true;
  try {
    const e = await ENV.core.useit.excOf(h);
    if (!e) { toast('この語の例文が見つかりませんでした'); return; }
    loadPlay(playExc({ en: e.en, ja: e.ja, exc: e }));
    APP.excHead = h;   // 完成させたら ✓
    toast(`「${h}」の例文です。言葉を入れかえて遊んで、「完成」で ✓`);
  } catch (er) { console.error(er); toast('読みこめませんでした'); } finally { if (btn) btn.disabled = false; }
}

function listHTML(idx) {
  const nx = nextWord(idx);
  if (nx && W.open['s' + nx.s] === undefined) { W.open['s' + nx.s] = true; W.open[nx.s + '-' + nx.set] = true; }   // はじめは「つぎ」のある所を開いておく
  let h = nx ? `<button class="wd-next" data-w="${esc(nx.h)}"><small>つぎ ▶ ${STAGE[nx.s]}・セット${nx.set + 1}</small><b>${esc(nx.h)}</b><small>タップして例文を組み立てる</small></button>` : `<p class="note">🎉 単語集の語を、ぜんぶ完成させました</p>`;
  idx.forEach((list, s) => {
    const n = list.filter(done).length, op = W.open['s' + s];
    h += `<div class="wd-stage"><button class="wd-sh" data-st="${s}">${op ? '▼' : '▶'} ${STAGE[s]}<span>${n} / ${list.length}語</span></button>`;
    if (op) sets(list).forEach((ws, k) => {
      const m = ws.filter(done).length, o2 = W.open[s + '-' + k];
      h += `<button class="wd-set${m === ws.length ? ' full' : ''}" data-set="${s}-${k}">${o2 ? '▼' : '▶'} セット${k + 1}<span><i style="width:${Math.round(m / ws.length * 100)}%"></i></span><em>${m}/${ws.length}</em></button>`;
      if (o2) h += `<div class="wd-ws">${ws.map(w => `<button class="wd-w${done(w) ? ' ok' : ''}" data-w="${esc(w)}">${done(w) ? '✓ ' : ''}${esc(w)}</button>`).join('')}</div>`;
    });
    h += '</div>';
  });
  return h;
}

function mineHTML() {
  const items = DB.sets.filter(s => !s.auto).flatMap(s => s.items.map(it => ({ s, it }))).reverse(), memo = DB.memo || [];
  const row = (l, a, b) => `<div class="wd-row"><button class="wd-rl" ${a}>${l}</button><button class="wd-x" ${b} aria-label="消す">×</button></div>`;
  return `<h3>さがした・登録した言葉 <small class="note">${items.length}</small></h3>
    ${items.length ? items.map(({ s, it }) => row(`▶ ${esc((it.en + (it.tail ? ' ' + it.tail : '')).trim())} <small>${esc(it.ja || '')}</small>`, `data-it="${s.id}|${it.id}"`, `data-di="${s.id}|${it.id}"`)).join('') : '<p class="note">まだありません。🔍 でさがすと、ここに入ります。</p>'}
    <button class="chip" data-reg>＋ ことばを登録する</button>
    <h3>保存した文 <small class="note">${memo.length}</small></h3>
    ${memo.length ? memo.map((p, i) => row(`▶ ${esc(p.en)}<small>${esc(p.ja || '')}</small>`, `data-m="${i}"`, `data-dm="${i}"`)).join('') : '<p class="note">まだありません。「つくる」の ☆保存 で入ります。</p>'}`;
}

export async function renderWords() {
  const R = ENV.root && ENV.root.querySelector('#words'); if (!R) return;
  const top = `<div class="wd-top"><h2>ことば</h2><button class="ib" data-find aria-label="さがす">🔍</button><button class="ib" data-cfg aria-label="設定">⚙️</button></div>
    <div class="seg wd-tab"><button class="${W.tab === 'list' ? 'on' : ''}" data-tab="list">単語集</button><button class="${W.tab === 'mine' ? 'on' : ''}" data-tab="mine">自分</button></div>`;
  let body = '';
  if (W.tab === 'list') { try { W.idx = W.idx || await loadIdx(); body = listHTML(W.idx); } catch (e) { body = '<p class="note">単語集を読みこめませんでした。通信を確かめてね。</p>'; } }
  else body = mineHTML();
  const sc = R.scrollTop; R.innerHTML = top + `<div class="wd-body">${body}</div>`; R.scrollTop = sc;
  R.querySelector('[data-find]').onclick = () => openTry();
  R.querySelector('[data-cfg]').onclick = () => go('settings');
  R.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { W.tab = b.dataset.tab; renderWords(); });
  R.querySelectorAll('[data-st]').forEach(b => b.onclick = () => { const k = 's' + b.dataset.st; W.open[k] = !W.open[k]; renderWords(); });
  R.querySelectorAll('[data-set]').forEach(b => b.onclick = () => { const k = b.dataset.set; W.open[k] = !W.open[k]; renderWords(); });
  R.querySelectorAll('[data-w]').forEach(b => b.onclick = () => playWord(b.dataset.w, b));
  R.querySelector('[data-reg]')?.addEventListener('click', () => go('reg'));
  R.querySelectorAll('[data-it]').forEach(b => b.onclick = async () => {
    const [sid, iid] = b.dataset.it.split('|'), st = DB.sets.find(x => x.id === sid), it = st && st.items.find(i => i.id === iid); if (!it) return;
    const en = (it.en + (it.tail ? ' ' + it.tail : '')).trim(), e = await ENV.core.useit.excOf(en.toLowerCase()).catch(() => null);
    if (e) { loadPlay(playExc({ en: e.en, ja: e.ja, exc: e })); return; }
    b.disabled = true; try { const p = await runTry({ en, ja: it.ja, kind: it.kind }); if (p) loadPlay(p); } catch (er) { toast(String(er && er.message || er).slice(0, 60)); } b.disabled = false;
  });
  R.querySelectorAll('[data-di]').forEach(b => b.onclick = () => { const [sid, iid] = b.dataset.di.split('|'), st = DB.sets.find(x => x.id === sid); if (st) { st.items = st.items.filter(i => i.id !== iid); save(); refreshLex(); renderWords(); } });
  R.querySelectorAll('[data-m]').forEach(b => b.onclick = () => loadPlay(DB.memo[+b.dataset.m]));
  R.querySelectorAll('[data-dm]').forEach(b => b.onclick = () => { DB.memo.splice(+b.dataset.dm, 1); save(); renderWords(); });
}
VIEWS.words = renderWords;
