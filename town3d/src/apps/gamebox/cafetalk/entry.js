import { groupList, menuStyle } from './menu.js';
// 英会話(シチュエーション練習)の入口。場面の一覧を出し、選んだ場面の台本・住人・背景だけを、その時に読む
import { play, CSS } from './play.js';
import { cafeHead, cafeKit, sceneKit } from './kits.js';
import { cafeWorld, sceneWorld } from './world.js';
const LIST = [cafeHead, ...__TALKS__];   // __TALKS__ は組み立ての時に scenes/*.txt から入る(題と絵だけ)

function open(lib, box, o) {
  let game = null, live = true, loading = false; const el = document.createElement('div'); el.className = 'ct'; box.appendChild(el);
  // カフェの記録は前からの場所(cafe)のまま。ほかの場面は sit に場面ごとに入れる
  const read = id => (id === 'cafe' ? o.store.get('cafe') : (o.store.get('sit') || {})[id]) || {}, write = (id, v) => { if (id === 'cafe') o.store.set('cafe', v); else o.store.set('sit', { ...(o.store.get('sit') || {}), [id]: v }); };
  const count = x => Math.min(x.n, Object.keys(read(x.id).done || {}).length);
  const page = {}, style = CSS + menuStyle(lib);
  function list() {
    game?.stop(); game = null; el.hidden = false;
    loading = false; el.inert = false;
    groupList(el, LIST, count, go, o, style, page, lib);
  }
  async function go(b) {
    if (loading) return;
    loading = true; el.inert = true;
    const id = b.dataset.id, t = b.querySelector('span');
    t.textContent = '準備中…';
    let W; try {
      const get = async () => { const r = await fetch(lib.base + 's/' + id + '.json?v=' + encodeURIComponent(lib.rev)); if (!r.ok) throw Error(id); return r.json(); };
      const K = id === 'cafe' ? cafeKit() : sceneKit(await get()); W = await (id === 'cafe' ? cafeWorld(lib) : sceneWorld(lib, K)); if (!live) return W.drop();
      el.hidden = true; game = play(box, W, K, { ...o, style, memo: { get: () => read(id), set: v => write(id, v) }, back: list });
    } catch (e) { console.warn(e); W?.drop(); if (!live) return; loading = el.inert = false; el.hidden = false; t.textContent = 'もう一度タップしてね'; }
  }
  list();
  return { stop() { live = false; game?.stop(); el.remove(); } };
}
window.CafeTalk = { open };
