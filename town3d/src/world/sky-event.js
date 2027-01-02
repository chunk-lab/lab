import * as THREE from 'three';
export function createSkyEvent(scene, moonU) {
  // 日食:太陽(ふだんは出さない)と、それをかくす月。ここは日食のあいだだけ見える
  const discGeo = new THREE.CircleGeometry(1, 40);
  const sunDisc = new THREE.Mesh(discGeo, new THREE.MeshBasicMaterial({ color: 0xfff4d6, transparent: true, depthWrite: false, fog: false, toneMapped: false }));
  const glowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d', { willReadFrequently: true }), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,238,180,0.8)'); gr.addColorStop(0.3, 'rgba(255,230,160,0.4)'); gr.addColorStop(0.55, 'rgba(255,225,155,0.12)'); gr.addColorStop(1, 'rgba(255,225,155,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();
  const sunGlow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: glowTex, transparent: true, opacity: 0.8, depthWrite: false, fog: false, toneMapped: false, blending: THREE.AdditiveBlending }));
  // ダイヤモンドリング:かくれる直前・出た直後に、ふちの一点がまぶしく光る
  const flareTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d', { willReadFrequently: true }); const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.12, 'rgba(255,250,235,0.9)'); gr.addColorStop(0.35, 'rgba(255,240,200,0.28)'); gr.addColorStop(1, 'rgba(255,240,200,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); g.globalCompositeOperation = 'lighter'; for (const [w, h] of [[128, 5], [5, 128]]) { const l = g.createLinearGradient(0, 0, w > h ? 128 : 0, w > h ? 0 : 128); l.addColorStop(0, 'rgba(255,255,255,0)'); l.addColorStop(0.5, 'rgba(255,255,255,0.9)'); l.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = l; g.fillRect(64 - w / 2, 64 - h / 2, w, h); } return new THREE.CanvasTexture(c); })();
  const flare = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: flareTex, transparent: true, depthWrite: false, fog: false, toneMapped: false, blending: THREE.AdditiveBlending, opacity: 0 }));
  const coronaTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d', { willReadFrequently: true }), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,250,235,0)'); gr.addColorStop(0.36, 'rgba(255,250,235,0)'); gr.addColorStop(0.41, 'rgba(255,248,225,0.95)'); gr.addColorStop(0.55, 'rgba(255,235,185,0.42)'); gr.addColorStop(0.8, 'rgba(255,225,160,0.1)'); gr.addColorStop(1, 'rgba(255,225,160,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();
  const corona = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: coronaTex, transparent: true, depthWrite: false, fog: false, toneMapped: false, blending: THREE.AdditiveBlending, opacity: 0 }));
  const sunCover = new THREE.Mesh(discGeo, new THREE.MeshBasicMaterial({ color: 0x07060e, transparent: true, depthWrite: false, fog: false, toneMapped: false }));
  for (const m of [sunGlow, sunDisc, sunCover, corona, flare]) { m.visible = false; m.frustumCulled = false; m.renderOrder = -1; scene.add(m); }
  sunGlow.renderOrder = -2; corona.renderOrder = 0; flare.renderOrder = 1;
  const bow = new THREE.Group(); bow.visible = false;
  { const cols = [0xff5a5a, 0xff9a4a, 0xffe05a, 0x6bdc6b, 0x58b8ff, 0x5a6cff, 0xa06aff];
    cols.forEach((c, i) => { for (const [w, op] of [[7, 0.1], [3.4, 0.28]]) { const r0 = 150 - i * 3.2; const m = new THREE.Mesh(new THREE.RingGeometry(r0 - w / 2, r0 + w / 2, 96, 1, 0, Math.PI), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: op, depthWrite: false, fog: false, toneMapped: false, side: THREE.DoubleSide })); m.userData.op = op; bow.add(m); } });
  }
  bow.renderOrder = -1; bow.traverse(o => { o.renderOrder = -1; o.frustumCulled = false; }); scene.add(bow);
  const sstep = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  return { sunDisc, bow,
    hide() { for (const m of [sunGlow, sunDisc, sunCover, corona, flare]) m.visible = false; },
    tick(dt,s) {
      const E = this.eclipse; let ecl = 0;
      if (E) {
        E.t += dt; const p = Math.min(1, E.t / E.dur), u = p * 2 - 1;
        if (E.kind === 'solar') {
          // 太陽と月のずれ d(太陽の半径=1 にして)。真ん中ほどゆっくり動く → 皆既の時間がのびる
          const R = 1, r = 1.06, off = 2.12 * (0.7 * u + 0.3 * u * u * u), d = Math.abs(off);
          let cov; if (d >= R + r) cov = 0; else if (d <= r - R) cov = 1; else { const a = Math.acos((d * d + R * R - r * r) / (2 * d * R)), b = Math.acos((d * d + r * r - R * R) / (2 * d * r)); cov = (R * R * (a - Math.sin(2 * a) / 2) + r * r * (b - Math.sin(2 * b) / 2)) / (Math.PI * R * R); }
          E.cover = ecl = Math.max(0, Math.min(1, cov)); E.off = off;
        } else {
          const cx = 2.4 * (0.6 * u + 0.4 * u * u * u); moonU.uC.value = cx; E.cover = ecl = Math.max(0, 1 - Math.max(0, Math.abs(cx) - 0.45) / 1.9);
        }
        if (p >= 1) { this.stopEclipse(); }
      }
      const W = this.weather;
      if (W) {
        W.t += dt; const p = W.t / W.dur;
        W.rain = sstep(0, 0.1, p) * (1 - sstep(0.52, 0.66, p)); W.bow = sstep(0.6, 0.74, p) * (1 - sstep(0.9, 1, p));
        this.rainLevel = W.rain;
        if (p >= 1) this.stopWeather();
      }
      if (E && E.kind === 'solar') {   // 日食のあいだは、空と光を夕ぐれ→夜に近づける
        const deep = new THREE.Color(0x1d1a40), warm = new THREE.Color(0xb86a5a);
        s.sunI *= 1 - 0.88 * ecl; s.hemiI *= 1 - 0.5 * ecl; s.top.lerp(deep, 0.85 * ecl); s.bottom.lerp(warm, 0.55 * ecl).lerp(deep, 0.25 * ecl);
        s.night = Math.max(s.night, ecl * 0.85);
      }
    },
    draw(dir,focus) {
      const E=this.eclipse, ecl=E?.cover || 0;
      if (E && this.eclipse) {   // 太陽の向きに、日食の円を置く(カメラのほうを向ける)
        const sd = dir.clone().normalize(), sp = focus.clone().addScaledVector(sd, 330), up = new THREE.Vector3(0, 1, 0), rt = new THREE.Vector3().crossVectors(up, sd).normalize();
        if (E.kind === 'solar') {
          const Rs = 15;
          sunGlow.position.copy(sp); sunGlow.lookAt(focus); sunGlow.scale.setScalar(Rs * 7);
          sunDisc.position.copy(sp); sunDisc.lookAt(focus); sunDisc.scale.setScalar(Rs);
          sunCover.position.copy(sp).addScaledVector(rt, E.off * Rs).addScaledVector(sd, -1); sunCover.lookAt(focus); sunCover.scale.setScalar(Rs * 1.04);
          corona.position.copy(sp).addScaledVector(sd, -2); corona.lookAt(focus); corona.scale.setScalar(Rs * 5); const ad = Math.abs(E.off), w = 1 + ad - 1.06, fl = sstep(0.4, 0.06, w) * sstep(0, 0.035, w), sgn = E.off >= 0 ? -1 : 1;
          corona.material.opacity = Math.max(Math.max(0, (ecl - 0.93) / 0.07), 0.5 * fl);
          flare.position.copy(sp).addScaledVector(rt, sgn * (1 - Math.max(0, w) * 0.5) * Rs).addScaledVector(sd, -3); flare.lookAt(focus); flare.scale.setScalar(Rs * (1.2 + 3 * fl)); flare.material.opacity = fl;
          sunGlow.material.opacity = 0.8 * (1 - ecl);
          for (const m of [sunGlow, sunDisc, sunCover, corona, flare]) m.visible = true;
        }
      }
        const W = this.weather;
        if (W && W.bow > 0.01) {
          const hx = -dir.x, hz = -dir.z, hl = Math.hypot(hx, hz) || 1;
          bow.position.set(focus.x + hx / hl * 300, -2, focus.z + hz / hl * 300); bow.lookAt(focus.x, -2, focus.z); bow.visible = true;
          bow.children.forEach(m => { m.material.opacity = m.userData.op * W.bow * 1.6; });
        } else bow.visible = false;
    }
  };
}
