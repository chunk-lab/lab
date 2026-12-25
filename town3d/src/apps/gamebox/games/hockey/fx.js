import { clamp, M, R, GATE, BAND } from './match.js';
import { TEAM, LIGHT, GOLD, VIOLET, TAU, glow, ring, path } from './art.js';

const white='#fffcef';
const face='Arial,"Hiragino Kaku Gothic ProN","Noto Sans CJK JP",sans-serif';
function line(g,x1,y1,x2,y2,c,w) {
  g.beginPath(); g.moveTo(x1,y1); g.lineTo(x2,y2);
  g.strokeStyle=c; g.lineWidth=w; g.stroke();
}
function spark(g,x,y,r,c) {
  path(g,[x-r,y,x-r*.15,y-r*.16,x,y-r*1.44,x+r*.15,y-r*.16,x+r,y,x+r*.15,y+r*.16,x,y+r*1.44,x-r*.15,y+r*.16],c);
}
function label(g,text,x,y,n,c,limit,tilt=false) {
  g.fillStyle=c;
  g.font=(tilt?'italic ':'')+'900 '+n+'px '+face;
  g.textAlign='center'; g.textBaseline='middle';
  g.fillText(text,x,y,limit);
}
function tag(g, text, sub, x, y, w, c, phase, flip=false) {
  g.save(); g.translate(x,y); if(flip) g.rotate(Math.PI);
  const k=w/340*(1+.2*Math.max(0,phase-.8));
  g.scale(k,k);
  const paint=g.createLinearGradient(-178,0,178,0);
  paint.addColorStop(0,'#04081800');paint.addColorStop(.29,'#080c2ef1');
  paint.addColorStop(.71,'#080c2ef1');paint.addColorStop(1,'#04081800');
  g.save(); g.transform(1,-.045,-.3,1,0,0);
  g.fillStyle=paint;g.fillRect(-175,-32,350,64);
  for(const i of [-1,1]){
    line(g,-101*i,31*i,141*i,31*i,c,2);
    for(let j=0;j<3;j++)line(g,i*(112+j*11),-19,i*(112+j*11),19,c+['df','88','4a'][j],6);
  }
  g.restore(); g.rotate(-.045);
  const size=sub?40:41;
  label(g,text,-1,sub?-2:5,size,'#070520',201,true);
  label(g,text,0,sub?-5:2,size,c,201,true);
  label(g,text,1,sub?-8:-1,size,'#fff',201,true);
  if(sub)label(g,sub,0,18,12,'#fff',190);
  g.restore();
}

function scoreboard(g,m,s,person,art,w,h,margin,status) {
  const top=s===1, c=TEAM[s], pale=LIGHT[s], charge=m.mallets[s].charge;
  const scale=Math.min(1.25,(w-91)/272,Math.max(.72,(margin-4)/55));
  g.save();
  g.translate(w*.5,top?margin/2:h-margin/2);
  if(m.two && top)g.rotate(Math.PI);
  g.scale(scale,scale);
  const tint=g.createLinearGradient(-121,-18,120,18);
  tint.addColorStop(0,c+'5e');tint.addColorStop(.42,'#132341');tint.addColorStop(1,'#0b122d');
  path(g,[-135,-21,132,-21,116,22,-119,22],'#05091b');
  path(g,[-130,-20,131,-20,116,20,-118,20],tint);
  path(g,[-103,20,116,20,131,-20,87,-20],c,1.6);
  for(let k=0;k<2;k++) {
    const x=135+k*6;
    path(g,[x,-20,x+3,-20,x-12,20,x-15,20],k?c+'66':pale);
  }
  g.save();g.translate(-102,0);
  ring(g,0,0,24,'#060c25');ring(g,0,0,22,c);
  ring(g,0,0,20,pale);
  if(art.naturalWidth) {
    g.save(); g.clip();
    const k = Math.max(43/art.naturalWidth,43/art.naturalHeight);
    g.drawImage(art,-art.naturalWidth*k/2,-19,art.naturalWidth*k,art.naturalHeight*k);
    g.restore();
  } else label(g,top?'2P':'1P',0,0,15,'#121a3d',34,true);
  g.restore();
  const pts=m.score[s], max=m.target;
  label(g,person.name,-33,-6,14,'#ffffff',80);
  const dx=77/max;
  for(let i=0;i<max;i++) {
    const x=-71+dx*i;
    path(g,[x,13,x+1.5,7,x+dx-.4,7,x+dx-1.9,13],i<pts?pale:'#ffffff38');
  }
  path(g,[10,20,24,-20,66,-20,52,20],c+'33');
  label(g,String(pts),38,3,36,c,42,true);
  label(g,String(pts),39,0,36,'#fff',42,true);
  const title=status||(charge===2?'SMASH':max+'点先取');
  if (m.arcade) {
    label(g,title,91,-6,13,status?white:charge===2?'#ffe65b':pale,58,!!status||charge===2);
    for(let j=0;j<2;j++) {
      const x=63+j*25;
      path(g,[x,13,x+3,6,x+25,6,x+22,13],charge>j?'#ffe558':'#ffffff30');
    }
  } else label(g,max+'点先取',91,0,13,pale,55);
  g.restore();
}

function sound(sfx, type, power, muted) {
  if(muted) return;
  switch(type) {
    case 'go': sfx.play('go'); break;
    case 'hit':
      sfx.play('hit',power);
      sfx.tone?.(135,.085,{slide:.4,g:.13}); break;
    case 'wall': sfx.play('wall'); break;
    case 'goal': sfx.play('goal'); break;
    case 'exit': sfx.tone?.(215,.24,{slide:5,g:.18}); sfx.play('whoosh'); break;
    case 'bank': sfx.burst?.(.25,{f:770,g:.17,slide:6}); sfx.tone?.(260,.15,{type:'triangle',slide:3.4}); break;
    case 'smash': sfx.play('hit',1); sfx.burst?.(.29,{f:3300,slide:.13,g:.32}); sfx.tone?.(185,.32,{slide:.23,g:.26}); sfx.vib?.(16); break;
    case 'bumper': sfx.tone?.(510,.19,{type:'triangle',slide:1.48}); sfx.play('tick'); break;
    case 'split': sfx.play('item'); break;
    case 'free': sfx.play('pop'); break;
  }
}

export function effects(m, S, host, reduced) {
  const g=S.g, pics=host.players.map(a=>{const img=new Image();if(a.art)img.src=a.art;return img;});
  let pulses=[], sparks=[];
  const lastSound={}, lastEvent=[null,null], contact=new WeakMap();
  const particles = reduced ? .22 : 1;
  function event(type,p,side) {
    // A pinned puck can touch the same cushion on every physics tick.
    // Limit only the flash and audio, independently for each disk in a rush.
    if(type==='wall' || type==='bumper') {
      const recent=contact.get(p)||{};
      if(m.time-(recent[type]??-1)<.084) return;
      recent[type]=m.time; contact.set(p,recent);
    }
    const goal=type==='goal', smash=type==='smash';
    const hue = {hit:TEAM[side],smash:'#ff813b',goal:TEAM[side],bank:GOLD,enter:'#ce77ff',exit:'#5afad9',bumper:VIOLET,split:GOLD}[type]||'#ccefff';
    const speed=Math.hypot(p.vx,p.vy);
    sound(host.sfx,type,Math.min(1,speed/m.max),m.time-(lastSound[type]??-1)<.06);
    lastSound[type]=m.time;
    if(type==='go')return;
    const who=side??p.owner;
    const status={smash:'SMASH',bank:'BOOST',exit:'WARP',bumper:'BOUNCE'}[type];
    if(status && who>=0) lastEvent[who]={text:status,end:m.time+.62};
    if(type==='hit' && m.mallets[side].charge===2) host.sfx.play('pick');
    const x=goal?p.x:p.x-clamp(p.vx*.008,-.3,.3), y=goal?p.y:p.y-clamp(p.vy*.008,-.3,.3);
    const life=goal ? .8 : smash ? .37 : type==='wall' ? .17 : .26;
    pulses.push({x,y,hue,start:m.time,life,r:goal?5:smash?2.35:type==='wall'?.78:1.4});
    const count=Math.ceil(particles*(goal?56:smash?24:type==='wall'?5:13));
    for(let i=0;i<count;i++) {
      const a = Math.random()*TAU, v = (goal?19:smash?14:9)*(.2+.8*Math.random());
      const dy = Math.cos(a)*v;
      sparks.push({x,y,vx:Math.sin(a)*v,vy:goal?-Math.sign(y)*Math.abs(dy):dy,
        vz:Math.random()*(goal?9:4),hue:i%3?hue:'#ffffff',start:m.time,life:life*(.48+.64*Math.random()),star:i%5===0});
    }
    if(sparks.length>120) sparks.splice(0,sparks.length-120);
  }

  function draw(cam) {
    const { w,h,project }=cam;
    const t=m.time, live=m.phase==='play'||m.phase==='serve';
    S.begin(); g.clearRect(0,0,w,h);
    g.save(); g.globalCompositeOperation='lighter';
    // Light the banks, portal rings and charge around the grip.
    for(const r of m.rails) {
      const a=project(r.x,r.y,.36);
      if(r.pulse>0) glow(g,a.x,a.y,a.k*.64,a.k*2.45,GOLD,r.pulse*.81);
      const phase=t*.8%1;
      const q=project(r.x*1.03, r.y+Math.sign(r.y)*BAND*(1-2*phase),.4);
      glow(g,q.x,q.y,a.k*.28,a.k*.59,GOLD,.57);
    }
    for(const b of m.gates){
      const q=project(b.x,b.y,m.warp ? .09 : .41),c=m.warp?(b.dir>0?'#4bffdc':'#dd79ff'):VIOLET;
      if(b.pulse) glow(g,q.x,q.y,q.k*1.4,q.k*1.4,c,b.pulse*.46);
      if (m.warp) {
        g.save();g.translate(q.x,q.y);g.scale(1,cam.s);
        const a=t*3.5*b.dir,r=GATE*q.k;
        ring(g,0,0,r*1.19,c+'b3',1.5,a,a+2.46);
        spark(g,r*1.19*Math.cos(a),r*1.19*Math.sin(a),4,white);g.restore();
      }
    }
    for(const a of m.mallets){
      const q=project(a.x,a.y,.24), rad=M*q.k;
      g.save();g.translate(q.x,q.y);g.scale(1,cam.s);
      if(a.pulse)ring(g,0,0,rad*(1.5-a.pulse*.48),TEAM[a.side]+'83',1.6);
      if(a.charge===2) {
        const u=t*4.62;
        for(let j=0;j<3;j++) {
          const start=u+j*TAU/3;
          ring(g,0,0,rad*1.15,'#ffad38d1',2,start,start+1.64);
          spark(g,Math.cos(start)*rad*1.15,Math.sin(start)*rad*1.15,rad*.14,'#ffe677');
        }
      }
      g.restore();
    }
    if(live)for(const p of m.pucks) {
      const pos=project(p.x,p.y,.2), c=p.fire?'#ff7434':GOLD;
      const points=p.trail;
      if (!points.length||points[points.length-1].t<t-.006) points.push({x:p.x,y:p.y,t});
      const duration=reduced ? .068 : p.fire ? .154 : .116;
      while(points.length>1 && points[0].t<t-duration)points.shift();
      g.lineCap='butt';
      let prev=null;
      for(const pt of points){
        const q=project(pt.x,pt.y,.14), a=clamp(1-(t-pt.t)/duration,0,1);
        if(prev) {
          const dx=q.x-prev.x,dy=q.y-prev.y,d=Math.hypot(dx,dy);
          const fraction=clamp((Math.hypot(prev.x-pos.x,prev.y-pos.y)-R*pos.k*.82)/(d||1),0,1);
          const x=prev.x+dx*fraction,y=prev.y+dy*fraction;
          if(fraction>0 && d>.1){
            g.globalAlpha=a*.56;
            line(g,prev.x,prev.y,x,y,c,Math.max(.5,q.k*.67*a));
            line(g,prev.x,prev.y,x,y,'#ffe292',Math.max(.6,q.k*.2*a));
          }
        }
        prev=q;
      }
      g.globalAlpha=1;
      if(p.fire) {
        glow(g,pos.x,pos.y,pos.k*1.3,pos.k*1.3,c,.27);
        const a=t*7;
        spark(g,pos.x+Math.cos(a)*pos.k*.47,pos.y+Math.sin(a)*pos.k*.42,pos.k*.18,white);
      }
    }
    pulses=pulses.filter(a=>t-a.start<a.life);
    for(const a of pulses) {
      const q=project(a.x,a.y,.18), u=(t-a.start)/a.life;
      g.globalAlpha=(1-u)**2;
      glow(g,q.x,q.y,q.k*1.4,q.k*1.21,a.hue,.49);
      ring(g,q.x,q.y,(.16+u*a.r)*q.k,a.hue,1+q.k*.05*(1-u));
    }
    sparks=sparks.filter(a=>t-a.start<a.life);
    for(const a of sparks) {
      const u=t-a.start,v=1-u/a.life, z=Math.max(0,a.vz*u-6*u*u);
      const p=project(a.x+a.vx*u,a.y+a.vy*u,.25+z);
      g.globalAlpha=v;
      if(a.star)spark(g,p.x,p.y,v*p.k*.22,a.hue);
      else line(g,p.x,p.y,p.x-a.vx*p.k*.029*v,p.y-a.vy*p.k*.029*v,a.hue,1.2+.6*v);
    }
    g.restore();
    const safe = clamp(Math.min(cam.top,h-cam.bottom), Math.min(cam.margin,50), Math.min(100,h*.135));
    for(const s of [0,1]) {
      const call=lastEvent[s];
      const state=m.rushIn>0?'RUSH +2':live && call && t<call.end?call.text:null;
      scoreboard(g,m,s,host.players[s],pics[s],w,h,safe,state);
    }
    const first=m.score[0]+m.score[1]===0;
    const showGoal=m.phase==='goal'||m.phase==='done';
    const rush = m.phase==='serve' && m.rush;
    if(showGoal || m.phase==='serve') {
      const text = showGoal?'GOAL!':rush?'RUSH!':'READY';
      const sub = showGoal ? host.players[m.winner].name+'   +1' : rush?'パックが3個に！':first?'指でスライド':null;
      const tint=showGoal?TEAM[m.winner]:rush?GOLD:TEAM[m.side];
      for(let i=0;i<(m.two?2:1);i++) {
        tag(g,text,sub,w/2,m.two?h*(i ? .32 : .68):cam.cy,Math.min(435,w*.9,h*.55),tint,m.wait,i===1);
      }
    }
  }
  return { event,draw };
}
