import {mount,clamp,shuffle,rnd,ink,gold,mint,ice,pink,teams} from './stage.js';
import {chunkSentences,ROLES} from '../../../../../../series/data/chunk_sentences.js';
export const launch=host=>mount(host,game);
function game(e){
  const {opt:o,host,box,dot,grad,wrap,label,line,two,sound,g}=e;
  const pool=chunkSentences(),goal=o.trial?60:(o.to||5)*30,L=o.lv||1;
  const books=[[],[]],slots=[[],[]];
  function newOrder(l,i){
    const book=books[l];
    if(!book[i]){
      const limit=L+l+2;
      let bag=pool.filter(q=>l?q.n>=limit:q.n<=limit&&q.n>=limit-1);
      if(!bag.length)bag=pool;
      book[i]=shuffle(bag).find(q=>q!==book[i-1])||bag[0];
    }
    const q=book[i];
    slots[l][i]??=shuffle(q.roles.map((_,k)=>k));
    return {q,i,order:slots[l][i],pieces:q.roles.map(r=>q.chunks.find(c=>c.role===r)),step:0,pay:q.n*10+(l?10:0),time:18+q.n*3};
  }
  const players=[0,1].map(()=>({orders:[newOrder(0,0),newOrder(1,0)],sel:0,lock:0,tip:0,popup:0}));
  let wait=2,win=false;
  function take(s,c,x,y){
    const p=players[s],j=p.sel,r=p.orders[j];if(win||p.lock)return;
    if(r.pieces[r.step]?.en!==c.en){
      p.lock=.28;if(!s||two){sound('ng');e.burst(s,x,y,pink,7,'順番！');}return;
    }
    p.tip=0;r.step++;
    if(!s||two){sound('pick');e.burst(s,x,y,mint,8);}
    if(r.step===r.q.n){
      const n=r.pay+(r.time>0?10:0);e.scores[s]+=n;
      p.popup=1.25;p.last=r.q.en;p.gain=n;
      if(!s||two){
        sound('point');if(o.say!==0)e.say(r.q.en);
        host.learn?.({kind:'sentence',en:r.q.en,ja:r.q.ja,src:'チャンク工場'});
      }
      p.orders[j]=newOrder(j,r.i+1);p.sel=1-j;
      if(e.scores[s]>=goal){win=true;e.end('売上 '+e.scores.join('円 ／ ')+'円');}
    }
  }
  function tick(dt){
    for(const p of players){
      for(const k of ['tip','popup','lock'])p[k]=Math.max(0,p[k]-dt);
      for(const r of p.orders)r.time=Math.max(0,r.time-dt);
    }
    if(!two&&(wait-=dt)<=0){
      const p=players[1];
      if(Math.random()<.18)p.sel=1-p.sel;
      const r=p.orders[p.sel];take(1,r.pieces[r.step]);
      wait=e.cpu(2.9,1.86,1.22)*rnd(.55,1.6);
    }
  }
  function draw(s,h){
    const p=players[s],r=p.orders[p.sel],small=h<480;
    const top=50,th=clamp(h*.193,64,148),mid=top+th,belt=mid+clamp(h*.165,55,135),bottom=h-42;
    box(0,0,360,h,grad(0,h,'#252251','#39738a','#13374f'));
    e.hud(s,'工場  ¥'+goal,'売上レース');
    p.orders.forEach((v,j)=>{
      const x=6+176*j,chosen=p.sel===j;
      e.button(s,[x,top,172,th],null,()=>{p.sel=j;p.tip=0;sound('tap');},chosen?'#fff8dc':'#bcdae3');
      const a=x+17,b=top+17;
      dot(a,b,12,j?pink:ice,ink);dot(a-4,b,1.8,ink);dot(a+4,b,1.8,ink);line(ink,1.6,a-2,b+4,a+2,b+4);
      label('¥'+v.pay+(v.time?'  +10':'')+'   '+v.step+'/'+v.q.n,x+101,b,14,ink,127);
      wrap(v.q.ja,x+86,top+th*.59+4,small?12:16,ink,156,small?2:3);
      if(chosen)box(x+3,top+1,166,th-5,null,11,gold,4);
      e.meter(x+10,top+th-11,152,4,v.time/(18+v.q.n*3),'#ff7339');
    });
    const next=r.pieces[r.step],show=o.hint==='full'||p.tip;
    box(9,mid+3,342,belt-mid-6,'#061e31',14,p.lock?pink:'#74b6bc');
    label(p.lock?'語順をもう一度！':show?'次は '+ROLES[next.role].name:'注文 '+(p.sel+1)+'   英語の順にタップ',180,mid+16,13,gold);
    wrap(r.pieces.slice(0,r.step).map(c=>c.en).join(' ')||'…',180,mid+(belt-mid)*.64,small?14:19,'white',324,small?1:3);
    const pieces=p.orders.flatMap(v=>v.order.map(k=>k<v.step?null:v.pieces[k]));
    // 2本の逆向きのベルト。左右端で同じカードを折り返し表示する
    const rows=pieces.length>8?3:2,rh=(bottom-belt)/rows;
    for(let l=0;l<rows;l++){
      const y=belt+rh*l,set=pieces.filter((_,i)=>i%rows===l),span=Math.max(360,set.length*114);
      box(0,y+3,360,rh-7,grad(y,rh,'#163340','#092133','#39516b'),5);
      for(let n=0;n<15;n++)box((n*28+e.t*30*(l%2?-1:1)%420+420)%420-25,y+6,5,rh-16,'#ffffff20',3);
      set.forEach((c,i)=>{
        if(!c)return;
        const x=((i*span/set.length+e.t*24*(l%2?-1:1)+span*200+63)%span);
        for(const cx of [x-span,x,x+span]){
          if(cx< -52||cx>412)continue;
          const rect=[cx-53,y+6,106,rh-13];
          e.button(s,rect,null,()=>take(s,c,cx,y+rh/2),p.tip&&next===c?gold:'#fffdf3');
          wrap(c.en,cx,y+rh*.48,Math.min(17,rh*.32),ink,97,rh>56?2:1);
        }
      });
    }
    if(o.hint!=='off')e.button(s,[7,h-40,88,38],'ヒント',()=>p.tip=1.6,gold,13);
    e.button(s,[100,h-40,254,38],p.popup?'出荷！ +¥'+p.gain+'   '+p.last:'▶ 注文を聞く',()=>e.say(r.q.en),p.popup?mint:ice,14);
  }
  return {title:'チャンク工場',guide:'上の注文を選び、流れる材料を英語の順にタップ！ 時間内なら10円ボーナス。',tick,draw};
}
