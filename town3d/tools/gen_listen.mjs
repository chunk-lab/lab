// 聞き取りエンカウント用のデータを、Storyミング!の長文(series/games/stream/data)から前もって1回だけ作る。
//   出力: assets/listen/chunks.json  { s: [[英文, 訳], ...], c: [[チャンク英語, 訳, レベル1〜3, 文の番号], ...] }
//   使い方: town3d で `node tools/gen_listen.mjs`(長文を足したら、もう一度通す)
import fs from 'fs'; import vm from 'vm';
const D = '../series/games/stream/data/';
const c = {}; c.globalThis = c; vm.createContext(c);
vm.runInContext(fs.readFileSync(D + 'data.js', 'utf8') + ';' + ['lv1', 'lv2', 'lv3'].map(f => fs.readFileSync(D + f + '.js', 'utf8')).join(';') + ';globalThis.P=PASSAGES', c);
const TX = {}; c.LS_ADD = o => Object.assign(TX, o);
for (const f of ['tx1', 'tx2', 'tx3']) vm.runInContext(fs.readFileSync(D + f + '.js', 'utf8'), c);
const S = [], C = [], seen = new Set(); let skip = 0;
for (const p of c.P) {
  const tx = (TX[p.id] && TX[p.id].list) || [];
  let words = [], sent = [], si = 0;
  const flush = () => { if (!sent.length) return; const en = words.join(' ').replace(/\s+([,.!?;:])/g, '$1'), ja = tx[si] ? tx[si][1] : ''; const id = S.push([en, ja]) - 1;
    for (const k of sent) { const key = k.en.toLowerCase(); if (seen.has(key)) continue; seen.add(key); C.push([k.en, k.ja, p.lv, id]); }
    words = []; sent = []; si++; };
  for (const k of p.chunks) {
    const toks = k.tk.map(t => t[0] + t[1] + t[2]); words.push(...toks);
    const en = k.tk.map(t => t[1]).join(' ').replace(/^[^A-Za-z0-9']+|[^A-Za-z0-9']+$/g, '');
    if (k.tk.length >= 2 && k.ja && en) sent.push({ en, ja: k.ja.trim() }); else if (k.tk.length >= 2) skip++;
    if (/[.!?]["')]?$/.test(toks[toks.length - 1])) flush();
  }
  flush();
}
fs.mkdirSync('assets/listen', { recursive: true });
fs.writeFileSync('assets/listen/chunks.json', JSON.stringify({ s: S, c: C }));
const by = [1, 2, 3].map(l => C.filter(x => x[2] === l).length);
console.log('sentences', S.length, 'chunks', C.length, 'by lv', by, 'no-ja sentences', S.filter(x => !x[1]).length, 'skip', skip, 'bytes', fs.statSync('assets/listen/chunks.json').size);
