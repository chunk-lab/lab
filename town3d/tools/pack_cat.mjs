// put_cat.py で入れた、圧縮していない部品のデータを meshopt で圧縮する(元の wildlife.glb と同じ EXT_meshopt_compression)
//   MESHOPT=/path/to/node_modules/meshoptimizer/index.module.js node tools/pack_cat.mjs
//   (meshoptimizer は npm i meshoptimizer で入れる。町が読むときは three の MeshoptDecoder で元にもどる)
import fs from 'fs';
const { MeshoptEncoder } = await import(process.env.MESHOPT || 'meshoptimizer');
await MeshoptEncoder.ready;

const SRC = 'assets/buildings/wildlife.glb';
const b = fs.readFileSync(SRC);
const jl = b.readUInt32LE(12), g = JSON.parse(b.subarray(20, 20 + jl).toString()), bl = b.readUInt32LE(20 + jl);
const bin = b.subarray(28 + jl, 28 + jl + bl);
const BUF = g.buffers.findIndex(x => !x.uri && !x.extensions?.EXT_meshopt_compression?.fallback);
const FB = g.buffers.findIndex(x => x.extensions?.EXT_meshopt_compression?.fallback);
const out = []; let len = 0;
const put = data => { while (len % 4) { out.push(Buffer.alloc(1)); len++; } const off = len; out.push(Buffer.from(data)); len += data.length; return off; };
let n = 0;
for (const v of g.bufferViews) {
  const ext = v.extensions?.EXT_meshopt_compression;
  if (ext) { const off = put(bin.subarray(ext.byteOffset || 0, (ext.byteOffset || 0) + ext.byteLength)); ext.byteOffset = off; continue; }   // もう圧縮されているもの
  const src = new Uint8Array(bin.subarray(v.byteOffset || 0, (v.byteOffset || 0) + v.byteLength));
  if (v.buffer !== BUF || !(v.target === 34962 || v.target === 34963)) { v.byteOffset = put(src); continue; }   // 画像など
  const tri = v.target === 34963, stride = tri ? 2 : v.byteStride, count = v.byteLength / stride;
  const enc = MeshoptEncoder.encodeGltfBuffer(src, count, stride, tri ? 'TRIANGLES' : 'ATTRIBUTES');
  const off = put(enc);
  const fbOff = g.buffers[FB].byteLength; g.buffers[FB].byteLength += v.byteLength + ((4 - v.byteLength % 4) % 4);
  v.extensions = { EXT_meshopt_compression: { buffer: BUF, byteOffset: off, byteLength: enc.length, byteStride: stride, mode: tri ? 'TRIANGLES' : 'ATTRIBUTES', count } };
  v.buffer = FB; v.byteOffset = fbOff; n++;
}
while (len % 4) { out.push(Buffer.alloc(1)); len++; }
const nb = Buffer.concat(out); g.buffers[BUF].byteLength = nb.length;
let js = Buffer.from(JSON.stringify(g)); if (js.length % 4) js = Buffer.concat([js, Buffer.alloc(4 - js.length % 4, 0x20)]);
const head = Buffer.alloc(12); head.writeUInt32LE(0x46546C67, 0); head.writeUInt32LE(2, 4); head.writeUInt32LE(12 + 8 + js.length + 8 + nb.length, 8);
const c1 = Buffer.alloc(8); c1.writeUInt32LE(js.length, 0); c1.writeUInt32LE(0x4E4F534A, 4);
const c2 = Buffer.alloc(8); c2.writeUInt32LE(nb.length, 0); c2.writeUInt32LE(0x004E4942, 4);
fs.writeFileSync(SRC, Buffer.concat([head, c1, js, c2, nb]));
console.log('圧縮した部品のデータ', n, '→', fs.statSync(SRC).size, 'bytes');
