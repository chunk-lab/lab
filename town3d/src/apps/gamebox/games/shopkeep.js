// 英語で店番: ここ(町のプログラム)にあるのは入口だけ。ゲーム本体・英文・3Dモデルは、「はじめる」を押したときに初めて読む
import { Scene, PerspectiveCamera, WebGLRenderer, HemisphereLight, DirectionalLight, Color, Group, Mesh, CircleGeometry, RingGeometry, MeshBasicMaterial, MeshToonMaterial, MeshStandardMaterial, PlaneGeometry, SRGBColorSpace } from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { mount } from './arcade/stage.js';
import { makeCharacter, LOOKS } from '../../../world/character.js';
import { useGlb } from '../../../world/glbchar.js';
import { ITEM, prepareFurniture } from '../../../game/furniture.js';
import { sceneryUrl, bldVersions, bldFile } from '../../../world/bldglb.js';
const T = { Scene, PerspectiveCamera, WebGLRenderer, HemisphereLight, DirectionalLight, Color, Group, Mesh, CircleGeometry, RingGeometry, MeshBasicMaterial, MeshToonMaterial, MeshStandardMaterial, PlaneGeometry, SRGBColorSpace };
const src = document.currentScript?.src || document.baseURI;
let base = 'shopkeep/', rev = window.__APP__?.build;
try { base = new URL(base, src).href; rev = rev || new URL(src).searchParams.get('v'); } catch (e) { }
rev = rev || 'shop1';
let flight;
const load = () => window.ShopKeep ? Promise.resolve(window.ShopKeep) : flight || (flight = new Promise((ok, no) => {
  const s = document.createElement('script'); s.src = base + 'game.js?v=' + encodeURIComponent(rev);
  s.onload = () => window.ShopKeep ? ok(window.ShopKeep) : no(Error('お店の準備に失敗しました')); s.onerror = () => { s.remove(); no(Error('お店を読み込めませんでした')); };
  document.head.appendChild(s);
}).catch(e => { flight = null; throw e; }));
export default {
  id: 'shopkeep', en: 1, no2p: true, title: 'えいごで店番', icon: '🧁', desc: '注文を聞いて、その通りに動け！',
  rule: 'お客さんの英語を聞いて、品物をタップ → 置く場所をタップ(指でドラッグでもOK)。英語を聞きながら先に動くほど高得点。60秒の売り上げ勝負！',
  options: [
    { key: 'lv', label: '注文のむずかしさ', choices: [[1, 'やさしい'], [2, 'ふつう'], [3, 'むずかしい']], def: 1 },
    { key: 'sub', label: '英語の文字', choices: [[1, '聞こえたら出す'], [0, '出さない']], def: 1 },
    { key: 'sp', label: '話す速さ', choices: [[0.75, 'ゆっくり'], [0.95, 'ふつう'], [1.15, 'はやい']], def: 0.95 },
  ],
  start(host) {
    let game, live = true; const info = document.createElement('div');
    info.style.cssText = 'position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;font-weight:900;background:#fff3df;z-index:2';
    host.box.appendChild(info);
    const open = () => {
      info.textContent = '🧁 開店の準備中…';
      Promise.all([load(), prepareFurniture()]).then(([lib]) => lib.prepare({ T, GLTFLoader, MeshoptDecoder, makeCharacter, LOOKS, useGlb, mount, base, rev, ITEM, wild: () => bldVersions().then(v => sceneryUrl(bldFile('wildlife.glb', v))) }, host)).then(ready => { if (!live) { ready.drop(); return; } info.remove(); game = ready.play(); })
        .catch(e => { if (!live) return; console.warn(e); info.textContent = 'お店を読み込めませんでした。通信を確認してください。'; const b = document.createElement('button'); b.className = 'btn'; b.textContent = '再読み込み'; b.onclick = open; info.appendChild(b); });
    };
    open();
    return { stop() { live = false; game?.stop(); info.remove(); } };
  },
};
