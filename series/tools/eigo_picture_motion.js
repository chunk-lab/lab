// QA entry only. Bundle alongside main.js in an isolated browser and call
// auditPictureMotion(window.__csExc) once the native dictionary is ready.
// No saved sentences, progress or other learner data is written here.
import {APP,normalize} from '../games/eigonou/src/play.js';
import {practiceLex,currentPracticeWords} from '../games/eigonou/src/common.js';
import {LEX,newClause} from '../games/eigonou/src/engine.js';
import {fillC} from '../games/eigonou/src/playsent.js';
import {labParts} from '../games/eigonou/src/picture/meaning.js';
import {labPaint} from '../games/eigonou/src/picture/paint.js';
import {drawEvent} from '../games/eigonou/src/picture/event.js';
import {rig} from '../games/eigonou/src/picture/rig.js';
import {phraseActions} from '../games/eigonou/src/picture/senses.js';

// Expectations describe contrasts that pixel changes alone cannot verify.
const expected={
  get:'get',get_arrive:'arrive',get_up:'wake',get_on:'ride',get_over:'overcome',
  give:'give',give_up:'quit',give_away:'give',give_in:'quit',
  kick:'kick',u_kick_off:'start',u_kick_out:'remove',
  run:'run',run_into:'meet',run_after:'chase',run_outof:'lose',
  look:'look',look_up:'search',look_after:'care',look_forwardto:'hope',
  turn_on:'light',turn_off:'dark',turn_down:'refuse',turn_into:'become',
  put:'put',put_on:'wear',put_off:'delay',put_out:'vanish',put_upwith:'endure',
  take:'photo',take_off:'undress',take_awalk:'walk',take_abreak:'rest',
  go:'go',go_on:'continue',go_over:'review',u_go_off:'ring',
  read:'read',watch:'watch',listen:'listen',eat:'eat',drink:'drink',
  sit_down:'sit',stand_up:'stand',wake_up:'wake',u_fall_asleep:'sleep'
};
const lessons={
  barrel:['stand','stay'],church:['stand','stay'],raven:['sit','perch'],
  meeting:['hold','gathering'],hand:['hold','hold'],instant:['go','vanish'],
  lecture:['give','speak'],answer:['give','tell'],brilliant:['give','tell'],
  baseball:['watch','watch'],park:['play','kick'],soccer:['play','kick'],
  beak:['have','contain'],beef:['have','eat'],bit:['have','receive'],
  tea:['make','brew'],dozen:['make','cook'],choice:['make','choose'],
  radio:['turn','dark'],golden:['turn','recolor'],gutter:['run','flow']
};
const context=(width,height)=>{
  const c=document.createElement('canvas');c.width=width;c.height=height;
  return c.getContext('2d',{willReadFrequently:true});
};
function moves(g,frames,draw,margin=0){
  const {width:w,height:h}=g.canvas;
  let last,changed=0;
  for(const t of frames){
    g.clearRect(0,0,w,h);draw(t);
    const curr=new Uint32Array(g.getImageData(0,margin,w,h-margin*2).data.buffer);
    if(last)for(let i=0;i<curr.length;i++)if(last[i]!==curr[i])changed++;
    last=curr;
  }
  return changed;
}
export function auditPictureMotion(dictionary){
 const before={...APP},previous=currentPracticeWords();
 const g=context(286,94),sign=context(64,64),actor=context(125,128);
 const observed=new Map(),icons=new Set(),matches=new Set(),records=[],errors=[];
 const check=(ok,detail)=>{if(!ok)errors.push(detail)};
 const stats={lessons:0,scenes:0,verbs:0,fixed:0,states:0,legacy:0,locations:0,moods:0};
 function inspect(s,src,id){
   const {move,icon,path,open}=s.type,code=[move,path,icon].join('/');
   const key=[src,id,s.key].join('/');
   if(!s.state){
     check(!!move&&!open,key+' unknown action '+s.word);
     icons.add(icon);
     if(!observed.has(code)){
       // No actors, text, animated highlights, timeline, or changing backdrop.
       const pixels=moves(sign,[.02,.31,.61,.99],t=>{
         check(drawEvent(sign,s.type,32,32,64,t),key+' no illustration for '+code);
       });
       check(pixels>2,key+' still action '+code);
       observed.set(code,pixels);
     }
   }
   if(src==='lesson'){
     stats.scenes++;if(s.state)stats.states++;if(s.rig)stats.legacy++;
     const pair=lessons[id];
     if(pair&&pair[0]===s.word){matches.add(id);check(pair[1]===move,key+' '+move+' expected '+pair[1])}
   }else if(Object.hasOwn(expected,id)){
     check(move===expected[id],key+' '+move+' expected '+expected[id]);
   }
   const hits=[];
   const pixels=moves(g,[.06,.63,.98],t=>{
     hits.length=0;labPaint(g,286,94,s,t,1,{hasTimeBar:true,hits});
   },8);
   check(pixels>2||s.neg,key+' still scene');
   if(s.place){
     stats.locations++;
     check(hits.some(h=>h.role==='place'),key+' missing location hit');
     check(!s.attached||s.attached.role!=='place',key+' location treated as complement');
   }
   records.push({src,id,clause:s.key,word:s.word,gloss:s.gloss,move,path,icon,
     place:s.place,particle:s.particle,state:s.state,rig:s.rig,pixels});
 }
 try{
   for(const v of LEX.verbs.slice()){
     APP.S={main:{...newClause(),subj:'p:i',pred:{k:'v',id:v.id}}};
     stats.verbs++;
     if(v.pv||v.prep||v.tail){stats.fixed++;check(phraseActions.has(v.id),'unmapped phrase '+v.id)}
     inspect(labParts.read().scenes.m,'dictionary',v.id);
   }
   // A place belongs to the selected clause even when the same verb also
   // requires a preposition or carries an inseparable particle.
   for(const [id,obj,particle] of [['look','p:he','at'],['listen','t:music','to'],['sit',null,'down']]){
     const c={...newClause(),subj:'p:she',pred:{k:'v',id},obj,useObj:!!obj,
       phrases:{place:{en:'in the park',ja:'公園で'}}};
     APP.S={main:{...newClause(),subj:'p:i',pred:{k:'s',id:'excited'},place:'home',
       subs:{conj:{conj:'and',c}}}};
     const first=labParts.read().scenes;
     check(first.conj?.particle===particle&&first.conj.preposition==='in',id+' particle/setting collision');
     check(first.conj?.who==='she'&&first.m.who==='i',id+' wrong actor');
     const hits=[];
     labPaint(g,286,94,{...first.conj,focus:'place'},.7,1,{hasTimeBar:true,hits});
     check(['place','verb','subj'].every(r=>hits.some(h=>h.role===r)),id+' missing independent hits');
     c.phrases.place={en:'at school',ja:'学校で'};
     const second=labParts.read().scenes;
     check(second.conj?.place==='at school'&&first.conj.identity!==second.conj.identity&&
       first.m.identity===second.m.identity,id+' setting changed the wrong clause');
   }
   for(const [id,row] of Object.entries(dictionary)){
     practiceLex(row.w||[]);
     Object.assign(APP,{S:{main:JSON.parse(JSON.stringify(fillC(row.c)))},active:'main',finished:true});
     normalize();stats.lessons++;
     const model=labParts.read();
     for(const s of Object.values(model.scenes))inspect(s,'lesson',id);
   }
   for(const id of Object.keys(lessons))check(matches.has(id),'missing reference example '+id);
   for(const word of rig.moods)for(const who of ['i','you','he','she']){
     const pixels=moves(actor,[0,.42,1],t=>{
       const pose=rig.mood(word,t);
       actor.save();actor.translate(62,124);actor.scale(.34,.34);
       for(const layer of ['back','front'])rig.person(actor,who,pose,layer);
       actor.restore();
     });
     stats.moods++;check(pixels>3,'still expression '+word+' '+who);
   }
 }finally{practiceLex(previous);Object.assign(APP,before)}
 return {stats:{...stats,actions:observed.size,icons:icons.size,checks:Object.keys(expected).length+matches.size},errors,records};
}
