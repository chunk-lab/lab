// Rules use the same 320 x 300 arena, seed, fixed steps and input path for
// both contestants. Only view() crosses the boundary to the CPU controller.
export const events={
  balloon:['バルーンスラッシュ','風船をなぞって割る！ 金は＋3、トゲは−2','POP','#ff6997','#6844cc'],
  jet:['スターライダー','左右にドラッグ。星を集めて岩をよけよう','JET','#74f6ff','#193d9e'],
  shot:['カーブシュート','上にフリックしてキーパーを抜こう！','GOAL','#7effba','#137c79'],
  chef:['バーガータワー','注文を左から見て、同じ具材を順番にタップ','COOK','#ffca62','#d95645'],
  stars:['星座リンク','1から6まで、数字の順に星をなぞろう','LINK','#c3a6ff','#41248a'],
  blocks:['ブロックブラスト','左右にスライド。パドルの端で角度を変えよう','BREAK','#83fff2','#325bb8'],
  ghost:['ゴーストハント','お手本と同じ顔をタップ。全員つかまえよう','HUNT','#ffc578','#963ea4']
};
const limit=(x,a,b)=>Math.min(b,Math.max(a,x));
const dist=(a,x,y)=>Math.hypot(x-a.x,y-a.y);
function random(seed){
  let x=seed|0;return ()=>{x=(Math.imul(1664525,x)+1013904223)|0;return (x>>>0)/4294967296;};
}
function sample(n,r){
  const a=Array.from({length:n},(_,i)=>i);
  for(let k=n-1;k>0;k--){const j=Math.floor(r()*(k+1));[a[k],a[j]]=[a[j],a[k]];}
  return a;
}
export function field(id,seed,feedback=()=>{}){
  const r=random(seed),int=n=>Math.floor(r()*n);
  let t=0,spawn=0,seq=0,pointer=null,hold=0;
  const a={id,pts:0,streak:0,things:[],x:160,target:160,flash:0,trail:[],time:0};
  const win=(d,x,y,sound)=>{
    const plus=d>0;
    a.streak=plus?a.streak+1:0;a.pts=Math.max(0,a.pts+d);
    a.flash=plus?.13:-.23;feedback(d,x,y,sound||(plus?'pop':'ng'));
  };
  function next(){
    a.things=[];
    if(id==='stars'){
      a.path=[];
      for(const [i,q] of sample(9,r).slice(0,6).entries())a.things.push({x:55+105*(q%3)+r()*24-12,y:54+94*Math.floor(q/3)+r()*24-12,n:i+1});
    }
    if(id==='chef'){
      a.stack=[];a.order=Array.from({length:5},()=>int(4));
      a.things=Array.from({length:4},(_,i)=>({x:43+i*78,y:249,k:i}));
    }
    if(id==='ghost'){
      a.find=int(4);a.left=3;
      for(const [i,q] of sample(9,r).entries())a.things.push({x:55+105*(q%3),y:96+76*Math.floor(q/3),k:i<3?a.find:(a.find+1+int(3))%4,phase:r()*6.28});
    }
    if(id==='shot'){a.ball={x:160,y:251};a.keeper=160;a.phase=r()*6.28;}
    if(id==='blocks'){
      for(let j=0;j<5;j++)for(let k=0;k<7;k++)
        a.things.push({x:31+43*k,y:34+24*j,k:(j+Math.floor(k/2))%5});
      serve();
    }
  }
  function serve(){const dir=int(2)?1:-1;a.ball={x:a.x,y:233,vx:dir*105,vy:-212};}
  next();
  function update(dt){
    a.time=t+=dt;hold=Math.max(0,hold-dt);
    if(!hold&&a.cleared){a.cleared=false;next();}
    a.flash=Math.sign(a.flash)*Math.max(0,Math.abs(a.flash)-dt);
    a.trail=a.trail.filter(p=>t-p.t<.18);
    if(id==='balloon'||id==='jet'){
      const jet=id==='jet';
      if(t>=spawn){
        if(jet){
          const [i,j]=sample(5,r);
          a.things.push({x:40+60*i,y:-18,v:146+5*t,k:1},{x:40+60*j,y:-18,v:146+5*t,k:-1});
          spawn+=.68;
        }else{
          const side=(seq*3+int(2))%5;
          a.things.push({x:38+side*61,y:332,v:93+r()*32+2*t,k:seq%7===4?-1:seq%6===1?3:1,col:int(4),phase:r()*6.28});
          spawn+=.32;seq++;
        }
      }
      a.x+=limit(a.target-a.x,-325*dt,325*dt);
      for(const b of a.things){
        b.y+=b.v*dt*(jet?1:-1);if(!jet)b.x+=Math.cos(b.phase+t*3)*dt*23;
        if(jet&&dist(b,a.x,245)<29){b.out=true;win(b.k>0?2:-2,b.x,b.y);}
      }
      a.things=a.things.filter(b=>!b.out&&b.y>=-31&&b.y<=334);
    }else if(id==='shot'){
      const b=a.ball;
      a.keeper=160+79*Math.sin(a.phase+t*2.55);
      if(b.fly){
        b.f+=dt*2.6;const f=Math.min(1,b.f);
        b.x=160+(b.aim-160)*f+Math.sin(f*Math.PI)*b.bend;b.y=251-205*f;
        if(f>.82&&!b.checked){
          b.checked=true;
          if(Math.abs(a.keeper-b.x)<37){b.save=true;b.fly=false;hold=.4;win(0,b.x,70,'wall');}
        }
        if(f>=1&&b.fly){
          b.fly=false;b.goal=Math.abs(b.x-160)<122;hold=.35;win(b.goal?3:0,b.x,45,b.goal?'goal':'wall');
        }
      }else if(!hold&&!pointer)Object.assign(a,{ball:{x:160,y:251}});
    }else if(id==='blocks'){
      a.x+=limit(a.target-a.x,-435*dt,435*dt);
      const b=a.ball;if(hold)return;
      b.x+=b.vx*dt;b.y+=b.vy*dt;
      if(b.x<13||b.x>307){b.x=limit(b.x,13,307);b.vx*=-1;}
      if(b.y<12){b.y=12;b.vy=Math.abs(b.vy);}
      if(b.vy>0&&b.y>=248&&b.y<=260&&Math.abs(b.x-a.x)<49){
        b.vx=limit((b.x-a.x)*5.1,-210,210);b.vy=-Math.sqrt(280*280-b.vx*b.vx);b.y=247;
        feedback(null,b.x,b.y,'wall');
      }
      if(b.y>309){hold=.48;win(-1,a.x,260);serve();}
      const hit=a.things.find(v=>Math.abs(v.x-b.x)<26&&Math.abs(v.y-b.y)<16);
      if(hit){
        if(Math.abs(hit.x-b.x)>24)b.vx*=-1;else b.vy*=-1;
        a.things.splice(a.things.indexOf(hit),1);win(1,hit.x,hit.y,'hit');
        if(!a.things.length)next();
      }
    }else if(id==='ghost')for(const b of a.things)b.dy=6*Math.sin(t*3+b.phase);
  }
  function input(type,x,y){
    if(type==='cancel'){pointer=null;a.aim=null;return;}
    if(type==='down')pointer={x,y,firstX:x,firstY:y,valid:dist(a.ball||{},x,y)<61};
    if(!pointer)return;
    if(id==='jet'||id==='blocks')a.target=limit(x,id==='jet'?19:43,id==='jet'?301:277);
    else if(id==='shot'){
      if(pointer.valid&&!hold&&!a.ball.fly){
        a.aim={x,y};
        if(type==='up'&&pointer.firstY-y>29){
          const dx=x-pointer.firstX,dy=pointer.firstY-y;
          Object.assign(a.ball,{fly:true,aim:160+205*dx/dy,f:0,bend:limit((pointer.x-x)*.6,-28,28)});
          feedback(null,160,235,'throw');
        }
      }
    }else if(!hold&&(id==='balloon'||id==='stars')){
      const steps=Math.ceil(Math.hypot(x-pointer.x,y-pointer.y)/8)||1;
      for(let i=1;i<=steps;i++){
        const u=pointer.x+(x-pointer.x)*i/steps,v=pointer.y+(y-pointer.y)*i/steps;
        a.trail.push({x:u,y:v,t});if(a.trail.length>30)a.trail.shift();
        if(id==='balloon'){
          const b=a.things.find(b=>b.y<315&&dist(b,u,v)<(b.k<0?20:27));
          if(b){a.things.splice(a.things.indexOf(b),1);win(b.k<0?-2:b.k,b.x,b.y);}
        }else{
          const b=a.things[a.path.length];
          if(dist(b,u,v)<29){
            a.path.push(b);win(b.n===6?4:1,b.x,b.y,b.n===6?'point':'pick');
            if(b.n===6){hold=.36;a.cleared=true;break;}
          }
        }
      }
    }else if(!hold&&type==='down'&&(id==='chef'||id==='ghost')){
      const chef=id==='chef',b=a.things.find(b=>dist(b,x,y-(b.dy||0))<(chef?39:34));
      if(b){
        if(chef?b.k===a.order[a.stack.length]:b.k===a.find){
          if(chef)a.stack.push(b.k);else{a.left--;a.things.splice(a.things.indexOf(b),1);}
          const done=chef?a.stack.length===5:!a.left;
          win(done?4:1,b.x,b.y,done?'point':'pick');
          if(done){hold=.42;a.cleared=true;}
        }else{win(-1,b.x,b.y);hold=.25;}
      }
    }
    if(type==='up'){pointer=null;a.aim=null;}else{pointer.x=x;pointer.y=y;}
  }
  // Copy screen positions, never object references, timers, future course or seed.
  function view(){
    const {id,x,ball,keeper,order,stack,find,path,things}=a;
    return {id,x,ball:ball&&ball.y<=300?{x:ball.x,y:ball.y}:null,keeper,
      order:order?.slice(stack.length),find,number:(path?.length||0)+1,
      things:things.filter(q=>q.y>=0&&q.y<=300).map(q=>({x:q.x,y:q.y+(q.dy||0),k:q.k,n:q.n}))};
  }
  return {a,update,input,view};
}

// Observe, wait, then execute a fallible gesture at the old position.
// The controller has no reference to either game instance or the other player.
export function rival(level,random=Math.random){
  let wait=0,action=null,lastKeeper=null;
  const pace=[0,.63,.44,.30][level],scatter=[0,22,14,8][level];
  const noise=()=>random()-.5;
  function decide(v,before){
    const {id,things,ball}=v,miss=random()<[0,.22,.125,.06][level];
    let b;
    if(id==='shot'){
      if(!ball||ball.y!==251)return null;
      const movingRight=v.keeper>(lastKeeper??160);
      const right=(level>1&&lastKeeper!=null)?movingRight:v.keeper>160;
      const dx=(right?-1:1)*(miss?-1:1)*([0,79,89,107][level]+noise()*scatter*4);
      return [['down',160,251],['move',160+dx,46],['up',160+dx,46]];
    }else if(id==='blocks'&&ball)b={x:ball.x+noise()*32,y:260};
    else if(id==='jet')b=things.filter(q=>q.k===(miss?-1:1)&&q.y<232).sort((a,b)=>b.y-a.y)[0];
    else if(miss)b=things[Math.floor(random()*things.length)];
    else if(id==='stars')b=things.find(q=>q.n===v.number);
    else if(id==='ghost')b=things.find(q=>q.k===v.find);
    else if(id==='chef')b=things.find(q=>q.k===v.order[0]);
    else if(id==='balloon'){
      const b0=things.filter(q=>q.k>0&&q.y>35).sort((a,b)=>b.k-a.k||a.y-b.y)[0];
      if(b0)b={x:b0.x,y:b0.y-pace*58};
    }
    if(!b)return null;
    const x=limit(b.x+noise()*scatter*2,2,318),y=limit(b.y+noise()*scatter*2,2,298);
    return [['down',x,y],['up',x,y]];
  }
  return (dt,visible)=>{
    const before=lastKeeper;lastKeeper=visible.keeper;
    wait-=dt;if(wait>0)return [];
    if(!action){
      action=decide(visible,before);
      wait=(action?pace*(visible.id==='blocks'?.48:visible.id==='shot'?[0,1.52,1.72,1.34][level]:.67):.14)*(1+noise()*.46);
      return [];
    }
    const out=action;action=null;wait=pace*(.40+random()*.25);
    return out;
  };
}
