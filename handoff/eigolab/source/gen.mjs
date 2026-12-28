// 動詞の絵ぜんぶ → pub/data.js（見るページ）と motion.json（ほかで使う素材）
import fs from 'fs'; import zlib from 'zlib'; import { build, defs, it, USED, man, N, fig } from './lib.mjs'; import { X } from './nouns.mjs'; import { V, make } from './all.mjs'; import { idle } from './v1.mjs';
const meta = JSON.parse(fs.readFileSync('meta.json')), M = {}, S = {}, info = {};
const words = Object.keys(meta).filter(k => !k.startsWith('x_'));
const VAR = { work: ['work', 'work2'], play: ['play', 'play2', 'play3'], leave: ['leave', 'leave2', 'leave3'] };
for (const w of words) { const t = VAR[w] || [w]; for (const k of t) { if (!V[k]) throw k; const { svg, still } = make(k); M[k] = svg; S[k] = still; info[k] = [w, meta[w][1], meta[w][2]] } }
info.work = ['work（人）', '人が、手を動かしてはたらく', '働く・仕事をする・取り組む']; info.work2 = ['work（機械）', '機械や方法が、ちゃんと動く', '動く・うまくいく・（薬が）効く'];
info.draw[1] = '奥から手前へ、すーっと引く'; info.sell[1] = 'お金をもらって、相手へわたす'; info.touch[1] = '手をのばして、何かにふれる';
Object.assign(info, { play: ['play（遊ぶ）', 'ボールなどで、楽しく動く', '遊ぶ・試合をする'], play2: ['play（演奏）', '楽器を鳴らす', '演奏する・曲をかける'], play3: ['play（役）', '舞台で、だれかになりきる', '演じる・役割を果たす'],
  leave: ['leave（出る）', 'いた所から、はなれる', '去る・出る・やめる'], leave2: ['leave（残す）', '人は去り、物があとに残る', '残す・置き忘れる'], leave3: ['leave（そのまま）', 'さわるのをやめて、そのままにする', 'そのままにする・任せる・放っておく'] });
info.keep[1] = 'じゃまが来ても、そのままに保つ'; info.have[1] = '自分の手の内に、ある'; info.need[1] = '欠けた所に、それがほしい'; info.see[1] = '見える範囲に、入ってくる'; info.learn[1] = 'やってみた経験が、頭に入る'; info.study[1] = '時間をかけて、頭を満たす'; info.depend[1] = '体ごと、相手にあずける'; info.watch[1] = '動くものを、目で追う'; info.cook[1] = '火を通して、食べられるようにする';
const bad = JSON.stringify({ M, S }).match(/NaN|undefined|Infinity/); if (bad) throw 'こわれた数字: ' + bad;
const flag = 'leave3'.split(' ');
const ord = [...flag, ...Object.keys(M).filter(k => !flag.includes(k))];
fs.writeFileSync('motion.json', JSON.stringify({ move: M, still: S, info }));
for (const k in X) M['x_' + k] = build('x' + k, X[k]).svg;
const s = fs.readFileSync('/home/claude/lab/series/core/coremotion_data.js', 'utf8'), P = JSON.parse(s.slice(s.indexOf('COREMOTION = ') + 13).trim().replace(/;$/, ''));
// 7文: [番号, 訳, [英語, [絵…], 意味]…]  v:動詞 v:動詞/名詞=■に名詞を入れる p:前置詞 n:名詞 x:そのほか
const P1 = (who, x, s = 1) => fig(x, 73, idle, { who, s });
const pic = (n, vb) => [build('n', n).still, vb], one = e => pic([N(it(e, 70), { x: 39, y: 39 })], '0 0 78 78');
const NOUN = { song: one('🎵'), heart: one('❤'), cal: one('📅'), she: pic([P1('she', 42)], '0 0 78 78'), workers: pic([P1('worker', 22), P1('worker', 56)], '0 0 78 78'), kids: pic([P1('boy', 22, .85), P1('girl', 56, .85)], '0 0 78 78'), food: one('🥕') };
const code = e => 'item-' + [...e].map(c => c.codePointAt(0).toString(16)).join('_');
const SWAP = { 'touch/heart': g => g.replace(/<g class="orb".*?<\/g>/g, it('❤', 44)), 'depend/sis': g => { build('d', [P1('you', 0)]); return g.replaceAll('#a-man-', '#a-you-') }, 'tell/truth': g => g.replace(/<use href="#a-item-1f382"[^>]*\/>/g, '<text y="3.6" text-anchor="middle" font-size="10.5" font-weight="800" font-family="M PLUS Rounded 1c,sans-serif" fill="#17599c">truth</text>') };
const SENT = [
[2, '歌はわたしの心に深くふれた。', [['The song', ['n:song'], ''], ['touched', ['v:touch/heart'], 'ふれた'], ['my soul', ['v:touch/heart'], '心に'], ['deeply.', [], '深く']]],
[8, 'その変更は、わたしたちの予定に大きな影響がある。', [['The change', ['v:change'], 'その変更は'], ['has', ['v:have'], ''], ['an important implication', ['v:affect'], '大きな影響が'], ['for our schedule.', ['p:for me', 'n:cal'], 'わたしたちの予定に']]],
[9, '彼女は良心にしたがって、本当のことを話した。', [['She', ['n:she'], ''], ['followed', ['v:follow~she'], 'したがった'], ['her conscience', ['n:heart'], '良心に'], ['and', ['x:and'], 'そして'], ['told', ['v:tell/truth~she'], '話した'], ['the truth.', [], '本当のことを']]],
[10, '作業員たちは、毎朝同じ手順にしたがった。', [['The workers', ['n:workers'], ''], ['followed', ['v:follow~worker'], 'したがった'], ['the same process', ['x:steps'], '同じ手順に'], ['every morning.', ['x:morning'], '毎朝']]],
[11, '彼女は助けを求めて姉に頼った。', [['She', ['n:she'], ''], ['depended on', ['v:depend/sis~she'], '頼った'], ['her sister', ['v:depend/sis~she'], '姉に'], ['for help.', ['p:for', 'v:help'], '助けを求めて']]],
[17, '小さい子どもは、かたい食べ物のかけらを、のどにつまらせるかもしれない。', [['Small children', ['n:kids'], ''], ['may', [], '〜かもしれない'], ['choke on', ['x:throat'], 'のどにつまる'], ['pieces of', ['p:of'], 'かけらが'], ['hard food.', ['n:food'], 'かたい食べ物の']]],
[22, 'この安いほうの素材は、もとの物より質が悪い。', [['This cheaper material', ['x:two'], '安いほうの素材は'], ['is', ['p:as'], ''], ['inferior', ['x:lower'], '質がおとる'], ['to the original one.', ['x:tobest'], 'もとの物より']]]];
// 主語の人に替える。相手が同じ人のときは、相手を青い服の子にして2人が同じ姿にならないようにする
const cast = (g, h) => g.replaceAll('#a-i-', '#a-@-').replaceAll(`#a-${h}-`, '#a-i-').replaceAll('#a-@-', `#a-${h}-`);
const FIG = {};
for (const a of new Set(SENT.flatMap(x => x[2].flatMap(c => c[1])))) { const [a0, hero] = a.split('~'), [k, r] = a0.split(':'), [n, nn] = r.split('/'); if (k === 'n') { FIG[a] = ['n', ...NOUN[n]]; continue }
  let g = k === 'p' ? P[n] : k === 'v' ? M[n] : M['x_' + n]; if (!g) throw a;
  if (nn) { const q = g; g = SWAP[r](g); if (g === q) throw 'swap ' + a } if (hero) { g = cast(g, hero); for (const m of g.matchAll(/#a-([^"]+)/g)) USED.add(m[1]) } FIG[a] = ['s', g] }
const J = (o, n) => `window.${n}=${JSON.stringify(o)};\n`;
fs.writeFileSync('pub/data.js', `window.FLAGN=${flag.length};\nwindow.VERBS=[\n${ord.map(k => JSON.stringify([...info[k], M[k], k])).join(',\n')}\n];\nwindow.FIG={\n${Object.entries(FIG).map(([k, v]) => JSON.stringify(k) + ':' + JSON.stringify(v)).join(',\n')}\n};\n` + J(SENT, 'SENT') + J(defs(), 'DEFS'));
console.log(ord.length, '枚', (fs.statSync('pub/data.js').size / 1024).toFixed(0) + 'KB 圧縮', (zlib.gzipSync(fs.readFileSync('pub/data.js')).length / 1024 | 0) + 'KB 部品', (defs().length / 1024 | 0) + 'KB 最大', Object.entries(M).sort((a, b) => b[1].length - a[1].length).slice(0, 6).map(([k, v]) => k + (v.length / 1024 | 0)).join(' '));
