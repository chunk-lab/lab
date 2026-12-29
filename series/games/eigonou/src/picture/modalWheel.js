import {consumeGestureClick} from './stroke.js';
import {frameRays,frameChoices,frameOf} from './frames.js';
import {MD} from '../engine.js';
import {setBarModal} from '../play.js';
import {allowedModals,allowedTenses,sentenceText,setModal} from '../engine.js';
import './modalWheel.css';

// Clockwise, starting at twelve. Pairs share a height. Never reorder these
// directions when the available grammar, subject or viewport changes.
const compass=[
 ['must','必要・確信','そうする必要がある／そうに違いない'],
 ['may','かも','そうなるかもしれない'],
 ['will','この先','これからそうする・そうなる'],
 ['can','できる','そうする力や可能性がある'],
 ['should','お勧め','そうしたほうがいい／そうなるはず'],
 ['could','できそう','できるかもしれない'],
 ['would','もしも','もしそうなら、そうするだろう'],
 ['might','ひょっと','ひょっとすると、そうなるかも']
];
// Free composition and the finished rail must agree on allowed choices.
export function selectableModals(m){
 const ids=new Set(allowedModals({...m,qfree:true}).map(x=>x.id));
 for(const [id] of compass){
   const sample={...m};setModal(sample,id);
   if(!allowedTenses(sample,{kind:'main'}).length)ids.delete(id);
 }
 return ids;
}
export const isWheelModal=id=>compass.some(item=>item[0]===id);
const words=Object.fromEntries(compass.map(([k,v])=>[k,v]));
export const modalLabel=id=>words[id]||'';
const questionHints={can:'できる？／してくれる？',could:'していただけますか？',may:'してもいいですか？',would:'してくれますか？',must:'する必要がある？',will:'する？／してくれる？',should:'したほうがいい？',might:'ひょっとして…？'};
const pos=[[50,13],[76,23],[87,50],[76,77],[50,87],[24,77],[13,50],[24,23]];
function node(parent,tag,cls,caption){
 const b=document.createElement(tag);b.className=cls;
 if(tag==='button')b.type='button';
 if(caption!=null)b.textContent=caption;
 parent.append(b);return b;
}
// A path to the same flag. Show an opening, a projected route, a fork,
// a narrow passage or a suggested path before the verb has been picked.
function vignette(parent,id){
 const c=node(parent,'canvas','');c.setAttribute('aria-hidden','true');c.width=148;c.height=78;
 const g=c.getContext('2d');g.scale(2,2);g.lineCap=g.lineJoin='round';
 const ink='#284e73',sun='#ffad36',green='#167968',blue='#2478ca',coral='#de503a';
 const line=(color,d,w=3,dash=[])=>{g.strokeStyle=color;g.lineWidth=w;g.setLineDash(dash);g.stroke(new Path2D(d));g.setLineDash([])};
 const solid=(color,d)=>{g.fillStyle=color;g.fill(new Path2D(d))};
 const dot=(x,y,r,color)=>{g.beginPath();g.arc(x,y,r,0,7);g.fillStyle=color;g.fill()};
 const soft=['would','might','could'].includes(id),dash=soft?[3,5]:[];
 const flag=(x,y)=>{
   line(ink,'M'+x+' '+y+'v-15',2.4);
   g.save();g.translate(x,y-15);solid(coral,'M0 0L12 4L0 8Z');g.restore();
 };
 const tone=soft?'#7460b5':blue;
 if(id==='can'||id==='could'){
   solid('#85bb7d','M1 28H22V38H1ZM51 24H73V38H51Z');
   line(tone,'M10 25Q32 -9 55 21',3.2,dash);
   flag(59,23);dot(10,22,5,sun);
 }else if(id==='may'||id==='might'){
   line('#abbdc4','M11 30H31Q38 30 41 32H62',3,[3,5]);
   line(tone,'M11 30H22Q33 30 37 21T56 16',3,dash);
   dot(10,30,5,sun);flag(60,18);dot(61,32,3,'#aebbc2');
 }else if(id==='will'||id==='would'){
   if(soft){line('#b89fdb','M12 29Q-1 20 12 16Q14 2 29 9Q39 -2 51 9Q69 3 71 20Q73 34 59 33H24',2)}
   line(tone,'M10 24H49M41 17L49 24L41 30',3.8,dash);
   dot(10,24,5,sun);flag(57,26);
 }else{
   if(id==='must'){
     solid('#d15b46','M3 4H25L37 14H3ZM3 36H25L37 26H3Z');
     line(coral,'M9 20H51M45 15L51 20L45 25',3.4);
   }else{
     line('#9ac495','M7 27Q23 32 43 33',2,[3,5]);
     line(green,'M8 26Q25 11 49 20M43 13L49 20L41 24',3.5);
   }
   dot(10,id==='must'?20:25,4.6,sun);flag(57,24);
 }
}

let current;
export function closeModalWheel(){current?.()}
export function bindModalWheel(trigger,m,accept,opts={}){
 if(!trigger||trigger.dataset.wheelBound)return;
 trigger.dataset.wheelBound='1';trigger.setAttribute('aria-haspopup','dialog');
 trigger.setAttribute('aria-expanded','false');
 const show=ev=>openWheel(trigger,m,accept,opts,ev);
 trigger.onpointerdown=ev=>{
   if(!ev.isPrimary||ev.button!==0)return;
   ev.preventDefault();ev.stopPropagation();show(ev);
 };
 trigger.onclick=ev=>{ev.stopPropagation();if(!ev.detail&&!ev.pointerType)show()};
}
function openWheel(trigger,m,accept,opts,ev){
 closeModalWheel();
 const root=trigger.closest('#app')||document.body;
 const frames=opts.frames;
 const title=frames?(opts.before?'慣用句で質問':'慣用句'):opts.before?'助動詞から質問する':'助動詞';
 const dialog=node(root,'dialog','lab-modal-wheel');dialog.setAttribute('aria-label',title+'を選ぶ');
 const sheet=node(dialog,'div','mw-paper');
 const top=node(sheet,'div','mw-title');
 node(top,'strong','',title);
 const close=node(top,'button','mw-close','×');close.setAttribute('aria-label','閉じる');
 const board=node(sheet,'div','mw-board');
 const caption=node(sheet,'div','mw-caption');
 caption.setAttribute('aria-live','polite');
 const line=node(caption,'b','mw-en'),gloss=node(caption,'span','');
 const initial=frames?frameOf(m):opts.value===undefined?m.modal:opts.value;
 const isQ=opts.before||m.q;
 // An explicit lookup uses the same grammar as a typed word. The course
 // level still controls suggested words, automatic lessons and tenses.
 const list=frames?frameChoices(m):[];
 const candidates=frames?new Set(list.map(f=>f.id)):selectableModals(m);
 const rays=frames?frameRays.map(([id,txt])=>[id,txt,MD(id)?.ja]):compass;
 if(frames)board.classList.add('mw-frames');
 const options=rays.map(([id,txt,hint],i)=>{
   const b=node(board,'button','mw-choice');
   const en=frames?MD(id)?.en:id;
   b.dataset.modalChoice=id;b.setAttribute('aria-label',en+'　'+hint);
   b.style.left=pos[i][0]+'%';b.style.top=pos[i][1]+'%';
   b.setAttribute('aria-pressed',String(id===initial));
   b.disabled=!candidates.has(id);
   if(!frames)vignette(b,id);
   node(b,'b','',id==='feellike'?'feel like …ing':en);node(b,'small','',txt);
   return b;
 });
 const erase=node(board,'button','mw-none',frames?'一覧':'なし');
 erase.dataset.modalChoice='';erase.setAttribute('aria-label',frames?'慣用句一覧':'助動詞なし');
 const stop=new AbortController(),optsEvent={capture:true,signal:stop.signal};
 let active=null,tracking=null;
 function dismiss(){
   if(current!==dismiss)return;
   current=null;stop.abort();watch.disconnect();
   trigger.setAttribute('aria-expanded','false');dialog.close();dialog.remove();
   if(trigger.isConnected)trigger.focus({preventScroll:true});
 }
 current=dismiss;
 function showList(){
   board.hidden=caption.hidden=true;
   const menu=node(sheet,'div','mw-list');
   function item(id,en,ja){
     const b=node(menu,'button','');
     b.dataset.frame=id||'';
     node(b,'b','',en);node(b,'small','',ja);
     b.onclick=()=>{dismiss();if(id!==initial)accept(id)};
   }
   if(initial)item(null,'× 外す',MD(initial).en);
   for(const f of list)item(f.id,f.en,f.ja);
   menu.querySelector('button')?.focus({preventScroll:true});
 }
 function commit(b){
   if(!b||b.disabled||!trigger.isConnected)return;
   const id=b.dataset.modalChoice||null;
   if(frames&&!id){showList();return}
   dismiss();
   if(!id&&!isWheelModal(initial))return;
   if(!frames||id!==initial)accept(id);
 }
 function aim(b){
   if(active===b&&line.textContent)return;
   active?.classList.remove('aim');active=b;b?.classList.add('aim');
   const id=b?.dataset.modalChoice;
   if(frames){
     line.textContent=id?MD(id).en:b?'慣用句一覧':initial?MD(initial).en:'動きに何を添える？';
     gloss.textContent=b?.disabled?'この文では使えません':id?MD(id).ja:'中央で一覧・取り外し';
     return;
   }
   if(!id){
     line.textContent=b?'助動詞なし':initial&&words[initial]?initial:isQ?'どう聞く？':'どんな気持ち？';
     gloss.textContent=b?(isWheelModal(initial)?'助動詞を外す':'選ばずに戻る'):'タップ または フリック';return;
   }
   if(b.disabled){line.textContent=id;gloss.textContent='この文では使えません';return}
   const hint=compass.find(a=>a[0]===id);
   if(opts.before)line.textContent=(opts.ask?opts.ask+' '+id:id[0].toUpperCase()+id.slice(1))+' … ?';
   else if(m.subj&&m.pred?.id){
     const c={...m};setBarModal(c,id);
     line.textContent=sentenceText({main:c});
   }else line.textContent=id;
   gloss.textContent=isQ&&!opts.ask&&!m.q?.wh?questionHints[id]:hint[2];
 }
 function drag(e,first,b){
   if(tracking||!e.isPrimary||e.button!==0)return;
   tracking={id:e.pointerId,x:e.clientX,y:e.clientY,first,b,moved:false};
   if(!first){e.stopPropagation();e.preventDefault();aim(b)}
   try{dialog.setPointerCapture(e.pointerId)}catch{}
 }
 function move(e){
   const t=tracking;if(!t||t.id!==e.pointerId)return;
   const x=e.clientX-t.x,y=e.clientY-t.y;
   if(Math.hypot(x,y)<18){aim(t.moved?null:t.b);return}
   t.moved=true;
   // A local flick is measured at the finger. For a long drag across
   // the screen, the visible target under the finger wins.
   const near=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-modal-choice]');
   if(t.first&&Math.hypot(x,y)>74&&near&&board.contains(near)){aim(near);return}
   if(t.first||t.b===erase){
     const i=(Math.round(Math.atan2(x,-y)*4/Math.PI)+8)%8;
     aim(options[i]);
   }else{
     aim(board.contains(near)?near:null);
   }
 }
 function up(e){
   if(tracking?.id!==e.pointerId)return;
   move(e);e.stopPropagation();e.preventDefault();
   const t=tracking;tracking=null;
   if(t.first&&!t.moved)return;
   consumeGestureClick(root);
   if(active&&!active.disabled)commit(active);else if(t.first&&t.moved)dismiss();
 }
 dialog.addEventListener('cancel',e=>{e.preventDefault();dismiss()});
 close.onclick=dismiss;
 dialog.addEventListener('pointerdown',e=>{
   if(e.target===dialog){e.preventDefault();dismiss();return}
   const b=e.target.closest('[data-modal-choice]');if(b)drag(e,false,b);
 });
 for(const b of [...options,erase]){
   b.onclick=e=>{if(!e.detail&&!e.pointerType)commit(b)};
   b.onfocus=()=>{if(!tracking)aim(b)};
 }
 window.addEventListener('pointermove',move,optsEvent);
 window.addEventListener('pointerup',up,optsEvent);
 window.addEventListener('pointercancel',e=>{if(e.pointerId===tracking?.id)dismiss()},optsEvent);
 // A modal takes focus from its trigger. Only leaving the window cancels it.
 window.addEventListener('blur',dismiss,{signal:stop.signal});
 document.addEventListener('visibilitychange',dismiss,optsEvent);
 const watch=new MutationObserver(()=>{if(!trigger.isConnected)dismiss()});
 watch.observe(root,{childList:true,subtree:true});
 trigger.setAttribute('aria-expanded','true');
 dialog.showModal();aim(null);
 if(ev)drag(ev,true,null);
}
