# 猫が歩く範囲の地面の高さを、町の実際の形から測って表にする道具(町では測らない。猫は表を引くだけ)
#   前もって町を dist で動かしておく(python3 -m http.server 8765 --directory dist)
#   python3 tools/gen_ground.py  →  src/world/catground.json
# 測り方: 町の場面の「大きい固まり」(道・歩道・縁石・段・岸など。キャラ・小物・木は除く)のうち、上を向いた面を
#   上から見て、高さ 0.03〜0.22m の面を 0.1m ごとの升目に書く。0.03m 未満(線や模様)は地面0として扱う。
#   表は 行ごとに [始まりの升目, 長さ, 高さ(cm)] を並べた形(0以外だけ)。
import asyncio, json, os, sys
from playwright.async_api import async_playwright

STEP = 0.1
X0, Z0, X1, Z1 = -66.0, -66.0, 68.0, 68.0
LO, HI = 0.03, 0.22
CHROME = os.environ.get('CHROME', '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
URL = os.environ.get('URL', 'http://localhost:8765/t.html?b=new&s=summer&admin=1')

JS = """([X0, Z0, X1, Z1, STEP, LO, HI]) => {
  const sc = window.__scenes.sort((a, b) => b.children.length - a.children.length)[0]; sc.updateMatrixWorld(true);
  const NX = Math.round((X1 - X0) / STEP) + 1, NZ = Math.round((Z1 - Z0) / STEP) + 1, H = new Float32Array(NX * NZ);
  let used = 0, tris = 0;
  sc.traverseVisible(o => {
    if (!o.isMesh || o.isSkinnedMesh || o.isInstancedMesh || !o.geometry || !o.geometry.attributes.position) return;
    const g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); if (g.boundingSphere.radius < 3) return;   // 小物・キャラは除く
    used++; const P = g.attributes.position, I = g.index, m = o.matrixWorld.elements, n = (I ? I.count : P.count) / 3;
    const v = [0, 0, 0].map(() => [0, 0, 0]);
    for (let t = 0; t < n; t++) {
      let hi = -9, lo = 9;
      for (let k = 0; k < 3; k++) { const i = I ? I.getX(t * 3 + k) : t * 3 + k, x = P.getX(i), y = P.getY(i), z = P.getZ(i);
        v[k][0] = m[0] * x + m[4] * y + m[8] * z + m[12]; v[k][1] = m[1] * x + m[5] * y + m[9] * z + m[13]; v[k][2] = m[2] * x + m[6] * y + m[10] * z + m[14]; hi = Math.max(hi, v[k][1]); lo = Math.min(lo, v[k][1]); }
      if (hi < LO || lo > HI + 0.02) continue;
      const ax = v[1][0] - v[0][0], az = v[1][2] - v[0][2], ay = v[1][1] - v[0][1], bx = v[2][0] - v[0][0], bz = v[2][2] - v[0][2], by = v[2][1] - v[0][1];
      const ny = az * bx - ax * bz;
      const nx_ = ay * bz - az * by, nz_ = ax * by - ay * bx, len = Math.hypot(nx_, ny, nz_) || 1; if (Math.abs(ny) / len < 0.5) continue;   // ほぼ水平な面だけ(上でも下でも。低い物の下側は点が少ないので影響しない)
      tris++;
      const minx = Math.min(v[0][0], v[1][0], v[2][0]), maxx = Math.max(v[0][0], v[1][0], v[2][0]), minz = Math.min(v[0][2], v[1][2], v[2][2]), maxz = Math.max(v[0][2], v[1][2], v[2][2]);
      const ix0 = Math.max(0, Math.ceil((minx - X0) / STEP)), ix1 = Math.min(NX - 1, Math.floor((maxx - X0) / STEP)), iz0 = Math.max(0, Math.ceil((minz - Z0) / STEP)), iz1 = Math.min(NZ - 1, Math.floor((maxz - Z0) / STEP));
      const det = (v[1][2] - v[2][2]) * (v[0][0] - v[2][0]) + (v[2][0] - v[1][0]) * (v[0][2] - v[2][2]); if (Math.abs(det) < 1e-12) continue;
      for (let iz = iz0; iz <= iz1; iz++) for (let ix = ix0; ix <= ix1; ix++) {
        const x = X0 + ix * STEP, z = Z0 + iz * STEP;
        const l1 = ((v[1][2] - v[2][2]) * (x - v[2][0]) + (v[2][0] - v[1][0]) * (z - v[2][2])) / det, l2 = ((v[2][2] - v[0][2]) * (x - v[2][0]) + (v[0][0] - v[2][0]) * (z - v[2][2])) / det, l3 = 1 - l1 - l2;
        if (l1 < -1e-6 || l2 < -1e-6 || l3 < -1e-6) continue;
        const y = l1 * v[0][1] + l2 * v[1][1] + l3 * v[2][1]; if (y > HI + 0.02 || y < 0) continue;
        if (y > H[iz * NX + ix]) H[iz * NX + ix] = y;
      }
    }
  });
  const rows = [];
  for (let iz = 0; iz < NZ; iz++) { const r = []; let ix = 0;
    while (ix < NX) { const h = Math.round(H[iz * NX + ix] * 100); const c = (h * 0.01 < LO || h * 0.01 > HI) ? 0 : h; let j = ix; while (j + 1 < NX) { const h2 = Math.round(H[iz * NX + j + 1] * 100), c2 = (h2 * 0.01 < LO || h2 * 0.01 > HI) ? 0 : h2; if (c2 !== c) break; j++; }
      if (c) r.push(ix, j - ix + 1, c); ix = j + 1; }
    rows.push(r); }
  return { used, tris, NX, NZ, rows };
}"""


async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=CHROME, args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        pg = await (await b.new_context(viewport={'width': 390, 'height': 760})).new_page()
        await pg.add_init_script("window.__THREE_DEVTOOLS__=new EventTarget();window.__scenes=[];window.__THREE_DEVTOOLS__.addEventListener('observe',e=>{if(e.detail&&e.detail.isScene)window.__scenes.push(e.detail)});try{localStorage.setItem('cs:core:admin','1')}catch(e){}")
        await pg.goto(URL); await pg.wait_for_timeout(45000)
        for t in ['このまま入る', '町へ出かける', 'あとで', 'あとで']:
            await pg.evaluate("t=>[...document.querySelectorAll('button')].filter(b=>b.textContent.trim().includes(t)).forEach(b=>b.click())", t); await pg.wait_for_timeout(2000)
        r = await pg.evaluate(JS, [X0, Z0, X1, Z1, STEP, LO, HI]); await b.close()
    out = dict(step=STEP, x0=X0, z0=Z0, nx=r['NX'], nz=r['NZ'], rows=r['rows'])
    path = os.path.join(os.path.dirname(__file__), '..', 'src', 'world', 'catground.json')
    open(path, 'w').write(json.dumps(out, separators=(',', ':')))
    cells = sum(len(x) // 3 for x in r['rows'])
    print('固まり', r['used'], '上向きの低い面', r['tris'], '升目', r['NX'], 'x', r['NZ'], '高さのある行きの数', cells, 'ファイル', os.path.getsize(path), 'bytes')

asyncio.run(main())
