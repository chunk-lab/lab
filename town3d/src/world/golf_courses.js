// ゴルフ場のコースのデータ。1ホールずつ「ティーを原点・打つ向きを +z・右を +x(打つ人から見て)」で書き、
// layoutCourse() がホールを森で区切った区画に並べて、町のゴルフ(sport.js)と places.js が使う形にする。
//   ホールの形: path=ティー→(曲がり角)→グリーンの中心 / fw=フェアウェイの半分の幅 / rough=フェアウェイの外のラフの幅(その外は森)
//   gr=グリーンの半径 / bunkers=[x,z,横半径,縦半径,回転(度)] / water: e=だ円 [x,z,rx,rz,回転] ・ river=[点の列] と w(幅) / forest=フェアウェイの中に置く林(多角形)
//   毎回同じなので、遊ぶときにその場でコースを作らない(データを並べるだけ)

const H = (par, path, o = {}) => ({ par, path, fw: 11, rough: 9, gr: 8, bunkers: [], water: [], forest: [], ...o });

// 看板コース(ほしみやゴルフ倶楽部): 18ホールそれぞれに特徴。パー72
export const SIGNATURE = {
  id: 'hoshimiya', name: 'ほしみやゴルフ倶楽部',
  holes: [
    H(4, [[0, 0], [0, 70], [8, 112]], { fw: 12, bunkers: [[-11, 68, 3, 6, 0], [13, 75, 3, 5, 0], [14, 108, 3, 2, 30], [-2, 120, 3, 2, -20]] }),   // 1 ゆるく右へ。広めの1番
    H(3, [[0, 0], [0, 56]], { gr: 6.5, water: [{ e: [0, 52, 14, 14, 0] }], bunkers: [] }),   // 2 池にうかぶ島のグリーン
    H(5, [[0, 0], [0, 60], [-14, 100], [0, 140], [6, 166]], { fw: 9, rough: 5, water: [{ river: [[-45, 114], [45, 110]], w: 6 }], bunkers: [[9, 58, 3, 5, 0], [-22, 98, 3, 5, 0], [-4, 162, 3, 2, 0], [14, 170, 3, 2, 30]] }),   // 3 森をぬうS字。途中に小川
    H(4, [[0, 0], [0, 104]], { fw: 13, gr: 7, bunkers: [[-5, 60, 1.8, 1.8, 0], [5, 72, 1.8, 1.8, 0], [0, 84, 1.8, 1.8, 0], [-9, 96, 2.2, 2.2, 0], [9, 96, 2.2, 2.2, 0], [-11, 106, 2, 2, 0], [11, 107, 2, 2, 0], [0, 115, 4, 1.8, 0]] }),   // 4 小さなつぼバンカーだらけ
    H(4, [[0, 0], [0, 70], [-6, 124]], { water: [{ e: [-28, 70, 12, 55, 0] }, { e: [-18, 124, 6, 9, 0] }], bunkers: [[12, 70, 3, 5, 0], [9, 122, 3, 2, 0]] }),   // 5 左ずっと湖。グリーンの左も池
    H(3, [[0, 0], [0, 45]], { gr: 6, rough: 5, bunkers: [[-8, 44, 2.5, 2, 0], [8, 44, 2.5, 2, 0], [0, 53, 3.5, 1.6, 0], [0, 36, 3, 1.4, 0]] }),   // 6 森の中の小さなグリーン。まわりはバンカー
    H(4, [[0, 0], [0, 75], [-48, 86]], { fw: 11, forest: [[[-7, 30], [-42, 34], [-42, 72], [-8, 70]]], bunkers: [[13, 80, 3, 6, 0], [-50, 95, 3, 2, 0], [-54, 77, 3, 2, 0]] }),   // 7 直角に左へ。角は林(近道すると木)
    H(5, [[0, 0], [0, 80], [10, 150], [10, 172]], { fw: 12, water: [{ e: [10, 150, 16, 7, 0] }], bunkers: [[-10, 82, 3, 6, 0], [19, 174, 3, 2, 0], [0, 181, 3, 2, 0]] }),   // 8 グリーン手前に池。2打で狙うか刻むか
    H(4, [[0, 0], [0, 130]], { fw: 12, bunkers: [[-8, 86, 6, 1.6, 0], [8, 89, 6, 1.6, 0], [-10, 126, 3, 2, 0], [10, 128, 3, 2, 0]] }),   // 9 横に並ぶクロスバンカー
    H(4, [[0, 0], [0, 110]], { fw: 13, water: [{ river: [[-38, 52], [38, 86]], w: 7 }], bunkers: [[10, 106, 3, 2, 0], [-9, 112, 3, 2, 0]] }),   // 10 川がななめに横切る
    H(3, [[0, 0], [0, 60]], { water: [{ e: [0, 32, 18, 10, 0] }], bunkers: [[-6, 70, 4, 1.8, 0], [7, 69, 3, 1.8, 0]] }),   // 11 池越え
    H(5, [[0, 0], [0, 55], [0, 120], [6, 162]], { fw: 16, forest: [[[-5, 70], [5, 70], [6, 102], [-6, 102]]], bunkers: [[-16, 60, 3, 5, 0], [17, 125, 3, 5, 0], [6, 172, 3.5, 2, 0]] }),   // 12 真ん中に林。左右どちらのルートか
    H(4, [[0, 0], [0, 96]], { fw: 12, water: [{ e: [17, 66, 8, 26, 0] }, { e: [14, 96, 6, 8, 0] }], bunkers: [[-10, 95, 3, 2, 0]] }),   // 13 短いけど右は水
    H(4, [[0, 0], [0, 122]], { fw: 8, rough: 4, bunkers: [[-6, 116, 2.5, 2, 0], [6, 118, 2.5, 2, 0]] }),   // 14 木にはさまれた細い一本道
    H(4, [[0, 0], [0, 110]], { fw: 10, bunkers: [[-16, 62, 8, 46, 0], [0, 40, 14, 4, 0], [9, 108, 3, 2, 0]] }),   // 15 左は砂丘のような大バンカー
    H(5, [[0, 0], [0, 90], [-8, 176]], { fw: 13, water: [{ e: [23, 86, 10, 30, 0] }, { river: [[-42, 150], [42, 153]], w: 5 }], bunkers: [[-15, 92, 3, 5, 0], [-16, 180, 3, 2, 0]] }),   // 16 右に湖・グリーン手前に小川
    H(3, [[0, 0], [0, 52]], { gr: 7, water: [{ e: [-12, 52, 6, 11, 0] }, { e: [12, 52, 6, 11, 0] }, { e: [0, 65, 15, 5, 0] }] }),   // 17 三方を水にかこまれたグリーン
    H(4, [[0, 0], [0, 80], [8, 136]], { fw: 12, water: [{ e: [25, 92, 10, 52, 0] }, { e: [10, 123, 10, 3.5, 0] }], bunkers: [[-12, 80, 3, 6, 0], [-6, 137, 3, 2, 0], [17, 141, 3, 2, 0]] }),   // 18 右は湖・グリーンの前も池
  ],
};

// ---- 計算(データを並べるだけ。乱数は、木の並びのゆらぎを決まった種で作るだけ) ----
const rnd = seed => { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };
export function segDist(x, z, a, b) { const dx = b[0] - a[0], dz = b[1] - a[1], L2 = dx * dx + dz * dz; let t = L2 ? ((x - a[0]) * dx + (z - a[1]) * dz) / L2 : 0; t = Math.max(0, Math.min(1, t)); return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t); }
export function inEll(x, z, [cx, cz, rx, rz, rot], pad = 0) { const c = Math.cos(rot), s = Math.sin(rot), dx = x - cx, dz = z - cz, u = dx * c - dz * s, v = dx * s + dz * c; return (u / (rx + pad)) ** 2 + (v / (rz + pad)) ** 2 < 1; }
export function inPoly(x, z, P) { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, zi] = P[i], [xj, zj] = P[j]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c; } return c; }
export function inWater(x, z, W, pad = 0) {
  for (const w of W) {
    if (w.e && inEll(x, z, w.e, pad)) return true;
    if (w.river) for (let i = 0; i < w.river.length - 1; i++) if (segDist(x, z, w.river[i], w.river[i + 1]) < w.w / 2 + pad) return true;
  }
  return false;
}

// ホールを区画に並べる(1列に6ホール・3列)。区画のあいだは森。返す座標は「コースの中の座標」(places.js が町から遠い所へずらす)
export function layoutCourse(def, seed = 7) {
  const R = rnd(seed), holes = [], bunkers = [], water = [], fair = [], tees = [], forests = [], trees = [], zones = [];
  const MARGIN = 16, PER_ROW = 6;
  let zRow = 0, rowLen = 0, xCur = 0;
  def.holes.forEach((h, n) => {
    if (n % PER_ROW === 0) { zRow += n ? rowLen + 2 * MARGIN : 0; rowLen = 0; xCur = 0; }
    const ext = h.fw + h.rough + 6;
    const xs = h.path.map(p => p[0]), zs = h.path.map(p => p[1]);
    const right = Math.max(...xs, ...h.bunkers.map(b => b[0] + b[2]), ...h.water.map(w => w.e ? w.e[0] + w.e[2] : 0)) + ext, left = Math.min(...xs, ...h.bunkers.map(b => b[0] - b[2]), ...h.water.map(w => w.e ? w.e[0] - w.e[2] : 0)) - ext;
    const len = Math.max(...zs) + h.gr + 16; rowLen = Math.max(rowLen, len + 10);
    // 打つ人の右(+x)は、コースの中では -x(打つ向きが +z なので)。区画の左端に、ホールの右端を合わせる
    const ox = xCur + MARGIN + right, oz = zRow + 10; xCur = ox - left + MARGIN;
    const W = ([x, z]) => [ox - x, oz + z];
    const pts = h.path.map(W), T = pts[0], G = pts[pts.length - 1];
    const segs = [];
    if (h.par === 3) { const a = pts[pts.length - 2], L = Math.hypot(G[0] - a[0], G[1] - a[1]); segs.push([[G[0] - (G[0] - a[0]) / L * 18, G[1] - (G[1] - a[1]) / L * 18], G, 6]); }
    else { let first = true; for (let i = 0; i < pts.length - 1; i++) { let a = pts[i]; const b = pts[i + 1]; if (first) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]); a = [a[0] + (b[0] - a[0]) / L * 24, a[1] + (b[1] - a[1]) / L * 24]; first = false; } segs.push([a, b, h.fw]); } }
    fair.push(...segs); tees.push(T);
    for (const b of h.bunkers) bunkers.push([ox - b[0], oz + b[1], b[2], b[3], -(b[4] || 0) * Math.PI / 180]);
    const myW = h.water.map(w => w.e ? { e: [ox - w.e[0], oz + w.e[1], w.e[2], w.e[3], -(w.e[4] || 0) * Math.PI / 180] } : { river: w.river.map(W), w: w.w });
    water.push(...myW);
    const myF = h.forest.map(P => P.map(W)); forests.push(...myF);
    const box = { x0: ox - right, x1: ox - left, z0: oz - 10, z1: oz + len };
    zones.push(box);
    holes.push({ no: n + 1, par: h.par, tee: T, goal: G, pts, corner: pts.length > 2 ? pts[pts.length - 2] : null, way: pts.length > 2 ? pts.slice(1, -1) : null, fw: h.fw, gr: h.gr, box });
    // 木: 遊ぶ所(フェアウェイ+ラフ・グリーン・ティーのまわり)の外を、ふちから14mの帯だけ木でうめる(その外は森の床の色)。フェアウェイの中の林は全部うめる
    const play = (x, z) => {
      for (const [a, b] of segs) if (segDist(x, z, a, b) < h.fw + h.rough) return true;
      for (let i = 0; i < pts.length - 1; i++) if (segDist(x, z, pts[i], pts[i + 1]) < Math.min(h.fw + h.rough, 9)) return true;   // ティーからフェアウェイまでの道
      if (Math.hypot(x - G[0], z - G[1]) < h.gr + 11) return true;
      if (Math.hypot(x - T[0], z - T[1]) < 8) return true;
      if (Math.abs(x - T[0]) < 11 && z < T[1] + 4 && z > T[1] - 34) return true;   // ティーのうしろ(打つ前のカメラが木にうもれないように)
      for (const e of h.bunkers) if (inEll(ox - x, z - oz, [e[0], e[1], e[2], e[3], 0], 1.5)) return true;
      if (inWater(x, z, myW, 2)) return true;
      return false;
    };
    const near = (x, z) => { for (const [a, b] of segs) if (segDist(x, z, a, b) < h.fw + h.rough + 14) return true; return Math.hypot(x - G[0], z - G[1]) < h.gr + 25 || Math.hypot(x - T[0], z - T[1]) < 22; };
    for (let x = box.x0 - MARGIN; x <= box.x1 + MARGIN; x += 5.2) for (let z = box.z0 - MARGIN; z <= box.z1 + MARGIN; z += 5.2) {
      const tx = x + (R() - 0.5) * 3.6, tz = z + (R() - 0.5) * 3.6, inF = myF.some(P => inPoly(tx, tz, P));
      if (inF ? inWater(tx, tz, myW, 1) : (play(tx, tz) || !near(tx, tz))) continue;
      trees.push([tx, tz, 2 + R() * 1.1, 3.4 + R() * 2.2, R()]);
    }
  });
  { const t1 = holes[0].tee, cx = t1[0] + 22, cz = t1[1] - 16; for (let i = trees.length - 1; i >= 0; i--) if (Math.hypot(trees[i][0] - cx - 8, trees[i][1] - cz) < 24) trees.splice(i, 1); }   // クラブハウスのまわりは広場
  // コース全体の外枠と、クラブハウス(1番ティーの左うしろ)
  const x0 = Math.min(...zones.map(b => b.x0)) - MARGIN * 2, x1 = Math.max(...zones.map(b => b.x1)) + MARGIN * 2, z0 = Math.min(...zones.map(b => b.z0)) - MARGIN * 3, z1 = Math.max(...zones.map(b => b.z1)) + MARGIN * 2;
  const t1 = holes[0].tee, club = [t1[0] + 22, t1[1] - 16];
  return { name: def.name, holes, bunkers, water, fair, tees, forests, trees, zones, bounds: { x0, x1, z0, z1 }, club };
}

// ================= コースを自動で作る(tools/gen_courses.mjs で、まえもって作って選んだ30コースをデータにする) =================
// 種(seed)が同じなら、いつも同じコース。遊ぶときは選んだコースのデータを並べるだけ
const DEG = 180 / Math.PI;
function walk(P, d) {   // 道すじ P の上で、ティーから d m の点と向き
  let acc = 0;
  for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (acc + L >= d || i === P.length - 2) { const t = Math.max(0, Math.min(1, (d - acc) / L)), dx = (b[0] - a[0]) / L, dz = (b[1] - a[1]) / L; return { p: [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], dir: [dx, dz] }; } acc += L; }
}
const plen = P => P.reduce((a, p, i) => i ? a + Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]) : 0, 0);
const sideOf = (A, off) => [A.p[0] + A.dir[1] * off, A.p[1] - A.dir[0] * off];   // 打つ人の右(+)・左(-)
const angOf = A => Math.atan2(A.dir[0], A.dir[1]) * DEG;
const NAME_A = ['かえで', 'しらかば', 'ほたる', 'こもれび', 'すずかぜ', 'あおば', 'もみじ', 'さくら', 'かすみ', 'ゆうひ', 'ほしぞら', 'わかば', 'こだま', 'しずく', 'つきみ', 'あけぼの', 'みずべ', 'そよかぜ', 'いずみ', 'ひばり', 'やまびこ', 'せせらぎ', 'なぎさ', 'みどり'];
const NAME_B = { forest: ['の森コース', '高原コース', 'ウッズ'], lake: ['レイクス', '湖畔コース', 'の池コース'], links: ['リンクス', 'の丘コース', 'デューンズ'], river: ['リバーサイド', 'の川コース', '渓谷コース'], mixed: ['カントリー', 'ヒルズ', 'ガーデン'] };
export const THEMES = ['forest', 'lake', 'links', 'river', 'mixed'];
export const THEME_JA = { forest: '森', lake: '池・湖', links: 'バンカー', river: '川', mixed: 'いろいろ' };
const CODE_CH = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export const courseCode = seed => { let s = (seed * 2654435761) >>> 0, o = ''; for (let i = 0; i < 4; i++) { o += CODE_CH[s % 32]; s = Math.floor(s / 32); } return o; };

function genHole(R, par, theme) {
  const pick = a => a[Math.floor(R() * a.length)], rr = (a, b) => a + R() * (b - a), sgn = () => (R() < 0.5 ? -1 : 1);
  const W = { forest: { fw: [8.5, 11.5], rough: [3.5, 6] }, lake: { fw: [11, 14], rough: [6, 9] }, links: { fw: [12, 15], rough: [7, 10] }, river: { fw: [10, 13], rough: [5, 8] }, mixed: { fw: [9.5, 13.5], rough: [5, 9] } }[theme];
  let fw = rr(...W.fw), rough = rr(...W.rough), gr = par === 3 ? rr(6, 7.2) : rr(7, 8.5);
  // 道すじ(まっすぐ・ドッグレッグ・S字)
  let legs, shape;
  if (par === 3) { legs = [[rr(42, 62), rr(-8, 8)]]; shape = 'straight'; }
  else if (par === 4) { const L = rr(96, 132); shape = R() < 0.3 ? 'straight' : 'dogleg'; legs = shape === 'straight' ? [[L, rr(-5, 5)]] : (() => { const a = rr(62, 78), t = sgn() * rr(25, 80); return [[a, 0], [Math.max(32, L - a), t]]; })(); }
  else { const L = rr(150, 182), u = R(); shape = u < 0.2 ? 'straight' : u < 0.6 ? 'dogleg' : 'scurve';
    if (shape === 'straight') legs = [[L, rr(-4, 4)]];
    else if (shape === 'dogleg') { const a = R() < 0.5 ? rr(62, 76) : rr(110, 130), t = sgn() * rr(25, 60); legs = [[a, 0], [Math.max(36, L - a), t]]; }
    else { const a = rr(60, 72), b = rr(48, 62), t = sgn() * rr(25, 45); legs = [[a, 0], [b, t], [Math.max(34, L - a - b), -t * rr(0.8, 1.6)]]; } }
  const path = [[0, 0]]; let hd = 0;
  for (const [len, turn] of legs) { hd += turn; const r = hd / DEG, q = path[path.length - 1]; path.push([q[0] + Math.sin(r) * len, q[1] + Math.cos(r) * len]); }
  const L = plen(path), G = walk(path, L), bunkers = [], water = [], forest = [], feats = [];
  const bAt = (d, off, rx, rz, extra = 0) => { const A = walk(path, d), [x, z] = sideOf(A, off); bunkers.push([x, z, rx, rz, angOf(A) + extra]); };
  const eAt = (d, off, rx, rz) => { const A = walk(path, d), [x, z] = sideOf(A, off); water.push({ e: [x, z, rx, rz, angOf(A)] }); };
  // テーマごとの、出やすい仕かけ
  const P = {
    forest: { fwB: 0.5, cross: 0.1, pots: 0.15, waste: 0, lake: 0.1, front: 0.15, river: 0.15, island: 0.1, carry: 0.25, treeIsland: 0.35, corner: 0.9 },
    lake: { fwB: 0.4, cross: 0.1, pots: 0.05, waste: 0, lake: 0.6, front: 0.4, river: 0.1, island: 0.4, carry: 0.5, treeIsland: 0.1, corner: 0.4 },
    links: { fwB: 0.8, cross: 0.45, pots: 0.5, waste: 0.35, lake: 0.1, front: 0.1, river: 0.05, island: 0.05, carry: 0.15, treeIsland: 0.1, corner: 0.2 },
    river: { fwB: 0.45, cross: 0.15, pots: 0.1, waste: 0.05, lake: 0.15, front: 0.2, river: 0.65, island: 0.1, carry: 0.3, treeIsland: 0.15, corner: 0.5 },
    mixed: { fwB: 0.55, cross: 0.25, pots: 0.25, waste: 0.15, lake: 0.3, front: 0.25, river: 0.3, island: 0.2, carry: 0.3, treeIsland: 0.2, corner: 0.6 },
  }[theme];
  const ok = k => R() < P[k];
  let island = false;
  if (par === 3) {
    if (ok('island')) { island = true; const r = gr + rr(7, 9.5); water.push({ e: [G.p[0], G.p[1] - 2, r, r + 1, 0] }); feats.push('島のグリーン'); }
    else if (ok('carry')) { eAt(L * rr(0.4, 0.55), rr(-4, 4), rr(13, 18), rr(6, 9)); feats.push('池越え'); }
  } else {
    if (shape === 'dogleg' || shape === 'scurve') { if (ok('corner')) {
      const k = 1, cd = plen(path.slice(0, k + 1)), turn = legs[k][1], s = turn > 0 ? 1 : -1, o = fw * 0.75, far = fw + rough + 5;
      const p1 = sideOf(walk(path, cd - 40), s * o), p2 = sideOf(walk(path, cd - 4), s * o), p3 = sideOf(walk(path, cd + 6), s * o), p4 = sideOf(walk(path, cd + 34), s * o), p5 = sideOf(walk(path, cd + 34), s * far), p6 = sideOf(walk(path, cd - 40), s * far);
      forest.push([p1, p2, p3, p4, p5, p6]); feats.push('角は林'); } }
    if (shape === 'straight' && fw > 11 && ok('treeIsland')) { const d = rr(70, Math.min(100, L - 45)), A = walk(path, d), B = walk(path, d + rr(24, 34)); forest.push([sideOf(A, -4.5), sideOf(A, 4.5), sideOf(B, 5), sideOf(B, -5)]); fw = Math.max(fw, 15.5); feats.push('まん中に林'); }
    if (ok('fwB')) { const d = rr(60, 76); bAt(d, sgn() * (fw + rr(0, 2)), rr(2.5, 3.5), rr(5, 7)); if (R() < 0.4) bAt(d + rr(6, 14), (bunkers[bunkers.length - 1][0] > 0 ? -1 : 1) * (fw + rr(0, 2)), rr(2.5, 3.2), rr(4, 6)); }
    if (ok('cross') && L > 110) { const d = rr(84, 98), w = fw * 0.55; bAt(d, -fw * 0.45, w, rr(1.4, 1.8), 90); bAt(d + rr(1, 4), fw * 0.5, w, rr(1.4, 1.8), 90); feats.push('横に並ぶバンカー'); }
    if (ok('pots')) { const n = 4 + Math.floor(R() * 4); for (let i = 0; i < n; i++) bAt(rr(55, L - gr - 12), rr(-fw * 0.8, fw * 0.8), rr(1.6, 2.2), rr(1.6, 2.2)); feats.push('つぼバンカー'); }
    if (ok('waste')) { const s = sgn(), rx = rr(6, 9); bAt(L * 0.5, s * (fw * 0.55 + rx), rx, rr(26, 40)); feats.push('大きな砂地'); }
    if (ok('lake')) { const s = sgn(), rx = rr(8, 12), d = rr(L * 0.35, L * 0.6); eAt(d, s * (fw * 0.6 + rx), rx, rr(18, 34)); feats.push(s > 0 ? '右に湖' : '左に湖'); }
    if (ok('river') && L > 100) { const d = rr(40, Math.min(110, L - gr - 30)), A = walk(path, d), ext = fw + rough + 12, sk = rr(-14, 14); const a = sideOf(A, -ext), b = sideOf(A, ext); water.push({ river: [[a[0] - A.dir[0] * sk, a[1] - A.dir[1] * sk], [b[0] + A.dir[0] * sk, b[1] + A.dir[1] * sk]], w: rr(4.5, 7) }); feats.push('川が横切る'); }
    if (ok('front')) { eAt(L - gr - rr(6, 8), rr(-3, 3), fw + rr(2, 5), rr(3.5, 5.5)); feats.push('グリーン前に池'); }
  }
  // グリーンのまわりのバンカー(1〜3)
  const nb = par === 3 && !island ? 2 + Math.floor(R() * 2) : island ? Math.floor(R() * 2) : 1 + Math.floor(R() * 3);
  const used = [];
  for (let i = 0; i < nb; i++) { let a; for (let k = 0; k < 6; k++) { a = rr(-150, 150); if (used.every(u => Math.abs(u - a) > 55)) break; } used.push(a);
    const r = a / DEG, dx = G.dir[0] * Math.cos(r) - G.dir[1] * Math.sin(r), dz = G.dir[0] * Math.sin(r) + G.dir[1] * Math.cos(r), rz = rr(1.6, 2.2), dd = gr + 1.2 + rz;
    bunkers.push([G.p[0] + dx * dd, G.p[1] + dz * dd, rr(2.6, 3.6), rz, Math.atan2(dx, dz) * DEG + 90]); }
  return { h: H(par, path.map(p => [Math.round(p[0] * 10) / 10, Math.round(p[1] * 10) / 10]), { fw: Math.round(fw * 10) / 10, rough: Math.round(rough * 10) / 10, gr: Math.round(gr * 10) / 10, bunkers, water, forest, island }), feats, shape };
}

// 遊べるかの確認(水で道がふさがっていない・グリーンに水やバンカーがかぶらない・落とし所がある)
export function checkHole(h) {
  const P = h.path, L = plen(P), G = P[P.length - 1], wet = (x, z) => inWater(x, z, h.water.map(w => w.e ? { e: [w.e[0], w.e[1], w.e[2], w.e[3], w.e[4] / DEG] } : w));
  const sand = (x, z) => h.bunkers.some(b => inEll(x, z, [b[0], b[1], b[2], b[3], b[4] / DEG]));
  for (let a = 0; a < 6.3; a += 0.4) { const x = G[0] + Math.cos(a) * h.gr, z = G[1] + Math.sin(a) * h.gr; if ((!h.island && wet(x, z)) || sand(x, z)) return 'green'; }
  if (h.island && wet(G[0], G[1] - h.gr - 7.5) === false) return 'island';
  for (let a = 0; a < 6.3; a += 0.5) if (wet(Math.cos(a) * 9, Math.sin(a) * 9) || sand(Math.cos(a) * 6, Math.sin(a) * 6)) return 'tee';
  const dry = (d0, d1, need) => { let n = 0, k = 0; for (let d = d0; d <= d1; d += 3) { const A = walk(P, d); for (let o = -0.8; o <= 0.81; o += 0.2) { const [x, z] = sideOf(A, o * h.fw); k++; if (!wet(x, z) && !sand(x, z)) n++; } } return n / k >= need; };
  if (h.par >= 4) { if (!dry(55, 78, 0.45)) return 'land1'; if (!dry(Math.max(40, L - h.gr - 45), L - h.gr - 6, 0.3)) return 'approach'; }
  if (h.par === 5 && !dry(105, Math.min(135, L - h.gr - 12), 0.4)) return 'land2';
  let run = 0, mx = 0; for (let d = 6; d < L - h.gr; d += 2) { const A = walk(P, d); if (wet(...A.p)) { run += 2; mx = Math.max(mx, run); } else run = 0; }
  if (mx > (h.par === 3 ? 34 : 22)) return 'carry';
  for (let i = 1; i < P.length; i++) if (P[i][1] < P[i - 1][1] - 2) return 'back';
  return null;
}

export function genCourse(seed) {
  const R = rnd(seed * 7919 + 13), theme = THEMES[seed % THEMES.length];
  // パーの並び: パー3・5を4つずつ、パー4を10(合計72)。1番と10番はパー4
  for (let tries = 0; tries < 40; tries++) {
    const pars = [3, 3, 3, 3, 5, 5, 5, 5, 4, 4, 4, 4, 4, 4, 4, 4];
    for (let i = pars.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [pars[i], pars[j]] = [pars[j], pars[i]]; }
    pars.splice(0, 0, 4); pars.splice(9, 0, 4);
    if (pars.some((p, i) => i && p !== 4 && p === pars[i - 1])) continue;   // パー3どうし・パー5どうしは並べない
    const holes = [], feats = [];
    let bad = false;
    for (const par of pars) { let got = null; for (let k = 0; k < 25 && !got; k++) { const g = genHole(R, par, theme); if (g.h.island && holes.some(x => x.island)) continue; if (!checkHole(g.h) && (g.feats.length || k > 12 || R() < 0.25)) got = g; } if (!got) { bad = true; break; } holes.push(got.h); feats.push(got.feats); }
    if (bad) continue;
    const name = NAME_A[Math.floor(R() * NAME_A.length)] + NAME_B[theme][Math.floor(R() * 3)];
    return { id: 'g' + seed, seed, code: courseCode(seed), theme, name, holes, feats };
  }
  return null;
}

// 並べたコースを丸ごとずらす(どのコースでもクラブハウスが同じ所に来るように)
export function shiftLayout(L, dx, dz) {
  const p = q => [q[0] + dx, q[1] + dz], bx = b => ({ x0: b.x0 + dx, x1: b.x1 + dx, z0: b.z0 + dz, z1: b.z1 + dz });
  return { ...L,
    holes: L.holes.map(H => ({ ...H, tee: p(H.tee), goal: p(H.goal), pts: H.pts.map(p), corner: H.corner && p(H.corner), way: H.way && H.way.map(p), box: bx(H.box) })),
    bunkers: L.bunkers.map(b => [b[0] + dx, b[1] + dz, ...b.slice(2)]), water: L.water.map(w => w.e ? { ...w, e: [w.e[0] + dx, w.e[1] + dz, ...w.e.slice(2)] } : { ...w, river: w.river.map(p) }),
    fair: L.fair.map(([a, b, f]) => [p(a), p(b), f]), tees: L.tees.map(p), forests: L.forests.map(F => F.map(p)), trees: L.trees.map(t => [t[0] + dx, t[1] + dz, ...t.slice(2)]),
    zones: L.zones.map(bx), bounds: bx(L.bounds), club: p(L.club) };
}
