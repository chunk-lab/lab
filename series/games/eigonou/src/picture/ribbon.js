import {slotRole,slotKey,roleName} from './choices.js';
import {labParts} from './meaning.js';
import {SB} from '../slot.js';
import {MD} from '../engine.js';

const labels={S:'主役',V:'動き・状態',C:'ようす',O:'対象',R:'相手',P:'場所・経路',T:'時間',M:'様子',L:'はじめに',more:'つづき'};
const prompts={S:'だれ・なに？',V:'どうする？',C:'どんな？',R:'誰に？',O:'何を？'};
const extras={wh:'疑問詞',qaux:'問いかけ',neg:'否定',aux:'助動詞',by:'動かす人',subj:'主役',freq:'頻度'};
const colors={S:'blue',V:'red',C:'green',O:'green',R:'green'};
const capital=s=>s.replace(/^./,v=>v.toUpperCase());

// Keep the actual word order, including questions. A button's editing target
// and the part it represents can differ (e.g. "Does" and the main verb).
export function ribbon(panel,{role,d,m,ready,select,guard,page='',ask='',prefix='',route='',openModal,onVerb}){
 const line=document.createElement('div');
 line.className='pic-line';line.setAttribute('role','group');
 line.setAttribute('aria-label','英文とことばの役割');panel.append(line);
 const parts=d?.model.parts||[],main=parts.filter(p=>p.cl==='m');
 const current=page==='modal'?'modal':page==='aux'?'aux':page==='question'?'question':role;
 panel.dataset.step=current;
 const ing=role==='V'&&prefix==='ing';
 const key=m.passive&&role==='O'?'subj':m.passive&&role==='S'?'by':slotKey[role];
 const target=main.find(p=>p.role===key)||
   main.find(p=>role==='S'&&m.q?.wh==='subj'&&p.role==='wh'||
     role==='V'&&m.pred?.k==='s'&&p.role==='qaux');
 let active;
 function chip(id,title,en,key,now=false,fn){
   const b=document.createElement('button');
   b.type='button';b.dataset.role=id;
   b.className='pic-word '+(colors[id]||'gold')+(key?'':' blank');
   b.setAttribute('aria-pressed',String(now));
   if(now){active=b;b.setAttribute('aria-current','step')}
   if(key)b.dataset.labKey=key;
   const label=document.createElement('small'),word=document.createElement('b');
   label.textContent=title;word.textContent=en;
   b.append(label,word);line.append(b);
   b.onclick=guard(fn||(()=>select(id)));
   return b;
 }
 if(ask&&!m.subj)chip('S','疑問詞',ask,'question');
 if(prefix&&!m.subj&&!m.pred)chip('V','問いかけ',ask?prefix:capital(prefix),'question-aux',false,()=>select('S'));
 parts.forEach((p,i)=>{
   const id=p.role==='wh'?'S':p.role==='subj'&&m.passive?'O':slotRole[p.role]||'more';
   let en=i?p.en:capital(p.en);
   if(!route&&ready&&i===parts.length-1&&!/[.!?]$/.test(en))en+=m.q?'?':'.';
   const name=extras[p.role]||(id==='more'?labParts.roles[p.role] || labels.more:labels[id]);
   const aux=!!m.modal&&(p.role==='aux'||p.role==='qaux')&&p.cl==='m';
   const b=chip(id,aux?'助動詞':name,en,p.key,
     current==='modal'?aux:p===target&&!route&&!ing&&current===role&&!SB.pend,
     aux&&role==='V'?openModal:null);
   if(p.role==='verb'&&p.cl==='m')onVerb?.(line,b);
 });
 if(SB.pend)chip('V','助動詞',MD(SB.pend).en);
 if(route)chip('P','経路',route);
 if(current==='modal'){
   if(!active)chip('V','助動詞','どんな気持ち？',null,true,openModal);
 }else if(current==='aux')chip('V','問いかけ','have / be / do',null,true,()=>{});
 else if(current==='question')chip('S','疑問詞','何を聞く？',null,true,()=>{});
 else if(ing)chip('V','進行中の動き','…ing',null,true);
 else if(role!=='more'&&!active)
   chip(role,route?'基準':labels[role],route?'何を基準に？':prompts[role]||roleName[role],null,true,()=>select(role));
 const focus=active||line.lastElementChild;
 if(focus&&line.scrollWidth>line.clientWidth){
   const bounds=line.getBoundingClientRect(),box=focus.getBoundingClientRect();
   line.scrollLeft=Math.max(0,box.right-bounds.right+5);
 }
 return line;
}
