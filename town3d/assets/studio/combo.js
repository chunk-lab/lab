// エディターと事前書き出しで同じ補間を使う。町本体では実行しない。
import {hands,easeHands} from './hands.js';
export function mixer(T,poses,steps){
  const qa=new T.Quaternion(),qb=new T.Quaternion();
  const ease=u=>u*u*(3-2*u);
  const pose=i=>typeof i==='number'?Array.from(poses.subarray(i*80,i*80+80)):i.slice();
  const wrap=x=>Math.atan2(Math.sin(x),Math.cos(x));
  function blend(a,b,t){
    const out=a.slice();
    for(let j=0;j<72;j+=4)qa.fromArray(a,j).slerp(qb.fromArray(b,j),t).normalize().toArray(out,j);
    for(let j=72;j<78;j++)out[j]+=t*(b[j]-a[j]);
    out[78]+=wrap(b[78]-a[78])*t;out[79]=easeHands(a[79],b[79],t);
    return out;
  }
  function join(a,b,t){
    if(hands(a[79]).swap!==hands(b[79]).swap){
      const mid=pose(90),lower=blend(a,b,t);
      for(let i=48;i<79;i++)mid[i]=lower[i];
      mid[79]=t<.5?a[79]:b[79];
      return t<.5?blend(a,mid,ease(t*2)):blend(mid,b,ease(2*t-1));
    }
    return blend(a,b,ease(t));
  }
  function sample(c,beat){
    const {sequence,step}=c,spacing=c.spacing||2;
    const i=Math.min(sequence.length-1,Math.floor(beat/spacing));
    const a=pose(sequence[i]),next=sequence[i+1]??(c.loopPoses&&sequence.length>1?sequence[0]:null);
    const transition=Math.min(.94,spacing*.83),u=1-((i+1)*spacing-beat)/transition;
    let out=next==null||u<=0?a:join(a,pose(next),Math.min(u,1));
    if(step<0)return out;
    const phase=((beat+(c.lead||0))%8)*12,k=Math.floor(phase);
    const frame=n=>Array.from(steps.subarray((96*step+n)*80,(96*step+n+1)*80));
    const lower=blend(frame(k),frame((k+1)%96),phase-k);
    for(let j=0;j<72;j++)if(j<4||j>=48)out[j]=lower[j];
    for(let j=72;j<=77;j++)out[j]=lower[j];
    out[78]+=lower[78];
    // 肩と首が同時に固定されないよう、踏み込みの半拍後に上体を返す。
    const phaseRad=Math.PI*beat;
    qa.set(Math.sin(2*phaseRad-.6)*.019,Math.sin(phaseRad)*.046,Math.cos(phaseRad/2)*.035,1).normalize();
    qb.fromArray(out,8).multiply(qa).normalize().toArray(out,8);
    qa.set(Math.cos(2*phaseRad)*.021,0,Math.sin(phaseRad/2)*.028,1).normalize();
    qb.fromArray(out,20).multiply(qa).normalize().toArray(out,20);
    return out;
  }
  function decorate(out,c,u){
    for(const effect of c.stack||[]){
      if(u<effect.start)continue;
      const x=Math.min(1,(u-effect.start)*effect.speed/(1-effect.start));
      const phase=x*effect.repeat;
      const sign=effect.reverse?-1:1,amount=effect.amount;
      const wave=Math.sin(2*Math.PI*phase),lift=Math.sin(Math.PI*phase)**2;
      switch(effect.kind){
        case 'spin':case 'half':
          out[78]+=sign*amount*(effect.kind==='spin'?2:1)*Math.PI*(Math.floor(phase)+ease(phase%1));break;
        case 'sway':case 'circle':{
          const k=effect.kind==='sway'?36:38;
          const z=(phase%1)*(k===36?2:4);
          const src=sample({sequence:[92],step:k},z);
          const ref=sample({sequence:[92],step:k},0);
          const diff=new T.Quaternion().fromArray(ref).invert().multiply(new T.Quaternion().fromArray(src));
          if(sign<0)diff.invert();
          qa.fromArray(out).multiply(qb.identity().slerp(diff,amount)).normalize().toArray(out);
          out[73]+=sign*amount*(src[73]-ref[73]);
          if(k===38)out[77]+=amount*(src[77]-ref[77]);
          break;
        }
        case 'hop':out[76]+=.32*lift*amount;break;
        case 'side':out[75]+=sign*.68*wave*amount;break;
        case 'forward':out[77]+=sign*.48*lift*amount;break;
        case 'orbit':out[75]+=sign*.6*wave*amount;out[77]+=.55*lift*amount;break;
        case 'bend':{
          const crouch=sample({sequence:[92],step:33},2);
          const p=blend(out,crouch,Math.min(1,lift*amount));
          for(let i=48;i<75;i++)out[i]=p[i];
          break;
        }
      }
    }
    const marks=c.marks;
    if(marks?.length){
      const i=marks.findLastIndex(m=>m.at<=u);
      if(i>=0){
        const a=marks[i],b=marks[i+1];
        const progress=b?Math.max(0,1-(b.at-u)/Math.min(.16,(b.at-a.at)*.65)):0;
        const upper=b&&progress>0?join(pose(a.p),pose(b.p),progress):pose(a.p);
        for(let j=4;j<48;j++)out[j]=upper[j];
        out[79]=upper[79];
      }
    }
    return out;
  }
  return {sample,pose,join,blend,decorate};
}
