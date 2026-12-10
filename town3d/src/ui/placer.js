// 運営の配置モード: 物を選んで地面をタップ=置く。置いてある物(最初からある物も)をタップ=選ぶ
// 画面の上半分=視点(いつでも)、下半分=配置。1本指=回す(左右=地面に対して水平・上下=縦。軸は1本だけ)、2本指=動かす(横から:上下=鉛直/左右=視点の左右、上から:上=奥/下=手前/左右)、ピンチ=大きさ
// 何もない所をタップ=選ぶのをやめる(やめれば、いつもどおり視点を動かせる)。数値入力・色を変える(スポイト)もここ
import * as THREE from 'three';
import { placeModel, groundDecal, variantMaterial, VARIANTS, LABELS } from '../world/bldglb.js';
import { REG, PLACED, EDITS, saveEdits, setItem, regObj, itemOfHit, hitTargets, resetAll, exportText, lowestY, setKindCol, saveToProd, ghToken } from '../world/edits.js';
import { COL0, pickColor, hueOf, hexToLin, linToHex, resultOf, deltaTo } from '../world/recol.js';

// 種類ごとの一覧: [名前, 表示, 大きさ(長い辺 m。{h}は高さで合わせる), 色違いの番号]
const CAT = {
  建物: [['vhouse', '家 色1', 7, 0], ['vhouse', '家 色2', 7, 1], ['vhouse', '家 色3', 7, 2], ['vshop', 'お店 色1', 7, 0], ['vshop', 'お店 色2', 7, 1], ['vshop', 'お店 色3', 7, 2],
    ['gapt1', 'アパート 色1', 9, 0], ['gapt1', 'アパート 色2', 9, 1], ['cafe', 'カフェ', 10], ['shop', 'お店(大)', 10], ['home', '家(大)', 10], ['library', '図書館', 12], ['cinema', '映画館', 12],
    ['gamecenter', 'ゲームセンター', 12], ['school', '学校', 16], ['shrine_u', '神社', 10], ['tent', '占いの館', 5]],
  自然: [['flowers', '花', 0.7], ['tree1', '木1', 4], ['tree2', '木2', 4], ['tree3', '木3', 4], ['tree_bare', '葉のない木', 4], ['rock', '石', 0.8], ['rockf', '岩', 1.9], ['flowerbed', '花壇', 4.6]],
  草: [['grass1.webp', '草1', 3], ['grass2.webp', '草2', 3], ['grass3.webp', '草3', 3]],
  小物: [['bench', 'ベンチ', 1.8], ['clock', '時計台', { h: 4.9 }], ['piano', 'ピアノ', 1.66], ['saisen', '賽銭箱', 1.6], ['fountain', '噴水', 6]],
};
const FLAT = n => n.endsWith('.webp');
const SOLID = n => !FLAT(n) && n !== 'flowerbed';
const D = Math.PI / 180;
const FIELDS = { s: ['大きさ', '%', v => v * 100, v => v / 100], y: ['高さ', 'cm', v => v * 100, v => v / 100], ry: ['向き', '°', v => v / D, v => v * D], rx: ['前後', '°', v => v / D, v => v * D], rz: ['左右', '°', v => v / D, v => v * D], x: ['横(x)', 'm', v => v, v => v], z: ['奥(z)', 'm', v => v, v => v] };
const CFIELDS = { dh: ['色相', '°', -180, 180, 1], ds: ['彩度', '%', 0, 300, 1], dv: ['明るさ', '%', 0, 300, 1], w: ['範囲', '°', 1, 180, 1], f: ['ぼかし', '°', 0, 90, 1], et: ['塗らない範囲', '', 0, 60, 1] };

export function createPlacer({ root, canvas, camera, scene, colliders, env, groundMats, toast: toast0, enabled, far: farCam }) {   // far: 町の外を見る視点(上空から。main.js が渡す)
  let farOn = false;
  const toGround = (m, flag) => { if (!groundMats || !m) return; m.userData[flag] = true; (groundMats.add || (q => groundMats.push(q)))(m); };   // 季節の色合わせ(草の絵=冬は雪、石=冬は少し白く)
  // 知らせは、操作板の説明の行にも4秒出す(町の知らせが操作板の裏に隠れても見えるように)
  let flash = null, flashT = 0;
  const toast = m => { flash = m; clearTimeout(flashT); flashT = setTimeout(() => { flash = null; sync(); }, 4000); sync(); try { toast0(m); } catch (e) { } };
  // 新しく置いた物を出す(置いた点を元の位置にして、向き・高さなどは変更として当てる)
  const make = (p) => {
    const key = 'new:' + p.id, label = (LABELS[p.name] || p.name) + (p.vi ? ' 色' + (p.vi + 1) : '');
    const x0 = p.x0 ?? p.x, z0 = p.z0 ?? p.z;
    const done = it => setItem(it, { x: p.x, z: p.z, y: p.y || 0, ry: p.ry || 0, rx: p.rx || 0, rz: p.rz || 0, s: p.s || 1, col: p.col || null });
    if (FLAT(p.name)) { const m = groundDecal(scene, p.name, x0, z0, p.len, 0, 0.04, null, true); toGround(m.material, 'texGreen'); const it = regObj(key, label, m, x0, z0, p.len / 2); it.newKind = p.name; it.kcol = EDITS['#kind:' + p.name]?.col || null; done(it); return; }
    const fit = typeof p.len === 'object' ? { h: p.len.h, noReg: true } : { len: p.len, noReg: true };
    const L = fit.len || fit.h;
    if (SOLID(p.name)) colliders.push({ cx: x0, cz: z0, r: L * 0.35, h: 2 });
    placeModel(scene, p.name, x0, z0, 0, fit, r => {
      if (p.name === 'rock' || p.name === 'rockf') r.traverse(n => { if (n.isMesh) toGround(n.material, 'rock'); });
      if (VARIANTS[p.name] && p.vi) r.traverse(n => { if (n.isMesh) n.material = variantMaterial(n.material, p.name, p.vi, n.geometry); });
      { const it = regObj(key, label, r, x0, z0, L / 2 + 0.5); it.newKind = p.name; it.kcol = EDITS['#kind:' + p.name]?.col || null; done(it); } if (sel && sel.key === key) { sel = REG.get(key); sync(); }
    });
  };
  if (enabled) PLACED.slice().forEach(make);

  let line = null, axis = null, bar = null, light = 0, hour0 = null;   // light: 0=色を見る用の固定の光 / 1〜4=町の光(朝・昼・夕方・夜)
  const LIGHTS = [['固定', null], ['朝', 8], ['昼', 12], ['夕方', 17], ['夜', 21]];
  const setLight = () => { if (!env) return; const [, h] = LIGHTS[light]; env.edit = { fixed: h == null, prevShadow: env.edit?.prevShadow }; env.hour = h ?? hour0; };   // axis: null=自動 / 'x' / 'y' / 'z'
  const AX = { x: new THREE.Vector3(1, 0, 0), y: new THREE.Vector3(0, 1, 0), z: new THREE.Vector3(0, 0, 1) };
  // 指の動き(ピクセル)を、軸の向きの動き(m)にする: 軸を画面に写した向きへの成分
  const axMove = (A, dx, dy) => { const r = canvas.getBoundingClientRect(), p0 = new THREE.Vector3(sel.x, sel.y, sel.z), p1 = p0.clone().add(A);
    p0.project(camera); p1.project(camera); const sx = (p1.x - p0.x) * r.width / 2, sy = -(p1.y - p0.y) * r.height / 2, l2 = sx * sx + sy * sy;
    return l2 < 1e-6 ? 0 : (dx * sx + dy * sy) / l2; };
  let open = false, panel = null, armed = null, sel = null, tab = '建物', showNum = false, showCol = false, dropper = null, resetArm = false;
  const ptrs = new Map(); let g = null;
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), gp = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), pt = new THREE.Vector3();
  const setRay = (x, y) => { const r = canvas.getBoundingClientRect(); ndc.set(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1); ray.setFromCamera(ndc, camera); };
  const ground = (x, y) => { setRay(x, y); return ray.ray.intersectPlane(gp, pt) ? pt.clone() : null; };
  const hitAt = (x, y, only) => { setRay(x, y); const ts = only ? only.parts.map(p => p.hit) : hitTargets().filter(o => o.visible !== false); const hs = ray.intersectObjects(ts, true); return hs.length ? hs[0] : null; };
  // 選んでいる物の足もとに輪
  const rg = new THREE.Mesh(new THREE.RingGeometry(0.92, 1, 48), new THREE.MeshBasicMaterial({ color: 0xff5a8a, transparent: true, opacity: 0.9, depthTest: false }));
  rg.rotation.x = -Math.PI / 2; rg.renderOrder = 9; rg.visible = false; scene.add(rg);
  const ring = () => { if (!sel || sel.del || !open) { rg.visible = false; return; } const r = Math.max(0.6, sel.rad * sel.s * 0.8); rg.scale.set(r, r, 1); rg.position.set(sel.x, 0.08, sel.z); rg.visible = true; };
  // 地面からのすき間(一番下の点): 説明の行と輪の色で見せる。重いので、動かしている間は0.1秒に1回だけ測る
  let gap = null, gapT = 0;
  const measure = (force) => { if (!sel) { gap = null; return; } const now = performance.now(); if (!force && now - gapT < 100) return; gapT = now; const mn = lowestY(sel); gap = isFinite(mn) ? mn : null;
    rg.material.color.setHex(gap == null ? 0xff5a8a : Math.abs(gap) < 0.02 ? 0x37d67a : gap > 0 ? 0xffa94d : 0xff4d4d); };
  const gapText = () => gap == null ? '' : Math.abs(gap) < 0.02 ? '接地 ' : gap > 0 ? `浮いている +${Math.round(gap * 100)}cm ` : `めりこみ ${Math.round(gap * 100)}cm `;
  const live = ch => { Object.assign(sel, ch); for (const p of sel.parts) p.apply(); ring(); measure(); sync(); };   // ドラッグ中(保存は指をはなしたとき)
  // 1つ戻る: 変える前の状態を積んでおく(何回でも戻れる)
  const undo = []; let base = null;
  const snap = it => ({ x: it.x, z: it.z, y: it.y, ry: it.ry, rx: it.rx, rz: it.rz, s: it.s, col: it.col ? { ...it.col } : null, del: it.del, lock: !!it.lock, lcol: it.lcol ? { ...it.lcol } : null });
  const pushU = e => { const L = undo[undo.length - 1], now = performance.now(); if (L && e.key && L.key === e.key && L.type === 'state' && now - L.t < 700) { L.t = now; return; } e.t = now; undo.push(e); if (undo.length > 200) undo.shift(); };   // 続けて動かしたスライダーなどは1回分にまとめる
  const setItemU = (it, ch) => {
    const pre = it === sel && base ? base : snap(it), pl = it.key.startsWith('new:') ? PLACED.find(q => 'new:' + q.id === it.key) : null;
    const n0 = undo.length; pushU({ type: 'state', key: it.key, pre, pl: pl ? { ...pl } : null });
    setItem(it, ch); if (it === sel) base = snap(sel);
    if (undo.length > n0 && JSON.stringify(pre) === JSON.stringify(snap(it))) undo.pop();   // 何も変わらなかった操作は積まない
  };
  const doUndo = () => {
    const e = undo.pop(); if (!e) { toast('これ以上は戻れません'); return; }
    if (e.type === 'state') { const it = REG.get(e.key); if (it) { if (e.pl && !e.pre.del && !PLACED.find(q => q.id === e.pl.id)) PLACED.push(e.pl); setItem(it, e.pre); if (it === sel) base = snap(it); if (e.pre.del && sel === it) sel = null; } }
    else if (e.type === 'place') { const it = REG.get(e.key); if (it) { setItem(it, { del: true }); if (sel === it) sel = null; } }
    else if (e.type === 'multi') { for (const [k, pre] of e.list) { const it = REG.get(k); if (it) setItem(it, pre); } if (sel) base = snap(sel); }
    else if (e.type === 'kind') { setKindCol(e.kind, e.prev); for (const [k, c] of e.cols) { const it = REG.get(k); if (it && c) setItem(it, { col: c }); } if (sel) base = snap(sel); }
    measure(true); ring(); render(); toast(`1つ戻しました(あと${undo.length}回戻れます)`);
  };
  const commit = () => { if (sel) { setItemU(sel, {}); measure(true); } };

  const css = `.tw-plc{position:absolute;left:0;right:0;bottom:0;z-index:60;background:#141a36ee;color:#fff;font:14px/1.3 sans-serif;padding:8px 8px calc(8px + env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:6px;max-height:46vh;overscroll-behavior:contain;overflow-y:auto;touch-action:pan-y}
.tw-plc>*{flex:none}.tw-plc.sheet{max-height:62vh}.tw-plc .r{display:flex;gap:6px;align-items:center}.tw-plc .sc{overflow-x:auto;flex-wrap:nowrap;-webkit-overflow-scrolling:touch;padding-bottom:2px;touch-action:pan-x pan-y}
.tw-plc button{flex:none;background:#2a3366;color:#fff;border:1px solid #6b78c9;border-radius:10px;padding:7px 10px;font:inherit}
.tw-plc button.on{background:#ff5a8a;border-color:#ffd0de}.tw-plc .st{font-size:12px;opacity:.9;min-height:16px}.tw-plc .sp{flex:1}
.tw-plc .g{display:grid;grid-template-columns:repeat(2,1fr);gap:4px 10px}.tw-plc label{display:flex;align-items:center;gap:4px;font-size:12px}
.tw-plc input[type=number]{width:72px;background:#0d1230;color:#fff;border:1px solid #6b78c9;border-radius:6px;padding:4px;font:inherit}
.tw-plc input[type=range]{flex:1;min-width:90px}.tw-plc .cl label{display:grid;grid-template-columns:5.5em 1fr 5.5em;gap:6px}.tw-plc .cl span{white-space:nowrap}
.tw-plc-bar{position:absolute;left:6px;top:calc(50% + 14px);height:200px;width:44px;z-index:61;display:none;flex-direction:column;align-items:center;justify-content:space-between;background:#141a36cc;border:1px solid #6b78c9;border-radius:22px;padding:6px 0;color:#fff;font:11px sans-serif;touch-action:none}
.tw-plc-bar i{width:30px;height:30px;border-radius:50%;background:#ff5a8a;border:2px solid #fff;display:block}
.tw-plc-mid{position:absolute;left:0;right:0;top:50%;height:0;border-top:1px dashed #ffffff99;z-index:59;pointer-events:none;display:flex;justify-content:space-between;padding:0 8px;font:11px sans-serif;color:#fff;text-shadow:0 0 3px #000}
.tw-plc .st{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tw-plc .sw{display:inline-block;width:16px;height:16px;border-radius:4px;border:1px solid #fff;vertical-align:middle}`;
  let colClip = null;   // 色をコピーしたもの
  const col = () => ({ ...COL0, ...(sel.col || sel.kcol || {}) });
  const rgbCss = c => `rgb(${c.map(v => Math.round(Math.pow(Math.max(0, v), 1 / 2.2) * 255)).join(',')})`;
  const status = () => flash ? flash : armed ? `「${armed[1]}」: 地面をタップすると置けます(もう一度押すとやめる)`
    : dropper ? (dropper === 'pick' ? '変えたい色の所を、物の上でタップしてください' : '塗りたくない色の所を、物の上でタップしてください')
    : sel ? `${gapText()}${sel.lock ? '🔒 ' : ''}${sel.label}: 下半分で 1本指=回す(左右=水平/上下=縦) 2本指=動かす ピンチ=大きさ(上半分は視点)`
    : '置く物を一覧から選ぶか、置いてある物をダブルタップ/長押しで選んでください(とじるまで続きます)';
  const render = () => {
    if (!panel) return;
    const it = sel, c = it && col();
    const sheet = !!(it && (showNum || showCol));   // 色・数値を開いているときは、タブと一覧を隠して、その中身だけ見せる
    panel.classList.toggle('sheet', sheet);
    panel.innerHTML = `${sheet ? `<div class="r"><button data-a="${showCol ? 'col' : 'num'}">← ${showCol ? '色' : '数値'}を閉じる</button><span class="sp"></span><button data-a="undo">↩ 戻る</button><button data-a="close">とじる</button></div>` : `<div class="r"><div class="r sc" style="flex:1;min-width:0">${Object.keys(CAT).map(k => `<button data-tab="${k}" class="${k === tab ? 'on' : ''}">${k}</button>`).join('')}<button data-a="light">光: ${LIGHTS[light][0]}</button>${farCam ? `<button data-a="far" class="${farOn ? 'on' : ''}">町の外</button>` : ''}</div><button data-a="undo">↩ 戻る</button><button data-a="close">とじる</button></div>
${farOn ? `<div class="r sc"><span>視点</span><button data-fv="l">◀</button><button data-fv="f">▲</button><button data-fv="b">▼</button><button data-fv="r">▶</button><button data-fv="in">寄る</button><button data-fv="out">引く</button><button data-fv="sel"${sel ? '' : ' disabled'}>選んだ物へ</button></div>` : ''}
<div class="r sc">${CAT[tab].map((c, i) => `<button data-i="${i}" class="${armed && armed[0] === c[0] && armed[1] === c[1] ? 'on' : ''}">${c[1]}</button>`).join('')}</div>`}
<div class="st"></div>
${it || armed ? `<div class="r sc"><button data-a="end">おわる</button>${it ? `<button data-a="lock">${it.lock ? '🔓 ロック解除' : '🔒 ロック'}</button><button data-a="skind">大きさを同じ種類に全部</button><button data-a="level">平行にそろえる</button>${[[null, '自動'], ['x', '横(X)'], ['y', '上下(Y)'], ['z', '奥(Z)']].map(([k, t]) => `<button data-ax="${k || ''}" class="${axis === k ? 'on' : ''}">${t}</button>`).join('')}<button data-a="fit">地面にフィット</button><button data-a="num" class="${showNum ? 'on' : ''}">数値</button><button data-a="col" class="${showCol ? 'on' : ''}">色</button><button data-a="del">消す</button><button data-a="un">この物を元に戻す</button>` : ''}</div>
${showNum && it ? `<div class="g">${Object.entries(FIELDS).map(([k, [t, u]]) => `<label>${t}<input type="number" step="any" data-f="${k}">${u}</label>`).join('')}</div>` : ''}
${showCol && it ? `<div class="r sc"><span>変える色</span><button data-a="pick" class="${dropper === 'pick' ? 'on' : ''}">スポイト</button><span class="sw" data-sw="src"></span><input type="text" data-hex="src" placeholder="#RRGGBB" style="width:86px"><button data-a="all" class="${c.h < 0 ? 'on' : ''}">物全体</button></div>
<div class="r sc"><span>変えた後</span><input type="color" data-pk="dst"><input type="text" data-hex="dst" placeholder="#RRGGBB" style="width:86px"></div>
<div class="r sc"><span>塗らない色</span><button data-a="ex" class="${dropper === 'ex' ? 'on' : ''}">スポイト</button><span class="sw" data-sw="ex"></span><input type="text" data-hex="ex" placeholder="#RRGGBB" style="width:86px"><button data-a="noex">やめる</button></div>
<div class="r sc"><button data-a="ccopy">色をコピー</button><button data-a="cpaste"${colClip ? '' : ' disabled'}>色を貼る</button><button data-a="ckind">同じ種類に全部</button><button data-a="ckindoff">種類の色をやめる</button><button data-a="colreset">色を元に戻す</button></div>
<div class="cl">${Object.entries(CFIELDS).map(([k, [t, u, a, b, st]]) => `<label>${t}<input type="range" min="${a}" max="${b}" step="${st}" data-c="${k}"><span><input type="number" step="any" data-cn="${k}" style="width:52px">${u}</span></label>`).join('')}</div>` : ''}` : ''}
<div class="r sc"><button data-a="saveall">本番に全部保存</button>${it ? '<button data-a="saveone">今のだけ本番に保存</button>' : ''}<span class="sp"></span><button data-a="key">鍵</button><button data-a="exp">書き出し</button><button data-a="reset">${resetArm ? 'もう一度押すと全部元に戻す' : '全部元に戻す'}</button></div>`;
    sync();
  };
  const cval = (k, c) => k === 'ds' || k === 'dv' || k === 'et' ? c[k] * 100 : c[k];
  const cset = (k, v) => k === 'ds' || k === 'dv' || k === 'et' ? v / 100 : v;
  function sync() {   // 数字・説明だけ書きかえる(入力中の欄はそのまま)
    if (!panel) return;
    if (bar) {   // 上下バー: 真ん中の線から、下の操作板の上までに収める(せまいときは出さない)
      const rr = root.getBoundingClientRect(), top = rr.height / 2 + 14, bottom = panel.getBoundingClientRect().top - rr.top - 8, h = Math.min(200, bottom - top);
      bar.style.display = sel && h >= 90 ? 'flex' : 'none'; bar.style.height = h + 'px'; }
    const st = panel.querySelector('.st'); if (st) st.textContent = status();
    if (!sel) return;
    panel.querySelectorAll('[data-f]').forEach(el => { if (el !== document.activeElement) { const [, , to] = FIELDS[el.dataset.f]; el.value = +to(sel[el.dataset.f] || 0).toFixed(2); } });
    const c = col();
    panel.querySelectorAll('[data-c],[data-cn]').forEach(el => { if (el !== document.activeElement) el.value = +cval(el.dataset.c || el.dataset.cn, c).toFixed(1); });
    const setHex = (k, rgb) => { const el = panel.querySelector(`[data-hex=${k}]`); if (el && el !== document.activeElement) el.value = rgb ? linToHex(rgb) : ''; const sw = panel.querySelector(`[data-sw=${k}]`); if (sw) sw.style.background = rgb ? linToHex(rgb) : 'transparent'; };
    setHex('src', c.src || null); setHex('ex', c.ex || null);
    const dst = c.src ? resultOf(c.src, c) : null; setHex('dst', dst); const pk = panel.querySelector('[data-pk=dst]'); if (pk && pk !== document.activeElement) pk.value = dst ? linToHex(dst) : '#ffffff';
  }
  const setCol = ch => setItemU(sel, { col: { ...col(), ...ch } });
  const onInput = e => {
    const el = e.target; if (!sel) return;
    if (el.dataset.f && e.type === 'change') { const v = parseFloat(el.value); if (isFinite(v)) { setItemU(sel, { [el.dataset.f]: FIELDS[el.dataset.f][3](v) }); ring(); measure(true); sync(); } }
    if ((el.dataset.hex || el.dataset.pk) && (e.type === 'change' || el.dataset.pk)) {   // コード・色選択で指定
      const which = el.dataset.hex || el.dataset.pk, rgb = hexToLin(el.value); if (!rgb) { toast('#RRGGBB の形で入れてください'); return; }
      if (which === 'src') setCol({ src: rgb, h: hueOf(rgb) });
      else if (which === 'ex') setCol({ ex: rgb });
      else { const c = col(); if (!c.src) { toast('先に「変える色」をスポイトかコードで決めてください'); return; } setCol(deltaTo(c.src, rgb)); }
      sync(); return;
    }
    const k = el.dataset.c || el.dataset.cn; if (k) { const v = parseFloat(el.value); if (isFinite(v)) { setCol({ [k]: cset(k, v) }); sync(); } }
  };
  const select = it => { sel = it; base = snap(it); dropper = null; ring(); measure(true); render(); };
  const onClick = e => {
    const b = e.target.closest('button'); if (!b) return; e.stopPropagation();
    if (b.dataset.tab) { tab = b.dataset.tab; render(); return; }
    if (b.dataset.ax != null) { axis = b.dataset.ax || null; render(); return; }
    if (b.dataset.i != null) { const c = CAT[tab][+b.dataset.i]; armed = armed && armed[0] === c[0] && armed[1] === c[1] ? null : c; if (armed) { sel = null; dropper = null; ring(); } render(); return; }
    if (b.dataset.fv && farCam) { const v = b.dataset.fv; if (v === 'sel') { if (sel) farCam.to(sel.x, sel.z); } else if (v === 'in' || v === 'out') farCam.zoom(v === 'in' ? 0.75 : 1.33); else farCam.pan(v === 'l' ? -1 : v === 'r' ? 1 : 0, v === 'f' ? 1 : v === 'b' ? -1 : 0); return; }   // 町の外の視点を動かす
    const a = b.dataset.a; if (a !== 'reset') resetArm = false;
    if (a === 'far' && farCam) { farOn = !farOn; farOn ? farCam.on() : farCam.off(); toast(farOn ? '町の外: 上空から見ます。▲▼◀▶で視点を動かし、遠くの物もダブルタップで選べます' : 'ふだんの視点にもどしました'); render(); return; }
    if (a === 'close') { close(); return; }
    if (a === 'undo') { doUndo(); return; }
    if (a === 'light') { light = (light + 1) % LIGHTS.length; setLight(); render(); return; }   // 光: 固定 → 朝 → 昼 → 夕方 → 夜 → 固定
    if (a === 'end') { sel = null; armed = null; dropper = null; ring(); render(); return; }   // おわる: 選んでいる物だけ終わる(配置モードは続く)
    if (a === 'key') { const t = prompt('GitHubの鍵(このリポジトリに書きこめるトークン)を貼ってください。空にすると消します', ghToken.get()); if (t != null) { ghToken.set(t.trim()); toast(t.trim() ? '鍵を入れました' : '鍵を消しました'); } return; }
    if (a === 'saveall' || a === 'saveone') {
      if (!ghToken.get()) { toast('先に「鍵」を入れてください'); return; }
      const one = a === 'saveone' && sel ? sel.key : null; b.disabled = true; b.textContent = '保存中…';
      saveToProd(one).then(r => { toast(r.n ? `本番に保存しました(${r.n}件)。15分ほどで全員の町に出ます` : '本番と同じなので、保存する変更はありません'); }, er => { toast(er.message === 'no-token' ? '先に「鍵」を入れてください' : /40[13]/.test(er.message) ? '鍵が正しくないか、期限切れです' : '保存できませんでした(' + er.message + ')'); }).finally(() => render());
      return; }
    if (a === 'exp') { const t = exportText(); (navigator.clipboard?.writeText(t) || Promise.reject()).then(() => toast('配置をコピーしました'), () => { prompt('この文字をコピーしてください', t); }); return; }
    if (a === 'reset') { if (!resetArm) { resetArm = true; render(); return; } resetAll(); location.reload(); return; }
    if (!sel) return;
    if (a === 'num') showNum = !showNum;
    if (a === 'lock') { setItemU(sel, sel.lock ? { lock: false, lcol: null } : { lock: true, lcol: sel.col || sel.kcol || null }); toast(sel.lock ? `${sel.label} をロックしました(「同じ種類に全部」で変わりません)` : 'ロックを外しました'); }
    if (a === 'skind') { const kd = sel.kind || sel.newKind; if (kd) { const list = [...REG.values()].filter(i => (i.kind || i.newKind) === kd && i !== sel && !i.lock && !i.del); pushU({ type: 'multi', list: list.map(i => [i.key, snap(i)]) }); for (const i of list) setItem(i, { s: sel.s }); toast(`大きさを同じ種類の${list.length}個に当てはめました(ロック中は除く)`); } }
    if (a === 'level') { const q = v => Math.round(v / (Math.PI / 2)) * (Math.PI / 2); setItemU(sel, { rx: q(sel.rx), rz: q(sel.rz) }); }   // かたむきを90度きざみにそろえる(横の向きはそのまま)
    if (a === 'fit') { const mn = lowestY(sel); if (isFinite(mn)) setItemU(sel, { y: sel.y - mn }); }
    if (a === 'col') { showCol = !showCol; dropper = null; }
    if (a === 'pick' || a === 'ex') dropper = dropper === a ? null : a;
    if (a === 'all') setCol({ h: -1 });
    if (a === 'noex') setCol({ ex: null });
    if (a === 'colreset') setItemU(sel, { col: null });
    if (a === 'ccopy') { colClip = { ...col() }; toast('色をコピーしました'); }
    if (a === 'cpaste' && colClip) setItemU(sel, { col: { ...colClip } });
    if (a === 'ckind' || a === 'ckindoff') { const kd = sel.kind || sel.newKind; if (kd) { pushU({ type: 'kind', kind: kd, prev: EDITS['#kind:' + kd]?.col || null, cols: [...REG.values()].filter(i => (i.kind || i.newKind) === kd).map(i => [i.key, i.col ? { ...i.col } : null]) }); setKindCol(kd, a === 'ckind' ? { ...col() } : null); toast(a === 'ckind' ? `「${sel.label}」の種類すべてに当てはめました` : '種類の色をやめました'); } }
    if (a === 'del') { setItemU(sel, { del: true }); toast(sel.label + ' を消しました'); sel = null; }
    if (a === 'un') setItemU(sel, { x: sel.x0, z: sel.z0, y: 0, ry: 0, rx: 0, rz: 0, s: 1, col: null, del: false });
    measure(true); ring(); render();
  };
  const stop = e => { e.stopPropagation(); if (e.cancelable) e.preventDefault(); };
  // 2本指: 距離・角度・真ん中
  const two = () => { const [a, b] = [...ptrs.values()]; return { d: Math.hypot(b.x - a.x, b.y - a.y), a: Math.atan2(b.y - a.y, b.x - a.x), cx: (a.x + b.x) / 2, cy: (a.y + b.y) / 2 }; };
  const mid = () => { const r = canvas.getBoundingClientRect(); return r.top + r.height / 2; };   // ここより上=視点、下=配置
  // 今のカメラ: 上から見ているか(下向きが45度より深い)・画面の右・奥(地面の上で)
  const view = () => {
    const f = new THREE.Vector3(); camera.getWorldDirection(f);
    const top = f.y < -Math.SQRT1_2;
    const r = new THREE.Vector3().crossVectors(f, new THREE.Vector3(0, 1, 0)); if (r.lengthSq() < 1e-6) r.set(1, 0, 0); r.y = 0; r.normalize();
    const fw = new THREE.Vector3(-r.z, 0, r.x);   // 地面の上での「奥」
    return { top, r, fw };
  };
  const perPx = () => { const r = canvas.getBoundingClientRect(), d = camera.position.distanceTo(new THREE.Vector3(sel.x, sel.y, sel.z)); return 2 * d * Math.tan(camera.fov * D / 2) / r.height; };   // 物のところで1ピクセルが何m
  // 回転は1本の軸だけ: 世界の軸で回して、向き(ry,rx,rz)に戻す
  const Q = new THREE.Quaternion(), QA = new THREE.Quaternion(), EU = new THREE.Euler();
  const turn = (axis, ang) => { Q.setFromEuler(EU.set(sel.rx, sel.ry, sel.rz, 'YXZ')); QA.setFromAxisAngle(axis, ang); Q.premultiply(QA); EU.setFromQuaternion(Q, 'YXZ'); live({ rx: EU.x, ry: EU.y, rz: EU.z }); };
  const vAxis = () => view().r.clone();   // 縦回転の軸=今見ている視点の左右方向(地面と平行)。視点を回せば、好きな向きに倒せる
  const tapAt = (x, y) => {   // 1回のタップ: 置く / スポイト だけ(物を選ぶのは、ダブルタップか長押し)
    if (armed) { const gr = ground(x, y); if (!gr) return; const px = +gr.x.toFixed(2), pz = +gr.z.toFixed(2);
      const p = { id: Date.now().toString(36) + Math.floor(Math.random() * 1e3), name: armed[0], len: armed[2], vi: armed[3] || 0, x0: px, z0: pz, x: px, z: pz, y: 0, ry: 0, rx: 0, rz: 0, s: 1 };
      PLACED.push(p); saveEdits(); make(p); pushU({ type: 'place', key: 'new:' + p.id }); return; }
    if (dropper && sel) { const h = hitAt(x, y, sel); if (h) { const c = pickColor(h); if (!c) { toast('そこは透明です。色のある所をタップしてください'); return; } if (dropper === 'pick') setCol({ h: hueOf(c), src: c }); else setCol({ ex: c }); toast('色を拾いました'); dropper = null; render(); } }
  };
  const itemAt = (x, y) => { const h = hitAt(x, y); return h && itemOfHit(h); };
  const pickAt = (x, y, it0) => { const it = it0 || itemAt(x, y); if (it) { select(it); try { navigator.vibrate?.(15); } catch (e) { } } };
  // ダブルタップ・長押しを見る(視点の操作のじゃまはしない)
  let pr = null, lastTap = null;
  const press = e => { clearTimeout(pr?.tm); pr = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now(), done: false };
    if (!armed && !dropper) { const q = pr; q.it = itemAt(q.x, q.y);   // 押した時点で指の下にある物(長押しの間に視点が動いても、その物を選ぶ)
      q.tm = setTimeout(() => { if (pr === q && !q.moved && q.it) { q.done = true; pickAt(q.x, q.y, q.it); } }, 500); } };
  const pressMove = e => { if (pr && e.pointerId === pr.id && Math.hypot(e.clientX - pr.x, e.clientY - pr.y) > 8) { pr.moved = true; clearTimeout(pr.tm); } };
  const release = e => {
    const q = pr; if (!q || e.pointerId !== q.id) return; pr = null; clearTimeout(q.tm);
    if (q.done || q.moved || [...ptrs.keys()].some(k => k !== e.pointerId)) return;
    if (armed || dropper) { tapAt(e.clientX, e.clientY); return; }   // 置く・スポイトは、ゆっくりのタップでもよい
    const now = performance.now(); if (now - q.t > 350) return;
    if (lastTap && now - lastTap.t < 450 && Math.hypot(e.clientX - lastTap.x, e.clientY - lastTap.y) < 30) { lastTap = null; pickAt(e.clientX, e.clientY, q.it); return; }
    lastTap = { t: now, x: e.clientX, y: e.clientY };
  };
  const onDown = e => {
    if (!open || e.target !== canvas) return;
    if (e.isPrimary) press(e);
    // 上半分、または何も選んでいないとき(置く・スポイト以外)は、視点の操作にそのまま通す
    if ((e.clientY < mid() && !ptrs.size) || (!sel && !armed && !dropper)) return;
    stop(e); try { canvas.setPointerCapture?.(e.pointerId); } catch (er) { }
    ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY });
    if (ptrs.size === 1) g = { n: 1, sx: e.clientX, sy: e.clientY, lx: e.clientX, ly: e.clientY, tap: true, ch: false, ax: null };
    else if (ptrs.size === 2) { if (pr) { pr.moved = true; clearTimeout(pr.tm); } for (const q of ptrs.values()) { q.sx = q.x; q.sy = q.y; } g = { n: 2, kind: null, ...two(), tap: false, ch: g?.ch }; }
  };
  const onMove = e => {
    if (!open) return;
    pressMove(e);
    if (!ptrs.has(e.pointerId)) return;
    stop(e); const q = ptrs.get(e.pointerId); q.x = e.clientX; q.y = e.clientY; if (!g) return;
    if (g.n === 1 && ptrs.size === 1) {
      if (Math.hypot(e.clientX - g.sx, e.clientY - g.sy) > 6) g.tap = false;
      if (g.tap || !sel || dropper || armed) return;
      const dx = e.clientX - g.lx, dy = e.clientY - g.ly; g.lx = e.clientX; g.ly = e.clientY;
      if (!g.ax) g.ax = Math.abs(e.clientX - g.sx) >= Math.abs(e.clientY - g.sy) ? 'h' : 'v';   // 1回のドラッグでは、最初に動いた向きの軸だけ
      g.ch = true;
      if (axis) turn(AX[axis].clone(), (Math.abs(e.clientX - g.sx) >= Math.abs(e.clientY - g.sy) ? dx : dy) * D);   // 軸を選んでいるときは、その軸のまわりだけ
      else if (g.ax === 'h') turn(new THREE.Vector3(0, 1, 0), dx * D);   // 左右: 地面に対して水平に回る
      else turn(vAxis(), dy * D);   // 上下: 縦に回る
    } else if (g.n === 2 && ptrs.size === 2 && sel) {
      const t = two();
      if (!g.kind) {   // 少し動くまで待って、2本が同じ向きならドラッグ、反対向きならピンチ
        const [a, b] = [...ptrs.values()], va = [a.x - a.sx, a.y - a.sy], vb = [b.x - b.sx, b.y - b.sy];
        if (Math.max(Math.hypot(...va), Math.hypot(...vb)) < 12) return;
        g.kind = va[0] * vb[0] + va[1] * vb[1] > 0 ? 'drag' : 'pinch'; Object.assign(g, t); return;
      }
      if (g.kind === 'pinch') live({ s: Math.max(0.05, Math.min(20, sel.s * (t.d / Math.max(1, g.d)))) });
      else {
        const dx = t.cx - g.cx, dy = t.cy - g.cy, k = perPx(), v = view();
        if (axis) { const m = axMove(AX[axis], dx, dy); live({ x: sel.x + AX[axis].x * m, y: sel.y + AX[axis].y * m, z: sel.z + AX[axis].z * m }); }   // 軸を選んでいるときは、その向きにだけ
        else if (v.top) live({ x: sel.x + (v.r.x * dx - v.fw.x * dy) * k, z: sel.z + (v.r.z * dx - v.fw.z * dy) * k });   // 上から: 上=奥、下=手前、左右=左右
        else live({ x: sel.x + v.r.x * dx * k, z: sel.z + v.r.z * dx * k, y: sel.y - dy * k });   // 横から: 上下=鉛直、左右=視点の左右
      }
      Object.assign(g, t); g.ch = true;
    }
  };
  const onUp = e => {
    if (!open) return;
    release(e);
    if (!ptrs.has(e.pointerId)) return;
    stop(e); ptrs.delete(e.pointerId);
    if (ptrs.size === 1 && g?.n === 2) { const [q] = [...ptrs.values()]; g = { n: 1, sx: q.x, sy: q.y, lx: q.x, ly: q.y, tap: false, ch: true, ax: null }; return; }
    if (ptrs.size) return;
    const gg = g; g = null; if (gg?.ch) { commit(); render(); }
  };
  root.addEventListener('pointerdown', onDown, true);
  window.addEventListener('pointermove', onMove, true);
  window.addEventListener('pointerup', onUp, true);
  window.addEventListener('pointercancel', onUp, true);
  // 下半分で物を選んでいるときは、町のほうの拡大・縮小(ピンチ/ホイール)が動かないように。ホイールは大きさ
  root.addEventListener('wheel', e => { if (open && sel && e.target === canvas && e.clientY > mid()) { stop(e); live({ s: Math.max(0.05, sel.s * (e.deltaY < 0 ? 1.03 : 1 / 1.03)) }); clearTimeout(root._plw); root._plw = setTimeout(commit, 300); } }, { capture: true, passive: false });
  const lowTouch = e => open && (sel || armed) && e.target === canvas && [...e.touches].some(t => t.clientY > mid());
  root.addEventListener('touchstart', e => { if (lowTouch(e)) e.stopPropagation(); }, { capture: true });
  root.addEventListener('touchmove', e => { if (lowTouch(e)) { e.stopPropagation(); if (e.cancelable) e.preventDefault(); } }, { capture: true, passive: false });
  const close = () => { if (farOn && farCam) { farOn = false; farCam.off(); } if (env && env.edit) { env._editShadow = env.edit.prevShadow; env.edit = null; if (hour0 != null) env.hour = hour0; } hour0 = null; open = false; armed = null; sel = null; dropper = null; g = up = null; line?.remove(); line = null; bar?.remove(); bar = null; ptrs.clear(); rg.visible = false; panel?.remove(); panel = null; };
  return {
    open() {
      if (open) return; open = true;
      if (env) { hour0 = env.hour; light = 0; setLight(); try { env.setAmbient('clear', true); } catch (e) { } }   // 雨・曇りもすぐ晴れに   // 時間を止めて、色を見る用の光にする
      if (!document.getElementById('tw-plc-css')) { const st = document.createElement('style'); st.id = 'tw-plc-css'; st.textContent = css; document.head.appendChild(st); }
      panel = document.createElement('div'); panel.className = 'tw-plc'; panel.addEventListener('click', onClick);
      panel.addEventListener('input', onInput); panel.addEventListener('change', onInput);
      panel.addEventListener('pointerdown', e => e.stopPropagation()); root.appendChild(panel); render();
      bar = document.createElement('div'); bar.className = 'tw-plc-bar'; bar.innerHTML = '<span>上</span><i></i><span>下</span>'; root.appendChild(bar);
      { const knob = bar.querySelector('i'); let by = null, ly = 0;   // 上下バー: つまみを動かした分だけ上下(指を離すと真ん中にもどる)
        bar.addEventListener('pointerdown', e => { if (!sel) return; e.stopPropagation(); e.preventDefault(); by = ly = e.clientY; try { bar.setPointerCapture(e.pointerId); } catch (er) { } });
        bar.addEventListener('pointermove', e => { if (by == null || !sel) return; e.stopPropagation(); const d = e.clientY - ly; ly = e.clientY; live({ y: sel.y - d * perPx() }); knob.style.transform = `translateY(${Math.max(-80, Math.min(80, e.clientY - by))}px)`; });
        const end = e => { if (by == null) return; by = null; knob.style.transform = ''; commit(); render(); };
        bar.addEventListener('pointerup', end); bar.addEventListener('pointercancel', end); }
      line = document.createElement('div'); line.className = 'tw-plc-mid'; line.innerHTML = '<span>↑ 視点</span><span>↓ 配置</span>'; root.appendChild(line);
    },
    get isOpen() { return open; },
    labelAt: (x, y) => itemAt(x, y)?.label || null,   // 点検用
    dbg: () => ({ n: ptrs.size, ids: [...ptrs.keys()], g: g && { n: g.n, kind: g.kind } }),   // 点検用
    screenOf(key) { const it = REG.get(key); if (!it) return null; const v = new THREE.Vector3(it.x, 0.5, it.z).project(camera), r = canvas.getBoundingClientRect(); return [r.left + (v.x + 1) / 2 * r.width, r.top + (1 - v.y) / 2 * r.height]; },   // 点検用
    items: () => [...REG.values()].map(i => [i.key, i.label, +i.x.toFixed(2), +i.z.toFixed(2), +i.ry.toFixed(2), +i.s.toFixed(2), i.del, +i.y.toFixed(2), +i.rx.toFixed(2), +i.rz.toFixed(2), i.col]),   // 点検用
  };
}
