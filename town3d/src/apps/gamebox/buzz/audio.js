// Synthesized game-show effects, no streamed audio.
export function effects(volume) {
  let ac, master;
  function unlock() {
    try {
      if (!ac) {
        ac = new (window.AudioContext || window.webkitAudioContext)();
        master = ac.createGain();
        master.gain.value = volume;
        master.connect(ac.destination);
      }
      if (ac.state === 'suspended') ac.resume().catch(() => {});
    } catch {}
  }
  function ping(hz, to, span, delay = 0, kind = 'sine', level = 0.18) {
    if (!master) return;
    const o = ac.createOscillator(),
      g = ac.createGain(),
      t = ac.currentTime + delay;
    o.type = kind;
    o.frequency.setValueAtTime(hz, t);
    o.frequency.exponentialRampToValueAtTime(to, t + span);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(level, t + 0.007);
    g.gain.exponentialRampToValueAtTime(0.0001, t + span);
    o.connect(g).connect(master);
    o.start(t);
    o.stop(t + span + 0.01);
  }
  function play(id) {
    if (id === 'buzz') {
      ping(1300, 650, 0.24, 0, 'triangle', 0.38);
      ping(900, 900, 0.26, 0.08);
    } else if (id === 'yes') {
      for (const t of [0, 0.24]) {
        ping(1020, 1020, 0.33, t);
        ping(750, 750, 0.35, t + 0.1);
      }
    } else if (id === 'no') {
      ping(130, 88, 0.46, 0, 'sawtooth', 0.12);
      ping(137, 98, 0.43, 0, 'square', 0.06);
    } else if (id === 'intro') {
      ping(100, 40, 0.5, 0, 'triangle', 0.4);
      ping(360, 1500, 0.25, 0.04);
    } else if (id === 'win') {
      for (let i = 0; i < 12; i++) ping(530 + i * 90, 800 + i * 130, 0.32, i * 0.06, 'sine', 0.085);
    } else if (id === 'hint') ping(570, 1050, 0.16);
    else if (id === 'tick') ping(760, 750, 0.081);
    else ping(650, 330, 0.07, 0, 'sine', 0.11);
  }
  return {
    unlock,
    play,
    stop() {
      ac?.close().catch(() => {});
      master = null;
    },
  };
}
