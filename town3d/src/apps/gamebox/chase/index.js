import { DT, TIME, arena, game, clue, orders, distance } from './match.js';
import { controls } from './controls.js';
import { field } from './view.js';
import { skin } from './skin.js';

export default {
  id: 'townchase',
  en: true,
  title: 'タウンチェイス',
  icon: '🚨',
  desc: '逃走者 vs ハンター',
  start,
};

function start({ host, town, ctx, sfx, exit, enter, finish }) {
  host.className = 'cb-chase';
  host.innerHTML = '<style>' + skin + '</style><div class="ch-screen"></div>';
  const screen = host.lastElementChild;
  const map = arena(town.city.colliders),
    look = ctx.player?.look === 'ren' ? 'ren' : 'mio';
  const cast = ['self:' + look, 'hana', 'sora', 'baron', 'gon'].map((k) => town.actor(k));
  const names = [look === 'ren' ? 'れん' : 'みお', 'はな', 'そら', '男爵', 'ゴン'];
  let match = game(map),
    state = match.snapshot(),
    view = field(host, town, map, state.gates, cast);
  let raf,
    prev = 0,
    acc = 0,
    mode = 'menu',
    team = 0,
    id = 0,
    input,
    count,
    timeout = 0,
    nextReport = 0,
    beat = 0;
  let hint = true,
    listen = false,
    muted = ctx.audio?.sfx === 0,
    mission,
    history,
    ordersSent,
    tags,
    gates,
    stopped = false;
  const get = (k) => screen.querySelector('.ch-' + k);
  const button = (k, fn) => (get(k).onclick = fn);
  function say(line) {
    if (muted || !window.speechSynthesis) return;
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(line);
      u.lang = 'en-US';
      u.rate = 0.96;
      u.volume = 0.9;
      speechSynthesis.speak(u);
    } catch {}
  }
  function log(pair) {
    if (!history.has(pair[0])) {
      history.set(...pair);
      ctx.emit?.('learn', { en: pair[0], ja: pair[1], kind: 'sentence' });
    }
  }
  function silence() {
    window.speechSynthesis?.cancel();
  }
  function menu() {
    input?.stop();
    input = null;
    mode = 'menu';
    silence();
    state = game(map).snapshot();
    Object.assign(state.players[0], { x: 0, z: 11, yaw: 0 });
    Object.assign(state.players[3], { x: -1.5, z: 9.3, yaw: 0.22 });
    Object.assign(state.players[1], { x: 1.65, z: 9.1, yaw: -0.3 });
    for (const p of state.players) p.speed = 4.5;
    screen.className = 'ch-screen';
    screen.style.removeProperty('--a');
    screen.innerHTML = `<div class="ch-top"><button class="ch-back">‹ もどる</button><button class="ch-lang"></button><button class="ch-sound"></button></div>
      <div class="ch-title">TOWN<strong>CHASE</strong><small>ほしみや町　／　3 vs 2</small></div>
      <div class="ch-base"><p>英語の無線で仲間を動かせ！<br>3つのゲートを順に通るか、75秒逃げれば逃走成功</p>
      <div class="ch-pick"><button class="ch-run"><b>RUNNER</b>逃走者<small>はな・そらと脱出</small></button><button class="ch-hunt"><b>HUNTER</b>ハンター<small>ゴンと3人を確保</small></button></div>
      <p>左で移動　右で見回す　接近で自動確保<br>無線をタップかフリックで指示　捕まったら仲間に交代</p></div>`;
    const labels = () => {
      get('lang').textContent = hint ? '日本語あり' : listen ? '耳で挑戦' : '英語のみ';
      get('sound').textContent = muted ? '音声 OFF' : '音声 ON';
    };
    labels();
    button('lang', () => {
      if (hint) hint = false;
      else if (!listen && !muted && window.speechSynthesis) listen = true;
      else {
        listen = false;
        hint = true;
      }
      labels();
    });
    button('sound', () => {
      muted = !muted;
      if (muted) listen = false;
      labels();
    });
    button('back', exit);
    button('run', () => enter(() => begin(0)));
    button('hunt', () => enter(() => begin(1)));
  }
  function begin(side) {
    if (stopped) return;
    input?.stop();
    team = side;
    id = side ? 3 : 0;
    match = game(map, Math.random() * 4294967296);
    state = match.snapshot();
    mode = 'count';
    count = 3;
    acc = 0;
    timeout = 0;
    beat = 0;
    nextReport = 6;
    history = new Map();
    ordersSent = tags = gates = 0;
    screen.className = 'ch-hud';
    screen.innerHTML = `<div class="ch-shade"></div><canvas class="ch-map" width="248" height="248"></canvas>
      <div class="ch-score"></div><button class="ch-pause" aria-label="一時停止">Ⅱ</button>
      <button class="ch-msg"></button><div class="ch-call"></div><div class="ch-center">3</div>
      <div class="ch-joy"><i></i></div><button class="ch-dash">DASH</button>
      <button class="ch-radio">無線</button><button class="ch-rear">後方</button><div class="ch-ring" hidden></div>`;
    state.players[id].yaw = team ? -0.48 : Math.PI - 0.48;
    screen.style.setProperty('--a', team ? '#ff8997' : '#66fff4');
    input = controls(screen, team, pause, () => {
      say(mission[0]);
      if (listen) get('msg').querySelector('b').textContent = mission[0];
    });
    input.face({ x: team ? -0.52 : 0.52, z: team ? 1 : -1 });
    get('radio').disabled = true;
    sfx.play('count');
    updateMission();
    paint();
  }
  function updateMission() {
    mission = clue(state, team);
    log(mission);
    get('msg').innerHTML =
      '<small>▶ RADIO　' +
      (state.stage + 1) +
      ' / 3　・　再生</small><b>' +
      (listen ? 'タップで英文を確認' : mission[0]) +
      '</b><span' +
      (hint ? '' : ' hidden') +
      '>' +
      mission[1] +
      '</span>';
    say(mission[0]);
  }
  function announce(text, t = 1.65) {
    get('call').textContent = text;
    timeout = state.tick * DT + t;
  }
  function pause() {
    if (!['play', 'count'].includes(mode)) return;
    const last = mode;
    mode = 'pause';
    input.reset();
    silence();
    const panel = document.createElement('div');
    panel.className = 'ch-modal';
    panel.innerHTML = `<h2>TIME OUT</h2><p>${team ? 'ゴンと逃走者を全員捕まえよう' : 'ゲートに向かうか、Take the gate! で仲間に頼もう'}</p><p>地図の上が北。白い矢印が自分の視点<br>左で移動・右で見回す・後方は長押し<br>DASH は長押し。使い切ると回復待ち<br>無線で仲間に約7秒間の指示</p>
      <div class="ch-log">${orders[team].map(([en, ja], i) => '<button>' + ['↑', '→', '↓', '←'][i] + ' ' + en + '　' + ja + '</button>').join('')}</div>
      <button class="ch-main">つづける</button><button class="ch-leave">試合をやめる</button>`;
    screen.append(panel);
    panel.querySelectorAll('.ch-log button').forEach((b, i) => (b.onclick = () => say(orders[team][i][0])));
    button('main', () => {
      panel.remove();
      input.reset();
      mode = last;
      prev = 0;
      say(mission[0]);
    });
    button('leave', () => {
      finish({ seconds: state.tick * DT, aborted: true });
      menu();
    });
  }
  function result() {
    mode = 'end';
    input.stop();
    input = null;
    silence();
    const won = team === state.winner,
      seconds = Math.round(state.tick * DT);
    const free = state.players.filter((p) => !p.team && !p.caught).length;
    const line = state.winner ? '全員確保' : state.stage === 3 ? 'ゲート突破！' : 'タイムアップ・逃走成功';
    sfx.play(won ? 'win' : 'lose');
    screen.innerHTML = `<div class="ch-modal"><h2>${won ? 'YOU WIN!' : 'TRY AGAIN'}</h2>
      <p>${line}　${seconds}秒<br>ゲート ${state.stage}/3　確保 ${3 - free}/3　無線 ${ordersSent}回</p>
      <p>今回の英語　・　タップで聞く</p><div class="ch-log"></div>
      <button class="ch-main">もう一度</button><button class="ch-switch">役を選びなおす</button><button class="ch-leave">チャンクボックスへ</button></div>`;
    for (const [en, ja] of history) {
      const b = document.createElement('button');
      b.innerHTML = '▶ ' + en + '<small>' + ja + '</small>';
      b.onclick = () => say(en);
      get('log').append(b);
    }
    button('main', () => enter(() => begin(team)));
    button('switch', menu);
    button('leave', exit);
    finish({ seconds, role: team ? 'hunter' : 'runner', won, tags, gates, ordersSent });
  }
  function step() {
    const cmd = input.sample();

    const events = match.step({ [id]: cmd });
    state = match.snapshot();
    for (const e of events) {
      if (e.kind === 'end') {
        result();
        return;
      }
      if (e.kind === 'order') {
        const pair = orders[team][e.value];
        ordersSent++;
        if (!team && e.value === 2) sfx.play('buzz');
        say(pair[0]);
        log(pair);
        announce(pair[0] + (hint ? '　' + pair[1] : ''));
        sfx.play('tap');
      }
      if (e.kind === 'catch') {
        if (e.id === id) tags++;
        let line = names[e.value] + ' 確保！';
        if (e.value === id) {
          const next = state.players.find((p) => !p.team && !p.caught);
          if (next) {
            id = next.id;
            input.reset();
            input.face({ x: Math.sin(next.yaw), z: Math.cos(next.yaw) });
            line += ' → ' + names[id] + 'に交代';
          }
        }
        sfx.play(team ? 'ok' : 'ng');
        announce(line, 2);
      }
      if (e.kind === 'gate') {
        if (e.id === id) gates++;
        sfx.play(team ? 'ng' : 'point');
        announce(names[e.id] + ' が ' + state.gates[e.value].word.toUpperCase() + ' を通過！');
        if (state.stage < 3) {
          updateMission();
          nextReport = state.tick * DT + 5;
        }
      }
    }
    const time = state.tick * DT;
    if (time > timeout) get('call').textContent = '';
    if (time > nextReport && time > timeout) {
      const p = state.players[id],
        q = state.players
          .filter((q) => !q.caught && q.team !== team)
          .sort((a, b) => distance(p, a) - distance(p, b))[0];
      const a = Math.atan2(q.x - p.x, p.z - q.z) - input.angle,
        k = ((Math.round(a / (Math.PI / 2)) % 4) + 4) % 4;
      const phrase = [
        (team ? 'Runner' : 'Hunter') + ' ' + ['up ahead!', 'on your right!', 'behind you!', 'on your left!'][k],
        ['前方', '右', '後ろ', '左'][k] + 'に' + (team ? '逃走者' : 'ハンター'),
      ];
      if (distance(p, q) < 17) {
        announce(listen ? '◖  RADIO  ◗' : phrase[0] + (hint ? '　' + phrase[1] : ''));
        say(phrase[0]);
        log(phrase);
        nextReport = time + 6;
      } else nextReport = time + 1;
    }
  }
  function paint() {
    const p = state.players[id],
      time = state.tick * DT,
      remain = Math.ceil(TIME - time);
    const live = state.players.filter((q) => q.team === 0 && !q.caught).length;
    const score = get('score'),
      html =
        '<b>' +
        Math.floor(remain / 60) +
        ':' +
        String(remain % 60).padStart(2, '0') +
        '</b>' +
        (team ? '確保 ' + (3 - live) + '/3' : '残り ' + live + '人') +
        '　' +
        names[id];
    if (score.innerHTML !== html) score.innerHTML = html;
    get('dash').style.background =
      'conic-gradient(' + (p.tired ? '#ff536a' : '#126c89') + ' ' + p.energy * 100 + '%,#0d1d37cc 0)';
    get('radio').style.opacity = p.next > state.tick || mode === 'count' ? 0.5 : 1;
    const danger = Math.min(
      ...state.players.filter((q) => !q.caught && q.team !== team).map((q) => distance(p, q)),
    );
    if (danger < 11 && time >= beat && mode === 'play') {
      beat = time + 0.23 + danger * 0.05;
      sfx.tone?.(team ? 190 : 90, 0.13, { type: 'sine', g: 0.13, slide: 0.67 });
    }
    get('shade').style.boxShadow =
      danger < 10 ? 'inset 0 0 ' + (11 - danger) * 6 + 'px ' + (team ? '#56efff99' : '#ff254daa') : 'none';
    const c = get('map').getContext('2d');
    c.setTransform(3.26, 0, 0, 3.26, 124, 124);
    c.clearRect(-40, -40, 80, 80);
    c.fillStyle = '#ffffff47';
    for (const w of map.walls)
      if (w.r == null) c.fillRect(w.x0, w.z0, w.x1 - w.x0, w.z1 - w.z0);
      else if (w.r > 1) {
        c.beginPath();
        c.arc(w.cx, w.cz, w.r, 0, 7);
        c.fill();
      }
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.font = 'bold 7px Arial';
    for (const g of state.gates) {
      c.fillStyle = g.color;
      c.beginPath();
      c.arc(g.x, g.z, 4.1, 0, 7);
      c.fill();
      c.fillText(g.dir, g.x * 1.32, g.z * 1.32);
    }
    c.translate(p.x, p.z);
    c.rotate(input.angle);
    c.beginPath();
    c.moveTo(0, -5);
    c.lineTo(3.6, 3.5);
    c.lineTo(0, 2);
    c.lineTo(-3.6, 3.5);
    c.closePath();
    c.fillStyle = 'white';
    c.strokeStyle = '#101631';
    c.lineWidth = 1.1;
    c.stroke();
    c.fill();
  }
  function frame(now) {
    if (stopped) return;
    raf = requestAnimationFrame(frame);
    if (mode === 'menu' && prev && now - prev < 32) return;
    const dt = prev ? Math.min(0.12, (now - prev) / 1000) : 0;
    prev = now;
    if (mode === 'menu') {
      view.draw(state, 0, 0.055 * Math.sin(now * 0.0006), 0.235, dt, true);
      return;
    }
    if (mode === 'count') {
      const n = Math.ceil(count);
      count -= dt;
      if (Math.ceil(count) !== n) {
        sfx.play(count > 0 ? 'count' : 'go');
        get('center').textContent = count > 0 ? Math.ceil(count) : 'GO!';
      }
      if (count <= 0) {
        mode = 'play';
        get('radio').disabled = false;
      }
    } else if (mode === 'play') {
      acc += dt;
      while (acc >= DT && mode === 'play') {
        acc -= DT;
        step();
      }
      if (mode !== 'play') return;

      if (state.tick > 16 && get('center').textContent) get('center').textContent = '';
      paint();
    } else return;
    view.draw(state, id, input.angle, input.pitch, dt);
  }
  const hidden = () => {
    if (document.hidden) pause();
  };
  document.addEventListener('visibilitychange', hidden);
  window.addEventListener('blur', pause);
  menu();
  raf = requestAnimationFrame(frame);
  return {
    stop() {
      stopped = true;
      cancelAnimationFrame(raf);
      silence();
      input?.stop();
      view.stop();
      window.removeEventListener('blur', pause);
      document.removeEventListener('visibilitychange', hidden);
      host.remove();
    },
  };
}
