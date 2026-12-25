import {mount, cells, inside, shuffle, rnd, ink, ice, mint, gold, pink, teams} from './stage.js';
import {ship} from './scenes.js';
import {chunkSentences, ORDER, ROLES, buildEn} from '../../../../../../series/data/chunk_sentences.js';

export const launch=host=>mount(host,game);
function game(e){
  const {opt:o,box,grad,oval,line,label,wrap,key,host,two,sound,cpu}=e;
  const all=o.board==='all',english=o.mode==='en',max=o.trial?2:o.to||5;
  const bank=chunkSentences().filter(q=>o.lv===3?q.n>=5:o.lv===2?q.n===4:q.n<=3);
  const side=()=>({by:{},sel:null,drag:null,cool:0,hint:o.hint==='full'?3:0});
  let deck=[],q,role,pieces,players,time,wait,reveal,winner,spoken,solution;
  function start(){
    if(!deck.length)deck=shuffle(bank);
    q=deck.pop();role=all?ORDER:q.roles;pieces=shuffle(q.chunks);
    players=[side(),side()];time=0;wait=cpu(3.4,2.4,1.7);reveal=0;spoken=false;solution='';
  }
  const size=a=>Object.keys(a.by).length;
  function place(s,c,k){
    const a=players[s];if(!c||reveal||a.cool||Object.values(a.by).includes(c))return;
    a.sel=null;
    if(a.by[k]||!(c.role===k||all&&k==='F'&&c.role==='T'&&!q.roles.includes('F'))){
      a.cool=.48;a.bad=k;if(!s||two)sound('ng');return;
    }
    a.by[k]=c;if(!s||two)sound('pick');
    const r=a.slots?.[role.indexOf(k)];
    if(r)e.burst(s,r[0]+r[2]/2,r[1]+r[3]/2,ROLES[c.role].col,10);
    if(size(a)===q.n){
      winner=s;e.scores[s]++;reveal=.01;solution=buildEn(a.by);sound('goal');
      host.learn?.({kind:'sentence',en:solution,ja:q.chunks.map(k=>k.ja).join(' / '),src:'文の並べ替え'});
      if(o.say!==0)e.say(solution);
    }
  }
  function tick(dt){
    time+=dt;
    if(!spoken&&time>.3){spoken=true;if(o.pre!==0&&!reveal)e.say(q.en);}
    if(reveal){
      reveal+=dt;
      if(reveal>Math.max(2.15,o.say===0?2:solution.length*.069+1)){
        if(e.scores[winner]>=max)e.end(solution);else start();
      }return;
    }
    for(const a of players)a.cool=Math.max(0,a.cool-dt);
    if(!two&&(wait-=dt)<=0){
      const a=players[1],k=q.roles[size(a)],correct=q.chunks.find(c=>c.role===k);
      const guess=Math.random()<cpu(.19,.12,.055)?'!':k;
      place(1,correct,guess);wait=cpu(2.85,2.04,1.42)*rnd(.79,1.35);
    }
  }
  function input(s,kind,x,y){
    const a=players[s];if(reveal||a.cool||!a.tiles)return;
    const slot=role[a.slots.findIndex(r=>inside(r,x,y))];
    if(kind==='down'){
      const c=pieces[a.tiles.findIndex(r=>inside(r,x,y))];
      if(c&&!Object.values(a.by).includes(c)){a.drag={c,x,y,ox:x,oy:y};a.sel=c;sound('tap');}
      else if(a.sel&&slot)place(s,a.sel,slot);
    }
    if(!a.drag)return;
    if(kind==='move'){a.drag.x=x;a.drag.y=y;}
    if(kind==='up'){
      const {c,ox,oy}=a.drag;a.drag=null;
      if(slot)place(s,c,slot);
      else if(!all&&Math.hypot(x-ox,y-oy)<18)place(s,c,role.find(k=>!a.by[k]));
    }
    if(kind==='cancel')a.drag=a.sel=null;
  }
  function draw(s,h){
    const a=players[s],b=players[1-s],n=size(a),compact=h<493;
    const top=compact?92:Math.min(310,h*.36),end=h-51,mid=top+(end-top)*(all?.5:q.n===3?.32:.46);
    e.sky(h,'#102057','#463898','#116497',e.t);
    oval(260,100,64,64,grad(36,128,'#ffba8d','#da606d','#734982'));
    e.at(260,100,1,()=>oval(0,0,96,15,null,'#ffdfa194',7),-.32);
    if(!compact){
      const base=top-55;
      for(let i=0;i<2;i++){
        const x=80+i*198,p=i?b:a;
        const y=base-33-size(p)/q.n*(base-114)-(reveal&&winner===pIndex(i,s)?reveal*180:0);
        line('#ffffff44',2,x,73,x,base);
        box(x-39,base,78,11,'#16244e',5);box(x-29,base,58,4,teams[pIndex(i,s)],3);
        ship(e,x,y+Math.sin(e.t*3+i)*3,1.2,teams[pIndex(i,s)]);
        label(size(p)+' / '+q.n,x,base+20,12,teams[pIndex(i,s)]);
      }
    }
    e.hud(s,'ORBIT  /  '+max+'本先取','組み立て '+n+'   vs   '+size(b));
    label(a.hint?q.type.name+'   '+q.type.gram:all?'カードと枠を選ぼう':'英語の順にタップして発射！',180,top-(compact?32:14),13,gold,336);
    if(compact){
      e.meter(13,top-15,162,5,n/q.n,teams[s]);e.meter(185,top-15,162,5,size(b)/q.n,teams[1-s]);
    }
    if(!compact){
      box(6,top,348,mid-top,'#10143774',16);
      if(!all&&q.n===3){
        const y=top+(mid-top)*.5;
        for(const x of [66,180,293])line('#ffffff53',1,x,top+12,x,y-21);
      }
    }
    a.slots=cells(role.length,role.length>6?4:role.length===4?2:Math.min(3,role.length),top+6,mid-top-11);
    role.forEach((k,i)=>{
      const r=a.slots[i],[x,y,w,hh]=r,c=a.by[k],color=ROLES[k].col;
      const edge=a.cool&&a.bad===k?pink:a.hint>=2?color:'#a8b9de';
      box(...r,c?'#f3fbff':'#14214cbf',11,edge,2);
      if(c)wrap(english?c.en:c.ja,x+w/2,y+hh/2,Math.min(15,hh*.38),ink,w-7);
      else {
        if(!c&&hh>72&&a.hint<3){
          e.dot(x+w/2,y+hh/2,19,'#092154',edge,1);
          for(const j of [-1,1])e.dot(x+11,y+hh/2+j*(hh/2-13),2.5,edge);
        }
        label(a.hint===3?ROLES[k].name+'  '+k:i+1,x+w/2,y+hh/2,Math.min(a.hint===3?13:17,hh*.44),edge,w-8);
        if(a.hint===3&&hh>56)label(ROLES[k].gram,x+w/2,y+hh-13,10,color,w-6);
      }
    });
    a.tiles=cells(q.n,!compact&&q.n===3?1:q.n>4?3:2,mid+7,end-mid-9);
    if(q.n===3&&compact)a.tiles[2][0]=(360-a.tiles[2][2])/2;
    pieces.forEach((c,i)=>{
      const r=a.tiles[i];
      if(Object.values(a.by).includes(c)){
        box(...r,'#10163166',11);label('✓',r[0]+r[2]/2,r[1]+r[3]/2,18,mint);
      }else {
        key(r,english?c.en:c.ja,a.sel===c?gold:a.hint>=2?ROLES[c.role].col:'#fafbff',18,ink,a.sel===c);
        if(r[2]>240)for(const dx of [16,21])for(let j=-1;j<=1;j++)e.dot(r[0]+dx,r[1]+r[3]/2+j*5,1.6,'#15163550');
      }
    });
    const hint=o.hint!=='off'&&a.hint<3;
    if(hint)e.button(s,[12,h-42,160,36],'ヒント  '+(a.hint+1)+' / 3',()=>{a.hint=Math.min(3,a.hint+1);sound('item');},gold,14);
    else label(a.cool?'順番をチェック！':n+' / '+q.n+'   READY',91,h-25,14,a.cool?pink:mint,153);
    if(o.pre!==0)e.button(s,[183,h-42,165,36],'▶  英文を聞く',()=>{if(!reveal)e.say(q.en);},ice,14);
    else label('カードを枠へ',263,h-25,12,'#eef');
    if(a.drag&&!reveal)key([a.drag.x-53,a.drag.y-55,106,42],english?a.drag.c.en:a.drag.c.ja,gold);
    if(reveal){
      const y=h*.48;
      box(9,y-76,342,152,'#101333f5',21,teams[winner],2);
      label(winner===s?'LIFT OFF !   ＋1':host.players[winner].name+' が発射！',180,y-52,18,gold,310);
      wrap(solution,180,y-8,19,'#fff',306,3);
      label(english?q.type.gram:q.ja,180,y+50,13,ice,310);
    }
  }
  start();return {tick,input,draw};
}
const pIndex=(i,s)=>i?1-s:s;
