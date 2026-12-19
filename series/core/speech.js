/* 端末の音声合成。手動の再生と自動読み上げは同じ経路を使う。 */
export function createSpeech(settings, notice = () => {}) {
  let active = null, lastNotice = -Infinity, canceledAt = -Infinity;
  const synth = () => globalThis.speechSynthesis;
  function pick(ja) {
    try {
      const list = synth().getVoices().filter(v => (ja ? /^ja/i : /^en/i).test(v.lang));
      const local = list.filter(v => v.localService);
      const pool = local.length ? local : list;
      return pool.find(v => v.default) || pool.find(v => /[-_]US/i.test(v.lang)) || pool[0] || null;
    } catch { return null; }
  }
  function stop() {
    const old = active;
    active = null;
    if (old) {
      clearTimeout(old.timer);
    }
    try {
      const s = synth();
      if (old?.utterance || s?.speaking || s?.pending) { s?.cancel(); canceledAt = performance.now(); }
    } catch {}
    if (old?.opt.onerror) old.opt.onerror('canceled');
  }
  function speak(text, opt = {}) {
    const manual = opt.manual || opt.practice;
    if ((!manual && settings.get('voice') === false) || !String(text ?? '').trim()) {
      if (opt.onend) setTimeout(opt.onend, 0);
      return;
    }
    stop();
    const job = active = { opt, utterance: null, timer: null };
    const ja = opt.lang === 'ja' || opt.lang === 'ja-JP';
    const rate = Math.min(2, Math.max(.5, (Number(opt.rate) || 1) * (Number(settings.get('rate')) || 1)));
    function finish(error) {
      if (active !== job) return;
      active = null;
      clearTimeout(job.timer);
      job.utterance = null;
      if (error && opt.onerror) { opt.onerror(error); return; }
      if (error && performance.now() - lastNotice > 6000) {
        lastNotice = performance.now();
        notice(error === 'not-allowed' ? '画面をタップして、もう一度再生してください' :
          (ja ? '日本語' : '英語') + 'を再生できません。端末の音声読み上げ設定を確認してください。');
      }
      // 自動送りを待つ画面では、音声機能のない端末でも操作を続けられるようにする。
      if (error) { if (opt.onend) setTimeout(opt.onend, 0); }
      else opt.onend?.();
    }
    function play(retry) {
      if (active !== job) return;
      let u, started = false;
      const current = () => active === job && job.utterance === u;
      const fail = reason => {
        if (!current()) return;
        clearTimeout(job.timer);
        job.utterance = null;
        if (reason === 'timeout') { try { synth().cancel(); } catch {} }
        if (!retry && !started && reason !== 'not-allowed') {
          job.timer = setTimeout(() => play(true), 120);
        } else finish(reason || 'failed');
      };
      try {
        const s = synth();
        if (!s || !globalThis.SpeechSynthesisUtterance) { finish('unavailable'); return; }
        if (s.paused) s.resume();
        u = job.utterance = new SpeechSynthesisUtterance(String(text));
        // 最初は言語だけを指定して端末に任せる。開始しなければ端末内の声を優先して再試行。
        const v = retry ? pick(ja) : null;
        u.lang = v?.lang || (ja ? 'ja-JP' : 'en-US');
        if (v) u.voice = v;
        u.volume = 1;
        u.rate = rate;
        u.onstart = () => {
          if (!current() || started) return;
          started = true;
          clearTimeout(job.timer);
          job.timer = setTimeout(() => fail('timeout'), 8000 + String(text).length * 350 / rate);
          opt.onstart?.();
        };
        u.onerror = e => fail(e.error);
        u.onend = () => { if (current()) { if (started) finish(); else fail('no-start'); } };
        job.timer = setTimeout(() => fail('timeout'), 4000);
        s.speak(u);
      } catch { if (u) fail('failed'); else finish('unavailable'); }
    }
    // Android では停止要求と同じ瞬間に次の文を送ると、まとめて止まることがある。
    const pause = 60 - (performance.now() - canceledAt);
    if (pause > 0) job.timer = setTimeout(() => play(false), pause);
    else play(false);
  }
  return { speak, stop, get voice() { return pick(false); } };
}
