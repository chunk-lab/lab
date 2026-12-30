import { loadDict } from '../en_data.js';
import { studio } from './studio.js';
import { effects } from './audio.js';
import { residents, pos, drawSet, points, hintName, reveal, valid, think, decide } from './rules.js';
import { skin } from './skin.js';
export default {
  id: 'wordbuzz',
  title: 'ワードバズ！',
  icon: '⚡',
  desc: '住人と早押し英単語',
  en: true,
  start,
};
const baseDelay = 4.5;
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
    level = [1, 2, 3].includes(saved.lv) ? saved.lv : 1;
  let cpu,
    phase = 'menu',
    closed = false,
    paused = false,
    frame,
    last = performance.now(),
    now = 0,
    token = 0;
  let dict, delay;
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
  const name = (i) => (i ? cpu.name : 'あなた');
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
    const cur = ++token;
    $('.pod').innerHTML =
      '<b>' +
      cpu.name +
      '</b>　<span class="stars">' +
      '★'.repeat(cpu.tier) +
      '☆'.repeat(3 - cpu.tier) +
      '</span><div class="tagline">' +
      cpu.style +
      '</div><div class="bulbs"></div>';
    $('.dots').innerHTML = residents.map((r, i) => (i === index ? '<b>●</b>' : '●')).join('');
    const b = $('.start');
    b.disabled = true;
    b.textContent = dict ? '入場中…' : '辞書を読み込み中…';
    try {
      const [loaded] = await Promise.all([
        loadDict(ctx.dictUrl || ctx.params?.dictUrl || undefined),
        scene.assign(1, cpu.id),
        hasPlayer ? null : scene.assign(0, who),
      ]);
      if (!loaded?.list?.length) throw Error('辞書が空です');
      dict = loaded;
      if (closed || cur !== token) return;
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
   <div class="levels">問題　${['初級', '中級', '上級'].map((t, i) => '<button data-level="' + (i + 1) + '" class="' + (level === i + 1 ? 'on' : '') + '">' + t + '</button>').join('')}</div>
   <button class="gold start" disabled>入場中…</button>
   <div class="caption">全５問　早押しで答える権利をゲット！</div>`;
    on('.back', exit);
    on('.help', () =>
      modal(`<h2>ワードバズ！</h2><p>辞書の説明と品詞から、英単語が浮かんだら <strong>PUSH</strong>！ 先に押した１人だけが答えられます。</p>
   <p>最初は<strong>50点</strong>。文字数、最後の文字、頭文字、途中の文字の順にヒントが出ます。ヒントごとに10点ずつ下がり、最低10点です。</p>
   <p>答えは15秒以内に英字キーで入力。間違えると３秒間お休み。辞書に同じ品詞とすべての意味が載っている別の単語も、ヒントに合えば正解です。</p>
   <p>５問の合計点で勝負。同点なら最大３問の延長戦。★は相手の強さです。</p><button class="gold resume">わかった！</button>`),
    );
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
        play('tap');
      };
    choose(index);
  }
  function begin() {
    if (closed || phase !== 'menu') return;
    wrap.classList.remove('select');
    scene.layout(false);
    scores = [0, 0];
    history = [];
    deck = drawSet(dict, level);
    round = 0;
    started = now;
    ui.innerHTML = `<div class="score blue">あなた<b>0</b></div><div class="score pink">${cpu.name}<b>0</b></div>
   <div class="round"></div><button class="pause" aria-label="一時停止">II</button><div class="speech"></div>
   <div class="board"><div class="meta"></div><div class="meaning"></div><div class="letters"></div><div class="track"><i></i></div></div>
   <div class="actions"></div>`;
    on('.pause', pause);
    nextRound();
  }
  function nextRound() {
    ++round;
    phase = 'intro';
    question = deck();
    stage = 0;
    mask = [];
    cooldown = [0, 0];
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
  function drawHint() {
    const q = question;
    const prior = mask.slice();
    mask = reveal(q, stage, mask);
    $('.meta').innerHTML =
      '<span>' +
      pos[q.p] +
      '</span><span>' +
      (!stage ? '辞書の意味' : q.word.length + ' 文字') +
      '</span><b>' +
      points(stage) +
      ' pt</b>';
    if (!stage) {
      const meaning = $('.meaning');
      // Keep each dictionary sense on its own line when space permits.
      meaning.textContent = q.senses.join('\n');
      meaning.style.fontSize = '';
      const limit = $('.board').clientHeight * 0.44;
      let size = parseFloat(getComputedStyle(meaning).fontSize);
      const floor = Math.min(size, Math.max(16, wrap.clientWidth * 0.045));
      while (meaning.scrollHeight > limit && size > floor) meaning.style.fontSize = --size + 'px';
      if (meaning.scrollHeight > limit) meaning.textContent = q.ja;
      while (meaning.scrollHeight > limit && size > 14) meaning.style.fontSize = --size + 'px';
      $('.letters').style.setProperty('--cell', Math.min(5.3, 81 / q.word.length) + 'cqw');
    }
    $('.letters').innerHTML = stage
      ? mask
          .map((c, i) => '<b class="' + (c && c !== prior[i] ? 'new' : '') + '">' + c.toUpperCase() + '</b>')
          .join('')
      : '分かったら、すぐ押そう！';
    const readingTime = stage ? 0 : Math.max(0, q.ja.length - 10) * 0.125;
    delay = baseDelay + readingTime;
    deadline = now + delay;
    thinkAt = now + readingTime + think(cpu);
    visibleTick = -1;
    if (stage) play('hint');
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
      if (!stage) $('.letters').textContent = '分かったら、すぐ押そう！';
      deadline = now + remaining;
      thinkAt += now - interrupted;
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
    $(i ? '.pink' : '.blue').classList.add('tapped');
    if (!stage) $('.letters').textContent = name(i) + ' の回答です！';
    bar(1, i ? '#ef2866' : '#008be7');
    scene.react(i, 'buzz', now);
    flash(i ? cpu.name + '！' : '回答権ゲット！', 0.53);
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
    const correct = valid(question, mask, value, dict);
    if (correct) return resolve(value.toLowerCase());
    phase = 'miss';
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
      ' は３秒お休み</div>';
    if (value) $('.reveal b').style.fontSize = Math.min(7, 98 / value.length) + 'cqw';
    if (spot) $('.speech').innerHTML = '<b>' + cpu.no + '</b>';
    flash('×', 0.76);
  }
  function resolve(word) {
    const correct = !!word,
      pt = points(stage);
    phase = 'answer';
    until = now + 2.9;
    if (correct) {
      scores[spot] += pt;
      $(spot ? '.pink b' : '.blue b').textContent = scores[spot];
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
    history.push({ en, ja: question.ja, side: correct ? spot : -1 });
    ctx.emit('learn', { kind: 'word', en, ja: question.ja, src: 'wordbuzz' });
    $('.speech').innerHTML = correct && spot ? '<b>' + cpu.yes + '</b>' : '';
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
    const winner = Math.sign(scores[0] - scores[1]);
    if (winner >= 0) {
      play('win');
      confetti();
    } else play('no');
    if (winner) scene.react(winner > 0 ? 0 : 1, 'win', now);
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
      `<div class="results"><h2>${winner === 1 ? 'あなたの勝ち！' : winner === 0 ? '引き分け！' : cpu.name + 'の勝ち！'}</h2>
   <div>★ あなたの正解　タップで発音</div><div class="review">${history.map((h, i) => '<button data-i="' + i + '"><b>' + h.en + '</b><span>' + h.ja + '</span>' + (h.side === 0 ? '★' : '▶') + '</button>').join('')}</div>
   <button class="gold again">対戦相手を選ぶ</button><button class="bye">チャンクボックスへ</button></div>`,
    );
    for (const b of ui.querySelectorAll('[data-i]')) b.onclick = () => speak(history[+b.dataset.i].en);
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
      if (now >= thinkAt && now >= cooldown[1]) {
        thinkAt = Infinity;
        botChoice = decide(cpu, stage, question.lv, question.p);
        if (botChoice !== 'pass') buzz(1);
      }
    } else if (phase === 'hit' && now >= until) {
      if (!spot) return typing();
      phase = 'cpu';
      botAnswer = botChoice === 'know' ? question.word : '';
      until = now + 0.95 + botAnswer.length * 0.085;
      $('.actions').innerHTML = '<div class="reveal">' + cpu.name + ' が回答中<b>•••</b></div>';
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
      if (round >= 5 && (scores[0] !== scores[1] || round >= 8)) result();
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
