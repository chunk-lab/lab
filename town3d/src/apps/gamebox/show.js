// 番組の音(実況・歓声・ドラムロール・曲)。前もって作った音を鳴らすだけ。ワードバズと、タウンチェイスの結果発表で使う
import { CUE, SONG } from './show_data.js';
const base = (() => { try { return new URL('gamebox/', document.currentScript?.src || document.baseURI).href; } catch { return 'gamebox/'; } })();
export const showURL = n => base + n + '?v=' + encodeURIComponent(window.__APP__?.build || '1');
const files = {}, get = n => files[n] ??= fetch(showURL(n)).then(r => { if (!r.ok) throw Error(n); return r.arrayBuffer(); }).catch(() => { delete files[n]; return null; });
// ac を渡すと、その音の出口を使う。渡さなければ unlock() で自分で作る
export function show({ ac, out, sfx = .7, bgm = .5 } = {}) {
  let buf, src, own = !ac, G, M, want = null, talking = null, dead = false; get('show.mp3');
  function wire() { G = ac.createGain(); G.gain.value = sfx; G.connect(out || ac.destination); M = ac.createGain(); M.gain.value = bgm * .8; M.connect(out || ac.destination);
    get('show.mp3').then(b => b && !dead && ac.decodeAudioData(b.slice(0))).then(b => { buf = b || buf; }).catch(() => { }); const w = want; want = null; if (w) music(w); }
  if (ac) wire();
  function unlock() { if (!own) return; try { if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); wire(); } if (ac.state === 'suspended') ac.resume().catch(() => { }); } catch { } }
  function play(k, v = 1, rate = 1) { const c = CUE[k]; if (!buf || !c) return null; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = buf; s.playbackRate.value = rate; g.gain.value = v; s.connect(g).connect(G); s.start(ac.currentTime, c[0], c[1]); return s; }
  // 曲: 名前(buzz_title / buzz_game)か null。使う曲だけ読む
  function music(n) {
    if (n === want) return; want = n; if (n) get(n + '.mp3'); if (!ac) return;
    if (src) { const o = src, t = ac.currentTime; src = null; o.g.gain.setValueAtTime(1, t); o.g.gain.linearRampToValueAtTime(0, t + .4); o.s.stop(t + .45); }
    if (n) get(n + '.mp3').then(b => b && !dead && want === n && ac.decodeAudioData(b.slice(0))).then(b => { if (!b || dead || want !== n || src) return; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; s.loop = true; [, s.loopStart, s.loopEnd] = SONG[n]; s.connect(g).connect(M); s.start(0, SONG[n][0]); src = { s, g }; }).catch(() => { });
  }
  return { unlock, play, music, say(k) { try { talking?.stop(); } catch { } talking = play('v_' + k); }, hush() { try { talking?.stop(); } catch { } talking = null; }, sleep(v) { if (own && ac) v ? ac.suspend() : ac.resume(); }, stop() { dead = true; music(null); if (own && ac) ac.close().catch(() => { }); } };
}
