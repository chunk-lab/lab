// The same word list as 単語ダッシュ. Keep grade choices independent of kart AI.
import {SW} from '../stream_words.js';
import {randomSource} from './tracks.js';
export const bands=['自動','基本','標準','発展'];
export const posNames={n:'名詞',v:'動詞',a:'形容詞',r:'副詞',ph:'熟語',pp:'前置詞',cj:'接続詞',pn:'代名詞',ij:'感動詞'};
export const bank=[];
const grades=[[],[],[],[]],groups=new Map(),meanings=new Map(),cards=new Map();
const gradeOf=n=>[1,2,3].includes(+n)?+n:2;
const add=(map,k,q)=>{if(!map.has(k))map.set(k,[]);map.get(k).push(q);};
const compact=s=>s.replace(/[~〜～\s]/g,'').replace(/^(を|に|が)/,'');
for(const grade of [1,2,3]){
 for(const [phrase,pos,gloss] of SW[grade]){
  const parts=gloss.split(/[、,・]/).map(x=>x.trim()).filter(Boolean);
  const key=grade+'/'+phrase+'/'+pos;
  const q={id:5000+bank.length,word:true,phrase,pos,ja:parts[0],grade,key,gloss};
  bank.push(q);cards.set(key,q);grades[grade].push(q);
  add(groups,grade+pos,q);add(groups,pos,q);
  for(const s of parts)add(meanings,phrase,compact(s));
 }
}
// Avoid alternative translations, including senses listed at other levels.
// Small parts of speech can borrow distractors of the same POS across levels.
const families=[['hi','hello'],['bye','goodbye'],['wow','oh'],['big','large'],['begin','start'],['end','finish'],['fast','quick'],['near','close'],['right','correct'],['speak','talk'],['small','little'],['buy','purchase'],['say','tell']];
function overlap(a,b){
 if(a.phrase===b.phrase||families.some(x=>x.includes(a.phrase)&&x.includes(b.phrase)))return true;
 const other=meanings.get(b.phrase);
 for(const s of meanings.get(a.phrase))for(const v of other){
  if(s===v||(s.length>1&&v.length>1&&(s.includes(v)||v.includes(s))))return true;
 }
 return false;
}
function choose(list,rand,ok){
 const from=Math.floor(rand()*list.length);
 for(let i=0;i<list.length;i++){
  const item=list[(from+i)%list.length];
  if(ok(item))return item;
 }
}
function options(q,rand){
 const out=[q],valid=w=>!out.some(other=>overlap(w,other));
 while(out.length<4){
  const w=choose(groups.get(q.grade+q.pos),rand,valid)||choose(groups.get(q.pos),rand,valid);
  if(!w)throw Error('Insufficient word choices for '+q.key);
  out.push(w);
 }
 for(let j=3;j>0;j--){const k=Math.floor(rand()*(j+1));[out[j],out[k]]=[out[k],out[j]];}
 return out.map(w=>w.id);
}
const trimList=(xs,k)=>Array.isArray(xs)?xs.filter(v=>typeof v==='string').slice(-k):[];
export function notebookWord(n,keys){
 const latest=cards.get(keys[n.phrase]);
 return latest?.phrase===n.phrase?latest:n;
}
export function wordProgress(saved,initial){
 const v=saved||{};
 return {mode:[1,2,3].includes(v.mode)?v.mode:0,grade:gradeOf(v.grade??initial),
  missed:trimList(v.missed,60).filter(k=>cards.has(k)),recent:trimList(v.recent,100),
  scores:Array.isArray(v.scores)?v.scores.filter(x=>x===0||x===1).slice(-19):[]};
}
export function wordPlan(p,shared=false){
 const grade=p.mode||p.grade;
 // A shared race uses only the room's common grade and seed.
 return {grade,auto:!p.mode&&!shared,missed:shared?[]:p.missed.slice(),recent:shared?[]:p.recent.slice()};
}
export function remember(p,n,correct){
 p.missed=p.missed.filter(k=>k!==n.key);
 if(!correct)p.missed.push(n.key);
 p.missed=p.missed.slice(-60);
 p.recent=[...p.recent.filter(x=>x!==n.phrase),n.phrase].slice(-100);
 if(p.mode)return;
 p.scores.push(+correct);
 if(p.scores.length===20){
  const count=p.scores.reduce((a,b)=>a+b,0);
  p.grade=Math.max(1,Math.min(3,p.grade+(count>=18?1:count<=10?-1:0)));
  p.scores=[];
 }
}
export function fuelQuestions(seed,laps,plan={}){
 const rand=randomSource(seed^0x7e581103),grade=gradeOf(plan.grade);
 const seen=new Set(plan.recent||[]),used=new Set();
 const due=(plan.missed||[]).map(k=>cards.get(k)).filter(n=>n&&(n.grade===grade||plan.auto&&Math.abs(n.grade-grade)<=1));
 // Reserve review targets before drawing fresh words for either pit.
 const review=Array.from({length:laps},()=>{
  const q=due.find(w=>!used.has(w.phrase));
  if(q)used.add(q.phrase);
  return q;
 });
 const draw=level=>{
  const choices=grades[level];
  const q=choose(choices,rand,w=>!used.has(w.phrase)&&!seen.has(w.phrase))||choose(choices,rand,w=>!used.has(w.phrase));
  used.add(q.phrase);return q;
 };
 return review.map(revisit=>{
  const set=[draw(grade),draw(grade),draw(grade),revisit||draw(grade),draw(plan.auto?Math.min(3,grade+1):grade)];
  return set.map(q=>({id:q.id,options:options(q,rand),review:q===revisit}));
 });
}
