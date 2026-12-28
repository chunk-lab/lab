/* 前置詞・副詞のコアイメージ（全アプリ共通）。形は coreimg_data.js（元のPDFから自動で作る）の1か所だけ。アプリごとに別の絵を描かない。
   41語だけ。ない言葉では何も出さない（空の文字を返す）。
   coreImg('for')            → 絵＋コアの説明（単語の意味を見せるところに、そのまま置く）
   coreImg('for', {ja:0})    → 絵だけ
   coreSvg('on', 'viewBox')  → 絵の部品だけ */
import { COREIMG } from './coreimg_data.js';
const key = w => String(w == null ? '' : w).trim().toLowerCase().replace(/^[^a-z]+|[^a-z]+$/g, '').replace(/\s+/g, ' ');
const get = w => Object.prototype.hasOwnProperty.call(COREIMG, key(w)) ? COREIMG[key(w)] : null;
export const hasCore = w => !!get(w);
export const coreSvg = (w, view = '0 0 140 78', attr = '') => { const c = get(w); return c ? `<svg viewBox="${view}" fill="none" aria-hidden="true" ${attr}>${c[0]}</svg>` : ''; };
export function coreImg(w, o = {}) {
  const c = get(w); if (!c) return '';
  return `<span class="cs-core" style="display:flex;align-items:center;justify-content:center;gap:10px;margin:6px auto;padding:6px 10px;max-width:340px;background:#fff;border:1.5px solid #cfe0f1;border-radius:12px;text-align:left;color:#20303f">${coreSvg(w, undefined, 'style="flex:0 0 122px;width:122px;height:68px;display:block"')}${o.ja === 0 ? '' : `<span style="flex:1;min-width:0;line-height:1.35"><strong style="display:block;font-size:14px;font-weight:800;color:#20303f">${c[1]}</strong>${c[2] ? `<span style="display:block;font-size:11.5px;color:#566476;font-weight:500">${c[2]}</span>` : ''}</span>`}</span>`;
}
