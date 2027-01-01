import { loadDict } from '../en_data.js';
import { portrait } from '../../../ui/portraits.js';
import { show } from '../show.js';
import { studio } from './studio.js';
import { levels, poolFor, readingTime as readTime, hintTime, spell, pos, drawSet, points, heat, hintName, reveal, valid, think, decide, share, guess, lineup, tourney, STAGES } from './rules.js';
import { skin } from './skin.js';
// ワードバズ: 8人の勝ち抜き早押し(8→4→2→優勝)。決まりは rules.js、会場は studio.js、音は ../show.js
export default { id: 'wordbuzz', title: 'ワードバズ！', icon: '⚡', desc: '8人の勝ち抜き早押し英単語', en: true, start };
const assetBase = new URL('gamebox/', document.currentScript?.src || document.baseURI);
const cachesByLevel = new Map();
async function loadBank(lv) {
  if (cachesByLevel.has(lv)) return cachesByLevel.get(lv);
  const url = new URL('oewn26-' + lv + '.json?v=3', assetBase);
  const task = (async () => {
    let cache;
    try {
      cache = await window.caches?.open('wordbuzz-oewn-2026-v3');
    } catch {}
    let hit;
    try {
      hit = await cache?.match(url);
    } catch {}
    const r = hit || (await fetch(url));
    if (!r.ok) throw Error('dictionary');
    const rows = await r.clone().json();
    if (
      String(lv).startsWith('ja-')
        ? !rows?.translations || !rows.license
        : !Array.isArray(rows) || rows.length < 8
    )
      throw Error('dictionary');
    if (cache && !hit)
      try {
        await cache.put(url, r);
      } catch {}
    return rows;
  })();
  cachesByLevel.set(lv, task);
  try {
    return await task;
  } catch (e) {
    cachesByLevel.delete(lv);
    throw e;
  }
}

const num = (n) => Math.round(n).toLocaleString();
const TH = ['st', 'nd', 'rd'];
function start({ host, town, ctx, enter, exit, finish, cancel }) {
  host.className = 'wbz';
  host.innerHTML = '<style>' + skin + '</style><div class="showtime"><canvas class="stage3"></canvas><div class="arena"></div><div class="fx"></div></div>';
  const $ = (s) => host.querySelector(s),
    wrap = $('.showtime'),
    ui = $('.arena'),
    fx = $('.fx'),
    scene = studio($('.stage3'), town);
  const sound = show({ sfx: ctx.audio?.sfx ?? 0.7, bgm: ctx.audio?.bgm ?? 0.5 }),
    store = ctx.storage;
  const myLook = ctx.player?.look === 'ren' ? 'ren' : 'mio',
    myName = ctx.player?.name || 'あなた';
  let choice = false, level, best, bestPts, streak = 0;
  const recordKey = () => choice ? 'opt:wordbuzz:choice' : 'opt:wordbuzz';
  function readRecord() {
    const saved = store?.get(recordKey()) || {};
    level = levels[saved.lv] && Number.isInteger(saved.lv) ? saved.lv : 0;
    best = saved.best || 0;
    bestPts = saved.pts || 0;
  }
  // set は全体を置き換える。出場時も結果時も同じ3項目を保存する。
  function saveRecord() {
    store?.set(recordKey(), { lv: level, best, pts: bestPts });
  }
  readRecord();
  let cup, people, translations, dict, deck, question, history = [];
  let phase = 'menu', closed = false, paused = false, frame, last = performance.now(), now = 0, token = 0, until = 0, queue = [];
  let showJapanese = false, delay, tried, shared, count, stage, mask, typed, deadline, thinkAt, missed, botChoice, botAnswer, cooldown, remaining, interrupted, started, spot, showed, visibleTick, warned;
  const on = (sel, fn) => ($(sel).onclick = fn);
  const play = (k, v, r) => sound.play(k, v, r);
  const name = (i) => (i ? people[i].name : myName);
  const face = (i) => portrait(i ? people[i].id : 'self_' + myLook);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => '&#' + c.charCodeAt(0) + ';');
  const touch = () => sound.unlock();
  host.addEventListener('pointerdown', touch);
  touch();
  const after = (sec, fn) => { queue.push([now + sec, fn]); queue.sort((a, b) => a[0] - b[0]); };
  // ---- 派手な見せ方 ----
  function shout(html, cls = '', sec = 1) {
    fx.querySelector('.shout')?.remove();
    const o = document.createElement('div');
    o.className = 'shout ' + cls;
    o.innerHTML = html;
    fx.append(o);
    after(sec, () => o.remove());
  }
  function flash(color) {
    const o = document.createElement('div');
    o.className = 'flash';
    o.style.background = color;
    fx.append(o);
    setTimeout(() => o.remove(), 500);
  }
  function confetti(n = 46) {
    const o = document.createElement('div');
    o.innerHTML = Array.from({ length: n }, (_, i) => `<i class="chip" style="left:${(i * 37) % 100}%;background:${['#ffd400', '#19e3ff', '#ff2d55', '#fff', '#5dff9b'][i % 5]};--dx:${((i * 13) % 30) - 15}cqw;animation-delay:${(i % 11) * 0.06}s"></i>`).join('');
    fx.append(o);
    setTimeout(() => o.remove(), 3200);
  }
  function speak(word) {
    try {
      if (!window.speechSynthesis || ctx.audio?.sfx === 0) return;
      const u = new SpeechSynthesisUtterance(word);
      u.lang = 'en-US';
      u.rate = 0.87;
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(u);
    } catch {}
  }
  function modal(body) {
    paused = true;
    sound.sleep(true);
    const d = document.createElement('div');
    d.className = 'veil';
    d.innerHTML = '<div class="paper">' + body + '</div>';
    wrap.append(d);
    on('.resume', () => { d.remove(); unpause(); });
    return d;
  }
  function unpause() { paused = false; sound.sleep(false); last = performance.now(); }
  function pause() {
    if (paused || phase === 'menu' || phase === 'results' || closed) return;
    const d = modal('<h2>ひとやすみ</h2><button class="gold resume">つづける</button><button class="leaveMatch">対戦をやめる</button>');
    on('.leaveMatch', () => { d.remove(); unpause(); cancel?.(); menu(); });
  }
  // ---- 入口 ----
  let entrants;
  async function load() {
    const cur = ++token, b = $('.start');
    b.disabled = true;
    b.textContent = '出場者が入場中…';
    try {
      const bankId = level || 1, quizId = choice ? 'choice-' + level : bankId;
      const [loaded, ja] = await Promise.all([
        (ctx.wordBuzzBank || loadBank)(quizId),
        ctx.wordBuzzBank ? ctx.wordBuzzJa?.(bankId) : loadBank('ja-' + bankId),
        entrants ||= Promise.all(people.map((r, i) => scene.assign(i, i ? r.id : 'self:' + myLook))),
      ]);
      if (!loaded?.length) throw Error('辞書が空です');
      if (closed || cur !== token) return;
      if (choice && loaded[0][4]?.length !== 3) throw Error('4択辞書がありません');
      dict = choice ? loaded : poolFor(loaded, level);
      translations = ja;
      b.disabled = false;
      b.textContent = '出場する！';
      b.onclick = () => {
        if (closed || paused || phase !== 'menu' || cur !== token) return;
        saveRecord();
        streak = 0;
        enter(begin);
      };
    } catch (e) {
      if (closed || cur !== token) return;
      b.disabled = false;
      entrants = null;
      b.textContent = '再読み込み';
      b.onclick = load;
    }
  }
  const chips = () => people.map((_, i) => `<div class="chip2 c${i}" data-c="${i}"><img src="${face(i)}" alt=""><span></span><em></em></div>`).join('');
  function names() { for (const o of ui.querySelectorAll('[data-c]')) o.querySelector('span').textContent = name(+o.dataset.c).slice(0, cup.alive.length > 4 ? 4 : 9); }
  function selectMode(useChoice) {
    if (choice !== useChoice) {
      choice = useChoice;
      readRecord();
    }
    for (const b of ui.querySelectorAll('[data-mode]'))
      b.setAttribute('aria-pressed', String((b.dataset.mode === 'choice') === choice));
    for (const b of ui.querySelectorAll('[data-level]')) b.classList.toggle('on', +b.dataset.level === level);
    $('.caption').textContent = [
      best && '最高 ' + best + '連覇', bestPts && '自己ベスト ' + num(bestPts) + '点',
    ].filter(Boolean).join('　') || '正解した人から勝ち抜け！';
    load();
  }
  function menu() {
    phase = 'menu';
    queue = [];
    fx.replaceChildren();
    sound.music('buzz_title');
    people = [null, ...lineup()];
    entrants = null;
    cup = tourney(people);
    scene.place(cup.alive, 0, now, true);
    scene.frame(0.55);
    ui.innerHTML = `<div class="shade top"></div><div class="shade low"></div><button class="corner back" aria-label="戻る">‹</button><button class="corner help" aria-label="遊び方">?</button>
     <div class="title"><small>8 PLAYERS ★ 1 CHAMPION</small><b>WORD</b><b class="z">BUZZ!</b><i>ワードバズ</i></div>
     <div class="lobby"><div class="road"><span>8人</span><u>▶</u><span>4人</span><u>▶</u><span>一騎打ち</span><u>▶</u><span class="crown">👑優勝</span></div>
     <div class="chips n8">${chips()}</div>
     <div class="modes" role="group" aria-label="回答方法"><button data-mode="choice">4択で答える<small>初心者向け</small></button><button data-mode="type">英単語を入力</button></div>
     <div class="levels">${levels.map((t, i) => `<button data-level="${i}">${t}</button>`).join('')}</div>
     <button class="gold start" disabled></button><div class="caption"></div></div>`;
    names();
    on('.back', exit);
    on('.help', help);
    for (const b of ui.querySelectorAll('[data-level]')) b.onclick = () => { level = +b.dataset.level; $('.levels .on').classList.remove('on'); b.classList.add('on'); play('tap'); load(); };
    for (const b of ui.querySelectorAll('[data-mode]')) b.onclick = () => {
      const next = b.dataset.mode === 'choice';
      if (choice !== next) { play('tap'); selectMode(next); }
    };
    selectMode(choice);
  }
  function help() {
    const d = modal(`<h2>ワードバズ！</h2><p><strong>勝ち抜き戦</strong>　正解した人から次へ進めます。席が埋まったら、残った人はそこで脱落！</p>
     <p>STAGE 1：8人→4人（1問正解で勝ち抜け）<br>STAGE 2：4人→2人（2問正解）<br>FINAL：一騎打ち（3問先取）</p>
     <p><strong>4択で答える</strong> は、早押しに勝ったら英単語を1つ選びます（数字の1〜4でも選択）。<strong>英単語を入力</strong> はスペルを打ちます。自己ベストと連覇は回答方法ごとに記録します。</p>
     <p>英語の説明を見て、単語が浮かんだら <strong>PUSH</strong>！ 先に押した1人だけが、15秒以内に答えられます。間違えると3秒お休み。位置の合った文字は全員に見えます。</p>
     <p>早く答えるほど高得点（50点から、ヒントごとに10点ずつ下がる）。STAGE 2は2倍、FINALは3倍。優勝すると、連覇に挑戦できます。続けるほど相手が強くなります。</p>
     <p>入門は身近な500語。初級は1,500語。中級・上級は英英辞書の定義に挑戦。</p>
     <p class="credit"><a href="https://en-word.net/downloads" target="_blank" rel="noopener">Open English Wordnet 2026</a> · Open English Wordnet Community (derived from Princeton WordNet) · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a> · 中級・上級の定義と同義語を抜粋し、語義・説明・別解を一部変更</p><details class="credit"><summary>日本語WordNet 1.1 ／ 利用条件</summary><p>日本語の定義文を抜粋・一部編集し、未対応の訳を追加。</p><pre></pre></details><button class="gold resume">わかった！</button>`);
    d.querySelector('pre').textContent = translations?.license || '辞書を読み込み中です。';
  }
  // ---- 大会の流れ ----
  function begin() {
    if (closed || (phase !== 'menu' && phase !== 'results')) return;
    history = [];
    deck = drawSet(dict, level);
    started = now;
    fx.replaceChildren();
    queue = [];
    sound.music('buzz_game');
    sound.say('welcome');
    stageIntro();
  }
  function stageIntro() {
    phase = 'stage';
    count = 0;
    warned = false;
    const R = cup.rule, k = cup.stage;
    scene.place(cup.alive, k, now, k === 0);
    scene.frame(1);
    ui.innerHTML = `<div class="shade top"></div><div class="shade low"></div><div class="hud"><div class="stagename">${R.title}</div><div class="seats"></div><button class="pause" aria-label="一時停止">II</button><div class="chips n${R.n}">${cup.alive.map((i) => `<div class="chip2 c${i}" data-c="${i}"><img src="${face(i)}" alt=""><span></span><em></em></div>`).join('')}</div></div>
     <div class="speech"></div><div class="board"><div class="meta"></div><div class="meaning"></div><div class="letters"></div><div class="track"><i></i></div></div><div class="actions"></div>`;
    names();
    on('.pause', pause);
    hud();
    $('.board').style.visibility = 'hidden';
    flash('#fff');
    play('big');
    after(k ? 0.5 : 1.6, () => sound.say(R.voice));
    shout(`<b>${R.title}</b><span>${k === 2 ? '一騎打ち！' : `${R.n}人 → ${R.seats}人`}</span><u>${R.need}問正解で${k === 2 ? '優勝' : '勝ち抜け'}！</u>`, 'intro s' + k, 2.9);
    after(3.1, () => { $('.board').style.visibility = ''; scene.frame(0); nextQuestion(); });
  }
  function hud() {
    const R = cup.rule;
    $('.seats').innerHTML = cup.stage === 2 ? '3問先取' : `残り<b>${Math.max(0, cup.left())}</b>席` + Array.from({ length: R.seats }, (_, i) => `<i class="${i < cup.through.length ? 'full' : ''}"></i>`).join('');
    for (const i of cup.alive) {
      const o = $(`[data-c="${i}"]`);
      o.classList.toggle('safe', cup.through.includes(i));
      o.classList.toggle('me', !i);
      o.querySelector('em').innerHTML = cup.through.includes(i) ? (cup.stage === 2 ? 'WIN!' : 'SAFE') : R.need > 1 ? '★'.repeat(cup.wins[i]) + '<s>' + '★'.repeat(R.need - cup.wins[i]) + '</s>' : i ? '' : 'YOU';
    }
  }
  function nextQuestion() {
    ++count;
    phase = 'intro';
    question = deck();
    showJapanese = false;
    stage = 0;
    mask = [];
    tried = new Set();
    missed = new Set();
    shared = false;
    cooldown = people.map(() => 0);
    spot = null;
    scene.clearFocus();
    $('.speech').replaceChildren();
    $('.meta').innerHTML = '<span>第' + count + '問</span>';
    $('.meaning').textContent = '？';
    $('.meaning').style.fontSize = '';
    $('.letters').textContent = '';
    $('.actions').replaceChildren();
    ui.querySelectorAll('.tapped').forEach((o) => o.classList.remove('tapped'));
    bar(1, '#19e3ff');
    play('next');
    const R = cup.rule, point = cup.playing().filter((i) => cup.wins[i] === R.need - 1);
    if (cup.stage === 2 && point.length) { sound.say('point'); shout('MATCH POINT!', 'red', 1.1); }
    else if (cup.stage < 2 && cup.left() === 1 && !warned) { warned = true; sound.say('lastseat'); shout('残り1席！', 'red', 1.2); }
    else shout('Q' + count, 'q', 0.8);
    until = now + 1.25;
  }
  function renderDefinition() {
    const meaning = $('.meaning'),
      button = $('.lang');
    meaning.lang = showJapanese ? 'ja' : 'en';
    meaning.textContent = showJapanese ? translations.translations[question.word] : question.definition;
    if (button) {
      button.textContent = showJapanese ? '英語に戻す' : '日本語訳';
      button.setAttribute('aria-pressed', String(showJapanese));
    }
    meaning.style.fontSize = '';
    const limit = $('.board').clientHeight * 0.54;
    let size = parseFloat(getComputedStyle(meaning).fontSize);
    while (meaning.scrollHeight > limit && size > 12) meaning.style.fontSize = --size + 'px';
  }
  function drawHint() {
    const q = question,
      prior = mask.slice();
    mask = reveal(q, stage, mask);
    $('.meta').innerHTML = '<span>' + pos[q.p] + (stage ? '　' + q.word.length + '文字' : '') + '</span>' + (translations?.translations[q.word] ? '<button class="lang"></button>' : '') + '<b>' + points(stage) * cup.rule.bonus + '<small>点</small></b>';
    if ($('.lang')) on('.lang', () => { showJapanese = !showJapanese; renderDefinition(); play('tap'); });
    renderDefinition();
    if (!stage) $('.letters').style.setProperty('--cell', Math.min(7, 78 / q.word.length) + 'cqw');
    paintLetters(prior);
    const reading = stage ? 0 : readTime(level, q.definition);
    delay = hintTime(level) + reading;
    deadline = now + delay;
    plan(now + reading);
    visibleTick = -1;
    if (stage) play('hint');
  }
  function paintLetters(prior = []) {
    $('.letters').innerHTML = mask.length
      ? mask
          .map((c, i) => '<b class="' + (c && c !== prior[i] ? 'new' : '') + '">' + c.toUpperCase() + '</b>')
          .join('') + (stage ? '' : '…')
      : '分かったら、すぐ押そう！';
  }
  function plan(t) {
    const H = heat(cup.stage, streak);
    const c = cup.playing().filter((i) => i && !(level < 2 && missed.has(i))).sort(() => Math.random() - 0.5).slice(0, H.crowd);
    thinkAt = people.map((p, i) => (c.includes(i) ? t + think(p, Math.random, level) * H.quick : Infinity));
  }
  const lastHint = () => stage >= 3 && mask.filter((v) => !v).length <= 1;
  function ask(fresh) {
    phase = 'ask';
    spot = null;
    scene.clearFocus();
    $('.speech').replaceChildren();
    ui.querySelectorAll('.tapped').forEach((o) => o.classList.remove('tapped'));
    if (fresh) drawHint();
    else {
      paintLetters(mask);
      deadline = now + remaining;
      if (shared) { deadline = Math.max(deadline, now + 2.6); shared = false; }
      thinkAt = thinkAt.map((t) => Math.max(now + (level < 2 ? 2 : 1), t + now - interrupted));
    }
    $('.actions').innerHTML = '<div class="next">' + (lastHint() ? 'ラストチャンス！' : '次のヒント　' + hintName[Math.min(4, stage + 1)]) + '</div><button class="push"><b>PUSH!</b></button>';
    $('.push').onpointerdown = (e) => { e.preventDefault(); buzz(0); };
    $('.push').onclick = (e) => { if (!e.detail) buzz(0); };
    syncAsk();
  }
  function bar(fraction, color) {
    const fill = $('.track i');
    fill.style.transform = 'scaleX(' + Math.max(0, fraction) + ')';
    fill.style.background = color;
  }
  function syncAsk() {
    const push = $('.push'), wait = cooldown[0] - now, locked = wait > 0;
    if (push.disabled !== locked) push.disabled = locked;
    const label = locked ? 'お休み ' + Math.ceil(wait) : 'PUSH!', b = push.firstChild;
    if (b.textContent !== label) b.textContent = label;
    bar((deadline - now) / delay, deadline - now < 1.2 ? '#ff2d55' : '#19e3ff');
    if (lastHint() && Math.ceil(deadline - now) !== visibleTick) { visibleTick = Math.ceil(deadline - now); play('tick'); }
  }
  function buzz(i) {
    if (phase !== 'ask' || paused || cooldown[i] > now || !cup.playing().includes(i)) return;
    spot = i;
    interrupted = now;
    remaining = Math.max(0.1, deadline - now);
    phase = 'hit';
    until = now + 0.62;
    $('.actions').innerHTML = '<div class="reveal">' + esc(name(i)) + ' が押した！</div>';
    $(`[data-c="${i}"]`).classList.add('tapped');
    if (!mask.length) $('.letters').textContent = name(i) + ' の回答です！';
    bar(1, i ? '#ff2d55' : '#19e3ff');
    scene.react(i, 'buzz', now);
    play('push');
    shout(i ? esc(name(i)) + '！' : '回答権ゲット！', i ? 'red' : 'cy', 0.6);
  }
  function typing() {
    phase = 'type';
    typed = '';
    until = now + 15;
    showed = 0;
    if (choice) {
      $('.actions').innerHTML = '<div class="typing"><div class="entry"><b>正しい単語を選ぼう</b><span>15</span></div>' +
        '<div class="choices">' + question.choices.map((word, i) =>
          `<button data-choice="${i + 1}"><small>${i + 1}</small><b class="${word.length > 11 ? 'wide' : word.length > 7 ? 'long' : ''}">${esc(word)}</b></button>`).join('') +
        '</div><div class="keys"><button class="skip">パス</button></div></div>';
      for (const b of ui.querySelectorAll('[data-choice]')) b.onclick = () => key(b.dataset.choice);
      on('.skip', () => key('Escape'));
      return;
    }
    $('.actions').innerHTML = '<div class="typing"><div class="entry"><b></b><span>15</span></div>' + ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'].map((line, i) => '<div class="keys">' + [...line].map((c) => '<button data-key="' + c + '">' + c + '</button>').join('') + (i === 2 ? '<button class="erase" data-key="Backspace">⌫</button>' : '') + '</div>').join('') + '<div class="keys"><button class="skip" data-key="Escape">パス</button><button class="send" data-key="Enter">決定！</button></div></div>';
    for (const b of ui.querySelectorAll('[data-key]')) b.onclick = () => key(b.dataset.key);
    write();
  }
  function write() {
    $('.entry b').style.fontSize = Math.min(6, 108 / Math.max(1, typed.length)) + 'cqw';
    $('.entry b').textContent = typed || '英単語を入力';
    $('.entry b').style.opacity = typed ? '1' : '.6';
    $('.send').disabled = !typed;
  }
  function key(k) {
    if (paused || phase !== 'type') return;
    if (choice) {
      if (k === 'Escape') judge('');
      else if (/^[1-4]$/.test(k)) judge(question.choices[+k - 1]);
      return;
    }
    if (k === 'Enter') {
      if (typed) judge(typed);
      return;
    }
    if (k === 'Escape') {
      judge('');
      return;
    }
    if (k === 'Backspace') typed = typed.slice(0, -1);
    else if (/^[A-Za-z]$/.test(k) && typed.length < 32) typed += k.toUpperCase();
    else return;
    write();
    play('tap');
  }
  function judge(value) {
    if (valid(question, mask, value, stage)) return resolve(value.toLowerCase());
    phase = 'miss';
    const before = mask;
    if (spot) missed.add(spot);
    tried.add(value.toLowerCase());
    mask = share(question, mask, value);
    shared = mask.some((c, i) => c && c !== before[i]);
    paintLetters(before);
    until = now + 1.22;
    bar(1, '#ff2d55');
    play('no');
    scene.react(spot, 'miss', now);
    $('.actions').innerHTML = '<div class="reveal">' + (value ? '不正解' : spot ? '思い出せない！' : '時間切れ・パス') + '<b>' + value.toUpperCase() + '</b>' + esc(name(spot)) + (spot && level < 2 ? ' はこの問題お休み</div>' : ' は３秒お休み</div>');
    if (value) $('.reveal b').style.fontSize = Math.min(9, 98 / value.length) + 'cqw';
    if (spot) $('.speech').innerHTML = '<b>' + people[spot].no + '</b>';
    shout('×', 'bad', 0.76);
  }
  function learn(en) {
    if (ctx.wordBuzzBank) return;
    const part = question.p;
    loadDict(ctx.dictUrl || ctx.params?.dictUrl || undefined).then(({ byW }) => { const ja = byW.get(en)?.ps.find(([p]) => p === part)?.[1]; if (ja) ctx.emit('learn', { kind: 'word', en, ja, src: 'wordbuzz' }); }).catch(() => {});
  }
  function resolve(word) {
    const ok = !!word, en = word || question.word;
    phase = 'answer';
    until = now + 2.4;
    let r = null;
    if (ok) {
      r = cup.correct(spot, points(stage));
      play('yes');
      scene.react(spot, r.through ? 'through' : 'win', now);
      scene.pulse();
      hud();
      if (r.through && cup.stage < 2) {
        until = now + 3;
        after(0.75, () => { sound.say(spot ? 'correct' : 'through'); if (!spot) { play('safe'); play('cheer', 0.55); } shout(`<b>${spot ? esc(name(spot)) : 'SAFE!'}</b><span>${spot ? '勝ち抜け！' : '勝ち抜け決定！'}</span>`, spot ? 'safe up' : 'safe mine', 1.5); if (!spot) { confetti(70); flash('#ffd400'); } });
      } else sound.say('correct');
      shout('○', 'ok', 0.7);
      if (!spot) confetti();
    } else {
      play('no', 0.7);
      shout('時間切れ', 'bad', 0.83);
    }
    bar(1, ok ? '#2fe08a' : '#8a93b8');
    history.push({ en, translation: translations?.translations[question.word], definition: question.definition, side: ok ? spot : -1 });
    learn(en);
    $('.speech').innerHTML = ok && spot && !r.through ? '<b>' + people[spot].yes + '</b>' : '';
    $('.letters').textContent = '';
    $('.actions').innerHTML = '<div class="reveal">' + (ok ? esc(name(spot)) + '　＋' + r.gain + '点' : '正解は…') + '<b>' + en.toUpperCase() + '</b><button class="listen">▶ 発音</button></div>';
    $('.reveal b').style.fontSize = Math.min(11, 98 / en.length) + 'cqw';
    on('.listen', () => speak(en));
  }
  function afterAnswer() {
    fx.replaceChildren();
    if (count >= cup.rule.max && cup.left() > 0) cup.cutoff();
    if (cup.left() <= 0) return closeStage();
    if (cup.through.includes(0)) return fillRest();
    nextQuestion();
  }
  // あなたが先に抜けたら、残りの席は早送り
  function fillRest() {
    phase = 'fill';
    scene.frame(1);
    scene.clearFocus();
    $('.board').style.visibility = 'hidden';
    $('.actions').innerHTML = '<div class="battle">残りの席をめぐって激戦中…</div>';
    play('roll', 0.7);
    const step = () => {
      if (cup.left() <= 0) return after(0.7, closeStage);
      const i = cup.pickRest();
      cup.fill(i);
      hud();
      play('row');
      scene.react(i, 'through', now);
      shout(`<b>${esc(name(i))}</b><span>勝ち抜け！</span>`, 'safe', 0.75);
      after(0.85, step);
    };
    after(1, step);
  }
  function closeStage() {
    phase = 'close';
    scene.frame(1);
    const final = cup.stage === 2, out = cup.close();
    $('.board').style.visibility = 'hidden';
    $('.actions').replaceChildren();
    $('.speech').replaceChildren();
    scene.clearFocus();
    play('stop');
    shout(final ? '決着！' : 'ここまで！', 'red', 0.9);
    after(0.9, () => {
      play('trap');
      sound.say('out');
      out.forEach((i, k) => { scene.react(i, 'drop', now + k * 0.12); $(`[data-c="${i}"]`).classList.add('dead'); });
      shout(out.includes(0) ? '<b>OUT…</b><span>脱落</span>' : `<b>OUT!</b><span>${out.map((i) => '<i>' + esc(name(i)) + '</i>').join('')}</span>`, 'out', 1.7);
      if (out.includes(0)) { flash('#ff2d55'); after(1.35, () => play('aww')); }
    });
    after(2.9, () => {
      if (out.includes(0)) { cup.finishAll(); return results(); }
      if (final) return champion();
      cup.next();
      stageIntro();
    });
  }
  function champion() {
    phase = 'champ';
    streak++;
    ui.replaceChildren();
    scene.place([0], 3, now);
    scene.frame(1);
    flash('#fff');
    play('fan');
    play('cheer');
    sound.music(null);
    after(1.7, () => sound.say(streak > 1 ? 'defend' : 'champ'));
    confetti(110);
    shout(`<b>CHAMPION!</b><span>${streak > 1 ? streak + '連覇達成！' : esc(myName) + ' 優勝！'}</span>`, 'champ', 4.4);
    for (let k = 1; k < 9; k++) after(k * 0.5, () => { scene.burst(((k * 37) % 7) - 3, 2.6 + (k % 3) * 0.8, -0.6, [0xffd400, 0xff2d55, 0x19e3ff][k % 3]); if (k % 4 === 0) confetti(60); });
    after(4.6, results);
  }
  // ---- 結果: 名前・点数・順位 ----
  function results() {
    phase = 'results';
    queue = [];
    fx.replaceChildren();
    sound.music(null);
    const table = cup.table(), r = cup.rank[0], won = r === 1, mine = cup.pts[0], improved = mine > bestPts;
    if (streak > best) best = streak;
    if (improved) bestPts = mine;
    saveRecord();
    finish({ min: Math.round((now - started) / 6) / 10, score: mine, opp: people[table[won ? 1 : 0]].id, won, correct: history.filter((q) => q.side === 0).length });
    if (!won) scene.place([table[0]], 3, now);
    scene.frame(0.12, -0.8);
    ui.innerHTML = `<div class="shade top"></div><div class="shade low"></div><div class="rankbig"><b>${r}<sup>${TH[r - 1] || 'th'}</sup></b><span>${won ? (streak > 1 ? streak + '連覇！' : '優勝！') : 'あなたは ' + r + '位'}</span><i>${improved ? '★ 自己ベスト更新！' : bestPts ? '自己ベスト ' + num(bestPts) + '点' : ''}</i></div>
     <div class="table">${table.map((i, k) => `<div class="line r${k + 1} ${i ? '' : 'mine'}" data-r="${k}"><em>${k + 1}</em><img src="${face(i)}" alt=""><b></b><strong>0</strong></div>`).join('')}
     <div class="foot">${won ? '<button class="gold again">連覇に挑戦！</button>' : '<button class="gold again">もう一度！</button>'}<button class="words">出た単語</button><button class="bye">終了</button></div></div>`;
    table.forEach((i, k) => { $(`[data-r="${k}"] b`).textContent = name(i); });
    play('roll', 0.5);
    for (let k = 7; k >= 0; k--) after(0.5 + (7 - k) * 0.27 + (k ? 0 : 0.6), () => { const o = $(`[data-r="${k}"]`); if (!o) return; o.classList.add('shown'); play(k ? 'row' : 'big', 1, k ? 1 + (7 - k) * 0.08 : 1); countUp(o.querySelector('strong'), cup.pts[table[k]]); });
    after(3.6, () => { $('.table')?.classList.add('over'); sound.music('buzz_title'); if (won) play('spark'); if (won) confetti(70); });
    on('.again', () => { if (won) { people = [null, ...lineup()]; } else { streak = 0; people = [null, ...lineup()]; } cup = tourney(people); again(); });
    on('.words', review);
    on('.bye', () => { menu(); });
  }
  async function again() {
    const b = $('.again');
    const label = b.textContent;
    b.disabled = true;
    b.textContent = '入場中…';
    try { await Promise.all(people.map((p, i) => (i ? scene.assign(i, p.id) : null))); } catch { return menu(); }
    if (!closed && phase === 'results') { b.disabled = false; b.textContent = label; if (enter) enter(begin); else begin(); }   // きょうの回数が終わっていたら、結果の画面のまま
  }
  function countUp(o, to) { let k = 0; const f = () => { k = Math.min(1, k + 0.06); o.textContent = num(to * (1 - (1 - k) ** 3)); if (k < 1 && !closed) requestAnimationFrame(f); }; f(); }
  function review() {
    let ja = false;
    const d = document.createElement('div');
    d.className = 'veil';
    const draw = () => { d.innerHTML = `<div class="paper"><h2>出た単語</h2><p>★ あなたの正解　押すと発音</p>${translations ? `<button class="lang rl">${ja ? '英語の説明' : '日本語訳'}</button>` : ''}<div class="review">${history.map((h, i) => `<button data-i="${i}"><b>${h.en}</b><span>${esc(ja ? h.translation || h.definition : h.definition)}</span>${h.side === 0 ? '★' : '▶'}</button>`).join('')}</div><button class="gold shut">閉じる</button></div>`; };
    draw();
    wrap.append(d);
    d.onclick = (e) => { const b = e.target.closest('[data-i]'); if (b) speak(history[+b.dataset.i].en); if (e.target.closest('.rl')) { ja = !ja; draw(); } if (e.target.closest('.shut')) d.remove(); };
  }
  function tick() {
    while (queue.length && queue[0][0] <= now) queue.shift()[1]();
    if (phase === 'intro' && now >= until) return ask(true);
    if (phase === 'ask') {
      if (now >= deadline) { if (lastHint()) return resolve(null); stage++; return ask(true); }
      syncAsk();
      for (const i of cup.playing().filter((i) => i).sort((a, b) => Math.max(thinkAt[a], cooldown[a]) - Math.max(thinkAt[b], cooldown[b]))) {
        if (now < thinkAt[i] || now < cooldown[i]) continue;
        thinkAt[i] = Infinity;
        if (level < 2 && missed.has(i)) continue;
        botChoice = decide(people[i], stage, level, question.p, mask, Math.random, heat(cup.stage, streak).boost);
        if (botChoice === 'guess') { botAnswer = guess(dict, question.p, mask, stage, tried); if (!botAnswer) continue; }
        if (botChoice !== 'pass') { buzz(i); break; }
      }
    } else if (phase === 'hit' && now >= until) {
      if (!spot) return typing();
      phase = 'cpu';
      if (botChoice === 'know') botAnswer = spell(people[spot], question.word, mask, level, tried);
      until = now + 0.95 + botAnswer.length * 0.085;
      $('.actions').innerHTML = '<div class="reveal">' + esc(name(spot)) + ' が回答中<b>•••</b></div>';
    } else if (phase === 'cpu' && now >= until) judge(botAnswer);
    else if (phase === 'type') {
      bar((until - now) / 15, until - now <= 3 ? '#ff2d55' : '#19e3ff');
      const left = Math.ceil(until - now);
      if (left <= 0) return judge('');
      if (left !== showed) { showed = left; $('.entry span').textContent = left; if (left <= 5) play('tick'); }
    } else if (phase === 'miss' && now >= until) { cooldown[spot] = now + 3; ask(false); }
    else if (phase === 'answer' && now >= until) afterAnswer();
  }
  function keyboard(e) {
    if (paused || e.ctrlKey || e.metaKey || e.altKey) return;
    if (phase === 'ask' && e.code === 'Space') { e.preventDefault(); if (!e.repeat) buzz(0); }
    else if (phase === 'type') {
      if (choice && !/^[1-4]$/.test(e.key) && e.key !== 'Escape') return;
      e.preventDefault(); if (!e.repeat || e.key === 'Backspace') key(e.key);
    }
  }
  const hidden = () => { if (document.hidden) pause(); };
  let drawn = -1;
  function loop(ms) {
    if (closed) return;
    const dt = Math.min(0.3, Math.max(0, (ms - last) / 1000));
    last = ms;
    if (!paused && !document.hidden) {
      now += dt;
      tick();
      if (now - drawn > 1 / 40) { scene.draw(now, Math.min(0.1, now - drawn)); drawn = now; }
    }
    frame = requestAnimationFrame(loop);
  }
  document.addEventListener('visibilitychange', hidden);
  window.addEventListener('keydown', keyboard);
  host.buzz = { scene, get now() { return now; }, get cup() { return cup; }, get phase() { return phase; }, get question() { return question; }, win: () => resolve(question.word), set spot(v) { spot = v; } };   // 確認用
  menu();
  frame = requestAnimationFrame(loop);
  return {
    stop() {
      closed = true;
      token++;
      cancelAnimationFrame(frame);
      window.removeEventListener('keydown', keyboard);
      document.removeEventListener('visibilitychange', hidden);
      host.removeEventListener('pointerdown', touch);
      window.speechSynthesis?.cancel();
      scene.dispose();
      sound.stop();
      host.replaceChildren();
    },
  };
}
