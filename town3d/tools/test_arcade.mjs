// node town3d/tools/test_arcade.mjs
import assert from 'node:assert/strict';
import {events,field,rival} from '../src/apps/gamebox/games/arcade/events.js';

function generator(n){
  return ()=>((n=Math.imul(1664525,n)+1013904223>>>0)/4294967296);
}
const publicKeys=['id','x','ball','keeper','order','find','number','things'].sort();
for(const id of Object.keys(events)){
  const sums=[];
  for(const lv of [1,2,3]){
    let score=0;
    for(let trial=1;trial<=50;trial++){
      const seed=trial*12345,bot=rival(lv,generator(seed)),a=field(id,seed),b=field(id,seed);
      let first=-1;
      for(let frame=0;frame<720;frame++){
        const view=a.view();
        if(trial===1){
          assert.deepEqual(Object.keys(view).sort(),publicKeys);
          assert(view.things.every(q=>q.y>=0&&q.y<=300&&Object.keys(q).every(k=>['x','y','n','k'].includes(k))));
          for(const k of ['ball','things','order'])if(view[k])assert.notEqual(view[k],a.a[k]);
        }
        const commands=bot(1/60,view);
        if(commands.length&&first<0)first=frame;
        for(const [kind,x,y] of commands){
          assert(x>=0&&x<=320&&y>=0&&y<=300);
          a.input(kind,x,y);b.input(kind,x,y);
        }
        for(let i=0;i<2;i++){a.update(1/120);b.update(1/120);}
        assert(a.a.pts>=0);
      }
      assert(first>=6,'CPU must wait after observing');
      assert.deepEqual(a.a,b.a,'same inputs and course must produce the same state');
      score+=a.a.pts;
    }
    sums.push(score/50);
  }
  assert(sums[0]>0&&sums[2]>sums[0]);
  console.log(id,sums.join(' / '));
}
const chef=field('chef',9);
for(const k of chef.a.order){
  const q=chef.a.things[k];chef.input('down',q.x,q.y);chef.input('up',q.x,q.y);
}
assert.equal(chef.a.pts,8);
const stars=field('stars',42);
for(const b of stars.a.things){
  stars.input('down',b.x,b.y);stars.input('up',b.x,b.y);
}
assert.equal(stars.a.pts,9);
console.log('PASS');
