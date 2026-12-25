// The compressed value is a sequence of [direction, 3-digit base36 offset].
// Look up offsets through *today's* unlock mask before reading lesson data.
import {ENV} from '../env.js';
import {unlockedOffsets} from '../words.js';
import {arrows,titles} from './directions.js';
let pending;
function routes(){
 if(window.__csEigoRoutes)return Promise.resolve(window.__csEigoRoutes);
 if(!pending)pending=new Promise((ok,fail)=>{
   const tag=document.createElement('script');
   tag.src=ENV.core.base+'core/dict/routes13.js';
   function finish(){pending=null;tag.remove();if(window.__csEigoRoutes)ok(window.__csEigoRoutes);else fail()}
   tag.onload=tag.onerror=finish;
   document.head.append(tag);
 });
 return pending;
}
export async function related(box,{pos,word},api){
 const note=document.createElement('p');note.textContent='例文を探しています…';box.append(note);
 const make=(host,tag,title,cb)=>{
   const node=document.createElement(tag);node.textContent=title;host.append(node);
   if(cb){node.type='button';node.onclick=cb}
   return node;
 };
 try{
   const [lookup,idx]=await Promise.all([routes(),unlockedOffsets()]);
   if(!box.isConnected)return;
   const text=word.toLowerCase().replace(/[^a-z' -]/g,'').trim();
   const chunks=text.split(' ');
   const t=pos==='n'?chunks.at(-1):chunks[0];
   const keys=[text,t,t.replace(/ies$/,'y'),t.replace(/s$/,''),t.replace(/es$/,'')];
   const lemma=keys.find(k=>lookup[pos+':'+k]);
   const value=lookup[pos+':'+lemma]||'';
   const groups=new Map();
   for(let i=0;i<value.length;i+=4){
     const w=idx[parseInt(value.slice(i+1,i+4),36)],dir=+value[i];
     if(!w)continue;
     if(!groups.has(dir))groups.set(dir,[]);
     groups.get(dir).push(w);
   }
   if(!groups.size){note.textContent='この語から先へ続く例文は、今の教材にはありません。';return}
   note.textContent=lemma+' のあとに続く表現';
   const tabs=make(box,'nav',''),list=make(box,'div','');let generation=0;
   async function select(dir,b){
     const id=++generation,heads=groups.get(dir);
     for(const tab of tabs.children)tab.setAttribute('aria-pressed',String(tab===b));
     list.replaceChildren();
     async function page(i){
       // One dictionary initial at a time. Only fetch visible rows.
       const next=make(list,'p','読み込み中…');
       for(const head of heads.slice(i,i+4)){
         try{
           const row=await api.entry(head);
           if(!box.isConnected||id!==generation)return;
           if(!row)continue;
           const result=make(list,'article','');
           make(result,'b',row.en);make(result,'small',row.ja);
           make(result,'button','この例文に切り替える',()=>api.useEntry(head,row,true));
           list.append(next);
         }catch{if(id===generation){next.remove();make(list,'button','もう一度読む',()=>page(i));return}}
       }
       next.remove();if(i+4<heads.length)make(list,'button','さらに見る',()=>page(i+4));
     }
     page(0);
   }
   for(const [dir,heads] of groups){
     const b=make(tabs,'button',arrows[dir]+(dir===8?'be':titles[dir])+' '+heads.length,()=>select(dir,b));
   }
   tabs.firstElementChild.click();
 }catch{
   note.textContent='例文を読み込めませんでした。';
   make(box,'button','再度読み込む',()=>{box.replaceChildren();related(box,{pos,word},api)});
 }
}
