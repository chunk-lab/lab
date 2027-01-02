import * as THREE from 'three';
import { reefBase, loadReef, exhibitKey, model as reefModel } from '../apps/fishing/reef.js';
import { SETS, FISH_SPEC, spec, decorOf } from './specimen.js';
const mat = c => new THREE.MeshLambertMaterial({ color: c });
const glow = (m, c) => { m.material.emissive = new THREE.Color(c); return m; };
function box(g, w, h, d, c, x, y, z) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(c));
  m.position.set(x, y + h / 2, z); g.add(m); return m;
}
function cyl(g, r, h, c, x, y, z, r2 = r) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r2, r, h, 20), mat(c));
  m.position.set(x, y + h / 2, z); g.add(m); return m;
}
function ball(g, r, c, x, y, z) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), mat(c));
  m.position.set(x, y, z); g.add(m); return m;
}
// 正面(+z)を向いた円ばん(時計・まるい鏡)。中心の高さ y
function disc(g, r, t, c, x, y, z) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, t, 28), mat(c));
  m.rotation.x = Math.PI / 2; m.position.set(x, y, z); g.add(m); return m;
}

// メダル(勉強を続けた日数)。リボンと、数字の入った円
const medTex = {};
function medal(g, n, c) {
  box(g, 0.12, 0.35, 0.02, 0xff7a9a, -0.07, 0.25, 0.02).rotation.z = 0.25; box(g, 0.12, 0.35, 0.02, 0x7ab8ff, 0.07, 0.25, 0.02).rotation.z = -0.25;
  disc(g, 0.22, 0.05, c, 0, 0.12, 0.06);
  if (!medTex[n] && typeof document !== 'undefined') { const cv = document.createElement('canvas'); cv.width = cv.height = 128; const x = cv.getContext('2d', { willReadFrequently: true }); x.fillStyle = '#fff'; x.font = `900 ${n >= 100 ? 46 : 60}px sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(String(n), 64, 58); x.font = '700 20px sans-serif'; x.fillText('DAYS', 64, 100); medTex[n] = new THREE.CanvasTexture(cv); medTex[n].colorSpace = THREE.SRGBColorSpace; }
  if (medTex[n]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.36), new THREE.MeshBasicMaterial({ map: medTex[n], transparent: true })); m.position.set(0, 0.12, 0.09); g.add(m); }
}

// ---- 英語の釣り堀の標本(ガラスびん)・魚の標本・水槽 ----
const glassMat = (c = 0xdff4ff, o = 0.28) => new THREE.MeshLambertMaterial({ color: c, transparent: true, opacity: o, depthWrite: false });
const hexOf = s => parseInt(String(s || '#888888').slice(1), 16);
function add(g, geo, c, x, y, z, o) { const m = new THREE.Mesh(geo, o ? glassMat(c, o) : mat(c)); m.position.set(x, y, z); g.add(m); return m; }
const CAP = { 1: 0xb88a5a, 2: 0xc9ced6, 3: 0xe0b443 };
function jar(g, lv, h, crack, liquid, stand) {
  if (stand) g.add(stand);
  else {
    box(g, 0.62, 0.06, 0.62, 0x6b4a32, 0, 0, 0);                  // 木の台
    box(g, 0.34, 0.07, 0.012, 0xfff6dc, 0, 0.0, 0.312);            // 名札
  }
  if (liquid) add(g, new THREE.CylinderGeometry(0.225, 0.225, h * 0.86, 24), liquid, 0, 0.06 + h * 0.43, 0, 0.18);
  add(g, new THREE.CylinderGeometry(0.24, 0.24, h, 24, 1, true), 0xf4fbff, 0, 0.06 + h / 2, 0, 0.13);   // ガラス(ふちだけ少し白く)
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.008, 6, 32), glassMat(0xffffff, 0.6)); rim.rotation.x = Math.PI / 2; rim.position.y = 0.08; g.add(rim);
  const cap = cyl(g, 0.25, 0.08, CAP[lv] || CAP[1], 0, 0.06 + h, 0); cyl(g, 0.12, 0.05, CAP[lv] || CAP[1], 0, 0.14 + h, 0);
  if (crack) {   // ひび:ガラスに黒い線、ふたがずれる
    cap.rotation.z = 0.18; cap.position.x = 0.04;
    [[0.05, 0.36, 0.5], [-0.07, 0.28, -0.7], [0.09, 0.22, 0.2], [-0.02, 0.44, 1.1]].forEach(([x, y, r]) => { const l = box(g, 0.012, 0.16, 0.006, 0x2a2a2a, x, y - 0.08, 0.243); l.rotation.z = r; });
  }
}
function content(g, L, y) {
  const c = L.col, S = L.shape;
  if (S === 'shell') { const m = add(g, new THREE.SphereGeometry(0.12, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), c, 0, y - 0.05, 0); m.scale.set(1, 0.6, 0.8); m.rotation.x = -0.9; }
  else if (S === 'conch') { const m = add(g, new THREE.ConeGeometry(0.09, 0.26, 12), c, 0, y, 0); m.rotation.z = 0.5; add(g, new THREE.SphereGeometry(0.075, 12, 8), c, -0.05, y - 0.08, 0); }
  else if (S === 'stone') { const m = add(g, new THREE.DodecahedronGeometry(0.11), c, 0, y - 0.04, 0); m.scale.set(1.2, 0.7, 1); }
  else if (S === 'glass') { const m = add(g, new THREE.DodecahedronGeometry(0.09), c, 0, y - 0.04, 0, 0.75); m.scale.set(1.3, 0.45, 1); }
  else if (S === 'urchin') { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.11, 1), new THREE.MeshLambertMaterial({ color: c, flatShading: true })); m.position.set(0, y - 0.03, 0); m.scale.set(1, 0.7, 1); g.add(m); }
  else if (S === 'star') { for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2, m = box(g, 0.05, 0.13, 0.025, c, Math.sin(a) * 0.065, y - 0.06 + Math.cos(a) * 0.065, 0); m.rotation.z = -a; } }
  else if (S === 'coral') { [[0, 0, 0.2, 0], [-0.05, 0.08, 0.12, 0.5], [0.05, 0.06, 0.13, -0.5], [0.0, 0.14, 0.08, 0.2]].forEach(([x, yy, h, r]) => { const m = cyl(g, 0.018, h, c, x, y - 0.12 + yy, 0, 0.012); m.rotation.z = r; }); }
  else if (S === 'disc') { const m = cyl(g, 0.12, 0.02, c, 0, y - 0.02, 0); m.rotation.x = 1.25; }
  else if (S === 'crystal') { [[0, 0.24, 0], [-0.06, 0.16, 0.35], [0.06, 0.18, -0.3]].forEach(([x, h, r]) => { const m = add(g, new THREE.ConeGeometry(0.04, h, 6), c, x, y - 0.12 + h / 2, 0, 0.8); m.rotation.z = r; }); }
  else if (S === 'ammonite') { const t = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.035, 10, 24), mat(c)); t.position.set(0, y, 0); g.add(t); const t2 = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.02, 8, 16), mat(c)); t2.position.set(0, y, 0); g.add(t2); }
  else if (S === 'trilobite') { const m = add(g, new THREE.SphereGeometry(0.1, 14, 10), c, 0, y - 0.06, 0); m.scale.set(0.8, 0.3, 1.3); for (let i = -2; i <= 2; i++) box(g, 0.17, 0.012, 0.012, 0x3a3030, 0, y - 0.04, i * 0.035); }
  else if (S === 'tooth') add(g, new THREE.ConeGeometry(0.07, 0.2, 3), 0xf4efe2, 0, y - 0.02, 0);
  else if (S === 'amber') { const m = add(g, new THREE.DodecahedronGeometry(0.1), 0xe39a2a, 0, y - 0.03, 0, 0.85); m.material.emissive = new THREE.Color(0x5a3000); add(g, new THREE.SphereGeometry(0.02, 8, 6), 0x2a1a10, 0, y - 0.03, 0); }
  else if (S === 'cube') { box(g, 0.1, 0.1, 0.1, 0xd9b84a, -0.03, y - 0.12, 0); const m = box(g, 0.08, 0.08, 0.08, 0xe6c95a, 0.05, y - 0.1, 0.02); m.rotation.y = 0.6; }
  else if (S === 'leaf') { box(g, 0.24, 0.04, 0.18, 0x9a8f7e, 0, y - 0.13, 0); const m = add(g, new THREE.SphereGeometry(0.08, 12, 8), c, 0, y - 0.09, 0); m.scale.set(1, 0.08, 0.55); }
  else if (S === 'gem') { const m = add(g, new THREE.OctahedronGeometry(0.1), c, 0, y, 0, 0.9); m.material.emissive = new THREE.Color(c).multiplyScalar(0.35); m.scale.set(1, 1.3, 1); }
  else if (S === 'opal') { const m = add(g, new THREE.SphereGeometry(0.09, 16, 12), c, 0, y - 0.03, 0); m.scale.set(1.2, 0.6, 1); m.material.emissive = new THREE.Color(0x553366); }
  else if (S === 'pearl') { const sh = add(g, new THREE.SphereGeometry(0.12, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), 0xd8cfc2, 0, y - 0.12, 0); sh.scale.set(1, 0.35, 1); sh.rotation.x = Math.PI; sh.position.y = y - 0.06; ball(g, 0.06, c, 0, y - 0.04, 0); }
  else if (S === 'meteor') { const m = new THREE.Mesh(new THREE.DodecahedronGeometry(0.11), new THREE.MeshLambertMaterial({ color: c, flatShading: true, emissive: 0x220a00 })); m.position.set(0, y - 0.03, 0); g.add(m); }
}
function specimenJar(g, s, stand) { jar(g, s.lv, 0.5, spec.cracked(s.id), null, stand); const c = new THREE.Group(); content(c, s.look, 0); c.scale.setScalar(1.55); c.position.y = 0.33; g.add(c); }
function fishJar(g, f, stand) {
  jar(g, 2, 0.62, false, 0xf6e7a8, stand);
  const a = f.art || {}, b = a.body || ['#888888', '#cccccc'], c1 = hexOf(b[0]), c2 = hexOf(b[1]), eel = a.shape === 'eel', crab = a.shape === 'crab';
  const body = ball(g, 0.1, c1, 0, 0.38, 0); body.scale.set(eel ? 0.5 : 0.55, eel ? 2.4 : 1.5, eel ? 0.5 : 0.45);
  if (crab) { body.scale.set(1.2, 0.6, 0.9); ball(g, 0.04, c2, -0.12, 0.42, 0.04); ball(g, 0.04, c2, 0.12, 0.42, 0.04); return; }
  const belly = ball(g, 0.07, c2, 0, 0.36, 0.03); belly.scale.set(0.5, 1.4, 0.4);
  const t = add(g, new THREE.ConeGeometry(0.06, 0.1, 4), hexOf(a.fin || b[0]), 0, eel ? 0.1 : 0.2, 0); t.rotation.z = Math.PI;
  ball(g, 0.018, 0x111111, 0.035, eel ? 0.6 : 0.5, 0.04);
}
let tankBackdrop;
function tank(g, frame, ready) {
  if (frame) g.add(frame);
  else {
    box(g, 1.86, 0.5, 0.86, 0x4a3a30, 0, 0, 0);                       // 台
    box(g, 1.78, 0.06, 0.78, 0xe8dcc0, 0, 0.5, 0);                    // 砂
  }
  tankBackdrop ||= new THREE.TextureLoader().loadAsync(reefBase+'water.webp').then(map=>{
    map.colorSpace=THREE.SRGBColorSpace;
    return map;
  }).catch(()=>{tankBackdrop=null; return null;});
  tankBackdrop.then(map=>{
    if(!map)return;
    const back=new THREE.Mesh(new THREE.PlaneGeometry(1.754,.691),new THREE.MeshBasicMaterial({map}));
    back.position.set(0,.9,-.376); back.userData.uid=g.userData.uid; g.add(back); ready?.();
  });
  add(g, new THREE.BoxGeometry(1.76, 0.66, 0.76), 0x4fb8e8, 0, 0.88, 0, 0.115);   // 水
  add(g, new THREE.BoxGeometry(1.8, 0.74, 0.8), 0xe8f8ff, 0, 0.93, 0, 0.075);    // ガラス
  if (!frame) for (const [w, d, x, z] of [[1.84, 0.04, 0, 0.4], [1.84, 0.04, 0, -0.4], [0.04, 0.84, 0.9, 0], [0.04, 0.84, -0.9, 0]]) box(g, w, 0.05, d, 0x2b2b30, x, 1.28, z);   // ふちの枠
  // 水槽を置いた部屋だけで読み込む。フレームと保存済みの配置は維持する。
  const items = new Map(spec.decor().map(d => [d.uid,d]));
  const placed = spec.placed().filter(q => items.has(q.uid)).slice(0,40);
  const fish = spec.tank(), owned = spec.coll();
  for (const k of spec.show()) {
    const [id,rk] = k.split(':');
    if (owned[k] || spec.dreams().includes(id)) fish.push({id,rk:+rk,g:1});
  }
  loadReef([...placed.map(q=>decorOf(items.get(q.uid)).shape),...fish.map(f=>exhibitKey(f.id,f.rk))]).then(models => {
    function put(id,x,y,z,size,angle,rank) {
      const o = reefModel(models,id,rank);
      o.position.set(x,y,z); o.scale.setScalar(size); o.rotation.y=angle;
      o.traverse(node=>{
        if(node.isMesh){ node.material=node.material.clone(); node.userData.uid=g.userData.uid; }
      });
      g.add(o);
      return o;
    }
    const bed=put('garden',0,.55,-.14,1,0);
    bed.scale.set(1.44,.94,.76);
    for (const q of placed) {
      put(decorOf(items.get(q.uid)).shape, -.71+q.x*1.42, .56+(q.lift||0)*.34, -.24+(q.depth??q.y)*.48, Math.min(.32,.19*(q.sc||1)), q.yaw??-.32);
    }
    fish.slice(0,10).forEach((f,i)=>{
      const x=[-.42,.05,.47,-.13,-.582,.31,.622,-.33,.17,.004][i];
      const y=[.92,1.056,.867,.80,1.10,.993,1.04,.70,.725,.92][i];
      put(f.id,x,y,i%2?.018:.211,(f.g ? .216 : .154)*(1+.14*(f.rk||0)),i%2?-2.85:-.22,f.rk);
    });
    ready?.();
  }).catch(e=>console.warn('家具の水槽',e));
}

export const builders = {
  'partition'(g) {
    box(g, 1.94, 2.01, 0.06, 0x514948, 0, 0.056, 0);
    box(g, 1.85, 1.9, 0.07, 0xfff4df, 0, 0.11, 0);
    box(g, 1.85, 0.47, 0.08, 0x9cbab3, 0, 0.11, 0);
    for (const x of [-0.75, 0.75]) box(g, 0.21, 0.06, 0.14, 0x514948, x, 0, 0); },
  'tallwindow'(g) {
    box(g, 1.746, 2.8, 0.08, 0xfff4d9, 0, 0, 0.04); box(g, 1.6, 2.64, 0.02, 0xdaf1fa, 0, 0.08, 0.09);
    box(g, 0.05, 2.64, 0.04, 0xfff4d9, 0, 0.08, 0.12); box(g, 1.6, 0.05, 0.035, 0xfff4d9, 0, 1.375, 0.12); },
  'tank'(g, frame, ready) { tank(g, frame, ready); },
  'window'(g) {
    box(g, 1.7, 1.4, 0.08, 0xffffff, 0, 0, 0.04); glow(box(g, 1.5, 1.2, 0.02, 0xbfe6ff, 0, 0.1, 0.09), 0x4a7090);
    box(g, 0.06, 1.2, 0.04, 0xffffff, 0, 0.1, 0.11); box(g, 1.5, 0.06, 0.04, 0xffffff, 0, 0.7, 0.11); },
  'medal365'(g) { medal(g, 365, 0xff9fd0); },
  'medal200'(g) { medal(g, 200, 0xb8a8ff); },
  'medal100'(g) { medal(g, 100, 0xf2c94c); },
  'medal60'(g) { medal(g, 60, 0xf2c94c); },
  'medal30'(g) { medal(g, 30, 0xc9d2d8); },
  'medal14'(g) { medal(g, 14, 0xc9d2d8); },
  'medal7'(g) { medal(g, 7, 0xc98a5a); },
  'medal3'(g) { medal(g, 3, 0xc98a5a); },
  'door'(g) {
    box(g, 1.0, 2.15, 0.06, 0xb39c7c, 0, 0, 0.03); box(g, 0.86, 2.05, 0.05, 0xd9b99a, 0, 0, 0.07); ball(g, 0.045, 0xd8b04a, 0.32, 1.0, 0.12); },
  'bouquet'(g) {
    cyl(g, 0.16, 0.42, 0xbfe6ff, 0, 0, 0, 0.12); for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2, r = i ? 0.12 : 0; cyl(g, 0.012, 0.3, 0x6fae6a, Math.cos(a) * r * 0.5, 0.42, Math.sin(a) * r * 0.5); ball(g, 0.08, [0xff9fb4, 0xffd36b, 0xffffff, 0xff7a9a, 0xc9b8ea][i % 5], Math.cos(a) * r, 0.75 + (i ? 0 : 0.06), Math.sin(a) * r); } },
  'towelrack'(g) {
    box(g, 0.7, 0.03, 0.08, 0xc9d2d8, 0, 0.3, 0.06); box(g, 0.5, 0.45, 0.04, 0xffb3c1, 0, -0.12, 0.1); },
  'bathmat'(g) { box(g, 0.8, 0.02, 0.55, 0xa8d8e8, 0, 0, 0); },
  'washbasin'(g) {
    box(g, 0.8, 0.8, 0.5, 0xf4ece0, 0, 0, -0.15); box(g, 0.84, 0.05, 0.56, 0xffffff, 0, 0.8, -0.15); cyl(g, 0.17, 0.06, 0xe8eef2, 0, 0.83, -0.1);
    cyl(g, 0.02, 0.2, 0xc9d2d8, 0, 0.85, -0.35); box(g, 0.6, 0.6, 0.03, 0xcfe8f5, 0, 1.15, -0.4); },
  'shower'(g, frame) {
    if (frame) g.add(frame);
    else {
      box(g, 0.95, 0.08, 0.95, 0xf4f8fa, 0, 0, 0); cyl(g, 0.025, 2.0, 0xc9d2d8, -0.35, 0.08, -0.4);
      const hd = cyl(g, 0.12, 0.04, 0xc9d2d8, -0.2, 2.0, -0.3); hd.rotation.x = 0.3; box(g, 0.2, 0.03, 0.03, 0xc9d2d8, -0.3, 2.0, -0.38);
    }
    const gl = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.9, 0.02), new THREE.MeshLambertMaterial({ color: 0xcfeefa, transparent: true, opacity: 0.35 })); gl.position.set(0, 1.03, 0.46); g.add(gl);
    const gl2 = gl.clone(); gl2.rotation.y = Math.PI / 2; gl2.position.set(0.46, 1.03, 0); g.add(gl2); },
  'bathtub'(g) {
    box(g, 1.9, 0.55, 0.9, 0xffffff, 0, 0, 0); box(g, 1.7, 0.02, 0.7, 0x9fd8f0, 0, 0.45, 0);
    for (const x of [-0.85, 0.85]) cyl(g, 0.05, 0.08, 0xd8b04a, x, 0, 0.35); cyl(g, 0.025, 0.3, 0xc9d2d8, -0.85, 0.55, -0.35); },
  'kettle'(g) {
    cyl(g, 0.12, 0.2, 0xff9fb4, 0, 0, 0, 0.09); cyl(g, 0.03, 0.04, 0x5a4a6b, 0, 0.2, 0); box(g, 0.03, 0.12, 0.03, 0x5a4a6b, 0.13, 0.06, 0); },
  'microwave'(g) {
    box(g, 0.55, 0.32, 0.38, 0xf2f2f2, 0, 0, 0); box(g, 0.36, 0.24, 0.02, 0x2b2b33, -0.06, 0.04, 0.19); box(g, 0.08, 0.2, 0.02, 0xc9d2d8, 0.2, 0.06, 0.19); },
  'cupboard'(g) {
    box(g, 0.9, 1.9, 0.5, 0xd9b99a, 0, 0, -0.15); box(g, 0.8, 0.9, 0.02, 0xcfe8f5, 0, 0.9, 0.11);
    for (const y of [1.05, 1.4]) { box(g, 0.8, 0.02, 0.4, 0xc9a28c, 0, y, -0.15); for (const x of [-0.25, 0, 0.25]) cyl(g, 0.09, 0.02, 0xffffff, x, y + 0.02, -0.15); } },
  'counter'(g) {
    box(g, 1.9, 0.85, 0.8, 0xf4ece0, 0, 0, 0); box(g, 1.96, 0.05, 0.86, 0xc9a28c, 0, 0.85, 0);
    for (const x of [-0.5, 0.5]) box(g, 0.3, 0.03, 0.02, 0xb39c7c, x, 0.65, 0.41); },
  'sink'(g) {
    box(g, 1.9, 0.85, 0.8, 0xe8d6bc, 0, 0, 0); box(g, 1.94, 0.05, 0.84, 0xeef1f4, 0, 0.85, 0); box(g, 0.7, 0.03, 0.45, 0x9aa8b2, -0.3, 0.88, 0.02);
    cyl(g, 0.025, 0.32, 0xc9d2d8, -0.3, 0.9, -0.3); box(g, 0.04, 0.03, 0.2, 0xc9d2d8, -0.3, 1.2, -0.2);
    for (const x of [-0.5, 0, 0.5]) box(g, 0.04, 0.1, 0.03, 0xb39c7c, x + 0.2, 0.55, 0.41); },
  'stove'(g) {
    box(g, 0.9, 0.85, 0.8, 0xfafafa, 0, 0, 0); box(g, 0.9, 0.04, 0.8, 0x2b2b33, 0, 0.85, 0);
    for (const [x, z] of [[-0.2, -0.15], [0.2, 0.15]]) { cyl(g, 0.13, 0.02, 0x555560, x, 0.89, z); cyl(g, 0.07, 0.025, 0x777784, x, 0.9, z); }
    for (const x of [-0.25, 0, 0.25]) cyl(g, 0.035, 0.04, 0x9aa8b2, x, 0.7, 0.41); box(g, 0.7, 0.35, 0.02, 0x3a3a44, 0, 0.15, 0.41); },
  'clock'(g) {
    disc(g, 0.3, 0.06, 0xd8b38a, 0, 0.3, 0.03); disc(g, 0.25, 0.02, 0xffffff, 0, 0.3, 0.07);
    box(g, 0.025, 0.2, 0.01, 0x4a3b3b, 0, 0.3, 0.09); box(g, 0.14, 0.025, 0.01, 0x4a3b3b, 0.05, 0.3, 0.09); },
  'wallshelf'(g) {
    box(g, 1.8, 0.07, 0.3, 0xd9b98c, 0, 0, 0.15); for (const sx of [-0.7, 0.7]) box(g, 0.06, 0.2, 0.2, 0xb8946a, sx, -0.2, 0.1);
    box(g, 0.2, 0.28, 0.2, 0xff9aa2, -0.5, 0.07, 0.15); box(g, 0.16, 0.34, 0.2, 0xa8e6cf, -0.28, 0.07, 0.15); cyl(g, 0.1, 0.16, 0xf1a894, 0.4, 0.07, 0.15, 0.13); ball(g, 0.12, 0x8fd19e, 0.4, 0.34, 0.15); },
  'mirror'(g) {
    box(g, 0.8, 1.2, 0.06, 0xe8c9a0, 0, 0, 0.03); box(g, 0.66, 1.06, 0.02, 0xd6efff, 0, 0.07, 0.07); },
  'frame'(g) {
    box(g, 0.9, 0.7, 0.06, 0xb8864a, 0, 0, 0.03); box(g, 0.76, 0.56, 0.02, 0xcfeaff, 0, 0.07, 0.07);
    box(g, 0.76, 0.2, 0.02, 0x8fd19e, 0, 0.07, 0.08); ball(g, 0.1, 0xffe27f, 0.2, 0.5, 0.09); },
  'poster2'(g) {
    box(g, 0.7, 1.0, 0.03, 0x2b3a67, 0, 0, 0.015);
    for (const [x, y] of [[-0.18, 0.8], [0.14, 0.62], [-0.05, 0.4], [0.2, 0.25], [-0.22, 0.2]]) glow(ball(g, 0.04, 0xffe27f, x, y, 0.04), 0x887a30);
    ball(g, 0.12, 0xfff3c4, 0.1, 0.84, 0.04); },
  'poster'(g) {
    box(g, 0.7, 1.0, 0.03, 0xfff8ee, 0, 0, 0.015); box(g, 0.56, 0.4, 0.02, 0xff9aa2, 0, 0.5, 0.04); box(g, 0.56, 0.1, 0.02, 0x4a3b5b, 0, 0.3, 0.04); box(g, 0.4, 0.06, 0.02, 0x8d7f9e, 0, 0.16, 0.04); },
  'neon'(g) {
    box(g, 1.5, 0.9, 0.04, 0x2b2538, 0, 0, 0.02);
    for (const [w, h, x, y] of [[1.3, 0.05, 0, 0.1], [1.3, 0.05, 0, 0.75], [0.05, 0.7, -0.65, 0.1], [0.05, 0.7, 0.65, 0.1]]) glow(box(g, w, h, 0.05, 0xff7fb0, x, y, 0.06), 0xaa3060);
    glow(ball(g, 0.14, 0x7fe0ff, -0.2, 0.45, 0.08), 0x2080aa); glow(ball(g, 0.14, 0xffe27f, 0.2, 0.45, 0.08), 0xaa8a20); },
  'stringlight'(g) {
    const cs = [0xff9aa2, 0xffe29a, 0xa8e6cf, 0x9fd8ff, 0xc7b8ff];
    for (let i = 0; i < 13; i++) { const x = -1.4 + i * 0.2333, y = 0.25 - Math.sin(i / 12 * Math.PI) * 0.22; glow(ball(g, 0.065, cs[i % 5], x, y, 0.08), cs[i % 5] & 0x7f7f7f); }
    box(g, 2.9, 0.02, 0.02, 0x4a3b3b, 0, 0.26, 0.03); },
  'walllight'(g) {
    box(g, 0.14, 0.22, 0.08, 0x6b5b7b, 0, 0, 0.04); box(g, 0.05, 0.05, 0.22, 0x6b5b7b, 0, 0.09, 0.15);
    glow(cyl(g, 0.17, 0.3, 0xfff0a8, 0, 0.14, 0.27, 0.09), 0x776020); },
  'pendant'(g) {
    cyl(g, 0.015, 0.8, 0x6b5b7b, 0, 0.5, 0); glow(cyl(g, 0.4, 0.34, 0xffd9a0, 0, 0.16, 0, 0.1), 0x886a30); glow(ball(g, 0.1, 0xfff6d0, 0, 0.14, 0), 0xaaa060); },
  'candle'(g) {
    cyl(g, 0.09, 0.28, 0xfff6e6, 0, 0, 0); glow(ball(g, 0.045, 0xffb347, 0, 0.34, 0), 0xaa6a10); },
  'floorlamp'(g) {
    cyl(g, 0.25, 0.06, 0x6b5b7b, 0, 0, 0); cyl(g, 0.035, 1.55, 0x6b5b7b, 0, 0.06, 0);
    glow(cyl(g, 0.38, 0.5, 0xfff0a8, 0, 1.55, 0, 0.2), 0x776020); },
  'standmirror'(g) {
    box(g, 0.75, 1.7, 0.08, 0xd8b38a, 0, 0.1, 0); box(g, 0.6, 1.5, 0.02, 0xcfeaff, 0, 0.2, 0.05);
    box(g, 0.1, 0.55, 0.06, 0xb8946a, -0.3, 0, -0.25).rotation.x = 0.3; box(g, 0.1, 0.55, 0.06, 0xb8946a, 0.3, 0, -0.25).rotation.x = 0.3; },
  'vase'(g) {
    cyl(g, 0.16, 0.42, 0x9fd8ff, 0, 0, 0, 0.1); cyl(g, 0.08, 0.14, 0x9fd8ff, 0, 0.42, 0, 0.1);
    ball(g, 0.14, 0xff9aa2, -0.08, 0.72, 0); ball(g, 0.14, 0xffe29a, 0.08, 0.8, 0.02); ball(g, 0.12, 0xc7b8ff, 0.0, 0.88, -0.05); },
  'bookstack'(g) {
    box(g, 0.6, 0.12, 0.42, 0xff9aa2, 0, 0, 0); box(g, 0.55, 0.12, 0.4, 0xa8e6cf, 0.02, 0.12, 0.02); box(g, 0.5, 0.1, 0.36, 0xffe29a, -0.02, 0.24, -0.02); },
  'fireplace'(g) {
    box(g, 2.9, 1.6, 0.9, 0xc9785a, 0, 0, 0); box(g, 3.0, 0.12, 1.0, 0xe8d8c4, 0, 1.6, 0);
    box(g, 1.2, 0.95, 0.1, 0x2b2220, 0, 0.1, 0.42);
    glow(box(g, 0.7, 0.45, 0.06, 0xff8c3a, 0, 0.12, 0.46), 0x883a10); glow(box(g, 0.35, 0.3, 0.06, 0xffd06a, 0.05, 0.12, 0.49), 0x886a20); },
  'piano'(g) {
    box(g, 1.9, 0.95, 0.85, 0x2f2a3b, 0, 0, -0.05); box(g, 1.7, 0.06, 0.4, 0xffffff, 0, 0.78, 0.3);
    for (let i = 0; i < 9; i++) box(g, 0.05, 0.08, 0.22, 0x222222, -0.72 + i * 0.18, 0.84, 0.22);
    for (const sx of [-0.8, 0.8]) box(g, 0.1, 0.78, 0.1, 0x2f2a3b, sx, 0, 0.35); },
  'fridge'(g) {
    box(g, 0.9, 1.75, 0.8, 0xf2f6f8, 0, 0, 0); box(g, 0.86, 0.03, 0.02, 0xb8c4cc, 0, 1.15, 0.41);
    box(g, 0.06, 0.4, 0.05, 0x9aa8b2, 0.33, 1.25, 0.43); box(g, 0.06, 0.5, 0.05, 0x9aa8b2, 0.33, 0.45, 0.43); },
  'desk'(g) {
    box(g, 1.9, 0.1, 0.9, 0xd9b98c, 0, 0.7, 0);
    for (const sx of [-0.85, 0.85]) box(g, 0.1, 0.7, 0.8, 0xc4a070, sx, 0, 0);
    box(g, 0.55, 0.5, 0.78, 0xc4a070, 0.55, 0.2, 0); box(g, 0.45, 0.1, 0.02, 0xffe29a, 0.55, 0.5, 0.4); },
  'armchair'(g) {
    box(g, 0.95, 0.4, 0.9, 0xe7a977, 0, 0, 0); box(g, 0.95, 0.65, 0.25, 0xd6925f, 0, 0.4, -0.33);
    box(g, 0.2, 0.3, 0.7, 0xd6925f, -0.4, 0.4, 0.08); box(g, 0.2, 0.3, 0.7, 0xd6925f, 0.4, 0.4, 0.08); },
  'kotatsu'(g) {
    box(g, 1.9, 0.1, 1.9, 0xefd3a8, 0, 0.55, 0); box(g, 1.7, 0.45, 1.7, 0xff9f9f, 0, 0.1, 0);
    box(g, 1.9, 0.05, 1.9, 0xffe4e4, 0, 0.65, 0); },
  'chest'(g) {
    box(g, 0.9, 0.8, 0.8, 0xe0b0ff, 0, 0, 0); box(g, 0.82, 0.02, 0.02, 0xffffff, 0, 0.4, 0.41); box(g, 0.12, 0.08, 0.04, 0xffe29a, 0, 0.55, 0.41); },
  'bear'(g) {
    ball(g, 0.3, 0xd9a577, 0, 0.3, 0); ball(g, 0.22, 0xd9a577, 0, 0.7, 0.03);
    ball(g, 0.09, 0xd9a577, -0.17, 0.88, 0.03); ball(g, 0.09, 0xd9a577, 0.17, 0.88, 0.03); ball(g, 0.07, 0x4a3b3b, 0, 0.7, 0.24); },
  'tv'(g) {
    box(g, 1.8, 0.5, 0.7, 0xf0e2cc, 0, 0, 0); box(g, 1.5, 0.9, 0.08, 0x3b3550, 0, 0.55, 0); box(g, 1.38, 0.78, 0.02, 0x1d2230, 0, 0.61, 0.055); },
  'plant'(g) {
    cyl(g, 0.28, 0.4, 0xf1a894, 0, 0, 0, 0.34); ball(g, 0.38, 0x8fd19e, 0, 0.75, 0); ball(g, 0.26, 0xa8e6b7, 0.18, 1.0, 0.05); },
  'lamp'(g) {
    cyl(g, 0.22, 0.06, 0xd8c3a5, 0, 0, 0); cyl(g, 0.04, 1.1, 0xd8c3a5, 0, 0.06, 0);
    const s = cyl(g, 0.32, 0.4, 0xfff0a8, 0, 1.1, 0, 0.18); s.material.emissive = new THREE.Color(0x665520); },
  'rug'(g) {
    cyl(g, 1.4, 0.04, 0xffd6e0, 0, 0, 0); cyl(g, 1.0, 0.05, 0xfff1f5, 0, 0, 0); },
  'shelf'(g) {
    box(g, 1.9, 1.9, 0.8, 0xe3c39a, 0, 0, 0);
    const cs = [0xff9aa2, 0xa8e6cf, 0xb5b9ff, 0xffe29a, 0xc7ceea];
    for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) box(g, 0.2, 0.42, 0.55, cs[(i + r) % 5], -0.75 + i * 0.3, 0.12 + r * 0.6, 0.15);
  },
  'chair'(g) {
    box(g, 0.7, 0.1, 0.7, 0xffd6a5, 0, 0.35, 0); box(g, 0.7, 0.6, 0.1, 0xffd6a5, 0, 0.45, -0.3);
    for (const sx of [-0.28, 0.28]) for (const sz of [-0.28, 0.28]) box(g, 0.08, 0.35, 0.08, 0xe0b88a, sx, 0, sz); },
  'dining'(g) {
    box(g, 1.9, 0.12, 1.9, 0xefd3a8, 0, 0.62, 0);
    for (const sx of [-0.8, 0.8]) for (const sz of [-0.8, 0.8]) box(g, 0.12, 0.62, 0.12, 0xd6b588, sx, 0, sz); },
  'lowtable'(g) {
    box(g, 1.8, 0.1, 0.85, 0xe8c9a0, 0, 0.35, 0);
    for (const sx of [-0.8, 0.8]) for (const sz of [-0.32, 0.32]) box(g, 0.1, 0.35, 0.1, 0xd0ae84, sx, 0, sz); },
  'sofa'(g) {
    box(g, 2.9, 0.4, 0.95, 0xb9a6e6, 0, 0, 0); box(g, 2.9, 0.55, 0.28, 0xa793d9, 0, 0.4, -0.36);
    box(g, 0.28, 0.35, 0.8, 0xa793d9, -1.31, 0.4, 0.05); box(g, 0.28, 0.35, 0.8, 0xa793d9, 1.31, 0.4, 0.05); },
  'bed'(g) {
    box(g, 1.9, 0.35, 2.9, 0xf3d9b1, 0, 0, 0); box(g, 1.8, 0.28, 2.6, 0xffc2d1, 0, 0.35, 0.1);
    box(g, 1.8, 0.2, 0.12, 0xf3d9b1, 0, 0.35, -1.42); box(g, 1.2, 0.18, 0.55, 0xffffff, 0, 0.63, -0.95); },
};
for (const s of SETS) builders['sp_'+s.id] = (g, stand) => specimenJar(g,s,stand);
for (const f of FISH_SPEC) builders['fs_'+f.id] = (g, stand) => fishJar(g,f,stand);
