export function controls(hud, p) {
  const keys = new Set(),
    taps = new Map(),
    joy = hud.querySelector('.stick'),
    dot = joy.firstElementChild;
  let x = 0,
    y = 0,
    run = false,
    yaw = p.yaw,
    pitch = -0.05;
  function reset() {
    keys.clear();
    taps.clear();
    x = y = 0;
    run = false;
    dot.style.transform = '';
    joy.style.cssText = '';
  }
  function move(e) {
    const r = taps.get(e.pointerId);
    if (!r) return;
    let dx = e.clientX - r.x,
      dy = e.clientY - r.y;
    if (r.type === 'move') {
      const len = Math.max(36, Math.hypot(dx, dy));
      x = dx / len;
      y = -dy / len;
      dot.style.transform = 'translate(' + x * 29 + 'px,' + -y * 29 + 'px)';
    } else {
      yaw -= (dx * 3.5) / hud.clientWidth;
      pitch = Math.max(-0.75, Math.min(0.75, pitch - dy * 0.005));
      r.x = e.clientX;
      r.y = e.clientY;
    }
  }
  function up(e) {
    const r = taps.get(e.pointerId);
    if (!r) return;
    taps.delete(e.pointerId);
    if (r.type === 'move') {
      x = y = 0;
      dot.style.transform = '';
      joy.style.cssText = '';
    }
    if (r.type === 'dash') run = false;
  }
  function key(e) {
    if (!/^(Key[WASD]|ArrowLeft|ArrowRight|ShiftLeft|ShiftRight)$/.test(e.code)) return;
    e.preventDefault();
    if (e.type === 'keyup') keys.delete(e.code);
    else keys.add(e.code);
  }
  hud.onpointerdown = (e) => {
    const dash = e.target.closest('.dash');
    if (!dash && e.target.closest('button,.sheetx')) return;
    const rect = hud.getBoundingClientRect(),
      u = e.clientX - rect.left,
      v = e.clientY - rect.top;
    const type = dash ? 'dash' : u < rect.width * 0.48 && v > rect.height * 0.43 ? 'move' : 'look';
    if ([...taps.values()].some((r) => r.type === type)) return;
    if (type === 'move') {
      joy.style.left = u - 49 + 'px';
      joy.style.top = v - 49 + 'px';
      joy.style.bottom = 'auto';
    }
    if (dash) run = true;
    taps.set(e.pointerId, { type, x: e.clientX, y: e.clientY });
    hud.setPointerCapture(e.pointerId);
  };
  hud.onpointermove = move;
  hud.onpointerup = hud.onpointercancel = hud.onlostpointercapture = up;
  window.addEventListener('keydown', key);
  window.addEventListener('keyup', key);
  window.addEventListener('blur', reset);
  return {
    reset,
    get running() {
      return run;
    },
    get pitch() {
      return pitch;
    },
    sample(dt) {
      yaw += (keys.has('ArrowLeft') - keys.has('ArrowRight')) * dt * 2.65;
      return {
        x: x + keys.has('KeyD') - keys.has('KeyA'),
        y: y + keys.has('KeyW') - keys.has('KeyS'),
        run: run || keys.has('ShiftLeft') || keys.has('ShiftRight'),
        yaw,
      };
    },
    stop() {
      reset();
      window.removeEventListener('keydown', key);
      window.removeEventListener('keyup', key);
      window.removeEventListener('blur', reset);
    },
  };
}
