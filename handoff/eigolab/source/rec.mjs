// A案の描画コードを動かし、描いた線と色をそのままSVGに写し取る（作る時だけ）
const f = v => +(+v).toFixed(1), f3 = v => +(+v).toFixed(4);
globalThis.Path2D = class { constructor(d) { this.d = d instanceof Path2D ? d.d : (d || '') } addPath(p) { this.d += p.d } };
export function recorder() {
  let m = [1, 0, 0, 1, 0, 0], st = [], out = [], d = '', S = { fillStyle: '#000', strokeStyle: '#000', lineWidth: 1, lineCap: 'butt', lineJoin: 'miter', globalAlpha: 1, dash: [], clip: '' }, id = 0; const miss = new Set();
  const mul = (a, b) => [a[0] * b[0] + a[2] * b[1], a[1] * b[0] + a[3] * b[1], a[0] * b[2] + a[2] * b[3], a[1] * b[2] + a[3] * b[3], a[0] * b[4] + a[2] * b[5] + a[4], a[1] * b[4] + a[3] * b[5] + a[5]];
  const tr = () => m.every((v, i) => Math.abs(v - [1, 0, 0, 1, 0, 0][i]) < 1e-6) ? '' : ` transform="matrix(${m.map((v, i) => i < 4 ? f3(v) : f(v)).join(' ')})"`;
  const col = c => { const q = /^rgba\((\d+),\s*(\d+),\s*(\d+),\s*([\d.]+)\)$/.exec(c); return c };
  const op = () => S.globalAlpha < 1 ? ` opacity="${f3(S.globalAlpha)}"` : '';
  const put = (D, kind) => { if (!D) return; const a = kind === 'f' ? `fill="${col(S.fillStyle)}"` : `stroke="${col(S.strokeStyle)}" stroke-width="${f(S.lineWidth)}" stroke-linecap="${S.lineCap}" stroke-linejoin="${S.lineJoin}"${S.dash.length ? ` stroke-dasharray="${S.dash.join(' ')}"` : ''}`; out.push(`<path d="${D}" ${a}${op()}${S.clip ? ` clip-path="url(#${S.clip})"` : ''}${tr()}/>`) };
  const ell = (x, y, a, b, r, s, e, cc) => { let sw = e - s; if (!cc && sw < 0) sw += Math.ceil(-sw / (2 * Math.PI)) * 2 * Math.PI; if (cc && sw > 0) sw -= Math.ceil(sw / (2 * Math.PI)) * 2 * Math.PI; if (Math.abs(sw) > 2 * Math.PI) sw = Math.sign(sw) * 2 * Math.PI; const p = t => { const X = a * Math.cos(t), Y = b * Math.sin(t); return `${f(x + X * Math.cos(r) - Y * Math.sin(r))} ${f(y + X * Math.sin(r) + Y * Math.cos(r))}` }, R = f(r * 180 / Math.PI), n = Math.abs(sw) > 3 ? 2 : 1; d += `${d ? 'L' : 'M'}${p(s)}`; for (let i = 1; i <= n; i++) d += `A${f(a)} ${f(b)} ${R} 0 ${sw > 0 ? 1 : 0} ${p(s + sw * i / n)}` };
  const g = {
    save() { st.push([m, { ...S }]) }, restore() { const q = st.pop(); if (q) { m = q[0]; for (const k in q[1]) S[k] = q[1][k] } }, translate(x, y) { m = mul(m, [1, 0, 0, 1, x, y]) }, rotate(a) { m = mul(m, [Math.cos(a), Math.sin(a), -Math.sin(a), Math.cos(a), 0, 0]) }, scale(x, y) { m = mul(m, [x, 0, 0, y, 0, 0]) }, transform(...a) { m = mul(m, a) }, setTransform() { miss.add('setTransform') },
    beginPath() { d = '' }, closePath() { d += 'Z' }, moveTo(x, y) { d += `M${f(x)} ${f(y)}` }, lineTo(x, y) { d += `${d ? 'L' : 'M'}${f(x)} ${f(y)}` }, quadraticCurveTo(a, b, x, y) { d += `Q${f(a)} ${f(b)} ${f(x)} ${f(y)}` }, bezierCurveTo(a, b, c, e, x, y) { d += `C${[a, b, c, e, x, y].map(f).join(' ')}` },
    arc(x, y, r, s, e, cc) { ell(x, y, r, r, 0, s, e, cc) }, ellipse(x, y, a, b, r, s, e, cc) { if (d) d += `M${f(x + a * Math.cos(s) * Math.cos(r) - b * Math.sin(s) * Math.sin(r))} ${f(y + a * Math.cos(s) * Math.sin(r) + b * Math.sin(s) * Math.cos(r))}`; ell(x, y, a, b, r, s, e, cc) },
    rect(x, y, w, h) { d += `M${f(x)} ${f(y)}h${f(w)}v${f(h)}h${f(-w)}Z` }, roundRect(x, y, w, h, r) { r = Math.min(Array.isArray(r) ? r[0] : r, Math.abs(w) / 2, Math.abs(h) / 2); d += `M${f(x + r)} ${f(y)}h${f(w - 2 * r)}q${f(r)} 0 ${f(r)} ${f(r)}v${f(h - 2 * r)}q0 ${f(r)} ${f(-r)} ${f(r)}h${f(2 * r - w)}q${f(-r)} 0 ${f(-r)} ${f(-r)}v${f(2 * r - h)}q0 ${f(-r)} ${f(r)} ${f(-r)}Z` },
    fill(p) { put(p instanceof Path2D ? p.d : d, 'f') }, stroke(p) { put(p instanceof Path2D ? p.d : d, 's') }, fillRect(x, y, w, h) { const o = d; d = ''; this.rect(x, y, w, h); put(d, 'f'); d = o }, strokeRect(x, y, w, h) { const o = d; d = ''; this.rect(x, y, w, h); put(d, 's'); d = o }, clearRect() { }, 
    clip(p) { miss.add('clip') }, setLineDash(a) { S.dash = a }, getLineDash() { return S.dash }, fillText(t) { miss.add('text:' + t) }, strokeText(t) { miss.add('text:' + t) }, measureText: t => ({ width: t.length * 10 }), drawImage() { miss.add('image') }, createLinearGradient() { miss.add('grad'); return { addColorStop() { } } }, createRadialGradient() { miss.add('grad'); return { addColorStop() { } } }, createPattern() { miss.add('pat') }
  };
  for (const k of ['fillStyle', 'strokeStyle', 'lineWidth', 'lineCap', 'lineJoin', 'globalAlpha']) Object.defineProperty(g, k, { get: () => S[k], set: v => { S[k] = v } });
  for (const k of ['font', 'textAlign', 'textBaseline', 'shadowBlur', 'shadowColor', 'filter', 'globalCompositeOperation', 'miterLimit', 'lineDashOffset']) g[k] = '';
  return { g, get: () => out.join(''), miss };
}
