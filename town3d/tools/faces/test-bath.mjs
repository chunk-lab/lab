// node tools/faces/test-bath.mjs
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as THREE from 'three';
import {BATH_CAST} from '../../src/game/bathAccess.js';
import {decodeEyes,eyeGeometry,eyeStage} from '../../src/game/bathEyes.js';

assert.equal(BATH_CAST.length,8);
for(const [bath,t,end] of [[true,1.15,5.17],[true,7.12,9.64],[false,.79,5.72],
                           [false,7.12,9.64],[false,13.97,18.16],[false,20.15,23.92]]){
  for(let i=0;i<=4;i++){
    assert.equal(eyeStage(bath,t+.035*i),i);
    assert.equal(eyeStage(bath,end-.04*i),i);
  }
  assert.equal(eyeStage(bath,(t+end)/2),4);
}
for(const {id,asset} of BATH_CAST){
  const read=path=>readFileSync(new URL('../../assets/'+path,import.meta.url));
  const b=read('paid/'+(id==='mii'?'mie':id)+'_mz.glb'), l=b.readUInt32LE(12);
  const m=JSON.parse(b.subarray(20,20+l)), p=m.meshes[0].primitives[0];
  const nv=m.accessors[p.attributes.POSITION].count, ix=m.accessors[p.indices];
  const type={5123:Uint16Array,5125:Uint32Array}[ix.componentType];
  const indices=new type(b.buffer,b.byteOffset+l+28+(m.bufferViews[ix.bufferView].byteOffset||0)+(ix.byteOffset||0),ix.count);
  const raw=gunzipSync(read('bath/'+asset+'.gz'));
  const offset=16+397*65*12*2;
  assert.deepEqual([0,4,8,12].map(i=>raw.readUInt32LE(i)),[nv,ix.count,397,raw.length-offset]);
  const ab=raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength);
  const eyes=decodeEyes(ab,offset,nv,ix.count);
  assert.throws(()=>decodeEyes(ab,offset+4,nv,ix.count),/version/);
  assert.equal(Buffer.from(eyes.webp).toString('ascii',12,16),'VP8L');
  assert.equal(eyes.seam.length,id==='hana'?15:0);
  const source=new THREE.BufferGeometry();
  source.setIndex(new THREE.BufferAttribute(indices,1));
  const g=eyeGeometry(source,eyes), [body,hair,mask,animated]=g.groups;
  assert.equal(source.index.array,indices);
  assert.equal(source.attributes.bathLid,undefined);
  assert.equal(source.groups.length,0);
  assert.equal(hair.count,3*eyes.locks.length);
  assert.equal(body.count+hair.count+mask.count,ix.count);
  assert.equal(mask.start,animated.start);
  assert.equal(animated.count,mask.count+eyes.seam.length);
  assert.ok(mask.count>0 && mask.count<ix.count/2);
  const lids=g.getAttribute('bathLid');
  for(let i=hair.start;i<hair.start+hair.count;i++){
    const j=g.index.getX(i);
    assert.ok(!lids.getX(j)&&!lids.getY(j)&&!lids.getZ(j)&&!lids.getW(j));
  }
  if(id==='koharu'||id==='yuzu'){
    const a=m.accessors[p.attributes.POSITION];
    const pos=new Float32Array(b.buffer,b.byteOffset+l+28+(m.bufferViews[a.bufferView].byteOffset||0)+(a.byteOffset||0),nv*3);
    const weights=new Map();
    for(let i=0;i<nv;i++){
      const key=pos.subarray(i*3,i*3+3).join();
      if(weights.has(key)) assert.equal(lids.getW(i),weights.get(key),id+' head weight');
      weights.set(key,lids.getW(i));
    }
  }
  console.log('PASS',id,eyes.locks.length,'hair triangles,',mask.count/3,'eye triangles');
}
