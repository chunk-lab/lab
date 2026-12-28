/* 前置詞・副詞のコアイメージ（全アプリ共通）。形は coreimg_data.js（元のPDFから自動で作る）の1か所だけ。アプリごとに別の絵を描かない。
   41語だけ。ない言葉では何も出さない（空の文字を返す）。
   coreImg('for')            → 動く絵＋コアの説明（単語の意味を見せるところに、そのまま置く）
   coreImg('for', {ja:0})    → 動く絵だけ
   coreSvg('on', 'viewBox')  → 止まった絵だけ（小さな印など） */
import { verbKey,verbCard } from './verbView.js';
import { COREIMG } from './coreimg_data.js';
import { coreMove } from './coremotion.js';
const key = w => String(w == null ? '' : w).trim().toLowerCase().replace(/^[^a-z]+|[^a-z]+$/g, '').replace(/\s+/g, ' ');
const get = w => Object.prototype.hasOwnProperty.call(COREIMG, key(w)) ? COREIMG[key(w)] : null;
export const hasCore = w => !!get(w) || !!verbKey(key(w));
export const coreSvg = (w, view = '0 0 140 78', attr = '') => { const c = get(w); return c ? `<svg viewBox="${view}" fill="none" aria-hidden="true" ${attr}>${c[0]}</svg>` : ''; };
/* 単語の意味を見せる所に置く、動く図＋説明。for だけは2つの形（自分から広げる／広がった先に自分がいる）を並べる */
const row = (k, ja) => { const c = COREIMG[k];
  return `<span style="display:flex;align-items:center;justify-content:center;gap:10px">${coreMove(k, { attr: 'style="flex:0 0 122px;width:122px;height:68px;display:block"' })}${ja === 0 ? '' : `<span style="flex:1;min-width:0;line-height:1.35"><strong style="display:block;font-size:14px;font-weight:800;color:#20303f">${c[1]}</strong>${c[2] ? `<span style="display:block;font-size:11.5px;color:#566476;font-weight:500">${c[2]}</span>` : ''}</span>`}</span>` };
export function coreImg(w, o = {}) {
  if (!get(w)) return verbCard(verbKey(key(w)),o);
  const k = key(w);
  return `<span class="cs-core" style="display:block;margin:6px auto;padding:6px 10px;max-width:340px;background:#fff;border:1.5px solid #cfe0f1;border-radius:12px;text-align:left;color:#20303f">${(k === 'for' ? ['for', 'for me'] : [k]).map(x => row(x, o.ja)).join('')}</span>`;
}
