// 設定: 音楽の大きさ(5だんかい。はじめは3=声が聞こえる大きさ)と、オン・オフ。題名の「設定」と、途中のメニューで同じ物を使う
import { save, keep } from './main.js'; import { audio, sfx } from './sound.js'; import { el } from './fx.js';
const val = () => ({ n: save.mus || 3, on: !save.musOff });
export const musApply = () => { const { n, on } = val(); audio.music(on ? n / 5 : 0); };
export const musRow = () => `<div class="mus"><div><b>音楽</b><button class="sw" role="switch" aria-label="音楽 オン・オフ"><i></i><span></span></button></div><div class="lvs">${[1, 2, 3, 4, 5].map(i => `<button data-v="${i}" aria-label="音楽の大きさ ${i}"></button>`).join('')}</div></div>`;
export function musBind(d) {
  const r = d.querySelector('.mus'), draw = () => { const { n, on } = val(); r.classList.toggle('off', !on); r.querySelector('.sw').setAttribute('aria-checked', on); r.querySelector('.sw span').textContent = on ? 'オン' : 'オフ'; r.querySelectorAll('.lvs button').forEach((b, i) => b.classList.toggle('on', i < n)); };
  r.onclick = e => { e.stopPropagation(); const b = e.target.closest('button'); if (!b) return; audio.unlock(); if (b.dataset.v) { save.mus = +b.dataset.v; save.musOff = 0; } else save.musOff = save.musOff ? 0 : 1; keep(); musApply(); draw(); audio.beating || audio.hush(false); sfx.tap(); };   // 変えたら、その場で曲を鳴らして確かめられる(音ゲーの途中は、曲が進んでしまうので鳴らさない)
  draw();
}
export function settings() { const d = el('menu set', `<div><h3>設定</h3>${musRow()}<button class="btn" data-k="ok">とじる</button></div>`), off = () => { sfx.tap(); d.remove(); }; musBind(d); d.onclick = e => { if (e.target === d || e.target.closest('[data-k]')) off(); }; }
