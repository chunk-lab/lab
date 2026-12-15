// Coordinates are seconds on the containing clip. Each lane owns its cuts and source offsets.
import {subsets} from './parts.js';
export const laneNames={all:'全体',pose:'ポーズ',step:'ステップ',part:'部位'};
export const partNames=['両腕','右腕','左腕','両脚','右脚','左脚','手のみ','右手','左手','首','胴体','腰','上半身','下半身'];
export const laneIds=k=>subsets[k==='pose'?'上半身':k==='step'?'下半身':k]||[];
const round=x=>Math.round(x*1000)/1000;
export const finish=p=>round(p.at+p.length);
export const contains=(p,t)=>p.at<=t&&t<finish(p);
export const allEntries=layers=>Object.values(layers||{}).flat();
export function replaceSpan(row=[],a,b,entry){
  a=round(a);b=round(b);
  if(!Number.isFinite(a+b)||a<0||b-a<.029)throw Error('始点と終点を確認してください');
  const next=[];
  for(const p of row){
    const z=finish(p);
    if(z<=a||p.at>=b){next.push(p);continue;}
    if(p.at<a)next.push({...p,length:round(a-p.at),fadeOut:false});
    if(z>b)next.push({...p,at:b,length:round(z-b),in:(p.in||0)+(b-p.at)*(p.rate||1),fadeIn:false});
  }
  if(entry)next.push({...entry,at:a,length:round(b-a)});
  return next.sort((p,q)=>p.at-q.at);
}
export function clearSpan(layers,a,b){
  if(b-a<.029)return;
  for(const k of Object.keys(layers||{}))layers[k]=replaceSpan(layers[k],a,b);
}
export function splitLane(row,t){
  const p=row?.find(q=>contains(q,t));
  if(!p||t-p.at<.04||finish(p)-t<.04)throw Error('追加した区間の途中で分割してください');
  return replaceSpan(row,t,finish(p),{...p,in:(p.in||0)+(t-p.at)*(p.rate||1),fadeIn:false});
}
// Keep the same fractional beat when the cursor is between two beat lines.
export function advanceBeats(edges,t,count){
  if(!edges.length)return Infinity;
  const i=edges.findLastIndex(x=>x<=t+.0001);
  if(i<0||i+count>=edges.length)return Infinity;
  const u=Math.max(0,(t-edges[i])/((edges[i+1]??t+1)-edges[i]||1));
  const j=i+count;
  return round(edges[j]+u*((edges[j+1]??(edges[j]+edges[j]-edges[j-1]))-edges[j]));
}
export function spanAt(t,lo,hi,duration,stops,beats,count){
  const a=round(lo||hi!=null?lo:t);
  const next=stops.find(v=>v>a+.029)??duration;
  const b=hi??(lo?duration:count?advanceBeats(beats,a,count):next);
  return [a,round(Math.min(duration,b))];
}
export function windowFor(mode,from,song,duration){
  if(mode==='live')return {song,offset:0,scale:1};
  if(mode==='motion'&&from?.song&&from.b>from.a&&duration>0)
    return {song:from.song,offset:from.a,scale:(from.b-from.a)/duration};
  return null;
}
export const toSong=(w,t)=>w?w.offset+t*w.scale:t;
export const toClip=(w,t)=>w?(t-w.offset)/w.scale:t;
// Crop without restarting a gesture or introducing another transition at a cut.
export function sliceRows(layers,a,b){
  const out={};
  for(const [key,row] of Object.entries(layers||{})){
    const clips=[];
    for(const p of row){
      const x=Math.max(a,p.at),z=Math.min(b,finish(p));
      if(z-x<.0005)continue;
      clips.push({...structuredClone(p),at:round(x-a),length:round(z-x),
        in:(p.in||0)+(x-p.at)*(p.rate||1),
        fadeIn:x>p.at?false:p.fadeIn,fadeOut:z<finish(p)?false:p.fadeOut});
    }
    if(clips.length)out[key]=clips;
  }
  return out;
}
export function writeRows(target,rows,a,b){
  clearSpan(target,a,b);
  for(const [key,clips] of Object.entries(rows||{})){
    target[key]=[...target[key]||[],...clips.map(p=>({...structuredClone(p),at:round(p.at+a)}))].sort((x,y)=>x.at-y.at);
  }
}

// An unbounded pose ends at the next point. Rebuild only the two intervals touching the edit.
export function posePoint(row,a,b,entry){
  const next=replaceSpan(row,a,b,{...entry,point:true,fadeIn:false,fadeOut:false});
  return next.map((p,i)=>{
    if(!p.point||p.at!==a&&finish(p)!==a)return p;
    const after=next[i+1],item=p.item;
    const marks=[{at:0,p:item.sequence[0]}];
    if(after?.point&&finish(p)===after.at)marks.push({at:1,p:after.item.sequence[0]});
    return {...p,in:0,rate:1,item:{...item,duration:p.length,marks}};
  });
}

// Expose older multi-pose step annotations on the same time axis, without rewriting saved drafts.
export function pointsFor(row=[]){
  if(!row.some(p=>p.stamped))return row;
  return row.flatMap(p=>{
    if(!p.stamped||!p.item.marks?.length)return [p];
    const at=m=>round(p.at+(m.at*p.item.duration-(p.in||0))/(p.rate||1));
    const marks=p.item.marks.filter(m=>at(m)>=p.at-.001&&at(m)<finish(p)-.001);
    if(!marks.length)return [p];
    let points=at(marks[0])>p.at+.001?[{...p,length:round(at(marks[0])-p.at)}]:[];
    for(const m of marks){
      const a=Math.max(p.at,at(m));
      if(finish(p)-a<.029)continue;
      const item={...p.item,sequence:[m.p],titles:[m.name],loopPoses:false};
      points=posePoint(points,a,finish(p),{item,label:m.name,ids:p.ids});
    }
    return points;
  });
}
export function movePoint(row,time,to){
  const i=row.findIndex(p=>p.point&&p.at===time);
  if(i<0)throw Error('ポーズの点を選び直してください');
  const p=row[i],prev=row[i-1],b=finish(p);
  const join=prev?.point&&finish(prev)===time;
  const first=join?round(prev.at+.03):prev?finish(prev):0;
  if(to!=null&&(to<first||to>b-.029))throw Error('前後の点と重ならない時刻を選んでください');
  const rest=row.filter(q=>q!==p);
  if(join)rest[i-1]={...prev,length:round((to??b)-prev.at)};
  if(to==null)return join?posePoint(rest,prev.at,b,prev):rest;
  return posePoint(rest,round(to),b,p);
}
