// 英会話の3D。開いた場面の住人1人と、背景の絵1枚だけを読む。背景は、前もって撮っておいた絵(tools/talkbg)を敷くだけ
const CAM = { pos: [0, 1.95, 3.3], x: -0.13, fov: 40 }, WHO = [0, 0, -0.62], GIVE = [0.34, 0.86, 0.34];
const PROP = { coffee: 'red', latte: 'blue', tea: 'tea', juice: 'blue', donut: 'donut', cake: 'cake', sandwich: 'sand', cookie: 'donut' }, ITEMS = ['red', 'blue', 'tea', 'donut', 'cake', 'sand'];
const backOf = (lib, id) => { const b = new Image(); b.className = 'bgi'; b.alt = ''; b.src = lib.base + 'bg/' + id + '.webp?v=' + encodeURIComponent(lib.rev); return b; };
// カフェ。カウンターと品物は店番と同じ。位置・カメラは決まった数字を置くだけ
export async function cafeWorld(lib) {
  const { T } = lib, scene = new T.Scene(), back = backOf(lib, 'cafein');
  const gltf = await new lib.GLTFLoader().setMeshoptDecoder(lib.MeshoptDecoder).loadAsync(lib.shop + 'shop.glb?v=' + encodeURIComponent(lib.rev));
  const M = {}, mats = new Set(), prop = new T.MeshToonMaterial({ vertexColors: true }); mats.add(prop);
  for (const o of [...gltf.scene.children]) { M[o.name] = o; o.traverse(m => { if (m.isMesh) m.material = prop; }); scene.add(o); }
  for (const k of ITEMS) if (M[k]) { M[k].position.fromArray(GIVE); M[k].visible = false; } for (const k of ['tray', 'basket']) if (M[k]) M[k].visible = false;
  scene.add(new T.HemisphereLight(0xffffff, 0xe8c0a0, 1.35)); const sun = new T.DirectionalLight(0xfff0d8, 1.05); sun.position.set(2.5, 5, 4); scene.add(sun);
  const ch = lib.useGlb(lib.makeCharacter(lib.LOOKS.mio), 'mii', { first: true }); ch.root.position.fromArray(WHO); scene.add(ch.root); await Promise.all([ch.glbReady, back.decode()]);
  const gl = new T.WebGLRenderer({ antialias: true, alpha: true }); gl.setPixelRatio(Math.min(2, devicePixelRatio)); gl.outputColorSpace = T.SRGBColorSpace;
  const cam = new T.PerspectiveCamera(CAM.fov, 1, 0.1, 40); cam.position.fromArray(CAM.pos); cam.rotation.x = CAM.x;
  const drop = () => { ch.glbOff?.(); Object.values(M).forEach(o => o.traverse(x => x.geometry?.dispose())); mats.forEach(m => m.dispose()); gl.dispose(); gl.forceContextLoss?.(); gl.domElement.remove(); back.remove(); };
  const clear = () => { for (const k of ITEMS) if (M[k]) M[k].visible = false; };
  return { scene, ch, gl, cam, back, drop, clear, serve: k => { const m = M[PROP[k]]; if (m) m.visible = true; } };
}

// 台本の場面。カメラは全員同じ決まった位置(住人の背は、モデルのデータでそろっている)
const FACE = { pos: [0, 1.62, 3.5], x: -0.06, fov: 36 }, LIGHT = { day: [0xffffff, 0xe6dccb, 1.25, 0xfff4e0, 0.95], eve: [0xffe9d6, 0xc9a08a, 1.05, 0xffc58a, 0.95] };
export async function sceneWorld(lib, C) {
  const { T } = lib, scene = new T.Scene(), back = backOf(lib, C.bg);
  const [a, b, c, d, e] = LIGHT[C.bg.endsWith('eve') ? 'eve' : 'day']; scene.add(new T.HemisphereLight(a, b, c)); const sun = new T.DirectionalLight(d, e); sun.position.set(2.5, 5, 4); scene.add(sun);
  const ch = lib.useGlb(lib.makeCharacter(lib.LOOKS.mio), C.who, { first: true }); scene.add(ch.root); await Promise.all([ch.glbReady, back.decode()]);
  const gl = new T.WebGLRenderer({ antialias: true, alpha: true }); gl.setPixelRatio(Math.min(2, devicePixelRatio)); gl.outputColorSpace = T.SRGBColorSpace;
  const cam = new T.PerspectiveCamera(FACE.fov, 1, 0.1, 40); cam.position.fromArray(FACE.pos); cam.rotation.x = FACE.x;
  return { scene, ch, gl, cam, back, drop() { ch.glbOff?.(); gl.dispose(); gl.forceContextLoss?.(); gl.domElement.remove(); back.remove(); } };
}
