// 英会話の背景にする部屋。住人宅と同じ部品(tools/houses/art.mjs)で組み、shoot.mjs で絵にして assets/cafetalk/bg に置く。遊ぶ人の端末では動かない
import { workshop, C } from '../houses/art.mjs';
import { Color } from 'three';
const { paper, wood, dark, gold, leaf, light, sky, pink, berry, ink, blue, milk, mint } = C;
const mix = (a, b, f) => new Color(a).lerp(new Color(b), f).getHex();
const H = 4.9, Z = -2.6;
// 色: 床, かべ, 木わく, さし色, しき物, 外
const P = {
  boutique: [0xe0b48a, 0xffe3e0, 0xc98a72, 0xf58fa8, 0xffc9cf, 0xffffff], center: [0xd9b78e, 0xffe9c4, 0xc97b45, 0x3fa08e, 0x9fd3c0, 0xffffff], cafein: [0xb9764e, 0xffe6c6, 0x9a5a3c, 0xe8694a, 0xf3b27a, 0xffffff],
  salon: [0xe6cdb8, 0xe3dcf7, 0x8d7bb5, 0xa98be0, 0xd3c5f3, 0xffffff], desk: [0xcfd6de, 0xd8ecfb, 0x5d86ad, 0x3f86c9, 0xa9d0ec, 0xffffff], hotel: [0x9c5b45, 0xf7dfb5, 0x7a3f34, 0xb23a4e, 0xc8505f, 0xffffff],
  clinic: [0xe2e8e0, 0xe4f6ee, 0x6fae98, 0x55b596, 0xbfe6d6, 0xffffff], homein: [0xd6a478, 0xfff0d2, 0xb0704c, 0xf0896a, 0xffd08a, 0xffffff], library: [0xa9714c, 0xf2e2c4, 0x7d4b36, 0x4f8f86, 0x7fb0a4, 0xffffff], office: [0xcdb79c, 0xe3eefb, 0x6f87a5, 0x4a86c5, 0xb5cfe6, 0xffffff],
};
export const ROOMS = Object.keys(P);
export function build(id) {
  const a = workshop(P[id], id), [floor, wall, trim, accent, rug] = P[id];
  const { box, ball, cyl, ring, lit, glow, cone, local, shape, woodtop, sign, star, table, dresser, plant, lamp, cup, book, pages, shelf, pillow, sofa, plush, cake, frame, matRound, screen, lights, shade } = a;
  const each = (n, fn) => { for (let i = 0; i < n; i++) fn(i, i - (n - 1) / 2); };
  // 床・かべ
  const shell = ({ dado = 0.95, stripe = false, tile = false } = {}) => {
    box(floor, 0, -0.1, 0.6, 9, 0.2, 7.4);
    if (tile) for (let i = 0; i < 9; i++) for (let j = 0; j < 8; j++) box(mix(floor, (i + j) % 2 ? paper : trim, (i + j) % 2 ? 0.35 : 0.06), -4 + i, 0.004, -2.1 + j, 0.985, 0.02, 0.985);
    else for (let j = 0; j < 17; j++) { const n = j % 2 ? 4 : 3; for (let i = 0; i < n; i++) box(mix(floor, paper, (j * 19 + i * 13) % 5 * 0.045), -4.5 + (i + 0.5) * 9 / n, 0.004, -2.45 + j * 0.4, 9 / n - 0.012, 0.02, 0.39); }
    box(wall, 0, H / 2, Z - 0.1, 9, H, 0.2); box(mix(wall, trim, 0.16), 0, dado / 2, Z + 0.02, 9, dado, 0.06); each(16, (i, k) => box(mix(wall, trim, 0.24), k * 0.58, dado / 2, Z + 0.055, 0.03, dado - 0.2, 0.02));
    box(trim, 0, dado, Z + 0.06, 9, 0.09, 0.12); box(trim, 0, 0.08, Z + 0.05, 9, 0.16, 0.1); if (stripe) each(15, (i, k) => box(mix(wall, paper, 0.5), k * 0.62, (H + dado) / 2, Z + 0.004, 0.26, H - dado, 0.012));
    box(trim, 0, H - 0.06, Z + 0.06, 9, 0.14, 0.14);
  };
  const win = (x, y, w, h, o = {}) => {   // 外が明るい窓
    box(trim, x, y, Z + 0.03, w + 0.2, h + 0.2, 0.1); each(10, i => lit(mix(0x7cc7f2, 0xeaf7ff, i / 9), x, y + h * (0.45 - i / 10), Z + 0.085, w, h / 10 + 0.004, 0.02));
    glow(0xffffff, x - w * 0.24, y + h * 0.2, Z + 0.1, w * 0.3, h * 0.09, 0.02); glow(0xffffff, x - w * 0.13, y + h * 0.235, Z + 0.1, w * 0.2, h * 0.1, 0.02); glow(0xffffff, x + w * 0.27, y + h * 0.06, Z + 0.1, w * 0.26, h * 0.06, 0.02);
    each(9, (i, k) => glow(i % 2 ? 0x8fd08a : 0x6fbd86, x + k * w / 9, y - h * 0.44, Z + 0.105, w * 0.17, h * (0.2 + (i * 7 % 3) * 0.05), 0.03));
    box(paper, x, y, Z + 0.13, 0.05, h, 0.05); if (h > 1) box(paper, x, y + h * 0.12, Z + 0.13, w, 0.05, 0.05); for (const s of [-1, 1]) { box(paper, x + s * w / 2, y, Z + 0.12, 0.07, h + 0.06, 0.08); box(paper, x, y + s * h / 2, Z + 0.12, w + 0.06, 0.07, 0.08); }
    woodtop(x, y - h / 2 - 0.1, Z + 0.2, w + 0.36, 0.34, trim);
    if (o.curtain) { cyl(gold, x, y + h / 2 + 0.2, Z + 0.3, 0.05, w + 0.9, 0.05, 0, Math.PI / 2); for (const s of [-1, 1]) each(4, i => cyl(mix(accent, paper, 0.22 + (i % 2) * 0.16), x + s * (w / 2 + 0.26 - i * 0.12), y - 0.05, Z + 0.28, 0.17, h + 0.5, 0.15)); }
  };
  const pendant = (x, z, y, c = accent, s = 1) => { cyl(dark, x, (H + y) / 2 + 0.2, z, 0.025, H - y, 0.025); shape('shade', c, x, y + 0.12 * s, z, 0.62 * s, 0.34 * s, 0.62 * s); glow(0xfff1c4, x, y - 0.05 * s, z, 0.24 * s, 0.22 * s, 0.24 * s); };
  const counter = (x, z, w, c = trim, top = wood) => { shade(x, z, w * 1.1, 1.2); box(c, x, 0.5, z, w, 1, 0.66); each(Math.round(w / 0.62), (i, k) => box(mix(c, paper, 0.28), x + k * 0.62, 0.5, z + 0.34, 0.5, 0.74, 0.04)); woodtop(x, 1.02, z, w + 0.16, 0.86, top); };
  const clock = (x, y, r = 0.32) => { cyl(trim, x, y, Z + 0.07, r * 2.2, 0.1, r * 2.2, 0, 0, Math.PI / 2); cyl(paper, x, y, Z + 0.12, r * 1.86, 0.05, r * 1.86, 0, 0, Math.PI / 2); box(ink, x + r * 0.2, y + r * 0.14, Z + 0.16, r * 0.56, 0.035, 0.02, 0, 0.6); box(ink, x - r * 0.06, y + r * 0.34, Z + 0.16, 0.03, r * 0.72, 0.02, 0, 0.12); ball(accent, x, y, Z + 0.17, 0.06, 0.06, 0.03); };
  const carton = (x, y, z, w, h, d, c = 0xd9a066, ry = 0) => local(x, y, z, ry, () => { box(c, 0, h / 2, 0, w, h, d); box(mix(c, paper, 0.45), 0, h / 2, d / 2 + 0.004, w * 0.18, h, 0.012); box(mix(c, paper, 0.45), 0, h + 0.003, 0, w * 0.18, 0.012, d); box(paper, w * 0.28, h * 0.3, d / 2 + 0.008, w * 0.26, h * 0.24, 0.012); });
  const jar = (x, y, z, c, h = 0.26, r = 0.17) => { cyl(c, x, y + h / 2, z, r, h, r); cyl(mix(c, paper, 0.6), x, y + h * 0.5, z, r * 1.03, h * 0.4, r * 1.03); cyl(mix(c, ink, 0.25), x, y + h + 0.02, z, r * 0.7, 0.05, r * 0.7); };
  const board = (x, y, z, w, d = 0.42, c = trim) => { woodtop(x, y, z, w, d, c); };
  const rackOf = (x, z, w, levels, fill, c = trim, gap = 0.62, y0 = 0.16) => { shade(x, z, w * 1.15, 0.9); for (const s of [-1, 1]) box(c, x + s * w / 2, (levels * gap + y0) / 2, z, 0.09, levels * gap + y0, 0.5); box(mix(c, ink, 0.18), x, (levels * gap + y0) / 2, z - 0.24, w, levels * gap + y0, 0.05); for (let l = 0; l <= levels; l++) { board(x, y0 + l * gap, z, w + 0.04, 0.5, c); if (l < levels) fill(l, y0 + l * gap + 0.02); } };
  const stool = (x, z, h = 0.55, c = accent) => { shade(x, z, 0.6, 0.6); cyl(c, x, h, z, 0.46, 0.12, 0.46); each(3, i => cyl(wood, x + Math.cos(i * 2.1) * 0.15, h / 2, z + Math.sin(i * 2.1) * 0.15, 0.06, h, 0.06)); };
  const chair = (x, z, ry = 0, c = accent) => local(x, 0, z, ry, () => { for (const i of [-1, 1]) for (const j of [-1, 1]) box(wood, i * 0.2, 0.23, j * 0.2, 0.06, 0.46, 0.06); box(c, 0, 0.5, 0, 0.52, 0.12, 0.52); for (const i of [-1, 1]) box(wood, i * 0.2, 0.86, -0.23, 0.06, 0.72, 0.06); box(c, 0, 1.02, -0.23, 0.5, 0.36, 0.08); });
  const poster = (x, y, w, h, c, fn) => { box(trim, x, y, Z + 0.03, w + 0.1, h + 0.1, 0.06); box(c, x, y, Z + 0.07, w, h, 0.02); fn?.(x, y, Z + 0.09); };
  const cross = (x, y, z, s, c) => { box(c, x, y, z, s, s * 0.34, 0.05); box(c, x, y, z, s * 0.34, s, 0.05); };
  const shirt = (x, y, z, c, ry = 0, deco = 0) => local(x, y, z, ry, () => { ring(0xb9b3ad, 0, 0.56, 0, 0.14, 0.14, 0.12); box(c, 0, 0.06, 0, 0.5, 0.72, 0.13); for (const s of [-1, 1]) box(c, s * 0.31, 0.27, 0, 0.24, 0.27, 0.12, 0, s * 0.6); ball(mix(c, ink, 0.22), 0, 0.42, 0.01, 0.2, 0.09, 0.14); if (deco === 1) star(0, 0.1, 0.075, 0.08, paper); if (deco === 2) each(3, (i, k) => box(paper, 0, 0.08 + k * 0.13, 0.068, 0.5, 0.05, 0.01)); if (deco === 3) ball(paper, 0, 0.12, 0.07, 0.2, 0.2, 0.02); });
  const rail = (x, y, z, w, list, legs = true) => { cyl(gold, x, y + 0.64, z, 0.05, w, 0.05, 0, Math.PI / 2); if (legs) { shade(x, z, w * 1.1, 0.7); for (const s of [-1, 1]) { cyl(gold, x + s * w / 2, (y + 0.64) / 2, z, 0.05, y + 0.64, 0.05); box(gold, x + s * w / 2, 0.04, z, 0.06, 0.06, 0.6); } } list.forEach(([c, d], i) => shirt(x + (i - (list.length - 1) / 2) * (w - 0.5) / Math.max(1, list.length - 1), y, z, c, 0.5, d)); };
  const bag = (x, y, z, c, s = 1) => local(x, y, z, 0.2, () => { box(c, 0, 0.17, 0, 0.42, 0.34, 0.2); ring(mix(c, ink, 0.3), 0, 0.36, 0, 0.24, 0.26, 0.2); ball(gold, 0, 0.24, 0.11, 0.06, 0.06, 0.04); }, s);
  const suitcase = (x, y, z, c, h = 0.72, ry = 0) => local(x, y, z, ry, () => { box(c, 0, h / 2 + 0.06, 0, h * 0.68, h, 0.3); each(3, (i, k) => box(mix(c, ink, 0.18), k * h * 0.18, h / 2 + 0.06, 0.155, 0.035, h * 0.84, 0.02)); for (const s of [-1, 1]) { cyl(ink, s * h * 0.24, 0.04, 0, 0.09, 0.2, 0.09, 0, 0, Math.PI / 2); box(0x9aa3ad, s * 0.1, h + 0.17, -0.02, 0.025, 0.24, 0.025); } box(ink, 0, h + 0.29, -0.02, 0.26, 0.05, 0.05); });
  const gift = (x, y, z, w, h, c, r, ry = 0) => local(x, y, z, ry, () => { box(c, 0, h / 2, 0, w, h, w); box(mix(c, paper, 0.18), 0, h - 0.03, 0, w + 0.05, 0.1, w + 0.05); box(r, 0, h / 2, 0, w * 0.2, h + 0.03, w + 0.06); box(r, 0, h / 2, 0, w + 0.06, h + 0.03, w * 0.2); for (const s of [-1, 1]) ball(r, s * w * 0.17, h + 0.09, 0, w * 0.36, 0.13, 0.12, 0, s * 0.5); ball(mix(r, ink, 0.15), 0, h + 0.07, 0, 0.1, 0.1, 0.1); });
  const balloon = (x, y, z, c, s = 1) => { ball(c, x, y, z, 0.46 * s, 0.56 * s, 0.46 * s); ball(mix(c, paper, 0.7), x - 0.09 * s, y + 0.13 * s, z + 0.19 * s, 0.1 * s, 0.14 * s, 0.03); cone(c, x, y - 0.3 * s, z, 0.1 * s, 0.1 * s, 0.1 * s); cyl(paper, x, y - 0.85 * s, z, 0.012, 1.1 * s, 0.012); };
  const flags = (x, y, z, w, n) => { const L = [accent, gold, mint, pink, sky]; for (let i = 0; i < n; i++) { const u = i / (n - 1), px = x + (u - 0.5) * w, py = y - 0.34 * Math.sin(u * Math.PI); cone(L[i % 5], px, py - 0.12, z, 0.24, 0.26, 0.03, 0, Math.PI); if (i + 1 < n) box(paper, px + w / (n - 1) / 2, py + 0.02 - 0.34 * (Math.sin((u + 0.5 / (n - 1)) * Math.PI) - Math.sin(u * Math.PI)), z, w / (n - 1) + 0.02, 0.018, 0.018, 0, -Math.cos(u * Math.PI) * 0.34 * Math.PI / w); } };
  const pc = (x, y, z, s = 1, c = 0xdff1ff) => { box(0x4c5568, x, y + 0.03, z, 0.34 * s, 0.05, 0.24 * s); box(0x4c5568, x, y + 0.16 * s, z, 0.07, 0.3 * s, 0.05); box(0x3a4254, x, y + 0.56 * s, z, 0.94 * s, 0.62 * s, 0.07); lit(c, x, y + 0.57 * s, z + 0.04, 0.86 * s, 0.53 * s, 0.01); each(3, (i, k) => lit([0x7fb6e6, 0xffc46b, 0x8fd3b4][i], x - 0.16 * s + i * 0.1 * s, y + (0.68 - i * 0.12) * s, z + 0.05, (0.42 - i * 0.08) * s, 0.055 * s, 0.01)); };

  if (id === 'boutique') {
    shell({ stripe: true }); matRound(0, 0.7, 4, 3); const T = [0x5b9fe0, 0xffffff, 0xf58fa8, 0xffc860, 0x7ccba6, 0x9a86d8, 0xef7d5b];
    rail(-1.68, 1.5, -2.05, 1.8, [[T[0], 1], [T[1], 2], [T[2], 0], [T[3], 3], [T[4], 1]]); rail(1.68, 1.5, -2.05, 1.8, [[T[5], 3], [T[6], 2], [T[0], 0], [T[4], 1], [T[2], 2]]);
    box(trim, 0, 2, Z + 0.06, 1.3, 2.7, 0.1); box(0xd6eefb, 0, 2, Z + 0.12, 1.1, 2.5, 0.02); box(0xf3fbff, -0.2, 2.2, Z + 0.135, 0.12, 2.1, 0.01, 0, -0.18); box(0xf3fbff, 0.05, 2.1, Z + 0.135, 0.05, 2.1, 0.01, 0, -0.18);
    for (const s of [-1, 1]) { board(s * 1.75, 2.72, -2.36, 2, 0.46); } each(4, (i, k) => bag(-1.72 + k * 0.48, 2.78, -2.36, [T[2], T[3], T[4], T[5]][i], 0.95)); each(3, (i, k) => { const x = 1.72 + k * 0.6; cyl([0xf3d9a4, T[2], T[0]][i], x, 2.8, -2.34, 0.56, 0.05, 0.56); cyl([0xf3d9a4, T[2], T[0]][i], x, 2.9, -2.34, 0.33, 0.2, 0.33); cyl([berry, paper, paper][i], x, 2.84, -2.34, 0.345, 0.06, 0.345); });
    sign(0, 3.85, Z + 0.09, 1.7, 0.42, 'T-SHIRTS', 0xffffff, 0xf58fa8); table(-1.95, -0.35, 1.3, 0.8, 0.72, trim); each(3, (i, k) => each(3 - (i % 2), j => box(T[(i * 2 + j) % 7], -1.95 + k * 0.42, 0.8 + j * 0.09, -0.35, 0.37, 0.085, 0.5))); plant(1.95, 0, -0.5, 1.25); pendant(-1.35, -1, 3.75); pendant(1.35, -1, 3.75);
  }
  if (id === 'center') {
    shell({ dado: 0.5 }); const K = [0xe0573f, 0x3fa08e, 0xffc048, 0x4c8fd6, 0x8f79d6];
    rackOf(-1.9, -2.2, 2.2, 5, (l, y) => { if (l % 2) each(4, (i, k) => carton(-1.9 + k * 0.51, y, -2.2, 0.45, 0.38 + (i % 2) * 0.08, 0.38, [0xd9a066, 0xe8b87e, 0xc98d55][(i + l) % 3])); else each(6, (i, k) => jar(-1.9 + k * 0.34, y, -2.14, K[(i + l) % 5], 0.34, 0.3)); }, 0xc97b45);
    rackOf(1.9, -2.2, 2.2, 5, (l, y) => { if (l % 2 === 0) each(4, (i, k) => carton(1.9 + k * 0.51, y, -2.2, 0.45, 0.36 + (i * 5 % 3) * 0.05, 0.38, [K[1], 0xe8b87e, K[3], 0xd9a066][(i + l) % 4])); else each(5, (i, k) => jar(1.9 + k * 0.4, y, -2.14, K[(i * 2 + l) % 5], 0.4, 0.28)); }, 0xc97b45);
    box(0xe6c79a, 0, 2.35, Z + 0.05, 1.5, 2.1, 0.06); each(5, (i, k) => each(4, (j, m) => ball(0xb58d5c, k * 0.27, 2.35 + m * 0.44, Z + 0.085, 0.04, 0.04, 0.02)));
    box(wood, -0.45, 2.25, Z + 0.13, 0.08, 0.8, 0.06); box(0x7d8896, -0.45, 2.7, Z + 0.14, 0.38, 0.17, 0.12); cyl(0x7d8896, 0.05, 2.5, Z + 0.13, 0.09, 0.7, 0.05); ring(0x7d8896, 0.05, 2.9, Z + 0.13, 0.26, 0.26, 0.4); box(K[0], 0.5, 2.05, Z + 0.13, 0.13, 0.44, 0.1); box(0x9aa3ad, 0.5, 2.55, Z + 0.13, 0.05, 0.6, 0.05);
    sign(0, 3.95, Z + 0.09, 2, 0.42, 'HOME CENTER', 0xffffff, 0x3fa08e); carton(-1.95, 0, -0.5, 0.95, 0.7, 0.8, 0xd9a066, 0.2); carton(-1.9, 0.71, -0.52, 0.7, 0.5, 0.6, 0xe8b87e, -0.15); carton(-1.2, 0, -0.95, 0.66, 0.5, 0.6, 0xc98d55, -0.3); counter(2, -0.6, 1.9, 0x3fa08e); box(0x4c5568, 1.6, 1.2, -0.65, 0.56, 0.26, 0.42); box(0x3a4254, 1.6, 1.44, -0.75, 0.48, 0.3, 0.07, 0, 0, -0.3); lit(0xbdf0d8, 1.6, 1.45, -0.705, 0.4, 0.2, 0.02, 0, 0, -0.3); pendant(-1.35, -0.8, 3.85, 0xffc048); pendant(1.35, -0.8, 3.85, 0xffc048);
  }
  if (id === 'cafein') {
    shell(); win(1.4, 2.35, 1.9, 1.9, { curtain: true }); box(wood, -1.42, 2.55, Z + 0.05, 1.95, 1.55, 0.09); box(0x3f5a4e, -1.42, 2.55, Z + 0.1, 1.77, 1.35, 0.03); sign(-1.42, 2.98, Z + 0.13, 1.1, 0.3, 'MENU', 0xfff3cf, 0x3f5a4e); each(4, i => { box(0xe9f3e8, -1.7 - (i % 2) * 0.08, 2.68 - i * 0.18, Z + 0.12, 0.8 - (i % 2) * 0.16, 0.035, 0.01); box(0xffd98a, -0.8, 2.68 - i * 0.18, Z + 0.12, 0.2, 0.035, 0.01); });
    board(-1.42, 1.42, -2.36, 2.2, 0.44); each(6, (i, k) => cup(-1.42 + k * 0.34, 1.47, -2.34, [paper, accent, mint, paper, gold, sky][i])); 
    for (const [x, z] of [[-1.8, -0.45], [1.85, -0.6]]) { shade(x, z, 1.4, 1.4); cyl(dark, x, 0.4, z, 0.13, 0.78, 0.13); cyl(dark, x, 0.04, z, 0.7, 0.07, 0.7); cyl(wood, x, 0.8, z, 1.22, 0.09, 1.22); cyl(mix(wood, paper, 0.25), x, 0.85, z, 1.24, 0.03, 1.24); }
    cake(-2, 0.87, -0.4); cup(-1.5, 0.87, -0.3, paper); cup(1.6, 0.87, -0.4, accent); cake(2.02, 0.87, -0.5, 0x8f5a3f); jar(1.85, 0.87, -0.8, mint, 0.24, 0.14); each(3, i => ball([pink, gold, paper][i], 1.79 + i * 0.07, 1.2 + (i % 2) * 0.06, -0.8, 0.13, 0.13, 0.13));
    chair(-2.4, -1.15, 0.5); chair(-1.2, -1.25, -0.4); chair(2.45, -1.3, -0.5); chair(1.2, -1.35, 0.4); pendant(-1.65, -0.8, 3.75); pendant(0, -1.2, 3.9); pendant(1.7, -0.8, 3.75); plant(0, 0, -2.15, 1.35);
  }
  if (id === 'salon') {
    shell({ dado: 0.6 }); for (const s of [-1, 1]) { const x = s * 1.55; cyl(gold, x, 2.45, Z + 0.06, 1.7, 0.1, 1.7, 0, 0, Math.PI / 2); cyl(0xd8effb, x, 2.45, Z + 0.12, 1.54, 0.04, 1.54, 0, 0, Math.PI / 2); box(0xf4fcff, x - 0.2, 2.5, Z + 0.15, 0.13, 1.1, 0.01, 0, -0.5); box(0xf4fcff, x + 0.02, 2.45, Z + 0.15, 0.05, 1.1, 0.01, 0, -0.5); each(10, i => { const t = i * Math.PI / 5; glow(0xfff0c0, x + Math.sin(t) * 0.98, 2.45 + Math.cos(t) * 0.98, Z + 0.13, 0.13, 0.13, 0.13); });
      board(x, 1.28, -2.33, 1.75, 0.5); each(5, (i, k) => jar(x + k * 0.33, 1.34, -2.36, [pink, mint, 0xa98be0, gold, sky][(i + (s > 0 ? 2 : 0)) % 5], 0.26 + (i % 2) * 0.1, 0.16));
      shade(x * 1.25, -0.75, 1.2, 1.2); cyl(0xb7bcc8, x * 1.25, 0.05, -0.75, 0.74, 0.08, 0.74); cyl(0xb7bcc8, x * 1.25, 0.3, -0.75, 0.13, 0.5, 0.13); box(accent, x * 1.25, 0.62, -0.75, 0.86, 0.2, 0.8); box(accent, x * 1.25, 1.12, -0.42, 0.8, 0.86, 0.18); box(mix(accent, paper, 0.35), x * 1.25, 1.62, -0.42, 0.44, 0.24, 0.17); for (const k of [-1, 1]) { box(0xb7bcc8, x * 1.25 + k * 0.47, 0.86, -0.75, 0.09, 0.07, 0.6); box(accent, x * 1.25 + k * 0.47, 0.92, -0.75, 0.13, 0.07, 0.56); } }
    poster(0, 2.5, 0.72, 1.05, 0xfff4fb, (x, y, z) => { ball(0xd98f5c, x, y + 0.1, z, 0.46, 0.52, 0.03); ball(0xffdfc6, x, y + 0.02, z + 0.02, 0.32, 0.38, 0.03); ball(0xd98f5c, x, y + 0.23, z + 0.03, 0.38, 0.15, 0.03); for (const s of [-1, 1]) ball(0xd98f5c, x + s * 0.19, y - 0.12, z + 0.02, 0.13, 0.34, 0.03); }); sign(0, 3.95, Z + 0.09, 2, 0.42, 'HAIR SALON', 0xffffff, 0x9a7fd6); plant(0, 0, -2.15, 1.3, true); pendant(-1.45, -1.1, 4.05, 0xffc9dd, 0.8); pendant(1.45, -1.1, 4.05, 0xffc9dd, 0.8);
  }
  if (id === 'desk') {
    shell({ dado: 0.4, tile: true }); sign(0, 3.95, Z + 0.1, 3.4, 0.56, 'INFORMATION', 0xffffff, 0x2f6fae); box(0x2f6fae, 0, 3.95, Z + 0.06, 3.7, 0.78, 0.1);
    const S = [0xe0644f, 0x3f86c9, 0xffc048, 0x59b88f, 0xf08fb0, 0x8f79d6]; for (const s of [-1, 1]) rackOf(s * 1.95, -2.2, 1.9, 3, (l, y) => { if (l === 2) { each(3, (i, k) => (i % 2 ? plush(s * 1.95 + k * 0.56, y, -2.15, 0xcb8053, 0.62) : bag(s * 1.95 + k * 0.56, y, -2.15, S[(i + (s > 0 ? 3 : 0)) % 6], 1.1))); } else each(3, (i, k) => local(s * 1.95 + k * 0.58, y, -2.15, 0, () => suitcase(0, 0, 0, S[(i + l * 2 + (s > 0 ? 1 : 0)) % 6], 0.6))); }, 0x7fa3c4, 0.94, 0.12);
    win(0, 2.35, 1.5, 1.3); box(0xffffff, 0.25, 2.42, Z + 0.15, 0.5, 0.09, 0.03, 0, 0.14); box(0xffffff, 0.02, 2.46, Z + 0.15, 0.09, 0.2, 0.03, 0, 0.3); box(0xe0644f, 0.2, 2.34, Z + 0.17, 0.3, 0.05, 0.02, 0, -0.5);
    counter(0, -0.75, 6.2, 0x5d9bd0, 0xf5efe6); pc(-1.45, 1.07, -0.85, 0.8); pc(1.5, 1.07, -0.85, 0.8); jar(0.85, 1.07, -0.6, gold, 0.2, 0.14); each(3, i => box([pink, mint, blue][i], 0.82 + i * 0.03, 1.36, -0.6, 0.03, 0.3, 0.03, 0, (i - 1) * 0.2)); suitcase(-1.95, 0, 0, 0xe0644f, 0.95, 0.3); suitcase(2, 0, 0, 0xffc048, 0.8, -0.3);
  }
  if (id === 'hotel') {
    shell({ stripe: true }); sign(0, 3.9, Z + 0.1, 1.9, 0.5, 'HOTEL', 0xffe9b0, 0x8a2f41); box(gold, 0, 3.9, Z + 0.06, 2.1, 0.68, 0.08);
    box(trim, 0, 2.3, Z + 0.09, 2.5, 1.5, 0.16); for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) { const x = (i - 2.5) * 0.39, y = 2.3 + (j - 1) * 0.46; box(0x4a2620, x, y, Z + 0.18, 0.34, 0.4, 0.02); if ((i * 5 + j * 3) % 4) { ring(gold, x, y + 0.09, Z + 0.22, 0.09, 0.09, 0.1); box(gold, x, y - 0.03, Z + 0.22, 0.03, 0.17, 0.02); box(berry, x + 0.05, y - 0.12, Z + 0.22, 0.09, 0.08, 0.02); } }
    for (const s of [-1, 1]) { frame(s * 1.98, 2.6, Z + 0.05, 1, 1.25, s < 0 ? 0x9ed3e8 : 0xf3c79a); lamp(s * 1.6, 1.07, -0.95, 0.85, 0xffd9a0); } counter(0, -0.8, 6, 0x9a4a3c, 0xf0dcc0); cyl(gold, 0.95, 1.1, -0.6, 0.24, 0.05, 0.24); ball(gold, 0.95, 1.14, -0.6, 0.22, 0.2, 0.22); ball(gold, 0.95, 1.26, -0.6, 0.05, 0.05, 0.05); pages(-1.05, 1.06, -0.62);
    plant(-2.05, 0, -0.1, 1.5); pendant(-1.5, -0.9, 4, gold, 0.9); pendant(1.5, -0.9, 4, gold, 0.9); suitcase(1.95, 0, -0.05, 0x3f86c9, 0.8, -0.25);
  }
  if (id === 'clinic') {
    shell({ dado: 0.8, tile: true }); cyl(0xffffff, 0, 3.3, Z + 0.08, 0.95, 0.1, 0.95, 0, 0, Math.PI / 2); cross(0, 3.3, Z + 0.16, 0.56, 0x43b58c); sign(0, 2.45, Z + 0.09, 1.7, 0.36, 'RECEPTION', 0xffffff, 0x55b596);
    rackOf(-1.95, -2.25, 1.7, 4, (l, y) => { if (l === 1) each(3, (i, k) => { box(0xffffff, -1.95 + k * 0.5, y + 0.17, -2.2, 0.44, 0.32, 0.3); cross(-1.95 + k * 0.5, y + 0.17, -2.04, 0.16, [0xf07a7a, 0x43b58c, 0x5b9fe0][i]); }); else each(6, (i, k) => jar(-1.95 + k * 0.26, y, -2.18, [mint, sky, 0xffd68a, pink, 0xb7a4ea, mint][(i + l) % 6], 0.3 + (i % 2) * 0.1, 0.2)); }, 0xa9d8c6); win(1.95, 2.45, 1.45, 1.6);
    counter(0, -0.8, 3.4, 0x9ad8c0, 0xffffff); pc(-0.95, 1.07, -0.9, 0.8); plant(1.05, 1.06, -0.8, 0.6, true); for (const i of [0, 1, 2]) { const x = 1.75 + i * 0.6; box(0x7ec8ae, x, 0.45, -1.7, 0.58, 0.14, 0.58); box(0x7ec8ae, x, 0.85, -1.98, 0.58, 0.6, 0.1); } for (const s of [0, 1]) box(0xb7bcc8, 1.75 + s * 1.2, 0.2, -1.7, 0.07, 0.4, 0.4);
    poster(-1.95, 3.55, 0.62, 0.8, 0xfff7dd, (x, y, z) => { ball(0xff9aa8, x, y + 0.08, z, 0.34, 0.34, 0.03); box(0x9ab7c9, x, y - 0.22, z, 0.4, 0.04, 0.01); box(0x9ab7c9, x, y - 0.3, z, 0.3, 0.04, 0.01); }); clock(1.95, 3.85, 0.3); plant(-2.05, 0, -0.4, 1.4);
  }
  if (id === 'homein') {
    shell(); win(0, 2.45, 2.1, 1.75, { curtain: true }); flags(0, 4.35, Z + 0.35, 5.6, 14); sofa(-1.75, -1.6, 2, accent); shelf(2.3, -2.3, 1.4, 4, trim); matRound(0, 0.4, 5, 3.2);
    shade(1.65, -0.4, 1.7, 1.5); cyl(dark, 1.65, 0.36, -0.4, 0.13, 0.7, 0.13); cyl(wood, 1.65, 0.72, -0.4, 1.5, 0.09, 1.5); cyl(paper, 1.65, 0.78, -0.4, 1.3, 0.02, 1.3); local(1.65, 0.79, -0.4, 0, () => { cyl(milk, 0, 0.05, 0, 0.92, 0.05, 0.92); cyl(0xffd9e2, 0, 0.23, 0, 0.74, 0.32, 0.74); cyl(milk, 0, 0.41, 0, 0.78, 0.08, 0.78); each(8, i => { const t = i * Math.PI / 4; ball(milk, Math.cos(t) * 0.34, 0.41, Math.sin(t) * 0.34, 0.17, 0.17, 0.17); ball(0xed4962, Math.cos(t) * 0.24, 0.51, Math.sin(t) * 0.24, 0.13, 0.15, 0.13); }); each(3, (i, k) => { cyl([sky, gold, mint][i], k * 0.12, 0.6, 0.02, 0.035, 0.3, 0.035); glow(0xffd45e, k * 0.12, 0.8, 0.02, 0.06, 0.11, 0.06); }); });
    gift(-2.05, 0, -0.5, 0.72, 0.55, 0x6fb7ea, 0xffffff, 0.3); gift(-1.42, 0, -0.35, 0.52, 0.42, gold, berry, -0.3); gift(-2.02, 0.6, -0.5, 0.42, 0.34, pink, paper, 0.1); balloon(-2.25, 2.95, -1.7, pink, 1.15); balloon(-1.75, 3.4, -1.9, sky, 1.1); balloon(1.65, 3.1, -1.9, gold, 1.15); balloon(2.2, 3.4, -1.5, mint, 1.1); lamp(2.2, 2.13, -2.3, 0.6);
  }
  if (id === 'library') {
    shell(); for (const s of [-1, 1]) { shelf(s * 2.12, -2.3, 2.2, 8, trim); } win(0, 2.55, 1.75, 2, {}); box(accent, 0, 0.45, -2.25, 2, 0.32, 0.6); pillow(-0.55, 0.78, -2.3, 0xffd28a, 0.1); pillow(0.5, 0.78, -2.3, 0xf3a08f, -0.1); box(trim, 0, 0.2, -2.25, 2.1, 0.3, 0.56);
    table(-1.95, -0.55, 1.5, 0.9, 0.76, trim); lamp(-2.2, 0.76, -0.7, 0.72, 0x9fd8c4); pages(-1.65, 0.77, -0.45); each(3, i => book(-1.4, 0.78 + i * 0.105, -0.8, 0.42, [berry, blue, gold][i], i * 0.25 - 0.2)); local(1.75, 0, -1.6, 0, () => { for (const s of [-1, 1]) box(mix(wood, gold, 0.3), s * 0.28, 1.45, -0.2, 0.07, 3, 0.07, 0, 0, -0.16); each(7, i => box(mix(wood, gold, 0.3), 0, 0.3 + i * 0.4, -0.02 - i * 0.066, 0.56, 0.05, 0.07)); }); plant(2.1, 0, -0.7, 1.3); shade(1.6, 0, 0.6, 0.6); each(4, i => book(1.5, 0.01 + i * 0.105, 0, 0.5, [mint, pink, blue, gold][i], i * 0.3)); pendant(-1.45, -0.8, 3.95, 0x9fd8c4); pendant(1.45, -0.8, 3.95, 0x9fd8c4);
  }
  if (id === 'office') {
    shell({ dado: 0.5 }); win(-1.35, 2.6, 2.1, 1.9); each(7, (i, k) => box([0xb4cfe8, 0xcbdcee, 0xa3c1de][i % 3], -1.35 + k * 0.29, 1.92 + (i * 5 % 4) * 0.09, Z + 0.112, 0.23, 0.5 + (i * 5 % 4) * 0.2, 0.02)); 
    box(0xb7bcc8, 1.4, 2.7, Z + 0.04, 1.95, 1.45, 0.06); box(0xffffff, 1.4, 2.7, Z + 0.08, 1.81, 1.3, 0.02); each(4, i => box([0x5b9fe0, 0xffb74d, 0x59b88f, 0xf07a7a][i], 0.75 + i * 0.24, 2.35 + (0.18 + i * 0.13) / 2, Z + 0.1, 0.16, 0.18 + i * 0.13, 0.01)); each(4, (i) => box([0xffe08a, 0xffb8c6, 0xb5e6cf, 0xbcd9f7][i], 1.82 + (i % 2) * 0.29, 3 - (i >> 1) * 0.34, Z + 0.1, 0.24, 0.24, 0.01)); each(2, i => box(0x9aa3ad, 1.05, 3.16 - i * 0.14, Z + 0.1, 0.75 - i * 0.2, 0.04, 0.01)); box(0xb7bcc8, 1.4, 1.94, Z + 0.14, 1.2, 0.05, 0.12);
    for (const s of [-1, 1]) { table(s * 1.85, -0.85, 1.75, 0.95, 0.76, 0xe7c49b); pc(s * 1.75, 0.76, -0.95, 0.95); box(0xffffff, s * 1.75, 0.79, -0.55, 0.62, 0.035, 0.2); cup(s * 1.15, 0.77, -0.6, s < 0 ? accent : 0xffb74d); } each(3, i => book(-2.4, 0.78 + i * 0.105, -0.75, 0.4, [berry, gold, mint][i], i * 0.2)); jar(2.45, 0.77, -0.7, 0x4a86c5, 0.2, 0.15); each(3, i => box([pink, gold, leaf][i], 2.42 + i * 0.03, 1.06, -0.7, 0.03, 0.3, 0.03, 0, (i - 1) * 0.2));
    clock(0.05, 3.95, 0.34); plant(0.05, 0, -2.1, 1.5); 
  }
  return { groups: a.groups.map(g => ({ batch: g.batch, origin: g.origin })), labels: a.labels };
}
