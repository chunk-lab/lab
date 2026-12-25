import {mount, clamp, shuffle, cells, rnd, ink, gold, pink, mint, teams} from './arcade/stage.js';
import {badge} from './arcade/badges.js';
import {pickSentence} from '../en_data.js';
import {eyes} from './arcade/scenes.js';
import {learn} from './arcade/questions.js';

export default {
  id: 'tug', en: 1, title: 'チャンク綱引き', icon: badge('tug'), desc: '連打と語順で仲間を呼べ！',
  rule: '下のボタンを連打！ 休むと体力回復。英語を順に押すと仲間が加勢。相手がバテたら一気に引こう！',
  options: [
    { key: 'lv', label: '文のむずかしさ', choices: [[1, 'やさしい'], [2, 'ふつう'], [3, 'むずかしい']], def: 1 },
    { key: 'to', label: '綱の長さ', choices: [[3, '短い'], [4, '標準'], [5, '長い']], def: 3 },
  ],
  start(host){return mount(host,game);}
};

function game(e){
  const {opt:o,host,two,cpu,sound,box,grad,oval,poly,line,label,wrap,dot,at}=e;
  const target=o.trial?2:o.to||3;
  const recent=[],a=[0,1].map(()=>({st:1,i:0,heave:0,pals:[],rest:1,lock:0,fall:0}));
  let wait=.5,mode=0,change=0,remaining=o.trial?28:60,motion=0,pull=0,vx=0,win=null;
  function deal(v){
    v.q=pickSentence(o.lv||1,0,recent);recent.push(v.q);if(recent.length>6)recent.shift();
    v.choices=shuffle(v.q.chunks);v.i=0;v.bad=null;
  }
  a.forEach(deal);
  function yank(s,team=false){
    const v=a[s],z=a[1-s];
    if(win!==null||v.fall>0||v.heave>.75&&!team)return;
    const counter=z.st<.17&&z.rest<.4&&z.fall<=0&&v.st>.36;
    const force=team?3.8:((.12+v.st*.88)*(1+v.pals.length*.39));
    if(counter){z.fall=.95;e.burst(s,180,e.h*.22,gold,25,'カウンター！');sound('boom');}
    vx+=(s?-1:1)*(force+(counter?2:0))*.88;
    v.heave=1;v.rest=0;v.st=Math.max(0,v.st-(team?0:.082));e.scores[s]++;
    if(!s||two){sound(team?'goal':v.st<.14?'wall':'hit',v.st);host.sfx?.vib?.(10);}
  }
  function tap(s,c){
    const v=a[s];if(v.lock||win!==null||v.fall)return;
    if(v.q.chunks[v.i]!==c){v.bad=c;v.lock=.28;if(!s||two)sound('ng');return;}
    v.i++;v.st=Math.min(1,v.st+.09);if(!s||two)sound('pick');
    if(v.i===v.q.chunks.length){
      if(!s||two){learn(host,v.q,'綱引き');e.burst(s,180,e.h*.3,mint,22,'仲間が加勢！');}
      if(v.pals.length===3)v.pals.shift();v.pals.push(12);v.st=1;yank(s,true);deal(v);
    }
  }
  function tick(dt){
    if(win!==null)return;
    remaining-=dt;
    for(const v of a){
      v.heave=Math.max(0,v.heave-dt*4);v.rest+=dt;
      v.fall=Math.max(0,v.fall-dt);v.lock=Math.max(0,v.lock-dt);
      if(v.rest>.26)v.st=Math.min(1,v.st+dt*.33);
      v.pals=v.pals.map(t=>t-dt).filter(t=>t>0);
    }
    if(!two&&(wait-=dt)<=0){
      const v=a[1];
      if((change-=1)<=0){mode=v.st<.32||!v.pals.length&&Math.random()<.62?1:0;change=mode?v.q.chunks.length-v.i:Math.floor(rnd(4,11));}
      if(mode){tap(1,Math.random()<cpu(.25,.14,.06)?v.choices[0]:v.q.chunks[v.i]);wait=rnd(.65,1.4)*cpu(1.6,1,.69);}
      else{yank(1);wait=rnd(.16,.34)*cpu(1.7,1,.72);}
    }
    vx*=Math.exp(-6*dt);pull+=vx*dt;motion=clamp(pull/target,-1,1);
    if(remaining<=0||Math.abs(pull)>=target){win=Math.abs(pull)<.02?-1:pull>0?0:1;sound('goal');const share=win<0?50:clamp(50+Math.sign(pull)*Math.ceil(Math.abs(pull)*50/target),0,100);e.end('陣地の割合（%）　連打 '+e.scores.join(' 対 '),win,[share,100-share]);}
  }
  function robot(x,y,k,dir,c,power){
    at(x,y,k,()=>{
      e.g.scale(dir,1);const lift=-power*17;
      for(const i of [-1,1]){
        line(ink,9,i*10,4,i*16,29);box(i*16-9,23,21,10,c,4,ink,2);
      }
      box(-21,-20,42,38,'#fff',10,ink,2);box(-15,-14,30,27,c,6);
      line('#31326a',6,-14,-4,9,4,27,1);dot(29,1,8,c,ink,2);
      at(lift,-28+Math.sin(e.t*6)*1.2,1,()=>{
        line(ink,3,0,-19,0,-28);dot(0,-29,5,gold,ink,2);
        box(-27,-17,54,39,c,13,ink,2);box(-21,-11,42,25,ink,11);
        eyes(e,1,0,1.2,power>0?2:0,'#fff');box(-23,-9,4,14,'#fff5',2);
      },-.13-power*.4);
    });
  }
  function draw(s,h){
    const v=a[s],opp=a[1-s],q=v.q,compact=h<525,base=clamp(h*.34,110,276),height=base-44;
    const k=Math.min(1.17,height/116),ry=base-k*35,shift=motion*(s?1:-1)*55;
    box(0,0,360,h,grad(0,base,'#168ab1','#69e4db','#f9ffad'));
    dot(267,67,35,'#fff5ab');
    for(let j=0;j<7;j++){
      const x=14+57*j,r=base-22-(j%3)*height*.23;
      poly('#48b8a5',x-75,base,x,r-25,x+83,base);poly('#248e8f',x,base,x,r-25,x+83,base);
      oval(x+Math.sin(e.t+j)*4,r-22,21,6,'#fff9');
    }
    box(0,base,360,h-base,grad(base,h-base,'#104968','#142047'));
    line('#603142',13,0,base-3,360,base-3);
    for(let i=0;i<24;i++)box(i*16,base-10,14,16,'#c47545',2,'#733342');
    for(let i=-target;i<=target;i++)line('#fff',2,180+55*i/target,base+1,180+55*i/target,base-6);
    line('#16183d66',2,180,ry-24*k,180,base);
    for(const [i,r] of [v,opp].entries()){
      const dir=i?-1:1,x=180-dir*75-shift,c=teams[i?1-s:s];
      r.pals.forEach((_,j)=>robot(x-dir*(32+j*24),ry,k*.61,dir,c,r.heave));
      at(x,ry,k,()=>robot(0,0,1,dir,c,r.heave),r.fall?dir*1.12:0);
      e.meter(i?203:10,51,147,9,r.st,r.st<.22?'#f54':c,ink);
    }
    line('#6f3c2d',k*10,0,ry,360,ry);line('#ffdd8e',k*6,0,ry,360,ry);
    for(let i=-6;i<40;i++)line('#b46335',k*2,i*12-shift,ry-3*k,i*12-shift+4*k,ry+3*k);
    const fx=180-shift;poly('#ff345c',fx-11,ry-6,fx+12,ry-6,fx+8,ry+21*k,fx,ry+15*k,fx-9,ry+21*k);
    e.hud(s,'残り '+Math.ceil(remaining)+' 秒',v.fall?'転倒！':v.st<.2?'指を離して回復':shift>1?'優勢！':shift< -1?'押されている！':'引っぱれ！');
    const pad=compact?52:94,bh=clamp(h*.156,50,108),y=base+pad;
    box(21,base+5,318,5,'#122039');dot(180-shift*2.85,base+7,6,gold);
    wrap(q.ja,180,base+pad*.45,compact?13:17,'#fff',326);
    label(q.chunks.slice(0,v.i).map(c=>c.en).join(' ')||'語順で仲間を呼ぶ ＋',180,y-10,compact?12:16,gold,330);
    const slots=cells(v.choices.length,v.choices.length>4?3:2,y,h-y-bh-14,8,344,4);
    v.choices.forEach((c,i)=>{
      const used=q.chunks.indexOf(c)<v.i;
      e.button(s,slots[i],c.en,used?null:()=>{if(v.q===q)tap(s,c);},used?'#18796e':v.bad===c&&v.lock?pink:'#fff',19,used?mint:ink,used);
    });
    e.button(s,[8,h-bh-6,344,bh],v.fall?'転んだ！':v.st<.17?'休んで回復！':'◀  引く！  連打',()=>yank(s),v.st<.17?'#fa8759':gold,25,ink,v.heave>.55);
    e.meter(38,h-20,284,6,v.st,'#188074','#59323066');
  }
  return {tick,draw,title:'チャンク綱引き',guide:'下の黄色を連打！ 休むと体力回復。英文を完成させて仲間と一気に引こう。'};
}
