import {mount, clamp, cells, rnd, ink, gold, ice, pink, mint, teams} from './arcade/stage.js';
import {badge} from './arcade/badges.js';
import {questions, learn} from './arcade/questions.js';

export default {
  id: 'listen', en: 1, title: '聞き取り早押し', icon: badge('listen'), desc: '音に合わせてレコードを集めよう',
  rule: '英語を聞いて意味を早押し！ 正解でレコードを1枚獲得。1文でより多く集めた方に1点。聞き直しもできるよ。',
  options: [
    { key: 'lv', label: '文のむずかしさ', choices: [[1, 'やさしい'], [2, 'ふつう'], [3, 'むずかしい']], def: 1 },
    { key: 'to', label: '何本先取', choices: [[3, '3本'], [5, '5本'], [7, '7本']], def: 3 },
    { key: 'sp', label: '読む速さ', choices: [[0.75, 'ゆっくり'], [0.95, 'ふつう'], [1.15, 'はやい']], def: 0.95 },
  ],
  start(host){return mount(host,game);}
};

function game(e){
  const {opt:o,host,two,cpu,sound,box,grad,dot,line,at,label,wrap,star}=e;
  const set=questions(o.lv||1),goal=o.trial?2:o.to||3;
  let q,index,discs,items,phase,timer,wait,preview,noAudio=false,lock,wrong,cache,reading,serial=0;
  function begin(){
    q=set.next();discs=[0,0];index=0;cache=[];newTrack();
  }
  const current=()=>q.chunks[index];
  function speak(){
    const n=++serial;reading=true;preview=0;
    e.say(current().en,o.sp||.95,ok=>{
      if(n!==serial)return;
      reading=false;noAudio=!ok;if(!ok)preview=3;
    });
  }
  function newTrack(){
    phase='cue';timer=.34;items=set.choices(q,index,4,'ja');
    lock=[0,0];wrong=[[],[]];reading=false;preview=0;
  }
  function take(s,c){
    if(phase!=='live'||lock[s]||wrong[s].includes(c))return;
    if(c!==current()){
      lock[s]=.46;wrong[s].push(c);if(!s||two)sound('ng');return;
    }
    discs[s]++;cache.push(s);timer=.92;phase='answer';serial++;sound('pick');
    if(!s||two)e.burst(s,180,e.h*.51,gold,19,'＋1 DISC');
  }
  function tick(dt){
    timer-=dt;lock=lock.map(x=>Math.max(0,x-dt));
    if(phase==='cue'&&timer<=0){
      phase='live';speak();wait=cpu(4.9,3.35,2.35)*rnd(.82,1.25)+current().en.length*.034;
    }else if(phase==='live'){
      preview+=dt;
      if(reading&&preview>3.5){noAudio=true;reading=false;serial++;e.cancel();}
      if(!two&&(!reading||-timer>3)&&(wait-=dt)<=0){
        const miss=items.find(c=>c!==current()&&!wrong[1].includes(c));
        take(1,miss&&Math.random()<cpu(.24,.14,.07)?miss:current());
        wait=cpu(2.1,1.6,1.1);
      }
    }else if(phase==='answer'&&timer<=0){
      if(index+1<q.chunks.length){index++;newTrack();}
      else{
        phase='mix';timer=Math.max(2.6,q.en.length*.075+1.1);
        if(discs[0]!==discs[1])e.scores[+(discs[1]>discs[0])]++;
        learn(host,q,'聞き取り早押し');sound('point');e.say(q.en,o.sp||.95);
      }
    }else if(phase==='mix'&&timer<=0){
      if(Math.max(...e.scores)>=goal)e.end(q.en);else begin();
    }
  }
  function draw(s,h){
    const compact=h<500,mid=clamp(h*.55,160,419),cy=(mid+13)/2,rad=Math.min((mid-93)/2,108);
    e.sky(h,'#21103a','#8b277e','#181533',e.t);
    const accent=phase==='answer'?teams[cache[cache.length-1]]:ice;
    for(let i=0;i<30;i++){
      const x=8+i*11.8,k=.52+.43*Math.cos(i*.67+e.t*(reading?12:3));
      const hh=k*(mid-78)*.73;
      for(let j=0;j<hh;j+=7)box(x,cy+rad*.84-j,7,4,j>hh*.75?gold:i%2?pink:ice,2);
    }
    at(180,cy,rad/100,()=>{
      dot(0,0,105,'#26153e',accent,4);
      for(let i=0;i<9;i++)dot(0,0,97-6*i,null,i%2?'#522558':'#30205b',4);
      e.poly('#ffffff35',0,0,18,-98,54,-84,0,0,-18,98,-54,84);
      dot(0,0,47,grad(-46,92,'#ffab67','#ff4590'),ink,4);
      star(0,0,34,gold);dot(0,0,8,ink,'#fff',2);
    },e.t*1.8);
    box(180+rad*.88,cy-rad*.89,12,12,'#fff',6);
    line('#ffdeff',5,180+rad*.94,cy-rad*.8,180+rad*.9,cy,180+rad*.55,cy+rad*.36);
    e.hud(s,'DJ  /  '+goal+'本先取','レコード   '+discs[s]+'  −  '+discs[1-s]);
    q.chunks.forEach((c,i)=>{
      const x=180+(i-(q.chunks.length-1)/2)*33;
      dot(x,mid-13,10,cache[i]!=null?teams[cache[i]]:'#171333',index===i?gold:'#9775c7',2);
      dot(x,mid-13,3,cache[i]!=null?ink:'#fff');
    });
    const reveal=phase==='answer'||phase==='live'&&(noAudio||-timer>6);
    if(reveal){
      box(13,cy-25,334,50,'#100e32ee',11,accent);
      wrap(current().en,180,cy,18,'#fff',316);
    }
    const y=mid+5,sz=compact?34:46;
    const note=noAudio?'音声なし・文字で挑戦':phase==='answer'?'正解！':reveal?'ヒント表示中':'聞こえた意味を選ぼう';
    label(note,14,y+sz/2,compact?12:14,'#fff',183,'left');
    e.button(s,[201,y,146,sz],'▶  もう一度',()=>{if(phase==='live'&&!reading)speak();},reading?'#563670':gold,14,reading?'#fff':ink);
    cells(4,2,y+sz+7,h-y-sz-18).forEach((r,i)=>{
      const c=items[i],yes=phase==='answer'&&c===current(),bad=wrong[s].includes(c);
      e.button(s,r,c.ja,phase==='live'&&!bad?()=>take(s,c):null,yes?mint:bad?'#713350':i%2?'#efebff':'#fff2df',17,bad?pink:ink,bad||yes);
    });
    if(phase==='mix'){
      const y=h*.51;
      box(9,y-93,342,186,'#100b2df7',20,gold,2);
      label(discs[s]===discs[1-s]?'DRAW':discs[s]>discs[1-s]?'MIX CLEAR !  ＋1':'NEXT TRACK',180,y-62,21,gold);
      wrap(q.en,180,y-11,17,'#fff',312,3);wrap(q.ja,180,y+50,14,ice,310,3);
    }
  }
  begin();return {draw,tick,pause(v){if(v){serial++;reading=false;}else if(phase==='live')speak();}};
}
