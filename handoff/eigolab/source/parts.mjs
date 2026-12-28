// Aの人を、関節ごとの部品に。原点=関節。1=Aの元の大きさ
import fs from 'fs'; import { rig, sketch, profile, paintPerson } from './asrc.mjs'; import { recorder } from './rec.mjs';
const PI = Math.PI, L = rig.shape, far = 9e4;
const cut = fn => { const r = recorder(); fn(r.g); if (r.miss.size) console.log('写せない物', [...r.miss].join()); return r.get() };
// rig.person は全身を1度に描くので、ほしい関節だけを原点に置き、残りは遠くへ飛ばして捨てる
const A0 = { p: [[far, 0], [far, 0], [far, 0]], kind: 'none', rot: 0, a: 0 };
const drop = s => s.replace(/<path [^>]*\/>/g, q => { const t = /matrix\(([^)]*)\)/.exec(q), n = t ? t[1].split(' ').map(Number) : null; if (n && (Math.abs(n[4]) > 3e4 || Math.abs(n[5]) > 3e4)) return ''; const mv = /d="M(-?[\d.]+)/.exec(q); return mv && Math.abs(+mv[1]) > 3e4 ? '' : q });
const base = { hip: [far, 0], lean: 0, neck: [far, 0], head: 0, t: .5, gaze: 0 };
function person(who, spec, pose, layer) { return drop(cut(g => paintPerson(g, who, { ...base, arms: [A0, A0], legs: [A0, A0], ...pose }, layer, spec))) }
const out = {};
export const MOODS = ['', 'plain', 'happy', 'sad', 'surprised', 'sleepy', 'worried', 'curious', 'relaxed', 'afraid'];
export const HANDS = ['loose', 'open', 'support', 'grip', 'fist'];
function make(key, who, spec) {
  const P = {}, near = (p) => person(who, spec, p, 'front');
  for (const m of MOODS) P['h_' + (m || 'talk')] = person(who, spec, { neck: [0, 0], mood: m || undefined }, 'back');
  P.body = person(who, spec, { hip: [0, 0] }, 'back');
  const leg = (i, tag) => { // もも・すね・足に分ける
    const P2 = { p: [[0, 0], [0, L.thigh], [0, L.thigh + L.shin]], a: 0 }, all = person(who, spec, { legs: i ? [A0, P2] : [P2, A0] }, 'back').match(/<path [^>]*\/>/g);
    const y = q => { const t = /matrix\(([^)]*)\)/.exec(q); return t ? +t[1].split(' ')[5] : 0 }; P['th' + tag] = all.filter(q => y(q) < 1).join(''); P['sh' + tag] = shift(all.filter(q => y(q) >= 1 && y(q) < L.thigh + L.shin - 1).join(''), L.thigh); P['ft' + tag] = shift(all.filter(q => y(q) >= L.thigh + L.shin - 1).join(''), L.thigh + L.shin) };
  leg(0, 'F'); leg(1, 'N');
  const arm = (i, tag) => { for (const k of HANDS) { const a = { p: [[0, 0], [0, L.upper], [0, L.upper + L.fore]], kind: k, rot: PI / 2 }, all = (i ? person(who, spec, { arms: [A0, a] }, 'front') : person(who, spec, { arms: [a, A0] }, 'back')).match(/<path [^>]*\/>/g); const y = q => { const t = /matrix\(([^)]*)\)/.exec(q); return t ? +t[1].split(' ')[5] : 0 }; P['ua' + tag] = all.filter(q => y(q) < 3).join(''); P['fa' + tag] = shift(all.filter(q => y(q) >= 3 && y(q) < L.upper + L.fore - 1).concat(all.filter(q => y(q) >= L.upper + L.fore - 1 && !/^<path d="M-?\d.*C|z/.test('') && !isHand(q))).join(''), L.upper); P['hd' + tag + '_' + k] = shift(all.filter(q => y(q) >= L.upper + L.fore - 1 && isHand(q)).join(''), L.upper + L.fore) } };
  arm(0, 'F'); arm(1, 'N'); out[key] = P }
const isHand = q => { const t = /matrix\(([^)]*)\)/.exec(q)[1].split(' ').map(Number); return Math.abs(t[1]) > .5 }; // 手は回して描く、そで口はそのまま
function shift(s, dy) { return s.replace(/matrix\(([^)]*)\)/g, (_, a) => { const n = a.split(' ').map(Number); n[5] = +(n[5] - dy).toFixed(1); return `matrix(${n.join(' ')})` }) }
make('i', 'i'); make('she', 'she'); make('he', 'he'); make('you', 'you');
make('boy', 'he', profile('a little boy', 0)); make('girl', 'she', profile('a little girl', 1)); make('mom', 'she', profile('my mother', 0)); make('man', 'he', profile('a shopkeeper man', 1)); make('teacher', 'she', profile('the teacher woman', 1)); make('worker', 'he', profile('the builder man', 0));
export const PART = out;
export const SIZE = { boy: .84 };
const cache = {}; export const item = (e, d = 100, t = .8) => cache[e + t] ??= cut(g => { if (!sketch(g, e, 0, 0, d, t)) throw '絵がない ' + e });
if (process.argv[1].endsWith('parts.mjs')) { let n = 0; for (const k in out) for (const p in out[k]) n += out[k][p].length; console.log(Object.keys(out).length, '人', (n / 1024 | 0) + 'KB'); for (const p in out.i) console.log(p, out.i[p].length) }
