// 配置モードの「色を変える」: 拾った色(色相)の範囲だけを、色相・彩度・明るさで変える。拾っていなければ物全体
// col = { h: 拾った色相(0〜1, なければ -1), w: 範囲(度), f: ぼかし(度), dh: 色相のずらし(度), ds: 彩度(倍), dv: 明るさ(倍), ex: 塗らない色[r,g,b](0〜1) or null, et: 塗らない範囲 }
import * as THREE from 'three';

export const COL0 = { h: -1, w: 30, f: 15, dh: 0, ds: 1, dv: 1, ex: null, et: 0.12 };
const GLSL = `
vec3 rc_hsv(vec3 c){ vec4 K=vec4(0.,-1./3.,2./3.,-1.); vec4 p=mix(vec4(c.bg,K.wz),vec4(c.gb,K.xy),step(c.b,c.g)); vec4 q=mix(vec4(p.xyw,c.r),vec4(c.r,p.yzx),step(p.x,c.r)); float d=q.x-min(q.w,q.y); float e=1.0e-10; return vec3(abs(q.z+(q.w-q.y)/(6.*d+e)),d/(q.x+e),q.x); }
vec3 rc_rgb(vec3 c){ vec3 p=abs(fract(c.xxx+vec3(1.,2./3.,1./3.))*6.-3.); return c.z*mix(vec3(1.),clamp(p-1.,0.,1.),c.y); }
`;
function setU(u, col) {
  const c = { ...COL0, ...col };
  u.rcH.value = c.h; u.rcW.value = c.w / 360; u.rcF.value = Math.max(0.001, c.f / 360); u.rcDH.value = c.dh / 360; u.rcDS.value = c.ds; u.rcDV.value = c.dv;
  u.rcEx.value.set(...(c.ex || [0, 0, 0])); u.rcEt.value = c.ex ? c.et : -1;
}
// 元の材質から、色を変える材質を作る(同じ物の中では、元の材質ごとに1つ)
export function recolMat(m0, col) {
  const m = m0.clone(); const u = { rcH: { value: -1 }, rcW: { value: 0 }, rcF: { value: 0.01 }, rcDH: { value: 0 }, rcDS: { value: 1 }, rcDV: { value: 1 }, rcEx: { value: new THREE.Vector3() }, rcEt: { value: -1 } };
  setU(u, col); m.userData.rc = u;
  (m0.userData.rcClones || (m0.userData.rcClones = [])).push(m);   // 元の材質に後から手が入ったら(冬の雪など)、こちらも作り直す
  m.onBeforeCompile = (sh, r) => {
    if (m0.onBeforeCompile) m0.onBeforeCompile.call(m0, sh, r);   // 元の材質の仕掛けは、その時点のものを使う
    Object.assign(sh.uniforms, u);
    sh.fragmentShader = 'uniform float rcH,rcW,rcF,rcDH,rcDS,rcDV,rcEt; uniform vec3 rcEx;\n' + GLSL + sh.fragmentShader.replace('#include <alphamap_fragment>', `  { vec3 hv = rc_hsv(diffuseColor.rgb); float wt = 1.0;
    if (rcH >= 0.0) { float dd = abs(hv.x - rcH); dd = min(dd, 1.0 - dd); wt = 1.0 - smoothstep(rcW, rcW + rcF, dd); wt *= smoothstep(0.03, 0.10, hv.y); }
    if (rcEt >= 0.0) wt *= smoothstep(rcEt, rcEt + 0.05, distance(diffuseColor.rgb, rcEx));
    vec3 nv = vec3(fract(hv.x + rcDH), clamp(hv.y * rcDS, 0.0, 1.0), clamp(hv.z * rcDV, 0.0, 1.0));
    diffuseColor.rgb = mix(diffuseColor.rgb, rc_rgb(nv), wt); }
#include <alphamap_fragment>`);
  };
  m.customProgramCacheKey = () => (m0.customProgramCacheKey ? m0.customProgramCacheKey() : '') + '|rc';
  m.needsUpdate = true; return m;
}
// 物(Object3D)の中の材質を、色を変える材質に入れかえる/数値だけ更新する/元にもどす
export function applyCol(obj, col) {
  obj.traverse(n => {
    if (!n.isMesh) return;
    if (!col) { if (n.userData.mat0) { n.material = n.userData.mat0; delete n.userData.mat0; } return; }
    if (!n.userData.mat0) { n.userData.mat0 = n.material; n.material = Array.isArray(n.material) ? n.material.map(m => recolMat(m, col)) : recolMat(n.material, col); }
    else (Array.isArray(n.material) ? n.material : [n.material]).forEach(m => m.userData.rc && setU(m.userData.rc, col));
  });
}
// スポイト: 当たった所の色(0〜1)。絵があれば絵の色、なければ材質の色
const cv = document.createElement('canvas'), cx = cv.getContext('2d', { willReadFrequently: true }); let cvImg = null;
export function pickColor(hit) {
  let m = hit.object.material; if (Array.isArray(m)) m = m[hit.face?.materialIndex || 0];
  m = hit.object.userData.mat0 && !Array.isArray(hit.object.userData.mat0) ? hit.object.userData.mat0 : m;
  const base = m.color ? [m.color.r, m.color.g, m.color.b] : [1, 1, 1];
  const img = m.map && m.map.image;
  if (img && hit.uv && img.width) {
    try {
      if (cvImg !== img) { cv.width = img.width; cv.height = img.height; cx.drawImage(img, 0, 0); cvImg = img; }
      const uv = hit.uv.clone(); m.map.transformUv(uv);
      const d = cx.getImageData(Math.min(img.width - 1, Math.floor(uv.x * img.width)), Math.min(img.height - 1, Math.floor((m.map.flipY ? 1 - uv.y : uv.y) * img.height)), 1, 1).data;
      const lin = v => { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
      if (d[3] < 90) return null;   // 透明なところ(草の絵のすき間など)は拾わない
      const cs = m.map.colorSpace === THREE.SRGBColorSpace;
      return [0, 1, 2].map(k => (cs ? lin(d[k]) : d[k] / 255) * base[k]);
    } catch (e) { }
  }
  return base;
}
export function hueOf([r, g, b]) { const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; if (d < 1e-6) return 0; let h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h /= 6; return h < 0 ? h + 1 : h; }
// コード指定用: #RRGGBB ⇔ 0〜1の色(シェーダーと同じ「直線」の色)、色相・彩度・明るさ
const toLin = v => v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
const toSrgb = v => v <= 0.0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055;
export const hexToLin = hex => { const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim()); if (!m) return null; const n = parseInt(m[1], 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(v => toLin(v / 255)); };
export const linToHex = c => '#' + c.map(v => Math.round(Math.max(0, Math.min(1, toSrgb(Math.max(0, v)))) * 255).toString(16).padStart(2, '0')).join('');
export const rgb2hsv = ([r, g, b]) => { const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; return [hueOf([r, g, b]), mx > 0 ? d / mx : 0, mx]; };
export const hsv2rgb = ([h, s, v]) => { const f = n => { const k = (n + h * 6) % 6; return v - v * s * Math.max(0, Math.min(k, 4 - k, 1)); }; return [f(5), f(3), f(1)]; };
// 変える色(src)に、今の色相・彩度・明るさの変更を当てた色
export const resultOf = (src, c) => { const [h, s, v] = rgb2hsv(src); return hsv2rgb([((h + c.dh / 360) % 1 + 1) % 1, Math.min(1, s * c.ds), Math.min(1, v * c.dv)]); };
// 変える色 → 変えた後の色 になる、色相・彩度・明るさの変更
export const deltaTo = (src, dst) => { const a = rgb2hsv(src), b = rgb2hsv(dst); let dh = (b[0] - a[0]) * 360; if (dh > 180) dh -= 360; if (dh < -180) dh += 360; return { dh, ds: a[1] > 1e-4 ? b[1] / a[1] : 1, dv: a[2] > 1e-4 ? b[2] / a[2] : 1 }; };
