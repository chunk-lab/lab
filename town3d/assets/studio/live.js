// The show owns the edits. A dictionary entry is a portable snapshot, never a reference to a show.
import {all,lower} from './parts.js';
import {finish,contains,posePoint,pointsFor,movePoint} from './lanes.js';
import {hold} from './performance.js';

const round=t=>Math.round(t*1000)/1000;
export function direct(book,song){
  return (book.keys??={})[song]??={tracks:{}};
}
export function resume(s){
  if(s.mode==='live')return;
  // Keep old detached drafts reachable, but never silently apply them to a show.
  const old=s.from,slot=old?.slot;
  if(old?.song)s.song=old.song;
  s.recovered??=[];
  const keep=(clip,name,type)=>{
    if(clip)s.recovered.push({name:name||type,clip,type});
  };
  if(s.motion&&(s.mode==='motion'||s.motion.source!=='stand'||s.motion.parts.length||s.motion.holds||s.motion.layers||Object.keys(s.motion.tracks).length))
    keep(s.motion,s.name,'動き');
  if(slot?.parent.mode==='motion')keep(slot.parent.motion,slot.parent.name,'動き');
  if(s.routine?.parts.length)keep(s.routine,s.routineName,'ルーチン');
  s.mode='live';
  for(const k of ['motion','routine','editId','from','loaded','name','routineId','routineName'])delete s[k];
}

// Source strips contain 8 beats, often multiple copies of one action.
// The turning leap is the SECOND jump. Side hops begin at ground contact.
const beats=[1,4,4,1,4,2,2,2,2,2,4,2,4,4,4,8,4,8,4,4,4,2,8,4,2,1,2,8,8,8,1,2,4,4,4,8,2,8,4,1,4];
export function cycle(step){
  return {beats:beats[step]??8,lead:step===16?4:step===21?1:0};
}
export function stepWindow(clip,a,stop,repeat=false,fit=false){
  const available=round(stop-a);
  if(available<.029||!(clip.duration>0))throw Error('ステップを置く時間を確保してください');
  const length=repeat||fit?available:Math.min(available,clip.duration);
  const count=repeat?Math.max(1,Math.round(length/clip.duration)):1;
  return {at:a,length,rate:count*clip.duration/length,count,once:!repeat};
}
export function clearKeys(keys,a,b,ids=all){
  if(!keys)return;
  if(keys.heightKeys&&all.every(id=>ids.includes(id))){
    const prev=keys.heightKeys.findLast(k=>k.at<a);
    if(prev&&(prev.end==null||prev.end>a))prev.end=a;
    keys.heightKeys=keys.heightKeys.filter(k=>k.at<a||k.at>=b);
  }
  for(const j of ids){
    const row=keys.holds?.[j];
    if(row){
      const prev=row.findLast(x=>x.at<a);
      // A step can temporarily interrupt a held lower-body pose.
      const resume=lower.includes(j)&&prev&&(prev.end==null||prev.end>b)&&!row.some(x=>x.at>=a&&x.at<=b)
        ?{...prev,at:b,thumb:undefined}:null;
      if(prev&&(prev.end==null||prev.end>a))prev.end=a;
      keys.holds[j]=row.filter(x=>x.at<a||x.at>=b);
      if(resume)keys.holds[j].splice(keys.holds[j].indexOf(prev)+1,0,resume);
    }
    const tr=keys.tracks[j];
    if(tr)keys.tracks[j]=tr.filter(([at])=>at<a||at>=b);
  }
  for(const k of ['passes','micKeys']){
    if(!keys[k]||!ids.includes(19)||!ids.includes(20))continue;
    const prev=keys[k].findLast(x=>x.at<a);
    if(prev&&(prev.end==null||prev.end>a))prev.end=a;
    keys[k]=keys[k].filter(x=>x.at<a||x.at>=b);
  }
}

// Edit a placed pose in place, rebuilding both transitions, or key only the touched joint.
// A correction on a step cannot pin a leg after landing.
export function writeJoint(book,song,at,j,value,limit,base,thumb){
  const layers=book.layers?.[song],keys=direct(book,song);
  const row=pointsFor(layers?.pose);
  const point=row.find(p=>p.point&&contains(p,at)&&p.ids.includes(j));
  const detail=Object.entries(layers||{}).find(([k,r])=>k!=='pose'&&k!=='step'&&r.some(p=>contains(p,at)&&p.ids.includes(j)));
  if(point&&!detail&&finish(point)-at>=.029&&!(keys.holds?.[j]||[]).some(k=>k.at<=at&&(k.end==null||at<k.end))){
    const pose=base.slice();
    pose.splice(j>=19?79:j*4,value.length,...value);
    const item={...point.item,sequence:[pose],thumb};
    layers.pose=posePoint(row,at,finish(point),{...point,item,label:'ポーズ'});
    return;
  }
  const placement=(detail?.[1]||layers?.[lower.includes(j)?'step':'pose'])?.find(p=>contains(p,at)&&p.ids.includes(j));
  const next=layers?.[lower.includes(j)?'step':'pose']?.find(p=>p.at>at&&p.ids.includes(j));
  const end=Math.min(limit>at?limit:Infinity,placement?finish(placement):Infinity,next?.at??Infinity);
  hold(keys,j,at,value,Number.isFinite(end)?end:null);
  if(placement&&lower.includes(j))keys.holds[j].find(k=>k.at===at).stepStart=placement.at;
}

// Store a single resolved, actor-relative pose per time. Do not carry over a source
// clip's tracks, marks, loop clock, step or fades when constructing a new segment.
function bodyEntry(pose,label,thumb,ids,order){
  return {body:true,order,ids:[...ids],label,point:true,fadeIn:false,fadeOut:false,
    item:{source:'combo',parts:[],tracks:{},sequence:[pose.slice()],step:-1,thumb}};
}
export function nextOrder(layers){
  let n=0;
  for(const row of Object.values(layers||{}))for(const p of row)n=Math.max(n,p.order||0);
  return n+1;
}
// Older drafts may place A and C in different lanes (joint holds and gallery
// poses). Resolve the neighbours against the untouched clip before writing B.
export function bodyEdit(c,at,sample,{pose,to,label='姿勢',thumb,ids=all,limit,ground}={}){
  let row=pointsFor(c.layers?.pose);
  const manual=Object.values(c.holds||{}).flat().filter(k=>!k.explicit);
  const times=[...new Set([...row.filter(p=>p.point).map(p=>p.at),...manual.map(k=>k.at)])].sort((a,b)=>a-b);
  const prev=times.findLast(x=>x<at),next=times.find(x=>x>at);
  const moving=pose==null;
  if(moving&&to!=null&&(to<0||to>=c.duration||to<=prev||to>=next))throw Error('前後の点の間を選んでください');
  const changed=new Set(),rev=nextOrder(c.layers);
  for(const x of [prev,at,next]){
    if(x==null)continue;
    const old=row.find(p=>p.at===x&&p.point);
    const keys=manual.filter(k=>k.at===x);
    if(!old&&!keys.length)continue;
    // A newer step or part can change the actual endpoint since it was saved.
    if(old?.body&&!keys.length&&!Object.values(c.layers).some(r=>
      r.some(p=>(p.order||0)>(old.order||0)&&contains(p,x))))continue;
    const end=old?finish(old):Math.min(c.duration,row.find(p=>p.at>x)?.at??Infinity,
      times.find(t=>t>x)??Infinity,...keys.map(k=>k.end??Infinity));
    if(end<=x)continue;
    const value=sample(x);
    const entry=bodyEntry(value,old?.label||'姿勢',old?.item.thumb??keys.find(k=>k.thumb)?.thumb,old?.body?old.ids:all,old?.order||0);
    if(old?.ground)entry.ground=old.ground;
    row=posePoint(row,x,end,entry);
    if(keys.length)changed.add(x);
  }
  const holds=changed.size?Object.fromEntries(Object.entries(c.holds).map(([id,r])=>
    [id,r.filter(k=>k.explicit||!changed.has(k.at))])):c.holds;
  if(moving)row=movePoint(row,at,to);
  else{
    const here=row.find(p=>p.point&&contains(p,at));
    const end=Math.min(limit>at?limit:Infinity,here?finish(here):Infinity,
      row.find(p=>p.at>at)?.at??c.duration);
    if(end<=at)throw Error('曲の終わりより前に点を置いてください');
    const entry=bodyEntry(pose,label,thumb,ids,rev);
    const mode=ground??here?.ground;
    if(mode)entry.ground=mode;
    row=posePoint(row,at,end,entry);
  }
  const x=moving?(to??at):at;
  row=row.map(p=>p.body&&(p.at===x||finish(p)===x||moving&&to==null&&p.at===prev)?{...p,order:rev}:p);
  return {row,holds};
}
