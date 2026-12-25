import {mount, clamp, cells, rnd, ink, gold, ice, pink, mint, teams} from './arcade/stage.js';
import {badge} from './arcade/badges.js';
import {questions, learn} from './arcade/questions.js';

export default {
  id: 'listen', en: 1, title: 'チャンク斬り', icon: badge('listen'), desc: '聞いた意味をスワイプで斬れ！',
  rule: '聞いた意味を指で斬って攻撃。指を離さず連続斬り！ 文の最後は必殺の一撃。',
  options: [
    { key: 'lv', label: '文のむずかしさ', choices: [[1, 'やさしい'], [2, 'ふつう'], [3, 'むずかしい']], def: 1 },
    { key: 'to', label: '何本先取', choices: [[3, '3本'], [5, '5本'], [7, '7本']], def: 3 },
    { key: 'sp', label: '読む速さ', choices: [[0.75, 'ゆっくり'], [0.95, 'ふつう'], [1.15, 'はやい']], def: 0.95 },
  ],
  start(host){return mount(host,game);}
};

function game(e){
  const {opt:o,host,two,sound,box,grad,dot,line,at,label,wrap,star,poly,g}=e;
  const deck=questions(o.lv||1),goal=o.trial?2:o.to||3;
  const hands=[0,1].map(()=>({trail:[],lock:0,prev:null,combo:0}));
  let q,index,items,damage,wait,age,reading,serial=0,noVoice=false,hit=0,between=0,flash=0,frags=[],active=false;
  function speak(){
    const n=++serial;reading=1.9;
    e.say(q.chunks[index].en,o.sp||.95,ok=>{
      if(serial===n){reading=0;noVoice=!ok;}
    });
  }
  function next(){
    age=0;items=deck.choices(q,index,4,'ja');wait=e.cpu(4,2.9,2)*rnd(.8,1.4)+q.chunks[index].en.length*.032;
    if(active)speak();
  }
  function begin(){q=deck.next();index=0;damage=[0,0];next();}
  begin();
  function rect(i,h){
    const y=clamp(h*.38,116,280),row=(h-y-48)/2;
    return [92+i%2*176+Math.sin(age*1.5+i)*6,y+row*(Math.floor(i/2)+.5)+Math.cos(age*2+i)*row*.09,151,Math.min(row*.74,94)];
  }
  function cut(s,i){
    const v=hands[s];if(v.lock||between||flash)return;
    const c=items[i],r=rect(i,e.h),correct=c===q.chunks[index];
    if(!correct){v.lock=.29;v.combo=0;if(!s||two){sound('wall');e.burst(s,r[0],r[1],pink,7,'MISS');}return;}
    hit=s;const final=index===q.chunks.length-1;
    const power=final?3:v.combo>0?2:1;
    damage[s]+=power;v.combo++;hands[1-s].combo=0;
    sound(final?'boom':'whoosh');sound('hit',.7);host.sfx?.vib?.(18);
    flash=final?.45:.13;
    for(const d of [-1,1])frags.push({r,d,str:c.ja,t:0,s});
    e.burst(s,r[0],r[1],gold,22,v.combo+' 連斬！');
    if(final){
      between=1.28;learn(host,q,'チャンク斬り');
      if(damage[0]!==damage[1])e.scores[damage[0]>damage[1]?0:1]++;
    }else {index++;next();}
  }
  function input(s,k,x,y){
    const v=hands[s],p=v.prev;
    if(k==='cancel'){v.prev=null;return;}
    v.prev=k==='up'?null:[x,y];
    v.trail.push({x,y,t:e.t,new:k==='down'});
    if(k==='down'){
      v.origin=[x,y];
      if(y>e.h-47&&!between)speak();
      return;
    }
    if(!p||v.lock||Math.hypot(x-v.origin[0],y-v.origin[1])<11)return;
    const dx=x-p[0],dy=y-p[1];
    for(let i=0;i<items.length;i++){
      const [a,b,w,h]=rect(i,e.h);
      const steps=Math.ceil(Math.hypot(dx,dy)/7);
      for(let t=0;t<=steps&&steps;t++){
        if(Math.abs(p[0]+dx*t/steps-a)<w/2&&Math.abs(p[1]+dy*t/steps-b)<h/2){cut(s,i);return;}
      }
    }
  }
  function tick(dt){
    age+=dt;flash=Math.max(0,flash-dt);
    if(reading&&(reading-=dt)<=0){noVoice=true;reading=0;}
    for(const v of hands){v.lock=Math.max(0,v.lock-dt);v.trail=v.trail.filter(p=>e.t-p.t<.19);}
    frags=frags.filter(p=>(p.t+=dt)<.43);
    if(between){
      if((between-=dt)<=0){between=0;if(Math.max(...e.scores)>=goal)e.end(q.en);else begin();}
    }else if(!two&&!flash&&(wait-=dt)<=0){
      wait=rnd(1,2);cut(1,Math.random()<e.cpu(.32,.21,.11)?items.findIndex(c=>c!==q.chunks[index]):items.indexOf(q.chunks[index]));
    }
  }
  function draw(s,h){
    const y=clamp(h*.38,116,280),c=teams[hit],v=hands[s];
    e.sky(h,'#311454','#16254a','#090e2a',e.t);
    const ky=44+(y-44)*.38;
    at(180+Math.sin(e.t*44)*flash*22,ky,Math.min(1,(y-44)/165),()=>{
      dot(0,0,58,grad(-60,120,'#fffad2','#ff844a'));
      for(const d of [-1,1]){
        poly('#37154c',d*6,5,d*101,-34,d*74,7,d*126,30,d*18,29);
        poly('#ab60fc',d*18,5,d*89,-22,d*52,14);
        poly('#622b91',d*27,-12,d*54,-51,d*40,0);
      }
      dot(0,0,39,flash?'#fffbcc':'#542086',pink,3);
      for(const d of [-1,1])line(flash?ink:gold,7,d*9,2,d*23,-6);
      if(flash)line('#fff',7,-90,43,90,-42);
    });
    e.hud(s,'斬撃   '+(index+1)+' / '+q.chunks.length,goal+' 本先取');
    for(const j of [0,1])label(damage[j?1-s:s]+' 撃',j?310:50,ky,19,teams[j?1-s:s]);
    box(8,y-37,344,35,'#0a0e2ac9',14);
    label(noVoice||age>3.5?q.chunks[index].en:reading?'◖  LISTEN  ◗':'意味を斬れ！',180,y-19,19,gold,322);
    items.forEach((a,i)=>{
      const [x,b,w,r]=rect(i,h),col=['#39e2e6','#ff7aaf','#b8a0ff','#ffb852'][i];
      box(x-w/2,b-r/2+6,w,r,'#060a21',12);
      box(x-w/2,b-r/2,w,r,grad(b-r/2,r,col,'#fff'),12,'#fff');
      line('#fff8',2,x-62,b-r*.4,x+62,b-r*.4);
      wrap(a.ja,x,b,Math.min(19,r*.48),ink,w-12,r>43?2:1);
    });
    label(v.lock?'空振り！':noVoice?'文字モード  ・  タップで音声を再試行':'▶  もう一度聞く',180,h-24,15,ice);
    for(const f of frags){
      const [x,b,w,r]=f.r;
      at(x+f.d*180*f.t,b+800*f.t*f.t-150*f.t,1,()=>{
        g.save();g.beginPath();g.rect(f.d<0?-w/2:0,-r/2,w/2,r);g.clip();
        box(-w/2,-r/2,w,r,'#fff',10);label(f.str,0,0,17,ink,w-12);g.restore();
      },f.d*f.t*3);
    }
    v.trail.forEach((p,i)=>{if(!i||p.new)return;const a=v.trail[i-1];for(const [col,r] of [[ice,12],['#fff',5]])line(col,r*(1-(e.t-p.t)/.2),a.x,a.y,p.x,p.y);});
    if(between)e.toast((hit===s?'奥義！ ':'相手の一撃！ ')+damage[0]+' vs '+damage[1],q.en,c);
  }
  return {title:'チャンク斬り',guide:'英語を聞いて訳をスパッと斬ろう。連続斬りは2撃、最後の一撃は3撃！',instant:true,start(){active=true;speak();},tick,input,draw,pause(p){if(!p&&active&&!between)speak();}};
}
