import assert from 'node:assert/strict';
import fs from 'node:fs';
import {gunzipSync} from 'node:zlib';
const dir=new URL('../assets/bath/',import.meta.url);
const files=fs.readdirSync(dir).filter(x=>x.endsWith('.gz'));
assert.equal(files.length,8);
for(const file of files){
  const b=gunzipSync(fs.readFileSync(new URL(file,dir)));
  const nv=b.readUInt32LE(0),ni=b.readUInt32LE(4),count=b.readUInt32LE(8),bytes=b.readUInt32LE(12);
  assert(nv>0&&ni>0);assert.equal(count,397);
  const at=16+count*65*12*2;
  assert.equal(b.length,at+bytes);
  const faceBytes=b.readUInt32LE(at),maskBytes=b.readUInt32LE(at+4);
  assert.equal(faceBytes+maskBytes+8,bytes);
  const face=b.subarray(at+8,at+8+faceBytes),guard=b.subarray(at+8+faceBytes);
  const end=face.indexOf(10)+1,h=JSON.parse(face.subarray(0,end));
  assert.equal(h.n,nv);
  assert.equal(gunzipSync(face.subarray(end,end+h.length)).length,nv*12);
  assert.equal(face.toString('ascii',end+h.length+8,end+h.length+12),'WEBP');
  assert.equal(guard.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
  assert.equal(guard.readUInt32BE(16),1024);assert.equal(guard.readUInt32BE(20),1024);
}
console.log('PASS eight shared bath face packs, original motion layout, vertex counts and protection texture');
