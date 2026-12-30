import { DT, arena, game, radio, tasks, words, distance, wrap } from './match.js';
import { loadHunter, field } from './view.js';
import { controls } from './controls.js';
import { paint } from './map.js';
import { skin } from './skin.js';
export default {
  id: 'townchase',
  en: true,
  title: 'タウンチェイス',
  icon: '🕶️',
  desc: '街で逃走者 vs ハンター',
  start,
};
const clock = (t) => Math.floor(Math.ceil(t) / 60) + ':' + String(Math.ceil(t) % 60).padStart(2, '0');
function start({ host, town, ctx, enter, exit, finish }) {
  host.className = 'cb-chase';
  host.innerHTML =
    '<style>' +
    skin +
    '</style><div class="stage"><div class="ui"></div><div class="rotate">スマホを縦にしてね</div></div>';
  const stage = host.querySelector('.stage'),
    ui = stage.firstElementChild;
  const find = (s) => ui.querySelector(s),
    bind = (s, f) => (find(s).onclick = f);
  let menuAt = 0,
    map,
    view,
    stopped = false,
    mode = 'loading',
    match,
    me,
    input,
    raf,
    hideTimer,
    duration = 600,
    role = 0,
    spawn,
    muted = ctx.audio?.sfx === 0,
    ac,
    prev,
    acc = 0,
    pending = {},
    lastAlert = 0,
    nextFoot = 0,
    noteEnd = 0,
    overlay = null,
    lastMap = 0;
  const vertical = () => !matchMedia('(orientation:landscape) and (pointer:coarse)').matches;
  const sound = (freq, vol = 0.05, length = 0.12) => {
    if (!ac || muted) return;
    const t = ac.currentTime,
      o = ac.createOscillator(),
      g = ac.createGain();
    o.type = 'sine';
    o.frequency.value = freq;
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + length);
    o.connect(g).connect(ac.destination);
    o.start();
    o.stop(t + length);
  };
  function speak(line) {
    if (muted || !window.speechSynthesis) return;
    const u = new SpeechSynthesisUtterance(line);
    u.lang = 'en-US';
    u.rate = 0.92;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(u);
  }
  function cleanup() {
    clearInterval(hideTimer);
    input?.stop();
    input = null;
    overlay = null;
    pending = {};
    match = null;
    window.speechSynthesis?.cancel();
  }
  function menu() {
    cleanup();
    mode = 'menu';
    ui.innerHTML = `<div class="cover"><div class="row"><button class="back">‹ もどる</button><button class="help">遊び方</button></div>
   <div class="ch-logo">TOWN<b>CHASE</b><small>タウンチェイス</small></div>
   <div class="bottom"><span class="stamp">HOSHIMIYA CITY　 /　 CPU</span>
   <div class="timepick">${[6, 10, 15].map((m) => '<button data-min="' + m + '" class="' + (duration === m * 60 ? 'sel' : '') + '">' + m + '分</button>').join('')}</div>
   逃走者 8人　vs　ハンター 2人
   <div class="choice"><button class="go runner">逃走者<small>RUNNER</small></button><button class="danger hunter">ハンター<small>HUNTER</small></button></div>
   <div class="note">3分ごとにハンターが1体追加</div></div></div>`;
    bind('.back', exit);
    bind('.help', help);
    for (const b of ui.querySelectorAll('[data-min]'))
      b.onclick = () => {
        duration = 60 * +b.dataset.min;
        menu();
      };
    for (const [i, key] of ['runner', 'hunter'].entries())
      bind('.' + key, () => {
        try {
          ac ??= new (window.AudioContext || window.webkitAudioContext)();
          ac.resume();
        } catch {}
        role = i;
        spawn = map.near({ x: 0, z: 10 });
        if (role) enter(begin);
        else setup();
      });
  }
  function help() {
    ui.innerHTML = `<div class="shade"><div class="sheetx"><h2>街での遊び方</h2><div class="rules">
   <p><strong>逃走者</strong>　地図をタップして隠れ場所を決める。制限時間まで自分が逃げ切れば勝ち。捕まった瞬間に終了。</p>
   <p><strong>ハンター</strong>　正面の相手を1.35m以内に約0.2秒捉えると自動確保。全員を確保しよう。走った後に「無線」で英文の意味を選ぶとスタミナが回復。</p>
   <p>左下をドラッグして移動。右側をスワイプして見回す。RUNを押しながら移動でダッシュ。左右に動かすと走りながら曲がれる。</p>
   <p>近接警報は逃走者30m、ハンター15m。最も近い相手の方向を調べられるのは各自1回。地図に映る仲間はペアだけ。</p>
   <p><strong>自由参加</strong>　黄色のマークで英語を完成。1人1語の力を使おう。ペアが来られなくても現地端末で不足分を補える。成功するとハンターのダッシュを30秒封印。</p></div>
   <button class="go wide back">もどる</button></div></div>`;
    bind('.back', menu);
  }
  function setup() {
    mode = 'setup';
    let left = 60;
    ui.innerHTML = `<div class="shade"><div class="sheetx"><span class="stamp">HIDE　/　<span class="left">60</span>s</span><h2>隠れる場所をタップ</h2>
   <canvas class="map"></canvas><div class="area"></div><p class="note">建物の外を選択。時間切れで選択地点から開始</p>
   <div class="row"><button class="cancel">もどる</button><button class="go ready">ここで開始</button></div></div></div>`;
    const c = find('.map');
    function draw() {
      paint(c, map, spawn);
      find('.area').textContent = town.city.areaName(spawn.x, spawn.z);
    }
    c.onpointerdown = (e) => {
      const b = c.getBoundingClientRect();
      spawn = map.near({
        x: ((e.clientX - b.left) * 140) / b.width - 70,
        z: ((e.clientY - b.top) * 148) / b.height - 78,
      });
      draw();
    };
    function ready() {
      clearInterval(hideTimer);
      enter(begin);
    }
    hideTimer = setInterval(() => {
      if (!document.hidden && vertical()) {
        find('.left').textContent = --left;
        if (!left) ready();
      }
    }, 1000);
    draw();
    bind('.cancel', menu);
    bind('.ready', ready);
  }
  function begin() {
    clearInterval(hideTimer);
    mode = 'play';
    acc = 0;
    prev = performance.now();
    lastAlert = nextFoot = noteEnd = 0;
    match = game(map, { duration, role, spawn, seed: Math.random() * 2 ** 32 });
    me = match.players[role ? 8 : 0];
    ui.innerHTML = `<div class="hud"><div class="top"><div class="row"><button class="showmap">地図</button><div class="clock"></div><button class="pause" aria-label="一時停止">II</button></div>
   <div class="stats"></div><div class="alarm" hidden></div><div class="notice" hidden></div></div>
   <div class="arrow" hidden>↑</div><div class="stick"><i></i></div><button class="dash">RUN</button>
   <button class="radar">方向 ❶</button><button class="task" hidden>英文に挑戦</button><div class="word"></div><div class="stam"><i></i></div></div>`;
    input = controls(find('.hud'), me);
    bind('.pause', pause);
    bind('.showmap', showmap);
    bind('.radar', () => (pending.scan = true));
    bind('.task', role ? dispatch : puzzle);
    find('.word').textContent = role ? 'HUNTER' : words[me.word][0].toUpperCase();
    note(role ? '正面に捉えて近づくと自動確保' : '自分の力 • ' + words[me.word][2]);
    update();
  }
  function note(s) {
    const n = find('.notice');
    n.hidden = false;
    n.textContent = s;
    noteEnd = match.time + 3;
  }
  function close() {
    overlay?.remove();
    overlay = null;
    input?.reset();
  }
  function sheet(html) {
    close();
    overlay = document.createElement('div');
    overlay.className = 'shade';
    overlay.innerHTML = '<div class="sheetx">' + html + '</div>';
    ui.append(overlay);
    const back = overlay.querySelector('.resume');
    if (back) back.onclick = close;
  }
  function pause() {
    if (mode !== 'play') return;
    mode = 'pause';
    sheet(`<h2>一時停止</h2><p>左で移動　右で視点　RUN長押し</p><button class="go resume wide">続ける</button>
   <button class="mute wide">音 ${muted ? 'OFF' : 'ON'}</button><button class="quit wide">試合をやめる</button>`);
    bind('.resume', () => {
      close();
      mode = 'play';
      prev = performance.now();
    });
    bind('.mute', () => {
      muted = !muted;
      if (muted) window.speechSynthesis?.cancel();
      find('.mute').textContent = '音 ' + (muted ? 'OFF' : 'ON');
    });
    bind('.quit', menu);
  }
  function showmap() {
    const pair = match.players[me.id ^ 1],
      site = match.sites[me.word >> 1];
    sheet(`<div class="row"><b>${role ? '捜索地図' : 'ペア地図'}</b><button class="resume">閉じる</button></div>
   <canvas class="map"></canvas><div class="note">地図を見ている間も時間は進みます</div>
   ${
     role
       ? ''
       : `<p><strong>${words[me.word][0]}</strong> • ${words[me.word][2]}<br>ペア　${words[pair.word][0]} ${pair.caught ? '（確保済み）' : ''}</p>
   <div class="note">黄色は自由参加の英文ミッション<br>自分の担当　${tasks[site.i][6]}　${site.done ? '達成済み' : ''}</div>
   ${pair.caught || site.done ? '' : '<button class="call wide">担当地点にペアを呼ぶ（連絡10秒）</button>'}`
   }`);
    if (find('.call'))
      bind('.call', () => {
        pending.call = site.i;
        close();
      });
    lastMap = -1;
    refreshMap();
  }
  function refreshMap() {
    const c = find('.map');
    if (c && match.time - lastMap > 0.16) {
      paint(c, map, me, match.players[me.id ^ 1], role ? [] : match.sites);
      lastMap = match.time;
    }
  }
  const here = () => match.sites.find((s) => !s.done && distance(s, me) <= 3);
  function dispatch() {
    if (!role || me.radioAt > match.time) return;
    const id = me.quiz,
      choices = [id, id ^ 1, (id + 2) % 8, (id + 5) % 8];
    for (let i = 3; i; i--) {
      const k = Math.floor(Math.random() * (i + 1));
      [choices[i], choices[k]] = [choices[k], choices[i]];
    }
    sheet(`<div class="row"><span class="stamp">RADIO TEST</span><button class="resume">閉じる</button></div>
   <h2>無線の意味は？</h2><button class="listen">▶ もう一度聞く</button>
   <button class="subtitle wide">${muted || !window.speechSynthesis ? radio[id][0] : '英文を表示'}</button>
   ${choices.map((k) => '<button class="wide" data-q="' + k + '">' + radio[k][1] + '</button>').join('')}
   <p class="note">正解でスタミナ全回復。試合は進みます。</p>`);
    bind('.listen', () => {
      if (muted) find('.subtitle').textContent = radio[id][0];
      else speak(radio[id][0]);
    });
    bind('.subtitle', () => (find('.subtitle').textContent = radio[id][0]));
    for (const b of ui.querySelectorAll('[data-q]'))
      b.onclick = () => {
        pending.listen = +b.dataset.q;
        close();
      };
    speak(radio[id][0]);
  }
  function puzzle() {
    const s = here();
    if (!s || role) return;
    const [start, end, ja, phrase] = tasks[s.i],
      selected = [];
    const options = [s.i * 2, s.i * 2 + 1, (s.i * 2 + 2) % 8, (s.i * 2 + 5) % 8];
    for (let i = 3; i; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [options[i], options[j]] = [options[j], options[i]];
    }
    sheet(`<div class="row"><span class="stamp">WORD LINK</span><button class="resume">離れる</button></div>
   <h2>${ja}</h2><div class="phrase">${start} <em>___ ___</em> ${end}</div>
   <button class="ear">▶ 英文を聞く</button><div class="options">${options.map((i) => '<button data-w="' + i + '">' + words[i][0] + (i === me.word ? ' ★' : '') + '</button>').join('')}</div>
   <p class="status"></p><div class="note">★ は自分の単語。現地にない単語は端末で補充。<br>問題中もハンターは動きます</div>`);
    bind('.ear', () => speak(start + ' ' + phrase + ' ' + end));
    for (const b of ui.querySelectorAll('[data-w]'))
      b.onclick = () => {
        if (overlay.solution) return;
        if (selected.length === 2) selected.length = 0;
        selected.push(+b.dataset.w);
        find('.phrase em').textContent =
          selected.map((i) => words[i][0]).join(' ') + (selected.length === 1 ? ' ___' : '');
        if (selected.length === 2) {
          pending.answer = { i: s.i, ids: [...selected] };
          if (selected.join(',') !== [s.i * 2, s.i * 2 + 1].join(','))
            find('.status').textContent = '意味を確認して、もう一度';
          else {
            find('.status').textContent = '正解！';
            overlay.solution = { i: s.i, ids: [...selected] };
            speak(start + ' ' + phrase + ' ' + end);
          }
        }
      };
  }
  function update() {
    const time = match.time;
    for (const event of match.events.splice(0)) if (event.id === -1 || event.id === me.id) note(event.text);
    find('.clock').textContent = clock(duration - time);
    const left = match.players.filter((p) => !p.hunter && !p.caught).length;
    find('.stats').textContent =
      '残り ' +
      left +
      '人　ハンター ' +
      (match.players.length - 8) +
      '体' +
      (match.slow
        ? '　封印 ' + Math.ceil(match.slow) + '秒'
        : match.next
          ? '　追加 ' + clock(match.next)
          : '');
    const alarm = find('.alarm');
    alarm.hidden = !me.alert;
    alarm.textContent = role ? '逃走者が15m以内' : 'ハンターが30m以内';
    if (overlay && find('.status')) {
      find('.status').style.color = me.alert ? '#ff879c' : '';
    }
    if (me.alert && time >= lastAlert) {
      sound(role ? 440 : 720);
      lastAlert = time + 1.45;
    }
    if (time >= nextFoot) {
      if (
        match.players.some(
          (q) =>
            !q.caught &&
            q.hunter !== me.hunter &&
            q.speed > 0.2 &&
            distance(q, me) < (q.word === 5 ? 3 : 8) &&
            map.clear(q, me),
        )
      )
        sound(125, 0.042, 0.09);
      nextFoot = time + 0.37;
    }
    find('.notice').hidden = noteEnd < time;
    find('.radar').hidden = !me.radar;
    find('.dash').textContent = me.spent ? '回復中' : role && match.slow ? '封印' : 'RUN';
    find('.stam i').style.transform = 'scaleX(' + me.stamina / me.max + ')';
    find('.task').hidden = role ? time < me.radioAt || me.stamina >= me.max - 0.05 : !here();
    if (role) find('.task').textContent = '無線';
    const arrow = find('.arrow');
    arrow.hidden = !me.scan;
    if (me.scan) arrow.style.transform = 'rotate(' + wrap(me.yaw - me.scan.yaw) + 'rad)';
    if (overlay) {
      refreshMap();
      if (find('.status')) {
        if (!here()) close();
        else if (overlay.solution) {
          const remain = me.job ? Math.max(0, Math.ceil(me.job.at - time)) : 0;
          find('.status').textContent = remain ? '正解！ 補充中 • ' + remain + '秒' : '正解！';
          if (
            (!remain ||
              match.players.some(
                (q) =>
                  !q.caught && q.id === (me.id ^ 1) && q.word >> 1 === here().i && distance(q, here()) < 3,
              )) &&
            me.freeze <= time
          )
            pending.answer = overlay.solution;
        }
      }
    }
  }
  function result() {
    mode = 'result';
    input.stop();
    input = null;
    const remain = match.players.filter((p) => !p.hunter && !p.caught).length;
    const won = role ? !remain : !me.caught;
    finish({
      seconds: match.time,
      role: role ? 'hunter' : 'runner',
      won,
      tags: me.tags,
      missions: me.missionCount,
    });
    sheet(`<span class="stamp">TIME　${clock(match.time)}</span><div class="result">${role ? (won ? 'ALL CAUGHT' : 'TIME UP') : won ? 'ESCAPED' : 'CAUGHT'}</div>
   <h2>${role ? (won ? '全員確保！' : remain + '人が逃走成功') : won ? '逃げ切った！' : 'あなたは確保されました'}</h2>
   <p>${role ? '自分で確保　' + me.tags + '人' : '逃走時間　' + clock(match.time) + '　／　' + clock(duration)}</p>
   ${match.sites
     .filter((s) => s.done)
     .map(
       (s) =>
         '<p>' + tasks[s.i][0] + ' ' + tasks[s.i][3] + ' ' + tasks[s.i][1] + '<br>' + tasks[s.i][2] + '</p>',
     )
     .join('')}
   <div class="row"><button class="leave">終了</button><button class="go retry">もう一度</button></div>`);
    bind('.retry', menu);
    bind('.leave', exit);
  }
  function loop(now) {
    if (stopped) return;
    const dt = Math.max(0, (now - prev) / 1000);
    prev = now;
    if (mode === 'play' && (!vertical() || document.hidden)) pause();
    if (mode === 'play') {
      acc += dt;
      while (acc >= DT && !match.done) {
        const c = { ...input.sample(DT), ...pending };
        pending = {};
        match.step({ [me.id]: c });
        acc -= DT;
      }
      update();
      view.draw(match, me.id, input.pitch, Math.min(dt, 0.15));
      if (match.done) result();
    } else if (mode === 'menu' && !document.hidden && now - menuAt > 65) {
      view.draw(null, 0, 0, Math.min((now - menuAt) / 1000, 0.15));
      menuAt = now;
    }
    raf = requestAnimationFrame(loop);
  }
  function visibility() {
    if (document.hidden) pause();
  }
  document.addEventListener('visibilitychange', visibility);
  ui.innerHTML = '<div class="shade">街を準備中…</div>';
  loadHunter()
    .then((g) => {
      if (stopped) return;
      map = arena(town.city.colliders);
      view = field(stage, town, g);
      menu();
      prev = performance.now();
      raf = requestAnimationFrame(loop);
    })
    .catch((e) => {
      console.error(e);
      ui.innerHTML = '<div class="shade"><button class="back">読み込み失敗 • 戻る</button></div>';
      bind('.back', exit);
    });
  return {
    stop() {
      stopped = true;
      cancelAnimationFrame(raf);
      cleanup();
      document.removeEventListener('visibilitychange', visibility);
      ac?.close();
      view?.stop();
      host.replaceChildren();
    },
  };
}
