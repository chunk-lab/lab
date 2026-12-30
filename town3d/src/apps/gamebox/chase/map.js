// 前もって作った表(assets/gamebox/chase_map.json。tools/gen_chase.mjs)を引く係。道順・見通し・探す場所の計算はしない
import { AREAS_EN } from './places.js';
export const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
export const bearing = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);
export const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const bytes = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
export function townMap(J) {
  const walk = bytes(J.walk), eye = bytes(J.eye), cell = new Uint16Array(bytes(J.cell).buffer), nodes = J.n.map(([x, z], i) => ({ x, z, i, area: J.area[i], hide: J.hide[i] }));
  const bit = (t, x, z) => { const i = Math.floor((x + 70) * 4), j = Math.floor((z + 78) * 4); if (i < 0 || j < 0 || i >= 560 || j >= 592) return 1; const k = j * 560 + i; return t[k >> 3] >> (k & 7) & 1; };
  const blocked = (x, z) => !!bit(walk, x, z);
  const line = (t, a, b, step) => { const n = Math.ceil(distance(a, b) / step); for (let j = 1; j < n; j++) if (bit(t, a.x + (b.x - a.x) * j / n, a.z + (b.z - a.z) * j / n)) return false; return true; };
  const clear = (a, b) => line(eye, a, b, .24);      // 目で見通せる
  const open = (a, b) => line(walk, a, b, .24);      // まっすぐ歩ける
  const near = p => nodes[cell[Math.max(0, Math.min(148, Math.round(p.z + 78))) * 141 + Math.max(0, Math.min(140, Math.round(p.x + 70)))]];
  // a から b へ行く時の、次の点(表を引くだけ)。見えている所まで先を見る
  function steer(a, b) {
    if (distance(a, b) < 13 && open(a, b)) return b;
    const t = near(b).i; let n = near(a).i, best = nodes[n];
    for (let j = 0; j < 3 && n !== t; j++) { n = J.link[n][parseInt(J.next[n][t], 16)]; if (open(a, nodes[n])) best = nodes[n]; else break; }
    return distance(a, best) < .5 && n !== best.i ? nodes[n] : best;
  }
  const spots = (p, yaw) => { const k = (Math.round(yaw / (Math.PI / 4)) + 8) % 8, s = J.spots[near(p).i]; return s.slice(k * 4, k * 4 + 4).map(i => nodes[i]); };
  return { doors: J.doors, nodes, blocked, clear, open, near, steer, spots, links: n => J.link[n.i].map(i => nodes[i]), at: k => nodes[J.key[k]], areaOf: p => near(p).area, area: i => AREAS_EN[i], walls: J.walls };
}
// 地図の下絵は1回だけ描いて、あとは重ねるだけ
let base;
function ground(map, k) {
  const c = document.createElement('canvas'); c.width = 140 * k; c.height = 148 * k; const b = c.getContext('2d'); b.scale(k, k); b.translate(70, 78);
  b.fillStyle = '#12304b'; b.fillRect(-70, -78, 140, 148); b.fillStyle = '#2b5878';
  for (const r of [[-5, -62, 10, 47], [-5, 15, 10, 49], [15, -5, 49, 10], [-64, -5, 49, 10], [-30, -41, 60, 10], [-30, 31, 60, 10]]) b.fillRect(...r);
  b.beginPath(); b.arc(0, 0, 15, 0, 7); b.fill(); b.fillStyle = '#1f6a5c'; b.fillRect(20, 7, 42, 24); b.fillRect(-57, -31, 24, 24);
  for (const w of map.walls) { b.fillStyle = w[w.length - 1] ? '#06182c' : '#3f88b0'; if (w.length === 4) { if (w[2] < .7) continue; b.beginPath(); b.arc(w[0], w[1], w[2], 0, 7); b.fill(); } else b.fillRect(w[0], w[2], w[1] - w[0], w[3] - w[2]); }
  b.textAlign = 'center'; b.font = '900 5px sans-serif'; b.fillStyle = '#d5e8f5'; b.strokeStyle = '#06182c'; b.lineWidth = 1.2;
  for (const [s, x, z] of [['学校', 0, -67], ['図書館', 14, -23], ['神社', -45, -24], ['公園', 43, 13], ['ゲーム', -13, 26], ['ホームC', 13, 26], ['カフェ', -13, 49], ['映画館', 13, 49], ['バス停', -58, 12], ['家', 30, -9], ['牢屋', 9, 14]]) { b.strokeText(s, x, z); b.fillText(s, x, z); }
  return c;
}
// marks: [{x,z,color,label?,r?,pulse?}]。zoom>1 なら自分のまわりだけ
export function paint(c, map, me, marks, zoom = 1) {
  const W = c.width, H = c.height, b = c.getContext('2d'); base ??= ground(map, 6);
  const vw = 140 / zoom, vh = vw * H / W, x0 = zoom > 1 ? Math.max(-70, Math.min(70 - vw, me.x - vw / 2)) : -70, z0 = zoom > 1 ? Math.max(-78, Math.min(70 - vh, me.z - vh / 2)) : -78, k = W / vw;
  b.drawImage(base, (x0 + 70) * 6, (z0 + 78) * 6, vw * 6, vh * 6, 0, 0, W, H);
  const put = (x, z) => [Math.max(7, Math.min(W - 7, (x - x0) * k)), Math.max(7, Math.min(H - 7, (z - z0) * k))];
  for (const m of marks) { const [x, y] = put(m.x, m.z), r = (m.r || 5) * W / (zoom > 1 ? 105 : 200) * (m.r > 20 ? .6 : 1); b.beginPath(); b.arc(x, y, r, 0, 7); b.fillStyle = m.color; b.fill(); b.lineWidth = 1.5; b.strokeStyle = '#04101f'; b.stroke(); if (m.label && zoom === 1) { b.font = `900 ${W / 30}px sans-serif`; b.textAlign = 'center'; b.lineWidth = 4; b.strokeText(m.label, x, y - r - 4); b.fillText(m.label, x, y - r - 4); } }
  const [x, y] = put(me.x, me.z); b.save(); b.translate(x, y); b.rotate(-me.yaw + Math.PI); b.beginPath(); const r = W / (zoom > 1 ? 13 : 24); b.moveTo(0, -r); b.lineTo(r * .7, r * .75); b.lineTo(0, r * .35); b.lineTo(-r * .7, r * .75); b.closePath(); b.fillStyle = '#5bf9d4'; b.fill(); b.lineWidth = 2; b.strokeStyle = '#04101f'; b.stroke(); b.restore();
}
