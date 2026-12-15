// node tools/test_studio.mjs  (town3d)
import assert from 'node:assert/strict';
import * as T from 'three';
import {readFileSync} from 'node:fs';
import {engine,daily,dances,empty,trim,section,insert,addKey,lengths} from '../assets/studio/animation.js';
import {publish} from '../assets/studio/store.js';

const bytes=name=>readFileSync(new URL('../'+name,import.meta.url));
const read=name=>JSON.parse(bytes(name));
const score=read('src/world/encore.json'),stand=read('src/world/stand_pose.json');
const cast=read('assets/studio/cast.json'),motions=read('assets/models/motions_all.json');
const binary=new Float32Array(Uint8Array.from(bytes('assets/paid/encore.bin')).buffer);
const e=engine({T,score,stand},binary);
e.setMotions(motions);
assert.equal(dances.length,score.moves.length);
for(const [key,spec] of Object.entries(cast)){
  const glb=bytes('assets/'+spec.path);
  const names=new Set(JSON.parse(glb.subarray(20,20+glb.readUInt32LE(12))).nodes.map(x=>x.name?.replaceAll(':','')));
  for(const n of score.bones)assert(names.has('mixamorig'+n),key+' '+n);
  const h=read('assets_gen/hips/'+spec.key+'.json').t;
  e.cast(h,spec.sex);
  for(const name of [...Object.keys(daily),...dances.map((_,i)=>'d:'+i),'stand','short','long']){
    const c=empty(name,lengths[name]||motions.dur[name]||2);
    for(const f of [0,.35,.79,1]){
      const p=e.sample(c,c.duration*f);
      assert(p.length===80&&p.every(Number.isFinite),key+' '+name);
      for(let j=0;j<18;j++)assert(Math.abs(Math.hypot(...p.slice(j*4,j*4+4))-1)<.002,key+' '+name+' '+j);
    }
  }
}
console.log(Object.keys(cast).length,'体・衣装',Object.keys(daily).length,'日常',dances.length,'ダンス');
e.cast(read('assets_gen/hips/paid_idol_hikari.json').t,'w');
const c=empty();
addKey(c,7,0,[0,0,0,1]);addKey(c,7,2,[1,0,0,0]);
assert(Math.abs(e.sample(c,1)[28]-Math.SQRT1_2)<1e-6);
const half=section(c,.5,1.5);
assert.deepEqual(e.sample(half,.5),e.sample(c,1));
const parts=insert([{...trim(c,0,2),rate:.5,length:4}],{...trim(half,0,1),at:1});
assert.deepEqual(parts.map(p=>[p.at,p.in,p.length]),[[0,0,1],[1,0,1],[2,1,2]]);
const under=empty('short',lengths.short);
const live={...under,parts};
assert.deepEqual(e.sample(live,4),e.sample(under,4));
assert.deepEqual(e.sample(live,3),e.sample(c,1.5));
const take=e.bake({short:parts,long:[{...trim(c,0,2),at:232}]});
assert(take[1]>=8911&&take[121]===0&&take[1861]===0&&take[1861+233*30]>=8911);
assert(Math.abs(take[take[1861+233*30]+28]-Math.SQRT1_2)<1e-6);
assert.equal(e.bake({short:[],long:[]}).length,1);
console.log('補間・切り出し・差し替え・本番用データ OK');
const book=read('assets/studio/book.json'),original=globalThis.fetch;
let rev=book.revision,posts=[];
try{
  globalThis.fetch=async (url,opt)=>{
    const path=new URL(url).pathname;
    if(opt.body)posts.push([path,JSON.parse(opt.body)]);
    const response=path.includes('/contents/')?{revision:rev}:{object:{sha:'head'},tree:{sha:'base'},sha:'abcd1234'};
    return Response.json(response);
  };
  const api={admin:()=>true};
  await assert.rejects(publish({admin:()=>false},'mock',book,take));
  rev='concurrent';
  await assert.rejects(publish(api,'mock',book,take),/更新/);
  assert.equal(posts.length,0);
  rev=book.revision;
  await publish(api,'mock',book,take);
  assert.equal(posts.length,5);
  assert.equal(posts[2][1].base_tree,'base');
  assert.deepEqual(posts[2][1].tree.map(f=>f.path),['town3d/assets/studio/book.json','town3d/assets/paid/take.bin']);
  assert.deepEqual(posts[3][1].parents,['head']);
  assert(posts.at(-1)[0].endsWith('/refs/heads/polish'));
  assert.equal(posts.at(-1)[1].force,false);
}finally{globalThis.fetch=original;}
console.log('公開テスト（模擬通信） 権限・競合防止・反映先 OK');

// 運営画面の一括適用は、単独で配置した区間の前後だけを更新する。
const {neutralChain,replaceDance,slots,uses,linkLegacy}=await import('../assets/studio/locations.js');
assert.deepEqual(neutralChain(10),[10,11,19]);
assert.deepEqual(neutralChain(12),[12,13,14]);
assert.deepEqual(neutralChain(7),[7,8]);
assert.deepEqual(neutralChain(17),[17]);
assert(!neutralChain(1).includes(12));
assert(!neutralChain(0).includes(18));
const item={id:'a',version:'v1',name:'オープン改',type:'動き',clip:empty('d:0',2)};
addKey(item.clip,5,0,[1,0,0,0]);
addKey(item.clip,5,2,[1,0,0,0]);
const mock={shows:{short:[],long:[]},library:[item]};
replaceDance(mock,e.bars,0,item);
assert.equal(mock.shows.short.length,1);
assert.equal(mock.shows.long.length,4);
assert.equal(uses(mock,item).length,5);
const [slot]=slots(e.bars,'short',0);
const own={...trim(empty(),0,.7),at:roundTime(slot.at+.5),label:'個別'};
function roundTime(t){return Math.round(t*1000)/1000;}
mock.shows.short=insert(mock.shows.short,own);
const saved=JSON.stringify(mock.shows);
item.version='v2';
assert(uses(mock,item).every(x=>x.old));
assert.equal(JSON.stringify(mock.shows),saved);
replaceDance(mock,e.bars,0,item);
assert.equal(mock.shows.short.length,3);
assert.deepEqual(mock.shows.short[1],own);
assert.equal(mock.shows.long.length,4);
const baked=e.bake(mock.shows),idx=t=>baked[1+Math.ceil(t*30)];
assert.equal(baked[idx(slot.at+.1)+20],1);
assert.equal(baked[idx(slot.end-.12)+20],1);
assert.notEqual(baked[idx(own.at+.2)+20],1);
assert.equal(idx(slot.end+.12),0);
const legacy={library:[item],shows:{short:[{...trim(item.clip,0,2),label:item.name}],long:[]}};
linkLegacy(legacy);
assert.equal(uses(legacy,item).length,1);
console.log('部位別リセット・一括変更・個別配置の保護・保存元の照合 OK');
