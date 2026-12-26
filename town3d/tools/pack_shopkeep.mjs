// 店番の3D素材(Tripoの書き出し)を、大きさ・向き・足元をそろえて1つにまとめる。素材を差し替えたら1回動かす
//   node tools/pack_shopkeep.mjs 素材のフォルダ [出力.glb]   (NAME.glb を置く。要: @gltf-transform/core・functions・extensions、meshoptimizer、sharp)
import path from 'node:path'; import { createRequire } from 'node:module'; import { pathToFileURL } from 'node:url';
const rq = createRequire(path.join(process.env.GT_DIR || process.cwd(), 'x.js')), im = n => import(pathToFileURL(rq.resolve(n)).href);
const { NodeIO } = await im('@gltf-transform/core'), { ALL_EXTENSIONS } = await im('@gltf-transform/extensions'), F = await im('@gltf-transform/functions'), { MeshoptDecoder, MeshoptEncoder } = await im('meshoptimizer'), sharp = (await im('sharp')).default;
await MeshoptDecoder.ready; await MeshoptEncoder.ready;
// rot=正面を手前(+z)へ向ける回転(度) / size=[横,高さ,奥行](m。0は比率のまま) / at=置く所 / tex=絵の大きさ
const SPEC = {
  room: { rot: 0, size: [5.6, 0, 0], back: -1.9, tex: 1024 }, counter: { rot: 0, size: [3.6, 0.86, 2.75], at: [0, 0, 1.15], tex: 1024 }, cat: { rot: 0, size: [0, 0.56, 0], tex: 512 },
  red: { rot: 0, size: [0, 0.3, 0], tex: 256 }, blue: { rot: 0, size: [0, 0.3, 0], tex: 256 }, tea: { rot: 0, size: [0, 0.34, 0], tex: 256 }, donut: { rot: 0, size: [0, 0.36, 0], tex: 256 }, cake: { rot: 0, size: [0, 0.36, 0], tex: 256 }, sand: { rot: 0, size: [0, 0.32, 0], tex: 256 },
  tray: { rot: 0, size: [0.66, 0, 0], tex: 256 }, basket: { rot: 0, size: [0.62, 0, 0], tex: 256 },
};
const [dir, out = new URL('../assets/shopkeep/shop.glb', import.meta.url).pathname] = process.argv.slice(2);
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });
let all = null;
for (const [name, s] of Object.entries(SPEC)) {
  const d = await io.read(path.join(dir, name + '.glb')); await d.transform(F.dequantize());
  const sc = d.getRoot().listScenes()[0], top = d.createNode('fit'); for (const c of sc.listChildren()) { sc.removeChild(c); top.addChild(c); } sc.addChild(top);
  const a = s.rot * Math.PI / 360; top.setRotation([0, Math.sin(a), 0, Math.cos(a)]);
  let b = F.getBounds(sc); const w = b.max.map((v, i) => v - b.min[i]), k0 = s.size.map((v, i) => v && v / w[i]), k = k0.map(v => v || k0.find(Boolean));
  const mid = d.createNode('scale').setScale(k); sc.removeChild(top); mid.addChild(top); sc.addChild(mid); b = F.getBounds(sc);
  const p = s.at || [0, 0, 0]; mid.setTranslation([p[0] - (b.min[0] + b.max[0]) / 2, p[1] - b.min[1], s.back != null ? s.back - b.min[2] : p[2] - (b.min[2] + b.max[2]) / 2]);
  for (const m of d.getRoot().listMaterials()) { m.setNormalTexture(null).setMetallicRoughnessTexture(null).setOcclusionTexture(null).setEmissiveTexture(null); }
  for (const t of d.getRoot().listTextures()) if (t.listParents().length > 1) { t.setImage(await sharp(t.getImage()).resize(s.tex, s.tex).webp({ quality: 86 }).toBuffer()).setMimeType('image/webp'); }
  await d.transform(F.flatten(), F.join(), F.prune());
  for (const n of d.getRoot().listNodes()) if (n.getMesh()) { F.transformMesh(n.getMesh(), n.getWorldMatrix()); n.setMatrix([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]).setName(name); }
  const g = F.getBounds(d.getRoot().listScenes()[0]); console.log(name, 'min', g.min.map(v => +v.toFixed(2)), 'max', g.max.map(v => +v.toFixed(2)));
  if (!all) all = d; else F.mergeDocuments(all, d);
}
const R = all.getRoot(), S = R.listScenes()[0]; for (const x of R.listScenes().slice(1)) { for (const c of x.listChildren()) S.addChild(c); x.dispose(); }
await all.transform(F.unpartition(), F.prune(), F.weld(), F.reorder({ encoder: MeshoptEncoder }));
const { EXTMeshoptCompression, EXTTextureWebP } = await im('@gltf-transform/extensions');
if (R.listTextures().length) all.createExtension(EXTTextureWebP).setRequired(true);
all.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.QUANTIZE });
import('node:fs').then(fs => fs.mkdirSync(path.dirname(out), { recursive: true })); await io.write(out, all);
console.log(out, (await import('node:fs')).statSync(out).size, 'bytes');
