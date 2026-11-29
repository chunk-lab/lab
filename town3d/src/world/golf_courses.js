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
