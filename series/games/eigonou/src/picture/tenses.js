import {allowedTenses} from '../engine.js';
import {labParts} from './meaning.js';

// The anchor positions match TLX in the finished sentence editor. Swiping the
// row changes the group of forms, never the sentence until a stop is tapped.
const groups=[
  ['past','pres','fut'],['pastprog','prog','futprog'],
  ['pastperf','perf','futperf'],['pastperfprog','perfprog','futperfprog']
];
export function timeBar(parent,m,choose){
  const available=allowedTenses(m,{kind:'main'});
  const pages=groups.filter((row,i)=>!i||row.includes(m.tense)||m.pred&&row.some(k=>available.includes(k)));
  const bar=document.createElement('div'),rail=document.createElement('div');
  bar.className='lab-timebar';
  rail.className='pic-times';rail.setAttribute('role','group');
  rail.setAttribute('aria-label','時制　横にスライドで進行形・完了形');
  parent.append(bar);bar.append(rail);
  const button=(host,title,click)=>{
    const b=document.createElement('button');b.type='button';b.textContent=title;
    b.onclick=click;host.append(b);return b;
  };
  for(const row of pages){
    const lane=document.createElement('div');lane.className='lab-stops';rail.append(lane);
    row.forEach((key,i)=>{
      const b=button(lane,labParts.timeLabels[key],()=>choose(key));
      b.dataset.tense=key;b.dataset.period=['past','pres','fut'][i];
      b.setAttribute('aria-pressed',String(key===m.tense));
      b.disabled=!available.includes(key)||(!m.pred&&row!==groups[0]);
    });
  }
  if(pages.length<2)return;
  const index=()=>Math.round(rail.scrollLeft/(rail.clientWidth||1));
  function move(n){rail.scrollLeft=rail.clientWidth*n}
  const prev=button(bar,'‹',()=>move(index()-1)),next=button(bar,'›',()=>move(index()+1));
  prev.setAttribute('aria-label','前の時制グループ');next.setAttribute('aria-label','次の時制グループ');
  const sync=()=>{prev.disabled=index()===0;next.disabled=index()===pages.length-1};
  rail.onscroll=sync;
  move(Math.max(0,pages.findIndex(row=>row.includes(m.tense))));sync();
}
