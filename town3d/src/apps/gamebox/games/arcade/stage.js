import {surface, pointers, clamp, shuffle, rr} from '../../kit.js';

// Single frame clock for gameplay, transitions and particles. Each player gets
// local coordinates with the home edge at the bottom, including on touch.
export {clamp, shuffle};
export const ink='#151635', gold='#ffe05e', ice='#68f5ff', pink='#ff6f99', mint='#71ffc5';
export const teams=[pink,ice];
export const rnd=(a,b)=>a+(b-a)*Math.random();
export const inside=([x,y,w,h],a,b)=>a>=x && a<=x+w && b>=y && b<=y+h;
export const winner=([a,b])=>a===b?-1:a>b?0:1;
export function cells(n,cols,y,h,x=12,w=336,gap=7) {
  const rows=Math.ceil(n/cols),cw=(w-gap*(cols-1))/cols,ch=(h-gap*(rows-1))/rows;
  return Array.from({length:n},(_,i)=>[x+i%cols*(cw+gap),y+Math.floor(i/cols)*(ch+gap),cw,ch]);
}
export function painter(g) {
  function grad(y,h,...cols) {
    const a=g.createLinearGradient(0,y,0,y+h);
    cols.forEach((col,i)=>a.addColorStop(i/(cols.length-1),col));return a;
  }
  function box(x,y,w,h,c,r=0,edge=null,b=1.5) {
    if(w<=0||h<=0)return;
    if(!r&&!edge){g.fillStyle=c;g.fillRect(x,y,w,h);return;}
    rr(g,x,y,w,h,r); if(c){g.fillStyle=c;g.fill();}
    if(edge){g.strokeStyle=edge;g.lineWidth=b;g.stroke();}
  }
  function oval(x,y,w,h,c,edge=null,b=1.5){
    g.beginPath();g.ellipse(x,y,Math.abs(w),Math.abs(h),0,0,Math.PI*2);
    if(c){g.fillStyle=c;g.fill();}if(edge){g.strokeStyle=edge;g.lineWidth=b;g.stroke();}
  }
  const dot=(x,y,r,c,edge,b)=>oval(x,y,r,r,c,edge,b);
  function line(c,b,...p){
    g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);
    g.lineJoin=g.lineCap='round';g.lineWidth=b;g.strokeStyle=c;g.stroke();
  }
  function poly(c,...p){
    g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);
    g.closePath();g.fillStyle=c;g.fill();
  }
  function star(x,y,r,c=gold,n=5,k=.5){
    const p=[];for(let i=0;i<2*n;i++){const a=i*Math.PI/n,l=i%2?r*k:r;p.push(x+l*Math.sin(a),y-l*Math.cos(a));}poly(c,...p);
  }
  function at(x,y,k,fn,angle=0){g.save();g.translate(x,y);if(angle)g.rotate(angle);g.scale(k,k);fn();g.restore();}
  function label(s,x,y,size=15,c='#fff',w=336,align='center',weight=900) {
    g.font=weight+' '+size+'px Arial,"Noto Sans CJK JP",sans-serif';
    g.fillStyle=c;g.textAlign=align;g.textBaseline='middle';g.fillText(String(s),x,y+.5,w);
  }
  function wrap(s,x,y,size,c,w,n=2) {
    s=String(s); g.font='900 '+size+'px Arial,"Noto Sans CJK JP",sans-serif';
    if(g.measureText(s).width<w*1.13 || n===1)return label(s,x,y,size,c,w);
    const parts=s.match(/[A-Za-z0-9'’.-]+\s*|./gu)||[],rows=[];let row='';
    for(const p of parts) {
      if(row && g.measureText(row+p).width>w && rows.length<n-1){rows.push(row);row='';}
      row+=p;
    }
    rows.push(row);rows.forEach((v,i)=>label(v.trim(),x,y+(i-(rows.length-1)/2)*size*1.16,size,c,w));
  }
  function key(rect,s,c='#f9faff',size=16,fg=ink,active=false){
    const [x,y,w,h]=rect,d=Math.min(4,h*.12),r=Math.min(h*.28,13);
    if(!active)box(x,y+d,w,h,'#06082688',r);
    const top=y+(active?d:0);box(x,top,w,h-d,c,r,'#ffffff45',1);
    box(x+6,top+1.5,w-12,2,'#ffffff55',1);
    if(s!==null)wrap(s,x+w/2,top+(h-d)/2,Math.min(size,h*.39),fg,w-10,h>size*2.35?2:1);
  }
  function meter(x,y,w,h,value,c=ice,bg='#070e2b80') {
    box(x,y,w,h,bg,h/2);box(x,y,w*clamp(value,0,1),h,c,h/2);
  }
  function sky(h,a,b,c,t=0) {
    box(0,0,360,h,grad(0,h,a,b,c));
    for(let i=0;i<53;i++){
      const x=(i*227+13)%360,y=(i*i*5.36+i*11)%h;
      if(i%9===1)star(x,y,3+1.8*Math.sin(t*2+i),'#ffffffa0',4,.27);
      else dot(x,y,i%3*.4+.5,'#ffffff75');
    }
  }
  return {g,box,grad,dot,oval,line,poly,star,at,label,wrap,key,meter,sky};
}

export function mount(host,game) {
  const S=surface(host.box),{g,cv}=S, {two,players,sfx}=host, root=host.box.parentElement?.parentElement;
  const p=painter(g),{box,dot,star,label,wrap,meter}=p;
  const level=players[1].cpu?.lv||2, FX=[], hot=[[],[]],press=[null,null], images=players.map(v=>{
    if(!v.art)return null;const im=new Image();im.src=v.art;return im;
  });
  const e={...p,host,two,level,opt:host.opts,t:0,h:660,scores:[0,0],done:false,dead:false,
    cpu:(easy,medium,hard)=>[easy,medium,hard][level-1],
    sound(name,k=1){sfx?.play(name,k);},
    burst(s,x,y,c=gold,num=14,text=''){
      if(s&&!two)return;
      for(let i=0;i<num;i++)FX.push({s,x,y,vx:rnd(-110,110),vy:rnd(-210,30),c:i%4===0?'#fff':c,r:rnd(2,6),life:rnd(.35,.65)});
      if(text)FX.push({s,x,y,vx:0,vy:-60,c,text,life:.69});
      if(FX.length>160)FX.splice(0,FX.length-160);
    },
    end(text,who=winner(e.scores),points=e.scores){
      if(e.done||e.dead)return;e.done=true;
      host.end({winner:who,score:points.slice(),text});
    },
    hud(s,caption,sub,points=e.scores) {
      box(0,0,360,44,'#080c27bc');box(0,43,360,1,'#ffffff38');
      for(let j=0;j<2;j++){
        const id=j?1-s:s,x=j?334:63,im=images[id];
        dot(x,22,15,teams[id], '#ffffff80');
        if(im?.naturalWidth){
          g.save();g.clip();const a=32/im.naturalHeight;
          g.drawImage(im,x-im.naturalWidth*a/2,6,im.naturalWidth*a,32);g.restore();
        }else label(id+1+'P',x,22,13,ink);
        label(players[id].name,j?313:83,11,9,'#fff',55,j?'right':'left');
        label(points[id],j?312:84,29,20,teams[id],45,j?'right':'left');
      }
      label(caption,197,14,13,gold,118);label(sub,197,31,10,'#e4e8ff',118);
    },
    button(s,r,str,fn,c,size,fg,active){
      p.key(r,str,c,size,fg,active);if(fn)hot[s].push({r,fn});
    },
    toast(title,sub,c=gold,y=e.h/2){
      box(13,y-43,334,90,'#090d29f5',20,c,2);
      label(title,180,y-15,24,c,311);wrap(sub,180,y+18,14,'#fff',304);
    }
  };
  let token=0,voiced=false;
  e.cancel=()=>{token++;if(voiced){try{speechSynthesis.cancel();}catch{}voiced=false;}};
  e.say=(str,rate=.9,cb=null)=>{
    e.cancel();const id=token;
    const done=ok=>{if(id!==token||e.dead)return;voiced=false;token++;cb?.(ok);};
    try{
      const u=new SpeechSynthesisUtterance(str);u.lang='en-US';u.rate=rate;
      u.onend=()=>done(true);u.onerror=()=>done(false);voiced=true;speechSynthesis.speak(u);
    }catch{done(false);}
  };
  function resize(){
    S.resize();const maxH=(two?455:840),h=(S.H-(two?36:0))/(two?2:1);
    e.scale=Math.min(S.W/360,h/320);e.scale=Math.max(.01,e.scale);
    e.h=clamp(h/e.scale,320,maxH);e.left=(S.W-360*e.scale)/2;
    e.mid=(S.H+(two?36:0))/2;e.top=two?e.mid:(S.H-e.h*e.scale)/2;
  }
  resize();const state=game(e);
  const ready=[false,!two];
  let count=state.guide?-1:0,go=0;
  function arm(s){
    ready[s]=true;sfx?.unlock();e.sound('pick');
    if(ready.every(Boolean)){
      if(state.instant){count=0;state.start?.();}else count=1.86;
    }
  }
  let paused=false,raf=0,last=0;
  function cancelInput(){press.forEach((v,i)=>{if(v!=null)state.input?.(i,'cancel',0,0);press[i]=null;});}
  function pauseCheck(){
    const next=document.hidden||!!root?.querySelector('.sheet, [data-pause]');
    if(paused!==next){paused=next;last=0;if(paused){cancelInput();e.cancel();}state.pause?.(paused);}
  }
  const observer=new MutationObserver(pauseCheck);
  if(root)observer.observe(root,{childList:true});
  document.addEventListener('visibilitychange',pauseCheck);
  const ro=new ResizeObserver(()=>{
    const r=host.box.getBoundingClientRect();
    if(r.width===S.W&&r.height===S.H)return;
    cancelInput();resize();
  });ro.observe(host.box);
  function input(type,pt){
    if(e.dead||paused||e.done)return;
    const s=two&&pt.side===1?1:0;
    const x=(pt.x-e.left)/e.scale,y=(pt.y-e.top)/e.scale;
    const a=s?360-x:x,b=s?-y:y;
    if(count){if(count<0&&type==='down')arm(s);return;}
    if(type==='down'){
      if(press[s]!=null||b<0||b>e.h||a<0||a>360)return;
      sfx?.unlock();press[s]=pt.id;
      for(let i=hot[s].length-1;i>=0;i--){
        const item=hot[s][i];
        if(inside(item.r,a,b)){item.fn(a,b);return;}
      }
    }else if(pt.id!==press[s])return;
    if(type==='up')press[s]=null;
    state.input?.(s,type,a,b);
  }
  const touch=pointers(cv,{onDown:q=>input('down',q),onMove:q=>input('move',q),onUp:q=>input('up',q)});
  const cancel=ev=>{const i=press.indexOf(ev.pointerId);if(i>=0){press[i]=null;state.input?.(i,'cancel',0,0);}};
  cv.addEventListener('pointercancel',cancel,true);
  const key=ev=>{if(!count&&!paused&&!e.done&&!ev.isComposing&&!ev.ctrlKey&&!ev.metaKey)state.key?.(ev);};
  window.addEventListener('keydown',key);
  function frame(now){
    if(e.dead)return;
    raf=requestAnimationFrame(frame);if(paused)return;
    const dt=last?clamp((now-last)*.001,0,.08):0;last=now;
    if(count>0){
      const old=Math.ceil(count/.62);count=Math.max(0,count-dt);
      if(!count){go=.38;e.sound('go');state.start?.();}
      else if(Math.ceil(count/.62)!==old)e.sound('count');
    }else if(!count){go=Math.max(0,go-dt);e.t+=dt;if(!e.done)state.tick?.(dt);}
    for(let i=FX.length-1;i>=0;i--){const z=FX[i];z.life-=dt;
      if(z.life<=0){FX.splice(i,1);continue;}z.x+=z.vx*dt;z.y+=z.vy*dt;if(!z.text)z.vy+=400*dt;}
    S.begin();if(state.clear)g.clearRect(0,0,S.W,S.H);else box(0,0,S.W,S.H,'#0b1129');   // clear: うしろに3Dの画面を置くゲーム(店番)
    for(let s=0;s<=(two?1:0);s++){
      g.save();g.translate(e.left,e.top);g.scale(e.scale,e.scale);
      if(s){g.translate(360,0);g.rotate(Math.PI);}
      g.beginPath();g.rect(0,0,360,e.h);g.clip();hot[s].length=0;state.draw(s,e.h);
      if(count){
        const y=e.h*.51;
        box(0,0,360,e.h,'#06122a88');
        if(count<0){
          box(16,y-103,328,206,'#101932',24,teams[s],2);
          label(state.title,180,y-68,24,gold,295);
          wrap(state.guide,180,y-14,16,'#fff',282,3);
          p.key([36,y+32,288,56],ready[s]?'相手の準備待ち…':'タップでスタート',ready[s]?ice:gold,19);
        }else{
          dot(180,y,64,ink,teams[s],5);label(Math.ceil(count/.62),180,y,68,gold);
        }
      }else if(go>0){box(104,48,152,46,ink,18,mint);label('GO !',180,71,30,mint);}
      for(const z of FX)if(z.s===s){
        g.globalAlpha=Math.min(1,z.life*4);
        if(z.text){label(z.text,z.x,z.y+2,19,ink,200);label(z.text,z.x,z.y,19,z.c,200);}
        else star(z.x,z.y,z.r,z.c,4,.45);
      }
      g.restore();
    }
    if(two)box(0,e.mid-1,S.W,2,'#fff');
  }
  pauseCheck();raf=requestAnimationFrame(frame);
  return {stop(){
    e.dead=true;cancelAnimationFrame(raf);touch.off();e.cancel();ro.disconnect();observer.disconnect();
    document.removeEventListener('visibilitychange',pauseCheck);window.removeEventListener('keydown',key);
    cv.removeEventListener('pointercancel',cancel,true);state.stop?.();cv.remove();
  }};
}
