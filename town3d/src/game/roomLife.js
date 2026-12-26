// 室内の生活動作。座標は各部屋の床を基準にメートルで指定する。
const clamp = (x,a,b) => Math.min(b,Math.max(a,x));

export function followGuest(dt, walkTo, wx, wz, wry, gx, gz, gry, gHold, gK, gPose) {
  let sp = 0;
  if (gPose) { gx = gPose.x; gz = gPose.z; gry = gPose.ry; }
  else {
    const tx = wx + Math.cos(wry) * 0.62, tz = wz - Math.sin(wry) * 0.62, [cx, cz] = walkTo(tx, tz), free = Math.hypot(cx - tx, cz - tz) < 0.06;
    if (gHold && !free) gHold = false; else if (!gHold && free && Math.hypot(gx - tx, gz - tz) < 1.6) { gHold = true; gK = 0; }
    const ox = gx, oz = gz;
    if (gHold) { gK = Math.min(1, gK + dt * 2.5); const k = gK < 1 ? 1 - Math.exp(-dt * 8) : 1; gx += (tx - gx) * k; gz += (tz - gz) * k; gry = wry; }
    else {   // 手をはなしているときは、うしろについてくる
      const bx = wx - Math.sin(wry) * 0.9, bz = wz - Math.cos(wry) * 0.9, d = Math.hypot(bx - gx, bz - gz);
      if (d > 0.3) { const v = Math.min(d * 3, 4) * dt; [gx, gz] = walkTo(gx + (bx - gx) / d * v, gz + (bz - gz) / d * v); gry = Math.atan2(bx - ox, bz - oz); }
    }
    sp = Math.hypot(gx - ox, gz - oz) / Math.max(dt, 1e-3);
  }
  return [gx, gz, gry, gHold, gK, sp];
}

export function linkHands(holdP, wme, gch, wx, wz, gx, gz, wPose, gPose, gHold, floor = 0) {
  if ((gHold && !wPose) || (gPose && wPose)) { holdP.set((wx + gx) / 2, floor + (gPose ? gPose.y + (gPose.pose === 'lie' ? 0.12 : 0.55) : 0.66), (wz + gz) / 2); gch.holdTo = holdP; gch.holdArm = 0; wme.holdTo = holdP; wme.holdArm = 1; }
  else { gch.holdTo = null; wme.holdTo = null; }
}

export function floorRest(walkTo, wx, wz, wry, wme, gch, gap = 0.6) {
  let wy, wPose;
  const sn = Math.sin(wry), cs = Math.cos(wry);
  if (gch) { [wx, wz] = walkTo(wx - cs * gap / 2, wz + sn * gap / 2); }
  // 頭はうしろへのびるので、2人とも頭までへやの中に入るように、ずらす
  for (let k = 0; k < 3; k++) for (const [ox, oz] of [[0, 0], [-Math.sin(wry) * 1.3, -Math.cos(wry) * 1.3], ...(gch ? [[cs * gap, -sn * gap], [cs * gap - Math.sin(wry) * 1.3, -sn * gap - Math.cos(wry) * 1.3]] : [])]) { const [ax, az] = walkTo(wx + ox, wz + oz); wx += ax - (wx + ox); wz += az - (wz + oz); }
  wy = wme.hasLay ? 0.02 : 0.14; wPose = { p: null, floor: true, stand: [0, 0.6], yaw: wry, cx: wx, cz: wz }; wme.pose = 'lie'; wme.lieKind = 'goro';
  return [wx, wz, wy, wPose];
}

export function restOn(p, it, cx, cz, yaw, lift, wx, wz, wme, gch) {
  let wry, wy, wPose;
  const sn = Math.sin(yaw), cs = Math.cos(yaw);
  let lx = (wx - cx) * cs - (wz - cz) * sn, lz;
  const pair = gch && (it.lie || it.w / 2 - 0.5 >= 0.3);   // お客さんと2人:自分は右、お客さんは左
  if (it.sit) { const lim = Math.max(0, it.w / 2 - 0.5); lx = pair ? -0.3 : clamp(lx, -lim, lim); lz = -0.02; } else { lx = pair ? -0.3 : 0; lz = 0.8; }
  wx = cx + lx * cs + lz * sn; wz = cz - lx * sn + lz * cs; wry = yaw;
  wy = lift + (it.sit ? 0 : it.lie + (wme.hasLay ? 0 : 0.14)); wme.seatH = it.sit ? it.sit : null;
  wPose = { p, lx, stand: it.sit ? [lx, it.d / 2 + 0.6] : [it.w / 2 + 0.55, 0.3], yaw, cx, cz };
  wme.pose = it.sit ? 'sit' : 'lie'; wme.lieKind = 'sleep';
  return [wx, wz, wry, wy, wPose, pair];
}

export function standPoint(wPose, walkTo) {
  let wx, wz;
  const { stand, yaw, cx, cz } = wPose, sn = Math.sin(yaw), cs = Math.cos(yaw);
  [wx, wz] = walkTo(cx + stand[0] * cs + stand[1] * sn, cz - stand[0] * sn + stand[1] * cs);
  return [wx, wz];
}
