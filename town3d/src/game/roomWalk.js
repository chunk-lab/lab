// 自宅と住人宅で同じ歩行・追従カメラを使う。
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

export function resolveWalk(nx, nz, rm, blockers) {
  const R = 0.33;
  nx = clamp(nx, R + 0.05, rm.cols - R - 0.05); nz = clamp(nz, R + 0.05, rm.rows - R - 0.05);
  for (let it = 0; it < 2; it++) for (const b of blockers) {
    const cx = clamp(nx, b.x0, b.x1), cz = clamp(nz, b.z0, b.z1), dx = nx - cx, dz = nz - cz, d = Math.hypot(dx, dz);
    if (d < R) { if (d > 1e-4) { nx = cx + dx / d * R; nz = cz + dz / d * R; } else { nx = b.x0 - R; } }   // めりこんだら外へ
  }
  return [clamp(nx, R + 0.05, rm.cols - R - 0.05), clamp(nz, R + 0.05, rm.rows - R - 0.05)];
}

export function stepRoom(dt, inp, walkTo, wx, wz, wry, wspeed, wyaw, wpitch, wdist, wPose, standUp) {
  wyaw -= inp.camDX * 0.006; wpitch = clamp(wpitch + inp.camDY * 0.004, 0.04, 1.3); wdist = clamp(wdist + inp.zoom * 0.6, 1.5, 9);
  const mag = Math.min(1, Math.hypot(inp.mx, inp.my)), target = mag > 0.05 && !wPose ? (inp.run ? 5.5 : 3.2) * Math.max(mag, 0.4) : 0;
  if (wPose && mag > 0.3) { [wx,wz] = standUp(); wPose = null; }   // 動こうとしたら、立つ
  wspeed += (target - wspeed) * Math.min(1, dt * 10);
  if (mag > 0.05 && !wPose) {
    const sn = Math.sin(wyaw), cs = Math.cos(wyaw), vx = (inp.mx * cs + inp.my * sn) / mag, vz = (-inp.mx * sn + inp.my * cs) / mag;
    let d = Math.atan2(vx, vz) - wry; d = Math.atan2(Math.sin(d), Math.cos(d)); wry += d * Math.min(1, dt * 12);
    [wx, wz] = walkTo(wx + vx * wspeed * dt, wz + vz * wspeed * dt);
  }
  return [wx, wz, wry, wspeed, wyaw, wpitch, wdist];
}

export function followRoom(cam, look, wx, wz, wyaw, op, wdist) {
  cam.position.set(wx + Math.sin(wyaw) * Math.cos(op) * wdist, 1.1 + Math.sin(op) * wdist, wz + Math.cos(wyaw) * Math.cos(op) * wdist);
  cam.lookAt(look);
}
