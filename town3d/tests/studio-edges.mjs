import * as T from 'three';
import {engine,lengths} from '../assets/studio/animation.js';
import {presets} from '../assets/studio/bridges.js';
import assert from 'node:assert/strict';
const bones=Array.from({length:18},(_,i)=>String(i)),score={bones,...Object.fromEntries(Object.keys(lengths).map(k=>[k,[0,0]]))};
const anim=engine({T,score,stand:{w:Object.fromEntries(bones.map(b=>['mixamorig'+b,[0,0,0,1]]))}});
anim.cast({idle:[[0],[.0155744,-.000038455,.438662]]},'w');
const pose=x=>{let p=Array(80).fill(0);for(let i=3;i<72;i+=4)p[i]=1;new T.Quaternion(Math.sin(x*Math.PI/360),0,0,Math.cos(x*Math.PI/360)).toArray(p,24);return p};
const key=x=>({p:pose(x),ids:[6],fade:.24,style:'soft'});
const a={type:'pose',at:1,length:2,p:pose(-45),ids:[6],ends:{exit:key(90)},leave:.3};
const b={type:'pose',at:3,length:2,p:pose(-60),ids:[6],ends:{entry:key(30)},enter:.3};
const c={source:'stand',duration:6,parts:[],tracks:{},routine:{poses:[],steps:[],isolations:[],regions:[a,b]}};
const deg=t=>{let p=anim.sample(c,t);return Math.round(360*Math.atan2(p[24],p[27])/Math.PI*100)/100};
// The source angles are both negative. Neither may appear inside this transition.
for(const d of [undefined,...presets]){
  for(const separate of [false,true]){
    a.bridge=separate?undefined:d;
    c.routine.connections=separate&&d?[{at:1,length:2,ids:[6],bridge:d}]:[];
    assert.equal(deg(2.88),90);
    assert.equal(deg(3.12),30);
    for(let i=0;i<=240;i++){
      const angle=deg(2.88+i/1000);
      assert.ok(angle>=30&&angle<=90,d?.key+' '+angle);
    }
    assert.ok(Math.abs(deg(2.99999)-deg(3))<.1);
    a.ends.exit=key(73);
    b.ends.entry=key(17);
    assert.equal(deg(2.88),73);
    assert.equal(deg(3.12),17);
    a.ends.exit=key(90);
    b.ends.entry=key(30);
  }
}
c.routine.connections=[];
for(const d of [undefined,presets[0]]){
  a.bridge=d;
  delete b.ends.entry;
  assert.equal(deg(2.88),90);
  b.ends.entry=key(30);
  delete a.ends.exit;
  assert.equal(deg(3.12),30);
  a.ends.exit=key(90);
}

// Isolated band: there is no adjacent pose to interpolate toward. The preview
// must not fall back to the stand pose between the edited key and the cut.
c.routine.regions=[a];
a.ends.entry=key(30);
for(const d of [undefined,...presets]){
  a.bridge=d;
  for(const t of [1,1.06,1.12])assert.equal(deg(t),30);
  for(const t of [2.88,2.94,2.99999])assert.equal(deg(t),90);
}
console.log('Studio edge transitions passed');
