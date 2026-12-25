import {rig} from './rig.js';

// Split at the near rim so the existing ball can really go behind it.
function carton(g,x,y,size,front){
  g.save();g.translate(x,y);g.scale(size/100,size/100);
  function panel(fill,...p){
    g.beginPath();g.moveTo(p[0],p[1]);
    for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);
    g.closePath();g.fillStyle=fill;g.fill();
  }
  if(!front){
    panel('#743f23',-40,1,-16,-21,37,-17,17,26,-40,24);
    panel('#985526',-16,-21,37,-17,26,18,-16,18);
    panel('#d38a40',-16,-21,-14,-23,38,-19,37,-16);
    panel('#f4b65f',-40,1,-16,-21,-23,-24,-50,-4);
  }else{
    panel('#c07834',16,5,37,-17,37,20,16,41);
    panel('#ecab59',-40,1,16,5,16,41,-40,36);
    panel('#ffdfa0',-22,9,-14,10,-14,28,-18,26,-22,28);
    panel('#d79043',-40,4,16,7,11,21,-40,17);
    panel('#ffc778',-40,1,16,5,9,19,-47,15);
    panel('#ffcc7d',16,5,37,-17,50,-9,28,14);
  }
  g.restore();
}

// All coordinates, including drag and the returned hit centres, are CSS pixels.
export function travel(g,{x=0,y=0,w,h,tall=false,phase=1,prep='',target='',drag,neg,future}){
  const idle=prep==='idle', choose=prep==='choose', moving=!idle&&!choose;
  const box=/\bbox$/i.test(target), open=box&&['into','out of','in','inside'].includes(prep);
  const size=Math.min(w*(tall?.50:.40),h*.70), r=prep==='over'?Math.min(size*.14,h*.09):size*.165;
  const tx=x+w*.69,ty=y+h*.5, left=x+w*.52;
  const sx=x+w*.2, cy=ty+(open?size*.025:0);
  const orange='#d8591b', teal='#087f72';
  const hit=drag&&Math.abs(drag.x-tx)<=w*.17&&Math.abs(drag.y-ty)<=h*.26;
  const boundary=!!prep&&!idle;
  let a=sx,b=ty,c=tx,d=cy,arc=0;
  if(idle){a=c=x+w*.5}
  else if(!prep)c=x+w*.8;
  else if(prep==='into'||prep==='out of'){
    if(open){arc=.33*h;b=ty+.12*h}
    if(prep==='out of'){[a,b,c,d]=[c,d,a,b]}
  }
  else if(prep==='through'||prep==='across'||prep==='over'){
    a=x+.30*w;c=x+.93*w;
  }
  else if(prep==='to'||prep==='toward'||prep==='towards'||prep==='from'||prep==='at'){
    c=(box?tx-size*.39:left)-r;
    if(prep==='from')[a,c]=[c,a];
  }
  else if(prep==='on'||prep==='under'){
    a=c=tx;
    b=d=ty+(prep==='on'?-1:1)*(r+(box?size*.31:h*.26));
  }
  else if(prep==='in'||prep==='inside') {a=c;b=d}
  // Raise the ball before it reaches the first edge, and clear the far edge
  // before landing. "Over" should never look like "through".
  const track=t=>{
    if(prep==='over'){
      const dx=t*t*(3-2*t),q=2*t-1;
      return [a+(c-a)*dx,b-h*(.39-.108*q*q-.282*q**8)];
    }
    return [a+(c-a)*t,b+(d-b)*t-4*arc*t*(1-t)];
  };
  const u=Math.max(0,Math.min(1,(phase-.04)/.87));
  const toward=prep==='toward'||prep==='towards';
  const t=neg||!moving?0:future?.26*u:toward?.62*u:u*u*(3-2*u);
  const [bx,by]=drag?[drag.x,drag.y]:track(t);
  g.save();g.lineJoin=g.lineCap='round';
  if(boundary){
    if(open)carton(g,tx,ty,size,false);
    else if(box){
      g.save();g.translate(tx,ty);rig.symbol(g,'box',size*.8);g.restore();
    }else{
      g.beginPath();
      if(g.roundRect)g.roundRect(left,y+h*.24,w*.34,h*.52,size*.12);
      else g.rect(left,y+h*.24,w*.34,h*.52);
      g.fillStyle=hit?'#36c29540':'#42b89d17';g.fill();
      g.strokeStyle=teal;g.lineWidth=hit?3:2;g.setLineDash([6,5]);g.stroke();g.setLineDash([]);
    }
  }
  // The dashed section is still ahead of the ball. Avoid an invented end point for "toward".
  function trail(to,dash){
    g.beginPath();g.moveTo(a,b);
    if(drag)g.lineTo(bx,by);
    else if(prep==='over')for(let i=1;i<=36;i++)g.lineTo(...track(i*to/36));
    else if(arc)g.quadraticCurveTo(a+(c-a)*to*.5,b+((d-b)*.5-2*arc)*to,...track(to));
    else g.lineTo(...track(to));
    g.strokeStyle=orange;g.lineWidth=dash?1.8:2.7;g.setLineDash(dash?[3,5]:[]);g.stroke();g.setLineDash([]);
  }
  if(drag)trail(1,true);
  else if(moving&&!neg&&a!==c){
    if(t<1||toward)trail(1,true);
    if(!future&&!toward)trail(t,false);
    const p=toward||t<.6?1:.5;
    const [ax,ay]=track(p), [px,py]=track(p-.03);
    g.save();g.translate(ax,ay);g.rotate(Math.atan2(ay-py,ax-px));
    const v=Math.min(9,r*.7);
    g.beginPath();g.moveTo(-v,-v*.64);g.lineTo(0,0);g.lineTo(-v,v*.64);
    g.strokeStyle=orange;g.lineWidth=2.8;g.stroke();g.restore();
  }
  if(choose){
    g.strokeStyle=teal;g.lineWidth=2;g.beginPath();g.arc(bx,by,r+4,0,Math.PI*2);g.stroke();
  }
  g.save();g.translate(bx,by);g.rotate((bx-a)/Math.max(1,r));
  rig.symbol(g,'ball',r*2);g.restore();
  if(open)carton(g,tx,ty,size,true);
  g.restore();
  return {x:bx,y:by,r,tx,ty};
}

// A literal journey changes the position of the noun itself. The container
// and the foreground rim are the same ones used by the ball gesture.
export function nounRoute(g,s,opts){
 const {w,top,h,anchor,phase,visible,mark,pill,icon,line,arrow,disk,placeInTime,art,drawMark}=opts;
 if(s.cast.length||s.state||s.passive||s.iobj||!visible('subj')||s.obj==='?'||s.actors[1]?.p)return false;
 const falling=/^(drop|fall)$/.test(s.word);
 if(!falling&&!/^(go|walk|run|drift|jump|hop|fly|pass|cross|swim)$/.test(s.word))return false;
 if(s.obj&&s.place||falling&&s.obj||/asleep|despair|silence/.test(s.signature))return false;
 const mover=s.art?.subj||art(s.subj,s.actors[0]);
 const dest=s.place||s.obj;
 const rel=s.preposition||(!s.place&&s.particle)||(s.word==='cross'?'across':s.word==='pass'?'past':'');
 if(!mover||!dest||!['onto','upon','off','out of','from','away from','over','through','into','past','above','under','across','toward','to','along','around','behind'].includes(rel))return false;
 const role=s.place?'place':'obj',seen=visible(role),size=Math.min(h*.49,w*(opts.tall?.234:.165));
 const target=s.art?.[role]||art(dest,s.place?s.location:s.actors[1]),box=target==='box'&&['into','out of'].includes(rel);
 const tunnel=/\btunnel\b/i.test(dest)&&rel==='through',back=['from','away from','off','out of'].includes(rel);
 const dropping=falling&&back;
 const down=falling&&!back,under=rel==='under',through=['through','across','past','behind','above','over','along'].includes(rel);
 const onto=['onto','upon'].includes(rel),around=rel==='around';
 const tx=down?Math.max(.3*w,Math.min(.72*w,anchor)):through||around?w*.52:w*.74;
 const ty=top+h*(dropping?.22:under?.31:down||onto||rel==='above'?.74:rel==='over'?.62:.52);
 const startX=down||dropping?tx:Math.max(.13*w,Math.min(.32*w,anchor));
 const endX=through?w*.89:rel==='toward'?tx-.24*w:rel==='to'?tx-.19*w:tx;
 const speed=s.neg||!visible('verb')?0:s.future?.24:!seen?.18:s.progressive?.75:1;
 const p=Math.min(1,Math.max(0,phase))*speed;
 const t=back?1-p:p;
 const teal='#087969',gold='#cb5a1e',navy='#29436b';
 const lift=rel==='over'?.4:s.word==='jump'||s.word==='hop'?.27:0;
 // A falling prop settles on the surface. A floor is drawn below the
 // target centre, a table above it, and "into" must reach the rim.
 const floor=/\bfloors?$/i.test(dest),table=/\b(table|desk)s?$/i.test(dest);
 const rest=under?ty+size*.68:floor?ty+h*.08-size*.20:table?ty-size*.39:
   rel==='into'?ty-size*.06:ty-size*.32;
 const route=u=>{
   if(dropping)return [tx-size*(.2+.34*(1-u)),ty+h*(.09+.54*(1-u)**2)];
   if(around)return [tx-Math.cos(u*Math.PI*2)*w*.29,ty-Math.sin(u*Math.PI*2)*h*.31];
   const x=startX+(endX-startX)*u+(down?Math.sin(3*Math.PI*u)*h*.048:0);
   if(down)return [x,top+h*.16+(rest-top-h*.16)*u*u];
   const yy=ty+h*(under?.46:rel==='above'?-.44:onto||rel==='off'?-.34*u:0);
   return [x,yy-4*h*lift*u*(1-u)];
 };
 const [x,y]=route(t);
 placeInTime(startX);
 if(seen){
   if(box)carton(g,tx,ty,size*1.46,false);
   else if(tunnel){
     disk(tx,ty,w*.145,h>56?'#9eaf77':'#82926a',h*.405);
     disk(tx,ty+h*.09,w*.098,'#42546a',h*.288);
     line([[tx-w*.14,ty+h*.36],[tx+w*.14,ty+h*.36]],navy,4);
   }else if(floor){
     const floorY=ty+h*.08;
     line([[tx-w*.22,floorY],[tx+w*.22,floorY]],'#ae6631',5);
     for(const f of [-2,-1,0,1,2])line([[tx+f*size*.45,floorY+4],[tx+f*size*.45-7,floorY+10]],'#cc9351',2);
   }else if(table)drawMark(g,'table',tx,ty,size);
   else if(target)icon(target,tx,ty,target==='flower'?size*.54:size*.93);
   else if(!through)line([[tx-w*.116,ty],[tx+w*.116,ty]],teal,4);
   else{
     disk(tx,ty,w*.22,'#8fbd9040',size*.71);
     for(const i of [-1,1])line([[tx+i*.21*w,ty-h*.27],[tx+i*.21*w,ty+h*.27]],teal,2,[3,4]);
   }
   mark(role,tx,ty,size*.54,size*.56);
 }
 if(visible('verb')&&!s.neg){
   const track=Array.from({length:25},(_,i)=>route(back?1-i/24:i/24));
   line(track,gold,2,[3,5]);arrow(...track[down?11:9],...track[down?17:12],gold,2.6);
   mark('verb',...track[12],18,18);
 }
 const scale=size*(down?.59:through?.8:.73);
 if(!(seen&&(rel==='behind'||tunnel)&&Math.abs(x-tx)<w*.085)){
   g.save();g.translate(x,y);
   if(/^(fly|walk|run|jump|hop|swim)$/.test(s.word)&&!back)g.scale(-1,1);
   icon(mover,0,0,scale);g.restore();
 }
 if(seen&&box)carton(g,tx,ty,size*1.46,true);
 mark('subj',x,y,scale*.51,scale*.51);
 const by=top+h+8;
 pill(s.subj,w*.235,by,navy,w*.44,s.focus==='subj');
 if(seen)pill(s.place||((s.preposition?s.preposition+' ':'')+dest),w*.738,by,teal,w*.48,true);
 return true;
}
