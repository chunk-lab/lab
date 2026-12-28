import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {build} from 'esbuild';
import {fileURLToPath} from 'node:url';
import {bankPlugin,actionData} from '../tools/poses.mjs';
import {layoutFor} from '../games/eigonou/src/picture/layout.js';
import {gestureKey} from '../games/eigonou/src/picture/motionCatalog.js';
import {rig} from '../games/eigonou/src/picture/rig.js';
import {operations} from '../tools/pictureGuard.mjs';

const result=await build({stdin:{contents:"import {rig} from './rig.js';globalThis.player=rig;",
 resolveDir:fileURLToPath(new URL('../games/eigonou/src/picture/',import.meta.url))},
 plugins:[bankPlugin()],write:false,bundle:true,minify:true,format:'iife',logLevel:'silent'});
const context={};
vm.runInNewContext(result.outputFiles[0].text,context);
const player=context.player;
function plain(value){
 return JSON.parse(JSON.stringify(value,(_,v)=>{
   if(typeof v==='number')assert.ok(Number.isFinite(v));
   return v;
 }));
}
test('配信用の全動作を元の骨格から生成し、すべてのコマを参照できる',()=>{
 assert.equal(player.author,null);
 const tracks=actionData();
 for(const mood of rig.moods)for(const t of [0,.5,1])assert.deepEqual(plain(player.mood(mood,t)),plain(rig.mood(mood,t)),mood);
 for(const [key,track] of Object.entries(tracks)){
   function check(t,original){
     const actual=player.sample(key,t);
     assert.deepEqual(plain(actual),plain({...(track.stops?.[t]??original),t}),key+' '+t);
   }
   track.frames.forEach((frame,i)=>check(i/track.steps,frame));
   for(const [t,frame] of Object.entries(track.stops||{}))check(+t,frame);
 }
});
test('物の種類と受け渡しの両側を保つ',()=>{
 for(const item of Object.keys(rig.sizes))for(const verb of ['give','kick','hold'])
 for(const other of verb==='give'?[true,false]:[false])for(const t of [0,.42,1])
   assert.deepEqual(plain(player.pose(verb,t,item,other)),plain(rig.pose(verb,t,item,other)));
});
test('動きと方向の優先順位を維持し、同じ姿勢の再利用で表情が混ざらない',()=>{
 for(const [move,icon,path,key] of [['sit','jump','','sit'],['wait','ear','','listen'],
   ['dance','','','dance'],['','','','gesture'],['','hand','in','in'],['cry','','','face:sad']])
   assert.equal(gestureKey({move,icon,path}),key);
 for(const path of ['away','in','away'])
   assert.equal(player.motion({icon:'heart',path},.5).mood,path==='away'?'upset':'kind');
});
test('文・表示条件の変化だけで配置を更新',()=>{
 const args=[{},'rig',338,0,380,1,true,true,'give','home'];
 const get=()=>layoutFor(...args,()=>({}));
 for(let i=0;i<args.length;i++){
   const a=get();assert.equal(a,get());
   args[i]=[{},'diagram',400,1,151,0,false,false,'walk','park'][i];
   assert.notEqual(a,get());
 }
});
test('新しい計算・再生処理を数える',()=>{
 assert.deepEqual(operations('Math . sin (x)+Math.sin(y);requestAnimationFrame(f);'),{'Math.sin':2,requestAnimationFrame:1});
});
