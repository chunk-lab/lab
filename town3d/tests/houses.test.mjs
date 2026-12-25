// node --test tests/houses.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {build} from 'esbuild';
import {addresses, addressAt, homeRoute, visitState} from '../src/game/addresses.js';
import {GRAPH} from '../src/world/town_data.js';
import {buildHouses} from '../tools/houses/build.mjs';

const ids=Object.keys(addresses);
test('Each door has its own two-way route to a real street',()=>{
  assert.equal(ids.length,15);
  assert.equal(new Set(ids.map(id=>String(addresses[id][1]))).size,15);
  for(const id of ids){
    const [house,door,node]=addresses[id];
    assert.equal(addressAt(...house),id);
    assert.ok(GRAPH.nodes[node],id);
    assert.deepEqual([door,...homeRoute(id,true)].reverse(),homeRoute(id,false));
  }
});

const atHome = (id,place='home')=>({
  def:{id,name:id,schedule:[[0,'home','in'],[8,'plaza'],[16,'home','in']]},
  goal:{place},hidden:true,
});
test('Both schedule and actual arrival matter, including the hand-off from a walk',()=>{
  const r=atHome('sora');
  const can=(hour,friend=true)=>!!visitState(r,hour,false,true,friend).canEnter;
  assert.equal(can(8),false);
  assert.equal(can(16,false),false);
  assert.equal(can(16),true);
  for(const flag of ['follow','visit','pin','summonT','act','battle','ride','talking']){
    r[flag]=1;assert.equal(can(20),false,flag);delete r[flag];
  }
  r.hidden=false;assert.equal(can(20),false);
  r.hidden=true;r.goal.place='library';assert.equal(can(20),false);
});
test('Do not reveal the bus event, double-book the fortune teller, or miss snack time',()=>{
  const h=atHome('hikari');
  for(const [known,friend] of [[false,false],[false,true],[true,false]]){
    const s=visitState(h,22,false,known,friend);
    assert.equal(s.hidden,true);assert.ok(!JSON.stringify(s).includes('hikari'));
  }
  assert.ok(!visitState(h,22,true,true,true).canEnter);
  assert.ok(visitState(h,22,false,true,true).canEnter);
  const l=atHome('luna','fortune');l.def.schedule=[[0,'fortune','in']];
  assert.ok(!visitState(l,20.99,false,true,true).canEnter);
  assert.ok(visitState(l,21,false,true,true).canEnter);
  l.hidden=false;assert.ok(!visitState(l,21,false,true,true).canEnter);
  const c=atHome('chunkkun');c.def.schedule=[[0,'plaza'],[15,'home','in'],[17,'plaza2']];
  assert.ok(visitState(c,15,false,true,true).canEnter);
  assert.ok(!visitState(c,17,false,true,true).canEnter);
});

test('One independent set of furniture, clips, discoveries and conversation per address',t=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'town-visits-'));
  t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
  buildHouses(dir);
  assert.deepEqual(fs.readdirSync(dir).sort(),ids.map(id=>id+'.json').sort());
  const titles=new Set(),dialogue=new Set();
  for(const id of ids){
    const room=JSON.parse(fs.readFileSync(path.join(dir,id+'.json'),'utf8'));
    assert.equal(room.id,id);
    titles.add(room.title);
    assert.equal(room.spots.length,3);assert.equal(room.chat.length,4);
    assert.equal(room.stops.length,3);assert.equal(room.finale.length,8);
    for(const [label,p,action,caption,line,question,response] of room.spots){
      assert.ok(label&&p.every(Number.isFinite)&&caption&&line&&question&&response);
      dialogue.add(line);
      if(id!=='chunkkun'&&action!=='harp')assert.ok(room.clips[action],action);
    }
    const [label,action,line]=room.secret;
    assert.ok(label&&line&&(room.clips[action]||id==='chunkkun'));
    for(const {batch,tracks} of room.groups){
      for(const b of Object.values(batch)){
        assert.equal(b.length%13,0);assert.ok(b.every(Number.isFinite));
        for(let i=0;i<b.length;i+=13)if(b[i]<0)assert.equal(room.sky[-b[i]-1].length,3);
      }
      for(const [,duration,samples] of tracks||[])assert.ok(duration>0&&samples.length>=2);
    }
    for(const {tracks,dur} of Object.values(room.clips)){
      for(const {t,v} of Object.values(tracks)){
        assert.equal(t.at(-1),dur);assert.equal(v.length,t.length*4);assert.ok(v.every(Number.isFinite));
      }
    }
  }
  assert.equal(dialogue.size,45);assert.equal(titles.size,15);
});

test('Town entry keeps the renderer and room data behind a dynamic import',async()=>{
  const {metafile,outputFiles}=await build({
    absWorkingDir:new URL('..',import.meta.url).pathname,
    entryPoints:['src/game/visits.js'],bundle:true,format:'iife',external:['three'],
    write:false,metafile:true,define:{__BUILD__:'"test"'},
  });
  assert.deepEqual(Object.keys(metafile.inputs).filter(f=>/assets\/visits|tools\/houses|\.json$/.test(f)),[]);
  assert.match(outputFiles[0].text,/import\(.*visit\.js/);
});
