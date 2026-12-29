// コアイメージは、全アプリ共通の素材 series/core/coremotion.js をそのまま出すだけ。ここで絵を描かない・変えない
// 決まり: プロジェクトの「コアイメージ 共通仕様(動きつき41語)」
import WAY from './core_way.js';
// 小さい語 → 共通素材の言葉。共通素材にない語(BACK・BEHIND・AHEAD)は、図を出さない
const W = { TOGETHER: 'with', APART: 'apart from', FORWARD: 'to', THE: 'in', LIKE: 'as', BACK: '', BEHIND: '', AHEAD: '' };
export const wordOf = p => { const k = p.split(' ')[0]; return k in W ? W[k] : k.toLowerCase(); }, way = w => WAY[w];
let P = null; export const loadCore = () => P || (P = new Promise(r => { const s = document.createElement('script'); s.src = 'core.js'; s.onload = () => r(true); s.onerror = () => { P = null; s.remove(); r(false); }; document.head.appendChild(s); }));
export const move = (w, o) => w && window.__coreMove ? window.__coreMove(w, o) : '';
// いま指で動かしたばかりの語(その語の図は見たばかりなので、大きな語には添えない)
export const did = { p: '' };
// 札にのせる、小さな動く図。once=1回だけ動いて、最後の形で止まる
export const icon = (p, w = 62, once = 0) => move(wordOf(p), { once, attr: `class="ci" width="${w}" height="${Math.round(w * 78 / 140)}"` });
