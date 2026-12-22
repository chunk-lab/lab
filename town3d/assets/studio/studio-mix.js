import {foundationUI,stanceGrid} from './foundation-ui.js';
import {presets} from './pose-maker.js';
import {all,lower,subsets} from './parts.js';
import {hands,encode} from './hands.js';
import {isoIds,isolations} from './routine.js';
import {empty,clamp,joints,round} from './animation.js';
import {cycle} from './live.js';
import {defaultMic} from './performance.js';
import {ease,reflected,overlaps,endOf} from './studio-track.js';

const beat=60/176;
const choices={全身:all,右腕:subsets.右腕,左腕:subsets.左腕,両腕:subsets.両腕,頭:[4,5],胸:[1,2,3],腰:[0,18],右脚:[12,13,14],左脚:[15,16,17],両脚:subsets.両脚,下半身:lower,上半身:subsets.上半身,右手:[8,20],左手:[11,19]};
const modeNames=['ポーズ','動き','コピー','つなぎ','合成中'];
const cats=['姿勢','腕','ひじ','手首','指','頭','胸','腰','脚','ひざ','足先','自作'];
const joint=[0,6,7,8,8,5,3,0,12,13,14];
const sides=[1,2,3,4,8,9,10];
const same=(a,b)=>a.length===b.length&&a.every(j=>b.includes(j));
const fmt=n=>n.toFixed(2);
const title=ids=>Object.keys(choices).find(k=>same(choices[k],ids))||
  (ids.length===1?[...joints,'腰位置','左指','右指'][ids[0]]:ids.length+'部位');
function el(parent,tag,cls='',text){
  const e=document.createElement(tag);e.className=cls;
  if(text!=null)e.textContent=text;
  parent.append(e);return e;
}
function button(parent,name,fn,cls=''){
  const b=el(parent,'button',cls,name);b.onclick=fn;return b;
}
function select(parent,name,options,index,fn){
  const s=el(parent,'select');s.setAttribute('aria-label',name);
  options.forEach((v,i)=>s.add(new Option(v,i)));s.selectedIndex=index;s.onchange=()=>fn(+s.value);return s;
}
function number(parent,name,n,fn,min=0,max=240,step=.01){
  const input=el(parent,'input');input.type='number';input.min=min;input.max=max;input.step=step;
  input.value=round(n);input.setAttribute('aria-label',name);input.onchange=()=>fn(clamp(+input.value,min,max));return input;
}
export function studioMix({app,rig,anim,audio,songTime,clipTime,clip,song,t,lo,hi,locks,male,catalog,cues,library,data,builtin,names,savePose,drag,cancel,save}){
  const D=clip.duration,view=app.querySelector('#view');
  const head=el(app,'div','smHead'),dock=el(app,'div','smDock'),tools=el(view,'div','smTools');
  app.classList.add('making','studioMix');
  let a=hi>lo?lo:Math.min(t,D-.08),b=hi>lo?hi:Math.min(D,a+4*beat),time=a;
  let span=Math.min(D,Math.max(b-a+beat,8*beat)),start=clamp(a-span*.15,0,D-span);
  let page='ポーズ',category=0,side='両方',ids=all,motion='ダンス',source=0,buffer,selected=-1,sub='',replace='',playing=0,painting=0,notice;
  let rows=clip.studioMix||[],original=rows,prior,compare=false,pins=true,zoomed=false;
  const undo=[],redo=[],history=()=>({rows,a,b,time,selected});
  const songClip=()=>({...clip,studioMix:compare?prior||original:rows});
  const sample=(x=time,c=songClip())=>anim.sample(c,clamp(x,0,c.duration));
  const clone=p=>Object.assign(p.slice(),{equipment:p.equipment,mic:p.mic});
  const show=p=>rig.apply(p,true,male);
  // Store root positions in the same neutral frame as reusable live clips.
  const neutral=p=>anim.relative(p.slice());
  const mid=()=>a+(b-a)*.5;
  const available=list=>list.filter(j=>!locks.includes(j));
  const active=()=>rows[selected];
  function hint(msg){
    clearTimeout(notice);toast.textContent=msg;toast.hidden=false;notice=setTimeout(()=>toast.hidden=true,2400);
  }
  function keep(next,index=next.length-1){
    undo.push(history());redo.length=0;prior=rows;rows=next;selected=index;compare=false;
  }
  function transfer(from,to){
    if(!from.length)return;
    stop();to.push(history());prior=rows;
    ({rows,a,b,time,selected}=from.pop());compare=false;replace='';sub='';focus();render();
  }
  let soundtrack;
  function stop(){soundtrack?.pause();soundtrack=null;cancelAnimationFrame(playing);playing=0;play.textContent='▶ 再生';rig.pins(pins);}
  function loop(extra=false){
    stop();rig.pins(false);play.textContent='Ⅱ 停止';
    const x=extra?Math.max(0,a-.33):a,y=extra?Math.min(D,b+.33):b,begin=performance.now();
    const music=audio();
    if(music&&y-x>.16){
      soundtrack=music;music.currentTime=songTime(x);music.playbackRate=1;
      music.play().catch(()=>{if(soundtrack===music)soundtrack=null;});
    }
    function tick(now){
      if(document.hidden){stop();return;}
      if(soundtrack){
        if(soundtrack.ended||soundtrack.currentTime>=songTime(y)){
          soundtrack.currentTime=songTime(x);
          if(soundtrack.paused)soundtrack.play().catch(()=>soundtrack=null);
        }
        time=clamp(clipTime(soundtrack.currentTime),x,y);
      }else time=x+((now-begin)/1000)%(y-x);
      show(sample());cursor();playing=requestAnimationFrame(tick);
    }
    playing=requestAnimationFrame(tick);
  }
  function focus(){span=Math.min(D,Math.max(span,b-a+.15));start=clamp(mid()-span/2,0,D-span);}
  function setRange(x,y,fit=false){
    stop();a=round(clamp(x,0,D-.04));b=round(clamp(y,a+.04,D));time=a;
    selected=-1;replace='';compare=false;if(fit)focus();render();
  }
  function range(){return {at:a,length:round(b-a)};}
  function layer(obj){
    const fade=Math.min(.15,(b-a)*.22);
    return {...range(),enter:round(fade),leave:round(fade),style:'soft',...obj};
  }
  function add(v,key='',animate=false){
    if(!v.ids.length&&v.type!=='mic')return hint('対象の部位が固定中です');
    stop();
    if(v.p)v={...v,p:neutral(v.p),...(v.to?{to:neutral(v.to)}:{})};
    const next=rows.slice(),i=key&&key===replace&&active()?selected:rows.length;
    next[i]=v;keep(next,i);replace=key;time=mid();sync();show(sample());
    if(animate)loop(true);
  }
  function modify(props,preview=true){
    if(!active())return;
    stop();const next=rows.slice();next[selected]={...active(),...props};keep(next,selected);render();
    if(preview)loop(true);
  }
  function remove(i){
    stop();keep(rows.filter((_,k)=>i!==k),-1);replace='';sub='';render();
  }
  function go(next,detail=''){
    stop();page=next;sub=detail;replace='';compare=false;render();
  }
  function pick(list){
    if(!list.length)return hint('部位を選んでください');
    ids=list;replace='';rig.select(ids[0]);
    if(page==='ポーズ'&&sides.includes(category)){
      side=ids.some(j=>j>=6&&j<=8||j>=12&&j<=14||j===20)?
        ids.some(j=>j>=9&&j<=11||j>=15&&j<=17||j===19)?'両方':'右':'左';
    }
    render();
  }
  button(head,'取消',cancel,'quiet');
  const back=button(head,'↶',()=>transfer(undo,redo)),forward=button(head,'↷',()=>transfer(redo,undo));
  back.setAttribute('aria-label','一手戻す');forward.setAttribute('aria-label','やり直す');
  el(head,'strong','','振付スタジオ');
  button(head,'反映',()=>{stop();save(rows,a);},'accent');
  const part=button(tools,'全身',()=>go(page,sub==='parts'?'':'parts'),'on');
  button(tools,'マイク',()=>go(page,sub==='mic'?'':'mic'));
  const dots=button(tools,'操作点',()=>{pins=!pins;rig.pins(pins);sync();},'on');
  button(tools,'拡大',()=>{zoomed=!zoomed;rig.view(zoomed?'focus':'reset');});
  button(tools,'正面',()=>{zoomed=false;rig.view('reset');});
  const toast=el(view,'div','smToast');toast.hidden=true;
  const strip=el(dock,'div','smStrip'),bar=el(strip,'div','smBar');
  const play=button(bar,'▶ 再生',()=>playing?stop():loop(true),'on');
  const timing=button(bar,'',()=>go(page,sub==='range'?'':'range'),'smTime');
  const length=button(bar,'',()=>go(page,'range'),'violet');
  const before=button(bar,'比較',()=>{compare=!compare;sync();show(sample());});
  const line=el(strip,'div','smLine'),track=el(line,'div','smTrack'),band=el(line,'div','smBand');
  const left=el(line,'div','smGrip','┃'),right=el(line,'div','smGrip','┃'),needle=el(line,'i','smNeedle');
  left.setAttribute('aria-label','開始位置');right.setAttribute('aria-label','終了位置');
  const scrub=el(strip,'input','smScrub');scrub.type='range';scrub.min=0;scrub.max=D;scrub.step=.01;scrub.setAttribute('aria-label','曲内の位置');
  scrub.oninput=()=>{
    const n=clamp(+scrub.value,0,D-(b-a));setRange(n,n+b-a,true);
  };
  const nav=el(dock,'div','smNav'),tabs=modeNames.map(n=>button(nav,n,()=>go(n)));
  const panel=el(dock,'div','smPanel');
  const row=()=>el(panel,'div','smRow');
  const pct=x=>(x-start)/span*100+'%';
  function cursor(){
    needle.style.left=pct(time);timing.textContent=fmt(a)+' – '+fmt(b)+' 秒';
    length.textContent=fmt(b-a)+'s';scrub.value=a;
    left.style.left=pct(a);right.style.left=pct(b);band.style.left=pct(a);band.style.width=(b-a)/span*100+'%';
  }
  function sync(){
    back.disabled=!undo.length;forward.disabled=!redo.length;
    part.textContent=title(ids)+' ▾';dots.classList.toggle('on',pins);
    before.textContent=compare?'変更前':'比較';before.classList.toggle('violet',compare);
    tabs.forEach((v,i)=>v.classList.toggle('on',page===modeNames[i]&&!sub));
    tabs[4].textContent='合成中'+(rows.length?' '+rows.length:'');
    track.replaceChildren();
    for(const edge of anim.bars[song].edges)if(edge>=start&&edge<=start+span){
      const mark=el(track,'i');mark.style.left=pct(edge);
    }
    const blocks=(cues.steps.length?cues.steps:clip.parts).filter(v=>overlaps(v,start,start+span));
    for(const v of blocks){
      const box=el(track,'span','',v.label||v.name||'ステップ');
      box.style.left=pct(Math.max(start,v.at));box.style.width=(endOf(v)-Math.max(start,v.at))/span*100+'%';
    }
    rows.forEach((v,i)=>{
      if(!overlaps(v,start,start+span))return;
      const line=el(track,'b');line.style.cssText='left:'+pct(v.at)+';width:'+v.length/span*100+'%;bottom:'+(i%3*4+2)+'px;background:'+(i===selected?'#fff09c':v.type==='pose'?'#bd99ff':'#5ce3cf');
    });
    cursor();
  }
  let gesture;
  line.onpointerdown=e=>{
    e.preventDefault();stop();line.setPointerCapture(e.pointerId);
    const rect=line.getBoundingClientRect(),x=start+(e.clientX-rect.left)*span/rect.width;
    gesture={x:e.clientX,a,b,dx:span/rect.width,mode:e.target===left?'a':e.target===right?'b':x>=a&&x<=b?'move':'seek',seek:x};
  };
  line.onpointermove=e=>{
    const g=gesture;if(!g)return;
    const d=(e.clientX-g.x)*g.dx;if(Math.abs(d)<g.dx*3&&!g.moved)return;
    g.moved=true;
    if(g.mode==='a'){a=round(clamp(g.a+d,start,b-.04));time=a;}
    else if(g.mode==='b'){b=round(clamp(g.b+d,a+.04,start+span));time=b-.001;}
    else if(g.mode==='move'){a=round(clamp(g.a+d,start,start+span-(g.b-g.a)));b=round(a+g.b-g.a);time=a;}
    else time=clamp(g.seek+d,0,D);
    cursor();show(sample());
  };
  line.onlostpointercapture=()=>{
    if(!gesture)return;
    const g=gesture;gesture=null;
    if(!g.moved||g.mode==='seek'){
      time=clamp(g.moved?time:g.seek,0,D);
      if(time<a||time>b){const x=clamp(time,0,D-(b-a));return setRange(x,x+b-a,true);}
    }
    selected=-1;replace='';render();
  };
  function rangePanel(){
    const r=row();el(r,'span','','開始');number(r,'開始秒',a,n=>setRange(n,b,true),0,b-.04);
    el(r,'span','','終了');number(r,'終了秒',b,n=>setRange(a,n,true),a+.04,D);
    const beats=row();
    for(const n of [.5,1,2,4,8])button(beats,n+'拍',()=>setRange(a,a+n*beat,true));
    const opts=row();
    const block=[...clip.routine?.regions||[],...clip.routine?.steps||[],...cues.steps,...clip.parts].find(v=>v.at<=time&&endOf(v)>time);
    if(block)button(opts,'動き全体',()=>setRange(block.at,endOf(block),true));
    button(opts,'曲全体',()=>setRange(0,D,true));
    button(opts,'＋ 拡大',()=>{span=Math.max(.3,b-a+.04,span/2);focus();sync();});
    button(opts,'－ 縮小',()=>{span*=2;focus();sync();});
    button(row(),'この範囲で選ぶ',()=>go(page),'accent');
  }
  function partsPanel(){
    const wrap=el(panel,'div','smChoose');
    const map=el(wrap,'div','smMap');
    const lines=['M75 24L75 35','M75 61L75 92','M59 112H91','M49 55L19 105','M101 55L131 105',
      'M14 117L11 125','M136 117L139 125','M60 131L46 192','M90 131L104 192'];
    const regions=['頭','胸','腰','右腕','左腕','右手','左手','右脚','左脚'];
    map.innerHTML='<svg viewBox="0 0 150 208" aria-label="編集する部位">'+lines.map((d,i)=>{
      const on=choices[regions[i]].every(j=>ids.includes(j));
      return '<path role="button" data-zone="'+i+'" aria-label="'+regions[i]+'を選択" d="'+d+'" fill="none" stroke="'+(on?'#72efd9':'#9195c0')+'" stroke-linecap="round" stroke-width="'+[38,39,24,20,20,16,16,23,23][i]+'"/>';
    }).join('')+'</svg>';
    map.onclick=e=>{
      if(e.target.dataset.zone!=null){pick(choices[regions[e.target.dataset.zone]]);go(page);}
    };
    const grid=el(wrap,'div','smGrid');
    for(const [name,list] of Object.entries(choices))button(grid,name,()=>{pick(list);go(page);},same(ids,list)?'on':'');
    const r=row();
    select(r,'関節単位',['個別に選択',...joints,'腰位置','左指','右指'],0,i=>{if(i)pick([i-1]);});
    button(r,'複数選択',()=>go(page,'multi'));
    button(r,'完了',()=>go(page),'accent');
  }
  function multiPanel(){
    const r=row();button(r,'全選択',()=>pick(all));button(r,'選択解除',()=>{ids=[];render();});
    button(r,'完了',()=>ids.length?go(page):hint('部位を選んでください'),'accent');
    const grid=el(panel,'div','smGrid');
    [...joints,'腰位置','左指','右指'].forEach((n,i)=>button(grid,n,()=>{
      ids=ids.includes(i)?ids.filter(j=>j!==i):[...ids,i];render();
    },ids.includes(i)?'on':''));
  }
  function tiles(items,animate=false){
    const grid=el(panel,'div','smTiles'),cells=[];
    if(!items.length)el(grid,'small','','候補がありません');
    for(const v of items){
      const tile=button(grid,'',()=>{
        v.pick();
        for(const cell of cells)cell.tile.classList.toggle('on',cell.tile===tile);
      },active()?.name===v.name?'on':'');
      tile.title=v.name;
      const c=el(tile,'canvas');c.width=c.height=112;el(tile,'span','',v.name);
      if(v.favorite){
        const star=el(tile,'i','fbStar');
        const syncStar=()=>{star.textContent=stars.has(v.favorite)?'★':'☆';};
        syncStar();star.title='お気に入りを切り替える';
        star.onclick=e=>{
          e.stopPropagation();
          if(stars.has(v.favorite))stars.delete(v.favorite);else stars.add(v.favorite);
          try{localStorage.setItem(starKey,JSON.stringify([...stars]));}catch{hint('この端末への保存ができません');}
          syncStar();if(poseTab===2)render();
        };
      }
      cells.push({tile,c,v});
    }
    let clock=0,index=0;
    function paint(now){
      if(!grid.isConnected)return;
      if(now-clock>70){
        const frame=Math.floor(now/150)%12;
        const offset=grid.scrollTop;
        const visible=cells.filter(({tile})=>tile.offsetTop+tile.offsetHeight>offset&&tile.offsetTop<offset+grid.clientHeight+10);
        let count=0;
        for(let i=0;i<visible.length;i++){
          const cell=visible[(index+i)%visible.length],{c,v}=cell;
          if(cell.done&&!animate)continue;
          if(animate&&cell.cache?.[frame]){
            const ctx=c.getContext('2d');ctx.clearRect(0,0,c.width,c.height);
            ctx.drawImage(cell.cache[frame],0,0);continue;
          }
          if(count>=3)continue;
          if(v.hand!=null)rig.handTile(c,side==='左'?'l':'r',v.hand);
          else{
            const p=clone(v.frame(animate?frame/12:.5));p.fill(0,75,79);
            if(v.face){rig.apply(p,true,male,true);rig.closeup(c,'neck',true);}
            else rig.card(c,p,true,male,v.close);
          }
          if(animate){
            const cached=c.cloneNode();cached.getContext('2d').drawImage(c,0,0);
            (cell.cache??=[])[frame]=cached;
          }
          cell.done=true;count++;
        }
        if(animate)for(const cell of cells)if(cell.cache&&!visible.includes(cell))cell.cache=null;
        index+=count;clock=now;
        if(count)show(sample());
        if(!animate&&!count){painting=0;return;}
      }
      painting=requestAnimationFrame(paint);
    }
    grid.onscroll=()=>{if(!painting)painting=requestAnimationFrame(paint);};
    painting=requestAnimationFrame(paint);
  }
  let editing,poseTab=0;
  const starKey='town:studio:favoritePoses';
  let stars=new Set();
  try{stars=new Set(JSON.parse(localStorage.getItem(starKey)||'[]'));}catch{}
  function openBase(kind,old){
    stop();cancelAnimationFrame(painting);compare=false;
    const initial=sample(mid());
    if(old){
      const at=rows.indexOf(old);
      const frame=sample(mid(),{...clip,studioMix:rows.slice(0,at+1)});
      for(let i=0;i<75;i++)initial[i]=frame[i];
      initial[79]=frame[79];
    }
    editing=foundationUI({app,view,rig,male,initial,locks,existing:old,kind,
      range:fmt(a)+'〜'+fmt(b)+'秒',
      finish:value=>{
        editing();editing=null;rig.pins(pins);
        if(value){
          const ids=available(all);
          if(old){selected=rows.indexOf(old);replace='basic';}
          const entry=old?{...old}:{...layer({type:'pose',ids}),enter:0,leave:0};
          add({...entry,...value,name:'基本・'+value.name},'basic');
          page='ポーズ';sub='';poseTab=0;
        }
        render();
      }});
  }
  function posePanel(){
    const nav=row();
    ['基本姿勢','既存ポーズ','自作・お気に入り'].forEach((label,i)=>button(nav,label,()=>{
      poseTab=i;category=i===2?11:0;replace='';render();
    },poseTab===i?'on':''));
    if(!poseTab){
      const current=active()?.base?active():rows.findLast(v=>v.base&&overlaps(v,a,b));
      if(current)button(nav,'再編集',()=>{a=current.at;b=endOf(current);openBase(null,current);},'violet');
      stanceGrid(panel,k=>openBase(k));
      const r=row();
      button(r,'現在の姿勢を保存',()=>go(page,'store'));
      el(r,'small','','選択区間に全身で適用');
      return;
    }
    const top=row();
    select(top,'ポーズの種類',cats,category,i=>{category=i;poseTab=i===11?2:1;replace='';render();});
    if(sides.includes(category))for(const s of ['右','両方','左'])button(top,s,()=>{side=s;replace='';render();},side===s?'on':'');
    else button(top,'適用 '+title(ids),()=>go(page,'parts'),'on');
    button(top,'保存',()=>go(page,'store'));
    const base=sample(time),key='pose'+category+side+ids;
    const make=(name,pick,scope,opts={})=>({name,...opts,frame:pick,pick:()=>{
      const v=layer({name,type:'pose',p:pick().slice(),ids:available(scope)});
      add(v,key);
    }});
    if(category===11){
      const own=library.filter(v=>v.type==='ポーズ').map(v=>make(v.name,()=>sample(0,v.clip),ids));
      const saved=[...stars].filter(key=>key.startsWith('builtin:')).map(key=>+key.slice(8))
        .filter(i=>names[i]).map(i=>make(names[i],()=>builtin(i),ids,{favorite:'builtin:'+i}));
      if(!own.length&&!saved.length)el(panel,'small','','既存ポーズの ☆ を押すとここに追加されます');
      return tiles([...saved,...own]);
    }
    if(category===0){
      const cards=presets[0].map(([name,i])=>make(name,()=>{
        const p=clone(base);
        if(i>0)p.splice(0,75,...builtin(i).slice(0,75));
        else{
          for(let j=0;j<18;j++)p.splice(j*4,4,...rig.neutral(j));
          rig.apply(p,true,male,true);
          for(const s of [-1,1]){
            rig.poseLimb(p,s<0?6:9,[s*.14,-1,0]);
            rig.poseLimb(p,s<0?12:15,[i===-1?s*.34:0,-1,0]);
          }
        }
        rig.profile().settle(p,true);return p;
      },ids));
      return tiles(cards.concat(names.map((name,i)=>make(name,()=>builtin(i),ids,{favorite:'builtin:'+i}))));
    }
    const which=sides.includes(category)?(side==='両方'?[0,3]:side==='右'?[0]:[3]):[0];
    const list=which.flatMap(k=>{
      const j=joint[category]+k;
      return category===4?[k?19:20]:category===5?[4,5]:category===1||category===8?[j,j+1]:[j];
    });
    tiles(presets[category].map(([name,x,y,z])=>make(name,()=>{
      const p=clone(base);
      for(const k of which){
        const j=joint[category]+k,s=k?1:-1;
        const put=(i,q)=>p.splice(4*i,4,...q),dir=d=>d&&[d[0]*s,d[1],d[2]];
        const load=()=>rig.apply(p,true,male,true);load();
        if(category===1||category===8)rig.poseLimb(p,j,dir(x),dir(y));
        else if(category===2||category===9)rig.poseLimb(p,j-1,null,null,x);
        else if(category===4){const h=hands(p[79]);h[k?'l':'r']=x;p[79]=encode(h);}
        else if(category===5){
          for(const i of [4,5]){load();put(i,rig.neck(i,[x,y,z],male));}
        }else if(category===6||category===7){
          put(j,rig.neutral(j));load();rig.partMove(p,j,[0,0,0],[x,y,z],true,new Set(),[]);
        }else put(j,rig.rotate(j,rig.neutral(j),x,y*(x===0?1:-s)*Math.PI/180,'character'));
      }
      return p;
    },list,{face:category===5,close:[2,3,6].includes(category),hand:category===4?x:null})));
  }
  function motionPanel(){
    const r=row(),categories=['ダンス','ステップ','頭','腕・手','胸・腰','自作'];
    select(r,'動きの種類',categories,categories.indexOf(motion),i=>{
      motion=categories[i];replace='';ids=[all,lower,[4,5],subsets.両腕,[0,1,2,3,4,18],all][i];render();
    });
    button(r,title(ids)+' ▾',()=>go(page,'parts'),'on');
    button(r,'＋ 重ねる',()=>{replace='';hint('次の候補を別の動きとして追加します');});
    const key='motion'+motion+ids;
    function move(name,item){
      return {name,frame:u=>sample(u*item.duration,item),pick:()=>add(layer({type:'move',item,name,ids:available(ids),fit:'fit'}),key,true)};
    }
    if(motion==='自作')return tiles(library.filter(v=>v.type!=='ポーズ'&&v.clip?.duration).map(v=>move(v.name,v.clip)),true);
    if(motion==='ダンス')return tiles(catalog.acts.map((v,i)=>move(v.name,{...empty('d:'+(24+i),8*beat),revue:true})),true);
    if(motion==='ステップ')return tiles(catalog.steps.map((name,i)=>{
      const {beats,lead}=cycle(i);
      return move(name,{...empty('combo',beats*beat),step:i,sequence:[92],beats,lead,single:true});
    }),true);
    const kinds=motion==='頭'?[28,29,3,0,1,2]:motion==='腕・手'?[30,31,4,5,6,7,8,21,22,23,24]:[9,10,11,12,13,14,15,16,17,18,19,20,26,27];
    const base=sample();
    tiles(kinds.map(k=>{
      const name=isolations[k],scope=available(isoIds(k).filter(j=>ids.includes(j)));
      const v=layer({name,type:'iso',kind:k,ids:scope,period:beat*2,amp:1,style:'soft'});
      const c={...empty('gap',1),still:anim.relative(base.slice()),studioMix:[{...v,ids:isoIds(k),period:1,at:0,length:1,enter:0,leave:0}]};
      return {name,frame:u=>sample(u,c),pick:()=>scope.length?add(v,key,true):hint('適用部位を「全身」か対象の部位に変更してください')};
    }),true);
  }
  let from=0,to=0,fit=0,mirror=false,style=0,enter=.15,leave=.15,outside=false,targetOnly=false;
  function copyPanel(){
    const r=row(),sources=['現在の振付','ショート','ロング',...catalog.acts.map(v=>v.name)];
    select(r,'コピー元',sources,source,i=>{source=i;from=to=0;render();});
    button(r,'絵で選ぶ',()=>go(page,'sources'),'violet');
    button(r,title(ids)+' ▾',()=>go(page,'parts'),'on');
    const src=source===0?songClip():source<3?data(source===1?'short':'long'):empty('d:'+(source+21),8*beat);
    const cut=row();let x=source?from:a,y=source?to||src.duration:b;
    const film=el(panel,'div','smFilm');
    for(let i=0;i<6;i++){
      const canvas=el(film,'canvas');canvas.width=canvas.height=90;
      const at=source?src.duration*(i+.5)/6:x+(y-x)*(i+.5)/6;
      const p=sample(at,src);p.fill(0,75,79);
      rig.card(canvas,p,true,male);
      canvas.onclick=()=>{stop();show(sample(at,src));};
    }
    show(sample());
    if(source){
      const shade=el(film,'div','smBand'),lo=el(film,'b','smGrip','┃'),hi=el(film,'b','smGrip','┃');
      const mark=()=>{
        lo.style.left=shade.style.left=100*x/src.duration+'%';
        hi.style.left=100*y/src.duration+'%';shade.style.width=100*(y-x)/src.duration+'%';
      };
      mark();
      for(const grip of [lo,hi]){
        grip.onpointerdown=e=>{stop();grip.setPointerCapture(e.pointerId);};
        grip.onpointermove=e=>{
          if(!grip.hasPointerCapture(e.pointerId))return;
          const r=film.getBoundingClientRect(),at=round((e.clientX-r.left)/r.width*src.duration);
          if(grip===lo)x=clamp(at,0,y-.04);else y=clamp(at,x+.04,src.duration);
          mark();show(sample(grip===lo?x:y-.001,src));
          cut.querySelectorAll('input').forEach((v,i)=>v.value=round(i?y:x));
        };
        grip.onlostpointercapture=()=>{from=x;to=y;render();};
      }
      el(cut,'span','','元');
      number(cut,'コピー開始',x,n=>{from=n;render();},0,y-.04);
      el(cut,'span','','〜');
      number(cut,'コピー終了',y,n=>{to=n;render();},x+.04,src.duration);
      button(cut,'▶ 元',()=>{
        stop();const begin=performance.now();play.textContent='Ⅱ 停止';
        function tick(now){show(sample(x+(now-begin)/1000%(y-x),src));playing=requestAnimationFrame(tick);}
        playing=requestAnimationFrame(tick);
      });
    }else el(cut,'span','','上の帯でコピーする区間を指定');
    button(cut,'部位コピー',()=>{
      stop();const item=anim.capture(src,x,y);
      buffer={item,ids:ids.slice(),name:sources[source]+' '+fmt(x)+'〜'+fmt(y)+'秒'};
      mirror=false;source=0;replace='';render();hint('貼り付け先の区間を上の帯で選択');
    },'accent');
    if(!buffer){el(panel,'small','','見本をタップで姿勢を確認。コピー後に貼り付け先を選びます。');return;}
    const info=row(),c=el(info,'canvas');c.width=c.height=100;
    rig.card(c,sample(buffer.item.duration*.5,buffer.item),true,male);show(sample());
    el(info,'span','',title(buffer.ids)+' ・ '+buffer.name);
    const dest=row();
    select(dest,'長さの合わせ方',['区間に合わせる','繰り返す','元の速度'],fit,i=>fit=i);
    button(dest,'左右反転',()=>{mirror=!mirror;render();},mirror?'on':'');
    button(dest,'貼り付け',()=>{
      const {item}=buffer,list=available(mirror?buffer.ids.map(i=>reflected[i]):buffer.ids);
      if(!list.length)return hint('対象部位が固定中です');
      add(layer({type:'move',name:title(list)+' コピー',ids:list,item,fit:['fit','repeat','raw'][fit],
        ...(fit===2?{length:Math.min(b-a,item.duration)}:{}),...(mirror?{mirror:rig.reflection()}:{})}),'paste',true);
    },'accent');
  }
  const styles=['soft','linear','sharp','wait'];
  function curve(parent,kind){
    const canvas=el(parent,'canvas','smCurve');canvas.width=180;canvas.height=48;
    const ctx=canvas.getContext('2d');ctx.strokeStyle='#79eed8';ctx.lineWidth=3;ctx.beginPath();
    for(let i=0;i<=90;i++)ctx.lineTo(2+i*1.94,43-ease(i/90,kind)*37);
    ctx.stroke();
  }
  function joinPanel(){
    const scope=row();
    button(scope,title(ids)+' ▾',()=>go(page,'parts'),'on');
    button(scope,'区間全体',()=>{targetOnly=false;render();},targetOnly?'':'violet');
    if(active())button(scope,'選択中のみ',()=>{targetOnly=true;render();},targetOnly?'violet':'');
    function applyJoin(reset=false){
      stop();
      const matches=v=>v.type!=='mic'&&overlaps(v,a,b)&&(!targetOnly||!active()||v===active())&&v.ids.some(j=>ids.includes(j));
      const next=[];
      let count=0;
      for(const v of rows){
        if(!matches(v)){next.push(v);continue;}
        if(v.type==='repair'){
          const idsLeft=v.ids.filter(j=>!ids.includes(j));
          if(idsLeft.length)next.push({...v,ids:idsLeft});
          const shared=v.ids.filter(j=>ids.includes(j));
          if(v.at<a)next.push({...v,ids:shared,length:a-v.at});
          if(endOf(v)>b)next.push({...v,ids:shared,at:b,length:endOf(v)-b});
          continue;
        }
        count++;
        const other=v.ids.filter(j=>!ids.includes(j));
        if(other.length)next.push({...v,ids:other});
        const duration=Math.min(.15,v.length*.22);
        next.push({...v,ids:v.ids.filter(j=>ids.includes(j)),enter:reset?duration:enter,leave:reset?duration:leave,
          style:reset?'soft':styles[style],outside:reset?false:outside});
      }
      if(!targetOnly||!active()){
        const points=[...cues.steps,...cues.poses,...clip.parts,...Object.values(clip.layers||{}).flat(),
          ...clip.routine?.steps||[],...clip.routine?.poses||[],...clip.routine?.regions||[]];
        const cuts=[...new Set(points.flatMap(v=>[v.at,endOf(v)]).filter(n=>n>a+.001&&n<b-.001))];
        if((count||cuts.length)&&!reset&&(enter||leave))
          next.push({...range(),name:'区間のつなぎ',type:'repair',ids:available(ids),cuts,enter,leave,style:styles[style]});
        if(!count&&!cuts.length&&!reset)return hint('区間内に境目がありません。「両端から作成」でつなげます');
      }
      keep(next,-1);replace='';render();loop(true);
    }
    const durations=row();
    for(const [name,n,fn] of [['入り',enter,v=>enter=v],['抜き',leave,v=>leave=v]]){
      el(durations,'span','',name);
      number(durations,name+'秒',n,fn,0,10,.01);
    }
    select(durations,'接続位置',['内側','外側'],+outside,i=>outside=!!i);
    const fast=row();
    for(const [name,n] of [['なし',0],['¼拍',beat/4],['½拍',beat/2],['1拍',beat]])button(fast,name,()=>{enter=leave=round(n);render();});
    const grid=row();
    ['自然','一定','キレ','タメ'].forEach((name,i)=>{
      const b=button(grid,name,()=>{style=i;render();},i===style?'on':'');curve(b,styles[i]);
    });
    const actions=row();
    button(actions,'初期化',()=>applyJoin(true));
    button(actions,'両端から作成',()=>{
      const left=sample(a),right=sample(b);
      add(layer({type:'bridge',name:title(ids)+' 両端から',p:left.slice(),to:right.slice(),enter:0,leave:0,style:styles[style],ids:available(ids)}),'bridge',true);
    });
    button(actions,'つなぎ再作成',()=>applyJoin(),'accent');
    if(rows.some(v=>v.manual&&overlaps(v,a,b)&&v.ids.some(j=>ids.includes(j)))){
      button(row(),'この区間の手動調整だけを外す',()=>{
        const next=[];
        for(const v of rows){
          if(!v.manual||!overlaps(v,a,b)){next.push(v);continue;}
          const rest=v.ids.filter(j=>!ids.includes(j)),shared=v.ids.filter(j=>ids.includes(j));
          if(rest.length)next.push({...v,ids:rest});
          if(!shared.length)continue;
          if(v.at<a)next.push({...v,ids:shared,length:a-v.at,leave:0});
          if(endOf(v)>b)next.push({...v,ids:shared,at:b,length:endOf(v)-b,enter:0});
        }
        keep(next,-1);render();loop(true);
      },'danger');
    }
  }
  function listPanel(){
    const top=row();
    button(top,'範囲内 '+rows.filter(v=>overlaps(v,a,b)).length,()=>go(page),'on');
    button(top,'全て '+rows.length,()=>go(page,'all'));
    button(top,'固定',()=>go(page,'hold'));
    const list=el(panel,'div','smItems');
    for(let i=rows.length-1;i>=0;i--){
      const v=rows[i];if(sub!=='all'&&!overlaps(v,a,b))continue;
      const item=el(list,'div','smItem');
      const edit=button(item,'',()=>{
        selected=i;a=v.at;b=endOf(v);time=mid();focus();stop();sub='settings';render();
      },i===selected?'on':'');
      el(edit,'strong','',v.name);
      el(edit,'small','',(v.type==='mic'?'マイク':title(v.ids))+'　'+fmt(v.at)+'〜'+fmt(endOf(v))+'秒');
      const rail=el(edit,'div','smRail');
      const band=el(rail,'i');band.style.left=100*v.at/D+'%';band.style.width=100*v.length/D+'%';
      button(item,'解除',()=>remove(i),'danger');
    }
    if(!list.childElementCount)el(list,'small','','この区間に追加した動きはありません');
  }
  function settings(){
    const v=active();if(!v)return go('合成中');
    if(v.base)button(row(),'基本姿勢を再編集',()=>openBase(null,v),'accent');
    const top=row();button(top,'‹ 一覧',()=>go('合成中'));el(top,'strong','',v.name);button(top,'解除',()=>remove(selected),'danger');
    const r=row();
    number(r,'開始秒',v.at,n=>{a=n;modify({at:a,length:b-a});},0,b-.04);
    el(r,'span','','〜');
    number(r,'終了秒',endOf(v),n=>{b=n;modify({length:b-a});},a+.04,D);
    button(r,'入り・抜き',()=>{
      if(v.ids.length)ids=v.ids;enter=v.enter;leave=v.leave;outside=!!v.outside;style=Math.max(0,styles.indexOf(v.style));targetOnly=true;go('つなぎ');
    });
    if(v.item||v.type==='iso'){
      const opts=row(),vals=[.5,.75,1,1.25,1.5,2];
      select(opts,'速度',vals.map(x=>'速さ '+x+'倍'),vals.indexOf(v.speed||1),i=>{
        const speed=vals[i];modify(v.item?{speed,fit:'repeat'}:{speed,period:beat*2/speed});
      });
      select(opts,'大きさ',vals.map(x=>'強さ '+x*100+'%'),vals.indexOf(v.power||1),i=>modify({power:vals[i]}));
      button(opts,'逆再生',()=>modify({reverse:!v.reverse}),v.reverse?'on':'');
    }
    if(v.item||v.type==='pose'){
      const mode=row();
      button(mode,'置き換え',()=>modify({ref:null}),v.ref?'':'on');
      button(mode,'重ねる',()=>modify({ref:v.item?neutral(sample(0,v.item)):neutral(sample(a,{...clip,studioMix:rows.slice(0,selected)}))}),v.ref?'on':'');
      if(v.item)button(mode,'左右反転',()=>modify({ids:v.ids.map(i=>reflected[i]),mirror:v.mirror?null:rig.reflection()}),v.mirror?'on':'');
    }
    if(v.type==='mic')button(row(),'マイク調整',()=>go(page,'mic'));
  }
  function holdPanel(){
    const top=row();button(top,title(ids)+' ▾',()=>go(page,'parts'),'on');el(top,'small','','現在の姿勢を選択範囲に固定');
    button(row(),'関節の角度を固定',()=>add(layer({name:title(ids)+' 角度固定',type:'pose',ids:available(ids),p:sample().slice()}),'hold',true));
    button(row(),'手・足の位置を固定',()=>{
      const targets=ids.filter(j=>[8,11,14,17].includes(j)&&![j,j-1,j-2].some(k=>locks.includes(k)));
      if(!targets.length)return hint('手首か足首を含む部位を選んでください');
      add(layer({type:'pin',ids:targets,p:sample().slice(),name:title(ids)+' 位置固定'}),'hold',true);
    });
  }
  function micPanel(){
    const p=sample(mid());if(p.equipment&&p.equipment!=='hand'){
      el(panel,'p','','この区間では手持ちマイクを使っていません');return;
    }
    const item=rows.findLast(v=>v.type==='mic'&&overlaps(v,a,b));
    let value=[...item?.mic||p.mic||defaultMic],guard=item?.guard??false;
    const set=(redraw=true)=>{
      const v=layer({type:'mic',ids:[],name:value[0]===2?'前腕に沿わせる':'普通に持つ',mic:[...value],guard,enter:0,leave:0});
      if(item&&item.at===a&&Math.abs(endOf(item)-b)<.001){selected=rows.indexOf(item);replace='mic';}
      add(v,'mic');if(redraw)render();
    };
    const r=row();
    for(const [i,n] of [[0,'普通に持つ'],[2,'前腕に沿わせる']])button(r,n,()=>{value=[i,0,0,0,0];set();},(value[0]===2)===(i===2)?'on':'');
    button(r,'顔を避ける',()=>{guard=!guard;set();},guard?'on':'');
    for(const [k,name] of [[1,'前後'],[3,'左右'],[2,'ひねり']]){
      const line=row();el(line,'span','',name);
      const input=el(line,'input');input.type='range';input.min=-180;input.max=180;input.value=value[k];input.setAttribute('aria-label',name);
      const out=el(line,'output','',input.value+'°');
      input.oninput=()=>{
        stop();value[k]=+input.value;out.textContent=input.value+'°';
        const preview=sample(mid(),{...songClip(),studioMix:[...rows,layer({type:'mic',mic:value,guard,ids:[]})]});show(preview);
      };
      input.onchange=()=>set();
    }
    el(panel,'small','','向きはマイクだけに適用。顔を避けるときは肩と肘を少し動かします。');
  }
  function render(){
    if(playing)stop();
    cancelAnimationFrame(painting);painting=0;panel.replaceChildren();sync();show(sample());
    const fn={sources:()=>tiles(catalog.acts.map((v,i)=>{
      const item=empty('d:'+(24+i),8*beat);
      return {name:v.name,frame:u=>sample(u*item.duration,item),pick:()=>{source=i+3;from=to=0;go('コピー');}};
    }),true),parts:partsPanel,multi:multiPanel,mic:micPanel,range:rangePanel,settings,hold:holdPanel,all:listPanel,
      ポーズ:posePanel,動き:motionPanel,コピー:copyPanel,つなぎ:joinPanel,合成中:listPanel,store:()=>{
        const r=row(),input=el(r,'input');input.placeholder='ポーズ名';
        button(r,'辞書に保存',()=>{
          try{savePose(input.value.trim(),sample());category=11;poseTab=2;go('ポーズ');}
          catch(e){hint(e.message);}
        },'accent');
      }};
    fn[sub||page]();
  }
  function direct(j){
    stop();rig.select(j);
    const base=sample(),z=[0,0,0];
    rig.apply(base,true,male,true);
    const {step}=rig.partMove(clone(base),j,z,z,true,new Set(),locks);
    let i=-1;
    const move=delta=>{
      if(locks.includes(j))return;
      if(i<0){
        app.classList.add('smDragging');cancelAnimationFrame(painting);
        i=rows.length;keep([...rows,layer({type:'pose',name:joints[j]+' 手動',manual:true,p:base.slice(),ids:[j]})]);
      }
      const p=clone(base);rig.apply(p,true,male,true);
      rig.partMove(p,j,delta.map(n=>n/step),z,true,new Set(),locks);
      if(j===8||j===11)p.splice(j*4,4,...base.slice(j*4,j*4+4));
      const changed=all.filter(k=>k<=18&&p.slice(4*k,4*k+(k===18?3:4)).some((x,n)=>Math.abs(x-base[4*k+n])>.000001));
      rows[i]={...rows[i],p:neutral(p),ids:changed};show(p);
    };
    move.tap=()=>{
      const group=j<6?j===0?'腰':j<4?'胸':'頭':j<9?'右腕':j<12?'左腕':j<15?'右脚':'左脚';
      ids=choices[group];side=group[0];if(!['左','右'].includes(side))side='両方';
      if(page==='ポーズ')poseTab=1;
      if(page==='ポーズ')category=[7,6,6,6,5,5,1,2,3,1,2,3,8,9,10,8,9,10][j];
      replace='';sub='';render();
    };
    return move;
  }
  function endDrag(){
    if(!app.classList.contains('smDragging'))return;
    app.classList.remove('smDragging');replace='';render();
  }
  view.addEventListener('lostpointercapture',endDrag);
  direct.marked=j=>ids.length===all.length?undefined:ids.includes(j);
  drag(direct);rig.select(-1);render();
  return {dispose(){
    editing?.();stop();clearTimeout(notice);cancelAnimationFrame(painting);
    view.removeEventListener('lostpointercapture',endDrag);
    head.remove();dock.remove();tools.remove();toast.remove();app.classList.remove('making','studioMix','smDragging');
  }};
}
