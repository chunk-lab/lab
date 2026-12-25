import {circuit,clamp} from './tracks.js';
import {wordProgress,remember,notebookWord} from './vocabulary.js';
import {byId,catalogue} from './lessons.js';
import {actions} from './language.js';
import {createRace,stepRace,STEP,DIRECTIONS} from './engine.js';
export function raceSession(host,makeAudio){
 const pref={seen:{},best:{},voice:true,music:true,sfx:true,lite:false,course:0,driver:0,level:0,...(host.read?.()||{})};
 if(!pref.seen||typeof pref.seen!=='object')pref.seen={};
 if(!pref.best||typeof pref.best!=='object')pref.best={};
 pref.vocab=wordProgress(pref.vocab,host.wordGrade);
 if(!pref.forms||typeof pref.forms!=='object')pref.forms={};
 const audio=makeAudio(pref);
 const a={screen:'load',tracks:[0,1,2].map(circuit),time:0,driver:clamp(pref.driver|0,0,5),course:clamp(pref.course|0,0,2),level:clamp(pref.level|0,0,2),
  save:pref,pressed:new Set(),exit:!!host.exit,canSave:!!host.note,saved:{},loaded:0,list:[],toast:null,count:0,areas:[],dirty:true,steer:0};
 let alive=true,elapsed=0,settingsBack='menu',gameNo=0,serial=0,helpBack='menu',command={},grace=0;
 const pendingChunks=[];let pendingWord=null;
 const call=(name,...args)=>{try{return host[name]?.(...args);}catch(e){console.warn('Chunk Race',name,e);}};
 function store(){Object.assign(pref,{driver:a.driver,level:a.level,course:a.course});call('write',pref);}
 function reset(){pendingChunks.length=0;pendingWord=null;command={};grace=0;a.steer=0;a.armed=false;a.pressed.clear();}
 function screen(next){
  if(!alive)return;
  a.screen=next;reset();elapsed=0;a.dirty=true;a.areas=[];a.quit=false;
  audio.stopSpeech();call('screen',next);
 }
 function preview(){a.race=createRace({course:a.course,driver:a.driver,level:a.level});}
 function menu(){a.collected=catalogue.reduce((n,v)=>n+Number(Object.prototype.hasOwnProperty.call(pref.seen,v.phrase)),0);audio.stop();a.review=false;a.first=false;preview();screen('menu');}
 function storeLearn(n){
  const fresh=!pref.seen[n.phrase];pref.seen[n.phrase]=Date.now();
  if(n.grade)pref.forms[n.phrase]=n.key;
  if(fresh||n.grade)store();call('learn',n);
 }
 function finish(){
  const r=a.race,c=r.cars[0],key='rush-'+a.course+'-'+a.level;
  a.best=!pref.best[key]||pref.best[key]>c.finish;
  if(a.best)pref.best[key]=c.finish;
  const entries=new Map();
  for(const item of r.log)if(item.player===0&&(!entries.has(item.id)||!item.ok))entries.set(item.id,item);
  a.reviewItems=[...entries.values()].sort((u,v)=>Number(u.ok)-Number(v.ok));
  store();audio.stop();audio.effect('win');screen('result');
  call('finish',{place:c.place,track:a.course,level:a.level,seconds:c.finish,words:c.refills,completed:r.log.filter(q=>q.player===0&&q.ok&&q.stage==='pit').length+c.correct,
   misses:a.reviewItems.filter(v=>!v.ok).length,seed:r.seed,attacks:c.spent});
 }
 function countdown(listen=true){
  a.listening=listen;a.count=listen?5:1.7;a.buffering=listen&&a.chosen===null;a.timeout=0;
  screen('count');
  if(!a.buffering){audio.effect('count');return;}
  const s=a.race.lesson.start,token=++serial;
  Promise.resolve(audio.listen(s.clip,byId[s.options[s.answer]].phrase)).then(ok=>{
   if(alive&&a.screen==='count'&&token===serial){a.speechFail=!ok;a.buffering=false;a.dirty=true;}
  });
 }
 function start(){
  const before=a.screen,token=++serial;
  function ok(){
   if(!alive||a.screen!==before||token!==serial)return;
   serial++;pref.rushIntro=true;
   const recent=Array.isArray(pref.recent)?pref.recent.slice(-40):[];
   const seed=host.seed??Date.now();
   for(let tries=0;tries<128;tries++){
    a.race=createRace({driver:a.driver,course:a.course,level:a.level,seed:seed+(++gameNo),vocab:pref.vocab});
    if(host.seed!=null||!recent.includes(a.race.lesson.start.clip))break;
   }
   pref.recent=[...recent,a.race.lesson.start.clip];store();
   a.toast=null;a.burst=null;a.first=false;a.chosen=null;a.heard=false;a.speechFail=false;
   call('start',{course:a.course,level:a.level});countdown();
  }
  if(host.gate)host.gate(ok);else ok();
 }
 function answer(j){
  if(a.chosen!==null)return;
  const r=a.race,s=r.lesson.start,p=byId[s.options[s.answer]],ok=j===s.answer;
  a.chosen=j;a.dirty=true;audio.stopSpeech();
  r.log.push({player:0,id:p.id,ok,stage:'listen'});
  if(j>=0){
   if(ok)storeLearn(p);
   audio.effect(ok?'ready':'wrong');
  }
  r.cars[0].launched=ok;
  if(ok){r.cars[0].v=18;r.cars[0].boost=1.95;}
 }
 function openBook(review){
  a.review=review;a.page=0;
  a.list=review?a.reviewItems:catalogue.filter(p=>Object.prototype.hasOwnProperty.call(pref.seen,p.phrase)).map(n=>notebookWord(n,pref.forms)).sort((u,v)=>pref.seen[v.phrase]-pref.seen[u.phrase]);
  screen('book');
 }
 function pause(){
  if(!['run','pit','count'].includes(a.screen))return;
  a.pauseBack=a.screen;audio.stop();screen('pause');
 }
 function flash(msg,color='#ffe35b',sec=1.15,sub=''){a.toast={msg,color,until:a.race.t+sec,sub};}
 function action(id){
  if(!alive||!id)return;
  audio.unlock();
  if(id==='exit'){call('exit');return;}
  if(id==='retry'){call('retry');return;}
  if(id==='pause'){pause();return;}
  if(a.screen==='run'){
   if(id.startsWith('attack'))command.attack=Number(id.slice(6));
   if(id==='quick')command.quick=true;
   if(id==='use')command.use=true;
   if(id==='spill')command.spill=true;
   return;
  }
  if(a.screen==='pit'){
   const c=a.race.cars[0],p=c.pit,q=a.race.lesson.service[c.stops];
   if(a.race.pit.reveal||p.at)return;
   if(id.startsWith('chunk:')&&a.race.pit.index<0){
    // Keep rapid taps on distinct cards in order through the brief correct-answer lock.
    const k=Number(id.slice(6));
    if(k>=p.chunk&&q.chunks.includes(k)&&!pendingChunks.includes(k))pendingChunks.push(k);
   }
   if(id.startsWith('fuel:')&&a.race.pit.index>=0&&pendingWord===null){
    const answer=Number(id.slice(5));
    const index=a.race.pit.index;if(q.fuel[index].options.includes(answer))pendingWord={index,answer};
   }
   if(id==='tip'){a.pitHint=true;a.dirty=true;}
   return;
  }
  if(a.screen==='count'&&a.listening&&!a.buffering&&id.startsWith('choose:'))answer(Number(id.slice(7)));
  if(['count','load'].includes(a.screen))return;
  if(id!=='hear'&&!id.startsWith('listen:'))audio.effect('click');
  a.dirty=true;
  if(id==='settings'){settingsBack=a.screen;screen('settings');}
  else if(id==='help'){helpBack=a.screen;a.first=false;screen('help');}
  else if(id==='back'){
   if(a.screen==='settings')screen(settingsBack);
   else if(a.screen==='book')screen(a.review?'result':'menu');
   else if(a.screen==='help')screen(helpBack);
   else if(a.screen==='course'||a.screen==='result')menu();
  }
  else if(id==='course')screen('course');
  else if(id==='home')menu();
  else if(id==='resume'){
   if(a.pauseBack==='count'){countdown(a.listening);return;}
   if(a.pauseBack==='pit'){screen('pit');audio.start();return;}
   countdown(false);
  }
  else if(id==='quit')a.quit=true;
  else if(id==='start'&&!pref.rushIntro){helpBack='course';a.first=true;screen('help');}
  else if(id==='helpDone'){if(a.first)start();else screen(helpBack);}
  else if(id==='again'||id==='start')start();
  else if(id==='book'||id==='review')openBook(id==='review');
  else if(id==='next'||id==='prev'){a.driver=(a.driver+(id==='next'?1:5))%6;store();preview();}
  else if(id.startsWith('pg'))a.page=clamp(a.page+Number(id.slice(2)),0,Math.max(0,Math.ceil(a.list.length/5)-1));
  else if(id.startsWith('track')){a.course=Number(id.slice(5));store();preview();}
  else if(/^vocab[0-3]$/.test(id)){
   pref.vocab.mode=Number(id.slice(5));store();
  }
  else if(id.startsWith('level')){a.level=Number(id.slice(5));store();}
  else if(id.startsWith('opt:')){
   const key=id.slice(4);pref[key]=!pref[key];store();
   if(key==='voice'&&pref.voice)audio.say('I can fly!',true);
   if(key==='sfx'&&pref.sfx)audio.effect('word');
   if(key==='lite')call('quality');
  }
  else if(id.startsWith('listen:')){
   const n=byId[Number(id.slice(7))];a.noVoice=audio.say(n.phrase,true)===false;
  }else if(id.startsWith('note:')){
   const p=byId[Number(id.slice(5))];if(!a.saved[p.id]){call('note',p);a.saved[p.id]=true;}
  }
 }
 function event(e){
  if(e.i!==0)return;
  switch(e.type){
  case 'study':{
   const n=byId[e.id];
   if(e.stage==='fuel'){remember(pref.vocab,n,e.ok);if(!e.ok)store();}
   if(e.ok)storeLearn(n);break;
  }
  case 'gate':{
   const n=byId[e.id];audio.effect(e.ok?'power':'wrong');
   flash(n.phrase,e.ok?'#8bffed':'#ffccd3',2.15,e.ok?'正解！  '+actions[e.power][0]:'正解は '+n.choices[0]);audio.say(n.phrase);break;
  }
  case 'pit':a.pitHint=false;screen('pit');audio.update(a.race.cars[0]);audio.effect('ready');break;
  case 'bolt':case 'fill':a.pitHint=false;audio.effect('word');break;
  case 'fixed':audio.effect('ready');audio.say(byId[e.id].phrase+'!');break;
  case 'wrong':pendingChunks.length=0;audio.effect('wrong');break;
  case 'prize':audio.effect('ready');break;
  case 'cast':flash(actions[e.power][0]+'！');audio.effect('power');break;
  case 'release':screen('run');flash('PIT OUT!',undefined,1.2,'アクセルを長押し');audio.effect('go');break;
  case 'spill':case 'attack':audio.effect('power');flash(e.type==='spill'?'燃料を散布！':DIRECTIONS[e.dir]+'にトゲ！','#ffca32',.83);break;
  case 'blocked':flash(e.empty?'攻撃用の燃料が空だよ':'今は発動できないよ','#ffd9dc',.74);break;
  case 'strike':a.burst={text:'HIT!',spike:e.kind==='spike',until:a.race.t+.82};audio.effect(e.kind==='spike'?'drift':'ready');break;
  case 'slide':audio.effect('slide');break;
  case 'pad':case 'ramp':case 'drift':case 'land':audio.effect('drift');if(e.type==='drift')flash('ドリフトターボ！');break;
  case 'lap':flash('FINAL LAP!',undefined,1.65);audio.effect('go');break;
  case 'hit':a.burst={text:'OUCH!',until:a.race.t+.54};audio.effect('hit');flash(e.kind==='oil'?'スリップ！':e.kind==='snow'?'雪玉にヒット！':'クラッシュ！','#ffadc3',.86);break;
  case 'block':flash('ブロック！','#65ffff');audio.effect('word');break;
  case 'finish':finish();break;
  }
 }
 function tick(dt){
  if(!alive)return;
  a.time+=dt;
  if(a.screen==='count'){
   if(a.buffering){
    a.timeout+=dt;
    if(a.timeout>3){serial++;audio.stopSpeech();a.speechFail=true;a.buffering=false;}
    return;
   }
   const old=Math.ceil(a.count);a.count-=dt;
   if(a.count<=0){
    if(a.listening&&a.chosen===null)answer(-1);
    audio.stopSpeech();audio.start();audio.effect('go');
    a.screen='run';a.dirty=true;call('screen','run');elapsed=0;
    const c=a.race.cars[0];c.gasGrace=.86;
    if(a.listening)flash(c.launched?'ROCKET START!':'GO!',undefined,1.05,'アクセル長押し');
    return;
   }
   if(old<=4&&Math.ceil(a.count)<old)audio.effect('count');
   return;
  }
  if(!['run','pit'].includes(a.screen))return;
  elapsed+=Math.min(dt,1.25);
  const r=a.race,c=r.cars[0];
  while(elapsed+1e-10>=STEP&&['run','pit'].includes(a.screen)){
   elapsed-=STEP;
   const turn=Number(a.pressed.has('right'))-Number(a.pressed.has('left'))||a.steer;
   if(a.pressed.has('gas'))grace=.22;else grace=Math.max(0,grace-STEP);
   if(c.pit&&!r.pit.reveal&&r.pit.age+1>=c.pit.unlock){
    if(pendingChunks.length)command.chunk=pendingChunks.shift();
    else if(pendingWord){
     if(pendingWord.index===r.pit.index)command.answer=pendingWord.answer;
     pendingWord=null;
    }
   }
   const cmds=[{turn,gas:grace>0,brake:a.pressed.has('brake'),drift:a.pressed.has('drift'),...command}];
   command={};
   for(const e of stepRace(r,cmds))event(e);
  }
  audio.update(c);
 }
 return {a,action,tick,menu,pause,reset,unlock:audio.unlock,drag(v){a.steer=v;},destroy(){alive=false;serial++;reset();audio.dispose();}};
}
