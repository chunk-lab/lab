/* 動きつきのコアイメージ 41語（全アプリ共通の素材）。形と動きは1か所だけ（tools/coremotion.mjs の表）。アプリごとに別の動きを作らない。
   止まった図だけでよい所は coreimg.js の coreSvg / coreImg。ない言葉では空の文字を返す。
   coreMove('with')                → くり返し動く絵（1周3.4秒。前半で動き、後半は止まって見せる）
   coreMove('with', {once:1})      → 言葉を読んだ瞬間に1回だけ動き、最後の形で止まる（約0.8秒で動き終わる）
   coreMove('with', {attr:'…'})    → svg に付ける大きさや class
   前もって書き出した CSS を出すだけ。計算・画像の読み込み・毎コマの処理はない。動きそのものが教材なので、端末の「視差効果を減らす」がオンでも動く。
   1語1ファイルの画像がほしいとき: series/data/coreimg/motion/<語>.svg（空白は - 。<img> でもそのまま動く） */
import { COREMOTION } from './coremotion_data.js';
const key = w => String(w == null ? '' : w).trim().toLowerCase().replace(/^[^a-z]+|[^a-z]+$/g, '').replace(/\s+/g, ' ');
export function coreMove(w, o = {}) {
  const k = key(w); if (!Object.prototype.hasOwnProperty.call(COREMOTION, k)) return '';
  return `<svg viewBox="${o.view || '0 0 140 78'}" fill="none" aria-hidden="true" ${o.attr || ''}>${o.once ? '<g style="--cm-n:1;--cm-t:1.7s">' : '<g>'}${COREMOTION[k]}</g></svg>`;
}
