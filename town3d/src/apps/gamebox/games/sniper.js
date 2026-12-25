import {mount, clamp, inside, rnd, ink, gold, ice, pink, mint, teams} from './arcade/stage.js';
import {badge} from './arcade/badges.js';
import {questions, learn} from './arcade/questions.js';
import {eyes} from './arcade/scenes.js';

export default {
  id: 'sniper', en: 1, title: '穴埋めスナイパー', icon: badge('sniper'), desc: '空欄に合うUFOを撃ち落とせ！',
  rule: '日本語に合うように、英文の空欄に入るUFOをタップ！ 長押しでスロー照準、指を離して発射。まちがえると少しの間リロード。',
  options: [
    { key: 'lv', label: '文のむずかしさ', choices: [[1, 'やさしい'], [2, 'ふつう'], [3, 'むずかしい']], def: 1 },
    { key: 'to', label: '何本先取', choices: [[3, '3本'], [5, '5本'], [7, '7本']], def: 5 },
    { key: 'sp', label: '的の速さ', choices: [[0.7, 'ゆっくり'], [1, 'ふつう'], [1.4, 'はやい']], def: 1 },
  ],
  start(host){return mount(host,game);}
};

function game(e){
  const {opt:o,two,cpu,host,box,grad,oval,dot,line,at,label,wrap,sound}=e;
  const deck=questions(o.lv||1),goal=o.trial?2:o.to||5;
  let q,index,targets,players,wait,reveal,hit,missX;
  const pilot=()=>({clock:0,aim:null,energy:1,lock:0,bad:null,rects:[]});
  function wave(){
    q=deck.next();index=Math.floor(Math.random()*q.chunks.length);
    targets=deck.choices(q,index,5,'en');players=[pilot(),pilot()];
    wait=cpu(7.8,5.25,3.2)*rnd(.8,1.28);reveal=0;missX=null;
  }
  function fire(s,c){
    const a=players[s];if(a.lock||reveal)return;
    if(c!==q.chunks[index]){
      a.bad=c;a.lock=.65;if(!s||two)sound('buzz');return;
    }
    hit=s;e.scores[s]++;reveal=2.25;sound('boom');
    players.forEach((v,i)=>{
      const r=v.rects[targets.indexOf(c)];if(r)e.burst(i,r[0]+r[2]/2,r[1]+r[3]/2,gold,34,'HIT !');
      v.aim=null;
    });
    learn(host,q,'穴埋めスナイパー');
  }
  function tick(dt){
    if(reveal){
      reveal=Math.max(0,reveal-dt);if(!reveal){if(e.scores[hit]>=goal)e.end(q.en);else wave();}return;
    }
    players.forEach(a=>{
      const hold=a.aim&&a.energy>0;
      a.clock+=dt*(hold?.18:1)*(o.sp||1);a.lock=Math.max(0,a.lock-dt);
      a.energy=clamp(a.energy+dt*(hold?-.44:a.aim?0:.13),0,1);
    });
    if(!two&&(wait-=dt)<=0){
      const c=q.chunks[index],miss=targets.find(v=>v!==c&&v!==missX);
      missX=Math.random()<cpu(.26,.14,.075)?miss:null;
      fire(1,missX||c);wait=cpu(2.8,2,1.3)*rnd(.8,1.3);
    }
  }
  function input(s,type,x,y){
    const a=players[s];if(reveal||a.lock)return;
    if(type==='cancel'){a.aim=null;return;}
    if(type==='down'&&y>a.bound)a.aim={x,y,t:e.t};
    if(!a.aim)return;
    a.aim.x=x;a.aim.y=y;
    if(type==='up'){
      a.aim=null;
      if(y<a.bound||y>e.h-26)return;
      const i=a.rects.findIndex(r=>inside(r,x,y));fire(s,targets[i]);
    }
  }
  function saucer(x,y,k,col,i){
    at(x,y,k,()=>{
      oval(0,-8,22,21,grad(-29,34,'#fff',col),ink,2);eyes(e,0,-12,1.15,i%4);
      oval(0,5,37,12,col,ink,3);oval(0,3,34,8,'#624caf');
      for(let j=-2;j<=2;j++)dot(j*12,5-Math.abs(j),3.4,(Math.floor(e.t*5)+i+j)%3?gold:'#fff');
      e.poly('#92f9ff66',-13,16,13,16,23,34,-23,34);
    });
  }
  function draw(s,h){
    const a=players[s],compact=h<500,top=compact?123:Math.min(h*.31,221);
    e.sky(h,'#100e31','#28165d','#24439f',a.clock);
    e.hud(s,'UFO  /  '+goal+'本先取',a.lock?'RELOAD':a.aim&&a.energy?'スロー照準':'長押しでスロー');
    const hh=top-47;
    box(9,48,342,hh-4,'#191637d9',14,'#9384f7');
    wrap(q.ja,180,46+hh*.26,compact?12:16,'#fff',322);
    wrap(q.chunks.map((c,i)=>index===i&&!reveal?'【 ? 】':c.en).join(' '),180,46+hh*.7,compact?14:19,gold,319);
    const y0=top+5,dy=(h-y0-34)/3;
    a.bound=y0-4;
    for(let i=0;i<3;i++){
      const y=y0+dy*(i+1);line('#ffffff20',1,0,y,360,y);
      for(let j=0;j<8;j++)line('#b5daff56',1,(j*55+a.clock*28)%400-20,y-7,(j*55+a.clock*28)%400-11,y-7);
    }
    oval(295,h+35,135,103,grad(h-68,112,'#56c4d4','#2d387d'));
    a.rects=targets.map((c,i)=>{
      const u=a.clock*(1.54+(i%2)*.22)+i*2.42,row=Math.floor(i/2);
      const x=i===4?180+85*Math.sin(u):i%2?267+13*Math.sin(u):93+13*Math.sin(u);
      const y=y0+dy*(row+.5)+Math.cos(u)*dy*.067;
      const color=[ice,pink,mint,gold,'#d699ff'][i];
      const w=151,th=Math.min(53,dy*.49),hh=Math.min(123,dy*.92),by=y+hh/2-th-1;
      if(!(reveal&&c===q.chunks[index])){
        saucer(x,by-5,Math.min(1.1,dy*.012),color,i);
        box(x-w/2,by,w,th,ink,10,a.lock&&a.bad===c?'#f43b5e':color,2);
        const raw=c.en.replace(/[.,!?]+$/,'');
        const uniform=index===0?raw[0].toUpperCase()+raw.slice(1):raw;
        wrap(uniform,x,by+th/2,Math.min(16,th*.41),'#fff',w-10);
      }
      return [x-w/2-3,y-hh/2,w+6,hh+1];
    });
    if(a.aim){
      const {x,y}=a.aim;
      line('#ff76a9',2,180,h,x,y);dot(x,y,25,null,ice,2);
      for(const i of [-1,1]){line('#fff',2,x+i*15,y,x+i*32,y);line('#fff',2,x,y+i*15,x,y+i*32);}
    }
    box(0,h-31,360,31,'#151331e0');
    label(a.lock?'リロード中':'FOCUS',48,h-16,12,a.lock?pink:ice);
    e.meter(91,h-20,252,9,a.lock?1-a.lock/.65:a.energy,a.lock?pink:ice);
    if(reveal)e.toast(hit===s?'DIRECT HIT !  ＋1':'相手が命中！',q.en,teams[hit]);
  }
  wave();return {tick,draw,input};
}
