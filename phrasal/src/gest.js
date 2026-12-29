// 小さい語のコアイメージを、指で動かす。図は共通の素材(coreimg.js → series/core/coremotion.js)で、指の進みぐあいに合わせて、その動きを進めるだけ
import { view } from './stage.js'; import { el, color, burst, shake } from './fx.js'; import { sfx } from './sound.js'; import { setInput, core, tip, cy, alive, ff, skipT, HAND } from './ui.js'; import { move, way, wordOf, loadCore, did } from './coreimg.js';
const SAY = { IN: '箱の 中へ 落とす', OUT: '箱の 中から、外へ 出す', ON: '板に くっつけて、はなさない', OFF: '板の 上から、外へ はなす', AWAY: 'ここから、遠くへ はなす', BACK: '下へ引いて、はなす → もどる', UP: '下から 上へ、のぼらせる', DOWN: '上から 下へ、おろす', OVER: '上を通って、全体を おおう', UNDER: '屋根の 下へ 入れる', TO: '着く所まで、とどける', INTO: '扉の 向こうの世界へ、入りこむ', APART: '全体から、一部分を はなす', TOGETHER: '2つを よせて、いっしょに', BY: 'さわらずに、すぐ そばまで', ALONG: '道に そって 進む', AFTER: '前の ボールを、うしろから 追う', AROUND: 'まわりを、ぐるっと 回る', 'UP TO': '下から上へ、見あげる', 'DOWN ON': '上から下へ、見おろす', 'UP WITH': '下から、同じ高さまで 上げる', 'UP FOR': '足りない分を、上まで', 'OFF WITH': 'はなして、そのまま 持っていく', 'ALONG WITH': '道に そって、いっしょに 進む', FOR: '向こうの方へ、広げる', AT: 'まん中の 1点を、おさえる', ACROSS: '端から 端まで、横切る', THROUGH: '入って、通って、抜ける', WITH: '2つを よせて、いっしょに', 'FORWARD TO': '着く所まで、まっすぐ', 'OUT OF': '箱の 中から、外へ 出す', 'AWAY WITH': '持ったまま、遠くへ はなす', 'BACK TO': '下へ引いて、はなす → 相手へ もどる', OF: '全体から、一部分を 引き出す' };
const END = { on: 'stick', in: 'plop', out: 'pop', off: 'pop', over: 'stomp', down: 'stomp', up: 'up', into: 'whoosh', away: 'whoosh', for: 'whoosh', to: 'stick', at: 'stick', with: 'stick', under: 'plop', 'apart from': 'rip', of: 'pop' };   // 終わりの音(ほかは星の音)
const FREE = { away: 150, off: 130, over: 190, in: 95 };   // 道のとおりでなくても、この長さ(点)を引けば着く語
const io = k => k * k * (3 - 2 * k), Z = 2.3;   // Z=図の大きさ(共通の図は 140x78)
export async function gest(p, { y = 150, say = SAY[p] } = {}) {
  if (ff.on) return skipT().then(() => true);
  const my = alive(), w = wordOf(p), W = way(w); if (W && !await loadCore() || !W && !p.startsWith('BACK')) return true; if (my !== alive()) return new Promise(() => { });
  return new Promise(res => {
    document.querySelectorAll('.toast').forEach(x => x.remove()); const Y = Math.min(cy(y), view.h - 206), c = color(p), d = el('gest'); d.style.height = view.h + 'px'; const LY = W ? Y + 146 : Y + 10, lab = core(p, LY, false), tp = say ? tip(say, Y + 102) : null; let done = false, down = false, sx = 0, sy = 0, lx = 0, ly = 0, v = 0, base = 0, t0 = performance.now();
    d.innerHTML = `${W ? `<div class="cimg" style="top:${Y - 104}px">${move(w, { attr: `width="${140 * Z}" height="${78 * Z}"` })}</div>` : ''}<svg class="nud" width="360" height="${view.h}" style="overflow:visible"><g opacity="0">${HAND}</g></svg>`;
    const nud = d.querySelector('.nud g'), OY = Y - 98;   // 図の左上: x=19, y=OY
    const A = W ? d.querySelector('.cimg svg').getAnimations({ subtree: true }) : []; A.forEach(a => a.pause());
    const at = pc => A.forEach(a => { a.currentTime = pc * 34; }), row = u => W.p[Math.round(Math.max(0, Math.min(1, u)) * 48)], put = u => at(row(u)[2]);   // 1周3.4秒 → 1%=34ミリ秒
    const hand = (x, yy, o) => { nud.setAttribute('transform', `translate(${x + 8},${yy + 18}) scale(1.15)`); nud.setAttribute('opacity', o); }, px = r => [19 + r[0] * Z, OY + r[1] * Z];
    const anim = (s, fn) => new Promise(r => { const a = performance.now(), f = () => { if (!d.isConnected) return r(); const u = Math.min(1, (performance.now() - a) / 1000 / Math.max(.01, s)); fn(u); u < 1 ? requestAnimationFrame(f) : r(); }; f(); });
    const off = () => { d.remove(); lab.remove(); tp && tp.remove(); };
    const fin = (x, yy) => { if (!d.isConnected) return; burst(x, yy, 34, { v: 480, c: [c, '#fff', '#ffd23d'] }); shake(8); off(); if (my === alive()) res(true); };
    // 指をはなしても、残りの動きは最後まで見せる
    const go = async () => { if (done) return; done = true; did.p = p; setInput(null); nud.setAttribute('opacity', 0); const a = v; await anim((1 - a) * .3, u => put(a + (1 - a) * u)); (sfx[END[w]] || (() => sfx.star(6)))(); const b = W.p[48][2]; await anim(Math.min(.55, (W.e - b) * .034), u => at(b + (W.e - b) * u)); await anim(.16, () => { }); fin(...px(row(1))); };
    const step = n => { const o = v; v = Math.max(0, Math.min(1, n)); if ((v * 9 | 0) !== (o * 9 | 0)) sfx.trace(v); put(v); if (v >= .9) go(); };
    let hold = null, m;
    if (w === 'on' || w === 'at') { hold = w === 'on' ? .75 : .5; m = { move() { }, auto() { down = true; } }; }   // ふれたまま待つと、くっつく・1点に決まる
    else if (w === 'around') { let a0 = null, dir = 0; m = { start() { a0 = null; }, move(a, b) { const n = Math.atan2(b - OY - 39 * Z, a - 180); if (a0 != null) { let e = n - a0; if (e > Math.PI) e -= Math.PI * 2; if (e < -Math.PI) e += Math.PI * 2; dir = dir || Math.sign(e); step(v + Math.max(-.5, Math.min(.5, e * dir)) / 5.2); } a0 = n; } }; }
    else if (w === 'with') m = { move(a) { step(v + (a - lx) * (sx < 180 ? 1 : -1) / (W.l * Z)); } };
    else if (W) m = { start() { base = v; }, move(a, b) { const n = row(v + .06), q = row(v - .04), ex = n[0] - q[0], ey = n[1] - q[1], l = Math.hypot(ex, ey) || 1, D = Math.hypot(a - lx, b - ly), k = ((a - lx) * ex + (b - ly) * ey) / l, f = FREE[w];
        if (f) { const s = W.p[0], e = W.p[48], g = w === 'away' ? Math.hypot(a - sx, b - sy) : ((a - sx) * (e[0] - s[0]) + (b - sy) * (e[1] - s[1])) / Math.hypot(e[0] - s[0], e[1] - s[1]); step(base + g / f); } else step(v + (k > 0 ? Math.sqrt(k * D) : k) * 1.12 / (W.l * Z)); } };
    else { // 図のない BACK: 語の札そのものを引いてはなすと、元の所へもどる
      let z = 0; const set = q => { z = q; lab.style.marginTop = q + 'px'; }, back = async () => { if (done) return; done = true; setInput(null); nud.setAttribute('opacity', 0); sfx.twang(); const a = z; await anim(.45, u => set(a * Math.cos(u * 11) * (1 - u) ** 1.6)); fin(180, LY + 16); };
      m = { move(a, b) { const e = Math.max(0, Math.min(60, b - sy)); if ((e / 12 | 0) !== (z / 12 | 0)) sfx.pull(e / 60); set(e); }, up() { z > 26 ? back() : set(0); }, async auto() { await anim(.3, u => set(60 * u)); back(); } }; }
    m.auto ||= async () => { if (done) return; await anim(.45, u => { if (!done) { v = u * .9; put(v); } }); go(); };
    W && put(0);
    // さわる前は、指の手本が動いて見せる(図も一緒に動く)
    let last = performance.now(); const loop = () => { if (my !== alive()) return d.remove(); if (done || !d.isConnected) return; const n = performance.now(), dt = Math.min(.05, (n - last) / 1000); last = n;
      if (hold && (down || v > 0 && !t0)) { v = Math.max(0, Math.min(1, v + (down ? dt / hold : -dt * 2))); put(v); down && sfx.hold(v); if (v >= 1) go(); }
      else if (!down && t0) { const t = ((n - t0) / 1000) % 1.9, u = io(Math.max(0, Math.min(1, (t - .2) / 1))), o = t < .2 ? t / .2 : t > 1.65 ? Math.max(0, 1 - (t - 1.65) / .2) : 1; if (W) { const e = row(u); put(u); hand(...px(hold ? row(1) : e), o); } else hand(180, LY + 16 + u * 50, o); }
      requestAnimationFrame(loop); }; loop();
    setInput({ down(x, y2) { sx = lx = x; sy = ly = y2; down = true; if (t0) { t0 = 0; nud.setAttribute('opacity', 0); W && put(v); } m.start && m.start(); }, move(x, y2) { if (!down || done) return; m.move(x, y2); lx = x; ly = y2; }, up() { down = false; if (!done && m.up) m.up(); }, dir() { if (done) return; t0 = 0; nud.setAttribute('opacity', 0); m.auto(); } });
  });
}
