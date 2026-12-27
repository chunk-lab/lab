// 英会話(シチュエーション練習。カフェで英会話をふくむ): ここにあるのは入口だけ。本体と3Dは、開いたときに初めて読む(店番と同じ)
import { Scene, PerspectiveCamera, WebGLRenderer, HemisphereLight, DirectionalLight, MeshToonMaterial, SRGBColorSpace } from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { makeCharacter, LOOKS } from '../../../world/character.js';
import { useGlb } from '../../../world/glbchar.js';
const T = { Scene, PerspectiveCamera, WebGLRenderer, HemisphereLight, DirectionalLight, MeshToonMaterial, SRGBColorSpace };
const src = document.currentScript?.src || document.baseURI;
let base = 'cafetalk/', shop = 'shopkeep/', rev = window.__APP__?.build;
try { base = new URL(base, src).href; shop = new URL(shop, src).href; rev = rev || new URL(src).searchParams.get('v'); } catch (e) { }
rev = rev || 'cafe1';
let flight;
const load = () => window.CafeTalk ? Promise.resolve(window.CafeTalk) : flight || (flight = new Promise((ok, no) => {
  const s = document.createElement('script'); s.src = base + 'game.js?v=' + encodeURIComponent(rev);
  s.onload = () => window.CafeTalk ? ok(window.CafeTalk) : no(Error('cafetalk')); s.onerror = () => { s.remove(); no(Error('cafetalk')); }; document.head.appendChild(s);
}).catch(e => { flight = null; throw e; }));
export default {
  id: 'cafetalk', en: 1, title: 'シチュエーション練習', icon: '💬', desc: 'カフェ・旅行・友だち・仕事など36の場面で、声に出して英会話',
  start({ host, ...o }) {
    let game, live = true; const info = document.createElement('div');
    info.style.cssText = 'position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;font-weight:900;background:#fff3df;z-index:2'; host.appendChild(info);
    const open = () => { info.textContent = '💬 準備中…';
      load().then(m => { if (!live) return; info.remove(); game = m.open({ T, GLTFLoader, MeshoptDecoder, makeCharacter, LOOKS, useGlb, shop, base, rev }, host, o); })
        .catch(e => { if (!live) return; console.warn(e); info.textContent = '読み込めませんでした。通信を確認してください。'; const b = document.createElement('button'); b.className = 'btn'; b.textContent = '再読み込み'; b.onclick = open; info.appendChild(b); }); };
    open();
    return { stop() { live = false; game?.stop(); info.remove(); } };
  },
};
