import {mount, shuffle, ink, gold, ice, pink, teams, winner, clamp} from './arcade/stage.js';
import {field, rival, events} from './arcade/events.js';
import {arena} from './arcade/scenes.js';
import {badge} from './arcade/badges.js';

export default {
  id:'party', title:'パーティ連打', icon:badge('party'), desc:'7つの競技でパーティー対決！',
  rule:'同じコースで12秒間のスコア勝負！「おまかせ」は毎回ちがう競技。遊びたい競技だけを選んで特訓もできるよ。',
  options:[
    {key:'n',label:'何本勝負',choices:[[1,'1本'],[3,'3本'],[5,'5本'],[7,'7本']],def:5},
    {key:'event',label:'競技',choices:[['mix','おまかせ'],...Object.entries(events).map(([k,v])=>[k,v[0]])],def:'mix'}
  ],
  start(host){return mount(host,party);}
};

function party(e){
  const {box,label,wrap,star,meter,at,g,opt,two,host,sound}=e;
  const total=opt.trial?2:opt.n||5;
  const fixed=opt.only||opt.event;
  const previous={hoi:'shot',daruma:'jet',gun:'ghost',stop:'blocks',color:'chef',tug:'stars'};
  const ids=shuffle(Object.keys(events));
  const list=Array.from({length:total},(_,i)=>Object.prototype.hasOwnProperty.call(events,fixed)?fixed:previous[fixed]||ids[i%ids.length]);
  const timeLimit=12,step=1/120;
  let index=0,id,who,phase,ready,timer,fields,bot,preview,frames,acc,seen;
  const history=[];
  function bounds(h){
    const compact=h<525,top=compact?81:Math.min(275,126+(h-525)*.50);
    const height=Math.min(339,h-top-(compact?50:100)),width=Math.min(336,height*1.26);
    return {x:180-width/2,y:top,w:width,h:height,compact};
  }
  function prepare(){
    id=list[index];ready=[false,!two];phase='intro';frames=0;timer=0;acc=0;
    const seed=Math.floor(Math.random()*0x100000000);
    fields=[0,1].map(s=>field(id,seed,(d,x,y,sfx)=>{
      if(s&&!two)return;
      const r=bounds(e.h);sound(sfx);
      e.burst(s,clamp(r.x+x*r.w/320,30,330),r.y+r.h*y/300,d>0?gold:d==null?ice:pink,d==null?6:13,
        d==null?'':d>0?'+'+d:d===0?'MISS':String(d));
    }));
    bot=rival(e.level);preview=field(id,seed);
    for(let i=0;i<(id==='balloon'||id==='jet'?213:0);i++)preview.update(step);
    seen=fields[1].view();
  }
  function start(s){
    if(phase!=='intro')return;
    ready[s]=true;sound('pick');
    if(ready.every(Boolean)){phase='count';timer=1.8;sound('count');}
  }
  function complete(){
    phase='score';timer=2.0;who=winner(fields.map(f=>f.a.pts));
    if(who>=0)e.scores[who]++;
    history.push({who,id,points:fields.map(f=>f.a.pts)});sound(who===0||two?'goal':'point');
    if(who>=0)e.burst(who,180,e.h*.53,gold,48);
  }
  function tick(dt){
    if(phase==='intro')return;
    if(phase==='play'){
      // CPU observations are snapshots from the last painted frame.
      if(!two)for(const cmd of bot(dt,seen))fields[1].input(...cmd);
      acc+=dt;
      while(acc>=step&&frames<timeLimit*120){
        fields.forEach(f=>f.update(step));acc-=step;frames++;
        if(frames%120===0&&frames>=1080&&frames<1440)sound('tick');
      }
      if(frames>=timeLimit*120)complete();
      return;
    }
    const before=timer;timer-=dt;
    if(phase==='count'){
      if(timer<=0){phase='play';sound('go');}
      else if(Math.ceil(before/.6)!==Math.ceil(timer/.6))sound('count');
    }else if(timer<=0){
      if(++index>=total){
        index=total-1;
        if(total===1)e.end(events[id][0]+' の得点',who,history[0].points);
        else e.end('競技別の得点　'+history.map(v=>events[v.id][2]+' '+v.points.join('−')).join('　'));
      }
      else prepare();
    }
  }
  function input(s,kind,x,y){
    const r=bounds(e.h);if(phase!=='play')return;
    if(kind==='down'&&(y<r.y||y>r.y+r.h||x<r.x||x>r.x+r.w))return;
    fields[s].input(kind,clamp((x-r.x)*320/r.w,0,320),clamp((y-r.y)*300/r.h,0,300));
  }
  function render(a,x,y,w,h,edge){
    box(x-2,y-2,w+4,h+6,'#080f32',16,edge,2);
    g.save();g.translate(x,y);g.scale(w/320,h/300);box(0,0,320,300,'#171838',14);g.clip();
    arena(e,a);g.restore();
  }
  function draw(s,h){
    const [title,rule,tag,c,bg]=events[id],r=bounds(h);
    const small=r.compact,f=fields[s].a,other=fields[1-s].a,pre=phase==='intro'||phase==='count',sec=timeLimit-frames/120;
    e.sky(h,'#18183a',bg,'#141138',e.t);
    e.hud(s,'ROUND  '+(index+1)+' / '+total,'勝利数');
    if(!small){
      const mid=(r.y+42)/2,previewH=Math.min(r.y-68,120);
      box(13,mid-44,107,22,'#070f3860',11,c,1);
      label('★  '+tag+'  /  0'+(index+1),66,mid-33,12,c,94);
      label(title,15,mid-2,22,'#fff',196,'left');
      for(let i=0;i<total;i++)star(25+i*22,mid+22,9,history[i]===undefined?i===index?gold:'#ffffff40':teams[history[i].who]||'#eee');
      if(!two){
        render(pre?preview.a:other,286-Math.min(57,previewH*.58),mid-previewH/2-4,Math.min(114,previewH*1.16),previewH,ice);
        box(233,mid+previewH/2-14,105,21,ink,10);label('CPU   '+other.pts+' pt',285,mid+previewH/2-4,13,ice);
      }
    }else{
      label(title,13,63,16,'#fff',152,'left');
      label(f.pts+'  −  '+other.pts,221,63,19,c,85);label(sec.toFixed(1)+'s',314,63,16,sec<3?pink:gold,64);
    }
    if(r.x>22){
      for(const side of [-1,1])for(let i=0;i<8;i++)star(180+side*(180-r.x/2),r.y+12+i*(r.h-24)/7,4+Math.sin(e.t*3+i),'#ffffff72',4);
    }
    render(pre?preview.a:f,r.x,r.y,r.w,r.h,c);
    if(!two)seen=fields[1].view();
    const bottom=r.y+r.h;
    meter(15,bottom+5,330,5,sec/timeLimit,sec<3?pink:c);
    if(!small){
      const yy=bottom+(h-bottom)*.31;
      box(11,yy-17,338,39,'#0e112d77',14);
      label(f.pts+' pt',21,yy+3,25,teams[s],93,'left');
      label(f.streak>=3?f.streak+' COMBO!':'PLAYER '+(s+1),175,yy+3,15,gold,130);
      label(sec.toFixed(1)+'s',339,yy+3,22,sec<3?pink:'#fff',91,'right');
    }
    wrap(rule,180,h-(small?20:(h-bottom)*.27),small?12:15,'#fff',328);
    if(!pre&&phase!=='score'&&f.cleared){
      box(79,r.y+r.h*.42,202,42,'#0a122ae5',20,gold);
      label(id==='chef'?'できあがり！':id==='stars'?'星座完成！':'CLEAR !',180,r.y+r.h*.42+21,19,gold);
    }
    if(phase==='intro'){
      const y=bottom-Math.min(65,r.h*.3);
      box(0,y-9,360,70,e.grad(y-9,70,'#17143900','#171439a1','#17143900'));
      e.button(s,[180-r.w*.37,y,r.w*.74,Math.min(51,r.h*.265)],ready[s]?'相手の準備待ち…':'準備 OK  ▶',()=>start(s),ready[s]?ice:gold,18);
    }else if(phase==='count'){
      const num=Math.ceil(timer/.6);
      at(180,r.y+r.h/2,1+(timer%.6)*.3,()=>{e.dot(0,0,43,'#151635e8','#fff',3);label(num,0,0,50,gold);});
    }else if(phase==='score'){
      e.toast(who<0?'DRAW':who===s?'WIN !':'LOSE',f.pts+' pt    −    '+other.pts+' pt',who===s?gold:ice,r.y+r.h*.5);
    }
  }
  prepare();return {tick,draw,input};
}
