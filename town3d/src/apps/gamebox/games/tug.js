import {mount, clamp, shuffle, cells, rnd, ink, gold, pink, mint, teams} from './arcade/stage.js';
import {badge} from './arcade/badges.js';
import {pickSentence} from '../en_data.js';
import {eyes} from './arcade/scenes.js';
import {learn} from './arcade/questions.js';

export default {
  id: 'tug', en: 1, title: 'チャンク綱引き', icon: badge('tug'), desc: '正しい語順でロボを引っぱれ！',
  rule: '日本語を見て、英語のかたまりを順番にタップ。先に1文を完成させると1つ引けるよ。指定の差をつけるか90秒でリードしよう。',
  options: [
    { key: 'lv', label: '文のむずかしさ', choices: [[1, 'やさしい'], [2, 'ふつう'], [3, 'むずかしい']], def: 1 },
    { key: 'to', label: '何回引いたら勝ち', choices: [[3, '3回差'], [4, '4回差'], [5, '5回差']], def: 3 },
  ],
  start(host){return mount(host,game);}
};

function game(e){
  const {opt:o,host,two,cpu,sound,box,grad,oval,poly,line,label,wrap,dot,at}=e;
  const target=o.trial?2:o.to||3;
  let q,choices,a,wait,remaining=90,pull=0,motion=0,win=-1,show=0;
  const recent=[];
  function deal(){
    q=pickSentence(o.lv||1,0,recent);recent.push(q);if(recent.length>6)recent.shift();
    choices=shuffle(q.chunks);if(choices.every((c,i)=>q.chunks[i]===c))choices.reverse();
    a=[0,1].map(()=>({i:0,bad:null,cool:0,heave:0}));
    wait=cpu(3.35,2.5,1.7)*rnd(.86,1.27);
  }
  function attempt(s,c){
    const v=a[s];
    if(show||v.cool||!choices.includes(c)||q.chunks.indexOf(c)<v.i)return;
    if(q.chunks[v.i]!==c){
      v.cool=.55;v.bad=c;if(!s||two)sound('ng');return;
    }
    v.i++;v.heave=.3;if(!s||two)sound('hit');
    if(v.i===q.chunks.length){
      e.scores[s]++;pull+=s?-1:1;win=s;show=2.05;
      sound('goal');learn(host,q,'チャンク綱引き');e.burst(s,180,e.h*.38,gold,30);
    }
  }
  function tick(dt){
    a.forEach(v=>{v.cool=Math.max(0,v.cool-dt);v.heave=Math.max(0,v.heave-dt);});
    const aim=(pull+(a[0].i-a[1].i)/q.chunks.length*(show?0:.55))/target;
    motion+=(aim-motion)*Math.min(1,dt*9);
    if(show){
      show=Math.max(0,show-dt);
      if(!show){if(Math.abs(pull)>=target)e.end(target+' 回差で引ききった！');else deal();}
      return;
    }
    remaining=Math.max(0,remaining-dt);
    if(!remaining){e.end('タイムアップ！  '+Math.abs(pull)+' 回差');return;}
    if(!two&&(wait-=dt)<=0){
      const v=a[1],c=q.chunks[v.i];
      attempt(1,Math.random()<cpu(.21,.12,.055)?q.chunks[v.i+1]||c:c);
      wait=cpu(2.4,1.72,1.07)*rnd(.7,1.26);
    }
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
    const v=a[s],opp=a[1-s],compact=h<510,base=clamp(h*.43,118,335),height=base-44;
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
    robot(72-shift,ry,k,1,teams[s],v.heave);robot(288-shift,ry,k,-1,teams[1-s],opp.heave);
    line('#6f3c2d',k*10,0,ry,360,ry);line('#ffdd8e',k*6,0,ry,360,ry);
    for(let i=-6;i<40;i++)line('#b46335',k*2,i*12-shift,ry-3*k,i*12-shift+4*k,ry+3*k);
    const fx=180-shift;poly('#ff345c',fx-11,ry-6,fx+12,ry-6,fx+8,ry+21*k,fx,ry+15*k,fx-9,ry+21*k);
    e.hud(s,'TUG   /   '+target+'回差',Math.ceil(remaining)+'秒   残り '+(target-(s?-pull:pull))+'回');
    const pad=compact?75:125;
    wrap(q.ja,180,base+pad*.31,compact?13:17,'#fff',332);
    const en=q.chunks.slice(0,v.i).map(c=>c.en).join(' ');
    wrap(en?en+'   …':'英語の順にタップ！',180,base+pad*.71,compact?12:16,gold,332);
    e.meter(12,base+pad-4,160,4,v.i/q.chunks.length,teams[s]);e.meter(188,base+pad-4,160,4,opp.i/q.chunks.length,teams[1-s]);
    const tiles=cells(q.chunks.length,2,base+pad+6,h-base-pad-16,12,336,5);
    choices.forEach((c,i)=>{
      const done=q.chunks.indexOf(c)<v.i,bad=v.cool&&v.bad===c;
      e.button(s,tiles[i],done?'✓  '+c.en:c.en,done?null:()=>attempt(s,c),done?'#1b6473':bad?pink:'#fff8e7',16,done?mint:ink,done||bad);
    });
    if(show)e.toast(win===s?'HEAVE !   ＋1':'引かれた！',q.en,teams[win],base+(h-base)*.49);
  }
  deal();return {draw,tick};
}
