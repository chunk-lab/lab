// node tools/faces/bake-bath.cjs <表情確認 第18版のpublic/>   (オフライン専用)
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path');
const { createHash } = require('node:crypto');
const { gunzipSync, gzipSync } = require('node:zlib');
const { createCanvas, Path2D } = require('@napi-rs/canvas');
const sharp = require('sharp');
const root = path.resolve(__dirname, '../..'), studio = path.resolve(process.argv[2]);
const app = fs.readFileSync(path.join(studio,'app.js'),'utf8');
assert.equal(createHash('sha256').update(app).digest('hex'),
  'd1974f87042bf8111ad62477f924af3321a9350fe77b598dcb9e7ef987166f24','Expected studio a6e6941');
const section = (a,b) => app.slice(app.indexOf(a),app.indexOf(b,app.indexOf(a)));
const {expressionLayer,defaults,profiles} = new Function('document','Path2D',
  section('// Face-local','function failed') + section('const defaultWink','function legacy') +
  'return {expressionLayer,defaults,profiles}')({createElement:()=>createCanvas(1,1)},Path2D);

function glb(file) {
  const b=fs.readFileSync(file), len=b.readUInt32LE(12), model=JSON.parse(b.subarray(20,20+len));
  function attr(i) {
    const a=model.accessors[i], v=model.bufferViews[a.bufferView];
    const Type={5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array}[a.componentType];
    const n={SCALAR:1,VEC2:2,VEC3:3}[a.type];
    assert.ok(!v.byteStride || v.byteStride===n*Type.BYTES_PER_ELEMENT);
    return new Type(b.buffer,b.byteOffset+28+len+(v.byteOffset||0)+(a.byteOffset||0),a.count*n);
  }
  const p=model.meshes[0].primitives[0];
  return {pos:attr(p.attributes.POSITION), index:attr(p.indices), meta:model.extras?.studio, attr};
}

// 首と頭のウェイトが混在する2人だけ。UVの切れ目では同じ位置に同じ補正を使う。
// 顔の範囲フラグをそのままウェイトにすると鼻や頬が裂ける。髪と重なる点も動かさない。
function headWeights(pos,index,locks,area,eyes,data){
  const key=i=>pos.subarray(3*i,3*i+3).join();
  const fixed=new Set(), weight=new Map();
  for(const f of locks) for(let j=0;j<3;j++) fixed.add(key(index[3*f+j]));
  for(let i=0;i<pos.length/3;i++) if(area[2*i]){
    const x=150+1000*pos[3*i+1], y=298-1000*pos[3*i+2];
    const [l,r,t,b]=eyes[x>150?1:0];
    const d=Math.max(l-x,x-r,t-y,y-b,0), u=Math.max(0,1-d/18);
    if(u && !fixed.has(key(i))) weight.set(key(i),Math.round(1000*u*u*(3-2*u)));
  }
  for(let i=0;i<pos.length/3;i++) data[4*i+3]=weight.get(key(i))||0;
}

async function bake({id,asset}) {
  const key=id+'_mz', s=defaults(key), style=[s.lash,s.ink,s.crease,...profiles[id].slice(3)];
  const {pos,index,meta,attr}=glb(path.join(studio,'cast',key+'.glb'));
  const game=glb(path.join(root,'assets/paid',id==='mii'?'mie_mz.glb':key+'.glb'));
  // 頂点数が同じでも、頂点・面の並びが変われば保護範囲がずれる。
  assert.ok(meta.mz && !meta.upright && !s.gap && !s.mouth);
  assert.ok(pos.length===game.pos.length && pos.every((x,i)=>x===game.pos[i]),key+' position mismatch');
  assert.ok(index.length===game.index.length && index.every((x,i)=>x===game.index[i]),key+' index mismatch');
  const file=path.join(root,'assets/bath',asset+'.gz'), old=gunzipSync(fs.readFileSync(file));
  const nv=pos.length/3, end=16+397*65*12*2;
  assert.equal(old.readUInt32LE(0),nv);
  assert.equal(old.readUInt32LE(4),index.length);
  assert.equal(old.readUInt32LE(8),397);
  assert.equal(old.length,end+old.readUInt32LE(12));

  const area=attr(meta.region), tilt=attr(meta.baseTilt), depth=attr(meta.lidDepth);
  const pull=meta.cornerPull==null?null:attr(meta.cornerPull), locks=attr(meta.locks);
  // はなの眉の下の2面と目尻のつなぎ目は、浴室の片面描画で裏向きになる。
  // 顔全体を両面化せず、元の辺だけを逆順でも描く。
  const extra=[...(meta.seam||[])];
  if(id==='hana'){
    assert.deepEqual([...index.subarray(6462*3,6464*3)],[16565,16566,16567,16565,16567,16564]);
    extra.push(16565,16567,16566, 16565,16564,16567, 2206,16528,2204);
  }
  const seam=Uint16Array.from(extra), data=new Int16Array(nv*4);
  assert.ok(nv<65536 && locks.length && seam.length%3===0 && seam.every(i=>i<nv && area[2*i]));
  for(let i=0;i<nv;i++){
    assert.ok(area[2*i]<=1 && area[2*i+1]===0);
    data[4*i]=area[2*i];
    data[4*i+1]=depth[i];
    data[4*i+2]=pull?.[i]||0;
    data[4*i+3]=Math.round((3.2-s.tilt)*500*tilt[i]/255);
  }
  if(id==='koharu'||id==='yuzu'){
    assert.equal(s.tilt,3.2);
    headWeights(pos,index,locks,area,meta.eyes,data);
  }
  for(const f of locks){
    assert.ok(f*3+2<index.length && f<65536);
    for(const i of index.subarray(f*3,f*3+3))
      assert.ok(data.subarray(4*i,4*i+4).every(v=>!v),key+' protected hair '+i);
  }

  // 同じ描画関数から通常キャラと同じ5段階を生成。輪郭の細線は可逆圧縮する。
  const {draw,S,top,canvas}=expressionLayer(id,meta,createCanvas(1,1),Path2D);
  const atlas=createCanvas(600,280*5), ctx=atlas.getContext('2d');
  ctx.imageSmoothingQuality='high';
  for(let i=0;i<5;i++){
    draw([i/4,i/4,0,0,0,0,0],s.height,style);
    ctx.drawImage(canvas,0,0,300*S,140*S,0,i*280,600,280);
  }
  const image=await sharp(atlas.toBuffer('image/png')).webp({lossless:true,effort:6}).toBuffer();
  const header=Buffer.alloc(12);
  header.write('MZE3');
  header.writeInt16LE(top,4);
  header.writeUInt16LE(seam.length,6);
  header.writeUInt32LE(locks.length,8);
  const face=Buffer.concat([header,Buffer.from(data.buffer),Buffer.from(seam.buffer),
    Buffer.from(Uint16Array.from(locks).buffer),image]);
  const motion=old.subarray(0,end);
  motion.writeUInt32LE(face.length,12);
  const pack=gzipSync(Buffer.concat([motion,face]),{level:9});
  console.log(key,nv,locks.length,top,pack.length);
  return ()=>fs.writeFileSync(file,pack);
}

import('../../src/game/bathAccess.js').then(async ({BATH_CAST})=>{
  const writes=[];
  for(const c of BATH_CAST) writes.push(await bake(c));
  for(const save of writes)save();
});
