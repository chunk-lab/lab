// 番組の音(実況・歓声・ドラムロール・曲)。前もって作った音を鳴らすだけ。ワードバズと、タウンチェイスの結果発表で使う
import { CUE, LOOP } from './show_data.js';
const base = (() => { try { return new URL('gamebox/', document.currentScript?.src || document.baseURI).href; } catch { return 'gamebox/'; } })();
export const showURL = n => base + n + '?v=' + encodeURIComponent(window.__APP__?.build || '1');
const files = {}, get = n => files[n] ??= fetch(showURL(n)).then(r => { if (!r.ok) throw Error(n); return r.arrayBuffer(); }).catch(() => { delete files[n]; return null; });
// ac を渡すと、その音の出口を使う。渡さなければ unlock() で自分で作る
export function show({ ac, out, sfx = .7, bgm = .5, loop = false } = {}) {
  let buf, song, src, own = !ac, G, M, want = false, talking = null, dead = false; get('show.mp3'); if (loop) get('show_loop.mp3');
  function wire() { G = ac.createGain(); G.gain.value = sfx; G.connect(out || ac.destination); M = ac.createGain(); M.gain.value = bgm * .8; M.connect(out || ac.destination);
    get('show.mp3').then(b => b && !dead && ac.decodeAudioData(b.slice(0))).then(b => { buf = b || buf; }).catch(() => { });
    if (loop) get('show_loop.mp3').then(b => b && !dead && ac.decodeAudioData(b.slice(0))).then(b => { song = b || song; if (want) music(true); }).catch(() => { }); }
  if (ac) wire();
  function unlock() { if (!own) return; try { if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); wire(); } if (ac.state === 'suspended') ac.resume().catch(() => { }); } catch { } }
  function play(k, v = 1, rate = 1) { const c = CUE[k]; if (!buf || !c) return null; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = buf; s.playbackRate.value = rate; g.gain.value = v; s.connect(g).connect(G); s.start(ac.currentTime, c[0], c[1]); return s; }
  function music(on) { want = on; if (on ? !song || src : !src) return; if (on) { src = ac.createBufferSource(); src.buffer = song; src.loop = true; [src.loopStart, src.loopEnd] = LOOP; src.connect(M); src.start(0, LOOP[0]); } else { try { src.stop(); } catch { } src = null; } }
  return { unlock, play, music, say(k) { try { talking?.stop(); } catch { } talking = play('v_' + k, 1.25); }, hush() { try { talking?.stop(); } catch { } talking = null; }, sleep(v) { if (own && ac) v ? ac.suspend() : ac.resume(); }, stop() { dead = true; music(false); if (own && ac) ac.close().catch(() => { }); } };
}
