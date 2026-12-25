import {mount, clamp, shuffle, cells, rnd, ink, gold, ice, pink, mint, teams} from './arcade/stage.js';
import {badge} from './arcade/badges.js';
import {SW} from '../stream_words.js';
import {seenSet, seenAdd, isEasy} from '../en_data.js';

export default {
  id: 'wordrace', en: 1, title: '単語ダッシュ', icon: badge('wordrace'), desc: '聞いて即答！ 連続ターボ',
  rule: '上下の出題を順に読み上げるよ。光った段の意味を選ぼう。先取りもOK。正しい意味をタップしてバイクを加速！ 3連続正解でターボが発動して、もう1マス進めるよ。',
  options: [
    { key: 'mean', label: '意味の出し方', choices: [[1, '1つ'], [2, '2つ'], [0, 'ぜんぶ']], def: 1 },
    { key: 'lv', label: '単語のレベル', choices: [[1, 'レベル1(基本)'], [2, 'レベル2(標準)'], [3, 'レベル3(発展・熟語)']], def: 1 },
    { key: 'to', label: 'ゴールまで', choices: [[20, 'みじかい'], [30, 'ふつう'], [50, 'ながい']], def: 30 },
    { key: 'say', label: '読み上げ', choices: [[1, 'あり'], [0, 'なし']], def: 1 },
  ],
  start(host){return mount(host,game);}
};

const posNames={n:'名',v:'動',a:'形',r:'副',ph:'熟',pp:'前',cj:'接',pn:'代',ij:'間'};
const parts=row=>row[2].split(/[、,・]/).map(s=>s.trim()).filter(Boolean);
function game(e){
  const {host,two,opt:o,cpu,sound,label,box,grad,oval,line,dot,poly}=e;
  const to=o.trial?10:o.to||30,list=SW[o.lv||1],seen=seenSet('w');
  const base=shuffle(list).filter(w=>!isEasy(w[0]));
  const order=base.filter(w=>!seen.has(w[0])).concat(base.filter(w=>seen.has(w[0])));
  if(order.length<2*to)order.push(...shuffle(list));
  const show=row=>parts(row).slice(0,o.mean===0?undefined:o.mean||1).join('、');
  const queue=[];
  function quiz(i){
    if(queue[i])return queue[i];
    const row=order[i%order.length],used=new Set(parts(row)),wrong=[];
    for(const same of [true,false]){
      if(wrong.length===3)break;
      const j=Math.floor(Math.random()*list.length);
      for(let k=0;k<list.length&&wrong.length<3;k++){
        const r=list[(k+j)%list.length];
        if((same&&r[1]!==row[1])||r[0]===row[0]||parts(r).some(v=>used.has(v))||!show(r))continue;
        parts(r).forEach(v=>used.add(v));wrong.push(show(r));
      }
    }
    return queue[i]={row,items:shuffle([show(row),...wrong]),ans:show(row)};
  }
  let reading=null,timeout=0,rest=0,started=false,active=false,failed=false;
  const pending=[];
  function pump(){
    if(!active||reading||rest>0||o.say===0||win>=0)return;
    while(pending.length){
      const f=pending.shift();
      if(f.hit)continue;
      reading=f;timeout=3+f.row[0].length*.1;
      e.say(f.row[0],.98,ok=>{
        if(reading!==f)return;
        reading=null;failed=!ok;rest=.09;
      });break;
    }
  }
  function replay(f){
    if(!active||f.hit)return;
    if(reading&&reading!==f)pending.unshift(reading);
    e.cancel();reading=null;rest=0;
    const j=pending.indexOf(f);if(j>=0)pending.splice(j,1);
    pending.unshift(f);pump();
  }
  const racers=[0,1].map(s=>({s,streak:0,boost:0,run:0,index:0,lanes:[]}));
  function load(a,i){
    const id=a.index++;
    a.lanes[i]={...quiz(id),since:e.t,ban:new Set(),pause:0,hit:false};
    if((!a.s||two)&&o.say!==0)pending.push(a.lanes[i]);
    if(!a.s||two)seenAdd('w',a.lanes[i].row[0],400);
  }
  racers.forEach(a=>{load(a,0);load(a,1);});
  let wait=cpu(3.8,2.85,2.15),lane=0,win=-1,finish=0;
  function answer(a,i,v,x,y){
    const {s}=a,f=a.lanes[i];
    if(win>=0||f.pause||f.ban.has(v))return;
    if(v!==f.ans){
      f.ban.add(v);f.pause=.48;a.streak=0;if(!s||two)sound('ng');return;
    }
    const boost=++a.streak%3===0,step=boost?2:1;
    f.hit=true;a.boost=boost?.96:.42;e.scores[s]=Math.min(to,e.scores[s]+step);
    if(!s||two){
      const [en,pos,ja]=f.row,slow=e.t-f.since>10,multi=parts(f.row).length;
      if(f.ban.size||slow||multi>1)host.learn?.({en,pos,ja,multi,slow,miss:f.ban.size>0,src:'単語ダッシュ'});
      if(reading===f){e.cancel();reading=null;rest=0;}
      sound(boost?'whoosh':'ok');e.burst(s,x,y,boost?gold:mint,boost?24:10,boost?'TURBO +2':'+1');
    }
    if(e.scores[s]>=to){win=s;e.cancel();sound('goal');}
    else {load(a,i);pump();}
  }
  function tick(dt){
    if(win>=0){if((finish+=dt)>.92)e.end('ゴールまで '+to+' マス');return;}
    if(reading&&(timeout-=dt)<=0){e.cancel();reading=null;failed=true;}
    rest=Math.max(0,rest-dt);pump();
    for(const a of racers){
      a.boost=Math.max(0,a.boost-dt);a.run+=(e.scores[a.s]-a.run)*Math.min(1,dt*7);
      a.lanes.forEach((f,i)=>{if(f.pause>0){f.pause=Math.max(0,f.pause-dt);}});
    }
    if(!two&&(wait-=dt)<=0){
      const a=racers[1],f=a.lanes[lane],v=Math.random()<cpu(.22,.12,.06)?f.items.find(x=>x!==f.ans&&!f.ban.has(x)):f.ans;
      answer(a,lane,v||f.ans);lane=1-lane;wait=cpu(3.05,2.17,1.44)*rnd(.79,1.24);
    }
  }
  function bike(x,y,k,c,boost){
    e.at(x,y,k,()=>{
      for(let j=0;j<3;j++){
        const l=boost?70+35*boost:30;
        line(j===1?gold:c,3,-13,-6+j*4,-l+7*Math.cos(j+e.t*36),-6+j*4);
      }
      for(const i of [-1,1]){dot(i*15,2,10,'#141428',c,2);dot(i*15,2,5,c);dot(i*15,2,3,'#fff');}
      poly('#17142e',-25,-11,11,-9,26,-1,0,4,-14,-2);
      poly(c,-28,-13,7,-9,14,-14,26,-4,-6,-4,-19,-8);line('#fff',2,11,-6,18,-6);
      line('#252452',7,-7,-11,1,-19,9,-10);dot(4,-21,9,c,ink,2);box(3,-24,11,6,'#232445',3);
      line('#fff',2,7,-23,11,-23);
    });
  }
  function draw(s,h){
    const a=racers[s],top=clamp(h*.34,101,285),gap=8,hh=(h-top-16)/2;
    box(0,0,360,h,grad(0,top,'#322791','#db448f','#ff9a69','#262155'));
    const sunY=top*.52+13;dot(243,sunY,top*.22,grad(sunY-55,110,'#fff8bc','#ffa156'));
    for(let i=0;i<6;i++)box(176,sunY+i*6,132,1+i*.38,'#eb6394');
    const road=top-Math.min(83,(top-44)*.72);
    for(let i=0;i<23;i++){
      const x=360-((i*19+e.t*12+a.run*13)%425),v=(i*i*17%41)+14;
      box(x,road-v,17,v,'#552765');for(let j=0;j<3;j++)box(x+3,road-v+j*6+3,7,2,'#ff989b');
    }
    box(0,road,360,top-road,'#26194b');line(pink,2,0,road,360,road);
    for(let i=0;i<10;i++)box(360-(e.t*95+i*43+a.run*50)%431,(top+road)/2,20,1.5,'#9b7ab7');
    if(a.boost>.05)for(let j=0;j<15;j++){
      const x=420-((e.t*670+j*47)%500);line('#fff9',1.6,x,48+(j*37)%(top-46),x+48,48+(j*37)%(top-46));
    }
    for(let i=0;i<4;i++)for(let j=0;j<2;j++)box(326+j*7,road+i*(top-road)/4,7,(top-road)/4,(i+j)%2?'#fff':ink);
    racers.forEach(v=>bike(32+287*v.run/to,road+(top-road)*(v.s===s?.88:.4),Math.min(.9,(top-road)/92),teams[v.s],v.boost));
    e.hud(s,to-Math.max(...e.scores)<=10?'LAST  '+(to-Math.max(...e.scores)):'DASH   /   '+to+' マス',a.boost>.44?'TURBO +2 !':(a.streak%3)+' / 3   ターボ');
    box(0,top,360,h-top,'#17152f');
    a.lanes.forEach((f,i)=>{
      const y=top+i*(hh+gap)+4,c=i?ice:pink,head=Math.min(61,hh*.29);
      box(7,y,346,hh,reading===f?'#304a60':'#2d2954',15,reading===f?gold:'#6a5193',reading===f?3:1);
      box(15,y+7,25,head-10,c,7);label(posNames[f.row[1]]||'英',27,y+head/2+1,12,ink);
      label(f.row[0],50,y+head/2+1,Math.min(26,head*.64),'#fff',185,'left');
      if(o.say!==0)e.button(s,[245,y+1,99,head-2],reading===f?'▶ 再生中':failed?'音声再試行':'▶ 聞く',()=>replay(f),reading===f?gold:c,14);
      const rect=cells(4,2,y+head,hh-head-6,14,332,4);
      f.items.forEach((v,j)=>{
        const r=rect[j],no=f.ban.has(v),yes=f.hit&&v===f.ans;
        e.button(s,r,v,no||f.hit?null:()=>{if(a.lanes[i]===f)answer(a,i,v,r[0]+r[2]/2,r[1]+5);},
          yes?mint:no?'#723e61':'#fcfaff',16,no?'#ffbccc':ink,no||yes);
      });
    });
    if(win>=0)e.toast('FINISH !',host.players[win].name+'  '+to+' マス到達',teams[win]);
  }
  return {tick,draw,instant:true,title:'単語ダッシュ',guide:'上下の英単語を順に聞いて、意味をタップ！ 3連続正解でターボ。',start(){started=active=true;pump();},pause(on){if(!started)return;active=!on;if(reading)pending.unshift(reading);reading=null;if(!on)pump();}};
}
