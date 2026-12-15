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

// ブロックの並べ替え、拍吸着、曲をまたいだ適用。公開済みファイルには書き込まない。
const A=await import('../assets/studio/arrange.js');
const S=await import('../assets/studio/stage.js');
const show={library:[],shows:{short:[],long:[]}};
const source=A.blocks(show,e.bars,'short');
function contiguous(list,duration){
  let next=0;
  for(const p of list){
    assert.equal(p.at,next);
    assert(p.length>0);
    next=A.end(p);
  }
  assert.equal(next,duration);
}
contiguous(source,lengths.short);
const swapped=A.rearrange(source,0,2,true);
assert.equal(swapped[0].label,source[2].label);
assert.equal(swapped[0].length,source[0].length);
const moved=A.rearrange(source,4,1,false);
assert.equal(moved[1].label,source[4].label);
const beat=A.snapTime(e.bars.short.edges,3.1);
const resized=A.boundary(source,1,beat);
assert.equal(resized[1].at,beat);
const halves=A.split(swapped,0,1);
assert.equal(halves[1].in,roundTime(source[2].at+1));
const pushed=A.pushIn(source,1,source[2],lengths.short);
for(const list of [swapped,moved,resized,halves,pushed]){
  contiguous(list,lengths.short);
  A.storeBlocks(show,'short',list);
  const restored=A.blocks(show,e.bars,'short');
  contiguous(restored,lengths.short);
  assert.deepEqual(restored.map(x=>x.label),list.map(x=>x.label));
}
show.shows.short=[];
const clipA=empty('Waving',1),clipB=empty('Standard Walk',1);
const routine=empty('stand',2);
routine.parts=[{...trim(clipA,0,1),label:'手を振る',ref:'hi'},{...trim(clipB,0,1),label:'歩く',at:1}];
const placed={...trim(routine,0,2),label:'あいさつ',ref:'greeting'};
show.shows.short=[{...placed,at:4}];
show.shows.long=[{...placed,at:7,length:4,rate:.5},{...placed,at:16,ref:'different'}];
show.library=[{id:'greeting',type:'ルーチン',name:'あいさつ',clip:routine}];
const origin=A.describe(placed,show);
assert.equal(origin.type,'ルーチン');
assert.equal(A.targets(show,e.bars,origin.key).length,2);
assert.equal(A.targets(show,e.bars,'ref:hi').length,3);
const nested=A.childAt(show.shows.long[0],9.5);
assert.deepEqual([nested.at,nested.length],[9,2]);
assert.equal(A.updateLinked(show,e.bars,origin,empty('Jump',1),'応援'),2);
assert.equal(show.shows.long[1].label,'あいさつ');
assert.equal(show.shows.long[0].length,4);
assert.equal(show.shows.long[0].rate??1,1);
assert.equal(show.library[0].clip.parts.length,2);
const initial={library:[],shows:{short:[],long:[]}};
const intro=A.describe(source[1],initial);
assert.equal(A.updateLinked(initial,e.bars,intro,A.visibleClip(source[1]),'編集済み'),5);
assert.equal(initial.shows.long.length,4);
console.log('交換・挿入・分割・曲の長さ・ルーチン別の適用範囲 OK');

const route=[{at:4,x:1.2,z:.5,yaw:170,duration:2,mode:'walk'},{at:8,x:0,z:0,yaw:-170,duration:2,mode:'dance'}];
assert.equal(S.location(route,1).x,0);
assert.equal(S.location(route,3).walk,1);
assert.equal(S.location(route,3).x,.6);
assert.equal(S.location(route,4).walk||0,0);
assert.equal(Math.round(S.location(route,7).yaw),180);
assert.equal(S.location(route,10).x,0);
assert.equal(S.putCue(route,{...route[0],x:1},4).length,2);
const noEdits={short:[],long:[]};
const data=e.bake(noEdits,{short:route});
const stage={...empty('short',lengths.short),route,crossfade:true};
assert.equal(data[59],0);
assert.equal(data[1861+120],0);
for(const time of [2,3,4,6,7,8,30]){
  const preview=e.sample(stage,time),start=data[1+time*30];
  assert(start>=8911);
  assert(preview.every((v,i)=>Math.abs(v-data[start+i])<.0001));
  assert(Math.abs(preview[75])<3&&Math.abs(preview[77])<1.2);
}
console.log('到着点・歩行・最短方向の回転・プレビューとライブ書き出しの一致 OK');

// 新ライブの素材・曲別タイムライン。全フレームで有限値、手の切り替え、四元数を検査。
const array=name=>new Float32Array(Uint8Array.from(bytes('assets/'+name)).buffer);
const festival={catalog:read('assets/studio/catalog.json'),poses:array('studio/poses.bin'),steps:array('studio/steps.bin'),revue:array('paid/revue.bin')};
const {catalog,poses,steps,revue}=festival;
assert.equal(poses.length,100*80);
assert.equal(steps.length,24*96*80);
assert.equal(catalog.acts.length,48);
assert.equal(revue.length,489420);
assert.equal(new Set(catalog.poses).size,100);
for(const frames of [poses,steps,revue.subarray(17820,489180)]){
  assert(frames.every(Number.isFinite));
  for(let idx=0;idx<frames.length;idx+=80){
    for(let j=0;j<72;j+=4)assert(Math.abs(Math.hypot(...frames.subarray(idx+j,idx+j+4))-1)<.001);
    assert(Number.isInteger(frames[idx+79])&&frames[idx+79]>=0&&frames[idx+79]<8);
  }
}
const concert=engine({T,score,stand,festival},binary);
concert.cast(read('assets_gen/hips/paid_idol_hikari.json').t,'w');
concert.setMotions(motions);
for(const k of ['short','long']){
  const full={...empty(k,lengths[k]),revue:true,crossfade:true};
  const segments=A.blocks({shows:{short:[],long:[]}},concert.bars,k);
  assert.equal(segments.length,catalog.schedule[k].length);
  for(let i=0;i<score[k][1];i++){
    const f=revue[(k==='long'?3720:0)+i];assert(f>=0&&f<5892&&Number.isInteger(f));
  }
  for(const [i] of catalog.hooks[k]){
    const hit=segments[i].at;
    assert(concert.sample(full,hit+.025)[76]>.4);
    assert(concert.sample(full,hit-.37)[76]<.05);
  }
  const plan=A.sizePlan(segments,0,0,1);
  const cropped=plan.replace();
  assert(cropped[1].gap);assert.deepEqual(cropped.slice(2),segments.slice(1));
  const more=A.sizePlan(segments,0,0,4);
  assert(more.conflict.length>0);
  contiguous(more.shift(),lengths[k]);
  const extended=more.replace();
  const live={...full,parts:extended};
  assert.deepEqual(concert.sample(live,.4),concert.sample(full,.4));
  assert.deepEqual(concert.sample(live,.4+segments[0].length),concert.sample(full,.4));
  const gaps=A.erase(segments,0,lengths[k]);assert.equal(gaps.length,1);
  const blank={...full,parts:gaps};
  assert.notDeepEqual(concert.sample(blank,.1),concert.sample(blank,.4));
}
for(let j=0;j<24;j++)for(let i=0;i<100;i++){
  const combined={...empty('combo',2.727),sequence:[i],spacing:2,step:j};
  assert(concert.sample(combined,.48).every(Number.isFinite));
}
console.log('100ポーズ × 24ステップ・48振付・サビ4か所・速度維持・空白 OK');
