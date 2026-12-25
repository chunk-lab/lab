import {DRIVERS,circuit,clamp} from './tracks.js';
import {nodes,phrases,actions} from './language.js';
import {createRace,stepRace,LANES,nextGate,STEP} from './engine.js';
export function raceSession(host,makeAudio){
 const data=host.read?.()||{};
 const pref={seen:{},best:{},voice:true,music:true,sfx:true,lite:false,course:0,driver:0,level:0,...data};
 if(!pref.seen||typeof pref.seen!=='object')pref.seen={};
 if(!pref.best||typeof pref.best!=='object')pref.best={};
 const audio=makeAudio(pref);
 const a={screen:'load',tracks:[0,1,2].map(circuit),time:0,driver:clamp(pref.driver|0,0,5),course:clamp(pref.course|0,0,2),level:clamp(pref.level|0,0,2),save:pref,
  pressed:new Set(),exit:!!host.exit,canSave:!!host.note,saved:{},loaded:0,aim:null,list:[],toast:null,count:0,areas:[],dirty:true};
 let alive=true,elapsed=0,settingsBack='menu',fire=false,copy=false,drag=0,gameNo=0,serial=0,helpBack='menu',lastPhrase=0;
 const safeCall=(name,...args)=>{try{return host[name]?.(...args);}catch(e){console.warn('Chunk Race',name,e);}};
 function store(){Object.assign(pref,{driver:a.driver,level:a.level,course:a.course});safeCall('write',pref);}
 function reset(){a.aim=null;fire=copy=false;drag=0;a.pressed.clear();}
 function screen(next){
  if(!alive)return;
  a.screen=next;reset();elapsed=0;a.dirty=true;a.areas=[];a.quit=false;
  if(next!=='book')audio.stopSpeech();
  safeCall('screen',next);
 }
 function preview(){a.race=createRace({course:a.course,driver:a.driver,level:a.level});}
 function menu(){audio.stop();preview();screen('menu');}
 function finish(){
  const r=a.race,c=r.cars[0],key=a.course+'-'+a.level;
  a.best=!pref.best[key]||pref.best[key]>c.finish;
  if(a.best)pref.best[key]=c.finish;
  a.reviewItems=[];
  for(const item of r.log){
   if(item.player!==0)continue;
   let p=nodes[item.id];while(p&&!p.power)p=p.edges[0];
   if(!p)continue;
   if(!a.reviewItems.some(e=>e.id===p.id&&e.mistake===item.mistake))a.reviewItems.push({...item,id:p.id,correct:nodes[item.id].token});
  }
  if(nodes[c.node].power&&!a.reviewItems.some(e=>e.id===c.node))a.reviewItems.push({id:c.node});
  store();audio.stop();audio.effect('win');screen('result');
  safeCall('finish',{place:c.place,track:a.course,level:a.level,seconds:c.finish,words:c.collected,completed:c.complete,misses:c.wrong,seed:r.seed});
 }
 function start(){
  const before=a.screen,token=++serial;
  function ok(){
   if(!alive||a.screen!==before||token!==serial)return;
   serial++;gameNo++;pref.intro=true;store();
   a.race=createRace({driver:a.driver,course:a.course,level:a.level,seed:(host.seed??Date.now())+gameNo});
   a.toast=null;a.count=3;a.first=false;lastPhrase=-100;
   screen('count');audio.start();audio.effect('count');safeCall('start',{course:a.course,level:a.level});
  }
  if(host.gate)host.gate(ok);else ok();
 }
 function openBook(review){
  a.review=review;a.page=0;
  a.list=review?a.reviewItems:phrases.filter(p=>pref.seen[p.phrase]).sort((u,v)=>pref.seen[v.phrase]-pref.seen[u.phrase]);
  screen('book');
 }
 function pause(){
  if(!['run','count'].includes(a.screen))return;
  a.pauseCount=a.screen==='count';audio.stop();screen('pause');
 }
 function action(id){
  if(!alive||!id)return;
  audio.unlock();
  if(id==='exit'){safeCall('exit');return;}
  if(id==='retry'){safeCall('retry');return;}
  if(id==='pause'){pause();return;}
  if(a.screen==='run'){
   if(id.startsWith('pick')&&a.race.cars[0].choices[Number(id.slice(4))])a.aim=Number(id.slice(4));
   if(id==='fire')fire=true;
   if(id==='copy')copy=true;
   if(id==='left'||id==='right')a.aim=null;
   return;
  }
  if(a.screen==='count'||a.screen==='load')return;
  if(!id.startsWith('listen:'))audio.effect('click');
  a.dirty=true;
  if(id==='settings'){settingsBack=a.screen;screen('settings');}
  else if(id==='help'){helpBack=a.screen;a.first=false;screen('help');}
  else if(id==='back'){
   if(a.screen==='settings')screen(settingsBack);
   else if(a.screen==='book')screen(a.review?'result':'menu');
   else if(a.screen==='help')screen(helpBack);
   else if(a.screen==='course')menu();
   else if(a.screen==='result')menu();
  }
  else if(id==='course')screen('course');
  else if(id==='home')menu();
  else if(id==='resume'){a.count=a.pauseCount?3:1.4;screen('count');audio.start();}
  else if(id==='quit'){a.quit=true;}
  else if(id==='start'&&!pref.intro){helpBack='course';a.first=true;screen('help');}
  else if(id==='helpDone'){if(a.first)start();else screen(helpBack);}
  else if(id==='again'||id==='start')start();
  else if(id==='book'||id==='review')openBook(id==='review');
  else if(id==='next'||id==='prev'){
   a.driver=(a.driver+(id==='next'?1:5))%6;store();preview();
  }
  else if(id.startsWith('pg'))a.page=clamp(a.page+Number(id.slice(2)),0,Math.max(0,Math.ceil(a.list.length/4)-1));
  else if(id.startsWith('track')){a.course=Number(id.slice(5));store();preview();}
  else if(id.startsWith('level')){a.level=Number(id.slice(5));store();}
  else if(id.startsWith('opt:')){
   const key=id.slice(4);pref[key]=!pref[key];store();
   if(key==='voice'&&pref.voice)audio.say('I can fly!',true);
   if(key==='sfx'&&pref.sfx)audio.effect('word');
   if(key==='lite')safeCall('quality');
  }
  else if(id.startsWith('listen:')){if(audio.say(nodes[Number(id.slice(7))].phrase+'!',true)===false)a.noVoice=true;}
  else if(id.startsWith('note:')){
   const p=nodes[Number(id.slice(5))];if(!a.saved[p.id]){safeCall('note',p);a.saved[p.id]=true;}
  }
 }
 function event(e){
  if(e.i!==0)return;
  const r=a.race,c=r.cars[0],n=nodes[e.id];
  function flash(msg,color='#ffe35b',sec=1.2,sub=''){a.toast={msg,color,until:r.t+sec,sub};}
  switch(e.type){
  case 'word':
   a.aim=null;audio.effect(n.power?'ready':'word');
   if(n.power){
    const first=!pref.seen[n.phrase];pref.seen[n.phrase]=Date.now();if(first)store();safeCall('learn',n);audio.say(n.phrase+'!');lastPhrase=r.t;
    if(n.rank>1)flash('LEVEL '+n.rank+'   '+actions[n.power][0]);
    else if(!c.used)flash('「！」で発動できるよ');
   }
   break;
  case 'wrong':
   a.aim=null;flash(e.stem+' '+e.good,'#ffdc4e',1.45,'ここでは '+e.bad+' はつながらないよ');audio.effect('wrong');break;
  case 'miss':a.aim=null;flash('次のゲートでもう一度','#fff',.9);break;
  case 'action':
   if(!e.copy)a.aim=null;
   flash(e.copy?'Me too!':n.phrase+'!',actions[n.power][1],1.48,actions[n.power][0]+(a.level===2?'':'  /  '+n.ja));
   if(e.copy||r.t-lastPhrase>2.6)audio.say(e.copy?'Me too!':n.phrase+'!');
   audio.effect('power');break;
  case 'pad':case 'ramp':case 'drift':case 'land':audio.effect('drift');if(e.type==='drift')flash('ドリフトターボ！');break;
  case 'lap':flash('FINAL LAP!',undefined,1.65);audio.effect('go');break;
  case 'hit':audio.effect('hit');flash('ヒット！','#ffadc3',.76);break;
  case 'block':flash('ブロック！','#65ffff');audio.effect('word');break;
  case 'eat':flash('いただきます！');audio.effect('word');break;
  case 'finish':finish();break;
  }
 }
 function tick(dt){
  if(!alive)return;
  a.time+=dt;
  if(a.screen==='count'){
   const old=Math.ceil(a.count);a.count-=dt;
   if(a.count<=-.36){screen('run');return;}
   if(Math.ceil(a.count)<old)audio.effect(old===1?'go':'count');
   return;
  }
  if(a.screen!=='run')return;
  elapsed+=Math.min(dt,.16);
  const r=a.race,c=r.cars[0];
  while(elapsed+1e-10>=STEP&&a.screen==='run'){
   elapsed-=STEP;
   let turn=Number(a.pressed.has('right'))-Number(a.pressed.has('left'))||drag;
   if(a.aim!=null){
    const aim=LANES[a.aim];
    turn=clamp((aim-c.x-c.dx*.115)*.67,-1,1);
   }
   const cmds=[{turn,pick:a.aim!=null,lane:a.aim,drift:a.pressed.has('drift'),fire,copy}];
   fire=copy=false;
   const gate=c.gate;
   for(const e of stepRace(r,cmds))event(e);
   if(gate!==c.gate)a.aim=null;
  }
  audio.update(c);
 }
 return {a,action,tick,menu,pause,reset,unlock:audio.unlock,drag(v){a.aim=null;drag=v;},destroy(){alive=false;serial++;reset();audio.dispose();}};
}

