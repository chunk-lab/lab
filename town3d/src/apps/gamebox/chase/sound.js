// タウンチェイスの曲・効果音・声。前もって作ったファイルを鳴らすだけ(曲の大きさは、ファイルのまま。声の間も下げない)
import { LOOP, SFX } from './sound_data.js';
import VOICE from './voice.js';
import { show } from '../show.js';
const base = new URL('gamebox/', document.currentScript?.src || document.baseURI).href, files = {}, ver = '?v=' + encodeURIComponent(window.__APP__?.build || '1');
export const fileURL = n => base + n + ver;
const get = n => files[n] ??= fetch(fileURL(n + '.mp3')).then(r => { if (!r.ok) throw Error(n); return r.arrayBuffer(); }).catch(() => { delete files[n]; return null; });
export function sounds(vol = {}) {
  let ac, tv, muted = false, cur = null, want = null, talk = null, talkEnd = 0, dead = false; const buf = {}, line = [], G = {};
  const NAMES = ['chase_sfx', 'chase_calm', 'chase_hunt', 'chase_voice']; NAMES.forEach(get);
  function unlock() {
    if (ac) { ac.resume?.(); return; }
    try { ac = new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); } catch { return; }
    G.out = ac.createGain(); G.out.connect(ac.destination); G.out.gain.value = muted ? 0 : 1; for (const [k, v] of [['bgm', .9 * (vol.bgm ?? .5)], ['sfx', vol.sfx ?? .7], ['voice', 1]]) { G[k] = ac.createGain(); G[k].gain.value = v; G[k].connect(G.out); }
    tv = show({ ac, out: G.out, sfx: vol.sfx ?? .7 });
    for (const n of NAMES) get(n).then(b => b && !dead && ac.decodeAudioData(b.slice(0))).then(b => { if (!b) return; buf[n] = b; if (want === n) { want = null; music(n === 'chase_hunt'); } }).catch(() => { });
  }
  function cut(from, to, at, out, v = 1, rate = 1) { const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = from; s.playbackRate.value = rate; g.gain.value = v; s.connect(g).connect(out); s.start(ac.currentTime, to, at); return s; }
  // 曲: calm ⇔ hunt。追跡の曲は、頭からすぐ全開
  function music(hunt) {
    const n = hunt === null ? null : hunt ? 'chase_hunt' : 'chase_calm'; if (n === want) return; want = n; if (!ac) return; const t = ac.currentTime;
    if (cur) { const o = cur; cur = null; o.g.gain.cancelScheduledValues(t); o.g.gain.setValueAtTime(o.g.gain.value, t); o.g.gain.linearRampToValueAtTime(0, t + (hunt ? .12 : 1.4)); o.s.stop(t + 1.6); }
    if (!n || !buf[n]) return; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = buf[n]; s.loop = true; [s.loopStart, s.loopEnd] = LOOP[n]; g.gain.setValueAtTime(hunt ? 1 : 0, t); if (!hunt) g.gain.linearRampToValueAtTime(1, t + 1.2); s.connect(g).connect(G.bgm); s.start(t, s.loopStart); cur = { s, g };
  }
  function play(k, v = 1, rate = 1) { if (!ac || muted || !buf.chase_sfx || !SFX[k]) return; cut(buf.chase_sfx, SFX[k][0], SFX[k][1], G.sfx, v, rate); }
  function next() { if (!line.length || !ac) return; const k = line.shift(), c = VOICE[k]; if (!c || !buf.chase_voice) return next(); talk = cut(buf.chase_voice, c[0], c[1], G.voice); talkEnd = ac.currentTime + c[1]; talk.onended = () => { talk = null; next(); }; }
  // 声: 言いかけの文は切らない。たまりすぎたら古いものから捨てる。first=割りこむ
  function say(keys, first) { if (!ac || muted) return; if (first) { line.length = 0; if (talk) { talk.onended = null; try { talk.stop(); } catch { } talk = null; } } if (line.length > 2) line.splice(0, line.length - 1); line.push(...keys); if (!talk) next(); }
  return { unlock, tv: (k, v, r) => !muted && tv?.play(k, v, r), call: k => !muted && tv?.say(k), music, play, say, hush() { line.length = 0; if (talk) { talk.onended = null; try { talk.stop(); } catch { } talk = null; } }, get muted() { return muted; }, mute(v) { muted = v; if (ac) G.out.gain.value = v ? 0 : 1; if (v) this.hush(); }, sleep(v) { if (ac) v ? ac.suspend() : ac.resume(); }, stop() { dead = true; this.hush(); if (ac) ac.close().catch(() => { }); } };
}
