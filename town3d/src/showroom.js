// 建物の見本(運営の確認用)。平らな地面に、町の新しい建物を1列に並べて、回して見る。
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { variantMaterial, VARIANTS, refreshVariants, setRecolDebug, setRecolWoodHi } from './world/bldglb.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

// [ファイル名, 表示名, 正面の幅(m), 高さで合わせるときの高さ, 向き(省略=Tripo の向き。正面が+Zのモデルは 0)]
const ITEMS = [
  ...[0, 1, 2].map(v => ['vhouse', `家 色${v + 1}`, 7, 0, 0, 0, v]),
  ...[0, 1, 2].map(v => ['vshop', `店 色${v + 1}`, 8, 0, 0, 0, v]),
  ...[0, 1].map(v => ['gapt1', `アパート 色${v + 1}`, 8, 0, undefined, 0, v]),
  ['shrine_u', '神社', 8, 0, 0], ['saisen', '賽銭箱', 1.6, 0, 0], ['flowerbed', '花壇', 4.6, 0, 0, -Math.PI / 2], ['tent', '占いの館', 6], ['clock', '時計台', 0, 6],
];
const GAP = 24;

const ren = new THREE.WebGLRenderer({ antialias: true });
ren.setPixelRatio(Math.min(devicePixelRatio, 2)); ren.setSize(innerWidth, innerHeight);
ren.shadowMap.enabled = true; ren.outputColorSpace = THREE.SRGBColorSpace;
document.body.appendChild(ren.domElement);
const scene = new THREE.Scene(); scene.background = new THREE.Color(0xcfe8ff);
const cam = new THREE.PerspectiveCamera(45, innerWidth / innerHeight, 0.1, 500);
scene.add(new THREE.HemisphereLight(0xffffff, 0xb8d8a0, 1.6));
const sun = new THREE.DirectionalLight(0xffffff, 1.6); sun.position.set(30, 50, 40); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -120, right: 120, top: 30, bottom: -30 }); scene.add(sun, sun.target);
const ground = new THREE.Mesh(new THREE.PlaneGeometry(ITEMS.length * GAP + 60, 80), new THREE.MeshLambertMaterial({ color: 0xa8d890 }));
ground.rotation.x = -Math.PI / 2; ground.position.x = (ITEMS.length - 1) * GAP / 2; ground.receiveShadow = true; scene.add(ground);
const ctl = new OrbitControls(cam, ren.domElement); ctl.maxPolarAngle = Math.PI * 0.49; ctl.enableDamping = true;

function label(text) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 96; const g = c.getContext('2d');
  g.fillStyle = 'rgba(255,255,255,.9)'; g.fillRect(0, 0, 512, 96); g.fillStyle = '#4a4060'; g.font = 'bold 44px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 256, 50);
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c) })); s.scale.set(6, 1.1, 1); return s;
}

// 調整パネルで変えた値(この端末に保存)を先に反映。元の値は DEFAULTS に取っておく(「元の数字に戻す」用)
const DEFAULTS = JSON.parse(JSON.stringify(VARIANTS));
for (const n in VARIANTS) { try { const j = localStorage.getItem('recolTune:' + n); if (j) Object.assign(VARIANTS[n], JSON.parse(j)); } catch (e) { /* 保存が使えない時は元の値 */ } }
const v = await fetch('buildings/versions.json').then(r => r.json()).catch(() => ({}));
const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);
const heights = [];
ITEMS.forEach(([name, title, w, h, ry = -Math.PI / 2, rx = 0, vi = 0], i) => {
  const x = i * GAP; heights[i] = 6;
  const lb = label(title); lb.position.set(x, 0.8, 6); scene.add(lb);
  if (!v[name + '.glb']) { lb.material.opacity = 0.4; return; }   // まだ作っていない
  loader.load(`buildings/${name}.glb?v=${v[name + '.glb']}`, g => {
    let m = g.scene; m.rotation.y = ry; if (rx) { const wr = new THREE.Group(); m.rotation.x = rx; wr.add(m); m = wr; } m.updateMatrixWorld(true);   // Tripo の正面(+X)を手前(+Z)へ
    m.traverse(o => { if (!o.isMesh) return; o.castShadow = o.receiveShadow = true; const mt = o.material; if (mt.map) { mt.emissive = new THREE.Color(0xffffff); mt.emissiveMap = mt.map; mt.emissiveIntensity = 0.5; } o.material = variantMaterial(mt, name, vi, o.geometry); });
    const bb = new THREE.Box3().setFromObject(m), sz = bb.getSize(new THREE.Vector3()), c = bb.getCenter(new THREE.Vector3());
    const k = h ? h / sz.y : w / sz.x;
    const grp = new THREE.Group(); grp.add(m); m.position.set(-c.x, -bb.min.y, -c.z); grp.scale.setScalar(k); grp.position.x = x; scene.add(grp);
    heights[i] = sz.y * k; if (i === cur) go(i);
  });
});

// 見る建物を切りかえる(◀ ▶)
let cur = 0;
function go(i) {
  cur = (i + ITEMS.length) % ITEMS.length; const x = cur * GAP, h = Math.max(heights[cur], 5);
  ctl.target.set(x, h * 0.45, 0); cam.position.set(x + h * 0.9, h * 0.8, h * 2.2 + 6); ctl.update();
  nm.textContent = `${cur + 1}/${ITEMS.length} ${ITEMS[cur][1]}`;
}
const ui = document.createElement('div'); ui.style.cssText = 'position:fixed;left:0;right:0;bottom:24px;display:flex;justify-content:center;gap:12px;align-items:center;font:bold 16px sans-serif;color:#4a4060';
const btn = (t, f) => { const b = document.createElement('button'); b.textContent = t; b.style.cssText = 'font:bold 22px sans-serif;width:56px;height:48px;border:0;border-radius:14px;background:#fff;color:#4a4060;box-shadow:0 2px 6px #0002'; b.onclick = f; return b; };
const nm = document.createElement('span'); nm.style.cssText = 'background:#fffd;padding:10px 14px;border-radius:12px;min-width:150px;text-align:center';
ui.append(btn('◀', () => go(cur - 1)), nm, btn('▶', () => go(cur + 1))); document.body.appendChild(ui);
window.showroomGo = go;
window.showroomZoom = (f, dy = 0) => { const t = ctl.target; t.y += dy; const d = cam.position.clone().sub(t).multiplyScalar(f); cam.position.copy(t).add(d); ctl.update(); };   // 確認の撮影用: 近づく
window.showroomOrbit = a => { const t = ctl.target, d = cam.position.clone().sub(t); d.applyAxisAngle(new THREE.Vector3(0, 1, 0), a); cam.position.copy(t).add(d); ctl.update(); };   // 確認の撮影用: 建物のまわりを回る
go(0);
addEventListener('resize', () => { cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); ren.setSize(innerWidth, innerHeight); });
ren.setAnimationLoop(() => { ctl.update(); ren.render(scene, cam); });

// ---------- 色違いの調整パネル(運営の確認用) ----------
// 壁・屋根・ひさしごとに、塗る範囲と新しい色をスライダーで動かす。値はこの端末に保存し、「数字をコピー」で書き出す。
{
  const css = document.createElement('style');
  css.textContent = `.tp-btn{position:fixed;top:12px;right:12px;font:bold 15px sans-serif;padding:10px 14px;border:0;border-radius:12px;background:#fff;color:#4a4060;box-shadow:0 2px 6px #0002;z-index:5}
  .tp{position:fixed;left:8px;right:8px;bottom:84px;max-height:42vh;overflow:auto;background:#fffffff2;border-radius:14px;padding:10px 12px;font:13px sans-serif;color:#4a4060;box-shadow:0 2px 10px #0003;z-index:5;display:none}
  .tp h4{margin:8px 0 4px;font-size:13px}.tp .row{display:flex;align-items:center;gap:6px;margin:3px 0}.tp .row span:first-child{width:92px;flex:none}
  .tp input[type=range]{flex:1}.tp .val{width:44px;text-align:right;flex:none}.tp .tabs button,.tp .acts button{font:bold 13px sans-serif;padding:7px 10px;border:0;border-radius:10px;background:#eee9f5;color:#4a4060;margin:2px}
  .tp .tabs button.on{background:#7b5aa6;color:#fff}.tp textarea{width:100%;height:70px;font:11px monospace}.tp .num{width:56px;flex:none;font:12px sans-serif}.tp .lk{flex:none;border:0;background:none;font-size:15px;padding:0 2px}.tp .row span:first-child{width:86px}`;
  document.head.appendChild(css);
  const tb = document.createElement('button'); tb.className = 'tp-btn'; tb.textContent = '調整'; document.body.appendChild(tb);
  const tp = document.createElement('div'); tp.className = 'tp'; document.body.appendChild(tp);
  let part = 'wall', dbg = /[?&]mask/.test(location.search);
  const PN = { wall: '壁', roof: '屋根', awn: 'ひさし', wood: '木(塗らない)' };
  const save = name => { try { localStorage.setItem('recolTune:' + name, JSON.stringify(VARIANTS[name])); } catch (e) { /* 保存できなくても動かせる */ } };
  // 1行 = スライダー + 数字の入力欄 + 固定(🔒 で動かせなくする。固定はこの端末に保存)
  let locks = {}; try { locks = JSON.parse(localStorage.getItem('recolLocks') || '{}'); } catch (e) { /* なし */ }
  const saveLocks = () => { try { localStorage.setItem('recolLocks', JSON.stringify(locks)); } catch (e) { /* なし */ } };
  const slider = (label, get, set, min, max, step, key) => {
    const r = document.createElement('div'); r.className = 'row';
    r.innerHTML = `<span>${label}</span><input type=range min=${min} max=${max} step=${step}><input type=number class=num step=${step}><button class=lk></button>`;
    const inp = r.querySelector('input[type=range]'), num = r.querySelector('.num'), lk = r.querySelector('.lk');
    const fmt = v => (+v).toFixed(step < 1 ? 2 : 0);
    const show = () => { const v = get(); inp.value = v; num.value = fmt(v); };
    const lockOn = () => !!(key && locks[key]);
    const paint = () => { const on = lockOn(); inp.disabled = num.disabled = on; lk.textContent = on ? '🔒' : '🔓'; r.style.opacity = on ? .6 : 1; };
    inp.oninput = () => { if (lockOn()) return; set(+inp.value); num.value = fmt(inp.value); };
    num.onchange = () => { if (lockOn() || num.value === '' || isNaN(+num.value)) return show(); set(+num.value); show(); };
    lk.onclick = () => { if (!key) return; locks[key] = !locks[key]; saveLocks(); paint(); };
    if (!key) lk.style.visibility = 'hidden';
    show(); paint(); return r;
  };
  // 固定のキー("名前:壁:h" など)→ その値の読み書き
  const PI = { h: ['pick', 0], hw: ['pick', 1], s0: ['pick', 2], s1: ['pick', 3], v0: ['x', 0], v1: ['x', 1], f0: ['f', 0], f1: ['f', 1], f2: ['f', 2], f3: ['f', 3], g0: ['g', 0], g1: ['g', 1] };   // str(木の強さ)は下で別扱い
  function paramRef(key) {
    const k = key.split(':');
    if (k[1] === 'base') return [V => V.baseTop, (V, v) => { V.baseTop = v; }];
    if (k[1] === 'roofMin') return [V => V.roofMin, (V, v) => { V.roofMin = v; }];
    if (k.length === 3) {   // 名前:部分:項目
      const [, part, it] = k, ensure = V => { V[part].x = V[part].x || [0, 1.01]; V[part].c = V[part].c || [0, 1, 0, 1, 0, 1]; V[part].f = V[part].f || [2, 0.015, 0.08, 0.12]; V[part].g = V[part].g || [0.02, 0.01]; };
      if (it === 'str') return [V => V[part] && V[part].str, (V, v) => { if (V[part]) V[part].str = v; }];
      if (PI[it]) return [V => (ensure(V), V[part][PI[it][0]][PI[it][1]]), (V, v) => { ensure(V); V[part][PI[it][0]][PI[it][1]] = v; }];
      if (it[0] === 'c') { const j = +it.slice(1); return [V => (ensure(V), V[part].c[j]), (V, v) => { ensure(V); V[part].c[j] = v; }]; }
    }
    if (k.length === 5 && k[3] === 'new') {   // 名前:色違い:部分:new:L/a/b
      const vi = +k[1], part = k[2], j = { L: 0, a: 1, b: 2 }[k[4]];
      return [V => V.list[vi] && V.list[vi][part] ? V.list[vi][part][j] : undefined, (V, v) => { if (v !== undefined && V.list[vi] && V.list[vi][part]) V.list[vi][part][j] = v; }];
    }
    return null;
  }
  // 新しい色を「#rrggbb」でも入れられるように(Lab ⇔ sRGB)
  const lab2hex = ([L, a, b]) => { const fy = (L + 16) / 116, f = [fy + a / 500, fy, fy - b / 200].map(t => t > 0.206893 ? t * t * t : (t - 16 / 116) / 7.787), x = f[0] * 0.95047, y = f[1], z = f[2] * 1.08883;
    const l = [3.2406 * x - 1.5372 * y - 0.4986 * z, -0.9689 * x + 1.8758 * y + 0.0415 * z, 0.0557 * x - 0.2040 * y + 1.0570 * z];
    return '#' + l.map(c => Math.round(255 * Math.min(1, Math.max(0, c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055)))).map(c => c.toString(16).padStart(2, '0')).join(''); };
  const hex2lab = h => { const v = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(c => c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
    const x = (0.4124 * v[0] + 0.3576 * v[1] + 0.1805 * v[2]) / 0.95047, y = 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2], z = (0.0193 * v[0] + 0.1192 * v[1] + 0.9505 * v[2]) / 1.08883;
    const f = t => t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116; return [Math.round(116 * f(y) - 16), Math.round(500 * (f(x) - f(y))), Math.round(200 * (f(y) - f(z)))]; };
  function draw() {
    const [name, title, , , , , vi = 0] = ITEMS[cur], V = VARIANTS[name];
    tp.innerHTML = '';
    const head = document.createElement('div'); head.innerHTML = `<b>${title}</b>`; tp.appendChild(head);
    if (!V) { tp.insertAdjacentHTML('beforeend', '<div>この建物は色違いがありません。</div>'); return; }
    const upd = () => { refreshVariants(name); save(name); };
    const acts = document.createElement('div'); acts.className = 'acts';
    const bd = document.createElement('button'); bd.textContent = dbg ? '色分け表示: 入' : '色分け表示: 切'; bd.onclick = () => { dbg = !dbg; setRecolDebug(dbg); draw(); };
    const bc = document.createElement('button'); bc.textContent = '数字をコピー';
    const br = document.createElement('button'); br.textContent = '元の数字に戻す';
    br.onclick = () => {   // 固定(🔒)した値はそのまま、ほかだけ元の値に戻す
      const D = JSON.parse(JSON.stringify(DEFAULTS[name])), cur = VARIANTS[name];
      for (const key in locks) {
        if (!locks[key] || !key.startsWith(name + ':')) continue;
        const ref = paramRef(key);
        if (ref) { const [get, put] = ref; put(D, get(cur)); }
      }
      for (const k of Object.keys(cur)) delete cur[k]; Object.assign(cur, D);
      upd(); draw();
    };
    acts.append(bd, bc, br); tp.appendChild(acts);
    const ta = document.createElement('textarea'); ta.style.display = 'none'; tp.appendChild(ta);
    bc.onclick = () => { const t = `${name}: ` + JSON.stringify(VARIANTS[name]); ta.value = t; ta.style.display = 'block'; ta.select(); try { navigator.clipboard.writeText(t); bc.textContent = 'コピーしました'; } catch (e) { bc.textContent = '下の文字をコピーしてください'; } };
    const tabs = document.createElement('div'); tabs.className = 'tabs';
    if (!V.wood) V.wood = { pick: [30, 10, 0.55, 1.01], str: 0 };
    for (const k of ['wall', 'roof', 'awn', 'wood']) if (V[k]) { const b = document.createElement('button'); b.textContent = PN[k]; if (k === part) b.className = 'on'; b.onclick = () => { part = k; draw(); }; tabs.appendChild(b); }
    tp.appendChild(tabs);
    if (!V[part]) part = 'wall';
    setRecolWoodHi(part === 'wood');   // 木のタブの間は、塗らない所を赤で見せる
    const P = V[part]; P.x = P.x || [0, 1.01]; P.c = P.c || [0, 1, 0, 1, 0, 1]; P.f = P.f || [2, 0.015, 0.08, 0.12]; P.g = P.g || [0.02, 0.01]; const K = name + ':' + part + ':';
    tp.insertAdjacentHTML('beforeend', part === 'wood' ? '<h4>木として判定する範囲(ここに入った点は塗らない。赤く見えている所)</h4>' : `<h4>${PN[part]}として選ぶ範囲</h4>`);
    if (part === 'wood') tp.append(slider('強さ', () => P.str ?? 1, v => { P.str = v; upd(); }, 0, 1, 0.01, K + 'str'));
    tp.append(
      slider('色相', () => P.pick[0], v => { P.pick[0] = v; upd(); }, 0, 360, 1, K + 'h'),
      slider('色相の幅', () => P.pick[1], v => { P.pick[1] = v; upd(); }, 0, 60, 1, K + 'hw'),
      slider('鮮やかさ 下限', () => P.pick[2], v => { P.pick[2] = v; upd(); }, 0, 1, 0.01, K + 's0'),
      slider('鮮やかさ 上限', () => P.pick[3], v => { P.pick[3] = v; upd(); }, 0, 1.1, 0.01, K + 's1'),
      slider('明るさ 下限', () => P.x[0], v => { P.x[0] = v; upd(); }, 0, 1.01, 0.01, K + 'v0'),
      slider('明るさ 上限', () => P.x[1], v => { P.x[1] = v; upd(); }, 0, 1.01, 0.01, K + 'v1'),
      ...['赤', '緑', '青'].flatMap((nm, j) => [
        slider(`${nm}の割合 下限`, () => P.c[j * 2], v => { P.c[j * 2] = v; upd(); }, 0, 1, 0.01, K + 'c' + j * 2),
        slider(`${nm}の割合 上限`, () => P.c[j * 2 + 1], v => { P.c[j * 2 + 1] = v; upd(); }, 0, 1, 0.01, K + 'c' + (j * 2 + 1))]));
    tp.insertAdjacentHTML('beforeend', '<h4>境目の数値(ぼかし幅・除外の線)</h4>');
    tp.append(
      slider('色相のぼかし', () => P.f[0], v => { P.f[0] = v; upd(); }, 0, 30, 1, K + 'f0'),
      slider('鮮やかさ下限のぼかし', () => P.f[1], v => { P.f[1] = v; upd(); }, 0, 0.3, 0.01, K + 'f1'),
      slider('鮮やかさ上限のぼかし', () => P.f[2], v => { P.f[2] = v; upd(); }, 0, 0.3, 0.01, K + 'f2'),
      slider('これより暗い所は除外', () => P.f[3], v => { P.f[3] = v; upd(); }, 0, 1, 0.01, K + 'f3'),
      slider('明るさのぼかし', () => P.g[0], v => { P.g[0] = v; upd(); }, 0, 0.3, 0.01, K + 'g0'),
      slider('赤緑青の割合のぼかし', () => P.g[1], v => { P.g[1] = v; upd(); }, 0, 0.2, 0.01, K + 'g1'));
    tp.insertAdjacentHTML('beforeend', '<div style="font-size:11px">割合は 赤+緑+青=1 としたときの各色の分(ピーチの壁なら 赤0.43前後・緑0.33前後・青0.24前後)</div>');
    const to = V.list[vi];
    if (part === 'wood') { /* 木には新しい色はない */ } else if (to && to[part]) {
      tp.insertAdjacentHTML('beforeend', `<h4>この色違いの${PN[part]}の新しい色</h4>`);
      const c = to[part], KV = name + ':' + vi + ':' + part + ':new:';
      const hr = document.createElement('div'); hr.className = 'row';
      hr.innerHTML = '<span>色の数値</span><input type=color><input type=text class=hex maxlength=7 style="width:76px">';
      const cp = hr.querySelector('input[type=color]'), ht = hr.querySelector('.hex');
      const lockedNew = () => ['L', 'a', 'b'].some(k => locks[KV + k]);
      const hx = () => { cp.value = ht.value = lab2hex(c); };
      const fromHex = h => { if (!/^#[0-9a-fA-F]{6}$/.test(h) || lockedNew()) return hx(); const l = hex2lab(h); c[0] = l[0]; c[1] = l[1]; c[2] = l[2]; upd(); draw(); };
      cp.oninput = () => fromHex(cp.value); ht.onchange = () => fromHex(ht.value.trim().startsWith('#') ? ht.value.trim() : '#' + ht.value.trim());
      hx(); tp.appendChild(hr);
      tp.append(slider('明るさ L', () => c[0], v => { c[0] = v; upd(); hx(); }, 0, 100, 1, KV + 'L'),
        slider('赤み a', () => c[1], v => { c[1] = v; upd(); hx(); }, -60, 60, 1, KV + 'a'),
        slider('黄み b', () => c[2], v => { c[2] = v; upd(); hx(); }, -60, 60, 1, KV + 'b'));
    } else tp.insertAdjacentHTML('beforeend', '<div>この見本は元の色です。▶で色違いに切りかえると、塗った結果が見られます。</div>');
    tp.insertAdjacentHTML('beforeend', '<h4>建物全体</h4>');
    tp.append(slider('土台の高さ', () => V.baseTop ?? 0, v => { V.baseTop = v; upd(); }, 0, 0.4, 0.01, name + ':base'),
      slider('屋根の下限の高さ', () => V.roofMin || 0, v => { V.roofMin = v; upd(); }, 0, 1, 0.01, name + ':roofMin'));
    const up = document.createElement('div'); up.className = 'row';
    up.innerHTML = `<span>屋根は上向きの面だけ</span><input type=checkbox ${V.roofUp ? 'checked' : ''}>`;
    up.querySelector('input').onchange = e => { V.roofUp = e.target.checked; upd(); }; tp.appendChild(up);
  }
  const frame = open => { if (open) cam.setViewOffset(innerWidth, innerHeight, 0, innerHeight * 0.28, innerWidth, innerHeight); else cam.clearViewOffset(); };   // パネルを開いたら建物を上へずらして見えるように
  window.addEventListener('spoit', e => {   // スポイトで拾った色を、今のタブに入れる(固定🔒の値は変えない)
    const [name, , , , , , vi = 0] = ITEMS[cur], V = VARIANTS[name]; if (!V || !V[part]) return;
    const K = name + ':' + part + ':';
    if (e.detail.a === 'h' && !locks[K + 'h']) V[part].pick[0] = Math.round(e.detail.h);
    if (e.detail.a === 'c' && part !== 'wood' && V.list[vi] && V.list[vi][part]) { const KV = name + ':' + vi + ':' + part + ':new:'; ['L', 'a', 'b'].forEach((k, j) => { if (!locks[KV + k]) V.list[vi][part][j] = e.detail.lab[j]; }); }
    refreshVariants(name); save(name); if (tp.style.display === 'block') draw();
  });
  tb.onclick = () => { const open = tp.style.display !== 'block'; tp.style.display = open ? 'block' : 'none'; frame(open); if (open) draw(); else setRecolWoodHi(false); };
  const go0 = go; go = i => { go0(i); if (tp.style.display === 'block') draw(); };   // 切りかえたらパネルも切りかえる
  window.showroomGo = go;
}

// ---------- スポイト(運営の確認用) ----------
// 「スポイト」を押してから建物をタップすると、その点の元の絵の色(塗り替える前)を出す。
{
  const css = document.createElement('style');
  css.textContent = `.sp-btn{position:fixed;top:12px;right:84px;font:bold 15px sans-serif;padding:10px 14px;border:0;border-radius:12px;background:#fff;color:#4a4060;box-shadow:0 2px 6px #0002;z-index:6}
  .sp-btn.on{background:#7b5aa6;color:#fff}
  .sp-out{position:fixed;left:8px;right:8px;top:64px;background:#fffffff2;border-radius:12px;padding:8px 10px;font:12px sans-serif;color:#4a4060;box-shadow:0 2px 8px #0003;z-index:6;display:none}
  .sp-out .sw{display:inline-block;width:28px;height:28px;border-radius:6px;vertical-align:middle;margin-right:8px;border:1px solid #0002}
  .sp-out button{font:bold 12px sans-serif;padding:6px 8px;border:0;border-radius:8px;background:#eee9f5;color:#4a4060;margin:4px 4px 0 0}`;
  document.head.appendChild(css);
  const sb = document.createElement('button'); sb.className = 'sp-btn'; sb.textContent = 'スポイト'; document.body.appendChild(sb);
  const out = document.createElement('div'); out.className = 'sp-out'; document.body.appendChild(out);
  const dot = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 8), new THREE.MeshBasicMaterial({ color: 0xff00aa, depthTest: false })); dot.renderOrder = 9; dot.visible = false; scene.add(dot);
  let on = false; const ray = new THREE.Raycaster(), pt = new THREE.Vector2(), canv = new Map();
  sb.onclick = () => { on = !on; sb.classList.toggle('on', on); if (!on) { out.style.display = 'none'; dot.visible = false; } };
  const pixels = img => {   // 絵を1回だけ読み出しておく
    if (canv.has(img)) return canv.get(img);
    const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0);
    const r = { c, g, w: c.width, h: c.height }; canv.set(img, r); return r;
  };
  const toLab = (r, g, b) => { const v = [r, g, b].map(c => c / 255).map(c => c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
    const x = (0.4124 * v[0] + 0.3576 * v[1] + 0.1805 * v[2]) / 0.95047, y = 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2], z = (0.0193 * v[0] + 0.1192 * v[1] + 0.9505 * v[2]) / 1.08883;
    const f = t => t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116; return [116 * f(y) - 16, 500 * (f(x) - f(y)), 200 * (f(y) - f(z))]; };
  const toHsv = (r, g, b) => { r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; let h = 0;
    if (d) h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; return [(h * 60 + 360) % 360, mx ? d / mx : 0, mx]; };
  let down = null; ren.domElement.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; });
  ren.domElement.addEventListener('pointerup', e => {
    if (!on || !down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 8) return;   // 回すために指を動かした時は拾わない
    pt.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
    ray.setFromCamera(pt, cam);
    const hit = ray.intersectObjects(scene.children, true).find(h => h.object.isMesh && h.uv && h.object.material && h.object.material.map);
    if (!hit) return;
    const img = hit.object.material.map.image, P = pixels(img);
    const u = ((hit.uv.x % 1) + 1) % 1, v = ((hit.uv.y % 1) + 1) % 1;   // glTF の絵は上下そのまま
    const px = Math.min(P.w - 1, Math.floor(u * P.w)), py = Math.min(P.h - 1, Math.floor(v * P.h));
    const d = P.g.getImageData(Math.max(0, px - 1), Math.max(0, py - 1), 3, 3).data; let r = 0, g = 0, b = 0;
    for (let i = 0; i < d.length; i += 4) { r += d[i]; g += d[i + 1]; b += d[i + 2]; } const n = d.length / 4; r = Math.round(r / n); g = Math.round(g / n); b = Math.round(b / n);
    const [h, sv, vv] = toHsv(r, g, b), sum = Math.max(r + g + b, 1), lab = toLab(r, g, b), hex = '#' + [r, g, b].map(c => c.toString(16).padStart(2, '0')).join('');
    dot.position.copy(hit.point); dot.visible = true;
    out.style.display = 'block';
    out.innerHTML = `<span class=sw style="background:${hex}"></span><b>${hex}</b>　色相 ${h.toFixed(0)}°　鮮やかさ ${sv.toFixed(2)}　明るさ ${vv.toFixed(2)}<br>
      赤の割合 ${(r / sum).toFixed(2)}　緑 ${(g / sum).toFixed(2)}　青 ${(b / sum).toFixed(2)}　(Lab ${lab.map(x => x.toFixed(0)).join(', ')})<br>
      <button data-a=h>今のタブの色相をこの色に</button><button data-a=c>今のタブの新しい色をこの色に</button><button data-a=x>閉じる</button>`;
    out.onclick = ev => {
      const a = ev.target.dataset && ev.target.dataset.a; if (!a) return;
      if (a === 'x') { out.style.display = 'none'; dot.visible = false; return; }
      window.dispatchEvent(new CustomEvent('spoit', { detail: { a, h, lab: lab.map(x => Math.round(x)) } }));
    };
  });
}
