import {pendingFrame,frameOf} from './frames.js';
import {isWheelModal} from './modalWheel.js';
import {slotRole,slotKey,roleName} from './choices.js';
import {labParts} from './meaning.js';
import {SB,FRAME_SET} from '../slot.js';
import {MD} from '../engine.js';
import {inkDraft,inkWord} from './ink.js';

const labels={S:'主役',V:'動き・状態',C:'ようす',O:'対象',R:'相手',P:'場所・経路',T:'時間',M:'様子',L:'はじめに',more:'つづき'};
const prompts={S:'だれ・なに？',V:'どうする？',C:'どんな？',R:'誰に？',O:'何を？'};
const extras={prep:'関係・方向',wh:'疑問詞',qaux:'問いかけ',neg:'否定',aux:'助動詞',by:'動かす人',subj:'主役'};
const continuations={than:'比べる相手',mthan:'比べる相手',scope:'比べる範囲',sobj:'状態の対象',with:'だれと',freq:'頻度',manner:'やり方',lead:'はじめに',time:'時間',place:'場所・経路',state:'ようす'};
const capital=s=>s.replace(/^./,v=>v.toUpperCase());

// Keep the actual word order, including questions. A button's editing target
// and the part it represents can differ (e.g. "Does" and the main verb).
export function ribbon(panel,{role,d,m,ready,select,guard,clause='m',page='',ask='',prefix='',route='',openModal,onVerb,onPart}){
 const line=document.createElement('div');
 line.className='pic-line';line.setAttribute('role','group');
 line.setAttribute('aria-label','英文とことばの役割');panel.append(line);
 const parts=d?.model.parts||[],main=parts.filter(p=>p.cl===clause);
 const changed=inkDraft(panel,parts,ready);
 const current=page==='modal'?'modal':page==='aux'?'aux':page==='question'?'question':role;
 panel.dataset.step=current;
 const ing=role==='V'&&prefix==='ing';
 const key=m.passive&&role==='O'?'subj':m.passive&&role==='S'?'by':slotKey[role];
 const target=main.find(p=>p.role===key)||
   main.find(p=>role==='S'&&m.q?.wh==='subj'&&p.role==='wh'||
     role==='V'&&m.pred?.k==='s'&&p.role==='qaux');
 let active,updated;
 function chip(id,title,en,key,now=false,fn){
   const b=document.createElement('button');
   b.type='button';b.dataset.role=id;
   b.className='pic-word'+(key?'':' blank');
   b.setAttribute('aria-pressed',String(now));
   if(now){b.dataset.prompt=prompts[id]||roleName[id]||'';active=b;b.setAttribute('aria-current','step')}
   if(key)b.dataset.labKey=key;
   const label=document.createElement('small'),word=document.createElement('b');
   label.textContent=title;word.textContent=en;
   b.append(label,word);line.append(b);
   b.onclick=guard(fn||(()=>select(id)));
   return b;
 }
 if(ask&&!m.subj)chip('S','疑問詞',ask,'question');
 if(pendingFrame(prefix)&&!m.subj&&!m.pred){
   chip('V','慣用句で質問',MD(pendingFrame(prefix)).en,'question-aux',false,()=>select('S'));
 }else if(prefix&&!m.subj&&!m.pred){
   const slot=chip('V',isWheelModal(prefix)?'助動詞':'問いかけ',ask?prefix:capital(prefix),'question-aux',false,()=>select('S'));
   if(isWheelModal(prefix))openModal?.(slot);
 }
 parts.forEach((p,i)=>{
   const id=p.role==='wh'?'S':p.role==='subj'&&m.passive?'O':slotRole[p.role]||'more';
   let en=i?p.en:capital(p.en);
   if(p.cl==='conj'&&m.subs?.conj?.front&&parts[i+1]?.cl==='m'&&!en.endsWith(','))en+=',';
   if(!route&&ready&&i===parts.length-1&&!/[.!?]$/.test(en))en+=m.q?'?':'.';
   const label=continuations[p.role];
   const name=p.role==='to'&&p.cl==='comp'?'これからの動き':label||extras[p.role]||(id==='more'?labParts.roles[p.role] || labels.more:labels[id]);
   const aux=!!m.modal&&(p.role==='aux'||p.role==='qaux')&&p.cl==='m';
   const questionLead=aux&&p.role==='qaux'&&frameOf(m)&&main.some(x=>x.role==='aux');
   const b=chip(id,questionLead?'問いかけ':aux?(frameOf(m)&&!isWheelModal(m.modal)?'慣用句':'助動詞'):name,en,p.key,
     current==='modal'?aux:p===target&&!route&&!ing&&current===role&&!SB.pend,
     onPart&&(p.cl!=='m'||label||aux&&FRAME_SET.has(m.modal))?()=>onPart(p):null);
   if(aux&&isWheelModal(m.modal))openModal?.(b);
   if(p.cl===clause)b.dataset.inClause='1';
   const hit=changed?.has(i);
   inkWord(b,p,hit);
   if(p.ja){
     const gloss=document.createElement('span');gloss.className='chunk-meaning';
     gloss.textContent=questionLead?'〜ですか？':p.ja;b.append(gloss);
   }
   if(hit)updated=b;
   if(p.role==='verb'&&p.cl==='m')onVerb?.(line,b);
 });
 if(SB.pend)chip('V','助動詞',MD(SB.pend).en);
 if(route)chip('P','経路',route);
 if(current==='modal'){
   if(!active)chip('V','助動詞','どんな気持ち？',null,true,openModal);
 }else if(current==='aux')chip('V','問いかけ','何から聞く？',null,true,()=>{});
 else if(current==='question')chip('S','疑問詞','何を聞く？',null,true,()=>{});
 else if(ing)chip('V','進行中の動き','…ing',null,true);
 else if(role!=='more'&&!active)
   chip(role,route?'基準':labels[role],route?'何を基準に？':prompts[role]||roleName[role],null,true,()=>select(role));
 const focus=active||(updated?.dataset.inClause&&updated)||line.querySelector('[data-lab-key="'+clause+'.verb"]')||line.lastElementChild;
 if(focus&&line.scrollWidth>line.clientWidth){
   const bounds=line.getBoundingClientRect(),box=focus.getBoundingClientRect();
   line.scrollLeft=Math.max(0,box.right-bounds.right+5);
 }
 return line;
}
