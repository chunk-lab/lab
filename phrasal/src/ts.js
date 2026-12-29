// 見せ場の「1つ選ぶ → すぐ起きる」を、続けて3回。時間は止めない。前に起きたことが残ったまま、次を選ぶ(見せ方は cuts2/3/D の tsDef)
import { EX } from './expr.js'; import { sfx } from './sound.js'; import { confetti } from './fx.js'; import { ff, wait, untip } from './ui.js';
import { G, show } from './main.js'; import { F, TS } from './cuts2.js'; import { base, pick, log, sus, SUS, tell } from './ep2.js';
// steps=[{k, verb, title, why, map:{方向:id}, ok} か、それまでに選んだ語 {k:id} から作る関数]。draw=重ねる順(あとの物が先の物に合わせて動く)、txt={id:[英文,訳]}(この場面だけの文)。返り=選んだ語 {k:id}
export async function oneByOne({ ep, steps, draw, txt = {} }) {
  const d = TS[ep], ids = {}, live = {}; let right = true, o;
  base(() => { o = d.set(); o.sel = {}; o.at = {}; o.live = 1; return o; }, d.sh, true, (q, t, w) => { d.idle(q, t); for (const k of draw) { const a = live[k]; if (!a) continue; a.t += w; q.at[k] = a.t; while (a.ev.length && a.ev[0][0] <= a.t) a.ev.shift()[1](); a.f.tick(q, a.t, w); } });
  for (const x of steps) {
    const s = typeof x === 'function' ? x(ids) : x, ok = s.ok || Object.values(s.map)[0], id = await pick(s.verb, s.map, { title: s.title, why: s.why, y: 170, ok }), f = d.fx[id]; ids[s.k] = id; o.sel[id] = 1;
    if (ff.on) { live[s.k] = { f, t: 9, ev: [] }; continue; }
    if (id !== ok) right = false; live[s.k] = { f, t: 0, ev: [...f.ev, ...(d.on ? d.on(s.k, o) : [])].sort((a, b) => a[0] - b[0]) }; o.at[s.k] = 0;
    log(id); Object.assign(F.log[F.log.length - 1], { cut: 't:' + id }); await wait(f.hit); await show(id, { txt: txt[id] }); sus(SUS[id]); if (EX[id].k) F.trouble++; await wait(.6);
  }
  untip(); G.aim = null; if (ff.on) return ids; if (right) { sfx.ding(); confetti(50); } await wait(.5); await tell(); return ids;
}
