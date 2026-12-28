/* 動詞のコアイメージ 104語・109枚（前置詞の coremotion.js と同じ使い方）。
   verbMove('make')                       → くり返し動く絵（svg の文字列）
   verbMove('make', {once:1})             → 言葉が来た瞬間に1回だけ動き、最後の形で止まる
   verbMove('make', {once:1, who:'she'})  → 絵の主人公を文の主語の人に替える
   verbMove('make', {attr:'…'})           → svg に付ける大きさや class
   VERBCORE[鍵] = {label, core:コアの一言, mean:広がる意味, svg}
   前もって書き出した絵と CSS を出すだけ。毎コマの計算はしない。動きが教材なので「視差効果を減らす」がオンでも動かす。 */
import { VERBCORE, VERBDEFS } from './verbcore_data.js';
export { VERBCORE };
export const VERB_PEOPLE = ['i', 'she', 'he', 'you', 'boy', 'girl', 'mom', 'man', 'teacher', 'worker'];
// 意味で絵を分けた動詞。文の意味に合う鍵を選ぶ
export const VERB_SENSES = {
  work: { 人がはたらく: 'work', '機械・方法が動く、効く': 'work2' },
  play: { '遊ぶ・試合': 'play', 演奏: 'play2', 役を演じる: 'play3' },
  leave: { 出る: 'leave', '残す・置き忘れる': 'leave2', 'そのままにする・任せる': 'leave3' }
};
export const hasVerbCore = k => Object.prototype.hasOwnProperty.call(VERBCORE, k);
let ready = false;
function defs() { if (ready) return; ready = true; document.body.insertAdjacentHTML('afterbegin', VERBDEFS); }   // 人と物の部品。最初の1回だけ置く
// 主人公はいつも i（青い服の子）で描いてある。相手が同じ人のときは、相手を i に替えて、同じ人が2人にならないようにする
const cast = (g, h) => h === 'i' ? g : g.replaceAll('#a-i-', '#a-@-').replaceAll(`#a-${h}-`, '#a-i-').replaceAll('#a-@-', `#a-${h}-`);
export function verbMove(k, o = {}) {
  if (!hasVerbCore(k)) return '';
  defs();
  const who = VERB_PEOPLE.includes(o.who) ? o.who : 'i';
  return `<svg viewBox="0 0 140 78" fill="none" aria-hidden="true" ${o.attr || ''}><g${o.once ? ' style="--cm-n:1;--cm-t:2s"' : ''}>${cast(VERBCORE[k].svg, who)}</g></svg>`;
}
