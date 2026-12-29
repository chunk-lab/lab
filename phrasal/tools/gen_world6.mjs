// 題名の「ラン」(dash.js)の、壊す物・くぐる物  GT_DIR=/tmp/gt node tools/gen_world6.mjs → assets/props6.glb
import { THREE, H, PI, add, rb, bx, cy, sp, to, take, save } from './lib_world.mjs';
const parts = {}, part = (n, f) => { f(); parts[n] = take(); }, W = '#fffaf0', RD = '#ff4f5e', Y = '#ffc928', IR = '#4a5278';
// 壁の石1つ(42個ならべて壁にする。色は使う側で付ける)
part('blk', () => add(rb(.97, .57, .62, .06, 1), '#ffffff', 0, 0, 0));
// 1列ぶんの とびら。足もとが軸で、向こうへ たおれる
part('bdoor', () => { for (let i = 0; i < 4; i++) add(rb(.46, 2.6, .2, .03, 1), i % 2 ? '#b8733f' : '#c98249', -.7 + i * .467, 1.3, 0); for (const y of [.45, 1.3, 2.15]) { add(rb(1.9, .24, .3, .04, 1), IR, 0, y, 0); for (let i = 0; i < 4; i++) add(sp(.075, 8, 6), Y, -.7 + i * .467, y, .16); } add(to(.24, .055, 7, 20), Y, 0, 1.0, .24); });
// 壊せない鉄の かたまり
part('iron', () => { add(rb(1.86, 1.9, 1.0, .09, 2), '#5d6689', 0, .95, 0); for (const y of [.14, 1.76]) add(rb(1.92, .2, 1.06, .05, 1), '#3c4463', 0, y, 0); for (const x of [-.86, .86]) add(rb(.2, 1.9, 1.06, .05, 1), '#3c4463', x, .95, 0); for (const x of [-.86, .86]) for (const y of [.14, .95, 1.76]) add(sp(.075, 8, 6), '#c4cce6', x, y, .54); for (const a of [-1, 1]) add(rb(.2, 1.25, .1, .03, 1), '#ff4f5e', 0, .95, .52, 0, 0, a * PI / 4); });
// まっぷたつに割れる大岩。割れた面は光る色
const rock = s => { const g = new THREE.SphereGeometry(3.0, 26, 18), p = g.attributes.position; for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const n = 1 + .09 * Math.sin(x * 2.3 + y * 1.7) + .07 * Math.sin(z * 3.1 - y * 2.2) + .05 * Math.sin(x * 5 + z * 4); x *= n * 1.08; y *= n * .95; z *= n * .7; const jag = .16 * Math.sin(y * 4.2) + .1 * Math.sin(z * 6 + y * 2); if (s * x < jag * s * s) x = jag; p.setXYZ(i, x, y, z); } g.computeVertexNormals(); add(g, (x, y, z) => { const j = .16 * Math.sin((y - 2.2) * 4.2) + .1 * Math.sin(z * 6 + (y - 2.2) * 2); return Math.abs(x - j) < .06 ? '#ffd94a' : Math.sin(x * 2 + y * 3) * Math.sin(z * 4 + y) > .25 ? '#a7a3c9' : y < 1 ? '#7f7ba6' : '#938fb9'; }, 0, 2.2, 0); };
part('rockL', () => rock(-1)); part('rockR', () => rock(1));
// 跳びこえる さく(1列ぶん)
part('hurd', () => { for (const y of [.36, .72]) for (let i = 0; i < 4; i++) add(rb(.47, .22, .14, .03, 1), i % 2 ? RD : W, -.7 + i * .467, y, 0); for (const x of [-.84, .84]) { add(rb(.13, .95, .2, .03, 1), IR, x, .47, 0); add(rb(.24, .08, .6, .02, 1), IR, x, .04, 0); } });
// 下をくぐる 横木(1列ぶん)
part('beamW', () => { for (const s of [-1, 1]) add(cy(.09, .11, 2.2, 10, 2), IR, s * .88, 1.1, 0); add(rb(1.92, .72, .4, .06, 2), Y, 0, 1.75, 0); for (let i = 0; i < 3; i++) add(rb(.28, .7, .43, .02, 1), '#2f2a45', -.6 + i * .6, 1.75, 0, 0, 0, .35); for (let i = 0; i < 4; i++) add(rb(.4, .2 + (i % 2) * .08, .05, .02, 1), ['#ff5f7a', '#35c4b5', '#5b8cff'][i % 3], -.68 + i * .45, 1.28, 0); });
await save('props6', parts);
