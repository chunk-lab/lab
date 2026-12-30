import {arrows,swipe,turn,direction as pageDirection} from './paging.js';
import {options,lookupRows,normalizeQuery,takesObject} from './choices.js';
import {relations,relationPreview} from './adjuncts.js';
import {illustrateChoice} from './miniature.js';
import {entries} from './phrases.js';
import {claimGesture} from './stroke.js';
import {loadVerbs,meaningKey,verbKey} from '../../../../core/verbView.js';
import {coreMove} from '../../../../core/coremotion.js';
import './dictionary.css';

const names={S:'主役',V:'動き',C:'ようす',O:'目的語',R:'相手',P:'場所',A:'前置詞',T:'時間',M:'副詞',L:'文頭',F:'熟語'};
const modes=['検索','絵で探す','A–Z','熟語'];
function node(parent,tag,cls,text){
 const el=document.createElement(tag);
 el.className=cls;
 if(text!=null)el.textContent=text;
 parent.append(el);return el;
}
function button(parent,cls,text,fn){
 const b=node(parent,'button',cls,text);b.type='button';b.onclick=fn;return b;
}
// All pointer movements are observations. Only a release inside a valid
// destination may change the draft. Keyboard activation uses the same action.
function track(el,aim,show,finish,enabled=()=>true,paginate){
 let start;
 function cancel(){if(start){start=null;show(null)}}
 el.onpointerdown=e=>{
   if(!enabled()||!e.isPrimary||e.button!==0)return;
   claimGesture(e);
   e.preventDefault();start=e;el.setPointerCapture(e.pointerId);show(aim(e,start));
 };
 el.onpointermove=e=>{if(start?.pointerId===e.pointerId)show(aim(e,start))};
 el.onpointerup=e=>{
   if(start?.pointerId!==e.pointerId)return;
   const delta=paginate&&pageDirection(start,e,el.clientWidth,true);
   if(delta&&paginate(delta)){start=null;return}
   const hit=aim(e,start);cancel();
   if(hit!=null)finish(hit);
 };
 el.onpointercancel=el.onlostpointercapture=cancel;
}
function direction(e,start){
 const x=start.clientX-e.clientX,y=start.clientY-e.clientY;
 if(x*x+y*y<324)return 0;
 if(x< -12||y< -12)return null;
 return x>2*y?2:y>2*x?1:3;
}
export function mountDictionary(panel,api){
 const foot=panel.querySelector('.pic-footer');
 if(!foot)return;
 const open=api.guard(mode=>browse(panel,api,trigger,mode));
 const trigger=button(foot,'quick-lookup','辞書',()=>open(0));
 trigger.setAttribute('aria-haspopup','dialog');
 trigger.setAttribute('aria-label','辞書　上で絵、左でA–Z、左上で熟語');
 const hint=node(trigger,'span','lex-hint');
 track(trigger,direction,id=>{
   hint.hidden=id==null;
   hint.textContent=id?modes[id]:'↖ 熟語　↑ 絵　← A–Z';
 },open);
 hint.hidden=true;
}
function browse(panel,api,trigger,mode){
 const {scope,m,role,art,commit,edit,select,guard}=api;
 const nested=panel.querySelector('.pic-clauses')?.dictionary;
 const sub=scope.key!=='m';
 const here=nested?nested.extra||'':role==='more'?'P':role;
 const prep=!nested&&panel.prepositionPicker?.();
 const roles=sub?['P','A','T','M']:['S','V','C','O','P','A','T','M','L'];
 if(!roles.includes(here)&&!nested)roles.unshift(here);
 const cache=new Map();
 let filter=here,offset=0,shelf=null,active=null;
 const dialog=node(panel,'dialog','lex');
 dialog.setAttribute('aria-label','ことばの辞書');
 dialog.tabIndex=-1;
 const head=node(dialog,'div','lex-head');
 const input=node(head,'input','pic-type');
 input.type='search';input.placeholder='英語・日本語で検索';input.autocapitalize='off';input.autocomplete='off';
 input.setAttribute('aria-label',input.placeholder);
 trigger.classList.remove('quick-lookup');
 button(head,'quick-lookup','閉じる',close);
 const tabs=node(dialog,'div','lex-tabs');
 const buttons=modes.map((label,i)=>button(tabs,'',label,()=>change(i)));
 if(nested||sub){buttons[3].hidden=true;if(mode===3)mode=0}
 const row=node(dialog,'div','lex-row');
 const scopeMenu=node(row,'select','');
 scopeMenu.setAttribute('aria-label','探す役割');
 for(const id of nested?[here]:[here,'*',...roles.filter(r=>r!==here)]){
   const label=nested?nested.prompt:id==='*'?'すべて':(id===here?'今の役割 · ':'')+names[id];
   node(scopeMenu,'option','',label).value=id;
 }
 scopeMenu.disabled=!!nested;
 const status=node(row,'small','');
 const stage=node(dialog,'div','lex-stage');
 const image=node(stage,'div','lex-image'),caption=node(stage,'strong','');
 const tools=node(dialog,'div','lex-tools');
 const grid=node(dialog,'div','lex-grid');
 const pages=node(dialog,'div','lex-pages');
 const count=node(pages,'span','');count.setAttribute('aria-live','polite');
 const [prev,next]=arrows(stage,move);
 function move(d){
   if(prev.disabled&&next.disabled)return false;
   if(!(d<0?prev:next).disabled){offset+=d*6;draw();turn(grid,d)}else{preview(grid.querySelector('.pic-tile'));status.textContent='なぞって見る'}
   return true;
 }
 swipe(stage,move);swipe(pages,move);
 // A phone keyboard can shrink the visual viewport without changing dvh.
 const viewport=window.visualViewport;
 function fit(){
   if(!dialog.isConnected){detach();return}
   const compact=(viewport?.height||innerHeight)<500;
   dialog.classList.toggle('compact',compact);
   dialog.style.top=compact?(viewport?.offsetTop||0)+'px':'';
   dialog.style.height=compact?Math.floor(viewport?.height||innerHeight)+'px':'';
 }
 function detach(){
   viewport?.removeEventListener('resize',fit);
   viewport?.removeEventListener('scroll',fit);
 }
 viewport?.addEventListener('resize',fit);
 viewport?.addEventListener('scroll',fit);
 function close(){
   detach();dialog.close();dialog.remove();trigger.classList.add('quick-lookup');
 }
 dialog.oncancel=e=>{e.preventDefault();close()};
 dialog.onclick=e=>{
   if(e.target!==dialog)return;
   const b=dialog.getBoundingClientRect();
   if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)close();
 };
 function change(id){
   mode=id;offset=0;shelf=null;input.value='';draw();
   if(!id)input.focus();else input.blur();
 }
 function data(id){
   if(!cache.has(id)){
     const d=options(id,scope.target);
     d.ranked=[...new Set([...d.first,...d.rows])];
     cache.set(id,d);
   }
   return cache.get(id);
 }
 function legal(id){
   if(id==='A')return !!prep;
   if(nested||id===here||id==='F')return true;
   if(sub)return ['P','T','M'].includes(id);
   if(id==='S'||id==='L')return true;
   if(id==='V')return !!m.subj;
   if(id==='O')return !!m.pred&&takesObject(m);
   if(id==='C')return m.pred?.k==='s';
   return !!m.pred;
 }
 function results(q){
   if(nested)return nested.find(q).map(r=>({...r,id:here}));
   if(mode===3){
     if(!cache.has('F')){
       const parts=entries(m,'',commit,(fn,s,t)=>edit(fn,s,t,true),select);
       if(!m.subj)parts.now=api.questions();
       cache.set('F',[...new Set(Object.values(parts).flat())]);
     }
     return cache.get('F').filter(r=>normalizeQuery(r.en+' '+r.ja).includes(q)).map(r=>({...r,key:r.en.toLowerCase(),id:'F'}));
   }
   const ids=filter==='*'?[here,...roles.filter(id=>id!==here)]:[filter];
   const hits=[];
   for(const id of ids){
     if(id==='A'){
       for(const [key,ja] of Object.entries(relations)){
         if(normalizeQuery(key+' '+ja).includes(q))hits.push({id,key,en:key,ja,run:()=>prep(key)});
       }
       continue;
     }
     const d=data(id);
     const list=shelf?shelf.members:q?lookupRows(d.rows,q,id):d.ranked;
     for(const r of list)hits.push({row:r,id,en:r.en,ja:r.ja,key:r.key});
   }
   if(q&&ids.length>1)hits.sort((a,b)=>Number(b.key===q||b.ja===q)-Number(a.key===q||a.ja===q));
   return hits;
 }
 function paint(host,r){
   const id=r.id==='F'?'V':r.id;
   if(id==='A'){
     relationPreview(node(host,'span','pic-art'),r.key);return;
   }
   if(['O','P','S',''].includes(id)&&!r.row?.person&&!r.row?.ref?.startsWith('p:')){
     const box=node(host,'span','pic-art');
     illustrateChoice(box,r.en,'',r.row?.raw||r.raw);
     if(box.firstChild)return;
     box.remove();
   }
   art(host,r.row||r,id);
 }
 function preview(b){
   if(b===active){
     if(b&&legal(b.entry.id))status.textContent='離して決定・枠外で取消';
     return;
   }
   active?.classList.remove('aim');active=b;
   image.replaceChildren();caption.textContent='';
   if(!b)return;
   b.classList.add('aim');
   const r=b.entry;
   caption.textContent=r.en+'　'+(r.ja||'');
   status.textContent=legal(r.id)?'離して決定・枠外で取消':'見るだけ';
   const holder=node(image,'div','lex-frame');
   const svg=(r.id==='A'||!r.id)&&coreMove(r.key);
   if(svg){holder.innerHTML=svg;return}
   paint(holder,r);
   if(r.id!=='V'&&r.id!=='F')return;
   const key=meaningKey(verbKey(r.key)||r.key,r.ja);
   loadVerbs().then(lib=>{
     if(!holder.isConnected)return;
     if(key&&Object.hasOwn(lib?.VERBCORE||{},key)){
       holder.innerHTML=lib.verbMove(key);return;
     }
     // Build a short strip once, then let CSS display the poses.
     const strip=document.createElement('canvas');strip.width=174*10;strip.height=152;
     const g=strip.getContext('2d');
     for(let i=0;i<10;i++){
       g.save();g.translate(i*174,0);g.beginPath();g.rect(0,0,174,152);g.clip();
       if(!api.motion(g,r.key,i/10))return;
       g.restore();
     }
     strip.className='lex-strip';holder.replaceChildren();node(holder,'div','lex-crop').append(strip);
   });
 }
 function pick(b){
   const r=b.entry;
   if(!legal(r.id)){preview(b);status.textContent='今は見るだけ';return}
   close();
   if(r.run)r.run();else commit(r.row,r.id);
 }
 track(tools,e=>{
   const key=document.elementFromPoint(e.clientX,e.clientY)?.closest("button");
   return mode===2&&key&&tools.contains(key)&&!key.disabled?key:null;
 },()=>{},key=>key.click(),()=>mode===2);
 grid.addEventListener('touchmove',e=>{if(e.cancelable&&e.touches.length===1)e.preventDefault()},{passive:false});
 track(grid,e=>{
   const b=document.elementFromPoint(e.clientX,e.clientY)?.closest('.pic-tile');
   return b&&grid.contains(b)?b:null;
 },b=>{preview(b);if(!b)status.textContent='なぞって見る'},guard(pick),undefined,move);
 function draw(){
   preview(null);tools.replaceChildren();grid.replaceChildren();
   buttons.forEach((b,i)=>b.setAttribute('aria-pressed',i===mode));
   scopeMenu.hidden=mode===3;status.textContent='なぞって見る';
   const q=normalizeQuery(input.value);
   tools.classList.toggle('alphabet',mode===2);
   if(mode===2){
     for(const ch of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ⌫')button(tools,'',ch,()=>{
       input.value=ch==='⌫'?q.slice(0,-1):q+ch.toLowerCase();offset=0;draw();
     });
   }else if(mode===1&&!nested&&filter!=='*'){
     for(const x of data(filter).shelves){
       const b=button(tools,'',x.title,()=>{shelf=shelf===x?null:x;offset=0;input.value='';draw()});
       b.setAttribute('aria-pressed',x===shelf);
     }
   }
   const hits=results(q);
   if(mode===2){
     const valid=new Set();
     for(const r of hits)for(const w of [r.en.toLowerCase(),...r.en.toLowerCase().split(/[ -]/)])
       if(w.startsWith(q))valid.add(w[q.length]);
     for(const k of tools.children)k.disabled=k.textContent==='⌫'?!q.length:q&&!valid.has(k.textContent.toLowerCase());
   }
   for(const r of hits.slice(offset,offset+6)){
     const b=button(grid,'pic-tile','',guard(()=>pick(b)));
     b.dataset.pick=r.en;b.entry=r;b.onfocus=()=>preview(b);
     paint(b,r);node(b,'b','',r.en);
     node(b,'small','',(filter==='*'&&mode!==3?names[r.id]+' · ':'')+(r.ja||''));
   }
   if(!hits.length)node(grid,'p','','該当なし　検索語を短くしてみてください');
   prev.disabled=!offset;next.disabled=offset+6>=hits.length;
   count.textContent=hits.length?(offset+1)+'–'+Math.min(offset+6,hits.length)+' / '+hits.length:'0 件';
   const first=grid.firstElementChild;
   if(first?.entry){preview(first);status.textContent=legal(first.entry.id)?'なぞって見る':'見るだけ'}
 }
 input.oninput=()=>{offset=0;shelf=null;draw()};
 scopeMenu.onchange=()=>{filter=scopeMenu.value;shelf=null;offset=0;draw()};
 api.stop();
 if(mode)buttons[mode].autofocus=true;
 dialog.showModal();fit();change(mode);
 input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)input.blur()};
 input.enterKeyHint='search';
}
