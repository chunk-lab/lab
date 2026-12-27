// 部屋を、やわらかい光で1枚の絵にする(絵を作る時だけ使う)。光の向きを少しずつ変えて何回も描き、平均する
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { build } from './rooms.mjs';
const W = 960, H = 1200, VIEW = { pos: [0, 1.62, 3.9], look: [0, 1.82, -2.6], fov: 48 };
window.bakeRoom = async (id, n = 72) => {
  const R = build(id), scene = new T.Scene(), mats = new Map(), cache = new Map(); scene.background = new T.Color(0xfff6e8);
  const gl = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); gl.setSize(W, H, false); gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFShadowMap; gl.toneMapping = T.NoToneMapping;
  const mat = (c, lit) => { const k = c + (lit ? 'l' : ''); if (!mats.has(k)) mats.set(k, lit ? new T.MeshBasicMaterial({ color: c }) : new T.MeshStandardMaterial({ color: c, roughness: 0.78 })); return mats.get(k); };
  const lathe = (pts, seg) => new T.LatheGeometry(pts.map(p => new T.Vector2(...p)), seg), m4 = new T.Matrix4(), p = new T.Vector3(), q = new T.Quaternion(), s = new T.Vector3();
  const geo = (k, x, y, z) => {
    const key = k + [x, y, z].map(v => v.toFixed(3)); if (cache.has(key)) return cache.get(key); let g; const r = Math.min(x, z) / 2, b = Math.min(0.03, y * 0.3, r * 0.4);
    if (k === 'b' || k === 'l') g = Math.min(x, y, z) < 0.012 ? new T.BoxGeometry(x, y, z) : new RoundedBoxGeometry(x, y, z, 3, Math.min(0.035, Math.min(x, y, z) * 0.32));
    else if (k === 's' || k === 'g') { g = new T.SphereGeometry(0.5, 28, 20); g.scale(x, y, z); }
    else if (k === 'c' || k === 'a') { g = lathe([[0, -y / 2], [r - b, -y / 2], [r - b * 0.3, -y / 2 + b * 0.3], [r, -y / 2 + b], [r, y / 2 - b], [r - b * 0.3, y / 2 - b * 0.3], [r - b, y / 2], [0, y / 2]], 40); g.scale(x / (2 * r), 1, z / (2 * r)); }
    else if (k === 'r') { g = new T.TorusGeometry(0.457, 0.046, 12, 40); g.scale(x, y, z); } else if (k === 'v') { g = new T.ConeGeometry(0.5, 1, 24); g.scale(x, y, z); } else { g = new T.CylinderGeometry(0.306, 0.5, 1, 36, 1, true); g.scale(x, y, z); }
    cache.set(key, g); return g;
  };
  for (const { batch, origin } of R.groups) for (const [k, d] of Object.entries(batch)) for (let i = 0; i < d.length; i += 13) {
    if (k === 'a') continue; m4.set(d[i + 1], d[i + 4], d[i + 7], d[i + 10], d[i + 2], d[i + 5], d[i + 8], d[i + 11], d[i + 3], d[i + 6], d[i + 9], d[i + 12], 0, 0, 0, 1).decompose(p, q, s);
    const lit = k === 'l' || k === 'g', o = new T.Mesh(geo(k, Math.abs(s.x), Math.abs(s.y), Math.abs(s.z)), mat(d[i], lit)); if (k === 'shade') o.material.side = T.DoubleSide; o.position.copy(p); if (origin) o.position.add(new T.Vector3(...origin)); o.quaternion.copy(q); o.castShadow = o.receiveShadow = !lit; scene.add(o);
  }
  for (const [t, fg, bg, x, y, z, w, h] of R.labels) {
    const cv = document.createElement('canvas'); cv.width = 1024; cv.height = Math.round(1024 * h / w); const c = cv.getContext('2d'), hx = v => '#' + v.toString(16).padStart(6, '0'); c.fillStyle = hx(bg); c.fillRect(0, 0, cv.width, cv.height); c.fillStyle = hx(fg); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `900 ${Math.round(cv.height * 0.66)}px "Arial Rounded MT Bold","Nunito","DejaVu Sans",sans-serif`; c.fillText(t, 512, cv.height * 0.54, 940);
    const tx = new T.CanvasTexture(cv); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 8; const o = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: tx })); o.position.set(x, y, z + 0.03); scene.add(o);
  }
  const cam = new T.PerspectiveCamera(VIEW.fov, W / H, 0.1, 30); cam.position.set(...VIEW.pos); cam.lookAt(...VIEW.look);
  const hemi = new T.HemisphereLight(0xffffff, 0xffe2c8, 1.75), sun = new T.DirectionalLight(0xfff4e4, 2.55); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -5.5, right: 5.5, top: 5.5, bottom: -5.5, near: 0.1, far: 24 }); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.02; scene.add(hemi, sun, sun.target); sun.target.position.set(0, 1.2, -1.4);
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c2 = cv.getContext('2d', { willReadFrequently: true }), acc = new Float32Array(W * H * 3);
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n, a = i * 2.39996, dome = i % 3; let d;   // 3回に1回は窓からの光のほう、のこりは天井いっぱいの光(すみが、ふんわり暗くなる)
    if (!dome) d = [2.6 + Math.cos(a) * 0.9 * Math.sqrt(u), 5.2 + Math.sin(a) * 0.7, 4.6 + Math.sin(a) * 0.9 * Math.sqrt(u)]; else { const y = 0.35 + 0.65 * u, r = Math.sqrt(1 - y * y); d = [Math.cos(a) * r * 8, y * 8, Math.abs(Math.sin(a)) * r * 8 + 0.6]; }
    sun.position.set(sun.target.position.x + d[0], sun.target.position.y + d[1], sun.target.position.z + d[2]); gl.render(scene, cam); c2.drawImage(gl.domElement, 0, 0); const px = c2.getImageData(0, 0, W, H).data; for (let j = 0, k = 0; j < px.length; j += 4) { acc[k++] += px[j]; acc[k++] += px[j + 1]; acc[k++] += px[j + 2]; }
    if (i % 12 === 0) await new Promise(r => setTimeout(r));
  }
  const im = c2.createImageData(W, H); for (let j = 0, k = 0; j < im.data.length; j += 4) { im.data[j] = acc[k++] / n; im.data[j + 1] = acc[k++] / n; im.data[j + 2] = acc[k++] / n; im.data[j + 3] = 255; } c2.putImageData(im, 0, 0);
  gl.dispose(); gl.forceContextLoss(); return cv.toDataURL('image/png');
};
