// 聞き取りエンカウント用のデータを作る(前もって1回だけ。文を足したら通し直す)。
//   元: tools/listen_src/lv1.txt など(チャンクの区切りはメソッド通りに手で切ったもの。1行1文「英語=日本語 | … ## 全文の訳」)
//   出力: assets/listen/chunks.json  { s: [[英文, 訳, レベル, [[チャンク英語, 訳], …]], …] }
//   チャンクをつなげた英文が Storyミング!の元の文と同じかを確かめる(ちがえば知らせて、その文は入れない)。
import fs from 'fs'; import vm from 'vm';
const D = '../series/games/stream/data/';
const c = {}; c.globalThis = c; vm.createContext(c);
vm.runInContext(fs.readFileSync(D + 'data.js', 'utf8') + ';' + ['lv1', 'lv2', 'lv3'].map(f => fs.readFileSync(D + f + '.js', 'utf8')).join(';') + ';globalThis.P=PASSAGES', c);
const TX = {}; c.LS_ADD = o => Object.assign(TX, o);
for (const f of ['tx1', 'tx2', 'tx3']) vm.runInContext(fs.readFileSync(D + f + '.js', 'utf8'), c);
const norm = t => t.toLowerCase().replace(/[“”]/g, '"').replace(/[‘’]/g, "'").replace(/\s+/g, ' ').trim();
const SRC = new Map(), ALL = [];   // 元の文 → 訳 / 長文まるごと(p.m. や Ms. で文が切れてしまうもの用)
for (const p of c.P) {
  const tx = (TX[p.id] && TX[p.id].list) || []; let words = [], si = 0; ALL.push(norm(p.chunks.flatMap(k => k.tk.map(t => t[0] + t[1] + t[2])).join(' ')));
  for (const k of p.chunks) for (const t of k.tk) { words.push(t[0] + t[1] + t[2]); if (/[.!?]["')]?$/.test(t[0] + t[1] + t[2])) { SRC.set(norm(words.join(' ')), tx[si] ? tx[si][1] : ''); words = []; si++; } }
}
const S = [], bad = [];
for (const f of fs.readdirSync('tools/listen_src').filter(f => /^lv\d(_new)?\.txt$/.test(f)).sort()) {   // lvN_new.txt は新しく作った文(元の文がないので照らし合わせない。全文の訳は必ず書く)
  const lv = +f[2], neo = f.includes('_new');
  for (const line of fs.readFileSync('tools/listen_src/' + f, 'utf8').split('\n')) {
    if (!line.trim() || line.startsWith('#')) continue;
    const [body, jaAll] = line.split('##').map(x => x && x.trim());
    const ch = body.split(' | ').map(x => { const i = x.indexOf('='); return [x.slice(0, i).trim(), x.slice(i + 1).trim()]; });
    const en = ch.map(x => x[0]).join(' ');
    if (ch.some(x => !x[0] || !x[1]) || (neo ? !jaAll : !(SRC.has(norm(en)) || (jaAll && ALL.some(a => a.includes(norm(en))))))) { bad.push(f + ': ' + en); continue; }
    S.push([en, jaAll || SRC.get(norm(en)), lv, ch]);
  }
}
fs.mkdirSync('assets/listen', { recursive: true });
fs.writeFileSync('assets/listen/chunks.json', JSON.stringify({ s: S }));
console.log('文', S.length, 'チャンク', S.reduce((a, s) => a + s[3].length, 0), 'bytes', fs.statSync('assets/listen/chunks.json').size);
if (bad.length) console.log('元の文と合わない:\n' + bad.join('\n'));
