// 遊ぶ前の準備画面(全ゲーム共通)。席は最大4つ。席ごとに「自分・CPU・ゴースト・人(通信)・空き」と、チーム(赤・青・なし)をえらぶ。
//   通信がまだ無いので「人」は選べない(あとで canNet を true にして、相手の名前を入れるだけで使えるようにしてある)。
//   onStart(slots): slots = [{ kind:'me'|'cpu'|'ghost'|'net', who, name, level, team }](空きは入らない)
const KINDS = [['me', '自分'], ['cpu', 'CPU'], ['ghost', 'ゴースト'], ['net', '人(通信)'], ['none', '空き']];
const LEVELS = [['easy', 'よわい'], ['normal', 'ふつう'], ['hard', 'つよい']];
const TEAMS = [[null, 'なし'], [0, '赤'], [1, '青']];

export function openLobby({ root, title, sub = '', max = 4, min = 1, teams = true, ghosts = [], cpus = [], canNet = false, slots: init, ranking = null, validate = null, options = [], onStart, onCancel }) {
  const el = document.createElement('div'); el.className = 'lb-wrap';
  if (!document.getElementById('lb-css')) {
    const c = document.createElement('style'); c.id = 'lb-css';
    c.textContent = `.lb-wrap{position:absolute;inset:0;z-index:40;background:#2a1f3a99;display:flex;align-items:center;justify-content:center;padding:12px;font-family:inherit}
.lb{background:#fff;border-radius:18px;width:min(420px,100%);max-height:100%;overflow:auto;padding:12px;color:#5a4a6b;box-shadow:0 8px 30px #0005}
.lb h3{margin:0 0 2px;font-size:17px}.lb .sub{font-size:12px;color:#8d7f9e;margin-bottom:8px}
.lb-row{display:grid;grid-template-columns:22px 1fr;gap:6px;align-items:center;background:#f6f0fb;border-radius:12px;padding:7px;margin-bottom:6px}
.lb-row.off{opacity:.55}.lb-no{font-weight:900;text-align:center}
.lb-bs{display:flex;flex-wrap:wrap;gap:5px}
.lb button{border:0;border-radius:999px;padding:7px 11px;font:inherit;font-size:13px;font-weight:800;background:#e9def5;color:#5a4a6b}
.lb button.k{background:#7a5cc7;color:#fff}.lb button.t0{background:#ff7a8a;color:#fff}.lb button.t1{background:#5aa0ff;color:#fff}
.lb button:disabled{opacity:.45}
.lb .go{width:100%;margin-top:6px;padding:12px;font-size:16px;background:#ff8fb8;color:#fff}
.lb .ft{display:flex;gap:6px;margin-top:6px}.lb .ft button{flex:1}
.lb .note{font-size:11px;color:#8d7f9e;margin-top:6px}
.lb table{width:100%;font-size:13px;border-collapse:collapse}.lb td{padding:3px 4px;border-bottom:1px solid #eee}`;
    document.head.appendChild(c);
  }
  // 席: さいしょは 1番=自分、ほかは空き
  const S = (init || [{ kind: 'me' }]).map(s => ({ level: 'normal', team: null, ...s }));
  while (S.length < max) S.push({ kind: 'none', level: 'normal', team: null });
  const usedCpu = i => new Set(S.filter((s, j) => j !== i && s.kind === 'cpu').map(s => s.who));
  const usedGh = i => new Set(S.filter((s, j) => j !== i && s.kind === 'ghost').map(s => s.who));
  const nextOf = (list, cur, used) => { const L = list.filter(x => !used.has(x.id)); if (!L.length) return null; const i = L.findIndex(x => x.id === cur); return L[(i + 1) % L.length]; };
  const kindOk = (k, i) => k === 'none' || (k === 'me' ? !S.some((s, j) => j !== i && s.kind === 'me') : k === 'cpu' ? cpus.some(c => !usedCpu(i).has(c.id)) : k === 'ghost' ? ghosts.some(g => !usedGh(i).has(g.id)) : k === 'net' ? canNet : true);
  let showRank = false; const O = Object.fromEntries(options.map(o => [o.key, !!o.on]));
  function render() {
    const nm = s => s.kind === 'cpu' ? (cpus.find(c => c.id === s.who)?.name || '') : s.kind === 'ghost' ? (ghosts.find(g => g.id === s.who)?.name || '') : '';
    const rows = S.map((s, i) => `<div class="lb-row${s.kind === 'none' ? ' off' : ''}"><div class="lb-no">${i + 1}</div><div class="lb-bs">
      <button class="k" data-i="${i}" data-a="kind">${KINDS.find(k => k[0] === s.kind)[1]}</button>
      ${s.kind === 'cpu' ? `<button data-i="${i}" data-a="who">👤 ${nm(s)}</button><button data-i="${i}" data-a="lv">${LEVELS.find(l => l[0] === s.level)[1]}</button>` : ''}
      ${s.kind === 'ghost' ? `<button data-i="${i}" data-a="gh">👻 ${nm(s)}</button>` : ''}
      ${teams && s.kind !== 'none' ? `<button class="${s.team === 0 ? 't0' : s.team === 1 ? 't1' : ''}" data-i="${i}" data-a="team">チーム ${TEAMS.find(t => t[0] === s.team)[1]}</button>` : ''}
    </div></div>`).join('');
    const rk = showRank && ranking ? `<table>${ranking().map((r, i) => `<tr><td>${i + 1}</td><td>${r.name}</td><td style="text-align:right"><b>${r.label ?? r.score}</b></td></tr>`).join('') || '<tr><td>まだ記録がないよ</td></tr>'}</table>` : '';
    el.innerHTML = `<div class="lb"><h3>${title}</h3><div class="sub">${sub}</div>${showRank ? rk : rows}
      ${showRank ? '' : options.map(o => `<button data-a="opt" data-k="${o.key}" style="width:100%;margin-top:4px;text-align:left">${O[o.key] ? '✅' : '⬜'} ${o.label}</button>`).join('')}
      ${showRank ? '' : '<button class="go" data-a="go">▶ スタート</button>'}
      <div class="ft">${ranking ? `<button data-a="rank">${showRank ? '◀ 席にもどる' : '🏆 ランキング'}</button>` : ''}<button data-a="no">やめる</button></div>
      <div class="note">${canNet ? '' : '「人(通信)」は、通信ができるようになったら選べます。'}</div></div>`;
  }
  el.addEventListener('pointerdown', e => e.stopPropagation());
  el.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const i = +b.dataset.i, s = S[i], a = b.dataset.a;
    if (a === 'kind') {
      let k = KINDS.findIndex(x => x[0] === s.kind);
      for (let n = 0; n < KINDS.length; n++) { k = (k + 1) % KINDS.length; if (kindOk(KINDS[k][0], i)) break; }
      s.kind = KINDS[k][0];
      if (s.kind === 'cpu' && (!s.who || usedCpu(i).has(s.who) || !cpus.some(c => c.id === s.who))) s.who = nextOf(cpus, null, usedCpu(i))?.id;
      if (s.kind === 'ghost' && (!s.who || usedGh(i).has(s.who) || !ghosts.some(g => g.id === s.who))) s.who = nextOf(ghosts, null, usedGh(i))?.id;
    } else if (a === 'who') s.who = nextOf(cpus, s.who, usedCpu(i))?.id || s.who;
    else if (a === 'gh') s.who = nextOf(ghosts, s.who, usedGh(i))?.id || s.who;
    else if (a === 'lv') s.level = LEVELS[(LEVELS.findIndex(l => l[0] === s.level) + 1) % LEVELS.length][0];
    else if (a === 'team') s.team = TEAMS[(TEAMS.findIndex(t => t[0] === s.team) + 1) % TEAMS.length][0];
    else if (a === 'rank') showRank = !showRank;
    else if (a === 'opt') O[b.dataset.k] = !O[b.dataset.k];
    else if (a === 'no') { el.remove(); onCancel?.(); return; }
    else if (a === 'go') {
      const out = S.filter(x => x.kind !== 'none').map(x => ({ ...x, name: x.kind === 'cpu' ? cpus.find(c => c.id === x.who)?.name : x.kind === 'ghost' ? ghosts.find(g => g.id === x.who)?.name : x.kind === 'me' ? '自分' : x.name }));
      if (!out.some(x => x.kind === 'me')) { flash('「自分」の席を1つ入れてね'); return; }
      if (out.length < min) { flash(`${min}人以上でえらんでね`); return; }
      { const m = validate && validate(out); if (m) { flash(m); return; } }
      el.remove(); onStart(out, O); return;
    }
    render();
  });
  function flash(t) { const n = el.querySelector('.note'); if (n) { n.textContent = t; n.style.color = '#e0457b'; } }
  render(); root.appendChild(el);
  return { close: () => el.remove() };
}
