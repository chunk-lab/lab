// Both players walk the same list and the same motion intervals. Only the
// narration, emphasis and length of a stop differ between the two modes.
import {spokenPair} from './orderText.js';
import {rig} from './rig.js';
import {SET,save} from '../common.js';
import './playback.css';

const speeds=[.5,.75,1,1.25,1.5,1.75,2];
export function orderSpeed(){
 const n=Number(SET()?.orderSpeed);
 return speeds.includes(n)?n:1;
}
export function speedPicker(){
 const control=document.createElement('select');
 control.className='lab-speed';
 control.setAttribute('aria-label','語順再生の速さ');
 for(const scale of speeds)control.add(new Option(scale+'×',String(scale)));
 control.value=String(orderSpeed());
 control.onchange=()=>{
   const next=Number(control.value);
   if(!speeds.includes(next))return;
   SET().orderSpeed=next;save();
 };
 return control;
}
function seconds(ev,long,speechRate){
 // This minimum also protects short words (to, if, a) in a long sequence.
 const words=ev.en.trim().split(/\s+/).length;
 const reading=.10+words*.194+ev.en.length*.026;
 const link=/^(to|that|if|cj|prep)$/.test(ev.role)||/\bto\b/i.test(ev.en);
 const minimum=link?.44:long?.265:.355;
 const motion=(ev.to-ev.from)*ev.actionTime;
 return Math.max(minimum,reading/speechRate,Math.min(long?.53:.84,motion*.54/speechRate));
}
export function planPlayback(model,quick,speechRate=1){
 const steps=model.parts.filter(p=>model.scenes[p.cl]).map((p,i)=>({
   ...p,pair:spokenPair(p,model.scenes[p.cl],i)
 }));
 const seen=new Set();
 for(const step of steps){
   seen.add(step.key);
   step.hidden=new Set(model.scenes[step.cl].tokens.filter(t=>!seen.has(t.key)).map(t=>t.role));
 }
 for(const m of Object.values(model.scenes)){
   const group=steps.filter(ev=>ev.cl===m.key);
   const start=Math.max(0,group.findIndex(ev=>ev.role==='verb'));
   const span=group.length-start;
   const duration=(m.rig?rig.seconds[m.verb]||1.6:1.7)/m.rate;
   const pair=m.cast.length>1&&m.item==='ball'&&!m.neg&&!m.future;
   const ready=m.verb==='kick'?(pair?.215:.49):m.verb==='give'?.42:0;
   let last=0;
   group.forEach((ev,i)=>{
     ev.from=last;
     const f=(i-start+1)/span;
     ev.to=last=i<start?0:f===1?1:ready?ready+(1-ready)*(i-start)/(span-1):f;
     ev.actionTime=duration;
     ev.duration=quick?seconds(ev,steps.length>6,speechRate):Math.max(ev.pair.seconds,(ev.to-ev.from)*duration);
   });
 }
 return steps;
}

// Keep the real editable, colour-coded sentence on screen for a fluent
// reading. Feedback disappears without changing any edit or translation.
export function createTrail(){
 let panel,active,footer,nodes=[];
 function clear(){
   if(!panel)return;
   panel.classList.remove('reading-through');
   for(const n of nodes)n.classList.remove('read-now','read-next');
   if(footer){footer.removeAttribute('data-order-step');footer.style.removeProperty('--order-color')}
   panel=active=footer=null;nodes=[];
 }
 function show(root,finished,part,i,count){
   if(!part){clear();return}
   if(active===part&&panel?.isConnected&&nodes[0]?.isConnected)return;
   if(!panel?.isConnected||!nodes[0]?.isConnected){
     clear();panel=root?.querySelector(finished?'.finscroll':'.pic-line');
     if(!panel)return;
     panel.classList.add('reading-through');
     nodes=Array.from(panel.querySelectorAll('[data-lab-key]'));
     footer=root.querySelector(finished?'.lab-meaning':'.player-translation');
   }
   active=part;
   const index=nodes.findIndex(n=>n.dataset.labKey===part.key);
   nodes.forEach((node,k)=>{
     node.classList.toggle('read-now',index===k);
     node.classList.toggle('read-next',index!==-1&&k>index);
   });
   if(footer){
     footer.dataset.orderStep=part.pair.name+'\n'+(i+1)+' / '+count;
     footer.style.setProperty('--order-color',part.pair.color);
   }
 }
 return {clear,show};
}

// A finished multi-clause sentence should leave both events visible.
// Repaint native scenes at the new size and retain each clause's tap targets.
export function closingScenes(steps){
 const result=[],seen=new Set();
 for(const p of steps){
   if(seen.has(p.cl))continue;
   seen.add(p.cl);
   const link=['to','that','cj','if','wh'].includes(p.role)?p.en:'';
   result.push({cl:p.cl,link,role:p.role});
 }
 return result.length>1?result:null;
}
export function overview(g,w,h,rows,model,hits,draw,hasTimeBar){
 const stack=h>w*.7,space=(stack?h:w)/rows.length;
 const scale=stack?1:Math.min(1,(space-8)/288);
 const width=(stack?w:space-8)/scale,height=(stack?space-12:h)/scale;
 g.save();
 g.fillStyle='#fff7e9';g.fillRect(0,0,w,h);
 rows.forEach(({cl},i)=>{
   const part=model.scenes[cl],targets=[];
   const x=stack?0:i*space+4,y=stack?i*space+6:0;
   g.save();g.translate(x,y);g.scale(scale,scale);
   g.beginPath();g.rect(0,0,width,height);g.clip();
   draw(g,width,height,{...part,focus:'verb'},1,1,{full:true,hits:targets,hasTimeBar:hasTimeBar||i!==rows.length-1});
   g.restore();
   for(const p of targets)hits.push({role:p.role,cl,x:x+p.x*scale,y:y+p.y*scale,a:Math.max(14,p.a*scale),b:Math.max(14,p.b*scale)});
 });
 for(let i=1;i<rows.length;i++){
   const link=rows[i].link||(i===1&&rows[0].link)||'';
   const x=stack?w*.5:space*i,y=stack?space*i:h*.5;
   const back=/^(because|since|after)$/i.test(link);
   const arrow=stack?(back?'↑':'↓'):(back?'←':'→');
   const text=link?link+'  '+arrow:arrow;
   g.font='bold 14px system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';
   const half=Math.min(w*.24,g.measureText(text).width*.5+10);
   g.beginPath();g.moveTo(x-half+11,y);g.lineTo(x+half-11,y);
   g.lineCap='round';g.strokeStyle='#086d68';g.lineWidth=22;g.stroke();
   g.fillStyle='#fff';g.fillText(text,x,y,2*half-10);
   const source=rows[i].link?rows[i]:rows[0];
   if(link)hits.push({role:source.role,cl:source.cl,x,y,a:half,b:14});
 }
 g.restore();
}
