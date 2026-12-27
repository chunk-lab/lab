// 英会話(シチュエーション練習)の入口。場面の一覧を出し、選んだ場面の台本・住人・背景だけを、その時に読む
import { play, CSS } from './play.js';
import { cafeHead, cafeKit, sceneKit } from './kits.js';
import { cafeWorld, sceneWorld } from './world.js';
const LIST = [cafeHead, ...__TALKS__];   // __TALKS__ は組み立ての時に scenes/*.txt から入る(題と絵だけ)
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function open(lib, box, o) {
  let game = null, live = true, top = 0; const el = document.createElement('div'); el.className = 'ct'; box.appendChild(el);
  // カフェの記録は前からの場所(cafe)のまま。ほかの場面は sit に場面ごとに入れる
  const read = id => (id === 'cafe' ? o.store.get('cafe') : (o.store.get('sit') || {})[id]) || {}, write = (id, v) => { if (id === 'cafe') o.store.set('cafe', v); else o.store.set('sit', { ...(o.store.get('sit') || {}), [id]: v }); };
  const count = x => Math.min(x.n, Object.keys(read(x.id).done || {}).length);
  function list() {
    game?.stop(); game = null; el.hidden = false; const cats = [...new Set(LIST.map(x => x.cat))];
    el.innerHTML = `<style>${CSS}</style><div class="cv"><h2>シチュエーション練習</h2><p>使いたい場面をえらんで、声で話してみよう。</p>${cats.map(c => `<h3 class="cat">${esc(c)}</h3><div class="tls">${LIST.filter(x => x.cat === c).map(x => { const n = count(x); return `<button class="tl${n === x.n ? ' ok' : ''}" data-id="${x.id}"><i>${x.icon}</i><span>${esc(x.title)}</span><u aria-label="${n}/${x.n}"><b style="width:${Math.round(n / x.n * 100)}%"></b></u></button>`; }).join('')}</div>`).join('')}<button class="btn sub" data-out style="margin-top:18px">おわる</button></div>`;
    const cv = el.querySelector('.cv'); cv.scrollTop = top; el.querySelector('[data-out]').onclick = () => o.exit?.();
    el.querySelectorAll('[data-id]').forEach(b => { b.onclick = () => { top = cv.scrollTop; go(b); }; });
  }
  async function go(b) {
    const id = b.dataset.id, all = el.querySelectorAll('.tl'), t = b.querySelector('span'); all.forEach(x => { x.disabled = true; }); b.classList.add('go'); t.textContent = '準備中…';
    let W; try {
      const get = async () => { const r = await fetch(lib.base + 's/' + id + '.json?v=' + encodeURIComponent(lib.rev)); if (!r.ok) throw Error(id); return r.json(); };
      const K = id === 'cafe' ? cafeKit() : sceneKit(await get()); W = await (id === 'cafe' ? cafeWorld(lib) : sceneWorld(lib, K)); if (!live) return W.drop();
      el.hidden = true; game = play(box, W, K, { ...o, memo: { get: () => read(id), set: v => write(id, v) }, back: list });
    } catch (e) { console.warn(e); W?.drop(); if (!live) return; all.forEach(x => { x.disabled = false; }); b.classList.remove('go'); t.textContent = '読み込めませんでした。もう一度押してね'; }
  }
  list();
  return { stop() { live = false; game?.stop(); el.remove(); } };
}
window.CafeTalk = { open };
