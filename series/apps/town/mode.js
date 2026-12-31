/* はじめの画面：「街であそぶ（3Dの町）」か「すぐに勉強・ゲーム（2Dの地図）」かを選ぶ。
   3Dの町は ../town3d で作り、g/town3d/town.js として読み込む。
   3Dの建物・住人から開くゲームは、2Dと同じ共通部品（core.host）で開く。セーブ・設定・記録は2Dと共通。 */
import { loadScript, versioned } from '../../core/host.js';
import { createStore } from '../../core/store.js';
import { ECON } from '../../core/economy.js';
import { PLAYS, playOf } from '../../core/plays.js';
import { catOfApp } from '../../core/daylog.js';
import { createHome, verText } from './home.js';
import { createEpisodes } from './episodes/view.js';
import { createLauncher } from './launcher.js';
import { createGuide } from '../../core/guide.js';
import './mode.css';

const st = createStore('town');
const bhist = () => { try { const h = JSON.parse(localStorage.getItem('hoshimiya:battlehist') || '{}'); return { n: h.n || 0, w: h.w || {} }; } catch (e) { return { n: 0, w: {} }; } };   // 戦闘の出題記録 { n:答えた数, w:{ 単語: [最後に答えたn, 0=正解/1=まちがい・なやんだ, 日本語] } }
// 3Dの町のアプリid → 2Dの施設（PLACES のキー）か、ゲームを直接
const ROUTE = {
  school: { place: 'school' },           // 学校
  library: { place: 'library' },         // 図書館
  chunkcards: { game: 'cards' },
  cinema: { game: 'stream' },             // 映画館＝Storyミング！          // カフェ＝チャンク・カード
};

export function createMode(core, { GAMES, enter, start2D, openStudy }) {

  // ---- 今日の表現:使っている人のAIで、表現・意味・例文・英語脳に入れる情報までまとめて作る(1日1回) ----
  const exprStore = createStore('core'), exprDay = () => new Date(Date.now() + 9 * 36e5).toISOString().slice(0, 10);
  let exprBusy = false;
  const exprToday = () => { const d = exprStore.get('exprDay'); return d && d.day === exprDay() && d.list && d.list.length >= 5 ? d.list : null; };
  async function genExpr() {
    if (exprBusy || exprToday() || !core.ai || !core.ai.ready) return; exprBusy = true;
    try {
      const seen = exprStore.get('exprSeen') || [], lv = core.level ? core.level.name() : '中級';
      const r = await core.ai.askJSON('You create English learning material for Japanese learners. Natural, correct English. Japanese meanings are short and natural.',
        `Give 5 useful everyday English phrasal verbs or idioms (level: ${lv}) that are NOT in this list: ${seen.slice(-80).join(', ') || '(none)'}.\nReturn a JSON array of exactly 5 objects: [{"kind":"verbs","en":"base verb, first word only (no 'to')","tail":"the rest after the first word, or empty","ja":"short Japanese meaning","past":"past form","pp":"past participle","fr":"intr | tr | both","t":["up to 3 of: food, drink, read, write, watch, sport, instr, game, music, lang, ride, thing, person, animal, any"],"e":"one emoji","ex":"one natural simple sentence using it","exja":"Japanese translation of the example","slots":{"subject":"pronoun","verb":"base verb including particles","verb_ja":"Japanese dictionary form","verb_fr":"intr or tr","object":"noun or empty","object_ja":"","time":"","time_ja":"","place":"","place_ja":"","manner":"","manner_ja":"","tense":"pres or past"}}]. For an idiom that is not a verb phrase use kind leads|states|times|places|manners|things|people instead and put the whole idiom in "en" with empty tail. The slots must match ex. Use empty strings for absent slots.`, 3000);
      const ok = ['leads', 'people', 'things', 'verbs', 'states', 'times', 'places', 'manners'];
      const list = (Array.isArray(r) ? r : []).filter(x => x && x.en && x.ja && x.ex && ok.includes(x.kind)).slice(0, 5).map(x => ({ en: (x.en + (x.tail ? ' ' + x.tail : '')).trim(), ja: x.ja, ex: x.ex, exja: x.exja || '', ai: { kind: x.kind, en: x.en, tail: x.tail || '', ja: x.ja, past: x.past, pp: x.pp, fr: x.fr, t: x.t, e: x.e, slots: x.slots } }));
      if (list.length >= 5) { exprStore.set('exprDay', { day: exprDay(), list }); exprStore.set('exprSeen', seen.concat(list.map(x => x.en)).slice(-200)); }
    } catch (e) { console.error(e); } finally { exprBusy = false; }
  }
  let town = null, box = null;
  // マージの回復ミッションから来たときは、クリアしたら「マージにもどる」ボタンを出す
  let retMerge = null; const dropRet = () => { document.getElementById('cs-ret-merge')?.remove(); };
  try {
    core.events.on((game, name, d = {}) => {
      if (name !== 'done' || !retMerge || !d.finished || d.play !== retMerge.id || Date.now() - retMerge.t > 6 * 36e5) return;
      dropRet(); const b = document.createElement('button'); b.id = 'cs-ret-merge'; b.textContent = '✨ミッションクリア! マージにもどる';
      b.style.cssText = 'position:fixed;left:50%;bottom:max(70px,env(safe-area-inset-bottom));transform:translateX(-50%);z-index:99999;border:0;border-radius:999px;padding:14px 22px;font:800 15px system-ui,sans-serif;color:#fff;background:linear-gradient(160deg,#ff9fb5,#ff6f91);box-shadow:0 4px 0 #c2335b,0 8px 20px rgba(0,0,0,.3)';
      b.onclick = () => { dropRet(); retMerge = null; try { core.host.close(); } catch (e) { } setTimeout(() => { try { town && town.openApp && town.openApp('merge'); } catch (e) { } }, 200); };
      document.body.appendChild(b);
    });
    core.host.onClose(() => dropRet());   // 先に閉じたら、ボタンも消す
  } catch (e) { }
  const launcher = createLauncher(core, { openApp: (id, p) => town && town.openApp(id, p), to2D: () => go('home'), openStudy });

  const episodes = createEpisodes(core, {
    play3d: async id => { await go('3d'); if (!town) throw new Error('町を開けませんでした'); if (town.quickStart) town.quickStart(); await new Promise(r => setTimeout(r, 1500)); document.body.classList.add('md-story3d'); let ok = false; try { ok = town.playStory ? await town.playStory(id) : false; } finally { document.body.classList.remove('md-story3d'); } if (ok) await go('home'); return ok; },
    games: GAMES, pauseTown: () => town?.pause(), resumeTown: () => town?.resume(),
    onStop: ({ departed }) => { if (!departed && !town) home.show(); },
    depart: async mode => {
      if (mode === '3d') { await go('3d'); if (!town) throw new Error('町を開けませんでした'); town.showArrival(); }
      else { stop3D(); document.body.classList.remove('md-3d-on'); home.hide(); }
    },
  });
  let lvLoaded = false;
  // そら・はなの案内(タイトル・町の中・「今日なにする?」から同じものを開く)
  core.guide = createGuide(core, {
    has: g => !!GAMES[g], storyList: () => episodes.list(), openStory: i => episodes.open(i),
    openTownApp: async id => { await go('3d'); if (!town) return; if (core.profile.name && town.quickStart) town.quickStart(); setTimeout(() => { try { town.openApp && town.openApp(id); } catch (e) { console.error(e); } }, 600); },
  });
  const home = createHome(core, { st, go3D: () => go('3d'), openFish: async () => { await go('3d'); if (town && core.profile.name && town.quickStart) { town.quickStart(); town.openApp && town.openApp('fishing'); } }, openStudy, has: g => !!GAMES[g], openEpisode: () => episodes.open(), episodeLabel: () => episodes.label(), episodeSub: () => episodes.sub(), episodeList: () => episodes.list(), openEpisodeAt: i => episodes.open(i) });

  // ---- Loading中のおさらい: 設定した言葉(単語の読み上げの設定)を、設定した向き・回数・秒数で読む(新しい単語は、まだ読みこんでいないので除く) ----
  // ブラウザは、画面を一度タップするまで音を出せない。タップ前は文字だけ送り、タップされたらその言葉から読み上げる
  function loadingDrill(bar) {
    const box = document.createElement('section'); box.className = 'md-drill';
    box.innerHTML = '<small>単語の読み上げ(設定で変えられます)</small><p><b></b><i>→</i><span></span></p><em></em><u>画面をタップすると、読み上げます</u>';
    bar.insertBefore(box, bar.firstChild);
    const eA = box.querySelector('b'), eB = box.querySelector('span'), eN = box.querySelector('em'), eTip = box.querySelector('u');
    const voiceOn = () => { try { return !!core.settings.get('voice'); } catch (e) { return false; } };
    if (!voiceOn()) eTip.remove();
    let alive = true, h = null;
    const ui = { show(x, info) { const p = core.aloud.pair(x, info); eA.textContent = p.a; eB.textContent = p.b; eA.classList.toggle('on', p.onA); eB.classList.toggle('on', p.onB); eN.textContent = `${info.i + 1} / ${info.n}`; } };
    core.aloud.collect({ noNew: true }).then(list => { if (!alive) return; if (!list.length) { box.remove(); return; } h = core.aloud.run(list.slice(0, 40), { loop: true, ui, fast: true }); }).catch(() => { box.remove(); });
    const tap = () => { if (!alive) return; eTip.remove(); if (h) h.restart(); };   // タップ: 音が出せるようになるので、いまの言葉を最初から読み直す
    bar.addEventListener('pointerdown', tap);
    return () => { alive = false; if (h) h.stop(); bar.removeEventListener('pointerdown', tap); try { core.speech.stop(); } catch (e) { } };
  }
  let preload = null;
  function startPreload() {
    if (preload) return preload;
    const bar = document.createElement('div'); bar.className = 'md-preload'; bar.innerHTML = '<span>Loading…</span><div><i></i></div>';
    document.body.appendChild(bar);
    const fill = bar.querySelector('i'), txt = bar.querySelector('span'), set = p => { const n = Math.min(100, Math.round(p * 100)) + '%'; fill.style.width = n; txt.textContent = 'Loading… ' + n + (texTag ? '  ' + texTag : '') + (stage ? '\n' + stage + '(' + Math.round((performance.now() - T0) / 1000) + '秒)' : ''); };
    let stage = ''; const T0 = performance.now(); const say = t => { stage = t; };   // いま何を読んでいるか
    let texTag = '';   // どちらの画質で読んでいるか(キャラの絵: 軽量 / 高画質)
    const trace = new URLSearchParams(location.search).get('bootstats') === '1';
    if (trace) performance.setResourceTimingBufferSize?.(3000);
    const stopDrill = autoOP ? () => {} : loadingDrill(bar);   // 待っている間、直近でまちがえた言葉を「英語 → 日本語」で出して読み上げる
    preload = (async () => {
      try {
        // 実行順は three → town のまま、転送だけを重ねる。
        const src = core.base + 'g/town3d/town.js';
        const link = document.createElement('link');
        link.rel = 'preload'; link.as = 'script'; link.href = versioned(src);
        document.head.appendChild(link);
        try {
          say('3Dのプログラムを読む'); set(0.01);
          await loadScript(core.base + 'g/town3d/three.js');
          say('町のプログラムを読む'); set(0.05);
          await loadScript(src);
        } finally { link.remove(); }
        // 必要な住人と動きの元だけを町側が保存・読込する。
        let tex = 'auto';
        try { tex = localStorage.getItem('hoshimiya:chartex') || tex; } catch {}
        const lite = tex === 'lite' || (tex !== 'hi' && matchMedia('(pointer:coarse)').matches);
        texTag = lite ? '(キャラの絵: 軽量)' : '(キャラの絵: 高画質)';
        const scriptsMs = Math.round(performance.now() - T0);
        const p1 = 0.1;
        set(p1); let tk = null;
        try { say('町を組み立てる'); const m = mount3D(); tk = setInterval(() => { try { const pt = town && town.progressText ? town.progressText() : ''; say(pt ? '町の準備: ' + pt : '町を組み立てる'); set(p1 + (0.99 - p1) * Math.min(1, (town && town.progress ? town.progress() : 0))); } catch (e) { } }, 250); await m; await Promise.race([town.ready, new Promise(r => setTimeout(r, 90000))]); suspend3D(); } catch (e) { console.error(e); try { stop3D(); } catch (e2) { } }
        if (tk) clearInterval(tk); set(1);
        if (trace && town) {
          try {
            const groups = {};
            for (const entry of performance.getEntriesByType('resource')) {
              if (entry.startTime < T0) continue;
              const path = new URL(entry.name).pathname;
              const type = /\/buildings\//.test(path) ? '景色' : /\/models(?:_lite)?\//.test(path) ? '人物' : path.endsWith('.js') ? 'JS' : 'その他';
              const g = groups[type] ||= { count: 0, bytes: 0, lastMs: 0 };
              g.count++; g.bytes += entry.transferSize || 0;
              g.lastMs = Math.max(g.lastMs, Math.round(entry.responseEnd - T0));
            }
            console.info('町の起動', { scriptsMs, totalMs: Math.round(performance.now() - T0), sinceBuildMs: town.bootTimings?.(), groups });
          } catch (e) { console.warn('起動計測', e); }
        }
      } catch (e) { console.error(e); }
      stopDrill(); bar.remove();
    })();
    return preload;
  }
  const forceIntro = /[?&]intro=1/.test(location.search);   // 確認用: ?intro=1 で、もう一度導入を見る
  const needIntro = () => { if (forceIntro) return true; if (/[?&]intro=0/.test(location.search)) return false; if (core.profile.name) return false; try { return !localStorage.getItem('hoshimiya:introDone'); } catch (e) { return false; } };
  let introOn = false;
  // OP中も既存のpreloadを共有。初めて街に入った時に名前入力・操作練習を行う。
  const opKey = 'cs:town:openingSeen';
  const seenOP = () => { try { return localStorage.getItem(opKey) === '1'; } catch { return false; } };
  const firstWithMovie = !!window.__APP__?.opening && needIntro() && !forceIntro;
  const autoOP = firstWithMovie && !seenOP();
  let pendingIntro = firstWithMovie;
  if (window.__APP__?.opening) {
    core.playOpening = async () => {
      const inTown = document.body.classList.contains('md-3d-on');
      if (inTown) town?.pause();
      try {
        if (!await home.playOpening(preload, inTown ? () => {
          suspend3D();
          document.body.classList.remove('md-3d-on');
        } : null)) core.ui.toast('オープニングを再生できませんでした');
      } finally {
        if (inTown && document.body.classList.contains('md-3d-on')) town?.resume();
      }
    };
  }
  startPreload();
  async function go(m) {
    if (m !== '3d') { suspend3D(); document.body.classList.remove('md-3d-on'); home.show(); return; }   // 町は捨てずに、止めて隠すだけ(次に入るときは読み込みなしですぐ入れる)   // 勉強部屋(ホーム)へ
    if (pendingIntro) {
      if (introOn) return;
      introOn = true;
      document.body.classList.add('md-story3d');
      try {
        await enterTown();
        if (town) { await town.intro(); pendingIntro = false; }
      } catch (e) {
        console.error(e);
        suspend3D(); document.body.classList.remove('md-3d-on');
        home.show({ text: '町の案内を開始できませんでした。' });
      } finally { introOn = false; document.body.classList.remove('md-story3d'); }
      return;
    }
    return enterTown();
  }
  async function enterTown() {
    if (preload) await preload;
    const enter = () => { home.remember({ kind: '3d' }); core.daylog.act('base', { cat: 'relax', label: '街を歩く' }); try { if (core.profile.name && !introOn && town.quickStart) town.quickStart(); } catch (e) { console.error(e); } };
    if (town) { home.hide(); document.body.classList.add('md-3d-on'); if (box) box.style.display = ''; try { town.resume(); } catch (e) { } enter(); return; }
    home.hide(); document.body.classList.add('md-3d-on');
    const wait = document.createElement('div'); wait.className = 'md-wait'; wait.textContent = '町を読みこんでいます…'; document.body.appendChild(wait);
    const fail = (why) => { wait.remove(); try { stop3D(); } catch (e) { } if (box) { box.remove(); box = null; } town = null; document.body.classList.remove('md-3d-on'); console.error(why); home.show({ text: '3Dの町を開けませんでした（' + (why && why.message ? String(why.message).slice(0, 80) : '読みこみに失敗') + '）。通信のよいところで、もう一度ためしてください。' }); };
    try { await loadScript(core.base + 'g/town3d/three.js'); await loadScript(core.base + 'g/town3d/town.js'); await startPreload(); }
    catch (e) { fail(e); return; }
    try { await mount3D(wait); } catch (e) { fail(e); return; }
    // 2回目からは、キャラ選択の画面を出さずに、そのまま町へ(はじめての人だけ、名前を決める画面)
    try { if (town && core.profile.name && !introOn && town.quickStart) town.quickStart(); } catch (e) { console.error(e); }
    // 管理者だけ、町に入って10秒ほど版(ビルド日時)を出す
    try { if (core.admin && core.admin.on()) { const v = document.createElement('div'); v.className = 'md-ver'; v.textContent = verText(); document.body.appendChild(v); setTimeout(() => v.remove(), 10000); } } catch (e) { }
  }
  async function mount3D(wait) {
    if (wait) { wait.remove(); core.daylog.act('base', { cat: 'relax', label: '街を歩く' }); }
    let entered = false;   // 前回のふりかえり・単語テストは、キャラをえらんで町に入ってから(タイトル画面のあいだは出さない)
    // テスト用: ?coins=10000 で3Dの町のコインを増やして始められる（この端末の保存だけが変わる）
    const qc = new URLSearchParams(location.search).get('coins');
    if (/^\d{1,6}$/.test(qc || '')) core.wallet.set(+qc, 'test');
    box = document.createElement('div'); box.className = 'md-town3d'; document.body.appendChild(box);
    if (wait) home.remember({ kind: '3d' });
    town = window.town3d = window.Hoshimiya.mount(box, {
      playerName: () => core.profile.name,
      setPlayerName: n => { try { core.profile.setName(n); } catch (e) { } },   // 導入で決めた名前を、2Dと共通の名前にする
      noTitle: () => introOn || pendingIntro,   // 導入の間は、3Dのタイトルを出さない   // 物語ではじめに入れた名前を、3Dのはじめの画面に入れておく
      wallet: core.wallet,   // コインは2Dと共通
      gems: { get: () => core.member.gems(), spend: n => core.member.spendGems(n, 'house'), add: n => core.member.addGems(n, 'shop'), onChange: f => core.member.onChange(f) },   // ダイヤも2Dと共通(自宅を広げる・部屋を増やす)
      house: ECON.house,
      member: { paid: () => core.member.isPaid(), owns: id => core.member.owns(id) },   // チャンクボックス(有料会員はゲーム機が無料)
      dictUrl: core.base + 'core/dict/data.js',   // 英語対戦ゲームの辞書
      tooEasy: en => { try { if (!lvLoaded) { lvLoaded = true; core.level.load().catch(() => { }); } return core.level.tooEasy(en); } catch (e) { return false; } },
      variety: () => { try { return core.record.variety(); } catch (e) { return 0; } },   // 今日クリアしたメインゲームの種類(住人のハートの倍率)
      studyFin: id => { try { return core.record.finOf(id); } catch (e) { return { n: 0, min: 0 }; } },   // その勉強を「最後までやった」回数と分
      studyPlays: id => { try { return core.record.playsOf(id); } catch (e) { return 0; } },
      studySec: () => { try { return core.daylog.totalSummary().by.study || 0; } catch (e) { return 0; } },   // マージゲーム: ほかの勉強の合計秒数(生成機のロック解除)
      lvStep: d => { try { return d ? core.level.step(d) : core.level.bandNote(); } catch (e) { return ''; } },   // 単語の範囲を ±1段(0なら今の範囲だけ返す)
      openTest: () => core.level.test(),   // 語彙数テスト(いつでも)
      // 物語の芝居から、2Dのゲーム(今スラなど)を開く。閉じたら resolve
      openGame: (id, o = {}) => id === 'useit' ? core.useit.tutorial() : new Promise(res => { const g = GAMES[id]; if (!g) { res(false); return; } let off = null, offE = null, last = null; if (o.closeOn) offE = core.events.on((game, name, dd) => { if (game === id) last = { name, ...(dd || {}) }; if (game === id && o.closeOn.includes(name)) { try { offE && offE(); } catch (e) { } setTimeout(() => { try { if (core.host.current === id) core.host.close(); } catch (e) { } }, o.closeDelay || 2500); } });   // 物語から: 1回おわったら自動で閉じて、話にもどる
 off = core.host.onClose(x => { if (x !== id) return; try { off && off(); } catch (e) { } try { town && town.resume(); } catch (e) { } res(last || true); }); Promise.resolve(core.host.open(g, o)).then(ok => { if (!ok) { try { off && off(); } catch (e) { } res(false); } }).catch(() => res(false)); }),
      // 物語の芝居から、共通の「読む画面」を開く。閉じたら resolve({ graded })
      preloadGame: (id, o = {}) => { const g = GAMES[id]; try { return g && g.preload ? Promise.resolve(g.preload({ base: core.base + 'g/' + g.id + '/', loadScript }, o)).catch(() => { }) : Promise.resolve(); } catch (e) { return Promise.resolve(); } },   // 物語のはじめに、その話で開くゲームのデータを先に読む
      openReader: (story, o = {}) => new Promise(res => { let graded = null; try { core.reader.open(story, { backLabel: '← 物語にもどる', ...o, onGrade: r => { graded = r; return ''; }, onClose: () => { try { town && town.resume(); } catch (e) { } res({ graded }); } }); } catch (e) { console.error(e); res({ graded: null }); } }),
      listenLv: () => { try { return core.level.lv || 1; } catch (e) { return 1; } },
      // 町の中で場所を移るときの読み込み画面(ゴルフ場・ビーチ)。立ち上げ時と同じ見た目で、待っている間は単語を読み上げる
      loadingScreen: title => { const bar = document.createElement('div'); bar.className = 'md-preload'; bar.innerHTML = '<span></span><div><i></i></div>'; document.body.appendChild(bar);
        const fill = bar.querySelector('i'), txt = bar.querySelector('span'); let stop = null; try { stop = loadingDrill(bar); } catch (e) { }
        const set = p => { const n = Math.min(100, Math.round(p * 100)) + '%'; fill.style.width = n; txt.textContent = title + ' ' + n; }; set(0);
        return { set, close() { try { stop && stop(); } catch (e) { } bar.remove(); } }; },   // 聞き取りエンカウントのレベル(1〜3。診断前は1)
      battleQs: async (n = 10, exclude = null) => {   // エンカウント戦闘用の4択(単語テストと同じ作り方)。その人のレベル帯の単語+まちがえた言葉。例文があれば ex に付ける
        // 出題の記録: 正解した言葉は150問ぶん、まちがい・なやんだ言葉は12問ぶん出さない(そのあと、苦手として優先して出す)
        const H = bhist(), pool = [], seen = new Set(exclude ? [...exclude] : []);
        for (const [k, v] of Object.entries(H.w)) if (H.n - v[0] < (v[1] === 0 ? 150 : 12)) seen.add(k);
        const add = (w, from) => { if (!w || !w.en || !w.ja || w.kind === 'sentence' || /\s/.test(w.en)) return; const k = w.en.toLowerCase(); if (seen.has(k)) return; seen.add(k); pool.push({ en: w.en, ja: w.ja, pos: w.pos, from }); };
        const weak = Object.entries(H.w).filter(([k, v]) => v[1] !== 0 && H.n - v[0] >= 12 && v[2]).sort((a, b) => a[1][0] - b[1][0]).slice(0, 3);   // まちがえた・なやんだ言葉(古い順)
        weak.forEach(([k, v]) => { seen.delete(k); add({ en: k, ja: v[2] }, 'weak'); });
        try { await core.level.load(); core.daylog.missed(14).filter(w => !core.level.tooEasy(w.en)).slice(0, 3).forEach(w => add(w, 'missed')); } catch (e) { }
        try { (await core.level.fillWords(Math.max(60, n * 6), seen, 2)).forEach(w => add(w, 'level')); } catch (e) { }
        const strong = pool.filter(w => w.from !== 'level'), rest = pool.filter(w => w.from === 'level');
        const qs = core.review.makeQs(strong.concat(rest.slice(0, Math.max(n, 12) - strong.length)), n, pool);
        for (const q of qs) { try { q.ex = await core.useit.example(q.w.en); } catch (e) { q.ex = null; } }
        return qs;
      },
      battleRecord: (q, ok, slow) => { try { const H = bhist(), k = q.w.en.toLowerCase(); H.n++; H.w[k] = [H.n, ok && !slow ? 0 : 1, q.ans]; const ks = Object.keys(H.w); if (ks.length > 500) ks.sort((a, b) => H.w[a][0] - H.w[b][0]).slice(0, ks.length - 400).forEach(x => delete H.w[x]); localStorage.setItem('hoshimiya:battlehist', JSON.stringify(H)); } catch (e) { } return core.review.record(q, ok, !!slow, 'battle'); },
      reviewWords: () => { const m = new Map(); try { [...core.daylog.missed(14), ...core.daylog.pending()].forEach(w => { if (w && w.en && w.ja && w.kind !== 'sentence') m.set(w.en.toLowerCase(), { en: w.en, ja: w.ja }); }); } catch (e) { } return [...m.values()]; },   // まちがえた言葉+まだ復習していない言葉(チャンクくんに乗っている間のおさらい)
      speak: (t, o) => core.speech.speak(t, o), speakStop: () => core.speech.stop(),
      aloudBand: el => core.aloud.band(el, { loop: true }),   // チャンクくんに乗っている間も、設定どおりに読む
      playOpening: core.playOpening,
      openAloud: () => core.aloud.open(),   // 町のせっていから「単語の読み上げ」を開く
      learn: core.learn,   // 単語ごとの学習の記録(英語の釣り堀とストミンで共通)
      openAdmin: core.admin && core.admin.on() ? () => core.admin.open() : null,   // 運営画面(?admin=1 のとき)
      photo: ECON.photo,   // 写真の枠(はじめ1枚・ダイヤで5枚まで)   // 自宅の広げ方の値段(core/economy.js)
      openLauncher: () => launcher.open(),   // 🎮 カテゴリ別の「ぜんぶの入口」
      features: ['study'],
      exprPool: () => { const t = exprToday(); if (t) return t; genExpr(); try { if (!core.dict.loaded) { core.dict.ready().catch(() => { }); return null; } return core.dict.phrases(); } catch (e) { return null; } },   // 毎日の表現のもと(AIがあればAIが作った今日の5つ・なければ辞書の熟語)
      medals: () => core.record.medals(),   // 勉強を続けたメダル(家の壁にかざれる)
      studyInfo: () => PLAYS.filter(p => p.mood !== 'game' && p.go && p.go.to !== '3d' && p.go.to !== 'test').map(p => ({ id: p.id, n: p.n, days: core.record.daysSince(p.id) })),   // しばらくしていない勉強(そら君が勧める)   // あなたの家に「勉強部屋」ボタンを出す
      switchLabel: 'タイトルにもどる',
      onSwitchMode: () => go('home'),
      openExternal(id) {
        const r = ROUTE[id]; if (!r) return false;   // ショップ・家・掲示板などは3Dの町の中で開く
        if (r.place) enter(r.place); else core.host.open(GAMES[r.game]);
        return true;
      },
      onEvent(name, d) {   // 3Dの町でしたことも、共通の記録に残す（ステータス・あとで課題やコインに使える）
        if (name === 'start') { if (d?.name && !core.profile.name) core.profile.setName(d.name); core.events.report('town3d', 'open'); if (!entered) { entered = true; setTimeout(() => { try { core.review && core.review.enter(); } catch (e) { } }, 1500); } }
        else if (name === 'talk') core.events.report('town3d', 'talk', { id: d?.id });
        else if (name === 'app:open') { document.body.classList.add('md-app-open'); if (!d?.solo) { core.events.report('town3d', 'app', { id: d?.id }); core.daylog.act('app', catOfApp(d?.id)); } if (d?.id === 'omikuji') core.review && core.review.mark('omikuji'); }   // 家・ショップなどを開いている間は「今日なにする?」を隠す
        else if (name === 'app:close') { document.body.classList.remove('md-app-open'); core.daylog.act('app', null); core.daylog.act('sub', null); core.daylog.act('chat', null); }
        else if (name === 'app:event' && d?.name === 'clear') core.events.report('fish', 'clear', { play: (d.data && d.data.play) || 'fish' });   // 町の釣り堀で1匹釣った
        else if (name === 'app:event' && d?.name === 'snap') { if (d.data) createStore('core').set('townInfo', d.data); }
        else if (name === 'app:event' && d?.name === 'study') { const x = d.data || {}; openStudy(x.tab ? { tab: x.tab, sec: x.sec || 'words' } : {}); }   // 町のノートボタン→勉強ノート(町のひみつの記録もいっしょに渡す)
        else if (name === 'app:event' && d?.name === 'act') core.daylog.act(d.data?.layer || 'sub', d.data?.cat ? { cat: d.data.cat, label: d.data.label } : null);   // 1日の記録:いま何をしているか
        else if (name === 'app:event' && d?.name === 'learn' && d.data?.kind === 'expr') { try { core.notebook.add({ en: d.data.en, ja: d.data.ja, kind: 'phrase', src: d.data.src || '今日の表現' }); if (d.data.ex) core.notebook.add({ en: d.data.ex, ja: d.data.exja || '', kind: 'short', src: d.data.src || '今日の表現' }); } catch (e) { console.error(e); } core.daylog.addWord(d.data); }   // ホールでもらった表現:勉強ノートにも入れる(ここから「使ってみる」→英ラボへ行ける)
        else if (name === 'app:event' && d?.name === 'learn') { if (d.data?.save) { try { core.notebook.add({ en: d.data.en, ja: d.data.ja, src: d.data.src || 'gamebox' }); core.ui.toast('ノートに入れました'); } catch (e) { } } else core.daylog.addWord(d.data); }   // 出会った単語・文
        else if (name === 'app:event' && d?.name === 'prepareExpr') {
          const { item, round, kind } = d.data;
          const label = ({golf:'ゴルフ', frisbee:'フリスビー'})[kind] || 'スポーツ';
          // 先に残す。準備が終わる前に英ラボへ移動しても、その場で組み立てられる。
          core.eigo.send([item], {id:round, label, local:true});
          const prepare = async () => {
            try {
              if (core.host.current) return;
              await loadScript(core.base + 'g/eigonou/eigo.js');
              if (core.host.current) return;
              const play = await window.__EIGONOU.prepare(item);
              if (play) core.eigo.prepared(round, item.en, play);
            } catch (e) { console.warn('英ラボで開くときに準備します', e); }
          };
          if (window.requestIdleCallback) window.requestIdleCallback(prepare, {timeout:1200});
          else setTimeout(prepare, 80);
        }
        else if (name === 'app:event' && d?.name === 'eigo') { try { core.eigo.send(d.data.items || [], d.data.label ? { label: d.data.label, id:d.data.round, local:!!d.data.round } : undefined); if (d.data.open) { core.ui.toast('英ラボを開いています…'); requestAnimationFrame(() => core.openGame('eigonou')); } } catch (e) { console.error(e); core.ui.toast('英ラボに渡せませんでした:' + String(e && e.message || e).slice(0, 80)); } }   // 英ラボの箱に入れる(次に英ラボを開くと自動で登録される)
        else if (name === 'app:event' && d?.name === 'bonus') { const n = Math.max(1, d.data?.n | 0), g = core.member.earn('once', 50 * n); if (g) { core.ui.toast(`メダルのごほうび +${g}コイン`); } }   // メダル(勉強を続けた日数)を新しくもらったら、1つにつき50コイン
        else if (name === 'app:event' && d?.name === 'guide') { const g = d.data || {}; if (g.who === 'sora') core.guide.sora(); else if (g.who === 'today') core.guide.today(); }   // 町のそら「教えて」
        else if (name === 'app:event' && d?.name === 'daily') core.review && core.review.open({ mode: 'today' });   // 「今日はここまで」
        else if (name === 'app:event' && d?.name === 'done') core.events.report('gamebox', 'done', d.data || {});   // 家のゲーム機の英語ゲーム(メダルの日数に入る)
        else if (name === 'app:event' && d?.name === 'play') { if (d.data?.back === 'merge') retMerge = { id: d.data.id, t: Date.now() }; const p = playOf(d.data?.id); if (p && core.today) core.today.go(p); }   // そら君が勧めた勉強を開く
        else if (name === 'note' && d?.text) core.events.report('town3d', 'word', { en: d.text, ja: d.meaning || '', kind: d.kind === 'quote' ? 'quote' : d.kind === 'sentence' ? 'short' : undefined });
      },
    });
  }
  function suspend3D() { document.body.classList.remove('md-app-open', 'tw-talking'); core.daylog.act('base', null); if (!town) return; try { town.pause(); } catch (e) { } if (box) box.style.display = 'none'; }
  function stop3D() { document.body.classList.remove('md-app-open', 'tw-talking'); core.daylog.act('base', null); if (!town) return; try { town.unmount(); } catch (e) { console.error(e); } box.remove(); town = null; box = null; }

  // ゲームを開いている間は3Dの町を止め、閉じたら再開する
  async function runIntro() {
    introOn = true; document.body.classList.add('md-story3d');   // 物語と同じく、2Dの帯やボタンは出さない
    try { await go('3d'); if (!town || !town.intro) throw new Error('no intro'); await town.intro(); }
    catch (e) { console.error(e); }
    introOn = false; document.body.classList.remove('md-story3d');
    suspend3D(); document.body.classList.remove('md-3d-on');
    home.show(); home.dropLogo && home.dropLogo();
  }
  core.events.on((game, name) => { if (name === 'open' && game !== 'town3d' && town) town.pause(); });
  const resume = () => { if (town) town.resume(); };

  return {
    start() {
      // はじめての人(名前がなく、導入をまだ見ていない): タイトルの前に、3Dの町で はな・そらの導入。おわったら、ロゴが降りてきてタイトルへ
      if (autoOP) {
        // 通信失敗や途中終了でも、次の起動で自動ダウンロードしない。
        try { localStorage.setItem(opKey, '1'); } catch {}
        home.playOpening(preload).then(ok => {
          if (!ok) home.show();
        });
        return;
      }
      if (!pendingIntro && needIntro()) { runIntro(); return; }
      home.show();
    },
    to3D: () => go('3d'),
    resume,
    get is3D() { return !!town; },
  };
}
