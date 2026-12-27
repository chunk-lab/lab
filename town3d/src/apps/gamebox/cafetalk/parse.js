// 台本(scenes/*.txt)を、場面ごとのデータにする。組み立て(build.mjs)と点検でだけ使う。遊ぶ人の端末では動かない
// 書き方: # id|絵|題|分類|住人|背景|役 / > 説明 / @ 番号の代わりの名前 / Q 相手のセリフ / W 解説 / R 返し方 / A 通じる言葉 => 返事 / * N => 何でも通じる / ? 言いかえ / T ヒント
//         F 言い回し / C まねする / S 絵 言葉|文 / N 絵 場面|文 (*…* が入れかえる所。中の | は別の正解) / M 目的|順番|札 / B 終わりのあいさつ
const pair = (s, at) => { const i = s.lastIndexOf(' = '); if (i < 0) throw Error(`${at}: 「英語 = 日本語」になっていない: ${s}`); return [s.slice(0, i).trim(), s.slice(i + 3).trim()]; };
const RE = { $y: "yes|yeah|yep|yup|sure|of course|ok|okay|please|definitely|absolutely|right|i do|i can|i think so|why not|all right|alright|sounds (?:good|great|fine|nice|fun|perfect)", $n: "no|nope|not|nah|never|nothing|i don't|i can't|i didn't|i haven't", $t: "thanks?|thank you|appreciate" };
const icon = s => { const m = s.match(/^((?:\p{Extended_Pictographic}|\p{Emoji_Modifier}|\p{Regional_Indicator}|\u200d|\ufe0f)+)\s*(.*)$/u); if (!m) throw Error('絵がない: ' + s); return [m[1], m[2]]; };
export function parseScenes(text, file = '') {
  const out = []; let s, st, f;
  text.split('\n').forEach((raw, i) => {
    const l = raw.trim(), at = `${file}:${i + 1}`; if (!l) return; const c = l[0], v = l.slice(1).trim();
    if (c === '#') { const [id, ic, title, cat, who, bg, role] = v.split('|').map(x => x.trim()); if (!role) throw Error(at + ': 見出しが足りない'); s = { id, icon: ic, title, cat, who, bg, role, lead: '', steps: [], frames: [], missions: [], bye: null }; st = f = null; out.push(s); }
    else if (c === '>') s.lead = v;
    else if (c === '@') { st = { k: v, q: null, why: '', rep: [], ans: [], alt: null, tip: '' }; s.steps.push(st); }
    else if (c === 'Q') st.q = pair(v, at);
    else if (c === 'W') st.why = v;
    else if (c === 'R') st.rep.push(pair(v, at));
    else if (c === '?') st.alt = pair(v, at);
    else if (c === 'T') st.tip = v;
    else if (c === 'A' || c === '*') {
      const j = v.indexOf(' => '); if (j < 0) throw Error(at + ': => がない'); let rest = v.slice(j + 4), x = 0, go = '';
      rest = rest.replace(/\s\|\s*(x)?\s*(?:>\s*(\w+))?\s*$/, (_, a, b) => { x = a ? 1 : 0; go = b || ''; return ''; }); const [en, ja] = pair(rest, at), a = { en, ja }; if (x) a.x = 1; if (go) a.go = go;
      if (c === '*') a.n = +v.slice(0, j); else { a.re = v.slice(0, j).trim().replace(/\$[ynt]/g, m => RE[m]); new RegExp(a.re); } st.ans.push(a);
    }
    else if (c === 'F') { const j = v.lastIndexOf(' | '), [en, ja] = pair(v.slice(0, j), at); f = { k: 'f' + s.frames.length, en, ja, feel: v.slice(j + 3).trim(), items: [] }; s.frames.push(f); }
    else if (c === 'C' || c === 'S' || c === 'N') {
      let body = v; const it = { t: { C: 'copy', S: 'swap', N: 'scene' }[c] };
      if (c !== 'C') { const j = v.search(/ \| /); if (j < 0) throw Error(at + ': | がない'); [it.icon, it.it] = icon(v.slice(0, j).trim()); body = v.slice(j + 3); }
      const [e, ja] = pair(body, at), alts = []; it.ja = ja;
      it.en = e.replace(/\*([^*]+)\*/g, (_, x) => { const a = x.split('|').map(y => y.replace(/"/g, '').trim()); alts.push(a); return x.split('|')[0]; });
      if (alts.length) { it.w = alts; it.bl = e.replace(/\*([^*]+)\*/g, '＿＿'); } f.items.push(it);
    }
    else if (c === 'M') { const [ja, ord, tags] = v.split(' | '), order = ord.trim().split(/\s+/).map(x => { const [k, n] = x.split('#'); return [k, (+n || 1) - 1]; }); s.missions.push({ ja: ja.trim(), order, goals: tags.split(',').map(x => { const j = x.indexOf(':'); return [x.slice(0, j).trim(), x.slice(j + 1).trim()]; }) }); }
    else if (c === 'B') s.bye = pair(v, at);
    else throw Error(at + ': 読めない行: ' + l);
  });
  for (const z of out) {   // 書き忘れは、組み立ての時に止める
    const K = z.steps.map(x => x.k), bad = m => { throw Error(`${file} ${z.id}: ${m}`); }; if (!z.lead || !z.bye || !z.missions.length || !z.frames.length) bad('説明・終わり・目的・言い回しのどれかがない'); if (new Set(K).size !== K.length) bad('同じ名前の番がある');
    for (const x of z.steps) { if (!x.q || !x.why || !x.tip || x.rep.length < 2 || !x.ans.length) bad(x.k + ' に足りない行がある'); for (const a of x.ans) if (a.go && !K.includes(a.go)) bad('行き先がない ' + a.go); }
    for (const m of z.missions) { for (const [k, n] of m.order) if (!z.steps.find(x => x.k === k)?.rep[n]) bad(`目的の順番 ${k}#${n + 1} がない`); for (const [k] of m.goals) if (!m.order.some(o => o[0] === k)) bad('目的の札 ' + k + ' が順番にない'); }
  }
  return out;
}
// 一覧に出す分だけ(本体にいっしょに入れる)。n=練習と会話の数
export const headOf = s => ({ id: s.id, icon: s.icon, title: s.title, cat: s.cat, n: s.frames.length + 3 });
