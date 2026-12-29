import path from 'node:path'; import { pathToFileURL } from 'node:url';
export const THREE = await import(pathToFileURL(path.join(process.env.GT_DIR, 'node_modules/three/build/three.module.js')).href);
const HF = 40; export const r = (v, n = 4) => +v.toFixed(n), V = a => new THREE.Vector3(...a), ease = k => k * k * (3 - 2 * k);
// [秒, 位置, 見る所, 横の広さ(度)] を、なめらかにつなぐ
export function bake(keys, { fps = 60, lin = 0 } = {}) {
  const n = Math.max(1, Math.round(keys.at(-1)[0] * fps) + 1), p = [], q = [], f = [], c = new THREE.PerspectiveCamera(), pos = keys.map(k => V(k[1])), look = keys.map(k => V(k[2]));
  const cr = (A, i, t) => { const a = A[Math.max(0, i - 1)], b = A[i], d = A[Math.min(A.length - 1, i + 1)], e = A[Math.min(A.length - 1, i + 2)]; return new THREE.Vector3(...['x', 'y', 'z'].map(k => .5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t * t + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t * t * t))); };
  for (let i = 0; i < n; i++) { const t = i / fps; let j = 0; while (j < keys.length - 2 && t > keys[j + 1][0]) j++; const a = keys[j], b = keys[Math.min(j + 1, keys.length - 1)], u = b === a ? 0 : Math.min(1, (t - a[0]) / (b[0] - a[0])), k = keys.length === 2 && !lin ? ease(u) : u;
    c.position.copy(cr(pos, j, k)); c.lookAt(cr(look, j, k)); p.push(...c.position.toArray().map(v => r(v))); q.push(...c.quaternion.toArray().map(v => r(v, 5))); f.push(r((a[3] || HF) + ((b[3] || HF) - (a[3] || HF)) * ease(u), 2)); }
  return { n, p, q, f };
}
export const swing = (n, T, fn) => bake(Array.from({ length: n + 1 }, (_, i) => [T * i / n, ...fn(i / n)]), { lin: 1 });
