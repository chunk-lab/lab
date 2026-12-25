// Shared 320 x 320 world. Human and bot commands enter through exactly the same functions.
export const events={
 sumo:['ぶっとび相撲','後ろに引いて離すと突進！ 相手を土俵の外へ押し出そう。','引いて離す'],
 paint:['ペンキ合戦','指を滑らせて走り、相手の色を塗り返せ！ 床の面積で勝負。','スライドで移動'],
 tower:['ぐらぐらタワー','交互にタップでブロックを落下。重心がはみ出して倒したら負け！','タップで落とす'],
 treasure:['お宝争奪戦','スライドで宝を追い、離して突進！ 奪ったら逃げて合計8秒守ろう。','離して体当たり'],
 cannon:['大砲バトル','斜め上にスワイプして発射！ 長さで威力を調整。風を読んで相手の砦を崩そう。','上へ引いて離す'],
 ice:['氷上バトル','滑る氷の上で押し合おう。氷が割れる前に中央へ！','スライドで滑る'],
 bomb:['爆弾ドッジ','玉を拾って指を離すと投球！ 壁で跳ね返る玉を当てよう。3発で勝ち。','移動 → 離して投げる'],
 spin:['ぐるぐる障害物','棒が足元に来る直前にタップでジャンプ！ 左右にスライドして相手を押せ。','タップでジャンプ']
};
const cap=(x,a,b)=>Math.max(a,Math.min(x,b)),D=Math.hypot;
export function field(id,first=0,fx=()=>{}){
 const a={id,t:0,left:({paint:23,spin:26,treasure:25,bomb:32,ice:21,sumo:24}[id]||75),end:null,
   p:[0,1].map(i=>({x:160,y:i?86:234,vx:0,vy:0,dir:i?1:-1,cd:0,z:0,hit:0})),score:[0,0],turn:first,limit:6,
   tower:[{x:160,w:104,s:-1}],drop:null,mx:160,fall:0,land:0,aim:[null,null],rim:145,
   ball:{x:160,y:160,vx:0,vy:0,owner:-1,last:-1},free:0,tiles:Array(400).fill(-1),angle:0,wind:0,shot:null,
   fort:[3,3],wall:[true,true,true],trail:[],seed:first};
 const {p,score,aim,ball:b}=a;
 if(id==='spin'){p[0].y=256;p[1].y=64;p[0].angle=Math.PI/2;p[1].angle=-Math.PI/2;}
 if(id==='cannon')a.limit=9;
 function end(s){if(a.end===null){a.end=s;fx('goal',160,160);}}
 function point(s){score[s]++;fx('pop',p[s].x,p[s].y);}
 function change(){a.turn=1-a.turn;a.limit=id==='tower'?Math.max(2.4,6-a.tower.length*.15):9;a.wind=Math.sin(a.t*2.3)*45;aim.fill(null);}
 function release(s,x,y){
   const v=p[s],dx=x-v.x,dy=y-v.y,d=D(dx,dy)||1;
   if(id==='bomb'&&b.owner===s){
     b.owner=-1;b.last=s;a.free=.23;
     b.vx=dx/d*306;b.vy=dy/d*306;
     if(d<12){b.vx=0;b.vy=306*v.dir;}
     fx('throw',v.x,v.y);return;
   }
   if(v.cd>0)return;
   if(id==='sumo'||id==='treasure'){
     const pull=id==='sumo',ax=pull?aim[s].x-x:dx,ay=pull?aim[s].y-y:dy;
     const speed=pull?Math.min(6,455/(D(ax,ay)||1)):320/d;
     if(D(ax,ay)<5)return;
     v.vx+=ax*speed;v.vy+=ay*speed;v.cd=pull?.67:1;fx('whoosh',v.x,v.y);
   }
 }
 function input(s,k,x,y){
   if(a.end!==null)return;
   if(k==='cancel'){aim[s]=null;return;}
   const v=p[s];
   if(id==='tower'||id==='cannon'){
     if(s!==a.turn||a.drop||a.shot)return;
     if(id==='tower'){
       if(k==='down'){a.drop={x:a.mx,y:32,w:85-a.tower.length*2,s};fx('pick',a.mx,32);}
       return;
     }
     if(k==='down')aim[s]={x,y,u:x,v:y};
     if(aim[s]){
       const z=aim[s];z.u=x;z.v=y;
       if(k==='up'){
         const speed=gun(s,z);
         a.shot={x:s?282:38,y:227,...speed};aim[s]=null;fx('boom',a.shot.x,227);
       }
     }
     return;
   }
   if(k==='down'){
     aim[s]={x,y,u:x,v:y};
     if(id==='spin'&&!v.cd){v.cd=.66;fx('pick',v.x,v.y);}
   }
   if(aim[s]){
     aim[s].u=x;aim[s].v=y;
     if(k==='up'){release(s,x,y);aim[s]=null;}
   }
 }
 function stack(dt){
   const n=a.tower.length;
   a.mx=160+107*Math.sin(a.t*(1.64+n*.14));
   if(!a.drop){if((a.limit-=dt)<=0)end(1-a.turn);return;}
   const h=270-21*Math.min(n,9);
   if((a.drop.y+=dt*530)<h)return;
   a.tower.push(a.drop);a.drop=null;fx('hit',a.tower[n].x,h);
   let total=0,weight=0;
   for(let i=n;i>0;i--){
     const r=a.tower[i],z=a.tower[i-1];
     total+=r.x*r.w;weight+=r.w;
     const center=total/weight;
     if(Math.abs(center-z.x)>z.w/2||Math.abs(center-r.x)>r.w/2){
       a.fall=center>z.x?1:-1;return end(1-a.turn);
     }
   }
   score[a.turn]++;if(n===18)return end(-1);change();
 }
 function artillery(dt){
   const q=a.shot;
   if(!q){if((a.limit-=dt)<=0){aim[a.turn]=null;change();}return;}
   q.vx+=a.wind*dt;q.vy+=285*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;
   a.trail.push({x:q.x,y:q.y});if(a.trail.length>16)a.trail.shift();
   const enemy=1-a.turn,cx=enemy?282:38,i=Math.floor((278-q.y)/30);
   if(Math.abs(q.x-160)<20&&a.wall[i])a.wall[i]=false;
   else if(Math.abs(q.x-cx)<34&&q.y>272-30*a.fort[enemy]&&q.y<285){
     a.fort[enemy]--;score[a.turn]++;if(!a.fort[enemy])end(a.turn);
   }else if(q.y<282&&q.x>=0&&q.x<=320)return;
   fx('boom',q.x,q.y);a.shot=null;a.trail=[];change();
 }
 function update(dt){
   if(a.end!==null)return;
   a.t+=dt;a.left-=dt;a.free=Math.max(0,a.free-dt);
   if(a.left<=0){
     if(id==='ice'||id==='sumo')p.forEach((v,s)=>score[s]=Math.round(160-D(v.x-160,v.y-160)));
     return end(Math.abs(score[0]-score[1])<.001?-1:score[0]>score[1]?0:1);
   }
   if(id==='tower')return stack(dt);
   if(id==='cannon')return artillery(dt);
   a.rim=id==='ice'?145-11*Math.floor(a.t/2.6):145;
   a.angle+=dt*(1.9+a.t*.126);
   for(let s=0;s<2;s++){
     const v=p[s],z=aim[s],speed=id==='ice'?245:id==='treasure'&&b.owner===s?520:990;
     v.cd=Math.max(0,v.cd-dt);v.hit=Math.max(0,v.hit-dt);
     if(id==='spin'){
       v.z=Math.max(0,Math.sin((.66-v.cd)*Math.PI/.54))*38;
       if(z)v.angle+=cap(z.u-z.x,-36,36)*dt*.04*(s?1:-1);
       const delta=Math.atan2(Math.sin(v.angle-a.angle),Math.cos(v.angle-a.angle));
       if(Math.abs(delta)<.19&&!v.hit&&v.z<12){v.hit=.66;v.angle+=.36;point(1-s);}
       v.x=160+96*Math.cos(v.angle);v.y=160+96*Math.sin(v.angle);continue;
     }
     if(z&&id!=='sumo'&&!v.hit){
       const dx=z.u-v.x,dy=z.v-v.y,n=Math.max(24,D(dx,dy));
       v.vx+=dx/n*speed*dt;v.vy+=dy/n*speed*dt;
     }
     const slow=Math.exp(-dt*(id==='ice'?.87:id==='sumo'?1.95:v.cd>.78?2:6.4));
     v.x+=v.vx*dt;v.y+=v.vy*dt;v.vx*=slow;v.vy*=slow;
     if(id==='ice'||id==='sumo'){
       if(D(v.x-160,v.y-160)>a.rim+3)return end(1-s);
     }else{
       v.x=cap(v.x,15,305);v.y=cap(v.y,15,305);
     }
     if(id==='paint'){
       const col=Math.floor(v.x/16),row=Math.floor(v.y/16);
       for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
         if(col+i<0||col+i>=20||row+j<0||row+j>=20||i*j)continue;
         const k=(row+j)*20+col+i,prev=a.tiles[k];
         if(prev!==s){if(prev>=0)score[prev]--;score[s]++;a.tiles[k]=s;}
       }
     }
   }
   const u=p[0],v=p[1],dx=v.x-u.x,dy=v.y-u.y,d=D(dx,dy)||.001;
   if(d<34&&Math.abs(u.z-v.z)<16){
     if(id==='spin'){const k=Math.sin(u.angle-v.angle)>0?1:-1;u.angle+=k*.024;v.angle-=k*.024;return;}
     const nx=dx/d,ny=dy/d,impact=(u.vx-v.vx)*nx+(u.vy-v.vy)*ny;
     for(let s=0;s<2;s++){
       const r=p[s],dir=s?1:-1;
       r.x+=dir*nx*(34-d)/2;r.y+=dir*ny*(34-d)/2;
       if(impact>0){r.vx+=dir*nx*impact*1.08;r.vy+=dir*ny*impact*1.08;}
     }
     if(impact>40){
       fx('hit',u.x+dx/2,u.y+dy/2);
       if(id==='treasure'&&b.owner>=0&&!a.free){
         b.owner=1-b.owner;a.free=.95;p[1-b.owner].hit=.32;fx('item',b.x,b.y);
       }
     }
   }
   if(id!=='bomb'&&id!=='treasure')return;
   if(b.owner>=0){
     b.x=p[b.owner].x;b.y=p[b.owner].y;
     if(id==='treasure'&&(score[b.owner]+=dt)>=8)end(b.owner);
   }else{
     b.x+=dt*b.vx;b.y+=dt*b.vy;
     for(const l of ['x','y'])if(b[l]<9||b[l]>311){
       b[l]=cap(b[l],9,311);b['v'+l]*=-.85;fx('wall',b.x,b.y);
     }
     for(let s=0;s<2;s++)if((!a.free||s!==b.last)&&D(b.x-p[s].x,b.y-p[s].y)<25){
       if(id==='bomb'&&b.last===1-s&&D(b.vx,b.vy)>65){
         point(1-s);if(score[1-s]===3)end(1-s);p[s].hit=.33;
       }
       b.owner=s;b.vx=b.vy=0;a.free=.48;fx('item',b.x,b.y);break;
     }
   }
 }
 // No input queue, hidden timers or random outcome is included.
 const view=()=>({id,t:a.t,turn:a.turn,mx:a.mx,top:a.tower.at(-1).x,busy:!!(a.drop||a.shot),wind:a.wind,
    p:p.map(({x,y,vx,vy,cd,angle})=>({x,y,vx,vy,cd,angle})),ball:{...b},angle:a.angle,tiles:id==='paint'?a.tiles.slice():null});
 return {a,input,update,view};
}
export function gun(s,z){
 return {vx:(s?-1:1)*cap(Math.abs(z.u-z.x)*2.1,52,286),vy:-cap((z.y-z.v)*2.1,42,340)};
}
export function rival(lv,random=Math.random){
 let rest=0,last=null,dwell=0;
 return (dt,view)=>{
   if(!view||(rest-=dt)>0)return [];
   rest=[0,.37,.25,.16][lv]*(.84+.34*random());
   const a=last;last=view;if(!a)return [];
   const {id,p,ball:b}=a,m=p[1],z=p[0],noise=()=> (random()-.5)*[0,92,55,26][lv];
   const tap=(x,y)=>[['down',x,y],['up',x,y]];
   if(id==='tower'||id==='cannon'){
     if(!a.turn||a.busy){dwell=0;return [];}
     dwell+=rest;
     if(id==='tower'){
       const drift=107*(1.7+Math.floor(a.t/4)*.14)*Math.cos(a.t*(1.78))*rest;
       if(Math.abs(a.mx+drift-a.top+noise()*.36)<28||dwell>2.7){dwell=0;return tap(160,160);}
     }else if(dwell>.82){
       dwell=0;return [['down',270,245],['up',183+a.wind*.24+noise()*.45,146+noise()*.55]];
     }
     return [];
   }
   if(id==='spin'){
     const delta=(m.angle-a.angle+Math.PI*20)%(Math.PI*2);
     if(!m.cd&&delta<(1.9+.126*a.t)*(rest+.4)+noise()*.008)return tap(m.x,m.y);
     return [];
   }
   if(id==='sumo'){
     if(m.cd)return [];
     const dx=z.x-m.x+noise(),dy=z.y-m.y+noise(),n=Math.max(1,D(dx,dy));
     return [['down',160,160],['up',160-60*dx/n,160-60*dy/n]];
   }
   let x=z.x,y=z.y;
   if(id==='paint'){
     let best=-Infinity;
     for(let i=0;i<20;i++){
       const k=Math.floor(random()*400),u=k%20*16+8,v=Math.floor(k/20)*16+8;
       const score=(a.tiles[k]===1?-400:0)+(a.tiles[k]===0?70:0)-D(u-m.x,v-m.y);
       if(score>best){best=score;x=u;y=v;}
     }
   }else if(id==='ice'){x=160+(x-160)*.65-m.vx*.34;y=160+(y-160)*.65-m.vy*.34;}
   else if(b.owner<0){x=b.x;y=b.y;}
   else if(id==='treasure'&&b.owner===1){x=160+130*Math.cos(a.t*1.21);y=160+130*Math.sin(a.t*1.21);}
   const tx=cap(x+noise()*.48,0,320),ty=cap(y+noise()*.48,0,320);
   if(id==='bomb'&&b.owner===1||id==='treasure'&&b.owner===0&&D(x-m.x,y-m.y)<110)return tap(tx,ty);
   return [['down',tx,ty]];
 };
}
