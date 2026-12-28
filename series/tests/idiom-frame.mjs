// 英ラボ:熟語・慣用句の枠の回帰テスト
//   node --test tests/idiom-frame.mjs   (先に node build.mjs。dist/town の部品を読む)
// 1) bargroup.js の並べ方(画面なし):同じ熟語の続くかたまりは枠1つ、間にほかの節が入れば分かれる など
// 2) 本物のエンジンと画面(jsdom):単語集の例文から「前置詞つき動詞・形容詞＋前置詞・分離型の句動詞・慣用句・従属節」を探して描き、
//    枠と札の数、熟語の語だけが確認カードを出すこと、[このままにする][変える]の動きを確かめる
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { groupBar } from '../games/eigonou/src/bargroup.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);

// ---------- 1) 並べ方だけ ----------
const P = (key, en, o = {}) => Object.assign({ key, en, ja: '', clause: 'm', cat: 'x', pos: 'noun' }, o);
const frames = segs => segs.filter(s => s.type === 'idm');

test('同じ熟語の続くかたまり(good + at math)は枠1つ・札1つ', () => {
  const g = { idg: 'm.idm', idm: 1, idf: 'be good at 〜' };
  const { segs } = groupBar([P('m.subj', 'she'), P('m.verb', 'is'), P('m.state', 'good', g), P('m.sobj', 'at math', Object.assign({ idmw: 'at' }, g))], 'm');
  assert.equal(frames(segs).length, 1);
  assert.deepEqual(frames(segs)[0].parts.map(p => p.key), ['m.state', 'm.sobj']);
  assert.equal(frames(segs)[0].idm, 1);
});

test('分離型の句動詞(turn + it + off)は、間の目的語も同じ枠に入る', () => {
  const g = { idg: 'm.idm', idm: 1, idf: 'turn off 〜' };
  const { segs } = groupBar([P('m.subj', 'I'), P('m.verb', 'turned', g), P('m.obj', 'it', { idg: 'm.idm', idin: 1 }), P('m.tail', 'off', g)], 'm');
  assert.equal(frames(segs).length, 1);
  assert.deepEqual(frames(segs)[0].parts.map(p => p.key), ['m.verb', 'm.obj', 'm.tail']);
});

test('ちがう熟語がとなり合えば、枠は2つ', () => {
  const { segs } = groupBar([P('m.lead', 'by the way,', { idg: 'm.lead', idm: 2 }), P('m.verb', 'look', { idg: 'm.idm', idm: 1 }), P('m.obj', 'at it', { idg: 'm.idm', idm: 1 })], 'm');
  assert.deepEqual(frames(segs).map(f => [f.idg, f.parts.length, f.idm]), [['m.lead', 1, 2], ['m.idm', 2, 1]]);
});

test('ほかの節(折りたたみ)が間に入ったら、そこで枠を閉じる。節の中の熟語は、その節を組み立てているときだけ枠になる', () => {
  const g = { idg: 'm.idm', idm: 1 }, s = { idg: 'm.conj.idm', idm: 1, clause: 'm.conj' };
  const parts = [P('m.verb', 'look', g), P('m.conj.c', 'when', { clause: 'm.conj' }), P('m.conj.v', 'give', s), P('m.conj.t', 'up', s), P('m.obj', 'at it', g)];
  const a = groupBar(parts, 'm').segs;
  assert.deepEqual(a.map(x => x.type), ['idm', 'fold', 'idm']);
  assert.equal(a[1].text, 'when give up');
  const b = groupBar(parts, 'm.conj').segs;
  assert.deepEqual(b.map(x => x.type), ['fold', 'ck', 'idm', 'fold']);   // when(接続詞)はふつうのかたまり、give up は枠
  assert.deepEqual(b[2].parts.map(p => p.key), ['m.conj.v', 'm.conj.t']);
});

test('文のはじめは大文字にして、文字の記録(texts)は前のまま', () => {
  const { segs, texts } = groupBar([P('m.verb', 'look', { idg: 'm.idm', idm: 1 }), P('m.obj', 'at it', { idg: 'm.idm', idm: 1 })], 'm', s => s[0].toUpperCase() + s.slice(1));
  assert.equal(segs[0].parts[0].en, 'Look');
  assert.deepEqual(texts, { 'm.verb': 'Look', 'm.obj': 'at it' });
});

// ---------- 2) 本物のエンジンと画面 ----------
test('単語集の例文で、熟語・慣用句の枠と確認カード', async () => {
  const { JSDOM, VirtualConsole, requestInterceptor } = require('jsdom');
  const esbuild = require('esbuild');
  const dist = path.join(root, 'dist/town');
  assert.ok(fs.existsSync(dist), '先に node build.mjs を実行してください');
  const errors = [];
  const vc = new VirtualConsole(); vc.on('jsdomError', e => { if (e.type !== 'css-parsing') errors.push(e.message); });
  const file = u => path.join(dist, new URL(u, 'https://example.test/').pathname);
  // 英ラボ本体(g/eigonou/eigo.js)は読まない:このテストの組み立て(下の bundle)に src/main.js を入れて、同じ部品を直接さわる
  const resources = () => ({ interceptors: [requestInterceptor(r => { const f = file(r.url); if (f.endsWith('/g/eigonou/eigo.js')) return new Response('', { headers: { 'Content-Type': 'application/javascript' } }); return new Response(fs.existsSync(f) && fs.statSync(f).isFile() ? fs.readFileSync(f) : '', { headers: { 'Content-Type': f.endsWith('.css') ? 'text/css' : 'application/javascript' } }); })] });
  const stubs = w => {
    w.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
    w.ResizeObserver = class { observe() {} disconnect() {} };
    w.HTMLElement.prototype.scrollIntoView = function () {};
    w.Element.prototype.animate = () => ({ cancel() {}, finished: Promise.resolve() });
    w.HTMLCanvasElement.prototype.getContext = () => ({ measureText: t => ({ width: String(t).length * 8 }) });
    w.speechSynthesis = { getVoices: () => [], cancel() {}, speak() {} };
    w.fetch = async u => { const f = file(u); return new Response(fs.existsSync(f) && fs.statSync(f).isFile() ? fs.readFileSync(f) : '', { status: fs.existsSync(f) ? 200 : 404 }); };
  };
  const bundle = await esbuild.build({
    stdin: {
      contents: `import {createCore} from './core/index.js';import {GAMES} from './games/index.js';import {createStore} from './core/store.js';
        import './games/eigonou/src/main.js';import * as E from './games/eigonou/src/engine.js';import * as PL from './games/eigonou/src/play.js';import * as PS from './games/eigonou/src/playsent.js';
        window.__APP__={base:'https://example.test/',grants:['sub:all']};createStore('core').set('tut:eigonou',1);
        const core=createCore(window.__APP__);window.qa={core,games:GAMES,E,PL,PS};`,
      resolveDir: root, loader: 'js'
    },
    bundle: true, write: false, format: 'iife', loader: { '.html': 'text', '.css': 'text', '.json': 'json' }, logLevel: 'silent'
  });
  const dom = new JSDOM('<!doctype html><body>', { url: 'https://example.test/', runScripts: 'dangerously', resources: resources(), pretendToBeVisual: true, virtualConsole: vc, beforeParse: stubs });
  const w = dom.window, d = w.document;
  try {
    w.eval(bundle.outputFiles[0].text);
    const { core, games, E, PL, PS } = w.qa;
    const T0 = Date.now(); await core.host.open(games.eigonou); if (process.env.IDIOM_DEBUG) console.error('open', Date.now() - T0, 'ms');
    // 単語集の例文(前もって作ったデータ)をそのまま読む
    for (const f of fs.readdirSync(path.join(root, 'core/dict/exc')).filter(f => f.endsWith('.js') && f !== 'index.js')) w.eval(fs.readFileSync(path.join(root, 'core/dict/exc', f), 'utf8'));
    const EXC = w.__csExc; assert.ok(Object.keys(EXC).length > 3000, '単語集の例文');
    const load = h => { const x = EXC[h]; PS.loadPlay(PS.playExc({ en: x.en, ja: x.ja, exc: x })); PL.APP.active = 'main'; PL.renderBar(); };
    const partsNow = () => E.sentenceParts(PL.APP.S);
    // 種類ごとに、はじめに見つかった例文を使う(データが変わっても、その種類の文が1つはあること自体も確かめる)
    const want = {
      '前置詞つき動詞': ps => ps.some(p => p.idmw && p.cat === 'obj' && p.clause === 'm'),
      '形容詞＋前置詞': ps => ps.some(p => p.idmw && p.key.endsWith('sobj') && p.clause === 'm'),
      '分離型の句動詞': ps => ps.some(p => p.idin && p.clause === 'm'),
      '慣用句': ps => ps.some(p => p.idm === 2 && p.clause === 'm'),
      '従属節': ps => ps.some(p => p.idg && p.clause !== 'm') || (ps.some(p => p.idg && p.clause === 'm') && ps.some(p => p.clause && p.clause !== 'm' && p.en))
    };
    // 例文データ(前もって作った枠)だけを見て候補をしぼり、候補だけ組み立てて確かめる(全部を組み立てると遅いため)
    const items = x => x.w || [], verbIt = x => items(x).filter(i => i.kind === 'verbs');
    const pre = {
      '前置詞つき動詞': x => x.c.obj && x.c.pred && x.c.pred.k === 'v' && verbIt(x).some(i => i.prep),
      '形容詞＋前置詞': x => x.c.sobj && x.c.pred && x.c.pred.k === 's',
      '分離型の句動詞': x => x.c.obj && verbIt(x).some(i => i.sep && i.tail),
      '慣用句': x => items(x).some(i => i.idm === 2),
      '従属節': x => Object.values(x.c.subs || {}).some(v => v && v.c) && verbIt(x).some(i => i.prep || i.tail)
    };
    const found = {};
    for (const k in want) {
      for (const h of Object.keys(EXC).filter(h => { try { return pre[k](EXC[h]); } catch (e) { return false; } }).slice(0, 40)) {
        try { load(h); } catch (e) { continue; }
        if (want[k](partsNow())) { found[k] = h; break; }
      }
    }
    const missing = Object.keys(want).filter(k => !found[k]);
    // 分離型・形容詞＋前置詞が単語集の例文にない場合は、エンジンの語で組んだ文で確かめる(下の手作りの文)
    const report = [];
    const checkBar = (label) => {
      const act = PL.APP.active === 'main' ? 'm' : PL.APP.active;
      const ps = partsNow().filter(p => !p.subStart && !p.subEnd && (PL.APP.finished || p.clause === act));   // 完成した文は、全部の節を並べて見せる
      const groups = [...new Set(ps.filter(p => p.idg).map(p => p.idg))];
      const fr = [...d.querySelectorAll('#chunks .idmw')];
      assert.equal(fr.length, groups.length, `${label}: 熟語の枠の数 ${fr.length} / 熟語 ${groups.length}`);
      for (const g of groups) {
        const el = fr.find(f => f.dataset.frame === g); assert.ok(el, `${label}: ${g} の枠`);
        assert.equal(el.querySelectorAll('.idmt').length, 1, `${label}: 札は1つ`);
        assert.deepEqual([...el.querySelectorAll('.ck')].map(b => b.dataset.key), [...ps.filter(p => p.idg === g).map(p => p.key)], `${label}: 枠の中のかたまり`);
      }
      assert.deepEqual([...d.querySelectorAll('#chunks .ck[data-idg]')].map(b => b.dataset.key), [...ps.filter(p => p.idm).map(p => p.key)], `${label}: 確認カードを出すのは熟語の語だけ`);
      report.push(`${label}: ${PL.APP.S.main ? d.querySelector('#chunks').textContent.replace(/\s+/g, ' ').trim().slice(0, 60) : ''} → 枠${fr.length}`);
      return { ps, fr };
    };
    const tapCard = (label) => {
      const b = d.querySelector('#chunks .ck[data-idg]'); assert.ok(b, `${label}: 熟語の語`);
      const k = +b.dataset.idm, idf = b.dataset.idf, idj = b.dataset.idj, before = d.querySelector('#chunks').innerHTML;
      b.click();
      let card = d.querySelector('.idmcard'); assert.ok(card, `${label}: 確認カードが出る`);
      assert.equal(card.querySelector('.hd b').textContent, idf, `${label}: 熟語の形`);
      assert.equal(card.querySelector('.mean').textContent, idj, `${label}: 意味`);
      assert.equal(card.querySelector('.hd .idmt').textContent, k === 2 ? '慣用句' : '熟語');
      assert.equal(card.querySelector('.chg').textContent, k === 2 ? 'ほかの言葉にする' : '変える');
      card.querySelector('.ok').click();   // このままにする
      assert.equal(d.querySelector('.idmcard'), null, `${label}: 閉じる`);
      assert.equal(d.querySelector('#chunks').innerHTML, before, `${label}: このままにすると何も変わらない`);
      d.querySelector('#chunks .ck[data-idg]').click(); card = d.querySelector('.idmcard');
      card.querySelector('.chg').click();   // 変える → ふつうの入れかえへ進む(同じ熟語では、もうカードを出さない)
      assert.equal(d.querySelector('.idmcard'), null, `${label}: 変えるでカードが閉じる`);
      assert.ok(PL.APP.idmOk && Object.keys(PL.APP.idmOk).length, `${label}: 変えると決めた印`);
      const again = d.querySelector(`#chunks .ck[data-idg="${CSS_ESC(b.dataset.idg)}"]`);
      if (again) { again.click(); assert.equal(d.querySelector('.idmcard'), null, `${label}: 2回目はカードなしで入れかえへ`); }
      PL.APP.idmOk = {};
    };
    const CSS_ESC = s => s.replace(/["\\]/g, '\\$&');
    // エンジンの語で組んだ文でも、必ず確かめる(報告の例 good + at math / 前置詞つき動詞 look at)
    const build = (label, o, check) => {
      const c = E.newClause('normal'); Object.assign(c, { tense: 'pres', keep: true }, o);
      PL.APP.S = { main: c }; PL.APP.active = 'main'; PL.APP.finished = true; PL.APP.idmOk = {}; PL.renderBar();
      if (process.env.IDIOM_DEBUG) console.error(label, JSON.stringify([...E.sentenceParts(PL.APP.S)].map(p => [p.key, p.en, p.idg || ''])));
      const r = checkBar(label); check && check(r); tapCard(label); return r;
    };
    build('形容詞＋前置詞(good at math)', { subj: 'p:she', pred: { k: 's', id: 'x_good' }, sobj: 't:math' }, ({ ps, fr }) => {
      assert.equal(fr.length, 1, '枠は1つ'); assert.equal(fr[0].querySelectorAll('.idmt').length, 1, '札は1つ');
      assert.deepEqual([...ps.filter(p => p.idg).map(p => p.en)], ['good', 'at math']);
      assert.equal(fr[0].querySelector('.idmu').textContent, 'at', '前置詞だけ熟語の線');
    });
    build('前置詞つき動詞(look at)', { subj: 'p:i', pred: { k: 'v', id: 'look' }, obj: 't:math', useObj: true }, ({ ps, fr }) => {
      assert.equal(fr.length, 1); assert.deepEqual([...ps.filter(p => p.idg).map(p => p.key)], ['m.verb', 'm.obj'], '動詞と「at＋目的語」が1つの枠');
      assert.equal(fr[0].querySelector('.idmu').textContent, 'at');
    });
    for (const k of Object.keys(want).filter(k => found[k])) {
      load(found[k]); PL.APP.idmOk = {}; PL.renderBar();
      checkBar(`${k}(${found[k]})`);
      if (k === '従属節') {
        // 節を組み立てているとき:主節は折りたたみ、節の中の熟語だけが枠
        const sk = [...new Set(partsNow().filter(p => p.clause && p.clause !== 'm').map(p => p.clause))][0];
        PL.APP.active = sk; PL.APP.finished = false; PL.renderBar(); checkBar(`${k}(${found[k]}・節を組み立て中)`);
        assert.ok(d.querySelector('#chunks .fold'), '主節は折りたたみ');
        PL.APP.active = 'main'; PL.APP.finished = true; PL.renderBar();
      }
      if (d.querySelector('#chunks .ck[data-idg]')) tapCard(`${k}(${found[k]})`);
    }
    console.log(report.join('\n') + (missing.length ? `\n単語集の例文に見つからなかった種類: ${missing.join('・')}(手作りの文で確かめる)` : ''));
    // 単語集にない種類は、エンジンの句動詞データで組んだ文で確かめる(分離型: 代名詞の目的語で turn it off の形)
    {
      const c = E.newClause('normal'); Object.assign(c, { subj: 'p:i', pred: { k: 'v', id: 'take_off' }, obj: 'p:it', tense: 'past', keep: true });
      const sepV = E.predV(c); assert.ok(sepV && sepV.sep && sepV.tail, '分離型の句動詞のデータ(take off)');
      PL.APP.S = { main: c }; PL.APP.active = 'main'; PL.APP.finished = true; PL.renderBar();
      const { ps } = checkBar(`分離型の句動詞(${sepV.en} ${sepV.tail})`);
      assert.ok(ps.some(p => p.idin), '間の目的語');
      tapCard('分離型の句動詞');
    }
    assert.deepEqual(errors, []);
  } finally { w.close(); }
});
