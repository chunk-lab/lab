import { tasks } from './match.js';
export function paint(c, map, p, partner, sites = []) {
  const k = 4;
  c.width = 140 * k;
  c.height = 148 * k;
  const b = c.getContext('2d');
  b.scale(k, k);
  b.translate(70, 78);
  b.fillStyle = '#173451';
  b.fillRect(-70, -78, 140, 148);
  b.fillStyle = '#234a68';
  b.fillRect(-5, -78, 10, 148);
  b.fillRect(-70, -5, 140, 10);
  b.fillStyle = '#1c5456';
  b.fillRect(20, 7, 42, 24);
  b.fillRect(-57, -31, 24, 24);
  for (const w of map.walls) {
    b.fillStyle = w.h > 1.25 ? '#081d35' : '#49718b';
    if (w.r != null) {
      b.beginPath();
      b.arc(w.cx, w.cz, Math.max(0.48, w.r), 0, Math.PI * 2);
      b.fill();
    } else b.fillRect(w.x0, w.z0, w.x1 - w.x0, w.z1 - w.z0);
  }
  b.textAlign = 'center';
  b.font = 'bold 4.6px sans-serif';
  b.fillStyle = '#b2cfe0';
  for (const [s, x, z] of [
    ['学校', 0, -68],
    ['神社', -44, -22],
    ['公園', 43, 20],
    ['映画館', 12, 49],
    ['北 ↑', 58, -69],
    ['広場', 0, 2],
  ])
    b.fillText(s, x, z);
  function dot(v, color, label) {
    b.beginPath();
    b.arc(v.x, v.z, 3.1, 0, Math.PI * 2);
    b.fillStyle = color;
    b.fill();
    b.lineWidth = 0.7;
    b.strokeStyle = '#041126';
    b.stroke();
    b.fillStyle = color;
    b.strokeText(label, Math.max(-60, Math.min(60, v.x)), v.z < -68 ? v.z + 9 : v.z - 5);
    b.fillText(label, Math.max(-60, Math.min(60, v.x)), v.z < -68 ? v.z + 9 : v.z - 5);
  }
  for (const s of sites) if (!s.done) dot(s, '#ffdb53', tasks[s.i][6]);
  if (partner && !partner.caught) dot(partner, '#ff93dc', 'ペア');
  if (p.yaw != null) {
    b.save();
    b.translate(p.x, p.z);
    b.rotate(-p.yaw);
    b.fillStyle = '#5bf9d44d';
    b.beginPath();
    b.moveTo(0, 0);
    b.lineTo(-10, 10);
    b.lineTo(10, 10);
    b.fill();
    b.restore();
  }
  dot(p, '#60ffe0', '自分');
}
