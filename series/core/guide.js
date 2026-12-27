/* そら・はなの案内。ストーリーと同じ形の会話の窓(下に名前札つきの窓・顔絵・タップで次へ・選択肢は大きいボタン)。
   そら: 「教えて」=勉強の仕方(少しずつ進む)・レッスン(読む・聞く/話す・書く)、「今日なにする?」
   はな: キャラストーリーの一覧
   町(3D)の中からも、タイトルからも、同じものを開く(ここ1か所だけで作る)。 */
import { SORA, HANA } from './guide_pics.js';
import { runCoach } from './coach.js';
import { createStore } from './store.js';
import { WANTS, TIMES, MOODS } from './plays.js';
import './guide.css';
const NAME = { sora: 'そら', hana: 'はな' }, PIC = { sora: SORA, hana: HANA };
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const STOP = { stop: true };
const dayKey = () => { const d = new Date(Date.now() + 9 * 36e5); return d.toISOString().slice(0, 10); };

export function createGuide(core, deps = {}) {
  const st = createStore('guide');
  const has = g => (deps.has ? deps.has(g) : true);
  const admin = () => !!(core.admin && core.admin.on && core.admin.on());
  let ov = null, pend = null;
  // ---- 会話の窓 ----
  function mount() {
    if (ov) return;
    ov = document.createElement('div'); ov.className = 'gd-ov';
    ov.innerHTML = '<div class="gd-dim"></div><button class="gd-x" type="button">とじる ✕</button><div class="gd-ch"></div><div class="gd-box"><img class="gd-pic" alt=""><div class="gd-name"></div><div class="gd-text"></div><div class="gd-more">▼</div></div>';
    document.body.appendChild(ov);
    ov.querySelector('.gd-x').onclick = e => { e.stopPropagation(); close(); };
    ov.addEventListener('click', () => { if (pend && pend.tap) pend.tap(); });
  }
  function close() {
    if (pend) { const p = pend; pend = null; clearInterval(p.tick); p.rej(STOP); }
    if (ov) { ov.remove(); ov = null; }
  }
  const q = s => ov.querySelector(s);
  function head(who) {
    q('.gd-name').textContent = NAME[who] || '';
    const pic = q('.gd-pic'); if (PIC[who]) pic.src = PIC[who]; else pic.removeAttribute('src');
  }
  function say(who, text) {
    mount(); head(who);
    const box = q('.gd-box'), tx = q('.gd-text'); q('.gd-ch').innerHTML = ''; ov.classList.remove('asking'); box.classList.remove('done');
    return new Promise((res, rej) => {
      const chars = [...text]; let i = 0;
      const p = pend = { rej };
      const finish = () => { clearInterval(p.tick); tx.textContent = text; box.classList.add('done'); p.done = true; };
      p.tick = setInterval(() => { i++; tx.textContent = chars.slice(0, i).join(''); if (i >= chars.length) finish(); }, 32);
      p.tap = () => { if (!p.done) { finish(); return; } pend = null; res(); };
    });
  }
  // opts: [{ t:'ボタンの文字', sub:'小さい説明', mark:'✓', off:true(押せない) }] → 選んだ番号
  function ask(who, text, opts) {
    mount(); head(who);
    const box = q('.gd-box'); q('.gd-text').textContent = text; box.classList.add('done'); ov.classList.add('asking');
    const ch = q('.gd-ch'); ch.innerHTML = opts.map((o, i) => `<button type="button" data-i="${i}" class="${o.off ? 'off' : ''}${o.main ? ' main' : ''}">${o.mark ? `<i>${esc(o.mark)}</i>` : ''}<span>${esc(o.t)}${o.sub ? `<small>${esc(o.sub)}</small>` : ''}</span></button>`).join('');
    ch.scrollTop = 0;
    // 下にまだ続きがあるときだけ「▼ まだあるよ」(ちょうど画面の切れ目で区切れて、気づかないことがあるので)
    let more = ov.querySelector('.gd-down'); if (!more) { more = document.createElement('div'); more.className = 'gd-down'; more.textContent = '▼ 下に まだあるよ'; ov.appendChild(more); }
    const upd = () => { if (!ov) return; const r = ch.getBoundingClientRect(); more.style.top = (r.bottom - 30) + 'px'; more.classList.toggle('on', ov.classList.contains('asking') && ch.scrollHeight - ch.scrollTop - ch.clientHeight > 8); };
    ch.onscroll = upd; requestAnimationFrame(upd); setTimeout(upd, 300);
    return new Promise((res, rej) => {
      pend = { rej, tap: null };
      ch.onclick = e => { e.stopPropagation(); const b = e.target.closest('button'); if (!b) return; pend = null; ch.innerHTML = ''; ov.classList.remove('asking'); more.classList.remove('on'); res(+b.dataset.i); };
    });
  }
  // 会話を1つ始める(前の会話は閉じる)。とじる✕で止めたときは、なにもしない
  async function run(fn) { close(); try { await fn(); } catch (e) { if (e !== STOP) console.error(e); } }
  const away = () => close();   // アプリやゲームへ移るとき

  // ---- そら: 勉強の仕方(1日に1つずつ進む) ----
  const mst = () => Object.assign({ done: [], day: '' }, st.get('method') || {});
  const METHOD = [
    { id: 'word', title: '単語を覚えて、英ラボで使う', run: mWord },
    { id: 'pos', title: '品詞ってなに?', run: mPos },
    { id: 'chunk', title: 'チャンクで読む', run: mChunk },
    { id: 'box', title: 'いろんなゲームで鍛える', run: mBox },
    { id: 'idiom', title: '2語でひとつの言葉', run: mIdiom },
    { id: 'listen', title: '聞くときも、かたまりで', run: mListen },
    { id: 'swap', title: '知ってる単語で言いかえる', run: mSwap },
    { id: 'speak', title: 'まねして、声に出す', run: mSpeak },
    { id: 'review', title: '忘れても大丈夫', run: mReview },
  ];
  const markDone = id => { const s = mst(); if (!s.done.includes(id)) { s.done.push(id); s.day = dayKey(); st.set('method', s); } };
  const nextM = () => { const s = mst(); return METHOD.find(m => !s.done.includes(m.id)) || null; };
  const waitToday = () => { const s = mst(); return !admin() && s.day === dayKey(); };   // 今日もう1つ進めた
  async function methodMenu() {
    const s = mst(), nx = nextM(), wait = waitToday();
    const opts = METHOD.map((m, i) => {
      const done = s.done.includes(m.id), isNext = nx && nx.id === m.id;
      return { t: `${i + 1}. ${m.title}`, mark: done ? '✓' : isNext && !wait ? '▶' : '🔒', sub: done ? 'もう一度聞く' : isNext ? (wait ? 'また明日、教えるね' : 'つぎはこれ!') : '', off: !done && !(isNext && !wait), main: isNext && !wait };
    });
    const i = await ask('sora', nx ? (wait ? '「今日はもう1つ進んだね! つづきは、また明日。\nおさらいなら、いつでもどうぞ」' : '「どれを聞く? 少しずつ進もうね」') : '「ぜんぶ教えたよ! おさらいも、いつでもどうぞ」', [...opts, { t: '← もどる' }]);
    if (i >= METHOD.length) return teach();
    if (opts[i].off) { await say('sora', '「それは、前のを聞いてからね」'); return methodMenu(); }
    return METHOD[i].run();
  }
  async function mWord() {
    await say('sora', '「英語の勉強で、まず大事なのは単語だよね」');
    await say('sora', '「でも、覚えるだけじゃもったいない!\n覚えた単語は、使ってみてはじめて、自分のものになるんだ」');
    await say('sora', '「このアプリでは、覚えたい単語を『英ラボ』(英文組み立てラボ)に登録すると、すぐに文の中で使えるよ」');
    const c = await ask('sora', '「いっしょに、やってみよう!」', [{ t: 'やってみる', main: true }, { t: 'あとで' }]);
    if (c) return;
    away(); let saved = false;
    const off = core.events.on((game, name) => { if (game === 'eigonou' && name === 'word') saved = true; });
    core.openGame('eigonou', { view: 'words' });   // 行き先を指定して開く(英ラボの「はじめての練習」と重なって、この案内が出なくなるのを防ぐ)
    const E = s => document.querySelector('.ct-eigo ' + s), vis = s => { const el = E(s); return !!el && !el.hidden; };
    const t0 = Date.now(); while (!E('.nav [data-v="words"]') && Date.now() - t0 < 30000) await new Promise(r => setTimeout(r, 300));
    if (!E('.nav [data-v="words"]')) { off(); return; }
    const val = s => ((E(s) || {}).value || '').trim();
    runCoach([
      { w: 'b', t: '下の「ことば」を押してね。', sel: '.ct-eigo .nav [data-v="words"]', wait: () => vis('[data-view="words"]') },
      { w: 'b', t: '上の「自分」を押してね。', sel: '.ct-eigo [data-tab="mine"]', wait: () => !!E('[data-tab="mine"].on') },
      { w: 'b', t: '「＋ ことばを登録する」を押してね。', sel: '.ct-eigo [data-reg]', wait: () => vis('[data-view="reg"]') },
      { w: 'b', t: '「英語」と「日本語」に、覚えたい単語を入れてね。\n思いつかなければ、a latte(ラテ)でもいいよ。', sel: '.ct-eigo .regf', wait: () => saved || (val('#rEn') && val('#rJa') && !['rEn', 'rJa'].includes((document.activeElement || {}).id)) },
      { w: 'b', t: 'どこで使う言葉かは、自動で決まるよ。\n下の「この言葉を登録してゲームで使う」を押してね。', sel: '#rSave', wait: () => saved },
      { w: 'b', f: 'joy', t: '登録できた!\nつぎは、下の「つくる」を押してみて。', sel: '.ct-eigo .nav [data-v="make"]', wait: () => vis('[data-view="play"]') },
      { w: 'b', t: '言葉が入る場所をタップすると、登録した単語を選べるよ。\nいろいろ組み合わせて、文を作ってみてね!' },
      { w: 'b', f: 'idea', t: '覚える → 使う。\nこれが、単語を自分のものにするコツだよ!' },
    ], { face: () => SORA, names: { b: 'そら' }, onDone: ok => { off(); if (ok || saved) markDone('word'); } });
  }
  async function mPos() {
    const k = await ask('sora', '「ねえ、『品詞』って知ってる?」', [{ t: '知ってる!' }, { t: '聞いたことはある' }, { t: '知らない' }]);
    if (k === 0) await say('sora', '「さすが! じゃあ、ここは軽くおさらいだけね」');
    else {
      await say('sora', '「単語には、それぞれ『役割』があるんだ。\nその役割のことを、『品詞』っていうよ」');
      await say('sora', '「たとえば、apple は『もの』。eat は『する』。red は『どんな』」');
      await say('sora', '「かんたんに言うと、\n『なかよしになれる組み合わせがある』ってこと」');
    }
    const a = await ask('sora', '「red(赤い)と なかよしなのは、どっち?」', [{ t: 'apple(りんご)' }, { t: 'eat(食べる)' }]);
    await say('sora', a === 0 ? '「正解! red apple(赤いりんご)。\n『どんな』は、『もの』となかよしなんだ」' : '「おしい! red eat(赤く食べる?)は、ちょっと変だよね。\nred apple(赤いりんご)。『どんな』は、『もの』となかよしなんだ」');
    await say('sora', '「英ラボで、言葉が『人・もの』『する』『どんな』に分かれていたでしょ? あれが、この役割だよ」');
    markDone('pos');
    await say('sora', '「文法の用語は、たくさんあるけど、振り回されなくて大丈夫」');
    await say('sora', '「どの言葉と、どの言葉が なかよしか。\nそれが分かれば、英語はもっとシンプルになるよ!」');
    await say('sora', '「次は、このアプリのいちばんの特徴、『チャンク』を教えるね。\nまた今度!」');
  }
  async function mChunk() {
    await say('sora', '「チャンクっていうのは、『意味のかたまり』のこと」');
    await say('sora', '「英語を1語ずつ訳すと、頭がこんがらがるよね。\nだから、かたまりごとに区切って、前から順に意味をつかむんだ」');
    await say('sora', '「I went / to the park / with my friend.\nわたしは行った / 公園に / 友だちと」');
    await say('sora', '「ね? 英語の順番のままで、ちゃんと分かるでしょ」');
    const a = await ask('sora', '「じゃあ問題。She plays tennis after school.\nいい区切り方は、どっち?」', [{ t: 'She plays tennis / after school.' }, { t: 'She / plays tennis after / school.' }]);
    await say('sora', a === 0 ? '「正解! 彼女はテニスをする / 放課後に。\nかたまりごとだと、すっと入ってくるよね」' : '「おしい! after school(放課後に)で、ひとかたまり。\n彼女はテニスをする / 放課後に、だね」');
    markDone('chunk');
    await say('sora', '「完璧な英語を目指さなくていいんだ。\nかたまりで、シンプルに分かれば、それでOK!」');
    const c = await ask('sora', '「チャンクで読む練習は、『今スラ!』でできるよ。\n1回やってみる?」', [{ t: 'やってみる', main: true }, { t: 'またあとで' }]);
    if (c === 0 && has('chunkchunk')) { away(); core.openGame('chunkchunk', { face: 'arcade' }); }
  }
  async function mBox() {
    await say('sora', '「単語とチャンクのほかにも、英語の力をつけるゲームが、いろいろあるんだ」');
    await say('sora', '「家のテレビの『チャンクボックス』には、\n文の並べ替え・聞き取り早押し・チャンクレース・単語ダッシュ…\n英語のミニゲームが入ってるよ」');
    await say('sora', '「勉強っぽくなくても、遊んでいるうちに、\n英語の順番や音に、だんだん慣れてくるんだ」');
    markDone('box');
    const c = await ask('sora', '「たまには、いっしょに遊ぼうね! いま行ってみる?」', [{ t: '遊んでみる', main: true }, { t: 'またあとで' }]);
    if (c === 0 && deps.openTownApp) { away(); deps.openTownApp('gamebox'); }
  }
  // 声を1回流してから聞く。「もう一度聞く」を押すと、流し直して同じ質問にもどる → 選んだ番号(もう一度聞くは数えない)
  const voice = (en, rate) => { try { core.speech.speak(en, { rate: rate || 1, manual: true }); } catch (e) { } };
  async function hear(en, text, opts, rate) {
    for (;;) {
      voice(en, rate);
      const i = await ask('sora', text, [{ t: '🔊 もう一度聞く' }, ...opts]);
      if (i) { try { core.speech.stop(); } catch (e) { } return i - 1; }
    }
  }
  const until = async f => { const t0 = Date.now(); while (!f() && Date.now() - t0 < 30000) await new Promise(r => setTimeout(r, 300)); return !!f(); };
  const soraCoach = (steps, onDone) => runCoach(steps, { face: () => SORA, names: { b: 'そら' }, onDone });
  async function mIdiom() {
    await say('sora', '「look は『見る』。for は『〜のために』。\nじゃあ、look for は、どんな意味だと思う?」');
    const a = await ask('sora', '「I look for my key.」', [{ t: 'かぎを さがす' }, { t: 'かぎのために 見る' }]);
    await say('sora', a === 0 ? '「正解! look for で『さがす』。\n2語だけど、ひとつの言葉なんだ」' : '「そう思うよね。でも、look for で『さがす』。\n1語ずつ訳すと、分からなくなっちゃうんだ」');
    await say('sora', '「こういうのは、かたまりのまま覚えるのがコツ。\nチャンクと同じだね」');
    await say('sora', '「それと、うしろの小さい言葉には、イメージがあるよ。\nup なら『上へ』。get up は、体が上へ → 起きる!」');
    const b = await ask('sora', '「じゃあ、stand up は?」', [{ t: '立ち上がる' }, { t: 'すわる' }]);
    await say('sora', b === 0 ? '「正解! 体が上へ行くから、立ち上がる」' : '「おしい! up は『上へ』。体が上へ行くから、立ち上がる、だよ」');
    markDone('idiom');
    if (!has('eigonou')) return;
    const c = await ask('sora', '「英ラボに、このかたまりの練習があるよ。\n1問、やってみよう!」', [{ t: 'やってみる', main: true }, { t: 'またあとで' }]);
    if (c) return;
    away(); core.openGame('eigonou', { view: 'prac', pmode: 'pv' });
    if (!await until(() => document.querySelector('#prac .propts'))) return;
    const P = s => document.querySelector('#prac ' + s);
    soraCoach([
      { w: 'b', t: '日本語を見て、うしろに入る小さい言葉を選んでね。\nまちがえても、選び直せるよ。', sel: '#prac .propts', wait: () => !!P('.prres.ok') },
      { w: 'b', f: 'joy', t: 'できた! 下に、その言葉のイメージが出ているよ。\n意味は、このイメージといっしょに覚えてね。', sel: '#prac .prres.ok' },
      { w: 'b', t: '「つぎへ」で、どんどん進めるよ。\nまちがえた言葉は、少しあとで、もう一度出てくるからね!', sel: '#prNext' },
    ]);
  }
  async function mListen() {
    await say('sora', '「英語を聞くとき、ぜんぶ聞き取ろうとしてない?」');
    await say('sora', '「じつは、ぜんぶ聞こえなくても大丈夫。\n聞こえた『かたまり』だけで、話はけっこう分かるんだ」');
    const a = await hear('I get up at seven every day.', '「聞いてみて。何時に起きるって言ってた?」', [{ t: '7時' }, { t: '11時' }]);
    await say('sora', a === 0 ? '「そう! at seven だけ聞こえれば、答えられるよね」' : '「おしい! at seven って言ってたよ。\nこの短いかたまりだけ、つかまえればいいんだ」');
    await say('sora', '「I get up / at seven / every day.\nわたしは起きる / 7時に / 毎日」');
    await say('sora', '「声も、このかたまりごとに聞こえてくるよ。\n来た順に、ひとつずつ受け取ればOK!」');
    const b = await hear('My brother plays soccer in the park.', '「もう1つ。どこでサッカーをしてるって?」', [{ t: '学校で' }, { t: '公園で' }]);
    await say('sora', b === 1 ? '「正解! in the park。いい耳だね!」' : '「おしい! in the park(公園で)って言ってたよ。\n何回でも聞き直していいからね」');
    markDone('listen');
    if (!has('listen')) return;
    const c = await ask('sora', '「かたまりを聞くゲーム『ランダムチャンク』があるよ。\n1回やってみる?」', [{ t: 'やってみる', main: true }, { t: 'またあとで' }]);
    if (c) return;
    away(); core.openGame('listen');
    if (!await until(() => document.querySelector('.ls [data-start]'))) return;
    const L = s => document.querySelector('.ls ' + s);
    soraCoach([
      { w: 'b', t: 'むずかしさを選んで、「はじめる」を押してね。\n迷ったら、初級がおすすめ。', sel: '.ls [data-start]', wait: () => !!L('.ls-opts') },
      { w: 'b', t: '声だけを聞いて、意味を選んでね。\n「もう一度聞く」や「ゆっくり」も、使っていいよ。', sel: '.ls .ls-opts', wait: () => !!L('[data-next]') },
      { w: 'b', f: 'joy', t: '答えたら、声をまねして言ってみよう。\n自分で言えるかたまりは、聞こえるようになるよ!' },
    ]);
  }
  async function mSwap() {
    await say('sora', '「話していて、言いたい単語が出てこない!\nそんなとき、どうする?」');
    await say('sora', '「だまっちゃうのは、もったいない。\n知ってる単語で、言いかえればいいんだ」');
    const a = await ask('sora', '「『歯医者さん』が出てこない! どれなら伝わる?」', [{ t: 'a tooth doctor(歯の お医者さん)' }, { t: 'a big tooth(大きな歯)' }]);
    await say('sora', a === 0 ? '「それなら伝わる! 本当は dentist だけど、\nそれは、あとで覚えればいいよね」' : '「それだと、大きな歯の話になっちゃう!\na tooth doctor(歯のお医者さん)なら、伝わるよ」');
    await say('sora', '「長い日本語も同じ。そのまま英語にしないで、\n先に、かんたんな日本語に直すんだ」');
    const b = await ask('sora', '「『彼は料理の腕前がすばらしい』。\nかんたんに言うと?」', [{ t: '彼は 上手に 料理する' }, { t: '彼は 腕が 長い' }]);
    await say('sora', b === 0 ? '「そう! He cooks well. これで、ちゃんと伝わるよ」' : '「あはは、それはちがう話! 『上手に料理する』だから、\nHe cooks well. これで、ちゃんと伝わるよ」');
    markDone('swap');
    await say('sora', '「完璧な英語より、伝わる英語。\n短くていいから、どんどん言ってみよう!」');
    if (!has('eigonou')) return;
    const c = await ask('sora', '「英ラボで、短い文を1つ作ってみない?」', [{ t: 'やってみる', main: true }, { t: 'またあとで' }]);
    if (c) return;
    away(); let made = false;
    const off = core.events.on((game, name) => { if (game === 'eigonou' && name === 'clear') made = true; });
    core.openGame('eigonou', { view: 'words' });   // 行き先を指定して開く(英ラボの「はじめての練習」と重なって、この案内が出なくなるのを防ぐ)
    const E = s => document.querySelector('.ct-eigo ' + s), vis = s => { const el = E(s); return !!el && !el.hidden; };
    if (!await until(() => E('.nav [data-v="make"]'))) { off(); return; }
    soraCoach([
      { w: 'b', t: '下の「つくる」を押してね。', sel: '.ct-eigo .nav [data-v="make"]', wait: () => vis('[data-view="play"]') },
      { w: 'b', t: '空いている場所をタップして、知ってる言葉だけで作ってみて。\nできたら「完成」を押してね。', wait: () => made },
      { w: 'b', f: 'joy', t: 'できた! 短くても、りっぱな英語だよ。\nこの調子で、言えることをふやしていこう!' },
    ], off);
  }
  async function mSpeak() {
    await say('sora', '「見て分かる英語と、口から出る英語は、べつもの。\nだから、声に出すのが大事なんだ」');
    await say('sora', '「いっしょにやってみよう! 声が流れるから、\nすぐあとに、まねして言ってね。小さい声でもOK」');
    const ok = [{ t: '言えた!', main: true }];
    await hear('I went', '「まずは、ここだけ。\nI went(わたしは行った)」', ok, .85);
    await hear('I went to the park', '「1つふやすよ。\nI went / to the park(公園に)」', ok, .85);
    await hear('I went to the park with my friend.', '「さいごまで!\nI went / to the park / with my friend.(友だちと)」', ok, .85);
    await hear('I went to the park with my friend.', '「しあげは、ふつうの速さで。\nI went / to the park / with my friend.」', ok);
    markDone('speak');
    await say('sora', '「言えたね! かたまりを1つずつふやすと、\n長い文も、すらすら言えるようになるよ」');
    await say('sora', '「発音は、きれいじゃなくて大丈夫。\n区切る場所が合っていれば、ちゃんと伝わるんだ」');
    if (!core.to3D) return;
    const c = await ask('sora', '「言えるようになったら、町のみんなに話しかけてみて。\nいま、町へ行ってみる?」', [{ t: '町へ行く', main: true }, { t: 'またあとで' }]);
    if (c === 0) { away(); core.to3D(); }
  }
  async function mReview() {
    const k = await ask('sora', '「昨日覚えた単語、今日はもう忘れてた…\nそんなこと、ない?」', [{ t: 'ある!' }, { t: 'しょっちゅう…' }]);
    await say('sora', k === 0 ? '「だよね。ぼくもあるよ」' : '「大丈夫、みんなそうだよ」');
    await say('sora', '「忘れるのは、ふつうのこと。\n忘れかけたころに、また会う。それで、覚えていくんだ」');
    const a = await ask('sora', '「じゃあ、合わせて20分勉強するなら、どっちがいい?」', [{ t: '1日で 20分' }, { t: '5分ずつ 4日' }]);
    await say('sora', a === 1 ? '「そう! 日を分けると、何回も会えるから、\n忘れにくくなるんだ」' : '「20分もがんばれるのは、えらい!\nでも、日を分けたほうが、何回も会えて、忘れにくいよ」');
    await say('sora', '「このアプリでは『今日のふりかえり』で、\nその日に会った言葉を、カードで見直せるよ」');
    await say('sora', '「『まだ』にした言葉は、また別の日に出てくる。\nだから、安心して忘れていいんだ」');
    markDone('review');
    if (!core.review) return;
    const c = await ask('sora', '「今日のぶんを、見てみる?」', [{ t: '見てみる', main: true }, { t: 'またあとで' }]);
    if (c === 0) { away(); core.review.open({ mode: 'today' }); }
  }
  // ---- そら: レッスン ----
  async function lessons() {
    const i = await ask('sora', '「どのレッスンにする?」', [
      { t: '📖 読む・聞く', sub: 'チャンクで読んで、聞くお話' },
      { t: '✏️ 話す・書く', sub: '文を作るレッスン(つづきから)' },
      { t: '← もどる' }]);
    if (i === 2) return teach();
    if (!has('chunkchunk')) { await say('sora', '「ごめん、このアプリには、まだ入っていないんだ」'); return; }
    away(); core.openGame('chunkchunk', i === 0 ? { face: 'lesson', open: 'story' } : { face: 'lesson', lesson: 'next' });
  }
  async function teach(first) {
    const nx = nextM();
    const i = await ask('sora', first || '「なにを教えてほしい?」', [
      { t: '📘 勉強の仕方', sub: nx ? (waitToday() ? 'つづきは、また明日' : `つぎ: ${nx.title}`) : 'ぜんぶ聞いたよ(おさらい)', main: !!nx && !waitToday() },
      { t: '📖 レッスン', sub: '読む・聞く / 話す・書く' },
      { t: '🎮 チャンクボックス', sub: '英語のミニゲームのこと' },
      { t: 'またあとで' }]);
    if (i === 0) return methodMenu();
    if (i === 1) return lessons();
    if (i === 2) return mBox();
    close();
  }
  // ---- そら: 今日なにする? ----
  async function today() {
    const last = core.record && core.record.last && core.record.last();
    const resume = last && last.game && has(last.game) ? { t: `▶ つづきから`, sub: last.label || '' } : null;
    const W = await ask('sora', '「今日は、なにしたい?」', [...(resume ? [resume] : []), ...WANTS.map(x => ({ t: x.n })), { t: 'またあとで' }]);
    if (resume && W === 0) { away(); core.openGame(last.game, last.opts); return; }
    const wi = W - (resume ? 1 : 0); if (wi >= WANTS.length) { close(); return; }
    const T = await ask('sora', '「時間は、どのくらいある?」', TIMES.map(x => ({ t: x.n })));
    const M = await ask('sora', '「気分は?」', MOODS.map(x => ({ t: x.n })));
    const ok = p => !p.go.game || has(p.go.game);
    const rec = core.today.pick({ want: WANTS[wi].k, time: TIMES[T].k, mood: MOODS[M].k }).filter(ok).slice(0, 3);
    if (!rec.length) { await say('sora', '「ごめん、その組み合わせのは、まだないんだ。\nほかのにしてみて!」'); return today(); }
    const i = await ask('sora', '「それなら、これがおすすめ!」', [...rec.map((p, k) => ({ t: p.n, sub: k === 0 ? 'いちばんのおすすめ' : '', main: k === 0 })), { t: '← えらびなおす' }]);
    if (i >= rec.length) return today();
    away(); core.today.go(rec[i]);
  }
  // ---- はな: キャラストーリー ----
  async function stories() {
    const L = deps.storyList ? deps.storyList() : [];
    const first = L.findIndex(e => !e.done), open = i => admin() || L[i].done || first < 0 || i <= first;
    const i = await ask('hana', '「どのお話を見る?」', [...L.map((e, k) => ({ t: e.label ? `${e.label}「${e.title}」` : `第${e.no}話「${e.title}」`, mark: e.done ? '✓' : open(k) ? '▶' : '🔒', sub: e.done ? 'もう一度見る' : open(k) ? (e.started ? 'つづきから' : 'つぎはこれ!') : '前のお話を見ると、見られるよ', off: !open(k), main: k === first })), { t: 'またあとで' }]);
    if (i >= L.length) { close(); return; }
    if (!open(i)) { await say('hana', '「そのお話は、前のお話を見てからね!」'); return stories(); }
    away(); deps.openStory && deps.openStory(L[i].i);
  }
  return {
    sora: (first) => run(() => teach(first)),
    today: () => run(today),
    stories: () => run(stories),
    close,
    get open() { return !!ov; },
  };
}
