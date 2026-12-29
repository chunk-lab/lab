// 題名の「ラン」の、壁の石の飛び方を前もって表にする  GT_DIR=/tmp/gt node tools/gen_smash.mjs → assets/smash.json(ゲームは順番に当てるだけ)
import { THREE } from './lib_world.mjs'; import { writeFileSync } from 'fs';
let sd = 7; const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647, r = (a, b) => a + R() * (b - a);
const FR = 54, DT = 1 / 30, B = []; for (let j = 0; j < 6; j++) for (let i = 0; i < 4; i++) B.push([(i - 1.5) * .47 + (j % 2 ? .05 : -.05), .2 + j * .385]);   // 1列ぶんの壁(幅1.9m)
const mk = pw => { const out = new Int16Array(B.length * FR * 7); B.forEach(([x0, y0], n) => {
  const dx = x0, dy = y0 - 1.1, d = Math.hypot(dx, dy) + .35, near = Math.max(0, 1 - d / 3.6); let p = [x0, y0, 0], v = [dx / d * r(7, 14), Math.max(-1, dy / d * r(4, 9)) + r(2, 6.5), -(near * 7 + r(-7, 6)) * pw]; const ax = new THREE.Vector3(r(-1, 1), r(-1, 1), r(-1, 1)).normalize(), w = r(5, 15); let a = 0;
  if (Math.abs(dx) < 1.2) v[0] += (dx < 0 ? -1 : 1) * 4;   // 走る道の真ん中は空ける
  for (let f = 0; f < FR; f++) { const q = new THREE.Quaternion().setFromAxisAngle(ax, a), o = (n * FR + f) * 7; out.set([p[0] * 200, p[1] * 200, p[2] * 200, q.x * 30000, q.y * 30000, q.z * 30000, q.w * 30000].map(k => Math.max(-32767, Math.min(32767, Math.round(k)))), o); v[1] -= 19 * DT; p = p.map((k, i) => k + v[i] * DT); a += w * DT; if (p[1] < .2) { p[1] = .2; v[1] *= -.42; v[0] *= .75; v[2] *= .82; } }
}); return Buffer.from(out.buffer).toString('base64'); };
const rd = k => Math.round(k * 1000) / 1000;
// 大とびら: 向こうへ たおれて、はずむ
const door = []; { let a = 0, v = 2.2; for (let f = 0; f < 50; f++) { door.push(rd(-a)); v += 16 * DT; a += v * DT; if (a > 1.5) { a = 1.5; v *= -.22; } } }
// 大岩: ぴしっと割れて、左右へ たおれる [左右, かたむき]
const rock = []; for (let f = 0; f < 50; f++) { const t = f * DT, k = 1 - Math.exp(-t * 5.2); rock.push([rd(k * 3.9 + t * .7), rd(-k * .85)]); }
// カメラ: うしろの斜め上から見おろす。Run=ふだん RunF=速い時へ RunS=もどる RunI=始まり
const A = { p: [0, 6.4, 6.4], a: -.47, f: 46 }, F = { p: [0, 5.5, 5.0], a: -.35, f: 63 }, I0 = { p: [2.4, 1.3, -3.6], f: 48 }, io = k => k * k * (3 - 2 * k), lp = (a, b, k) => a + (b - a) * k;
const shot = (n, f) => { const o = { n, p: [], q: [], f: [] }; for (let i = 0; i < n; i++) { const c = f(n > 1 ? i / (n - 1) : 0); o.p.push(...c.p.map(rd)); o.q.push(...c.q.toArray().map(rd)); o.f.push(rd(c.f)); } return o; }, tilt = a => new THREE.Quaternion().setFromEuler(new THREE.Euler(a, 0, 0)), mix = (a, b) => k => { k = io(k); return { p: a.p.map((v, i) => lp(v, b.p[i], k)), q: tilt(lp(a.a, b.a, k)), f: lp(a.f, b.f, k) }; };
const look = (p, t) => new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(new THREE.Vector3(...p), new THREE.Vector3(...t), new THREE.Vector3(0, 1, 0)));
const lvl = Object.fromEntries(Array.from({ length: 9 }, (_, i) => ['eRun' + i, shot(1, () => ({ p: [0, 6.4 - i * .09, 6.4 - i * .16], q: tilt(-.47 + i * .008), f: 46 + i * 1.5 }))]));
const shots = { ...lvl, eRun: shot(1, () => ({ p: A.p, q: tilt(A.a), f: A.f })), eRunF: shot(20, mix(A, F)), eRunS: shot(34, mix(F, A)), eRunI: shot(138, k => { const e = io(Math.max(0, (k - .3) / .7)), a = e * 2.45, x = Math.sin(a) * 0 + lp(I0.p[0], 0, e) + Math.sin(e * Math.PI) * 2.6, p = [x, lp(I0.p[1], A.p[1], e), lp(I0.p[2], A.p[2], e)], t = [0, lp(.95, 1.2, e), 0]; return { p, q: look(p, t).slerp(tilt(A.a), io(Math.max(0, (e - .55) / .45))), f: lp(I0.f, A.f, e) }; }) };
writeFileSync(new URL('../assets/smash.json', import.meta.url), JSON.stringify({ n: B.length, fr: FR, wall: [mk(1), mk(.35)], base: B.map(b => b.map(rd)), door, rock, shots }));
