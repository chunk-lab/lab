// 前もって測った値(建物・置き物の大きさ、噴水・池・岸の高さ、バスの走れる長さ など)。作り方: tools/gen_premeas.mjs
//   町では、ここにある数字を当てるだけ(読み込みのたびに測らない)。
//   鍵には、モデルの版(versions.json の印)を入れる。モデルを差し替えると鍵が変わり、表にない鍵だけ、その場で測る(window.__pmLive に記録)。
//   表を作るとき(?premeas=1)は、全部その場で測って window.__pmRec に集める。
import * as THREE from 'three';
import PM from './premeas.json';
const REC = (() => { try { return /[?&]premeas=1/.test(location.search); } catch (e) { return false; } })();
const rec = {}, live = [];
try { window.__pmRec = REC ? rec : null; window.__pmLive = live; } catch (e) { }
const r4 = v => (typeof v === 'number' ? Math.round(v * 1e4) / 1e4 : Array.isArray(v) ? v.map(r4) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, r4(x)])) : v);
export function pm(key, fn) {
  if (!REC && Object.prototype.hasOwnProperty.call(PM, key)) return PM[key];
  const v = r4(fn()); if (REC) rec[key] = v; else live.push(key); return v;
}
// 外形の箱(Box3)。obj はまだ町に置く前(原点)の形で呼ぶこと
export function pmBox(key, obj) {
  const r = pm(key, () => { obj.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(obj); return [b.min.toArray(), b.max.toArray()]; });
  return new THREE.Box3(new THREE.Vector3(...r[0]), new THREE.Vector3(...r[1]));
}
// 時間をかけて少しずつ測るもの用: 表にあればその値(なければ undefined)。測り終えたら pmPut で記録する
export const pmGet = key => (!REC && Object.prototype.hasOwnProperty.call(PM, key) ? PM[key] : undefined);
export const pmPut = (key, v) => { if (REC) rec[key] = r4(v); else live.push(key); };
