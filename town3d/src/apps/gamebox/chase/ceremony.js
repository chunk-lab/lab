// タウンチェイスの結果発表: 下の順位から1人ずつ、名前と点数が出る → 3位・2位・1位が表彰台へ → 花火
import { portrait } from '../../../ui/portraits.js';
const num = n => Math.round(n).toLocaleString();
export function ceremony({ ui, view, snd, list, my, won, title, heard, notes, again, leave, replay }) {
  const n = list.length, top = list.slice(0, 3), shown = [], d = document.createElement('div'); let t = 0, done = false;
  d.className = 'cere' + (n > 8 ? ' many' : ''); ui.replaceChildren(d); view.cast(top);
  d.innerHTML = `<div class="rays"></div><div class="flashin"></div><div class="ctitle"><b>${title}</b><span>${notes.map(x => `<i>${x}</i>`).join('')}</span></div><div class="call"></div>
   <div class="table"><div class="rows">${list.map((p, i) => `<div class="line ${p.me ? 'mine' : ''} r${i + 1}" data-r="${i}"><em>${i + 1}</em>${p.key ? `<img src="${portrait(p.key)}" alt="">` : '<u>🕶️</u>'}<b></b><small>${p.state}</small><strong>0</strong></div>`).join('')}</div>
   <div class="foot"><button class="words">聞こえた英語</button><button class="leave">終了</button><button class="go again">もう一度</button></div></div><div class="paperfall"></div>`;
  const line = i => d.querySelector(`[data-r="${i}"]`); list.forEach((p, i) => { line(i).querySelector('b').textContent = p.name; });
  // 台本: [時刻, すること]。前もって並べておき、順に実行するだけ
  const script = [[0, () => { snd.tv('big'); snd.tv('cheer', .8); snd.call('results'); }], [1.1, () => snd.tv('roll', .55)]]; let at = 1.5;
  for (let i = n - 1; i >= Math.min(3, n); i--) { const k = i; script.push([at, () => row(k)]); at += .42; }
  for (const [i, voice] of [[2, 'third'], [1, 'second']]) if (top[i]) { const k = i; script.push([at + .35, () => { row(k); place(k); snd.tv('crash', .6); snd.call(voice); big(`${k + 1}<sup>${k === 2 ? 'rd' : 'nd'}</sup>`, list[k].name); }]); at += 1.6; }
  script.push([at + .3, () => { snd.tv('roll', 1); snd.call('winner'); big('WINNER', '？？？', 'wait'); }]); at += 2.6;
  script.push([at, () => { row(0); place(0); snd.tv('fan'); snd.tv('cheer'); big('1<sup>st</sup>', list[0].name, 'gold'); fall(); boom(); }]);
  for (let k = 1; k < 7; k++) script.push([at + k * .55, boom]);
  script.push([at + 2.6, end]);
  function boom() { const k = Math.random() * 7 - 3.5; view.boom(k, 17 + Math.random() * 2, [0xffd84d, 0xff5a8a, 0x5bf9d4, 0x8ab4ff][Math.floor(Math.random() * 4)], 4.5 + Math.random() * 2); if (Math.random() < .5) snd.tv('slam', .4, 1.3); }
  function place(i) { shown[i] = t; view.boom([0, -1.55, 1.55][i], 21, [0xffd84d, 0xcfe4ff, 0xffa060][i], 2.6); }
  function row(i, quick) { const o = line(i); if (o.classList.contains('shown')) return; o.classList.add('shown'); const p = list[i], s = o.querySelector('strong'); if (quick) { s.textContent = num(p.pts); return; } snd.tv('slam', i > 2 ? .55 : .9, 1 + (n - i) * .04); p.from = t; }
  function big(a, b, cls = '') { const o = d.querySelector('.call'); o.className = 'call ' + cls; o.innerHTML = `<b>${a}</b><span></span>`; o.lastChild.textContent = b; o.style.animation = 'none'; o.offsetWidth; o.style.animation = ''; }
  function fall() { const o = d.querySelector('.paperfall'); o.innerHTML = Array.from({ length: 60 }, (_, i) => `<i style="left:${(i * 37) % 100}%;background:${['#ffd84d', '#ff3d6e', '#4df2ff', '#fff', '#7dff9a'][i % 5]};animation-delay:${(i % 13) * .12}s;animation-duration:${2.2 + (i % 7) * .25}s"></i>`).join(''); }
  function end() { if (done) return; done = true; const r = list.indexOf(my); list.forEach((_, i) => row(i, true)); top.forEach((_, i) => { shown[i] ??= t; }); big(`${r + 1}<sup>${['st', 'nd', 'rd'][r] || 'th'}</sup>`, r === 0 ? 'あなたが1位！' : `あなたは ${r + 1}位`, r === 0 ? 'gold mineend' : 'mineend'); line(r).classList.add('glow'); d.classList.add('over'); snd.tv(r < 3 ? 'spark' : 'whoosh'); }
  d.addEventListener('click', e => { if (!done && t > .6 && !e.target.closest('button')) { script.length = 0; if (!shown[0]) { shown.length = 0; fall(); snd.tv('fan'); snd.tv('cheer', .8); } end(); } });
  d.querySelector('.again').onclick = again; d.querySelector('.leave').onclick = leave;
  d.querySelector('.words').onclick = () => { const o = document.createElement('div'); o.className = 'shade'; o.innerHTML = `<div class="sheetx"><h2>聞こえた英語</h2><p class="note">押すと、もう一度聞けます</p><div class="heard">${heard.map((h, i) => `<button data-h="${i}">${h.en}<br><small>${h.ja}</small></button>`).join('') || '<p>今回はありません</p>'}</div><button class="go wide shut">閉じる</button></div>`; d.append(o); o.onclick = e => { const b = e.target.closest('[data-h]'); if (b) replay(heard[+b.dataset.h]); if (e.target.closest('.shut')) o.remove(); }; };
  return { frame(dt) { t += dt; while (script.length && script[0][0] <= t) script.shift()[1](); for (let i = 0; i < n; i++) { const p = list[i]; if (p.from == null) continue; const k = Math.min(1, (t - p.from) / .55); line(i).querySelector('strong').textContent = num(p.pts * (1 - (1 - k) ** 3)); if (k === 1) p.from = null; } view.podium(t, dt, shown); } };
}
