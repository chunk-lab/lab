import './orbit.css';
import {ENV} from '../env.js';
import {createStroke} from './stroke.js';
import {rig} from './rig.js';
import {travel} from './travel.js';
import {labParts} from './meaning.js';
import {slotRole,slotKey,roleName,verb} from './choices.js';
import {SB,sbM,sbBeSet,sbNPd,DK_MB} from '../slot.js';
import {APP,passOk,openVc} from '../play.js';
import {MD,allowedModals,allowedTenses,predV,sentenceJa,setModal} from '../engine.js';
import {vcForms} from '../vcomp.js';
import {toast,SET,save} from '../common.js';

const titles={S:'主役',V:'動き・状態',C:'どんな？',O:'何を？',R:'誰に？',P:'場所・経路',T:'いつ？',M:'様子',L:'はじめに',more:'つづき'};
const faces=['happy','excited','kind','relaxed','sad','tired','shy','afraid'];
const actions=['make','show','give','watch','live','hold','see','find'];
const legs=['walk','run','kick','jump','sit','stand','go','dance'];
const hands=['throw','show','give','push','drop','hold','take','catch'];
const pronouns=['you','she','he','there','here','we','plural','they'];
const recipients=['you','her','him','','','us','plural','them'];
const questions=['Who','Which','What','When','Where','How','Why','Whose'];
const whs=['subj','obj','obj','time','place','manner','why','obj'];
const tenses=['past','pres','fut','prog','pastprog','futprog','perf','pastperf','futperf','perfprog','pastperfprog','futperfprog'];
const groups={S:'blue',V:'red',C:'green',O:'green',R:'green'};
const capitalize=s=>s.replace(/^./,v=>v.toUpperCase());
function el(parent,tag,cls,text){
 const node=document.createElement(tag);node.className=cls;
 if(text!=null)node.textContent=text;
 parent.append(node);return node;
}
function at(node,x,y){
 node.style.left=x+'%';node.style.top=y+'%';return node;
}
function picture(parent,cls,w=200,h=200){
 const c=el(parent,'canvas',cls);c.width=w;c.height=h;c.setAttribute('aria-hidden','true');return c;
}
function actor(g,name,x,y,size,pose,head=false){
 g.save();g.translate(x,y);g.scale(size,size);
 if(head)rig.person(g,name,pose,'head');
 else{rig.person(g,name,pose,'back');rig.person(g,name,pose,'front')}
 g.restore();
}
function figure(parent,who,feeling='',head=false){
 const list=labParts.cast('p:'+who);
 const c=picture(parent,'orb-face',300,head?230:360),g=c.getContext('2d');
 const pose=feeling?rig.mood(feeling,1):rig.pose('idle',0);
 if(!list.length){rig.icon(g,c.width,c.height,who,true);return c}
 list.forEach((n,i)=>{
   const two=list.length>1;
   const x=two?(i?215:78):148;
   actor(g,n,x,head?178:344,head?(two?1.05:1.87):(two?.84:.99),pose,head);
 });
 return c;
}
function object(parent,key){
 const c=picture(parent,'orb-face',170,144);
 rig.icon(c.getContext('2d'),c.width,c.height,key,true);
}
function dir(dx,dy){return (Math.round(Math.atan2(dx,-dy)*4/Math.PI)+8)%8}
function point(b,e){const r=b.getBoundingClientRect();return [(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height]}
// Pointer capture stays on the stationary surface even when a menu opens under the thumb.
// Commit once on release. A short tap never waits for a timer or a playback.
function gesture(surface,target,guard,{start,move,end,cancel}){
 target.style.touchAction='none';
 target.addEventListener('pointerdown',guard(e=>{
   if(!e.isPrimary||e.button!==0||target.disabled)return;
   e.stopPropagation();e.preventDefault();
   const id=e.pointerId,x=e.clientX,y=e.clientY;
   const owner=surface.closest('#slot')||surface;owner.setPointerCapture(id);
   const abort=new AbortController(),opt={signal:abort.signal,capture:true};
   const finish=(event,ok)=>{
     if(event.pointerId!==id)return;
     abort.abort();
     if(owner.hasPointerCapture(id))owner.releasePointerCapture(id);
     if(ok)end(event.clientX-x,event.clientY-y,event);else cancel?.();
   };
   window.addEventListener('pointermove',guard(v=>{if(v.pointerId===id)move?.(v.clientX-x,v.clientY-y,v)}),opt);
   window.addEventListener('pointerup',guard(v=>finish(v,true)),opt);
   window.addEventListener('pointercancel',guard(v=>finish(v,false)),opt);
   start?.(e);
 }));
}
export function createOrbit(){
 const stroke=createStroke();
 let page='',prefix='',ask='',route='',det='the',preview='',lastWord=0;
 function reset(next){
   if(next!=='V')lastWord=0;
   page=next==='V'&&prefix?'verbs':'';preview='';route='';
   if(next==='S'||!next){prefix='';ask='';det='the'}
 }
   function question(){
     if(!ask)return {wh:null};
     const i=questions.indexOf(ask);
     return {wh:prefix==='be'&&['Which','What','Whose','How'].includes(ask)?'state':whs[i],w:ask.toLowerCase(),wj:['誰が？','どれを？',prefix==='be'?'何？':'何を？','いつ？','どこ？','どう？','なぜ？','誰のものを？'][i]};
   }
 function afterPick(role,row){
   const m=sbM();
   if(role==='S'&&prefix){
     m.q=question();
     if(prefix==='be'){
       sbBeSet();
       if(['state','place'].includes(m.q?.wh)){m.pred={k:'s',id:null};SB.beDef=false}
       prefix=ask='';
     }else if(prefix==='have')m.tense='perf';
     else if(prefix==='subject')prefix=ask='';
   }else if(role==='V'){
     if(row.data?.[3]==='v'){
       if(prefix==='have')m.tense='perf';
       if(prefix==='ing'){
         const time=m.tense==='past'?'pastprog':m.tense==='fut'?'futprog':'prog';
         if(allowedTenses(m,{kind:'main'}).includes(time))m.tense=time;
         else toast('この動詞は進行形にできません');
       }
     }
     prefix=ask='';
   }
 }
 function draw(ui){
   const {panel,role,m,ready,d,stage,scene,guard,art,dataFor,select,commit,edit,redraw}=ui;
   const fresh=!m.subj&&!m.pred,who=d?.who||'i',human=!!d?.cast?.length||m.q?.wh==='subj';
   const mood=(d?.cast?.[0]||d?.who||'i').replace('Peer','');
   const v=predV(m),isMotion=!!v?.motion;
   panel.classList.add('orb');
   function btn(parent,cls,title,fn,on){
     const b=el(parent,'button',cls,title);b.type='button';
     if(on!==undefined)b.setAttribute('aria-pressed',String(!!on));
     b.onclick=guard(e=>{e.stopPropagation();fn?.()});
     return b;
   }
   function sub(s){page=s;preview='';redraw()}
   function shelf(id=role){select(id==='more'?'P':id,'list')}
   const entries=role==='more'?[]:dataFor().rows;
   const keys=new Map();
   for(const row of entries)for(const key of [row.key,row.key.replace(/^(?:a|an|the) /,'')]){
     if(!keys.has(key))keys.set(key,row);
   }
   function pick(k){
     const row=typeof k==='string'?keys.get(k.toLowerCase()):k;
     if(!row){shelf();return}
     if(role==='S'&&row.ref&&!row.person&&row.key!=='it'&&page==='things'){
       const np=sbNPd('S');np.det=det;
     }
     commit(row);
   }
   function startQuestion(k){
     ask=k;
     if(k==='Who'&&keys.has('he')){
       // Subject questions use third-person agreement, with no spoken pronoun.
       prefix='subject';pick('he');
     }else{scene.speak('cue',null,k);sub('aux')}
   }
   function choosePrefix(p){prefix=p;sub('')}
   const top=el(panel,'div','pic-top');
   btn(top,'','骨組み',ui.classic);
   const sound=el(top,'select','orb-sound');
   sound.setAttribute('aria-label','自動読み上げ');
   for(const [key,title] of [['chunk','音声・語句'],['sentence','音声・全文'],['off','音声なし']])sound.add(new Option(title,key));
   function showSound(){
     const blocked=ENV.core.settings?.get?.('voice')===false;
     if(blocked&&!sound.querySelector('[value=shared]')){
       const option=new Option('共通OFF','shared');option.disabled=true;sound.add(option);
     }
     if(!blocked)sound.querySelector('[value=shared]')?.remove();
     sound.value=blocked?'shared':SET().speak||'chunk';
   }
   showSound();
   sound.onchange=guard(()=>{
     scene.stopVoice();SET().speak=sound.value;save();
     if(sound.value!=='off'&&ENV.core.settings?.get?.('voice')===false){
       ENV.core.ui?.settings?.();
     }
     showSound();
   });
   scene.watchSound(showSound);
   btn(top,'','一覧',()=>shelf(role==='more'?'more':role));
   btn(top,'','辞書',()=>select(role==='more'?'P':role,'dict'));
   if(fresh&&!prefix&&!ask&&!page)btn(top,'pic-example','例文',ui.examples);
   else btn(top,'pic-reset','↺ 最初から',()=>{reset('S');ui.clear()});
   const line=el(panel,'div','pic-line');
   function chip(id,en,key,label){
     const b=btn(line,'pic-word '+(groups[id]||'gold')+(key?'':' blank'),null,()=>select(id),role===id);
     if(key)b.dataset.labKey=key;
     el(b,'small','',label||titles[id]);el(b,'b','',en);
     return b;
   }
   const parts=d?.model.parts||[];
   if(ask&&!m.subj)chip('S',ask,'question','疑問詞').setAttribute('aria-pressed','false');
   if(prefix&&!m.subj&&!m.pred){
     chip('S',ask?prefix:capitalize(prefix),'question-aux','問いかけ').setAttribute('aria-pressed','false');
   }
   parts.forEach((p,i)=>{
     const id=p.role==='wh'?'S':p.role==='by'?'S':p.role==='subj'&&m.passive?'O':slotRole[p.role]||'more';
     let en=i?p.en:capitalize(p.en);
     if(!route&&ready&&i===parts.length-1&&!/[.!?]$/.test(en))en+=m.q?'?':'.';
     const b=chip(id,en,p.key,({wh:'疑問詞',qaux:'問いかけ',neg:'否定',aux:'助動詞',by:'動かす人',subj:'主役'})[p.role]);
     if(p.role==='verb'&&v){
       b.onclick=guard(()=>{
         const t=performance.now();
         if(lastWord&&t-lastWord<340){lastWord=0;form('prog')}
         else{lastWord=t;select('V')}
       });
       gesture(line,b,guard,{
         end:(dx,dy)=>{
           if(Math.hypot(dx,dy)<16)b.click();
           else if(dy>Math.abs(dx))form('prog');
           else if(dx<-Math.abs(dy))form('perf');
           else if(dx>Math.abs(dy)){
             if(vcForms(v).includes('to'))openVc('to');
             else toast('この動詞の後には to 不定詞を選べません');
           }
         }
       });
     }
   });
   if(SB.pend)chip('V',MD(SB.pend).en,null,'助動詞');
   if(route)chip('P',route,null,'経路');
   if(page==='aux')chip('V','have / be / do',null,'問いかけ').setAttribute('aria-pressed','true');
   else if(role!=='more'&&(!parts.some(p=>p.role===slotKey[role])||route))chip(role,route?'何の中？':roleName[role],null,titles[role]);
   if(fresh&&!prefix&&!ask){chip('V','…',null).disabled=true;chip('more','…',null,'つづき').disabled=true}
   if(line.scrollWidth>line.clientWidth)line.scrollLeft=Math.max(0,(line.querySelector('[aria-pressed=true]')||line.lastChild).offsetLeft-12);
   const field=el(panel,'div','orb-field');
   field.dataset.board=page||role;
   const help=el(field,'div','orb-hint');
   const canvas=el(field,'div','orb-controls');
   const tab=stroke.mount(canvas,guard);
   tab.touch=scene.touch;
   function message(s){help.textContent=s}
   function showNative(){
     if(d){
       field.insertBefore(stage,canvas);scene.preview(d,stage);
       if(role==='R'||role==='O'){
         const again=btn(field,'orb-again','▶',()=>{scene.replay();scene.speak('play',d)});
         again.setAttribute('aria-label','動きを再生');
       }
     }
   }
   if(!d||!['O','R','more'].includes(role)||role==='R'&&page)scene.hide();
   function spot(x,y,key,text,fn,cls='',extra){
     const b=at(btn(canvas,'orb-choice '+cls,null,fn),x,y);
     b.dataset.orb=key;tab.add(b,fn);
     if(extra)extra(b);
     if(text)el(b,'b','',text);
     return b;
   }

   function label(b,text){el(b,'small','',text)}
   function artBtn(row,x,y,cls='',title,custom){
     const k=row.key;
     const b=spot(x,y,k,title||row.en,()=>pick(row),cls,n=>{
       if(custom)custom(n);
       else if(rig.moods.includes(k))figure(n,mood,k,true);
       else art(n,row);
     });
     b.dataset.pick=row.en;
     return b;
   }
   // x/y are percentages of the same touch area on every step.
   const compass=[[50,17],[74,26],[82,50],[74,74],[50,83],[26,74],[12,50],[26,26]];
   const arrows=['↑','↗','→','↘','↓','↙','←','↖'];
   function ray(b,i){
     if(!b)return;
     const a=el(b,'span','orb-arrow',arrows[i]);
     a.setAttribute('aria-hidden','true');
     b.classList.add('orb-petal');
     b.dataset.direction=i;
     return b;
   }
   function spokes(x,y,list){
     const ns='http://www.w3.org/2000/svg';
     const wires=document.createElementNS(ns,'svg');
     wires.setAttribute('class','orb-spokes');wires.setAttribute('aria-hidden','true');
     for(const b of list)if(b){
       const line=document.createElementNS(ns,'line');
       line.setAttribute('x1',x+'%');line.setAttribute('y1',y+'%');
       line.setAttribute('x2',b.style.left);line.setAttribute('y2',b.style.top);
       wires.append(line);
     }
     canvas.prepend(wires);
     return wires;
   }
   function petals(items,positions=compass){
     return items.map((option,i)=>option&&ray(option(...positions[i]),i));
   }
   function ring(hub,items,center,previewFn){
     const list=petals(items);
     spokes(50,50,list);
     tab.add(hub,center);hub.dataset.via='hub';
     tab.flick=(base,dx,dy,hit,p,up)=>{
       if(base!==hub)return hit||(!up?null:Math.hypot(dx,dy)<24?base:null);
       if(hit&&list.includes(hit))return hit;
       return list[dir(dx,dy)]||null;
     };
     if(previewFn)tab.preview=b=>previewFn(list.includes(b)?b.dataset.orb:'');
     return list;
   }
   const people=(role==='R'?recipients:pronouns).map(k=>(x,y)=>{
     if(!k)return;
     if(k==='plural')return spot(x,y,k,'複数',()=>sub('plural'),'orb-mini',b=>figure(b,'we','',true));
     const row=keys.get(k);if(!row)return;
     return artBtn(row,x,y,'orb-mini',null,b=>figure(b,({him:'he',her:'she',us:'we',them:'they',me:'i'})[k]||k,'',true));
   });
   const whItems=questions.map(k=>(x,y)=>spot(x,y,k,k,()=>startQuestion(k),'orb-mini ask'));
   function personMenu(){
     if(page==='plural'){
       message(role==='R'?'上は them　下は us':'上は they　下は we');
       const list=[];
       for(const [k,y] of [[role==='R'?'them':'they',25],[role==='R'?'us':'we',75]]){
         const row=keys.get(k);if(row)list.push(artBtn(row,50,y,'large',null,b=>figure(b,y<50?'they':'we')));
       }
       const hub=spot(50,50,'plural','複数',()=>sub('people'),'tiny');
       const turn=(dx,dy,hit)=>Math.abs(dy)>24?list[dy<0?0:1]:hit;
       tab.flick=(base,dx,dy,hit)=>base===hub?turn(dx,dy,hit):hit;
       tab.after=turn;
       return;
     }
     message(role==='R'?'相手を選ぶ':prefix?'主役を選ぶと語形が変わります':'中央は I　上は you　左は複数');
     const key=role==='R'?'me':'i',row=keys.get(key);
     const hub=spot(50,50,key,row?.en||'人',()=>{},'orb-core',n=>figure(n,row?'i':mood));
     ring(hub,people,()=>row?pick(row):shelf());
   }
   function start(){
     if(page==='plural'||page==='people')return personMenu();
     if(page==='multiples'){
       message('上は those　下は these');
       const list=[['those',26],['these',73]].map(([k,y])=>spot(50,y,k,k,()=>{det=k;sub('things')},'item',b=>object(b,'box')));
       tab.after=(dx,dy,hit)=>Math.abs(dy)>24?list[dy<0?0:1]:hit;
       return;
     }
     if(page==='things'){
       message('物を主役にする');
       const band=el(canvas,'div','orb-det');
       for(const [k,t] of [['auto','a / an'],['the','the'],['this','this'],['that','that'],...(['these','those'].includes(det)?[[det,det]]:[])])
         btn(band,'',t,()=>{det=k;redraw()},det===k);
       ['ball','box','flower','apple','book','bag'].forEach((k,i)=>{
         const row=keys.get(k);if(row)artBtn(row,21+29*(i%3),34+40*Math.floor(i/3),'item',k);
       });
       return;
     }
     if(page==='question'){
       message('中央は have　右は What　下は Where');
       const q=spot(50,50,'have','have',()=>{},'orb-core violet');label(q,'疑問');
       ring(q,whItems,()=>choosePrefix('have'));
       return;
     }
     if(page==='aux'){
       message(ask+' に続ける言葉');
       const aux=['have','be','do'].map((k,i)=>spot(19+31*i,50,k,k,()=>choosePrefix(k),'aux '+['violet','small-be','red'][i]));
       aux.forEach(b=>b.dataset.lead='1');
       tab.continue=(dx,dy)=>dy<-34&&Math.abs(dx)<36?aux[1]:null;
       spokes(50,50,aux);
       return;
     }
     if(prefix)return personMenu();
     const intro='タップで選ぶ　押したまま次の絵にも進めます';
     message(intro);
     const person=spot(50,23,'i','I',()=>pick('i'),'large orb-start',b=>figure(b,'i','',true));
     person.dataset.pick='I';label(person,'人');
     const stuff=spot(50,77,'it','It',()=>pick(keys.get('it')||{key:'it',person:'it',data:['it','それ']}),'large orb-start',b=>object(b,'box'));
     label(stuff,'物');
     const q=spot(21,50,'have','have',()=>choosePrefix('have'),'aux violet');label(q,'疑問');
     const be=spot(50,50,'be','be',()=>choosePrefix('be'),'small-be');
     const action=spot(81,50,'do','do',()=>choosePrefix('do'),'aux red');label(action,'動詞');
     const things=spot(82,77,'things','物の名前',()=>sub('things'),'orb-link',b=>object(b,'ball'));
     const names=spot(82,23,'people','人の一覧',()=>sub('people'),'orb-link',b=>figure(b,'you','',true));
     const wh=spot(18,23,'wh','疑問詞',()=>sub('question'),'tiny');
     for(const b of [names,things,wh])b.dataset.lead='1';
     spokes(50,50,[person,stuff,q,action]);
     const defaults=[...canvas.children];
     let dial,showing,origin;
     // Open around the pressed circle. Never move the control under the finger.
     function open(b){
       if(showing||![person,stuff,q].includes(b))return;
       showing=b;
       for(const n of defaults)n.toggleAttribute('hidden',n!==b);
       canvas.classList.add('expanded');b.classList.add('pressed-hub');
       const pts=b===person?[[50,8],[74,11],[82,31],[81,52],[50,51],[24,52],[17,31],[26,11]]:
         b===stuff?[[50,50],[75,54],[81,77],[75,90],[50,92],[25,89],[17,69],[25,48]]:
         [[24,16],[46,26],[53,50],[46,74],[24,84],[10,70],[7.5,50],[10,30]];
       const thingsMenu=['that','','物','','this','these','複数','those'].map(k=>k?(x,y)=>spot(x,y,k,k,()=>{
         if(k==='複数'){sub('multiples');return}
         if(k==='物'){sub('things');return}
         if(keys.get(k))pick(k);else{det=k;sub('things')}
       },'orb-mini'):null);
       const options=b===person?[...people]:b===q?whItems:thingsMenu;
       if(b===person){
         // Direct paths from I to be/do complement the independent pronoun flicks.
         for(const i of [3,4])if(!keys.has(pronouns[i])){
           const word=i===4?'be':'do';
           options[i]=(x,y)=>spot(x,y,'i-'+word,word,()=>{
             pick('i');ui.next(word);
           },i===4?'small-be':'aux red');
         }
       }

       dial=petals(options,pts);
       origin=spokes(parseFloat(b.style.left),parseFloat(b.style.top),dial);
       message(b===q?'疑問詞を選ぶ　そのまま離すと have':b===person?'そのままで I　上は you　左は複数':'そのままで It　下は this　上は that');
     }
     tab.open=b=>{
       if(b===be||b===action)return;
       if(b===q||b===person||b===stuff)open(b);
     };
     tab.close=()=>{
       if(!showing)return;
       for(const n of defaults)n.removeAttribute('hidden');
       showing.classList.remove('pressed-hub');

       canvas.classList.remove('expanded');
       for(const n of dial)if(n){tab.buttons.delete(n);n.remove()}
       origin.remove();showing=null;dial=null;message(intro);
     };
     tab.flick=(base,dx,dy,hit,p,up)=>{
       if(showing){
         if(hit&&dial.includes(hit))return hit;
         const i=dir(dx,dy);
         if(base===person&&dx<-54&&Math.abs(dy)>25)return dial[dy<0?7:5];
         if(base===person&&(i===3||i===4)&&Math.hypot(dx,dy)<38)return person;
         return dial[i]||null;
       }
       if((base===be||base===action)&&Math.hypot(dx,dy)>22){
         if(hit===person||hit===stuff)return hit;
       }
       return hit;
     };
     tab.pass=(from,to)=>{
       if((from===be||from===action)&&to===person){
         choosePrefix(from.dataset.orb);ui.next('you');
         return true;
       }
       return false;
     };
   }
   function body(where,pose='idle'){
     where.replaceChildren();
     if(human)figure(where,who,pose);
     else if(labParts.prop(d?.subj))object(where,labParts.prop(d.subj));
     else el(where,'b','',d?.subj||'…');
   }
   function verbs(){
     if(page==='phrases'){
       message('be に続く表現');
       const set=entries.filter(row=>row.data[3]==='s'&&row.key.split(' ').length>2);
       const rail=el(canvas,'div','orb-phrases');
       for(const r of set){
         const b=btn(rail,'',null,()=>pick(r));
         el(b,'b','',r.en);el(b,'small','',r.ja);
       }
       btn(rail,'','辞書から選ぶ',()=>select('V','dict'));return;
     }
     if(page==='verbs'||page==='feet'||page==='hands'){
       const feet=page==='feet',hand=page==='hands';
       const hint=feet?'足の動き　右は kick':hand?'手の動き　右は give':human?'中央からフリック　右は give':'中央から動きを選ぶ';
       message(hint);
       const person=spot(30,51,'body',null,()=>sub(''),'orb-body orb-offset');
       person.dataset.skip='1';body(person);
       const hub=spot(50,50,'do','do',()=>{},'orb-do red');
       const shortcuts=feet?legs:hand?hands:human?actions:['go','fall','move','stop','drop','roll','come','turn'];
       function previewVerb(k){
         const row=keys.get(k);
         message(row?k+'　'+row.ja:hint);
         if(!human)return;
         if(!Object.prototype.hasOwnProperty.call(ui.previews,k)){body(person);return}
         person.replaceChildren();
         const c=picture(person,'orb-face',300,360),g=c.getContext('2d');
         ui.previewPic(g,mood,k,ui.previews[k],k==='kick'?101:125,338,.94);
       }
       ring(hub,shortcuts.map(k=>(x,y)=>keys.has(k)?artBtn(keys.get(k),x,y,'orb-mini'):null),()=>keys.has('do')?pick('do'):shelf(),previewVerb);
       return;
     }
     message(human?'タップで be　左フリックで do　右で熟語':'主役をタップで be　下は go');
     const person=spot(50,46,'body',null,()=>pick('be'),'orb-body');
     body(person);
     const be=spot(50,50,'be','be',()=>pick('be'),'small-be');
     const have=spot(19,50,'have','have',()=>pick('have'),'aux violet');label(have,'持つ');
     const act=spot(81,50,'do','do',()=>sub('verbs'),'aux red');label(act,'動き');act.dataset.lead='1';
     const wires=[have,act];
     if(human){
       spot(81,23,'state','ようす',()=>pick('be'),'orb-link',b=>figure(b,mood,'happy',true));
       const foot=spot(50,83,'feet','足',()=>sub('feet'),'tiny body-link');
       const hand=spot(22,71,'hands','手',()=>sub('hands'),'tiny body-link');
       foot.dataset.lead=hand.dataset.lead='1';wires.push(foot);
       if(keys.has('kick'))artBtn(keys.get('kick'),78,76,'orb-mini');
     }else if(keys.has('go'))wires.push(artBtn(keys.get('go'),50,79,'item'));
     spokes(50,50,wires);
     tab.flick=(base,dx,dy,hit,p,up)=>{
       if(base!==be&&base!==person)return hit;
       if(Math.abs(dx)>Math.abs(dy)){
         if(dx<0)return slide;
         return expressions;
       }
       return hit;
     };
     // These two gestures move the whole view, not the underlying word.
     const slide=spot(19,50,'slide','do',()=>sub('verbs'),'aux red swipe-tag');
     const expressions=spot(81,50,'idioms','熟語',()=>sub('phrases'),'aux swipe-tag');
     slide.dataset.skip=expressions.dataset.skip='1';
     tab.preview=b=>{
       canvas.classList.toggle('pull-left',b===slide);
       canvas.classList.toggle('pull-right',b===expressions);
     };
   }
   function feelings(){
     const title='表情を選ぶ　上は happy';
     message(title);
     const hub=spot(50,50,'mood',null,()=>{},'orb-body middle');
     body(hub,preview);
     const list=ring(hub,faces.map(k=>(x,y)=>keys.has(k)?artBtn(keys.get(k),x,y,'orb-mini'):null),
       ()=>keys.has('happy')?pick('happy'):shelf(),k=>{
         preview=k;body(hub,k);message(k?k+'　'+keys.get(k).ja:title)
       });
     for(const b of list)if(b)b.dataset.end='1';
     spot(83,92,'ing','動き -ing',()=>{prefix='ing';select('V')},'tiny');
   }
   function objects(){
     field.classList.add('picking');showNative();
     const title=verb()==='give'?'何を渡す？':verb()==='kick'?'何を蹴る？':'何を？';
     const rows=dataFor().first.slice(0,5);
     const targets=[],slots=[0,7,1,6,2];
     const points=[[50,18],[21,23],[79,23],[12,49],[82,49]];
     let shown=null;
     rows.forEach((row,i)=>{
       const b=ray(artBtn(row,...points[i],'orb-mini',row.en),slots[i]);
       b.dataset.end='1';targets.push(b);
     });
     const hub=spot(50,50,'object','物',()=>shelf(),'tiny orb-object');
     hub.dataset.end='1';hub.dataset.via='hub';
     tab.after=(dx,dy,hit,p,up)=>up&&hit===hub&&dy>30?targets[0]:hit;
     message(title+'　上は '+(rows[0]?.en||'物'));
     tab.flick=(base,dx,dy,hit)=>{
       if(base!==hub)return targets.includes(hit)?hit:dy>15?base:hit;
       if(targets.includes(hit))return hit;
       return targets[slots.indexOf(dir(dx,dy))];
     };
     // Draw a tentative item with the actual rig. Never write it to the sentence.
     tab.preview=b=>{
       const row=rows[targets.indexOf(b)];
       if(shown===row)return;
       shown=row;
       message(row?row.en+'　'+row.ja:title+'　上は '+(rows[0]?.en||'物'));
       if(!d?.rig)return;
       const item=row&&labParts.prop(row.key);
       if(!item){scene.preview(d,stage);return}
       const {model}=d;
       const m={...model.scenes.m,obj:row.en,item,pending:false};
       scene.preview({...d,identity:d.identity+'|try:'+row.key,focus:'obj',
         model:{...model,scenes:{...model.scenes,m}}},stage);
     };
   }
   function recipient(){
     if(page==='people'||page==='plural'){personMenu();return}
     message(keys.has('you')?'誰に？　上は you　右は him':'誰に渡す？');
     field.classList.add('receiving');showNative();
     const hub=spot(50,50,'recipient','人',()=>sub('people'),'tiny orb-object');
     hub.dataset.via='hub';
     const list=[];
     for(const [i,key,x,y] of [[0,'you',50,18],[1,'her',78,23],[2,'him',82,49],[7,'them',22,23],[6,'us',12,49],[4,'me',50,keys.has('you')?83:18]]){
       const row=keys.get(key);if(!row)continue;
       list[i]=ray(artBtn(row,x,y,'orb-mini',null,b=>figure(b,({him:'he',her:'she',us:'we',them:'they',me:'i'})[key]||key,'',true)),i);
     }
     tab.flick=(base,dx,dy,hit)=>base===hub?(list.includes(hit)?hit:list[dir(dx,dy)]):hit;
   }
   function places(){
     const visible=row=>isMotion?row.raw?.to||row.en:row.en;
     const targets=p=>entries.filter(row=>visible(row).toLowerCase().startsWith(p+' '));
     const ways=['into','through','to','over','under','out of','toward','from','across','in','on','at','onto'].filter(k=>targets(k).length);
     const path=route||'choose';
     const area=picture(canvas,'orb-path',720,440);
     const g=area.getContext('2d');
     function renderPath(drag){
       g.clearRect(0,0,720,440);
       travel(g,{x:0,y:0,w:720,h:440,prep:path,drag,phase:1});
     }
     renderPath();
     if(route){
       message(route+'　'+(labParts.space[route]||'')+'　何を基準にする？');
       const rail=el(canvas,'div','orb-targets');
       targets(route).sort((a,b)=>Number(/the box$/.test(b.en))-Number(/the box$/.test(a.en))).forEach(row=>{
         const en=visible(row).slice(route.length+1);
         const b=btn(rail,'',null,()=>pick(row));b.dataset.orb=en;
         if(labParts.prop(en)==='box')object(b,'box');
         else el(b,'small','',row.ja);
         el(b,'b','',en);
       });
       return;
     }
     message(isMotion?'球を枠の中へ。通り抜けると through':'どこと、どうつながる？');
     const rail=el(canvas,'div','orb-ways');
     function use(p){if(ways.includes(p)){route=p;scene.speak('cue',null,p);redraw()}else shelf()}
     for(const p of ways){
       const b=btn(rail,'',p,()=>use(p));b.dataset.orb=p;
       label(b,labParts.space[p]||'');
     }
     btn(rail,'','ほかの場所',()=>shelf());
     let moved=false,high=false,own=false,lastPoint=null;
     function drag(dx,dy,e){
       let [x,y]=point(area,e);
       if(!own)return '';
       if(Math.hypot(dx,dy)>12)moved=true;
       if(x>.35&&x<.85&&y<.23)high=true;
       renderPath({x:x*720,y:y*440});
       const k=x>.86?(high?'over':'through'):x>=.52&&y>=.24&&y<=.76?(isMotion?'into':'in'):x>=.52?(y<.24?'on':'under'):x>.32?'to':'';
       for(const b of rail.children)b.classList.toggle('aim',b.dataset.orb===k);
       message(k&&ways.includes(k)?k+'  ·  '+(labParts.space[k]||''):'指を戻すと取り消し');
       return k;
     }
     gesture(canvas,area,guard,{start:e=>{const [x,y]=point(area,e);own=Math.hypot(x-.2,(y-.5)*.6)<.16;moved=high=false},
       move:drag,cancel:redraw,end:(dx,dy,e)=>{
         const k=drag(dx,dy,e);
         if(!moved&&ways.includes('at')){
           const now=performance.now();
           if(lastPoint&&now-lastPoint.t<350&&Math.hypot(lastPoint.x-e.clientX,lastPoint.y-e.clientY)<28)use('at');
           else{lastPoint={x:e.clientX,y:e.clientY,t:now};message('同じ点をもう一度タップすると at')}
         }else if(k&&moved&&ways.includes(k))use(k);else redraw();
       }});
   }
   function done(){
     message(sentenceJa(APP.S)||'絵や帯をタップして変更');
     showNative();
   }
   function form(k){
     const id=(m.tense.startsWith('past')?'past':m.tense.startsWith('fut')?'fut':'')+k;
     if(allowedTenses(m,{kind:'main'}).includes(id)){edit(()=>{m.tense=id});if(ready)select('more')}
     else toast('この形は今の文では使えません');
   }
   const methods={S:start,V:verbs,C:feelings,O:objects,R:recipient,P:places,more:done};
   methods[role]();
   const foot=el(panel,'div','pic-footer');
   const prev=()=>{
     if(route){route='';redraw();return}
     if(page){if(page==='aux'||page==='question')ask='';sub('');return}
     if(prefix&&role==='S'){reset('S');redraw();return}
     if(role==='S'&&!m.subj){select('L','list');return}
     select(({V:'S',O:m.iobj?'R':'V',R:'V',C:'V',P:'more',S:'more',more:m.obj?'O':m.pred?.k==='s'?'C':'V'})[role]);
   };
   if(ui.takeBack){
     const back=btn(foot,'orb-undo','↶ 戻す',ui.takeBack);
     back.setAttribute('aria-label','直前の選択を戻す');
   }
   if(role==='more'&&d)btn(foot,'lab-order','語順再生',()=>scene.replay(true));
   else if(!ui.takeBack||page||role==='P'||ready)btn(foot,'',fresh&&!page&&!prefix?'＋ はじめに':page?'前の円':'‹ 戻る',prev);
   if(ready){
     btn(foot,'',role==='P'?'場所一覧':'＋ 経路',()=>role==='P'?shelf('P'):select('P'));
     btn(foot,'','つづき',()=>shelf('more'));
     btn(foot,'pic-finish','完成 ✓',ui.finish);
   }else{
     btn(foot,'','絵で探す',()=>select(role,'browse'));
     if(role==='R')btn(foot,'','物から',()=>select('O'));
     if(role==='V'&&human&&page){
       btn(foot,'feet','足の動き',()=>sub('feet')).dataset.orb='feet';
       btn(foot,'hands','手の動き',()=>sub('hands')).dataset.orb='hands';
     }
     if(role==='S'&&prefix)btn(foot,'','物を選ぶ',()=>sub('things'));
   }
   const controls=el(panel,'div','orb-bar');
   const tools=el(controls,'div','orb-tools');
   for(const [name,key] of [['× 否定','neg'],['? 疑問','q'],['受身','passive']]){
     const b=btn(tools,'',name,()=>edit(()=>{m[key]=key==='q'?(m.q?null:{wh:null}):!m[key]}),m[key]);
     b.disabled=key==='passive'?!passOk(m):m.type==='imp'&&key==='q';
   }
   const mods=el(tools,'select','');mods.setAttribute('aria-label','助動詞');
   const possible=new Set(allowedModals(m).map(x=>x.id));
   for(const [id] of DK_MB){const option=new Option(id||'助動詞',id||'');option.disabled=!!id&&!possible.has(id);mods.add(option)}
   mods.value=m.modal||'';mods.disabled=!m.pred;
   mods.onchange=guard(()=>edit(()=>{setModal(m,mods.value||null);const ok=allowedTenses(m,{kind:'main'});if(!ok.includes(m.tense))m.tense=ok.includes('pres')?'pres':ok[0]}));
   if(parts.length)btn(tools,'','読上げ',()=>scene.speak('manual',d));
   else btn(tools,'','試聴',()=>scene.speak('test',null,'I am happy.'));
   const time=el(controls,'div','pic-times');
   const avail=allowedTenses(m,{kind:'main'});
   for(const k of tenses)if(avail.includes(k)){
     const b=btn(time,'',labParts.timeLabels[k],()=>edit(()=>{m.tense=k}),m.tense===k);
     b.disabled=!m.pred&&!['past','pres','fut'].includes(k);
   }
   const active=time.querySelector('[aria-pressed=true]');
   if(active&&active.offsetLeft+active.offsetWidth>time.clientWidth)time.scrollLeft=active.offsetLeft-12;

 }
 return {draw,reset,afterPick,
   menu:()=>({page,prefix,ask,route,det}),
   restore:state=>{({page,prefix,ask,route,det}=state)},
   cancel:stroke.cancel,dispose:stroke.dispose,supports:(role,m)=>['S','V','C','R','O','more','P'].includes(role)&&!SB.pend&&m.type==='normal'};
}
