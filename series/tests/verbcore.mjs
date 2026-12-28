import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {VERBCORE} from '../core/verbcore_data.js';
import {verbKey,meaningKey,verbCard} from '../core/verbView.js';
import {verbSlot} from '../games/eigonou/src/picture/verbSlot.js';
import {rig} from '../games/eigonou/src/picture/rig.js';
import {poseData} from '../tools/poses.mjs';

test('every approved verb can be found, with both source files untouched',()=>{
 for(const name of ['verbcore.js','verbcore_data.js']){
   assert.deepEqual(readFileSync(new URL('../core/'+name,import.meta.url)),
     readFileSync(new URL('../../handoff/eigolab/'+name,import.meta.url)));
 }
 const keys=Object.keys(VERBCORE);
 assert.equal(keys.length,109);
 const roots=keys.filter(k=>!/[0-9]/.test(k));
 assert.equal(roots.length,104);
 for(const k of roots)assert.equal(verbKey(k),k);
 for(const [input,root] of Object.entries({made:'make',makes:'make',had:'have',forgotten:'forget',studied:'study',running:'run',left:'leave',touches:'touch'}))assert.equal(verbKey(input),root);
 assert.equal(verbKey('constructor'),'');
 assert.equal(verbCard('watch',{pos:'n'}),'');
});
test('ambiguous glosses show all options on cards and no forced guess in sentences',()=>{
 for(const [w,g,k] of [['work','作動する','work2'],['play','ギターを弾く','play2'],['play','役を演じる','play3'],['leave','置き忘れる','leave2'],['leave','そのままにする','leave3'],['play','遊ぶ、演奏する','']])assert.equal(meaningKey(w,g),k);
});
test('new combinations use the selected person and noun, preserving specialist scenes',()=>{
 const a={type:{},cast:['i'],actors:[{id:'i'},{}],obj:'a book',art:{obj:'book'},word:'have',verb:'have',displayVerb:'have',gloss:'持っている'};
 assert.deepEqual(verbSlot(a),{who:'i',item:'book',key:'have'});
 const b={...a,cast:['she'],actors:[{id:'she'},{}],displayVerb:'has',obj:'an apple',art:{obj:'apple'}};
 assert.deepEqual(verbSlot(b),{who:'she',item:'apple',key:'have'});
 for(const patch of [{rig:true},{neg:true},{passive:true},{type:{scene:()=>{}}},{cast:[]},{actors:[{kind:'things'}]},{gloss:'食べる'},{displayVerb:'has to'}])assert.equal(verbSlot({...b,...patch}),null);
});
test('original gesture endpoints and kick path survive precomputation',()=>{
 const data=poseData();
 for(const verb of ['idle','walk','run'])assert.deepEqual(data[verb][100],rig.pose(verb,1));
 for(const item of Object.keys(rig.sizes)){
   for(const verb of ['give','hold','kick'])assert.deepEqual(data[verb+item][100],rig.pose(verb,1,item));
   assert.deepEqual(data['give'+item+'2'][100],rig.pose('give',1,item,true));
   data.flight[item].forEach((point,i)=>assert.equal(point.y,rig.pose('kick',.5+i/68,item).prop.y));
 }
});
test('the selected noun replaces the sample, including after a tense change',()=>{
 const s={type:{},cast:['i'],actors:[{id:'i'},{}],obj:'a shirt',art:{obj:'shirt'},word:'like',verb:'like',displayVerb:'liked',gloss:'好き'};
 assert.equal(verbSlot(s).item,'shirt');
 assert.equal(verbSlot({...s,displayVerb:'like',obj:'a ball',art:{obj:'ball'}}).item,'ball');
 assert.equal(verbSlot({...s,displayVerb:'like',art:{},obj:''}),null);
});
