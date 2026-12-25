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
export function travel(g,{x=0,y=0,w,h,phase=1,prep='',target='',drag,neg,future}){
  const idle=prep==='idle', choose=prep==='choose', moving=!idle&&!choose;
  const box=/\bbox$/i.test(target), open=box&&['into','out of','in','inside'].includes(prep);
  const size=Math.min(w*.40,h*.70), r=prep==='over'?Math.min(size*.14,h*.09):size*.165;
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
