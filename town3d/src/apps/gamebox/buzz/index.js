import { loadDict } from '../en_data.js';
import { studio } from './studio.js';
import { effects } from './audio.js';
import {
  residents,
  levels,
  poolFor,
  readingTime as readTime,
  hintTime,
  spell,
  pos,
  drawSet,
  points,
  hintName,
  reveal,
  valid,
  think,
  decide,
  share,
  guess,
  leaders,
} from './rules.js';
import { skin } from './skin.js';
export default {
  id: 'wordbuzz',
  title: 'ワードバズ！',
  icon: '⚡',
  desc: '住人と早押し英単語',
  en: true,
  start,
};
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

function start({ host, town, ctx, enter, exit, finish, cancel }) {
  host.className = 'wbz';
  host.innerHTML =
    '<style>' +
    skin +
    '</style><div class="showtime"><div class="beams"></div><div class="arch"></div><canvas class="stage3"></canvas><div class="arena"></div><div class="fx"></div></div>';
  const $ = (s) => host.querySelector(s),
    wrap = $('.showtime'),
    ui = $('.arena'),
    fx = $('.fx'),
    scene = studio($('.stage3'), town);
  const sound = effects(ctx.audio?.sfx ?? 0.6),
    store = ctx.storage;
  const saved = store?.get('opt:wordbuzz') || {};
  let index = Math.max(
      0,
      residents.findIndex((r) => r.id === saved.id),
    ),
    level = levels[saved.lv] && Number.isInteger(saved.lv) ? saved.lv : 0;
  let cpu,
    phase = 'menu',
    closed = false,
    paused = false,
    frame,
    last = performance.now(),
    now = 0,
    token = 0;
  let translations,
    showJapanese = false,
    delay,
    dict,
    players,
    tried,
    shared;
  let scores,
    deck,
    round,
    stage,
    mask,
    question,
    history,
    typed,
    deadline,
    until,
    thinkAt,
    missed,
    botChoice,
    botAnswer;
  let cooldown,
    remaining,
    interrupted,
    started,
    spot,
    showed,
    visibleTick,
    flashUntil,
    hasPlayer = false;
  const on = (sel, fn) => ($(sel).onclick = fn);
  const play = (s) => sound.play(s);
  const who = ctx.player?.look === 'ren' ? 'self:ren' : 'self:mio';
  const name = (i) => (i ? players[i].name : 'あなた');
  function touch() {
    sound.unlock();
  }
  host.addEventListener('pointerdown', touch);
  function flash(s, d = 0.72) {
    fx.innerHTML = '<div class="shout">' + s + '</div>';
    flashUntil = now + d;
  }
  function confetti() {
    for (let i = 0; i < 52; i++) {
      const o = document.createElement('i');
      o.className = 'chip';
      o.style.cssText =
        'left:' +
        Math.random() * 100 +
        '%;background:' +
        ['#ffdd39', '#2cf9ff', '#fc3671', '#fff', '#82ff95'][i % 5] +
        ';--dx:' +
        (Math.random() * 30 - 15) +
        'cqw;animation-delay:' +
        Math.random() * 0.65 +
        's';
      fx.append(o);
    }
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
    const d = document.createElement('div');
    d.className = 'veil';
    d.innerHTML = '<div class="paper">' + body + '</div>';
    wrap.append(d);
    on('.resume', () => {
      d.remove();
      paused = false;
      last = performance.now();
    });
    return d;
  }
  function pause() {
    if (paused || phase === 'menu' || phase === 'results' || closed) return;
    const d = modal(
      '<h2>ひとやすみ</h2><button class="gold resume">つづける</button><button class="leaveMatch">対戦をやめる</button>',
    );
    on('.leaveMatch', () => {
      d.remove();
      paused = false;
      cancel?.();
      menu();
    });
  }
  async function choose(n) {
    index = (n + residents.length) % residents.length;
    cpu = residents[index];
    // Select a rival; the two other seats stay predictable when changing level.
    players = [null, cpu, residents[index ^ 1], residents[cpu.tier === 2 ? index - 2 : 2 + (index % 2)]];
    const cur = ++token;
    $('.pod').innerHTML =
      '<b>' +
      cpu.name +
      '</b>　<span class="stars">' +
      '★'.repeat(cpu.tier) +
      '☆'.repeat(3 - cpu.tier) +
      '</span><div class="tagline">' +
      cpu.style +
      '<br>＋ ' +
      players[2].name +
      '・' +
      players[3].name +
      '</div><div class="bulbs"></div>';
    $('.dots').innerHTML = residents.map((r, i) => (i === index ? '<b>●</b>' : '●')).join('');
    const b = $('.start');
    b.disabled = true;
    b.textContent = dict ? '入場中…' : '辞書を読み込み中…';
    try {
      const bankId = level || 1;
      const [loaded, ja] = await Promise.all([
        (ctx.wordBuzzBank || loadBank)(bankId),
        ctx.wordBuzzBank ? ctx.wordBuzzJa?.(bankId) : loadBank('ja-' + bankId),
        ...players.slice(1).map((r, i) => scene.assign(i + 1, r.id)),
        hasPlayer ? null : scene.assign(0, who),
      ]);
      if (!loaded?.length) throw Error('辞書が空です');
      if (closed || cur !== token) return;
      dict = poolFor(loaded, level);
      translations = ja;
      const credit = $('.credit pre');
      if (credit && ja) credit.textContent = ja.license;
      hasPlayer = true;
      b.disabled = false;
      b.textContent = '対戦スタート！';
      b.onclick = () => {
        store?.set('opt:wordbuzz', { id: cpu.id, lv: level });
        enter(begin);
      };
    } catch (e) {
      if (closed || cur !== token) return;
      b.disabled = false;
      b.textContent = '再読み込み';
      b.onclick = () => choose(index);
    }
  }
  function menu() {
    phase = 'menu';
    fx.replaceChildren();
    scene.layout(true);
    wrap.classList.add('select');
    ui.innerHTML = `<button class="corner back" aria-label="戻る">‹</button><button class="corner help">?</button>
   <div class="title"><small>★ WORD BUZZ ★</small>ワード<b>バズ！</b></div>
   <div class="pick"></div><button class="nav left" aria-label="前の相手">‹</button><button class="nav right" aria-label="次の相手">›</button>
   <div class="pod"></div><div class="dots"></div>
   <div class="levels">${levels.map((t, i) => '<button data-level="' + i + '" class="' + (level === i ? 'on' : '') + '">' + t + '</button>').join('')}</div>
   <button class="gold start" disabled>入場中…</button>
   <div class="caption">４人早押し　全５問</div>`;
    on('.back', exit);
    on('.help', () => {
      const panel =
        modal(`<h2>ワードバズ！</h2><p>英語の説明と品詞から、英単語が浮かんだら <strong>PUSH</strong>！ 先に押した１人だけが答えられます。「日本語訳」で説明を日本語に切り替えられます。点数や残り時間には影響しません。</p>
   <p>入門は身近な500語。初級は入門を含む1,500語。どちらもやさしい英文と日本語訳を用意しています。中級・上級では英英辞書の定義に挑戦！</p><p>最初は<strong>50点</strong>。文字数、最後の文字、頭文字、途中の文字の順にヒントが出ます。ヒントごとに10点ずつ下がり、最低10点です。</p>
   <p>答えは15秒以内に英字キーで入力。間違えると３秒間お休み。入門と初級では、間違えた住人はその問題の間お休みです。位置の合った文字は全員に公開！ 文字数が出る前の「…」は続きが未確定です。同じ語義の別解もヒントに合えば正解です。</p>
   <p>５問の合計点で勝負。同点なら最大３問の延長戦。★は相手の強さです。</p><p class="credit"><a href="https://en-word.net/downloads" target="_blank" rel="noopener">Open English Wordnet 2026</a> · Open English Wordnet Community (derived from Princeton WordNet) · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a> · 中級・上級の定義と同義語を抜粋し、語義・説明・別解を一部変更</p><details class="credit"><summary>日本語WordNet 1.1 ／ 利用条件</summary><p>日本語の定義文を抜粋・一部編集し、未対応の訳を追加。</p><pre></pre></details><button class="gold resume">わかった！</button>`);
      panel.querySelector('pre').textContent = translations?.license || '辞書を読み込み中です。';
    });
    const change = (d) => {
      play('tap');
      choose(index + d);
    };
    on('.left', () => change(-1));
    on('.right', () => change(1));
    let sx;
    const slide = $('.pick');
    slide.onpointerdown = (e) => {
      sx = e.clientX;
      slide.setPointerCapture(e.pointerId);
    };
    slide.onpointerup = (e) => {
      const d = e.clientX - sx;
      if (Math.abs(d) > 25) change(d < 0 ? 1 : -1);
    };
    for (const b of ui.querySelectorAll('[data-level]'))
      b.onclick = () => {
        level = +b.dataset.level;
        $('.levels .on').classList.remove('on');
        b.classList.add('on');
        choose(index);
        play('tap');
      };
    choose(index);
  }
  function begin() {
    if (closed || phase !== 'menu') return;
    wrap.classList.remove('select');
    scene.layout(false);
    scores = [0, 0, 0, 0];
    history = [];
    deck = drawSet(dict, level);
    round = 0;
    started = now;
    ui.innerHTML = `${players.map((r, i) => '<div class="score seat' + i + '"><span>' + name(i) + '</span><b>0</b></div>').join('')}
   <div class="round"></div><button class="pause" aria-label="一時停止">II</button><div class="speech"></div>
   <div class="board"><div class="meta"></div><div class="meaning"></div><div class="letters"></div><div class="track"><i></i></div></div>
   <div class="actions"></div>`;
    for (const el of ui.querySelectorAll('.score span'))
      if (el.textContent.length > 5) el.style.fontSize = '2.95cqw';
    on('.pause', pause);
    nextRound();
  }
  function nextRound() {
    ++round;
    phase = 'intro';
    question = deck();
    showJapanese = false;
    stage = 0;
    mask = [];
    tried = new Set();
    missed = new Set();
    shared = false;
    cooldown = [0, 0, 0, 0];
    spot = null;
    $('.round').innerHTML =
      (round > 5 ? '延長戦' : 'ROUND') + '<b>' + round + (round <= 5 ? ' / 5' : '') + '</b>';
    $('.speech').replaceChildren();
    $('.meta').textContent = '英単語を当てよう！';
    $('.meaning').textContent = '？';
    $('.meaning').style.fontSize = '';
    $('.letters').textContent = '';
    $('.actions').replaceChildren();
    ui.querySelectorAll('.score').forEach((o) => o.classList.remove('tapped'));
    bar(1, '#1786d4');
    play('intro');
    flash(round === 5 ? '最終問題！' : round > 5 ? '延長戦！' : '第 ' + round + ' 問', 1.05);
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
    const q = question;
    const prior = mask.slice();
    mask = reveal(q, stage, mask);
    $('.meta').innerHTML =
      '<span>' +
      pos[q.p] +
      (stage ? '　' + q.word.length + '文字' : '') +
      '</span>' +
      (translations?.translations[q.word] ? '<button class="lang"></button>' : '') +
      '<b>' +
      points(stage) +
      ' pt</b>';
    if ($('.lang'))
      on('.lang', () => {
        showJapanese = !showJapanese;
        renderDefinition();
        play('tap');
      });
    renderDefinition();
    if (!stage) {
      $('.letters').style.setProperty('--cell', Math.min(5.3, 74 / q.word.length) + 'cqw');
    }
    paintLetters(prior);
    const readingTime = stage ? 0 : readTime(level, q.definition);
    delay = hintTime(level) + readingTime;
    deadline = now + delay;
    plan(now + readingTime);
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
    thinkAt = players.map((c) => (c ? t + think(c, Math.random, level) : Infinity));
  }
  function lastHint() {
    return stage >= 3 && mask.filter((v) => !v).length <= 1;
  }
  function ask(fresh) {
    phase = 'ask';
    spot = null;
    $('.speech').replaceChildren();
    ui.querySelectorAll('.score').forEach((o) => o.classList.remove('tapped'));
    if (fresh) drawHint();
    else {
      paintLetters(mask);
      deadline = now + remaining;
      if (shared) {
        // Wait for the player to see the revealed letters. Do not reroll passes.
        deadline = Math.max(deadline, now + 2.6);
        shared = false;
      }
      thinkAt = thinkAt.map((t) => Math.max(now + (level < 2 ? 2 : 1), t + now - interrupted));
    }
    $('.actions').innerHTML =
      '<div class="next">' +
      (lastHint() ? 'ラストチャンス！' : '次のヒント　' + hintName[Math.min(4, stage + 1)]) +
      '</div><button class="push">PUSH!</button><div class="caption">早押しで回答権をゲット</div>';
    $('.push').onpointerdown = (e) => {
      e.preventDefault();
      buzz(0);
    };
    $('.push').onclick = (e) => {
      if (!e.detail) buzz(0);
    };
    syncAsk();
  }
  function bar(fraction, color) {
    const fill = $('.track i');
    fill.style.transform = 'scaleX(' + Math.max(0, fraction) + ')';
    fill.style.background = color;
  }
  function syncAsk() {
    const push = $('.push'),
      wait = cooldown[0] - now;
    const locked = wait > 0;
    if (push.disabled !== locked) push.disabled = locked;
    const label = wait > 0 ? 'お休み ' + Math.ceil(wait) + '秒' : 'PUSH!';
    if (push.textContent !== label) push.textContent = label;
    bar((deadline - now) / delay, deadline - now < 1.2 ? '#fa394e' : '#1786d4');
    if (lastHint() && Math.ceil(deadline - now) !== visibleTick) {
      visibleTick = Math.ceil(deadline - now);
      play('tick');
    }
  }
  function buzz(i) {
    if (phase !== 'ask' || paused || cooldown[i] > now) return;
    spot = i;
    interrupted = now;
    remaining = Math.max(0.1, deadline - now);
    phase = 'hit';
    until = now + 0.58;
    $('.actions').innerHTML = '<div class="reveal">' + name(i) + ' が先に押した！</div>';
    $('.seat' + i).classList.add('tapped');
    if (!mask.length) $('.letters').textContent = name(i) + ' の回答です！';
    bar(1, i ? '#ef2866' : '#008be7');
    scene.react(i, 'buzz', now);
    flash(i ? name(i) + '！' : '回答権ゲット！', 0.53);
    play('buzz');
  }
  function typing() {
    phase = 'type';
    typed = '';
    until = now + 15;
    showed = 0;
    $('.actions').innerHTML =
      '<div class="typing"><div class="entry"><b></b><span>15</span></div>' +
      ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM']
        .map(
          (line, i) =>
            '<div class="keys">' +
            [...line].map((c) => '<button data-key="' + c + '">' + c + '</button>').join('') +
            (i === 2 ? '<button class="erase" data-key="Backspace">⌫</button>' : '') +
            '</div>',
        )
        .join('') +
      '<div class="keys"><button class="skip" data-key="Escape">パス</button><button class="send" data-key="Enter">決定！</button></div></div>';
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
    const correct = valid(question, mask, value, stage);
    if (correct) return resolve(value.toLowerCase());
    phase = 'miss';
    const before = mask;
    if (spot) missed.add(spot);
    tried.add(value.toLowerCase());
    mask = share(question, mask, value);
    shared = mask.some((c, i) => c && c !== before[i]);
    paintLetters(before);
    until = now + 1.22;
    bar(1, '#fa394e');
    play('no');
    scene.react(spot, 'miss', now);
    $('.actions').innerHTML =
      '<div class="reveal">' +
      (value ? '不正解' : spot ? '思い出せない！' : '時間切れ・パス') +
      '<b>' +
      value.toUpperCase() +
      '</b>' +
      name(spot) +
      (spot && level < 2 ? ' はこの問題お休み</div>' : ' は３秒お休み</div>');
    if (value) $('.reveal b').style.fontSize = Math.min(7, 98 / value.length) + 'cqw';
    if (spot) $('.speech').innerHTML = '<b>' + players[spot].no + '</b>';
    flash('×', 0.76);
  }
  function resolve(word) {
    const correct = !!word,
      pt = points(stage);
    phase = 'answer';
    until = now + 2.9;
    if (correct) {
      scores[spot] += pt;
      $('.seat' + spot + ' b').textContent = scores[spot];
      scene.react(spot, 'win', now);
      play('yes');
      flash('○ 正解！', 0.8);
      confetti();
    } else {
      play('no');
      flash('時間切れ', 0.83);
    }
    bar(1, correct ? '#17bc89' : '#9085a2');
    const en = word || question.word;
    history.push({
      en,
      translation: translations?.translations[question.word],
      definition: question.definition,
      side: correct ? spot : -1,
    });
    if (!ctx.wordBuzzBank) {
      const part = question.p;
      loadDict(ctx.dictUrl || ctx.params?.dictUrl || undefined)
        .then(({ byW }) => {
          const ja = byW.get(en)?.ps.find(([p]) => p === part)?.[1];
          if (ja) ctx.emit('learn', { kind: 'word', en, ja, src: 'wordbuzz' });
        })
        .catch(() => {});
    }
    $('.speech').innerHTML = correct && spot ? '<b>' + players[spot].yes + '</b>' : '';
    $('.letters').textContent = '';
    $('.actions').innerHTML =
      '<div class="reveal">' +
      (correct ? name(spot) + '　＋' + pt + '点' : '正解は…') +
      '<b>' +
      en.toUpperCase() +
      '</b><button class="listen gold">▶ 発音</button></div>';
    $('.reveal b').style.fontSize = Math.min(7.5, 98 / en.length) + 'cqw';
    on('.listen', () => speak(en));
  }
  function result() {
    phase = 'results';
    fx.replaceChildren();
    const top = leaders(scores),
      winner = top.includes(0) ? (top.length === 1 ? 1 : 0) : -1;
    if (winner >= 0) {
      play('win');
      confetti();
    } else play('no');
    for (const i of top) scene.react(i, 'win', now);
    finish({
      min: Math.round((now - started) / 6) / 10,
      score: scores[0],
      opp: cpu.id,
      won: winner > 0,
      correct: history.filter((q) => q.side === 0).length,
    });
    $('.speech').replaceChildren();
    $('.pause').remove();
    $('.board').remove();
    $('.actions').remove();
    ui.querySelectorAll('.score').forEach((o) => o.classList.remove('tapped'));
    ui.insertAdjacentHTML(
      'beforeend',
      `<div class="results"><h2>${top.length > 1 ? (top.includes(0) ? '同点１位！' : '同点決着！') : name(top[0]) + 'の勝ち！'}</h2>
   <div>★ あなたの正解　タップで発音 ${translations ? '<button class="lang reviewLang">日本語訳</button>' : ''}</div><div class="review">${history.map((h, i) => '<button data-i="' + i + '"><b>' + h.en + '</b><span>' + h.definition + '</span>' + (h.side === 0 ? '★' : '▶') + '</button>').join('')}</div>
   <button class="gold again">対戦相手を選ぶ</button><button class="bye">チャンクボックスへ</button></div>`,
    );
    for (const b of ui.querySelectorAll('[data-i]')) b.onclick = () => speak(history[+b.dataset.i].en);
    if ($('.reviewLang')) {
      let ja = false;
      on('.reviewLang', () => {
        ja = !ja;
        $('.reviewLang').textContent = ja ? '英語に戻す' : '日本語訳';
        ui.querySelectorAll('[data-i] span').forEach((span, i) => {
          span.textContent = ja ? history[i].translation || history[i].definition : history[i].definition;
          span.lang = ja ? 'ja' : 'en';
        });
      });
    }
    on('.again', menu);
    on('.bye', exit);
  }
  function tick() {
    if (now >= flashUntil && fx.querySelector('.shout')) fx.querySelector('.shout').remove();
    if (phase === 'intro' && now >= until) return ask(true);
    if (phase === 'ask') {
      if (now >= deadline) {
        if (lastHint()) return resolve(null);
        stage++;
        return ask(true);
      }
      syncAsk();
      for (const i of [1, 2, 3].sort(
        (a, b) => Math.max(thinkAt[a], cooldown[a]) - Math.max(thinkAt[b], cooldown[b]),
      )) {
        if (now < thinkAt[i] || now < cooldown[i]) continue;
        thinkAt[i] = Infinity;
        if (level < 2 && missed.has(i)) continue;
        botChoice = decide(players[i], stage, level, question.p, mask);
        if (botChoice === 'guess') {
          botAnswer = guess(dict, question.p, mask, stage, tried);
          if (!botAnswer) continue;
        }
        if (botChoice !== 'pass') {
          buzz(i);
          break;
        }
      }
    } else if (phase === 'hit' && now >= until) {
      if (!spot) return typing();
      phase = 'cpu';
      if (botChoice === 'know') botAnswer = spell(players[spot], question.word, mask, level, tried);
      until = now + 0.95 + botAnswer.length * 0.085;
      $('.actions').innerHTML = '<div class="reveal">' + name(spot) + ' が回答中<b>•••</b></div>';
    } else if (phase === 'cpu' && now >= until) judge(botAnswer);
    else if (phase === 'type') {
      bar((until - now) / 15, until - now <= 3 ? '#fa394e' : '#008be7');
      const left = Math.ceil(until - now);
      if (left <= 0) return judge('');
      if (left !== showed) {
        showed = left;
        $('.entry span').textContent = left;
        if (left <= 3) play('tick');
      }
    } else if (phase === 'miss' && now >= until) {
      cooldown[spot] = now + 3;
      ask(false);
    } else if (phase === 'answer' && now >= until) {
      fx.replaceChildren();
      if (round >= 5 && (leaders(scores).length === 1 || round >= 8)) result();
      else nextRound();
    }
  }
  function keyboard(e) {
    if (paused || e.ctrlKey || e.metaKey || e.altKey) return;
    if (phase === 'ask' && e.code === 'Space') {
      e.preventDefault();
      if (!e.repeat) buzz(0);
    } else if (phase === 'type') {
      e.preventDefault();
      if (!e.repeat || e.key === 'Backspace') key(e.key);
    }
  }
  function hidden() {
    if (document.hidden) pause();
  }
  let drawn = -1;
  function loop(ms) {
    if (closed) return;
    const dt = Math.max(0, (ms - last) / 1000);
    last = ms;
    if (!paused && !document.hidden) {
      now += dt;
      tick();
      if (now - drawn > 1 / 40) {
        scene.draw(now, Math.min(0.1, now - drawn));
        drawn = now;
      }
    }
    frame = requestAnimationFrame(loop);
  }
  document.addEventListener('visibilitychange', hidden);
  window.addEventListener('keydown', keyboard);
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
