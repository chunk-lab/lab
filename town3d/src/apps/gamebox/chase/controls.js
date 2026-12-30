import { orders } from './match.js';

export function controls(hud, team, onPause, repeat) {
  const get = (k) => hud.querySelector('.ch-' + k);
  const pointers = new Map(),
    keys = new Set(),
    knob = get('joy').firstElementChild,
    ring = get('ring');
  let x = 0,
    y = 0,
    yaw = team ? Math.PI : 0,
    pitch = 0.19,
    dash = false,
    rear = false,
    order = -1,
    selected = -1;
  ring.innerHTML = orders[team].map(([word]) => '<span>' + word + '</span>').join('');
  function select(i) {
    selected = i;
    Array.from(ring.children).forEach((o, k) => o.classList.toggle('on', i === k));
  }
  function menu(open) {
    ring.hidden = !open;
    ring.style.pointerEvents = open ? 'auto' : 'none';
    select(-1);
  }
  function reset() {
    keys.clear();
    pointers.clear();
    x = y = 0;
    dash = rear = false;
    order = -1;
    menu(false);
    knob.style.transform = '';
    get('joy').style.cssText = '';
  }
  function move(e) {
    const a = pointers.get(e.pointerId);
    if (!a) return;
    const u = e.clientX - a.x,
      v = e.clientY - a.y;
    if (a.type === 'move') {
      const r = Math.max(36, Math.hypot(u, v));
      x = u / r;
      y = -v / r;
      knob.style.transform = 'translate(' + x * 29 + 'px,' + -y * 29 + 'px)';
    } else if (a.type === 'look' || a.type === 'dash') {
      yaw += u * 0.008;
      pitch = Math.max(0.085, Math.min(0.29, pitch + v * 0.003));
      a.x = e.clientX;
      a.y = e.clientY;
    } else if (a.type === 'radio') {
      select(Math.hypot(u, v) < 18 ? -1 : Math.abs(u) > Math.abs(v) ? (u > 0 ? 1 : 3) : v > 0 ? 2 : 0);
    }
  }
  function down(e) {
    if (e.target.closest('.ch-modal,.ch-pause,.ch-msg,button:disabled')) return;
    if (e.target.closest('.ch-ring')) {
      order = Array.from(ring.children).indexOf(e.target);
      menu(false);
      return;
    }
    const b = hud.getBoundingClientRect(),
      u = e.clientX - b.left,
      v = e.clientY - b.top;
    const type =
      ['radio', 'rear', 'dash'].find((k) => get(k).contains(e.target)) ||
      (u < b.width * 0.49 && v > b.height * 0.42 ? 'move' : 'look');
    if (Array.from(pointers.values()).some((a) => a.type === type)) return;
    hud.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY, type, was: !ring.hidden });
    if (type === 'move') {
      const joy = get('joy');
      joy.style.left = u - 54 + 'px';
      joy.style.top = v - 54 + 'px';
    } else if (type === 'dash') dash = true;
    else if (type === 'rear') rear = true;
    else if (type === 'radio') menu(true);
    else menu(false);
  }
  function up(e) {
    const a = pointers.get(e.pointerId);
    if (!a) return;
    pointers.delete(e.pointerId);
    if (a.type === 'move') {
      x = y = 0;
      knob.style.transform = '';
      get('joy').style.cssText = '';
    }
    if (a.type === 'dash') dash = false;
    if (a.type === 'rear') rear = false;
    if (a.type === 'radio') {
      if (e.type === 'pointerup' && selected !== -1) order = selected;
      menu(e.type === 'pointerup' && selected === -1 && !a.was);
    }
  }
  hud.onpointerdown = down;
  hud.onpointermove = move;
  hud.onpointerup = hud.onpointercancel = hud.onlostpointercapture = up;
  hud.oncontextmenu = (e) => e.preventDefault();
  get('pause').onclick = onPause;
  get('msg').onclick = repeat;
  function keyboard(e) {
    if (e.type === 'keyup') {
      keys.delete(e.code);
      return;
    }
    if (e.code === 'Escape' && !e.repeat) {
      onPause();
      return;
    }
    if (!/^(Key[WSAD]|ArrowLeft|ArrowRight|ShiftLeft|Space|Digit[1-4])$/.test(e.code)) return;
    e.preventDefault();
    keys.add(e.code);
    if (e.code.startsWith('Digit') && !e.repeat) order = +e.code.at(-1) - 1;
  }
  window.addEventListener('keydown', keyboard);
  window.addEventListener('keyup', keyboard);
  return {
    sample() {
      yaw += (keys.has('ArrowRight') - keys.has('ArrowLeft')) * 0.08;
      const u = x + keys.has('KeyD') - keys.has('KeyA'),
        v = y + keys.has('KeyW') - keys.has('KeyS');
      const c = Math.cos(yaw),
        s = Math.sin(yaw),
        input = { x: c * u + s * v, z: s * u - c * v, dash: dash || keys.has('ShiftLeft'), order };
      order = -1;
      return input;
    },
    get angle() {
      return yaw + (rear || keys.has('Space') ? Math.PI : 0);
    },
    get pitch() {
      return pitch;
    },
    face(p) {
      yaw = Math.atan2(p.x, -p.z);
    },
    reset,
    stop() {
      reset();
      hud.onpointerdown =
        hud.onpointermove =
        hud.onpointerup =
        hud.onpointercancel =
        hud.onlostpointercapture =
        hud.oncontextmenu =
          null;
      window.removeEventListener('keydown', keyboard);
      window.removeEventListener('keyup', keyboard);
    },
  };
}
