// 運営の配置モード: 物を選んで地面をタップ=置く。置いてある物(最初からある物も)をタップ=選ぶ、ドラッグ=動かす。回す・大きさ・消す
import * as THREE from 'three';
import { placeModel, groundDecal, variantMaterial, VARIANTS, LABELS } from '../world/bldglb.js';
import { REG, PLACED, saveEdits, setItem, regObj, itemOfHit, hitTargets, resetAll, exportText } from '../world/edits.js';

// 種類ごとの一覧: [名前, 表示, 大きさ(長い辺 m。h:高さで合わせる), 色違いの番号]
const CAT = {
  建物: [['vhouse', '家 色1', 7, 0], ['vhouse', '家 色2', 7, 1], ['vhouse', '家 色3', 7, 2], ['vshop', 'お店 色1', 7, 0], ['vshop', 'お店 色2', 7, 1], ['vshop', 'お店 色3', 7, 2],
    ['gapt1', 'アパート 色1', 9, 0], ['gapt1', 'アパート 色2', 9, 1], ['cafe', 'カフェ', 10], ['shop', 'お店(大)', 10], ['home', '家(大)', 10], ['library', '図書館', 12], ['cinema', '映画館', 12],
    ['gamecenter', 'ゲームセンター', 12], ['school', '学校', 16], ['shrine_u', '神社', 10], ['tent', '占いの館', 5]],
  自然: [['tree1', '木1', 4], ['tree2', '木2', 4], ['tree3', '木3', 4], ['tree_bare', '葉のない木', 4], ['rock', '石', 0.8], ['rockf', '岩', 1.9], ['flowerbed', '花壇', 4.6]],
  草: [['grass1.webp', '草1', 3], ['grass2.webp', '草2', 3], ['grass3.webp', '草3', 3]],
  小物: [['bench', 'ベンチ', 1.8], ['clock', '時計台', { h: 4.9 }], ['piano', 'ピアノ', 1.66], ['saisen', '賽銭箱', 1.6], ['fountain', '噴水', 6]],
};
const FLAT = n => n.endsWith('.webp');
const SOLID = n => !FLAT(n) && n !== 'flowerbed';

export function createPlacer({ root, canvas, camera, scene, colliders, toast, enabled }) {
  // 端末に保存してある「新しく置いた物」を出す
  const make = (p) => {
    p._b = { ry: p.ry || 0, s: p.s || 1 };
    const key = 'new:' + p.id, label = (LABELS[p.name] || p.name) + (p.vi ? ' 色' + (p.vi + 1) : '');
    if (FLAT(p.name)) { const m = groundDecal(scene, p.name, p.x, p.z, p.len * p.s, p.ry, 0.04, null, true); regObj(key, label, m, p.x, p.z, p.len * p.s / 2); return; }
    const fit = typeof p.len === 'object' ? { h: p.len.h * p.s, noReg: true } : { len: p.len * p.s, noReg: true };
    const L = (fit.len || fit.h);
    if (SOLID(p.name)) colliders.push({ cx: p.x, cz: p.z, r: L * 0.35, h: 2 });
    placeModel(scene, p.name, p.x, p.z, p.ry, fit, r => {
      if (VARIANTS[p.name] && p.vi) r.traverse(n => { if (n.isMesh) n.material = variantMaterial(n.material, p.name, p.vi, n.geometry); });
      const it = regObj(key, label, r, p.x, p.z, L / 2 + 0.5); if (sel === it) ring();
    });
  };
  if (enabled) PLACED.forEach(make);

  let open = false, panel = null, armed = null, sel = null, tab = '建物', drag = null, down = null, resetArm = false;
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), gp = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), pt = new THREE.Vector3();
  const setRay = e => { const r = canvas.getBoundingClientRect(); ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(ndc, camera); };
  const ground = e => { setRay(e); return ray.ray.intersectPlane(gp, pt) ? pt.clone() : null; };
  // 選んでいる物の足もとに輪
  const rg = new THREE.Mesh(new THREE.RingGeometry(0.92, 1, 48), new THREE.MeshBasicMaterial({ color: 0xff5a8a, transparent: true, opacity: 0.9, depthTest: false }));
  rg.rotation.x = -Math.PI / 2; rg.renderOrder = 9; rg.visible = false; scene.add(rg);
  const ring = () => { if (!sel || sel.del) { rg.visible = false; return; } const r = Math.max(0.6, sel.rad * sel.s * 0.8); rg.scale.set(r, r, 1); rg.position.set(sel.x, 0.08, sel.z); rg.visible = open; };

  const css = `.tw-plc{position:absolute;left:0;right:0;bottom:0;z-index:60;background:#141a36ee;color:#fff;font:14px/1.3 sans-serif;padding:8px 8px calc(8px + env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:6px;touch-action:manipulation}
.tw-plc .r{display:flex;gap:6px;align-items:center}.tw-plc .sc{overflow-x:auto;flex-wrap:nowrap;-webkit-overflow-scrolling:touch;padding-bottom:2px}
.tw-plc button{flex:none;background:#2a3366;color:#fff;border:1px solid #6b78c9;border-radius:10px;padding:7px 10px;font:inherit}
.tw-plc button.on{background:#ff5a8a;border-color:#ffd0de}.tw-plc .st{font-size:12px;opacity:.9;min-height:16px}.tw-plc .sp{flex:1}`;
  const render = () => {
    if (!panel) return;
    const it = sel;
    panel.innerHTML = `<div class="r">${Object.keys(CAT).map(k => `<button data-tab="${k}" class="${k === tab ? 'on' : ''}">${k}</button>`).join('')}<span class="sp"></span><button data-a="close">おわる</button></div>
<div class="r sc">${CAT[tab].map((c, i) => `<button data-i="${i}" class="${armed && armed[0] === c[0] && armed[1] === c[1] ? 'on' : ''}">${c[1]}</button>`).join('')}</div>
<div class="st">${armed ? `「${armed[1]}」: 地面をタップすると置けます(もう一度押すとやめる)` : it ? `えらんでいる物: ${it.label}(ドラッグで動かす)` : '置く物を選ぶか、置いてある物をタップしてください'}</div>
<div class="r sc">${it ? `<button data-a="l">⟲ 回す</button><button data-a="r">⟳ 回す</button><button data-a="sm">小さく</button><button data-a="bg">大きく</button><button data-a="del">消す</button><button data-a="un">この物を元に戻す</button>` : ''}<span class="sp"></span><button data-a="exp">書き出し</button><button data-a="reset">${resetArm ? 'もう一度押すと全部元に戻す' : '全部元に戻す'}</button></div>`;
  };
  const onClick = e => {
    const b = e.target.closest('button'); if (!b) return; e.stopPropagation();
    if (b.dataset.tab) { tab = b.dataset.tab; render(); return; }
    if (b.dataset.i != null) { const c = CAT[tab][+b.dataset.i]; armed = armed && armed[0] === c[0] && armed[1] === c[1] ? null : c; if (armed) { sel = null; ring(); } render(); return; }
    const a = b.dataset.a; if (a !== 'reset') resetArm = false;
    if (a === 'close') { close(); return; }
    if (a === 'exp') { const t = exportText(); (navigator.clipboard?.writeText(t) || Promise.reject()).then(() => toast('配置をコピーしました'), () => { prompt('この文字をコピーしてください', t); }); return; }
    if (a === 'reset') { if (!resetArm) { resetArm = true; render(); return; } resetAll(); location.reload(); return; }
    if (!sel) return;
    if (a === 'l') setItem(sel, { ry: sel.ry + Math.PI / 12 });
    if (a === 'r') setItem(sel, { ry: sel.ry - Math.PI / 12 });
    if (a === 'sm') setItem(sel, { s: Math.max(0.2, sel.s / 1.1) });
    if (a === 'bg') setItem(sel, { s: Math.min(5, sel.s * 1.1) });
    if (a === 'del') { setItem(sel, { del: true }); toast(sel.label + ' を消しました'); sel = null; }
    if (a === 'un') setItem(sel, { x: sel.x0, z: sel.z0, ry: 0, s: 1, del: false });
    ring(); render();
  };
  const stop = e => { e.stopPropagation(); e.preventDefault?.(); };
  const onDown = e => {
    if (!open || e.target !== canvas || !e.isPrimary) return;
    setRay(e);
    const hs = ray.intersectObjects(hitTargets().filter(o => o.visible !== false), true);
    const it = hs.length ? itemOfHit(hs[0]) : null;
    if (it && !armed) { sel = it; const g = ground(e); drag = { it, gx: g ? g.x : it.x, gz: g ? g.z : it.z, x: it.x, z: it.z, moved: false }; ring(); render(); stop(e); return; }
    if (armed) { down = { x: e.clientX, y: e.clientY }; stop(e); }
  };
  const onMove = e => {
    if (!open) return;
    if (drag) { const g = ground(e); if (g) { drag.moved = true; drag.it.x = drag.x + g.x - drag.gx; drag.it.z = drag.z + g.z - drag.gz; for (const p of drag.it.parts) p.apply(); ring(); } stop(e); return; }
    if (down) stop(e);
  };
  const onUp = e => {
    if (!open) return;
    if (drag) { const d = drag; drag = null; if (d.moved) setItem(d.it, { x: d.it.x, z: d.it.z }); stop(e); return; }
    if (down) { const d = down; down = null; stop(e); if (Math.hypot(e.clientX - d.x, e.clientY - d.y) > 12) return;
      const g = ground(e); if (!g || !armed) return;
      const p = { id: Date.now().toString(36) + Math.floor(Math.random() * 1e3), name: armed[0], len: armed[2], vi: armed[3] || 0, x: +g.x.toFixed(2), z: +g.z.toFixed(2), ry: 0, s: 1 };
      PLACED.push(p); saveEdits(); make(p); sel = REG.get('new:' + p.id) || null; ring(); render(); }
  };
  root.addEventListener('pointerdown', onDown, true);
  window.addEventListener('pointermove', onMove, true);
  window.addEventListener('pointerup', onUp, true);
  const close = () => { open = false; armed = null; sel = null; drag = down = null; rg.visible = false; panel?.remove(); panel = null; };
  return {
    open() {
      if (open) return; open = true;
      if (!document.getElementById('tw-plc-css')) { const st = document.createElement('style'); st.id = 'tw-plc-css'; st.textContent = css; document.head.appendChild(st); }
      panel = document.createElement('div'); panel.className = 'tw-plc'; panel.addEventListener('click', onClick);
      panel.addEventListener('pointerdown', e => e.stopPropagation()); root.appendChild(panel); render();
    },
    get isOpen() { return open; },
    screenOf(key) { const it = REG.get(key); if (!it) return null; const v = new THREE.Vector3(it.x, 0.5, it.z).project(camera), r = canvas.getBoundingClientRect(); return [r.left + (v.x + 1) / 2 * r.width, r.top + (1 - v.y) / 2 * r.height]; },   // 点検用
    items: () => [...REG.values()].map(i => [i.key, i.label, +i.x.toFixed(2), +i.z.toFixed(2), +i.ry.toFixed(2), +i.s.toFixed(2), i.del]),   // 点検用
  };
}
