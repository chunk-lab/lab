// 遊ぶ前の「vs画面」(全ゲーム共通)。左=こっち(自分のチーム)・右=あっち(相手)。席は合わせて最大 max。
//   空いた席(＋)をタップ → CPU(住人)・ゴースト(記録)・友だち・さがす(人を名前で)から誘う
//   入っている席をタップ → あっちへ/こっちへ移動・入れかえ・(CPUは)人や強さを変える・外す。始まる前なら何度でも動かせる
//   席が全部うまったら「これでいいですか?」
//   友だち・さがすは、人どうしの通信ができたら使う(canNet)。いまは「通信ができたら使えます」と出す
//   onStart(slots, opts): slots = [{ kind:'me'|'cpu'|'ghost'|'net', who, name, level, team }]
//     team: こっち=1・あっち=0(雪合戦の色: 青・赤)。ばらばら戦(ffa)のときは全員 null
const LEVELS = [['easy', 'よわい'], ['normal', 'ふつう'], ['hard', 'つよい']];

export function openLobby({ root, title, sub = '', max = 4, sideMax = 3, min = 2, ffa = false, ghosts = [], cpus = [], canNet = false, slots: init, ranking = null, validate = null, options = [], onStart, onCancel }) {
  const el = document.createElement('div'); el.className = 'lb-wrap';
  if (!document.getElementById('lb-css2')) {
    const c = document.createElement('style'); c.id = 'lb-css2';
    c.textContent = `.lb-wrap{position:absolute;inset:0;z-index:40;background:#2a1f3a99;display:flex;align-items:center;justify-content:center;padding:10px;font-family:inherit}
.lb{background:#fff;border-radius:18px;width:min(440px,100%);max-height:100%;overflow:auto;padding:12px;color:#5a4a6b;box-shadow:0 8px 30px #0005;position:relative}
.lb h3{margin:0 0 2px;font-size:17px}.lb .sub{font-size:12px;color:#8d7f9e;margin-bottom:8px}
.lb-vs{display:grid;grid-template-columns:1fr auto 1fr;gap:6px;align-items:stretch}
.lb-side{border-radius:14px;padding:6px;display:flex;flex-direction:column;gap:6px}.lb-side.s0{background:#e6f0ff}.lb-side.s1{background:#ffe6ec}.lb-side.ffa{background:#f3eefa}
.lb-side b.h{font-size:12px;text-align:center}.lb-vs .v{align-self:center;font-weight:900;font-size:22px;color:#7a5cc7}
.lb button{border:0;border-radius:12px;padding:8px 10px;font:inherit;font-size:13px;font-weight:800;background:#fff;color:#5a4a6b;box-shadow:0 1px 3px #0002}
.lb .seat{min-height:46px;text-align:left}.lb .seat small{display:block;font-size:11px;color:#8d7f9e;font-weight:700}
.lb .seat.add{background:#ffffff99;border:2px dashed #c9b8e8;box-shadow:none;text-align:center;color:#9a88b8}
.lb .seat.me{background:#7a5cc7;color:#fff}.lb .seat.me small{color:#e9e0ff}
.lb .go{width:100%;margin-top:8px;padding:12px;font-size:16px;background:#ff8fb8;color:#fff}
.lb .ft{display:flex;gap:6px;margin-top:6px}.lb .ft button{flex:1;background:#eee6f7}
.lb .note{font-size:11px;color:#8d7f9e;margin-top:6px;min-height:14px}
.lb .pop{position:absolute;inset:0;background:#fffffff5;border-radius:18px;padding:14px;display:flex;flex-direction:column;gap:6px;overflow:auto}
.lb .pop h4{margin:0 0 4px;font-size:15px}.lb .pop .row{display:flex;flex-wrap:wrap;gap:6px}
.lb .pop button.on{background:#7a5cc7;color:#fff}
.lb table{width:100%;font-size:13px;border-collapse:collapse}.lb td{padding:3px 4px;border-bottom:1px solid #eee}`;
    document.head.appendChild(c);
  }
  // 席: { kind, who, level, side: 0=こっち / 1=あっち }。init は team(自分と同じ=こっち)か side で受けとる
  const meT = (init || []).find(s => s.kind === 'me')?.team;
  const S = (init || [{ kind: 'me' }]).filter(s => s.kind && s.kind !== 'none').map(s => ({ level: 'normal', ...s, side: s.side ?? (s.kind === 'me' ? 0 : s.team != null && s.team === meT ? 0 : 1) }));
  if (!S.some(s => s.kind === 'me')) S.unshift({ kind: 'me', side: 0 });
  const O = Object.fromEntries(options.map(o => [o.key, !!o.on])); let free = false, showRank = false, pop = null, note = '';
  const nameOf = s => s.kind === 'me' ? 'あなた' : s.kind === 'cpu' ? (cpus.find(c => c.id === s.who)?.name || 'CPU') : s.kind === 'ghost' ? '👻 ' + (ghosts.find(g => g.id === s.who)?.name || '記録') : s.name || '';
  const subOf = s => s.kind === 'me' ? '' : s.kind === 'cpu' ? `CPU・${LEVELS.find(l => l[0] === s.level)[1]}` : s.kind === 'ghost' ? '記録といっしょに' : '友だち';
  const used = kind => new Set(S.filter(s => s.kind === kind).map(s => s.who));
  function render() {
    const side = k => { const L = S.map((s, i) => [s, i]).filter(([s]) => s.side === k);
      return `<div class="lb-side ${free ? 'ffa' : 's' + k}"><b class="h">${free ? (k ? '' : 'みんな敵') : k ? 'あっち(相手)' : 'こっち(なかま)'}</b>${L.map(([s, i]) => `<button class="seat ${s.kind === 'me' ? 'me' : ''}" data-s="${i}">${nameOf(s)}<small>${subOf(s)}</small></button>`).join('')}${S.length < max && L.length < sideMax ? `<button class="seat add" data-add="${k}">＋ 誘う</button>` : ''}</div>`; };
    const rk = showRank && ranking ? `<table>${ranking().map((r, i) => `<tr><td>${i + 1}</td><td>${r.name}</td><td style="text-align:right"><b>${r.label ?? r.score}</b></td></tr>`).join('') || '<tr><td>まだ記録がないよ</td></tr>'}</table>` : '';
    el.innerHTML = `<div class="lb"><h3>${title}</h3><div class="sub">${sub}</div>
      ${showRank ? rk : `<div class="lb-vs">${side(0)}<div class="v">vs</div>${side(1)}</div>
      ${ffa ? `<button data-a="ffa" style="width:100%;margin-top:6px;text-align:left">${free ? '✅' : '⬜'} ばらばら戦(チームなし・みんな敵)</button>` : ''}
      ${options.map(o => `<button data-a="opt" data-k="${o.key}" style="width:100%;margin-top:6px;text-align:left">${O[o.key] ? '✅' : '⬜'} ${o.label}</button>`).join('')}
      <button class="go" data-a="go">▶ スタート</button>`}
      <div class="ft">${ranking ? `<button data-a="rank">${showRank ? '◀ 席にもどる' : '🏆 ランキング'}</button>` : ''}<button data-a="no">やめる</button></div>
      <div class="note" style="color:#e0457b">${note}</div>${pop || ''}</div>`;
  }
  const openPop = html => { pop = `<div class="pop">${html}<button data-a="popx" style="margin-top:6px">← もどる</button></div>`; render(); };
  const close = t => { pop = null; note = t || ''; render(); };
  function addMenu(k) {
    const cs = cpus.filter(c => !used('cpu').has(c.id)), gs = ghosts.filter(g => !used('ghost').has(g.id));
    openPop(`<h4>${k ? 'あっち(相手)' : 'こっち(なかま)'}に誘う</h4>
      <div class="row">${cs.length ? `<button data-a="pick" data-t="cpu" data-k="${k}">🤖 CPU(住人)</button>` : ''}${gs.length ? `<button data-a="pick" data-t="ghost" data-k="${k}">👻 記録(ゴースト)</button>` : ''}
      <button data-a="net" data-t="friend">👥 友だち</button><button data-a="net" data-t="search">🔍 さがす</button></div>`);
  }
  function pickList(t, k, seat) {
    const L = t === 'cpu' ? cpus.filter(c => !used('cpu').has(c.id) || (seat != null && S[seat].who === c.id)) : ghosts.filter(g => !used('ghost').has(g.id) || (seat != null && S[seat].who === g.id));
    openPop(`<h4>${t === 'cpu' ? 'だれを誘う?' : 'どの記録といっしょに?'}</h4><div class="row">${L.map(c => `<button data-a="who" data-t="${t}" data-k="${k}" data-w="${c.id}" ${seat != null ? `data-s="${seat}"` : ''}>${c.name}</button>`).join('')}</div>`);
  }
  function seatMenu(i) {
    const s = S[i];
    if (s.kind === 'me') { close(S.length > 1 ? 'ほかの人の席をタップすると、移動や入れかえができるよ' : '＋ から誘ってね'); return; }
    openPop(`<h4>${nameOf(s)}</h4><div class="row">
      ${!free ? `<button data-a="move" data-s="${i}">${s.side ? '← こっち(なかま)へ' : 'あっち(相手)へ →'}</button>` : ''}
      ${!free ? S.map((q, j) => j !== i && q.side !== s.side && q.kind !== 'me' ? `<button data-a="swap" data-s="${i}" data-j="${j}">⇄ ${nameOf(q)}と入れかえ</button>` : '').join('') : ''}
      ${s.kind === 'cpu' ? `<button data-a="chg" data-s="${i}">👤 人を変える</button>${LEVELS.map(([l, n]) => `<button class="${s.level === l ? 'on' : ''}" data-a="lv" data-s="${i}" data-l="${l}">${n}</button>`).join('')}` : ''}
      <button data-a="rm" data-s="${i}">✖ 外す</button></div>`);
  }
  function finish() {
    const out = S.map(s => ({ ...s, name: nameOf(s).replace('👻 ', ''), team: free ? null : s.side ? 0 : 1 }));
    { const m = validate && validate(out); if (m) { close(m); return; } }
    if (out.length < min) { close(`${min}人以上で遊んでね(＋から誘えるよ)`); return; }
    el.remove(); onStart(out, O);
  }
  function confirmFull() { openPop(`<h4>席が全部うまったよ</h4><div style="font-weight:800;margin:6px 0">${free ? S.map(nameOf).join('・') : [0, 1].map(k => S.filter(s => s.side === k).map(nameOf).join('・')).join('　vs　')}</div><div>これでいいですか?</div><div class="row" style="margin-top:8px"><button class="on" data-a="go">はい、始める!</button></div>`); }
  el.addEventListener('pointerdown', e => e.stopPropagation());
  el.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const a = b.dataset.a, i = b.dataset.s != null ? +b.dataset.s : null;
    if (b.dataset.add != null) { addMenu(+b.dataset.add); return; }
    if (a == null && i != null) { seatMenu(i); return; }
    if (a === 'popx') { close(); return; }
    if (a === 'pick') { pickList(b.dataset.t, +b.dataset.k, null); return; }
    if (a === 'net') { close(canNet ? '' : `「${b.dataset.t === 'friend' ? '友だち' : 'さがす'}」は、通信ができたら使えます`); return; }
    if (a === 'who') { if (i != null) S[i].who = b.dataset.w; else S.push({ kind: b.dataset.t, who: b.dataset.w, level: 'normal', side: +b.dataset.k }); close(); if (S.length >= max) confirmFull(); return; }
    if (a === 'chg') { pickList('cpu', S[i].side, i); return; }
    if (a === 'lv') { S[i].level = b.dataset.l; seatMenu(i); return; }
    if (a === 'move') { const s = S[i], to = s.side ? 0 : 1; if (S.filter(q => q.side === to).length >= sideMax) { close('そっちの席はいっぱいだよ'); return; } s.side = to; close(); return; }
    if (a === 'swap') { const j = +b.dataset.j, t = S[i].side; S[i].side = S[j].side; S[j].side = t; close(); return; }
    if (a === 'rm') { S.splice(i, 1); close(); return; }
    if (a === 'ffa') { free = !free; render(); return; }
    if (a === 'opt') { O[b.dataset.k] = !O[b.dataset.k]; render(); return; }
    if (a === 'rank') { showRank = !showRank; render(); return; }
    if (a === 'no') { el.remove(); onCancel?.(); return; }
    if (a === 'go') { finish(); return; }
  });
  render(); root.appendChild(el);
  return { close: () => el.remove() };
}
