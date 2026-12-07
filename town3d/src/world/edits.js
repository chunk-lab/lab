// 運営の配置モード: 町に置いた物を登録しておき、動かす・回す・大きさ・消すを当てる
// 変更は「元の位置からの差」として端末に保存(town:edits)。新しく置いた物は town:placed。
// 本番に組みこむときは layout.js の BASE_EDITS / BASE_PLACED に書き出しを貼る
import * as THREE from 'three';
import { BASE_EDITS, BASE_PLACED } from './layout.js';
import { applyCol } from './recol.js';

const LS_E = 'town:edits', LS_P = 'town:placed';
const rd = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } };
export const EDITS = { ...BASE_EDITS, ...rd(LS_E, {}) };
export const PLACED = rd(LS_P, null) ?? BASE_PLACED.map(p => ({ ...p }));
export const saveEdits = () => { try { localStorage.setItem(LS_E, JSON.stringify(EDITS)); localStorage.setItem(LS_P, JSON.stringify(PLACED)); } catch (e) { } };

export const REG = new Map();   // key → item
const T = new THREE.Matrix4(), R = new THREE.Matrix4(), S = new THREE.Matrix4(), B = new THREE.Matrix4();
const E = new THREE.Euler();
// 物の色: 自分の色 > (ロック中なら、ロックした時の色) > 種類の色
const colOf = it => it.col || (it.lock ? it.lcol : it.kcol) || null;
// 位置(x, 高さy, z)・横の向きry・前後のかたむきrx・左右のかたむきrz・大きさs。足もとの真ん中を中心に回す
const xf = it => new THREE.Matrix4().makeTranslation(it.x, it.y || 0, it.z).multiply(R.makeRotationFromEuler(E.set(it.rx || 0, it.ry, it.rz || 0, 'YXZ'))).multiply(S.makeScale(it.s, it.s, it.s)).multiply(B.makeTranslation(-it.x0, 0, -it.z0));

let world = null;   // { colliders, interact }: 動かした物といっしょに、当たり判定と「調べる」場所もずらす
export function setWorld(w) { world = w; for (const it of REG.values()) if (it.edited) follow(it); }

function item(key, label, x0, z0, rad) {
  let it = REG.get(key);
  if (!it) {
    const kind = key.startsWith('new:') ? null : key.split('@')[0];
    it = { key, label, kind, x0, z0, x: x0, z: z0, y: 0, ry: 0, rx: 0, rz: 0, s: 1, col: null, kcol: kind ? EDITS['#kind:' + kind]?.col || null : null, del: false, rad: rad || 1, parts: [], edited: false };
    const e = EDITS[key]; if (e) { Object.assign(it, e); it.edited = true; }
    REG.set(key, it);
  } else if (rad) it.rad = Math.max(it.rad, rad);
  return it;
}
// 1つにまとまった物(Group)
export function regObj(key, label, obj, x0, z0, rad) {
  const it = item(key, label, x0, z0, rad); obj.userData.regKey = key;
  let orig = null;
  const apply = () => { if (!orig) { obj.updateMatrix(); orig = obj.matrix.clone(); obj.matrixAutoUpdate = false; } obj.matrix.copy(xf(it).multiply(orig)); obj.visible = !it.del; obj.updateMatrixWorld(true); applyCol(obj, colOf(it)); };
  it.parts.push({ apply, hit: obj }); if (it.edited || colOf(it)) { apply(); if (it.edited) follow(it); }
  return it;
}
// まとめて描いている物(InstancedMesh)の i 番
export function regInst(key, label, im, i, x0, z0, rad) {
  const it = item(key, label, x0, z0, rad); (im.userData.regKeys || (im.userData.regKeys = []))[i] = key;
  const orig = new THREE.Matrix4(); im.getMatrixAt(i, orig);
  const zero = new THREE.Matrix4().makeScale(0, 0, 0);
  const part = { hit: im, im };
  // 色を変えた物は、まとめ描きから切り離して1つだけの形にする(同じ形のほかの物の色を変えないため)
  part.apply = () => {
    if ((it.col || it.lock) && !part.mesh) {   // ロック中も切り離す(種類の色を変えても、この物は変わらない)
      const mm = new THREE.Mesh(im.geometry, im.material); mm.matrixAutoUpdate = false; mm.castShadow = im.castShadow; mm.receiveShadow = im.receiveShadow; mm.userData.regKey = key;
      im.parent.add(mm); part.mesh = mm; part.hit = mm;
    }
    if (part.mesh) { im.setMatrixAt(i, zero); part.mesh.matrix.copy(xf(it).multiply(orig)); part.mesh.matrixWorldNeedsUpdate = true; part.mesh.visible = !it.del; applyCol(part.mesh, colOf(it)); }
    else im.setMatrixAt(i, it.del ? zero : xf(it).multiply(orig));
    im.instanceMatrix.needsUpdate = true; im.computeBoundingSphere();
  };
  const apply = part.apply;
  if (it.kcol && !im.userData.kcolOn) { applyCol(im, it.kcol); im.userData.kcolOn = true; }   // 種類の色は、まとめ描きのまま1つの材質で
  it.parts.push(part); if (it.edited) { apply(); follow(it); }
  return it;
}
export const keyOf = (name, x, z) => name + '@' + x.toFixed(1) + ',' + z.toFixed(1);

// 当たり判定・調べる場所: はじめて動かしたとき、元の位置の近くにある物をこの物の持ち物にする(元の形をおぼえて、毎回そこから計算)
function follow(it) {
  if (!world) return;
  if (!it.own) {
    it.own = [];
    const near = (x, z, f = 0.75) => Math.hypot(x - it.x0, z - it.z0) < it.rad * f;
    for (const c of world.colliders) { if (c._own) continue; const cx = c.cx ?? (c.x0 + c.x1) / 2, cz = c.cz ?? (c.z0 + c.z1) / 2; if (near(cx, cz)) { c._own = it.key; it.own.push({ c, o: { ...c } }); } }
    for (const c of world.interact) { if (c._own || c.x == null) continue; if (near(c.x, c.z, 1.4)) { c._own = it.key; it.own.push({ c, o: { ...c, seat: c.seat && { ...c.seat } } }); } }
  }
  const M = xf(it), v = new THREE.Vector3();
  for (const { c, o } of it.own) {
    if (o.cx != null) { v.set(o.cx, 0, o.cz).applyMatrix4(M); c.cx = it.del ? 1e5 : v.x; c.cz = v.z; if (o.r != null) c.r = o.r * it.s; }
    else if (o.x0 != null) { const hx = (o.x1 - o.x0) / 2 * it.s, hz = (o.z1 - o.z0) / 2 * it.s, sw = Math.abs(Math.sin(it.ry)) > 0.7; v.set((o.x0 + o.x1) / 2, 0, (o.z0 + o.z1) / 2).applyMatrix4(M);
      const ax = sw ? hz : hx, az = sw ? hx : hz; c.x0 = v.x - ax + (it.del ? 1e5 : 0); c.x1 = v.x + ax + (it.del ? 1e5 : 0); c.z0 = v.z - az; c.z1 = v.z + az; }
    else if (o.x != null) { v.set(o.x, 0, o.z).applyMatrix4(M); c.x = it.del ? 1e5 : v.x; c.z = v.z; if (o.ry != null) c.ry = o.ry + it.ry; }
    if (o.seat) { v.set(o.seat.x, 0, o.seat.z).applyMatrix4(M); Object.assign(c.seat, { x: v.x, z: v.z, ry: (o.seat.ry || 0) + it.ry }); }
  }
}
// 配置モードから: 位置などを変えて、見た目・当たり判定に当て、保存
export function setItem(it, ch) {
  Object.assign(it, ch); it.edited = true;
  for (const p of it.parts) p.apply(); follow(it);
  if (it.key.startsWith('new:')) { const p = PLACED.find(q => 'new:' + q.id === it.key); if (p) { if (it.del) PLACED.splice(PLACED.indexOf(p), 1); else Object.assign(p, { x: it.x, z: it.z, y: it.y, ry: it.ry, rx: it.rx, rz: it.rz, s: it.s, col: it.col, lock: !!it.lock, lcol: it.lcol || null }); } }
  else EDITS[it.key] = { x: it.x, z: it.z, y: it.y, ry: it.ry, rx: it.rx, rz: it.rz, s: it.s, col: it.col, del: it.del, ...(it.lock ? { lock: true, lcol: it.lcol || null } : {}) };
  saveEdits();
}
// 元にもどす(すべて)
export function resetAll() { try { localStorage.removeItem(LS_E); localStorage.removeItem(LS_P); } catch (e) { } }
export const exportText = () => JSON.stringify({ edits: Object.fromEntries(Object.entries(EDITS)), placed: PLACED });
// 光線が当たった物 → 登録した物
export function itemOfHit(h) {
  if (h.object.isInstancedMesh && h.instanceId != null) { const k = h.object.userData.regKeys?.[h.instanceId]; if (k) return REG.get(k); }
  for (let o = h.object; o; o = o.parent) if (o.userData.regKey) return REG.get(o.userData.regKey);
  return null;
}
export const hitTargets = () => { const s = new Set(); for (const it of REG.values()) if (!it.del) for (const p of it.parts) s.add(p.hit); return [...s]; };
// 地面にフィット用: 今の形での一番下の高さ(世界の座標)
export function lowestY(it) {
  let mn = Infinity; const v = new THREE.Vector3(), M = new THREE.Matrix4(), b = new THREE.Box3();
  for (const p of it.parts) {
    const o = p.hit;
    if (o.isInstancedMesh) {   // まとめ描きのまま: その番の形だけ
      const i = (o.userData.regKeys || []).indexOf(it.key); if (i < 0) continue;
      o.getMatrixAt(i, M); M.premultiply(o.matrixWorld); const pos = o.geometry.attributes.position;
      for (let k = 0; k < pos.count; k += 3) { v.fromBufferAttribute(pos, k).applyMatrix4(M); if (v.y < mn) mn = v.y; }
    } else { o.updateMatrixWorld(true); b.setFromObject(o, true); if (!b.isEmpty() && b.min.y < mn) mn = b.min.y; }
  }
  return mn;
}

// 同じ種類に全部: 種類の色(まとめ描きは分けずに、元の材質1つを入れかえる)。一つずつの色は消して、種類の色にそろえる
export function setKindCol(kind, col) {
  if (col) EDITS['#kind:' + kind] = { col }; else delete EDITS['#kind:' + kind];
  const ims = new Set();
  for (const it of REG.values()) {
    if ((it.kind || it.newKind) !== kind || it.lock) continue;   // ロック中は変えない
    it.kcol = col; if (it.col) { it.col = null; if (it.key.startsWith('new:')) { const p = PLACED.find(q => 'new:' + q.id === it.key); if (p) p.col = null; } else if (EDITS[it.key]) EDITS[it.key].col = null; }
    for (const p of it.parts) { if (p.im) ims.add(p.im); p.apply(); }
  }
  for (const im of ims) if (im) { applyCol(im, col); im.userData.kcolOn = !!col; }
  saveEdits();
}
// 本番に保存: GitHub の layout.json を直接書きかえる(運営の端末に入れた鍵で)。公開の流れで全員の町に反映される
const GH = { repo: 'chunk-lab/lab', branch: 'polish', path: 'town3d/src/world/layout.json' };
const same = (a, b) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);
const clean = p => { const { _b, ...q } = p; return q; };
// 端末で変えた分だけ(本番の元と違うもの)
function localChanges(onlyKey) {
  const e = {}, put = [], gone = [];
  for (const [k, v] of Object.entries(EDITS)) if (!same(v, BASE_EDITS[k])) e[k] = v;
  for (const k of Object.keys(BASE_EDITS)) if (!(k in EDITS)) e[k] = null;   // 本番にあって消えた
  for (const p of PLACED) { const b = BASE_PLACED.find(q => q.id === p.id); if (!b || !same(clean(p), clean(b))) put.push(clean(p)); }
  for (const b of BASE_PLACED) if (!PLACED.find(q => q.id === b.id)) gone.push(b.id);
  if (!onlyKey) return { e, put, gone };
  const it = REG.get(onlyKey), kk = it && (it.kind || it.newKind) ? '#kind:' + (it.kind || it.newKind) : null, id = onlyKey.startsWith('new:') ? onlyKey.slice(4) : null;
  return { e: Object.fromEntries(Object.entries(e).filter(([k]) => k === onlyKey || k === kk)), put: put.filter(p => p.id === id), gone: gone.filter(g => g === id) };
}
export const ghToken = { get: () => { try { return localStorage.getItem('town:ghToken') || ''; } catch (e) { return ''; } }, set: t => { try { t ? localStorage.setItem('town:ghToken', t) : localStorage.removeItem('town:ghToken'); } catch (e) { } } };
export async function saveToProd(onlyKey) {
  const tok = ghToken.get(); if (!tok) throw new Error('no-token');
  const ch = localChanges(onlyKey);
  if (!Object.keys(ch.e).length && !ch.put.length && !ch.gone.length) return { n: 0 };
  const H = { Authorization: 'Bearer ' + tok, Accept: 'application/vnd.github+json' };
  const url = `https://api.github.com/repos/${GH.repo}/contents/${GH.path}`;
  for (let tries = 0; tries < 3; tries++) {
    const r = await fetch(url + '?ref=' + GH.branch, { headers: H, cache: 'no-store' }); if (!r.ok) throw new Error('read ' + r.status);
    const j = await r.json(), cur = JSON.parse(decodeURIComponent(escape(atob(j.content.replace(/\n/g, ''))))), ed = { ...(cur.edits || {}) };
    for (const [k, v] of Object.entries(ch.e)) { if (v == null) delete ed[k]; else ed[k] = v; }
    let pl = (cur.placed || []).filter(p => !ch.gone.includes(p.id));
    for (const p of ch.put) { const i = pl.findIndex(q => q.id === p.id); if (i >= 0) pl[i] = p; else pl.push(p); }
    const body = JSON.stringify({ edits: ed, placed: pl }, null, 1) + '\n';
    const w = await fetch(url, { method: 'PUT', headers: H, body: JSON.stringify({ message: '配置モードから本番に保存' + (onlyKey ? '(1つ)' : '(全部)'), content: btoa(unescape(encodeURIComponent(body))), sha: j.sha, branch: GH.branch }) });
    if (w.ok) return { n: Object.keys(ch.e).length + ch.put.length + ch.gone.length };
    if (w.status !== 409) throw new Error('write ' + w.status);   // 409=ほかの保存とぶつかった → 読み直してもう一度
  }
  throw new Error('conflict');
}
