// タウンチェイスの「歩ける所・見通し・道順・探す場所」の表を、前もって作る。遊ぶ時は、この表を引くだけ(道順の計算をしない)。
//   node build.mjs && node tools/gen_chase.mjs old & node tools/gen_chase.mjs new
//   → assets/gamebox/chase_map.json(設定「建物:いまの」)と chase_map_new.json(「建物:新しい」)。建物の奥行きがちがうので、必ず両方作る
//   町の建物・木・置物の場所を変えたら、作り直す。扉と「裏」「前」の点は、その建物の壁から自動で決まる(座標を手で書かない)
import { chromium } from 'playwright'; import fs from 'fs'; import http from 'http'; import path from 'path';
import { AREAS_EN, POINTS, DOORS, JAIL } from '../src/apps/gamebox/chase/places.js';
const root = new URL('..', import.meta.url).pathname, D = root + 'dist';
let col;
const KIND = process.argv[2] === 'new' ? 'new' : 'old';
{
  const srv = http.createServer((q, s) => fs.readFile(path.join(D, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')), (e, b) => { s.writeHead(e ? 404 : 200, { 'content-type': /html|\?|\/$/.test(q.url) ? 'text/html' : 'application/octet-stream' }); s.end(b); })).listen(0);
  const exe = '/opt/pw-browsers/chromium', b = await chromium.launch({ executablePath: fs.existsSync(exe) ? exe : undefined, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage(); await p.addInitScript(k => localStorage.setItem('town:settings', JSON.stringify({ bldg: k })), KIND);
  await p.goto(`http://localhost:${srv.address().port}/index.html`); await p.waitForSelector('.tw-start', { timeout: 120000 }); await p.waitForTimeout(9000);
  if (await p.evaluate(() => JSON.parse(localStorage.getItem('town:settings')).bldg) !== KIND) throw new Error('建物の設定が効いていない');
  col = await p.evaluate(() => town.busBlock(-70, 0, 70, 0, 300)); await b.close(); srv.close();
}
const walls = col.map(c => c[0] === 'r' ? { x0: c[1], x1: c[2], z0: c[3], z1: c[4], h: c[5] ?? 9 } : { cx: c[1], cz: c[2], r: c[3], h: c[4] ?? 9 });
walls.push({ cx: 42.6, cz: 17.6, r: 4, h: 0.3 });   // 公園の池(低いので busBlock には出ない)
walls.push({ x0: JAIL.x - JAIL.half, x1: JAIL.x + JAIL.half, z0: JAIL.z - JAIL.half, z1: JAIL.z + JAIL.half, h: 0.9 });   // 牢屋(中は見える)
// 建物の壁から、前・裏の点(壁から3m)と扉(壁から0.6m)を決める
const BLD = { lib: [11.5, -25], cin: [11, 48], cafe: [-10.5, 48], home: [11, 25], game: [-11.5, 25] }, doorAt = {};
for (const id in BLD) { const [bx, bz] = BLD[id], ws = walls.filter(w => w.r == null && w.h > 4 && bx > w.x0 && bx < w.x1 && bz > w.z0 && bz < w.z1), w = ws.length && { x0: Math.min(...ws.map(w => w.x0)), x1: Math.max(...ws.map(w => w.x1)) }; if (!w) throw new Error('建物がない ' + id); const back = bx > 0 ? 1 : -1; for (const [side, sg, xw] of [['Back', back, back > 0 ? w.x1 : w.x0], ['Front', -back, back > 0 ? w.x0 : w.x1]]) { const k = id + side; if (!POINTS[k]) continue; const z = POINTS[k][1]; POINTS[k] = [xw + sg * 3, z]; doorAt[k] = [+(xw + sg * .6).toFixed(2), z, +(Math.PI / 2).toFixed(4)]; } }
for (const d of DOORS) if (!doorAt[d.at]) { const [x, z] = POINTS[d.at]; doorAt[d.at] = [x + (d.at === 'shrineFront' ? 2 : 0), +(z + (d.at === 'pond' ? 2.2 : d.at === 'shrineFront' ? 1.5 : -2.3)).toFixed(2), 0]; }
const hit = (x, z, r, eye) => { if (Math.abs(x) > 70 - r || z < -78 + r || z > 70 - r) return true; for (const c of walls) { if (eye && c.h < 1.25) continue; if (c.r != null ? (x - c.cx) ** 2 + (z - c.cz) ** 2 < (r + c.r) ** 2 : x > c.x0 - r && x < c.x1 + r && z > c.z0 - r && z < c.z1 + r) return true; } return false; };
// 1マス0.25m。歩ける所(体の太さ0.39)と、目の高さの壁
const S = 4, GW = 140 * S, GH = 148 * S, bits = (r, eye) => { const a = new Uint8Array(GW * GH / 8); for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) if (hit((i + .5) / S - 70, (j + .5) / S - 78, r, eye)) { const k = j * GW + i; a[k >> 3] |= 1 << (k & 7); } return a; };
const walk = bits(.39, false), eye = bits(.05, true);
const D2 = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const clear = (a, b, r, e) => { const n = Math.ceil(D2(a, b) * 5); for (let i = 0; i <= n; i++) if (hit(a.x + (b.x - a.x) * i / n, a.z + (b.z - a.z) * i / n, r, e)) return false; return true; };
// 点: 名前のある場所 → 建物の角と裏 → 7mおき
let P = []; const add = (x, z, gap) => { const q = { x: +x.toFixed(2), z: +z.toFixed(2) }; if (hit(x, z, .62, false) || P.some(p => D2(p, q) < gap)) return -1; P.push(q); return P.length - 1; };
for (const k in POINTS) { let [x, z] = POINTS[k]; if (hit(x, z, .62, false)) { let best = null, bd = 9; for (let dx = -8; dx <= 8; dx += .5) for (let dz = -8; dz <= 8; dz += .5) if (!hit(x + dx, z + dz, .7, false) && Math.hypot(dx, dz) < bd) { bd = Math.hypot(dx, dz); best = [x + dx, z + dz]; } console.log('ずらした', k, best); [x, z] = best; } P.push({ x, z, k }); }
for (const c of walls) if (c.r == null && c.h > 1.25 && (c.x1 - c.x0) * (c.z1 - c.z0) > 12) { const m = 1.3, xm = (c.x0 + c.x1) / 2, zm = (c.z0 + c.z1) / 2; for (const [x, z] of [[c.x0 - m, c.z0 - m], [c.x1 + m, c.z0 - m], [c.x0 - m, c.z1 + m], [c.x1 + m, c.z1 + m], [xm, c.z0 - m], [xm, c.z1 + m], [c.x0 - m, zm], [c.x1 + m, zm]]) add(x, z, 3.5); }
for (let z = -74; z <= 66; z += 7) for (let x = -67; x <= 67; x += 7) add(x, z, 4.5);
const link = () => P.map((p, i) => P.map((q, j) => ({ j, d: D2(p, q) })).filter(o => o.j !== i && o.d < 14).sort((a, b) => a.d - b.d).filter(o => clear(p, P[o.j], .5, false)).slice(0, 15).map(o => o.j));
let L = link(); { const seen = new Set([0]), q = [0]; while (q.length) for (const j of L[q.pop()]) if (!seen.has(j)) { seen.add(j); q.push(j); }
  const lost = P.filter((_, i) => !seen.has(i)); if (lost.some(p => p.k)) throw new Error('届かない場所: ' + lost.filter(p => p.k).map(p => p.k)); P = P.filter((_, i) => seen.has(i)); L = link(); }
const N = P.length, HEX = '0123456789abcdef';
// 両方向にそろえる必要はない(近い15本)。道順は、行き先ごとに短い順(ダイクストラ)で1回だけ計算
const R = P.map(() => []); L.forEach((a, i) => a.forEach((j, s) => R[j].push([i, s, D2(P[i], P[j])])));
const next = P.map(() => new Array(N).fill('0')), far = P.map(() => new Float32Array(N).fill(1e9));
for (let t = 0; t < N; t++) { const d = new Float32Array(N).fill(1e9), done = new Uint8Array(N); d[t] = 0; for (let n = 0; n < N; n++) { let u = -1; for (let i = 0; i < N; i++) if (!done[i] && (u < 0 || d[i] < d[u])) u = i; done[u] = 1; for (const [i, s, w] of R[u]) if (d[u] + w < d[i] - 1e-6) { d[i] = d[u] + w; next[i][t] = HEX[s]; } } for (let i = 0; i < N; i++) far[i][t] = d[i]; if (d.some(v => v > 1e8)) throw new Error('つながっていない ' + t); }
// 隠れやすさ: まわり24方向に、どこまで見通せるか(小さいほど物陰)
const vis = P.map(p => { let v = 0; for (let a = 0; a < 24; a++) for (let d = 2; d <= 40; d += 2) { if (hit(p.x + Math.sin(a * Math.PI / 12) * d, p.z + Math.cos(a * Math.PI / 12) * d, .05, true)) break; v++; } return v / 480; });
// 見失った時に、のぞきに行く順: 点ごと・逃げた8方向ごとに4か所
const spots = P.map((p, i) => Array.from({ length: 8 }, (_, k) => { const a = k * Math.PI / 4, ux = Math.sin(a), uz = Math.cos(a); const c = P.map((q, j) => ({ j, f: far[i][j], s: j === i ? -9 : ((q.x - p.x) * ux + (q.z - p.z) * uz) / Math.max(1, D2(p, q)) * 1.1 - vis[j] * 1.4 - far[i][j] / 26 + (clear(p, q, .05, true) ? 0 : .5) })).filter(o => o.f > 4 && o.f < 30).sort((x, y) => y.s - x.s); const out = []; for (const o of c) { if (out.every(j => D2(P[j], P[o.j]) > 5)) out.push(o.j); if (out.length === 4) break; } while (out.length < 4) out.push(out[0] ?? L[i][0]); return out; }));
const cell = new Uint16Array(141 * 149); for (let z = 0; z < 149; z++) for (let x = 0; x < 141; x++) { const c = { x: x - 70, z: z - 78 }, o = P.map((p, i) => ({ i, d: D2(p, c) })).sort((a, b) => a.d - b.d).slice(0, 14); cell[z * 141 + x] = (o.find(q => clear(c, P[q.i], .4, false)) || o.find(q => clear(c, P[q.i], .2, false)) || o[0]).i; }
const area = P.map(p => { let b = 0, bd = 1e9; AREAS_EN.forEach((a, i) => { const d = D2(p, a) - (a.r || 0); if (d < bd) { bd = d; b = i; } }); return b; });
const b64 = a => Buffer.from(a.buffer, a.byteOffset, a.byteLength).toString('base64');
for (const k in doorAt) if (hit(doorAt[k][0], doorAt[k][1], .05, false)) console.log('⚠ 扉が何かに重なっている', k, doorAt[k]);
const out = { doors: DOORS.map(d => doorAt[d.at]), n: P.map(p => [p.x, p.z]), key: Object.fromEntries(P.map((p, i) => [p.k, i]).filter(a => a[0])), link: L, next: next.map(a => a.join('')), spots: spots.map(a => a.flat()), hide: vis.map(v => Math.round(v * 100)), area, walk: b64(walk), eye: b64(eye), cell: b64(cell),
  walls: walls.map(w => (w.r != null ? [+w.cx.toFixed(1), +w.cz.toFixed(1), +w.r.toFixed(1), w.h > 1.25 ? 1 : 0] : [+w.x0.toFixed(1), +w.x1.toFixed(1), +w.z0.toFixed(1), +w.z1.toFixed(1), w.h > 1.25 ? 1 : 0])) };
fs.writeFileSync(root + 'assets/gamebox/chase_map' + (KIND === 'new' ? '_new' : '') + '.json', JSON.stringify(out)); console.log(KIND, '点', N, '大きさ', Math.round(JSON.stringify(out).length / 1024) + 'KB', '物陰(低い順)', [...vis].sort((a, b) => a - b).slice(0, 8).map(v => v.toFixed(2)).join(' '));
