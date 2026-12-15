import {hold,activeHold,event,passAt,defaultMic,latest} from './performance.js';
import {bindTimeline} from './timeline.js';
import {movePoint,pointsFor,posePoint,sliceRows,writeRows,laneNames,partNames,laneIds,allEntries,contains,finish,replaceSpan,splitLane,clearSpan,spanAt,windowFor,toSong,toClip} from './lanes.js';
import {bodyPicker,all,subsets,lower,combine} from './parts.js';
import {hands,encode,labels} from './hands.js';
import {erase,sizePlan,blocks,storeBlocks,end,atTime,fit,boundary,rearrange,pushIn,split,snapTime,describe,visibleClip,childAt,targets,updateLinked} from './arrange.js';
import {board,mapView} from './board.js';
import {putCue,stagePose,location as locationAt} from './stage.js';
import {songs,slots,replaceDance,uses,linkLegacy,danceOf,neutralChain,refOf,interval,originText} from './locations.js';
import {joints,dances,daily,lengths,clamp,copy,id,round,empty,trim,insert,section,addKey,times,portion,engine} from './animation.js';
import {makeRig} from './rig.js';
import {drafts,publish} from './store.js';

const idol='paid:idol_hikari',modes={motion:'ポーズ・動き',routine:'ルーチン',live:'ライブ'};
const names={sora:'そら',hana:'はな',hikari:'ヒカリ',mio:'ミオ',ren:'レン',baron:'ハッタリ男爵',koharu:'こはる先生',yuzu:'ゆず',shiori:'しおりさん',maru:'マルさん',mii:'ミイ',gon:'ひろい屋ゴン',choco:'大喜利チョコ',luna:'ルナ',tetsu:'哲学者',suna:'潮見さん'};
const suffix={'paid:yk':'浴衣','paid:idol':'ライブ','paid:boy':'ボーイッシュ',paid:'水着',self:'自分',player:'主人公'};
function label(key){
  const n=key.split(/[:_]/).pop(),kind=suffix[key.slice(0,-n.length-1)];
  return (names[n]||n)+(kind?' ・ '+kind:'');
}
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const btn=(a,text,cls='',attr='')=>`<button data-a="${a}" class="${cls}" ${attr}>${text}</button>`;
const opts=(obj,value)=>Object.entries(obj).map(([k,v])=>`<option value="${esc(k)}" ${k==value?'selected':''}>${esc(v)}</option>`).join('');
const secs=t=>t.toFixed(2)+'秒';
const poseOf=p=>{
  const c=empty('stand',1);
  for(let i=0;i<20;i++)addKey(c,i,0,portion(p,i));
  return c;
};
function resizeClip(c,d){
  const k=d/c.duration;
  if(!(k>0))return;
  for(const row of Object.values(c.tracks))for(const key of row)key[0]=round(key[0]*k);
  for(const part of c.parts){part.at=round(part.at*k);part.length=round(part.length*k);part.rate=(part.rate||1)/k;}
  for(const row of Object.values(c.layers||{}))for(const part of row){part.at=round(part.at*k);part.length=round(part.length*k);part.rate=(part.rate||1)/k;}
  for(const e of [...Object.values(c.holds||{}).flat(),...c.micKeys||[],...c.passes||[]]){
    e.at=round(k*e.at);if(e.end!=null)e.end=round(k*e.end);if(e.length)e.length=round(k*e.length);
  }
  c.duration=d;
}
function stageHTML(){
  return `<div id="app">
  <header>${btn('close','×','icon quiet','aria-label="編集を閉じる"')}<strong id="sync" class="grow ellip">端末の下書き</strong>
  ${btn('undo','↶','icon','aria-label="元に戻す"')}${btn('redo','↷','icon','aria-label="やり直し"')}${btn('save','保存','accent')}${btn('publish','公開','violet')}</header>
  <nav>${Object.entries(modes).map(([k,v])=>btn(k,v)).join('')}</nav>
  <button id="context" data-a="details"><strong id="sourceName" class="ellip"></strong><small id="where" class="ellip"></small><span>詳細 〉</span></button>
  <main><div id="view">
  <select id="cast" aria-label="キャラ"></select>
  <div class="tools">${btn('ik','IK ON','on')}${btn('pins','関節','on')}${btn('focus','拡大')}${btn('help','？')}</div>
  <div class="hud"><small>視点のみ</small>${btn('reset','正面')}${btn('side','横')}${btn('back','後ろ')}${btn('wide','全景')}</div>
  </div>
  <div id="transport"><div class="bar">
  ${btn('prev','◀︎','', 'aria-label="前の点"')}${btn('play','▶ 再生','accent grow')}${btn('next','▶︎','','aria-label="次の点"')}${btn('loop','反復','on')}
  ${btn('sound','♫','on','aria-label="曲の音を切り替え"')}<select id="speed" aria-label="再生速度">${opts({'1':'1×','0.5':'0.5×','0.75':'0.75×','1.5':'1.5×'},1)}</select>
  ${btn('seek','0.00','quiet','id="clock"')}</div>
  <div id="track" aria-label="再生位置"></div>
  <div id="range" class="row">${btn('start','始点')}${btn('end','終点')}<span class="grow ellip"></span>${btn('clear','解除')}${btn('saveRange','区間保存','violet')}</div></div>
  <div id="panel"></div></main><div id="status" role="status" hidden></div><div id="sheet" hidden></div></div>`;
}
export async function open(api){
  if(!api.admin()||api.signal.aborted)return;
  const host=document.createElement('div');
  host.style.cssText='position:fixed;inset:0;z-index:2147483646;display:block;isolation:isolate';
  const root=host.attachShadow({mode:'open'}),$=s=>root.querySelector(s),button=k=>$('[data-a="'+k+'"]');
  const asset=p=>new URL(p,api.base);
  const read=async(p,type='json')=>{
    const r=await fetch(asset(p),{signal:api.signal,cache:'no-cache'});
    if(!r.ok)throw Error('読込失敗 '+p);
    return r[type]();
  };
  let resolve,rig,db,media,frame,timer,closed=false,ready=false,busy=false;
  const done=new Promise(r=>resolve=r);
  function close(){if(closed)return;closed=true;resolve();}
  api.signal.addEventListener('abort',close,{once:true});
  function keys(e){
    if(e.key==='Escape'&&stopDetail){e.preventDefault();stopDetail(true);return;}
    if(e.key==='Escape'&&$('#trial')){$('#trial').click();return;}
    if(e.key==='Escape'){e.preventDefault();if(!busy){if($('#sheet').hidden)run(()=>action('close'));else hide();}}
    e.stopPropagation();
  }
  let jointOpen=false;
  let s,t=0,axis=11,ik=true,show=true,loop=true,playing=false,lo=0,hi=null,pen,clipBoard,pose,anim,spec,cast,hips,src,preview,baseTime,started,zoom=false;
  let strip,magnet=true,space='joint',wide=false,readPoint,pendingInsert;
  const undo=[],redo=[],hipCache={};
  let published='',lastShows='',lastContext='',previewOnClose=false;
  const live=()=>s.mode==='live',edit=()=>s.mode==='motion';
  const songClip=k=>({...empty(k,lengths[k]),revue:true,parts:s.book.shows[k],layers:s.book.layers?.[k],crossfade:true,route:s.book.routes?.[k]});
  const showClip=()=>songClip(s.song);
  const current=()=>live()?showClip():s[s.mode];
  const rangeEnd=()=>hi??current().duration;
  const defaultState=book=>({book,mode:'motion',motion:empty(),routine:empty('stand',1),song:'short',name:'新しい動き',actor:idol,mic:false});
  const getHips=async k=>hipCache[k]??=(await read('../models/hips/'+cast[k].key+'.json')).t;
  const freshBook=()=>read('book.json');
  function message(text,ms=2600){
    const el=$('#status');el.hidden=false;el.textContent=text;
    clearTimeout(timer);timer=setTimeout(()=>el.hidden=true,ms);
  }
  function error(e){
    if(closed)return;
    const el=$('#alert');
    if(el)el.textContent=e.message;else message(e.message,5000);
    console.warn('モーション編集',e);
  }
  function sheet(title,html){
    stopDetail?.();stopPreview?.();stop();
    const el=$('#sheet');
    el.innerHTML=`<article><div class="row head"><strong class="grow">${esc(title)}</strong>${btn('dismiss','閉じる','quiet')}</div>${html}<div role="alert" id="alert"></div></article>`;
    el.hidden=false;
  }
  function hide(){pointMode=false;stopPreview?.();$('#sheet').hidden=true;$('#sheet').replaceChildren();}
  function store(){
    if(!ready)return;
    const v={state:s,time:t,ik,lo,hi,zoom,scope,published,space,magnet,lane,part,beats,audible,paired:compare,wave};
    try{
      if(db)db.write(v).catch(()=>message('端末への保存に失敗しました',6000));
      else localStorage.setItem('town:studio:backup',JSON.stringify(v));
    }catch{message('端末の空き容量をご確認ください',6000);}
  }
  const stamp=()=>({s:copy(s),t,lo,hi,lane,part,zoom,ids:[...scope.ids],lock:[...scope.lock]});
  function remember(prev=stamp()){undo.push(prev);if(undo.length>40)undo.shift();redo.length=0;}
  function history(from,to){
    if(!from.length)return;
    to.push(stamp());
    const actor=s.actor,revision=s.book.revision;
    ({s,t,lo,hi,lane,part,zoom,ids:scope.ids,lock:scope.lock}=from.pop());jointOpen=false;s.actor=actor;s.book.revision=revision;
    render();store();
  }
  function resetTime(time=0){lo=0;hi=null;t=time;zoom=false;}
  function change(fn){
    const prev=stamp();
    try{fn();hide();render();}
    catch(e){({s,t,lo,hi,lane,part,zoom,ids:scope.ids,lock:scope.lock}=prev);render();throw e;}
    remember(prev);button('undo').disabled=false;button('redo').disabled=true;store();
  }
  async function choose(k){
    const h=await getHips(k);
    if(closed||!await rig.load(cast[k]))return;
    s.actor=k;spec=cast[k];anim.cast(h,spec.sex);$('#cast').value=k;
  }
  function sample(){return anim.sample(current(),t);}
  function normalized(){return anim.relative(sample());}
  function pins(){rig.pins(show&&edit()&&!inLane()&&!playing&&!busy&&!stopDetail&&!stopPreview);}
  function draw(){
    pose=sample();rig.apply(pose,live()||s.mic,spec.sex==='m');
    if(jointOpen&&axis===20&&edit()){
      const v=pose.mic||defaultMic;
      for(const el of root.querySelectorAll('.jointEditor [data-axis]')){
        const n=Math.round(v[[1,3,2][el.dataset.axis]]);
        el.value=n;el.parentElement.nextElementSibling.textContent=n+'°';
      }
      $('.jointEditor [data-a=autoMic]')?.classList.toggle('on',!!v[0]);
    }
    $('#clock').textContent=songTime(t).toFixed(2);laneStatus();
    const track=$('#track'),pct=(t-Number(track.dataset.a))/Number(track.dataset.span);
    if(pct>1.0001||pct<-.0001)timeline();
    else $('#track b').style.left=clamp(pct*100,0,99.65)+'%';
    if(!edit()){context();strip?.show(t);}
  }
  const binding=()=>windowFor(s.mode,s.from,s.song,current().duration);
  const songTime=x=>toSong(binding(),x);
  const speed=()=>Number($('#speed').value);
  let audible=true,wave=false,compare=true,playingWindow=null,session=0;
  const localBeats=(outside=false)=>{
    const w=binding();
    if(!w)return [];
    return anim.bars[w.song].edges.map(x=>round(toClip(w,x))).filter(x=>outside||x>=0&&x<=current().duration);
  };
  function stop(){
    session++;cancelAnimationFrame(frame);media?.pause();playing=false;playingWindow=null;
    button('play').textContent='▶ 再生';pins();
  }
  function locate(time){t=round(clamp(time,0,current().duration));draw();}
  function tick(){
    if(!playing||closed)return;
    const box=playingWindow,w=box.w;
    const x=w?media.currentTime:baseTime+(performance.now()-started)*.001*speed();
    if(x>=box.b||w&&media.ended){
      if(!loop){stop();locate(toClip(w,box.b));return;}
      baseTime=box.a;started=performance.now();
      if(w){media.currentTime=box.a;if(media.paused)media.play().catch(e=>{if(playingWindow===box){stop();error(e);}});}
      locate(toClip(w,box.a));
    }else{
      const local=toClip(w,x);
      if(local<0||local>current().duration){
        // Context outside an extracted passage comes from the unchanged live arrangement.
        rig.apply(anim.sample(songClip(w.song),x),true,spec.sex==='m');
        $('#clock').textContent=x.toFixed(2);
      }else{t=local;draw();}
    }
    frame=requestAnimationFrame(tick);
  }
  let soundURL,loadingSong,sourceBlob,waveJob;
  const waveCache=new Map();
  function releaseAudio(){
    if(media){media.pause();media.removeAttribute('src');media.load();media=null;}
    if(soundURL)URL.revokeObjectURL(soundURL);
    soundURL=src=sourceBlob=loadingSong=null;
  }
  function prepareSong(){
    const song=binding()?.song;
    if(!song||song===src){if(wave&&song)loadWave();return;}
    releaseAudio();src=song;
    const job=loadingSong=read('../bgm/theme_'+song+'.mp3','blob').then(blob=>{
      if(closed||loadingSong!==job)return;
      sourceBlob=blob;soundURL=URL.createObjectURL(blob);
      media=new Audio();media.muted=!audible;
      return new Promise((resolve,reject)=>{
        media.onloadedmetadata=resolve;media.onerror=reject;
        media.preload='auto';media.src=soundURL;media.load();
      });
    }).catch(()=>{
      if(closed||loadingSong!==job)return;
      releaseAudio();message('楽曲を読み込めませんでした。再生で再試行します');
    }).finally(()=>{
      if(!closed&&loadingSong===job){loadingSong=null;refreshPlay();if(wave)loadWave();}
    });
  }
  async function loadWave(){
    const key=binding()?.song;
    if(!key||!sourceBlob||key!==src||waveCache.has(key)||waveJob===key)return;
    waveJob=key;
    try{
      const ctx=new OfflineAudioContext(1,1,12000);
      const pcm=await ctx.decodeAudioData(await sourceBlob.arrayBuffer());
      const samples=pcm.getChannelData(0),peaks=new Float32Array(Math.ceil(pcm.duration*64));
      for(let i=0;i<samples.length;i+=2){
        const k=Math.floor(i*64/pcm.sampleRate);
        peaks[k]=Math.max(peaks[k],Math.abs(samples[i]));
      }
      waveCache.set(key,peaks);
      if(!closed&&binding()?.song===key)timeline();
    }catch{if(!closed)message('この端末では波形を表示できません');}
    finally{if(waveJob===key)waveJob=null;}
  }
  function refreshPlay(){
    const sync=!!binding();
    button('play').disabled=!!(sync&&loadingSong);
    button('play').textContent=button('play').disabled?'読込中':playing?'停止':'▶ 再生';
    button('sound').hidden=!sync;
    button('sound').textContent=audible?'♫':'消音';
    button('sound').classList.toggle('on',audible);
  }
  async function play(context=false){
    if(playing){stop();locate(t);return;}
    const w=binding(),n=++session;
    let a=toSong(w,lo),b=toSong(w,rangeEnd());
    if(context&&w){a=Math.max(0,a-1);b=Math.min(lengths[w.song],b+1);}
    if(t<lo||t>=rangeEnd()-.003)t=lo;
    const start=context?a:toSong(w,t);
    if(w){
      if(!media||src!==w.song||loadingSong){prepareSong();refreshPlay();return;}
      media.currentTime=start;media.playbackRate=speed();media.muted=!audible;
      try{await media.play();}catch{if(n===session)throw Error('楽曲を再生できませんでした');return;}
      if(closed||n!==session){if(!playing)media?.pause();return;}
    }
    playingWindow={w,a,b};baseTime=start;started=performance.now();playing=true;pins();refreshPlay();tick();
  }
  let lane='all',part='右腕',beats=0;
  const rowKey=()=>lane==='part'?part:lane;
  const inLane=()=>lane!=='all'&&(live()||edit());
  const layerRows=()=>current().layers||{};
  const rowNow=()=>lane==='pose'?upperRow():layerRows()[rowKey()]||[];
  const written=()=>live()?((s.book.layers??={})[s.song]??={}):(s.motion.layers??={});
  const laneAt=()=>rowNow().find(p=>contains(p,t));
  const laneMask=()=>laneIds(rowKey()).filter(i=>!scope.lock.includes(i));
  const linkPose=()=>lane==='pose'&&(pointMode||(!binding()||!beats)&&
    (hi==null&&!lo||t>lo+.001&&t<rangeEnd()-.029));
  function laneSpan(row,a,b,entry){
    const clip=entry.item;
    return lane==='pose'&&clip.source==='combo'&&clip.sequence.length===1&&!clip.customStep?
      posePoint(pointsFor(row),a,b,entry):replaceSpan(row,a,b,entry);
  }
  function span(){
    const c=current(),row=rowNow();
    if(linkPose()){
      const a=round(Math.min(t,c.duration-.03)),here=row.find(p=>p.point&&contains(p,a));
      const next=here?finish(here):row.find(p=>p.at>a+.001)?.at??c.duration;
      return [a,Math.min(next,hi!=null&&hi>a?hi:c.duration)];
    }
    const limits=[...row.flatMap(p=>[p.at,finish(p)]),...c.parts.flatMap(p=>[p.at,end(p)])];
    if(live())for(const [at] of anim.bars[s.song].phrases)limits.push(at);
    return spanAt(t,lo,hi,c.duration,limits.sort((x,y)=>x-y),beats?localBeats(true):[],binding()?beats:0);
  }
  function rangeLabel(a,b){return songTime(a).toFixed(2)+' 〜 '+songTime(b).toFixed(2)+'秒';}
  function laneBar(){
    const tabs={all:'全体',pose:'上半身 <small>ポーズ</small>',step:'下半身 <small>ステップ</small>',part:'部位'};
    return '<div class="laneBar">'+Object.entries(tabs).map(([k,v])=>btn('lane:'+k,v,k===lane?'on':'')).join('')+
      btn('lines','⋯','', 'aria-label="表示と同期の設定"')+'</div>';
  }
  function laneControls(){
    const options=Object.fromEntries(partNames.map(n=>[n,n]));
    return '<div class="laneTools">'+(lane==='part'?'<select aria-label="対象部位" id="partPick">'+opts(options,part)+'</select>':'')+
      '<select id="laneLength" aria-label="差し替える長さ">'+opts({'0':lane==='pose'?'次のポーズまで':'次の境目まで',...(binding()?{1:'1拍',2:'2拍',4:'4拍',8:'8拍'}:{}),...((lo||hi!=null)?{range:'選択区間'}:{})},lo||hi!=null?'range':binding()?beats:0)+'</select>'+
      btn('laneMaker',lane==='step'?'ステップを選ぶ':lane==='pose'?'ポーズを選ぶ':'動きを選ぶ','accent')+'</div>'+
      '<div id="laneHint"></div><div class="laneTools">'+btn('lanePrev','‹','', 'aria-label="前の区間"')+
      btn('laneSelect','区間選択')+btn('laneSplit','分割')+btn('laneDrop','戻す','danger')+
      btn('laneNext','›','', 'aria-label="次の区間"')+'</div>';
  }
  function laneStatus(){
    const el=$('#laneHint');if(!el)return;
    const p=laneAt(),[a,b]=span(),select=$('#laneLength');
    if(lo||hi!=null){
      if(!select.querySelector('[value=range]'))select.add(new Option('選択区間','range'));
      select.value='range';
    }else if(select.querySelector('[value=range]')){
      select.querySelector('[value=range]').remove();select.value=binding()?beats:0;
    }
    el.textContent=rangeLabel(a,b)+' ・ '+(p?.label||'元の振り');
    button('laneSplit').disabled=!p;button('laneSelect').disabled=!p;
    button('laneDrop').disabled=!p&&!lo&&hi==null;
    button('laneMaker').disabled=b-a<.029;
  }
  function addLayer(clip,name,a,b,ids){
    if(!ids.length)throw Error('選択した部位は固定中です。「全体」から固定を解除してください');
    const k=rowKey();
    if(edit()&&ids.some(i=>s.motion.tracks[Math.min(19,i)]?.length||s.motion.holds?.[i]?.length||i>=6&&i<=11&&s.motion.passes?.length)){
      // Existing manual keys become the underlying movement. New keys can still refine it.
      const base=s.motion;
      s.motion={...empty('stand',base.duration),parts:[trim(base,0,base.duration)]};
    }
    const rows=written();
    rows[k]=laneSpan(rows[k],a,b,{item:copy(clip),label:name,in:0,ids});
    // Keep an explicit range while switching from upper to lower (or back).
    t=a;zoom=true;
  }
  function laneAction(cmd,n){
    if(cmd==='lane'){
      lane=n;selecting=false;zoom=inLane()||zoom;
      render();$('#panel').scrollTop=0;return;
    }
    const p=laneAt(),row=rowNow(),k=rowKey();
    if(cmd==='laneMaker'){
      if(lane==='pose'&&hi!=null&&Math.abs(t-hi)<.001&&laneAt()==null&&upperRow().some(x=>x.point&&finish(x)===hi))
        return openAt('pose',round(hi-.03),false);
      return poseRoom();
    }
    if(cmd==='laneSelect'&&p){lo=p.at;hi=finish(p);t=lo;beats=0;}
    if(cmd==='lanePrev'||cmd==='laneNext'){
      const points=[0,...new Set(row.flatMap(q=>[q.at,finish(q)])),current().duration];
      resetTime(cmd==='lanePrev'?points.findLast(x=>x<t-.001)??0:points.find(x=>x>t+.001)??current().duration);zoom=true;
    }
    if(cmd==='laneSplit')return change(()=>{written()[k]=splitLane(row,t);lo=0;hi=null;});
    if(cmd==='laneDrop'&&p?.point&&(!lo&&hi==null||lo===p.at&&hi===finish(p)))return editTime({at:p.at,point:'pose'},null);
    if(cmd==='laneDrop'){
      const [a,b]=lo||hi!=null?[lo,rangeEnd()]:[p.at,finish(p)];
      return change(()=>{
        const prev=row.find(v=>v.point&&finish(v)===a);
        if(p?.point&&p.at===a&&finish(p)===b&&prev)
          written()[k]=posePoint(row,prev.at,b,prev);
        else written()[k]=replaceSpan(row,a,b);
        resetTime(a);zoom=true;
      });
    }
    render();store();
  }
  function displaySettings(){
    sheet('表示と同期',`<div class="row">${btn('compare',compare?'時間軸を1段にする':'ポーズとステップを2段で表示','grow')}${binding()?btn('wave',wave?'波形を隠す':'波形を表示','grow'):''}</div>
      ${binding()?'<div class="row">'+btn('around','前後１秒を含めて再生','accent grow')+btn('syncSnap','最寄りの拍へ')+'</div>':''}
      <p>上半身のポーズと下半身のステップは別々に配置できます。開始位置に合わせて拍数を選ぶか、始点・終点を指定してください。「戻す」は選んだ部位の追加分だけを外します。部位の指定はポーズ・ステップより優先します。</p>
      <p>ライブから振りを開くと、曲の時刻と連動します。♫ で消音、もう一度押すと音が戻ります。</p>`);
  }
  function drawGuides(track,a,span){
    const w=binding();if(!w)return;
    const canvas=document.createElement('canvas'),width=Math.max(track.clientWidth,320)*2;
    canvas.width=width;canvas.height=track.clientHeight*2;
    const ctx=canvas.getContext('2d'),h=canvas.height;
    const peaks=wave&&waveCache.get(w.song);
    if(peaks){
      ctx.fillStyle='#a6f4e688';
      for(let x=0;x<width;x+=3){
        const start=Math.floor(toSong(w,a+x/width*span)*64),end=Math.ceil(toSong(w,a+(x+3)/width*span)*64);
        let amp=0;for(let i=start;i<end;i++)amp=Math.max(amp,peaks[i]||0);
        ctx.fillRect(x,h*(.58-.38*amp),2,h*.76*amp);
      }
    }
    anim.bars[w.song].edges.forEach((sec,i)=>{
      const x=(toClip(w,sec)-a)*width/span;
      if(x<0||x>width||span>25&&i%4)return;
      ctx.fillStyle=i%4?'#ffffff44':'#fff6c9aa';ctx.fillRect(x,0,i%4?1:2,h);
    });
    track.append(canvas);
  }
  const active=()=>current().parts.find(p=>t>=p.at&&t<round(p.at+p.length));
  const phrase=()=>anim.bars[s.song].phrases.findLast(p=>p[0]<=t);
  let picked=null,pointMode=false;
  const upperRow=()=>pointsFor(layerRows().pose);
  const pairedView=()=>!jointOpen&&!selecting&&(edit()||live())&&lane!=='part'&&compare;
  const manualIds=()=>jointOpen?(axis===19?[19,20]:[axis]):effective();
  function manualPoints(c){
    const map=new Map();
    for(const [id,row] of Object.entries(c.holds||{})){
      if(!manualIds().includes(+id)||+id===20&&jointOpen&&axis===20)continue;
      for(const k of row)if(!map.has(k.at)||k.thumb!=null)map.set(k.at,k.thumb);
    }
    return map;
  }
  function pairedHTML(c,a,span,pct,rect){
    const onScreen=x=>x>=a-.001&&x<=a+span+.001;
    const tile=(at,point,n,label)=>{
      if(!onScreen(at))return '';
      const custom=typeof n==='string'&&/^data:image\/(webp|png);base64,[a-zA-Z0-9+/=]+$/.test(n);
      const photo=custom||Number.isInteger(n)&&n>=0&&n<100;
      const image=custom?'background-image:url('+n+');background-size:cover;background-position:center;':photo?'background-image:url('+esc(asset('gallery.webp').href)+');background-position:'+n%10*100/9+'% '+Math.floor(n/10)*100/9+'%;':'';
      return '<button class="knot '+(photo?'photo':'')+'" data-point="'+point+'" data-at="'+at+'" aria-label="'+esc(label)+' '+secs(songTime(at))+'" style="left:clamp(16px,'+pct(at)+'%,calc(100% - 16px));'+image+'">'+(photo?'':'◆')+'</button>';
    };
    let html='<span class="poseBed">＋ ポーズ</span><span class="stepBed">＋ ステップ</span>';
    const points=upperRow(),steps=c.layers?.step||[];
    if(edit()&&c.source==='combo'&&c.step>=0)
      html+=rect(0,c.duration,'stepSpan baseStep',api.festival.catalog.steps[c.step]);
    for(const p of points)html+=rect(p.at,finish(p),'pointSpan');
    if(live())for(const [i,[at,k]] of anim.bars[s.song].phrases.entries()){
      html+=rect(at,anim.bars[s.song].phrases[i+1]?.[0]??c.duration,'stepSpan baseStep',dances[k]);
    }
    if(live())for(const p of c.parts)html+=rect(p.at,finish(p),'stepSpan baseStep',p.label);
    for(const p of steps)html+=rect(p.at,finish(p),'stepSpan',p.label);
    for(const pass of c.passes||[])html+=rect(pass.at,pass.at+pass.length,'passBand');
    for(const p of points)html+=tile(p.at,p.point?'pose':'clip',p.item.thumb??p.item.sequence?.[0],p.label||'ポーズ');
    for(const [at,n] of manualPoints(c))html+=tile(at,'manual',n,'姿勢');
    return html;
  }
  function pickAt(data){
    const at=+data.at;
    const p=data.point==='manual'?null:(data.point==='step'?layerRows().step:upperRow())?.find(x=>x.at===at);
    if(!p&&data.point!=='manual')return;
    picked={...data,at};locate(at);
    const step=data.point==='step',manual=data.point==='manual',single=data.point==='pose';
    sheet((p?.label||'姿勢の点')+' ・ '+secs(songTime(at)),
      '<div class="row">'+btn('replacePoint',step?'ステップを差し替え':'ポーズを差し替え','accent grow')+
      btn('refinePoint',manual?'関節を調整':step?'動きを編集':'姿勢を編集','grow')+'</div>'+
      '<div class="row">'+(single||manual?btn('timePoint','時刻を変更','grow'):'')+
      btn('erasePointKey',step?'ステップを削除':'この点を削除','danger grow')+'</div>');
  }
  function manualChange(c,at,to){
    let changed=false;
    for(const j of manualIds()){
      if(jointOpen&&axis===20)continue;
      const row=c.holds?.[j],k=row?.find(v=>v.at===at);
      if(!k)continue;
      if(to==null)row.splice(row.indexOf(k),1);
      else{
        if(k.end!=null&&to>=k.end||row.some(v=>v!==k&&Math.abs(v.at-to)<.001))throw Error('同じ部位の点や終点と重なります');
        k.at=to;row.sort((a,b)=>a.at-b.at);
      }
      changed=true;
    }
    if(!changed)throw Error('変更する部位を選択してください');
  }
  function editTime(data,to){
    const at=+data.at;
    change(()=>{
      if(data.point==='manual')manualChange(s.motion,at,to);
      else if(data.point==='pose')written().pose=movePoint(upperRow(),at,to);
      else{
        const k=data.point==='step'?'step':'pose';
        written()[k]=layerRows()[k].filter(p=>p.at!==at);
      }
      t=to??at;
    });
  }
  function openAt(k,at,replace){
    const d=current().duration;
    at=round(clamp(at,0,d-.03));
    if(hi!=null&&at>=lo&&at<=hi&&k==='pose')at=Math.min(at,round(hi-.03));
    t=at;
    jointOpen=false;selecting=false;
    const p=k==='step'?layerRows().step?.find(p=>contains(p,t)):upperRow().find(p=>p.at===t);
    if(k==='pose'&&edit()&&lane==='all'&&!upperRow().length&&
      (manualPoints(current()).size||effective().length!==all.length||s.from?.slot))k='manual';
    if(k==='manual'){
      lane='all';render();return poseRoom();
    }
    if(k==='step'&&live()&&!p&&!replace){
      const segment=atTime(lineup(),at);
      if(segment){
        locate(at);
        return sheet(esc(segment.label||'振付')+' ・ '+rangeLabel(segment.at,end(segment)),
          btn('fullClip','この動き全体を編集','accent full')+btn('stepHere','ここからステップを変更','full')+
          btn('replaceClip','動き全体を差し替え','full'));
      }
    }
    lane=k;
    if(replace&&p&&!p.point){lo=p.at;hi=finish(p);t=lo;beats=0;}
    else if(k==='step'){
      if(p)return pickAt({point:'step',at:p.at});
      if(t<lo||t>=rangeEnd()){lo=0;hi=null;}else if(lo||hi!=null)lo=t;
    }
    render();$('#panel').scrollTop=0;
    pointMode=k==='pose'&&!(!p?.point&&replace);
    poseRoom();
  }
  function handlePoint(cmd){
    const {point,at}=picked;
    if(cmd==='erasePointKey')return editTime(picked,null);
    if(cmd==='timePoint')return seconds('点の時刻',songTime(at),songTime(0),songTime(current().duration),sec=>editTime(picked,round(toClip(binding(),sec))));
    hide();
    if(cmd==='replacePoint')return openAt(point==='clip'?'pose':point,at,true);
    if(point==='manual'){lane='all';t=at;show=true;render();return;}
    editPlaced(point==='step'?'step':'pose',at);
  }
  function editPlaced(k,at){
    const p=(k==='pose'?upperRow():layerRows()[k]).find(v=>v.at===at);
    const a=p.at,b=finish(p),w=binding();
    const parent={mode:s.mode,motion:s.motion,from:s.from,name:s.name,editId:s.editId,loaded:s.loaded,mic:s.mic};
    const slot={k,at,point:p.point,parent,lo,hi,lane,zoom,ids:scope.ids,lock:scope.lock};
    const from={slot,a:songTime(a),b:songTime(b),song:w?.song};
    const clip=p.point?poseOf(anim.relative(anim.sample(current(),a))):
      {...empty('stand',p.length),parts:[{...copy(p),at:0}]};
    change(()=>{
      scope.ids=[...p.ids];scope.lock=[];lane='all';jointOpen=false;show=true;
      loadMotion(clip,p.label||'動き',from);s.mic=!!w||parent.mic;
    });
  }
  function finishPlaced(save){
    const {slot}=s.from;
    const {k,at,parent}=slot;
    const clip=s.motion,pose=slot.point&&save?normalized():null,thumb=pose?rig.snapshot(true):null;
    change(()=>{
      Object.assign(s,parent);
      scope.ids=slot.ids;scope.lock=slot.lock;lane=slot.lane;t=at;lo=slot.lo;hi=slot.hi;zoom=slot.zoom;jointOpen=false;
      if(!save)return;
      const row=k==='pose'?upperRow():layerRows()[k];
      const p=row.find(q=>q.at===at);
      if(!p)throw Error('元の配置を確認してください');
      if(slot.point){
        const item={...p.item,sequence:[pose],thumb};
        written()[k]=posePoint(row,at,finish(p),{...p,item,label:p.label+'（編集）'});
      }else written()[k]=replaceSpan(row,at,finish(p),{...p,in:0,rate:clip.duration/p.length,item:clip,label:p.label+'（編集）'});
    });
  }
  function timeline(){
    const c=current(),span=zoom?Math.min(8,c.duration):c.duration,a=clamp(t-span/2,0,c.duration-span);
    const pct=x=>100*(x-a)/span;
    const rect=(x,y,css,txt='')=>y>a&&x<a+span?`<span class="${css}" style="left:${pct(x)}%;width:${100*(y-x)/span}%">${esc(txt)}</span>`:'';
    let html='';
    for(let i=0;i<4;i++)html+=`<em style="left:${i*25+1}%">${songTime(a+span*i/4).toFixed(span>10?1:2)}</em>`;
    const paired=pairedView();
    if(paired)html+=pairedHTML(c,a,span,pct,rect);
    else{
      if(live()&&!inLane()&&!compare)anim.bars[s.song].phrases.forEach(([x,k],i,arr)=>{
        const hook=api.festival.catalog.hooks[s.song].some(([a,b])=>i>=a&&i<b);
        html+=rect(x,arr[i+1]?.[0]??c.duration,hook?'item chorus':'item original',dances[k]);
      });
      const keys=inLane()?[rowKey()]:[];
      for(const [i,k] of keys.entries()){
        const cls='item laneItem '+(i?'second ':'')+(k==='step'?'step':'pose');
        html+=rect(a,a+span,cls+' backdrop',laneNames[k]||k);
        for(const p of c.layers?.[k]||[])html+=rect(p.at,finish(p),cls,p.label);
      }
      if(!keys.length)for(const p of c.parts)html+=rect(p.at,p.at+p.length,p.gap?'item vacant':p.preset!=null?'item preset':'item',p.label||'区間');
      for(const row of Object.values(c.holds||{}))row.forEach((h,i)=>{html+=rect(h.at,Math.min(h.end??c.duration,row[i+1]?.at??c.duration),'holdBand');});
      for(const pass of c.passes||[])html+=rect(pass.at,pass.at+pass.length,'passBand');
      for(const x of times(c))html+=`<i class="key" style="left:${pct(x)}%"></i>`;
      if(live())for(const cue of route())html+='<i class="cue" style="left:'+pct(cue.at)+'%"></i>';
      if(!keys.length)for(const p of allEntries(c.layers))html+=rect(p.at,finish(p),'laneMark');
    }
    const el=$('#track');el.classList.toggle('paired',paired);el.classList.toggle('guides',!!binding());el.dataset.a=a;el.dataset.span=span;
    el.innerHTML=html+rect(0,lo,'mask')+rect(rangeEnd(),c.duration,'mask')+`<b style="left:${clamp(pct(t),0,99.65)}%"></b>`;
    drawGuides(el,a,span);
    $('#range span').textContent=rangeLabel(lo,rangeEnd());
    button('clear').classList.toggle('on',lo>0||hi!=null);
  }
  function lineup(){
    return live()?blocks(s.book,anim.bars,s.song):s.routine.parts;
  }
  const selectedIndex=list=>list.indexOf(atTime(list,t));
  function finishList(next,focus){
    if(live())storeBlocks(s.book,s.song,next);
    else{s.routine.parts=next;s.routine.crossfade=true;pack();}
    resetTime(focus);zoom=live();
  }
  let stack=[],marks=[],selecting=false,mirrorArms=false;
  let selection=[],multi=false,chosenStep=1,spacing=2,filterGroup=-1,plan;
  const scope={ids:[...all],lock:[]};
  const effective=()=>scope.ids.filter(i=>!scope.lock.includes(i));
  function scopeLabel(){
    const ids=effective();
    return (Object.keys(subsets).find(k=>subsets[k].length===ids.length&&ids.every(i=>subsets[k].includes(i)))||ids.length+'部位')+(scope.lock.length?' 🔒':'');
  }
  let stopPreview,stopDetail,previewMode='solo',customStep,customLabel;
  function setStep(n){
    chosenStep=n;
    const saved=s.book.library.filter(i=>i.type==='ステップ')[-2-n];
    customStep=saved?.clip;customLabel=saved?.name;
  }
  function mixClip(solo=false){
    const seq=solo||!selection.length?[92]:selection.map(v=>v.p);
    const beats=seq.length===1?8:seq.length*spacing;
    const d=customStep?.duration||round(beats*60/176);
    const use=lane==='step'&&inLane(),spanSeconds=use?round(span()[1]-span()[0]):d;
    const scaled=use&&(stack.length||marks.length);
    return {...empty('combo',scaled?spanSeconds:d),stack:copy(stack),marks:copy(marks),sequence:seq,titles:solo?[]:selection.map(v=>v.name),
      step:customStep?-1:chosenStep,customStep:customStep&&copy(customStep),customLabel,spacing,beats:scaled?beats*spanSeconds/d:beats,loopPoses:true};
  }
  function applyParts(clip,a,d,ids){
    if(!ids.length)throw Error('適用する部位を選んでください');
    if(ids.length===all.length)return clip;
    const base={...current(),route:undefined};
    // 必要な区間だけを残し、同じ区間に元の立ち位置を二重に適用しない。
    base.parts=base.parts.filter(p=>p.at<a+d&&end(p)>a);
    return {...empty('stand',d),layer:{base:copy(base),over:clip,offset:a,ids:[...ids]}};
  }
  function previewRoom(){
    const view=$('#view'),home=view.parentNode,slot=$('#mixView'),restore=rig.frameView();
    slot.append(view);rig.pins(false);
    let raf,start=performance.now(),last=-100,solo,combined;
    const rail=$('#stepRail');
    const currentStep=()=>effective().filter(i=>marks.length||lower.includes(i));
    let overlay;
    const nowClip=current();
    const startAt=lo||hi!=null||t>=rangeEnd()-.03?lo:t;
    const w=binding(),[a,b]=inLane()?span():[startAt,rangeEnd()];
    const limit=Math.max(.04,linkPose()?Math.min(b-a,3):b-a);
    const stepTrack=inLane()&&(lane==='step'||lane==='part'&&lower.includes(laneIds(part)[0]));
    const poseTrack=inLane()&&!stepTrack;
    const article=$('#sheet article');
    const caption=article.querySelector('.head strong');
    let synced=false,repeatAt,repeatEnd;
    const songButton=document.createElement('button');
    songButton.textContent='♫ 同期';songButton.hidden=!w;
    caption.after(songButton);
    function seekPreview(){
      repeatAt=toSong(w,a);repeatEnd=toSong(w,a+Math.min(limit,inLane()?limit:combined.duration));
      if(!media||!synced)return;
      media.currentTime=repeatAt;media.muted=false;media.playbackRate=speed();
      if(media.paused)media.play().catch(()=>{if(slot.isConnected){mutePreview();error(Error('♫ 同期をタップして再生してください'));}});
    }
    function mutePreview(){
      synced=false;media?.pause();if(media)media.muted=!audible;
      songButton.classList.remove('on');songButton.textContent='♫ 同期';start=performance.now();
    }
    function togglePreview(){
      if(synced)return mutePreview();
      if(!media||src!==w?.song||loadingSong){prepareSong();error(Error('読込後にもう一度押してください'));return;}
      synced=true;songButton.textContent='Ⅱ 同期';songButton.classList.add('on');seekPreview();
    }
    songButton.onclick=togglePreview;
    if(inLane()){
      caption.textContent=rangeLabel(a,b);
      article.classList.add(stepTrack?'stepsOnly':'posesOnly');
      $('#mixScope').hidden=true;
      if(stepTrack){
        $('#useStep').textContent=rowKey()+'に適用';
        if(lane==='step')$('#useStep').textContent='ステップだけ適用';
        $('#legs').querySelector('[value="-1"]').disabled=true;
        rail.classList.add('stepGrid');
      }else{
        button('usePose').textContent=lane==='pose'?'ポーズだけ適用':part+'に適用';
        $('#stepRail').hidden=true;
        $('#legs').hidden=true;
        button('make').hidden=true;
        $('#useStep').hidden=true;
        $('#mixModes').hidden=true;
      }
    }
    function refresh(){
      start=performance.now();last=-100;
      solo=mixClip(true);combined=mixClip();
      if(poseTrack){combined.step=-1;delete combined.customStep;}
      const ids=inLane()?laneMask():currentStep();
      overlay=nowClip;
      if(inLane()&&(stepTrack||selection.length)&&ids.length){
        const k=rowKey();
        overlay={...nowClip,layers:{...nowClip.layers,[k]:laneSpan(nowClip.layers?.[k],a,b,{in:0,item:stepTrack?solo:combined,ids})}};
      }else if(!inLane()&&ids.length&&chosenStep!==-1)overlay=applyParts(solo,a,solo.duration,ids);
      if(lane==='step')$('#useStep').textContent=stack.length?'重ねたステップを適用':'ステップを適用';
      for(const b of rail.children)b.classList.toggle('on',+b.dataset.step===chosenStep);
      $('#mixScope').textContent=scopeLabel();
      for(const el of root.querySelectorAll('[data-preview]'))el.classList.toggle('on',el.dataset.preview===previewMode);
      $('#useStep').disabled=chosenStep===-1;
      if(synced)seekPreview();
    }
    const runPreview=now=>{
      if(closed||!slot.isConnected)return;
      raf=requestAnimationFrame(runPreview);
      if(now-last<33)return;
      last=now;
      if(synced&&(media.ended||media.currentTime>=repeatEnd))seekPreview();
      const elapsed=synced?Math.max(0,toClip(w,media.currentTime)-a):(now-start)/1000*speed();
      const isSolo=previewMode==='solo',clip=isSolo?solo:combined;
      const u=elapsed%(inLane()?limit:clip.duration);
      let p;
      if(inLane()&&!isSolo)p=anim.sample(overlay,a+u);
      else if(isSolo)p=anim.sample({...clip,marks:[]},u%clip.duration);
      else if(previewMode==='base'){
        p=anim.sample(overlay,overlay===nowClip?(a+u)%nowClip.duration:u);
        if(overlay!==nowClip&&live()&&nowClip.route?.length)stagePose(p,locationAt(nowClip.route,a+u));
      }else p=combine(anim.sample(nowClip,(a+u)%nowClip.duration),anim.sample(clip,u),effective());
      rig.apply(p,(previewMode==='base'||inLane())?live()||s.mic:true,spec.sex==='m');
    };
    function chooseStep(n){
      setStep(n);$('#legs').value=n;
      refresh();updateQueue();
      const b=rail.querySelector('.on');
      rail.scrollLeft=b.offsetLeft-(rail.clientWidth-b.offsetWidth)/2;
    }
    rail.innerHTML=Array.from($('#legs').options).map(o=>'<button data-step="'+o.value+'">'+esc(o.text)+'</button>').join('');
    rail.onclick=e=>{const b=e.target.closest('[data-step]');if(b)chooseStep(+b.dataset.step);};
    let swipe=false;
    rail.onpointerdown=()=>swipe=true;
    rail.onpointerup=()=>swipe=false;
    rail.onscroll=()=>{
      if(!swipe)return;
      const mid=rail.scrollLeft+rail.clientWidth/2;
      const candidate=[...rail.children].find(b=>b.offsetLeft<=mid&&b.offsetLeft+b.offsetWidth>mid);
      if(candidate&&+candidate.dataset.step!==chosenStep){
        setStep(+candidate.dataset.step);$('#legs').value=chosenStep;updateQueue();
      }
    };
    rail.onscrollend=()=>swipe=false;
    $('#legs').onchange=e=>chooseStep(+e.target.value);
    $('#spacing').onchange=e=>{spacing=+e.target.value;refresh();};
    $('#mixScope').onclick=()=>{
      const box=$('#mixParts');box.hidden=!box.hidden;bodyPicker(box,scope,refresh);
    };
    for(const b of root.querySelectorAll('[data-preview]'))b.onclick=()=>{previewMode=b.dataset.preview;refresh();};
    refresh();const first=rail.querySelector('.on');if(first)rail.scrollLeft=first.offsetLeft-30;
    if(w&&audible&&media&&src===w.song&&!loadingSong)togglePreview();
    raf=requestAnimationFrame(runPreview);
    stopPreview=()=>{
      mutePreview();
      cancelAnimationFrame(raf);home.prepend(view);restore();stopPreview=null;pins();draw();
      if($('#scopeBtn'))$('#scopeBtn').textContent=scopeLabel();
    };
    stopPreview.refresh=refresh;
    stopPreview.pause=mutePreview;
  }
  function mixOptions(){
    const article=$('#sheet article'),modes=$('#mixModes');
    const bar=document.createElement('div'),box=document.createElement('div');
    bar.className='plusBar';box.className='plusBox';box.hidden=true;modes.after(bar,box);
    const effects={spin:'一回転',half:'半回転',sway:'お尻フリフリ',circle:'腰回し',bend:'しゃがみ込み',hop:'ジャンプ',side:'左右移動',forward:'前後移動',orbit:'円移動'};
    const custom=s.book.library.filter(p=>p.type==='ステップ');
    const names=api.festival.catalog.steps;
    const nameOf=v=>v.name||names[v.step]||effects[v.kind];
    const keyOf=v=>v.kind==='step'?v.clip?'own'+v.name:String(v.step):v.kind;
    let page='',idx=0,adjust=false;
    function refresh(){
      bar.innerHTML='<button data-tool="stack">＋ 重ねる</button>';
      if(page)bar.querySelector('[data-tool="'+page+'"]').classList.add('on');
      box.hidden=!page;article.classList.toggle('plusOpen',!!page);
      if(!page){
        if(stack.length)bar.querySelector('[data-tool=stack]').textContent='＋ '+nameOf(stack[0])+(stack.length>1?' ほか'+(stack.length-1):'');
        return;
      }
      const done='<button class="accent" data-tool="done">完了</button>';
      if(page==='stack'){
        const base=customLabel||names[chosenStep]||'元の動き';
        const chips=stack.map((v,i)=>'<button data-effect="'+i+'" class="'+(adjust&&i===idx?'on':'')+'">'+esc(nameOf(v))+' ⚙</button>').join('');
        box.innerHTML='<div class="row"><strong class="grow ellip">'+esc(base)+' に重ねる</strong>'+done+'</div>'+
          (chips?'<div class="extraChips">'+chips+'</div>':'')+'<div id="adjustExtra"></div>';
        const v=stack[idx];
        if(!adjust||!v){
          const picks=[...new Set([15,9,24,36,27,33,...names.keys()])].map(step=>({step,kind:'step'}));
          for(const item of custom)picks.push({kind:'step',name:item.name,clip:item.clip});
          for(const kind of ['side','forward','orbit','hop'])picks.push({kind});
          $('#adjustExtra').innerHTML='<div class="stackGrid">'+picks.map((option,i)=>{
            const on=stack.some(v=>keyOf(v)===keyOf(option));
            return '<button data-add="'+i+'" aria-pressed="'+on+'" class="'+(on?'on':'')+'">'+(on?'✓ ':'')+esc(nameOf(option))+'</button>';
          }).join('')+'</div>';
          $('#adjustExtra').options=picks;
          return;
        }
        $('#adjustExtra').innerHTML=[['amount','大きさ',0,150],['speed','速さ',25,250],['start','開始位置',0,90],['repeat','回数',1,8]].map(([k,name,min,max])=>{
          const n=k==='repeat'?v[k]:Math.round(v[k]*100);
          return '<label class="angle">'+name+'<input type="range" data-param="'+k+'" min="'+min+'" max="'+max+'" step="'+(k==='repeat'?1:5)+'" value="'+n+'"><output>'+n+(k==='repeat'?'回':'%')+'</output></label>';
        }).join('')+'<div class="row"><button data-tool="reverse" class="'+(v.reverse?'on':'')+'">逆向き</button><button class="danger" data-tool="remove">外す</button></div>';
      }
    }
    function update(){
      updateQueue();refresh();
      if(!inLane())$('#useStep').textContent=marks.length?'指定ポーズとステップを適用':'今の振付にステップだけ適用';
    }
    bar.onclick=e=>{const k=e.target.closest('button')?.dataset.tool;if(k){page=page===k?'':k;adjust=false;refresh();box.scrollTop=0;}};
    box.oninput=e=>{
      const k=e.target.dataset.param;if(!k)return;
      const val=+e.target.value;
      e.target.nextElementSibling.textContent=val+(k==='repeat'?'回':'%');
      if(k){stack[idx][k]=k==='repeat'?val:val/100;stopPreview.refresh();}
    };
    box.onclick=e=>{
      const d=e.target.closest('button')?.dataset;if(!d)return;
      const tool=d.tool;
      if(tool==='done'){page='';refresh();return;}
      if(d.effect!=null){adjust=!adjust||idx!==+d.effect;idx=+d.effect;refresh();return;}
      if(d.add!=null){
        const chosen=$('#adjustExtra').options[+d.add],pos=stack.findIndex(v=>keyOf(v)===keyOf(chosen));
        const scroll=box.scrollTop;
        if(pos>=0)stack.splice(pos,1);
        else stack.push({...copy(chosen),amount:1,start:0,speed:1,repeat:1,reverse:false});
        idx=Math.max(0,stack.length-1);update();box.scrollTop=scroll;return;
      }
      if(tool==='remove'){stack.splice(idx,1);idx=Math.max(0,idx-1);adjust=false;}
      else if(tool==='reverse')stack[idx].reverse=!stack[idx].reverse;
      else return;
      update();
    };
    refresh();
  }
  function poseRoom(advanced=false){
    previewMode='solo';
    setStep(1);
    const {catalog}=api.festival;
    const old=inLane()?rowNow().find(p=>contains(p,span()[0]))?.item:edit()?s.motion:atTime(lineup(),t)?.item;
    stack=copy(old?.stack||[]);marks=copy(old?.marks||[]);
    if(inLane()){marks=[];if(lane!=='step')stack=[];}
    if(inLane())previewMode='base';
    if(old?.source==='combo'){
      selection=old.sequence.map((p,i)=>({p,name:old.titles?.[i]||catalog.poses[p]||'自作'}));
      chosenStep=old.step;
      if(old.customStep){customStep=old.customStep;customLabel=old.customLabel;chosenStep=-10000;}
      spacing=old.spacing;multi=selection.length>1;
    }else selection=[];
    const groups=['歌唱','キュート','ジャンプ','大きく','クール','客席へ','低い姿勢','ターン','左マイク','決め'];
    const names=Object.fromEntries(catalog.steps.map((n,i)=>[i,n]));
    s.book.library.filter(x=>x.type==='ステップ').forEach((x,i)=>names[-2-i]='★ '+x.name);
    if(customStep)names[-10000]='★ '+customLabel;
    sheet('ポーズ × ステップ',`<div id="mixView"></div>
      <div id="mixModes"><button data-preview="solo">ステップ単独</button><button data-preview="mix">組み合わせ</button><button data-preview="base">現在の振付</button><button id="mixScope"></button></div>
      <div id="mixParts" hidden></div><div id="stepRail"></div>
      <div class="mixOptions">
      <div class="row">${btn('multi','連続選択','grow')}<select id="filter" aria-label="ポーズの分類">${opts({'-1':'全100ポーズ','-2':'自作ポーズ',...groups},filterGroup)}</select></div>
      <div id="queue"></div>
      <div class="row"><select id="legs" class="grow" aria-label="ステップ"><option value="-1">全身そのまま</option>${opts(names,chosenStep)}</select><select id="spacing" aria-label="切替間隔">${opts({1:'1拍ずつ',2:'2拍ずつ',4:'4拍ずつ',8:'8拍ずつ'},spacing)}</select></div>
      <div class="row">${btn('make','動きを作って再生','accent grow')}${btn('usePose',live()?'この枠に配置':edit()?'今の点に貼る':'末尾に追加','violet grow')}</div>
      <button id="useStep" data-a="useStep" class="on">今の振付にステップだけ適用</button><small id="mixTip" hidden></small></div>
      <div class="tiles" id="gallery"></div>`);
    const article=$('#sheet article');article.classList.add('picking');
    $('#legs').value=chosenStep;
    $('#filter').onchange=e=>{filterGroup=+e.target.value;fillGallery();};
    if(linkPose()){selection=[];multi=false;}
    if(edit()&&!inLane()&&!advanced){setStep(-1);stack=[];marks=[];selection=[];multi=false;previewMode='mix';}
    fillGallery();previewRoom();
    if(edit()&&!inLane()&&!advanced||linkPose()){
      article.classList.add('pointPicker');
      article.querySelector('.head strong').textContent='ポーズを選ぶ';
      $('#mixModes').hidden=$('#stepRail').hidden=button('make').hidden=$('#useStep').hidden=true;
    }else if(!inLane()||lane==='step')mixOptions();
  }
  function fillGallery(){
    const catalog=api.festival.catalog,own=s.book.library.filter(i=>i.type==='ポーズ');
    const assetURL=asset('gallery.webp').href;
    const saved=own.map((item,i)=>{
      const image=/^data:image\/(webp|png);base64,[a-zA-Z0-9+/=]+$/.test(item.image)?'<img src="'+item.image+'">':'<b>自作</b>';
      return btn('mine:'+i,image+'<small>'+esc(item.name)+'</small>','piece');
    });
    const standard=catalog.poses.map((name,i)=>{
      if(filterGroup>=0&&Math.floor(i/10)!==filterGroup)return '';
      const style='background-image:url('+assetURL+');background-position:'+i%10*100/9+'% '+Math.floor(i/10)*100/9+'%';
      return btn('poseNo:'+i,'<i style="'+esc(style)+'"></i><small>'+esc(name)+'</small>','piece');
    });
    $('#gallery').innerHTML=(filterGroup<0?saved.join(''):'')+(filterGroup===-2?'':standard.join(''))||
      '<p>ポーズを作り、保存 → 今のポーズで登録できます。</p>';
    $('#gallery').scrollTop=0;updateQueue();
  }
  function updateQueue(){
    stopPreview?.refresh();
    const row=$('#queue');
    row.innerHTML=selection.map((x,i)=>btn('eject:'+i,(i+1)+' '+esc(x.name)+' ×')).join('')||'<small>下のポーズを選択</small>';
    row.scrollLeft=row.scrollWidth;
    button('multi').classList.toggle('on',multi);
    button('multi').textContent=multi?'連続選択 ON':'1枚を選択';
    if(edit()&&!inLane()||linkPose())button('usePose').textContent=multi?'先頭の姿勢を貼る':'この時刻に入れる';
    button('usePose').disabled=button('make').disabled=!selection.length&&!marks.length;
    $('#spacing').disabled=selection.length<2;
    $('#mixTip').textContent=multi?'タップした順につなぎます。上の名前で取り消し。':'「連続選択」で複数の姿勢をつなげます。';
    for(const tile of root.querySelectorAll('#gallery .piece')){
      const [k,n]=tile.dataset.a.split(':');
      tile.classList.toggle('on',selection.some(x=>k==='mine'?x.mine===+n:x.p===+n));
    }
  }
  function createMix(direct,stepOnly=false){
    if(inLane()){
      const clip=mixClip(stepOnly),[a,b]=span();
      if(!stepOnly){clip.step=-1;delete clip.customStep;}
      const label=stepOnly?customLabel||api.festival.catalog.steps[chosenStep]:clip.titles.join(' → ');
      if(!label)throw Error('動きを選んでください');
      return change(()=>{
        const extra=clip.stack.map(v=>v.name||api.festival.catalog.steps[v.step]||'動き');
        addLayer(clip,[label,...extra].join(' ＋ '),a,b,laneMask());
      });
    }
    const clip=mixClip(stepOnly),ids=effective().filter(i=>!stepOnly||marks.length||lower.includes(i));
    if(!ids.length)throw Error('適用する部位を選んでください');
    const name=(stepOnly?'':(clip.titles[0]||'ポーズ指定')+' × ')+(customLabel||api.festival.catalog.steps[chosenStep]||'全身');
    const from=edit()?s.from:undefined;
    change(()=>{
      if(!direct){
        const partial=ids.length!==all.length,keepMic=live()||s.mic;
        loadMotion(applyParts(clip,t,clip.duration,ids),name,from);s.mic=partial?keepMic:true;show=false;
      }else if(live()){
        const slot=atTime(lineup(),t);
        const a=lo||hi!=null?lo:slot.gap?t:slot.at,b=lo||hi!=null?rangeEnd():slot.gap?Math.min(end(slot),a+clip.duration):end(slot);
        place(applyParts(clip,a,round(b-a),ids),name,a,round(b-a),null,{key:'mix:'+id(),type:'動き'});resetTime(a);zoom=true;
      }else if(stepOnly){
        const base=current(),a=lo||hi!=null?lo:0,d=round(rangeEnd()-a);
        if(d<=0)throw Error('適用範囲を選択してください');
        const layer=applyParts(clip,a,d,ids);
        const c=empty('stand',base.duration);
        c.parts=insert([trim(base,0,base.duration)],{...trim(layer,0,d),at:a,label:name});
        s[s.mode]=c;
      }else if(edit()){
        putPose(anim.relative(anim.sample(clip,0)));
        if(typeof selection[0]?.p==='number')for(const id of effective()){
          const key=activeHold(s.motion,id,t);
          if(key?.at===t)key.thumb=selection[0].p;
        }
        s.mic=true;
      }else append(applyParts(clip,t,clip.duration,ids),name);
    });
    if(!direct){loop=true;button('loop').classList.add('on');return play();}
  }
  function beatsAt(time){
    const list=anim.bars[s.song].edges;
    const i=Math.max(0,list.findLastIndex(a=>a<=time));
    return i+(time-list[i])/((list[i+1]??(list[i]+60/176))-list[i]);
  }
  function timeAt(beat){
    const list=anim.bars[s.song].edges,i=Math.min(Math.floor(beat),list.length-1);
    return round(list[i]+(beat-i)*((list[i+1]??(list[i]+60/176))-list[i]));
  }
  function editLength(){
    const p=atTime(lineup(),t);
    const beats=beatsAt(end(p))-beatsAt(p.at);
    sheet('長さ ・ '+p.label,`<p>${interval(p)}　速度はそのまま。短くすると末尾を切り、長くすると先頭から繰り返します。</p>
      <div class="row">${btn('less','− 1拍')}<input id="beatCount" type="number" min=".25" step=".25" value="${beats.toFixed(2)}">拍${btn('more','＋ 1拍')}</div>
      <div class="row"><input type="number" id="seconds" min=".05" step=".001" value="${p.length}">秒</div>
      ${btn('sizeOK','長さを変更','accent full')}<p>短くして空いたところはリズム待機になります。</p>`);
    $('#beatCount').oninput=()=>$('#seconds').value=round(timeAt(beatsAt(p.at)+Math.max(.25,+$('#beatCount').value))-p.at);
    $('#seconds').oninput=()=>$('#beatCount').value=(beatsAt(p.at+Number($('#seconds').value))-beatsAt(p.at)).toFixed(2);
  }
  function requestSize(index,a,b){
    const list=lineup(),p=list[index];
    if(!Number.isFinite(a+b))throw Error('長さを指定してください');
    if(!live()){
      return change(()=>{
        if(a!==p.at){list[index-1].length=round(a-list[index-1].at);}
        p.length=round(b-a);pack();resetTime(p.at);
      });
    }
    const task=sizePlan(list,index,a,b);
    plan={task,a};
    if(!task.conflict.length)return resolveSize(false);
    sheet('ほかの振りと重なります',`<p>${task.conflict.map(x=>esc(x.label)).join('、')} と重なります。閉じると変更を取り消します。</p>
      ${btn('overwrite','重なる部分だけ上書き','accent full')}
      ${btn('shift',a<p.at?'前の振りを前へずらす':'後ろの振りを後ろへずらす','violet full')}
      <p>ずらして曲の外に出た部分は切れます。</p>`);
  }
  function resolveSize(shift){
    const {task,a}=plan;
    change(()=>finishList(shift?task.shift():task.replace(),a));
  }
  function deleteMenu(){
    const p=atTime(lineup(),t);
    sheet(songs[s.song]+'の振り付け',`<p>削除したところでは軽くリズムを取ります。ほかの時刻は動きません。</p>
      ${btn('deleteBlock',esc(p.label)+' を削除','danger full')}
      ${lo||hi!=null?btn('deleteRange',secs(lo)+'〜'+secs(rangeEnd())+' を削除','danger full'):''}
      ${btn('deleteAll','この曲の振りを全消去','danger full')}
      ${btn('removeSlot','選んだ枠を初期振付に戻す','full')}
      ${btn('resetSong','この曲を初期振付に戻す','full')}
      <p>保存一覧と立ち位置は残ります。↶ で取り消せます。</p>`);
  }
  function railUI(){
    if(!live()&&!s.routine.parts.length)return '';
    return `<div class="stripRow"><button data-a="blockPrev" aria-label="前のブロック">‹</button><div id="board" aria-label="振付ブロック"></div><button data-a="blockNext" aria-label="次のブロック">›</button></div>
      <div class="row commands">${btn('blockMenu','操作','grow')}${live()?btn('size','長さ','grow on'):''}${btn('addAt','＋ 挿入','violet grow')}${btn('cutBlock','分割','grow')}${live()?btn('magnet','拍吸着',magnet?'on':''):''}</div>`;
  }
  function mountBoard(){
    strip?.clear();strip=null;
    const node=$('#board');if(!node||inLane())return;
    const list=lineup();
    function select(i){
      // ブロックを選び直したら、前に設定したループ区間は編集対象にしない。
      lo=0;hi=null;timeline();locate(list[i].at);store();
    }
    strip=board(node,list,{
      live:live(),snap:live()&&magnet,edges:anim.bars[s.song].edges,locked:()=>busy,
      pause:stop,cancel:()=>draw(),
      select,
      menu:i=>{if(i!==selectedIndex(list))select(i);menuBlock();},
      resize:(i,side,at)=>run(()=>{
        const p=list[i];
        if(!live()){
          const n=side==='left'?i:i+1;
          return change(()=>{const next=boundary(list,n,at);finishList(next,next[n].at);});
        }
        requestSize(i,side==='left'?at:p.at,side==='right'?at:end(p));
      }),
      move:(from,to,swap)=>run(()=>{
        if(from===to||(!swap&&from+1===to)){locate(list[from].at);return;}
        change(()=>{
          const next=rearrange(list,from,to,swap);
          finishList(next,next[swap||to<from?to:to-1].at);
        });
      })
    });
  }
  function menuBlock(){
    const list=lineup(),p=atTime(list,t);if(!p)return;
    const child=live()&&childAt(p,t);
    const mid=round((p.at+end(p))/2);
    sheet(p.label||'ブロック',`<p>${interval(p)}　・　${secs(p.length)}</p>
      <div class="row">${btn('parseBlock','振りを編集','accent grow')}${btn('dup','複製','grow')}${btn('cutBlock','分割','grow')}</div>
      ${child?btn('child','中の動きを編集 ／ '+esc(child.label||'動き'),'full on'):''}
      <div class="row">${btn('addAt','前に挿入','violet grow')}${btn('addAfter','後ろに挿入','violet grow')}</div>
      <p>分割点を指定（秒）</p><div class="row"><input id="splitTime" type="number" step="0.001" min="${p.at}" max="${end(p)}" value="${round(t>p.at+.08&&t<end(p)-.08?t:mid)}">${btn('cutHere','ここで分割')}</div>
      ${live()?btn('size','拍数・秒数で長さを変更','full')+btn('unplace','削除・初期化','danger full'):btn('del:'+list.indexOf(p),'この動きを削除','danger full')}
      <p>左右にスワイプでスクロール。長押しして中央へ重ねると交換、境目で移動。両端で長さを調整します。</p>`);
  }
  function splitAt(value){
    const list=lineup(),i=selectedIndex(list),p=list[i];
    let at=value??(t<=p.at+.08||t>=end(p)-.08?(p.at+end(p))/2:t);
    if(live()&&magnet&&value==null){
      const beat=snapTime(anim.bars[s.song].edges,at);
      if(beat>p.at+.08&&beat<end(p)-.08)at=beat;
    }
    if(!Number.isFinite(at))throw Error('秒数を指定してください');
    const next=split(list,i,at);
    change(()=>finishList(next,next[i+1].at));
  }
  function offerInsert(part,after,duplicate=false){
    const list=lineup(),idx=selectedIndex(list),p=list[idx];
    const start=lo||hi!=null?lo:p.at,finish=lo||hi!=null?rangeEnd():end(p);
    const at=after?end(p):p.at;
    pendingInsert={part,after,idx,start,finish,at,duplicate};
    if(!live())return insertBlock(false);
    const can=at<lengths[s.song]-.08;
    sheet('「'+part.label+(duplicate?'」を複製':'」を挿入'),`<p>${secs(part.length)}の動きです。立ち位置と向きは曲の時刻に残ります。</p>
      ${duplicate?'':btn('fitIn','指定区間に収める','accent full')}
      ${duplicate?'':'<p>'+start.toFixed(2)+'〜'+finish.toFixed(2)+'秒で切り取り・反復。速度と後ろの時刻を維持します。</p>'}
      ${btn('pushIn','後ろにずらす','violet full',can?'':'disabled')}
      <p>${can?secs(at)+'に挿入します。曲の末尾からはみ出す '+secs(part.length)+'分は切れます。元に戻すこともできます。':'曲の最後には追加できません。'}</p>`);
  }
  function insertBlock(fitOnly){
    const {part,after,idx,start,finish,at}=pendingInsert;
    if(fitOnly){
      const next=insert(s.book.shows[s.song],{...fit(part,start,round(finish-start)),soft:true});
      change(()=>{clearSpan(s.book.layers?.[s.song],start,finish);s.book.shows[s.song]=next;resetTime(start);zoom=true;});
    }else{
      const next=pushIn(lineup(),idx+(after?1:0),part,live()?lengths[s.song]:Infinity);
      change(()=>finishList(next,at));
    }
  }
  function openClip(force,inside){
    const list=lineup(),p=atTime(list,t),segment=inside?childAt(p,t):p;
    if(!segment)throw Error('編集する動きを選んでください');
    const a=force||!live()?segment.at:inLane()?span()[0]:lo||hi!=null?lo:segment.at;
    const b=force||!live()?end(segment):inLane()?span()[1]:lo||hi!=null?rangeEnd():end(segment);
    const exact=a===segment.at&&Math.abs(b-end(segment))<.001;
    const clean={...empty(s.song,lengths[s.song]),revue:true,parts:s.book.shows[s.song].filter(x=>x.at<b&&end(x)>a)};
    const touched=live()&&allEntries(layerRows()).some(x=>x.at<b&&finish(x)>a);
    if(b-a<.029)throw Error('編集する時間を選んでください');
    const clip=exact?visibleClip(segment):section(clean,a,b);
    if(touched)clip.layers={...clip.layers,...sliceRows(layerRows(),a,b)};
    const info=describe(segment,s.book);
    const linked=exact&&!segment.gap&&!touched;
    const from=live()?{a,b,song:s.song,link:linked?info:null}:{a,b,routine:true,index:list.indexOf(p)};
    if(live())from.original=JSON.stringify({...clip,layers:undefined});
    const time=t>=b-.001?0:round(clamp(t-a,0,b-a));
    change(()=>{lane='all';loadMotion(clip,exact?segment.label:'選択区間',from);t=time;});
  }
  function optionsFor(from,saving){
    if(from.routine)return btn(saving?'applySection':'single','ルーチンのこの枠に適用','accent full');
    const link=from.link;
    const hits=link?targets(s.book,anim.bars,link.key):[];
    const what=link?.type==='ルーチン'?'ルーチン':'動き';
    let html=btn(saving?'applySection':'single',(saving?'保存して':'')+'この区間だけに適用','accent full');
    if(hits.length>1){
      html+=btn(saving?'saveAllLinked':'allLinked',(saving?'保存して':'')+'同じ'+what+'全部に適用（'+hits.length+'か所）','violet full');
      html+='<details><summary>対象を確認 ・ '+esc(link.name)+'</summary>'+hits.map(h=>'<p>'+songs[h.song]+'　'+secs(h.at)+'〜</p>').join('')+'</details>';
    }else html+='<p>一括適用は、同じ保存元が複数あるときに、ブロック全体を選ぶと使えます。</p>';
    return html;
  }
  function applyFrom(c,name,all,item){
    const from=s.from,{a,b,song}=from;
    let count=1;
    if(from.routine){
      const p=s.routine.parts[from.index];
      if(!p||p.at!==a||end(p)!==b)throw Error('ルーチンの並びが変わりました。編集する動きを選び直してください');
      s.routine.parts[from.index]=fit({...trim(c,0,c.duration),label:name,soft:true,...refOf(item)},a,round(b-a));
      s.mode='routine';
    }else{
      s.song=song;
      if(all){
        count=updateLinked(s.book,anim.bars,from.link,c,name,item);
        if(item)from.link={key:'ref:'+item.id,name,type:item.type};
      }
      else if(!item&&from.original&&from.original===JSON.stringify({...c,layers:undefined})&&c.layers){
        const rows=(s.book.layers??={})[song]??={};
        writeRows(rows,c.layers,a,b);
      }
      else {
        const exact=Math.abs(c.duration-(b-a))<.001?c:{...empty('stand',round(b-a)),parts:[{...trim(c,0,c.duration),length:round(b-a),rate:c.duration/(b-a)}]};
        place(exact,name,a,b-a,item,from.link);
      }
      s.mode='live';
    }
    lane='all';resetTime(a);lo=a;hi=round(b);zoom=!from.routine;
    s.loaded=JSON.stringify(c);s.editId=item?.id;
    return all?count+'か所に適用しました':'この区間だけに適用しました';
  }
  const route=()=>s.book.routes?.[s.song]||[];
  function stageMap(at){
    const existing=route().find(pt=>Math.abs(at-pt.at)<.001);
    const rows=route().map(pt=>`<div class="row entry">${btn('map:'+pt.at,secs(pt.at)+'　'+(pt.mode==='walk'?'歩く':'踊る')+'　'+pt.yaw+'°','grow')}${btn('goPoint:'+pt.at,'見る')}${btn('erasePoint:'+pt.at,'×','danger')}</div>`).join('');
    sheet('本番の立ち位置 ／ '+at.toFixed(2)+'秒',`
      <div class="topNote">${songs[s.song]}　図をタッチして到着位置を指定</div>
      <div id="floorPlan" aria-label="本番のステージを上から見る">
        <small>ステージ奥</small><svg width="100%" height="100%"><line id="pathLine" stroke="#6ef1dd" stroke-dasharray="4 4" stroke-width="2"/></svg>
        <i id="previous"></i><i id="destination"></i><small>客席側</small>
      </div><div id="xyText"></div>
      <div class="row"><div id="compass" aria-label="向きを回す"><i id="direction"></i></div>
        <div class="grow"><div class="row"><strong class="grow">向き</strong><output id="yawText"></output></div>
        <div class="row faces">${[['左',-90],['正面',0],['右',90],['後ろ',180]].map(([n,v])=>'<button data-face="'+v+'">'+n+'</button>').join('')}</div></div></div>
      <div class="row"><select class="grow" id="travel"><option value="dance">踊りながら移動</option><option value="walk">歩いてから踊る</option></select>
      <input type="number" id="travelTime" aria-label="移動にかける秒数" step=".1" min="0">秒</div>
      <p id="travelNote"></p>
      <div class="row"><button id="toCenter">中央・正面</button>${btn('setPoint',existing?'位置を更新':'到着点を追加','accent grow')}</div>
      <p>円をなぞると向きが変わります。到着後は次の移動まで維持。視点操作は記録されません。</p>
      ${rows?'<h4>この曲の到着点</h4>'+rows:''}`);
    readPoint=mapView(root,route(),at,existing);
  }
  function render(){
    const c=current();
    t=clamp(t,0,c.duration);
    for(const k in modes)button(k).classList.toggle('on',k===s.mode);
    button('undo').disabled=!undo.length;button('redo').disabled=!redo.length;
    button('ik').textContent=ik?'IK ON':'IK OFF';button('ik').classList.toggle('on',ik);
    button('pins').classList.toggle('on',show);
    for(const k of ['ik','pins','focus'])button(k).hidden=!edit()||inLane();
    updateStatus();context();
    const panel=$('#panel');
    if(panel.dataset.mode!==s.mode){panel.scrollTop=0;panel.dataset.mode=s.mode;}
    if(edit()&&wide){wide=false;rig.wide(false);}
    button('wide').hidden=edit();button('wide').classList.toggle('on',wide);

    if(!edit()||inLane()||selecting)jointOpen=false;
    panel.classList.toggle('jointOpen',jointOpen);
    panel.classList.remove('laneEditing','selecting');
    if(edit()){
      const jointList=[...joints,'全体の位置','空いた手の形','マイク'];
      const angles=axis===20?['前後','左右','ひねり']:axis===19?[]:axis===18?['左右','高さ','前後','向き']:space==='screen'?['横軸 X','縦軸 Y','奥行 Z']:space==='world'?['舞台 X','高さ Y','前後 Z']:['曲げる','横に回す','ひねる'];
      panel.innerHTML=`<div class="row primaryEdit">${btn('maker','ポーズを選ぶ','violet grow')}${btn('key','＋ 今の姿勢','accent grow')}${s.from?btn('return',s.from.slot?'反映…':'適用先…','on'):btn('load','読込')}</div>
      <div id="quick"></div><div id="editExtras"></div><div id="scopeBox" hidden></div><div id="detail" hidden></div>
      <div class="jointEditor" ${jointOpen?'':'hidden'}>
      <div class="row"><select id="joint" aria-label="部位" class="grow">${opts(jointList,axis)}</select>
      ${btn('neutral',axis<18?'先まで戻す':'初期値','on')}${axis===20?btn('switchHand','持ち替え','violet'):''}${btn('closeJoint','完了','accent')}</div>
      ${axis<18?'<div class="row axes"><small>回転軸</small>'+Object.entries({joint:'関節',screen:'画面',world:'X・Y・Z'}).map(([k,n])=>btn('axis:'+k,n,'grow '+(space===k?'on':''))).join('')+'</div>':''}
      ${angles.map((v,i)=>`<label class="angle">${v}<span class="anglePad"><input type="range" aria-label="${v}" data-axis="${i}" min="-180" max="180" value="0"></span><output>0${axis===18&&i<3?' cm':'°'}</output></label>`).join('')}
      ${axis===19?'<div class="chips">'+['開く','指差し','握る','軽く指す'].map((n,i)=>btn('hand:'+i,n)).join('')+'</div>':''}
      ${axis===20?'<div class="chips">'+btn('autoMic','自動補正')+btn('flipMic','上下反転')+btn('clearMicKey','角度の点を削除')+'</div>':''}
      </div><details class="otherEdit"${$('#panel .otherEdit')?.open?' open':''}><summary>その他の編集</summary>
      <div class="chips">${s.from?btn('load','読込'):''}${btn('duration',secs(c.duration))}${btn('remove','点を削除')}${btn('mirror','左右反転')}${btn('copy','コピー')}${btn('paste','貼る','',clipBoard?'':'disabled')}${btn('pose','ポーズ読込')}${btn('mic','マイク表示',s.mic?'on':'')}</div>
      <div class="row"><small>点の間</small><select class="grow" id="curve">${opts({smooth:'なめらか',linear:'一定速度',hold:'切り替え'},c.curve||'smooth')}</select>${btn('restore','この部位の全編集を消す')}</div>
      <div class="chips">${btn('compose','ポーズ × ステップ')}${btn('new','新しく作る')}${btn('batch','ルーチンに追加','violet')}${btn('trial','町の自分で試す')}</div>
      <p>「ここから先を戻す」で今の時点の選択部位から先を基本姿勢に戻せます。「画面」は今の視点が基準。「X・Y・Z」はステージに固定した軸です。</p></details>`;
    }else if(!live()){
      panel.innerHTML=`<div class="row">${btn('add','＋ 動きを追加','accent grow')}${btn('loadRoutine','保存一覧')}${btn('empty','新規')}</div>
      ${railUI()}
      ${c.parts.length?c.parts.map((p,i)=>`<div class="entry row">${btn('goto:'+i,'<small>'+secs(p.at)+'</small> '+esc(p.label),'grow ellip')}${btn('up:'+i,'↑','',i?'':'disabled')}${btn('down:'+i,'↓','',i===c.parts.length-1?'disabled':'')}${btn('length:'+i,secs(p.length))}${btn('del:'+i,'×','danger')}</div>`).join(''):'<p>歩く → 手を振る → お辞儀など、使いたい順に動きを追加。秒数を押すと速さを変更できます。</p>'}
      <div class="chips">${btn('editRoutine','ポーズ編集')}${btn('trial','町の自分で試す')}${btn('mic','マイク表示',s.mic?'on':'')}</div>`;
    }else{
      panel.innerHTML=`<div class="row"><select id="song" aria-label="曲" class="grow">${opts({short:'ショート',long:'ロング'},s.song)}</select>${btn('snap','拍に合わせる')}${btn('zoom','8秒表示',zoom?'on':'')}</div>
      ${railUI()}
      <div class="row blockActions">${btn('stage','立ち位置・向き'+(route().length?' '+route().length:''),'stageBtn')}${btn('extract','振りを編集','accent')}${btn('unplace','削除','danger')}</div>
      <div class="row blockActions">${btn('place','ここに配置','violet')}${btn('list','配置一覧 '+(c.parts.length+allEntries(c.layers).length))}${btn('test','試す')}</div>
      <p>スワイプで横送り。長押しして重ねると交換、境目に落とすと移動。ピンクはサビ、青は元の振り、緑はまとめて変更、紫は個別の配置。始点と終点を指定すると、選んだ範囲に長さを合わせて配置します。秒数から位置を直接指定できます。</p>`;
    }
    if(edit()||live())panel.insertAdjacentHTML('afterbegin',laneBar()+(inLane()?laneControls():''));
    if(live()&&!inLane())panel.querySelector('.row').insertAdjacentHTML('afterend','<div class="showTools">'+btn('maker','ポーズ × ステップ','makeBar')+btn('jumpHook','サビへ','hookBtn')+'</div>');
    if(s.mode==='routine')panel.insertAdjacentHTML('afterbegin',btn('maker','ポーズ × ステップ','makeBar'));
    if(edit()&&inLane()){
      if(s.from)panel.querySelector('.laneTools').append(button('return'));
      button('load').dataset.a='laneLoad';
    }
    if(live()&&inLane()){
      panel.querySelector('.row:has(#song)').hidden=true;
      for(const el of panel.querySelectorAll('.stripRow,.commands,.blockActions,p'))el.hidden=true;
      panel.insertAdjacentHTML('beforeend','<div class="row">'+btn('laneLoad','保存した動き','grow')+btn('extract','振りを編集','grow violet')+'</div>');
    }
    if(edit()){
      panel.classList.toggle('laneEditing',inLane());
      panel.classList.toggle('selecting',selecting);
      if(inLane())$('#laneHint').nextElementSibling.append(button('laneLoad'));
      quickTools();extras();
      if(jointOpen){
        const axes=panel.querySelector('.axes');
        if(axes)panel.querySelector('.jointEditor').append(axes);
        panel.scrollTop=0;
      }
    }
    mountBoard();prepareSong();refreshPlay();rig.setIK(ik);pins();timeline();draw();
  }
  const handImages=new Map();
  const holdIds=effective;
  function endHold(c,ids,at,remove=false){
    let changed=0;
    for(const j of ids){
      const h=activeHold(c,j,at);
      if(!h)continue;
      if(remove||h.at===at)c.holds[j]=c.holds[j].filter(v=>v!==h);
      else h.end=at;
      changed++;
    }
    return changed;
  }
  function saveHold(range){
    const a=range?lo:t,b=range?rangeEnd():hi;
    if(range&&!(hi!=null||lo>0))throw Error('先に始点・終点を指定してください');
    if(!holdIds().length)throw Error('持続する部位を選んでください');
    const p=normalized();
    change(()=>{
      for(const j of holdIds())hold(s.motion,j,a,portion(p,j),b);
      selecting=false;
    });
    message(scopeLabel()+'を'+(b!=null&&b>a?secs(songTime(b))+'まで':'動きの最後まで')+'維持');
  }
  function togglePin(j){
    scope.ids=scope.ids.includes(j)?scope.ids.filter(k=>k!==j):[...scope.ids,j];
    refreshPins();
  }
  function refreshPins(){
    $('#scopeBtn').textContent=scopeLabel();
    for(const el of root.querySelectorAll('[data-joint]'))
      el.classList.toggle('on',scope.ids.includes(+el.dataset.joint));
    pins();
  }
  function extras(){
    const host=$('#editExtras');
    host.innerHTML=selecting?'<div class="row">'+btn('holdNow','選択した点でポーズを打つ','accent grow')+btn('pickPins','完了')+'</div>':'';
    if(selecting){
      host.insertAdjacentHTML('beforeend','<div class="jointChoices">'+joints.map((n,i)=>'<button data-joint="'+i+'" class="'+(scope.ids.includes(i)?'on':'')+'">'+n+'</button>').join('')+'</div>');
      host.querySelector('.jointChoices').onclick=e=>{if(e.target.dataset.joint)togglePin(+e.target.dataset.joint);};
    }
  }
  function holdTools(){
    sheet('適用する部位',`<div class="row">${btn('pickPins','関節を複数選択','grow')}${btn('mirrorPair','腕ミラー連動',mirrorArms?'on':'')}</div>
      <div id="holdParts"></div><h4 id="holdLabel"></h4>
      <div class="row">${btn('holdNow','ここから持続','accent grow')}${btn('holdSpan','区間固定','grow')}</div>
      <div class="row">${btn('holdEnd','ここで元の動きへ','grow')}${btn('holdClear','持続を解除','danger grow')}</div>
      <p>選んだ部位だけ、次のポーズまで滑らかにつなぎます。最後の姿勢は終点まで続きます。</p>`);
    const update=()=>{refreshPins();$('#holdLabel').textContent=scopeLabel()+' ・ 持続中 '+holdIds().filter(i=>activeHold(s.motion,i,t)).length+'点';};
    bodyPicker($('#holdParts'),scope,update);update();
    $('#holdParts').addEventListener('click',e=>{if(e.target.closest('[data-done]'))hide();});
  }
  function micTools(){
    stopDetail?.();stop();rig.pins(false);
    const box=$('#detail'),p=sample(),left=hands(p[79]).swap;
    let length=.3;
    box.hidden=false;box.scrollTop=0;$('#panel').scrollTop=0;
    box.innerHTML=`<div class="row"><strong class="grow">${left?'左':'右'}手から持ち替え</strong><button id="micCancel">閉じる</button></div>
      <div class="extraChips">${[0,.3,.5,.8].map((x,i)=>'<button data-length="'+x+'">'+['瞬時','速い 0.3','通常 0.5','ゆっくり 0.8'][i]+'</button>').join('')}</div>
      <div class="row"><input aria-label="持ち替え時間" id="passLength" type="number" step=".05" min="0" max="10" value="0.3">秒<button class="accent grow" id="switchMic">${left?'右':'左'}手へ</button><button id="doubleMic">両手持ち</button></div>
      <div class="row"><button id="releaseMic">ここで元の腕へ</button><button id="deletePass">持ち替え削除</button></div><small id="micInfo"></small>`;
    stopDetail=()=>{box.oninput=null;box.onclick=null;box.replaceChildren();box.hidden=true;stopDetail=null;pins();draw();};
    function timing(){
      length=$('#passLength').valueAsNumber;
      for(const b of box.querySelectorAll('[data-length]'))b.classList.toggle('on',length===+b.dataset.length);
    }
    box.oninput=timing;
    box.onclick=e=>{
      const el=e.target.closest('button');if(!el)return;
      if(el.dataset.length){$('#passLength').value=el.dataset.length;timing();return;}
      const k=el.id;
      if(k==='micCancel')return stopDetail();
      const pass=k==='switchMic'||k==='doubleMic',c=s.motion;
      if(pass&&(!Number.isFinite(length)||length<0||length>10||length>rangeEnd()-t+.0001)){
        $('#micInfo').textContent='残り '+secs(Math.max(0,rangeEnd()-t))+' 以内で指定してください';return;
      }
      if(pass&&scope.lock.some(i=>[6,7,8,9,10,11].includes(i))){
        $('#micInfo').textContent='両腕の固定を解除してください';return;
      }
      stopDetail();
      change(()=>{
        s.mic=true;
        if(k==='releaseMic'||k==='deletePass'){
          const old=latest(c.passes,t);if(!old)return;
          if(k==='releaseMic'&&old.at<t)old.end=t;else c.passes=c.passes.filter(v=>v!==old);
          return;
        }
        if(pass){
          passAt(c,t,length,k==='doubleMic',p,anim.danceMix);
          if(hi!=null&&hi>t)latest(c.passes,t).end=hi;
        }
      });
      if(pass&&length)play().catch(error);
    };
    timing();
  }
  function openJoint(j){
    axis=j;jointOpen=true;
    if(axis===20)s.mic=true;
    if(axis<18||axis===20)rig.select(axis);
    render();$('#panel').scrollTop=0;
  }
  function closeJoint(){
    if(!jointOpen)return;
    jointOpen=false;rig.select(-1);render();$('#panel').scrollTop=0;
  }
  function quickTools(){
    const strip=$('#quick');
    strip.innerHTML='<button data-quick="r">右手</button><button data-quick="l">左手</button><button data-quick="neck">首・頭</button><button id="scopeBtn" data-a="holdTools">'+scopeLabel()+'</button>'+btn('micJoint','マイク',axis===20?'on':'');
    strip.insertAdjacentHTML('beforeend',btn('jointList','関節'));
    for(const b of strip.querySelectorAll('[data-quick]')){
      b.onclick=()=>{if(!busy&&!pen){stopDetail?.();detail(b.dataset.quick);}};
    }
  }
  function detail(which){
    const neck=which==='neck',base=sample(),hand=hands(base[79]),male=spec.sex==='m';
    const held=s.mic&&(hand.swap?'l':'r')===which;
    if(held){message('マイクを持つ手です。「マイク」→「持ち替え」で空けられます');return;}
    if(scope.lock.includes(neck?4:which==='l'?19:20)){message('この部位は固定中です');return;}
    const before=t,wasPlaying=playing;
    const syncDetail=wasPlaying&&media&&binding();
    stop();rig.pins(false);$('#scopeBox').hidden=true;
    if(syncDetail){media.currentTime=songTime(before);media.play().catch(()=>message('再生を押して再開してください'));}
    const box=$('#detail'),lens=document.createElement('canvas');
    lens.width=lens.height=240;lens.id='lens';$('#view').append(lens);
    const angles=[['正面',0,0,0],['左に傾ける',0,0,-15],['右に傾ける',0,0,15],['深く左',0,0,-29],['深く右',0,0,29],['あごを引く',0,13,0],['上向き',0,-21,0],['左向き',46,0,0],['右向き',-46,0,0],['うなずき',0,16,0],['左右に振る',30,0,0]];
    const items=neck?angles.map((a,i)=>i):[...Array.from({length:14},(_,i)=>i+4),0,1,2,3];
    let selected=neck?-1:items.indexOf(hand[which]),patches,custom=false,raf,thumbJob;
    const title=i=>neck?angles[i][0]:labels[i];
    box.hidden=false;box.scrollTop=0;$('#panel').scrollTop=0;
    box.className=neck?'neckChoices':'handChoices';
    box.innerHTML='<div class="row"><strong class="grow" id="value"></strong><button id="backQuick">取消</button><button id="okQuick" class="accent">決定</button></div>'+
      '<div id="picks">'+items.map(i=>'<button aria-label="'+title(i)+'" data-choice="'+i+'">'+(neck?'':'<canvas width="96" height="96"></canvas>')+'<span>'+title(i)+'</span></button>').join('')+'</div>'+
      (neck?'<div id="neckTools"><div id="pad"><i></i></div><div class="grow"><small>中央で正面・外周で傾ける</small><span class="anglePad"><input aria-label="首の傾き" id="tilt" type="range" min="-40" max="40" value="0"></span><output id="deg"></output></div></div>':'');
    const rail=$('#picks'),tiles=[...rail.children];
    const previewAt=performance.now();let rot=[0,0,0];
    function paint(a=rot){
      let local=before;
      if(wasPlaying){
        if(syncDetail){
          if(media.currentTime>=songTime(rangeEnd())||media.ended){media.currentTime=songTime(lo);if(media.paused)media.play().catch(()=>{});}
          local=clamp(toClip(syncDetail,media.currentTime),lo,rangeEnd());
        }else local=lo+((before-lo+(performance.now()-previewAt)*.001*speed())%(rangeEnd()-lo||1));
      }
      const p=wasPlaying?anim.sample(current(),local):base.slice();
      if(!wasPlaying&&base.mic)p.mic=base.mic;
      if(neck){
        for(const j of [4,5]){
          const q=rig.neck(j,a,male);
          p.splice(j*4,4,...q);
        }
        patches={4:portion(p,4),5:portion(p,5)};
      }else{
        hand[which]=items[selected];p[79]=encode(hand);patches={19:[p[79]]};
      }
      rig.apply(p,s.mic,male,true);rig.closeup(lens,which);
    }
    const dynamic=()=>neck&&!custom&&selected>=9;
    function choose(i){
      cancelAnimationFrame(raf);custom=false;selected=clamp(i,0,items.length-1);
      tiles.forEach((b,j)=>b.classList.toggle('on',j===selected));
      $('#okQuick').disabled=false;
      $('#value').textContent=(neck?'首':which==='r'?'右手':'左手')+' ・ '+title(items[selected]);
      if(neck){rot=angles[selected].slice(1);syncPad();}
      paint();
      if(dynamic()||wasPlaying){
        const begin=performance.now();
        const loop=now=>{const u=(now-begin)/1000;paint(dynamic()?wave(u):rot);raf=requestAnimationFrame(loop);};
        raf=requestAnimationFrame(loop);
      }
    }
    function wave(u){return selected===9?[0,9-11*Math.cos(2*Math.PI*u),0]:[31*Math.sin(2*Math.PI*u),0,0];}
    function syncPad(){
      $('#tilt').value=rot[2];
      $('#pad i').style.transform='translate('+rot[0]*.58+'px,'+rot[1]*.9+'px)';
      $('#deg').textContent='横 '+rot[0]+'°　縦 '+rot[1]+'°　傾き '+rot[2]+'°';
    }
    function adjust(){
      $('#okQuick').disabled=false;if(!wasPlaying)cancelAnimationFrame(raf);custom=true;syncPad();paint();$('#value').textContent='首 ・ 手動';
      tiles.forEach(b=>b.classList.remove('on'));
    }
    function accept(){
      if(!box.isConnected||box.hidden||!stopDetail||!patches)return;
      const moving=dynamic();
      stopDetail(false);
      change(()=>{
        if(!moving)patch(patches,[which==="l"?19:20]);
        else{
          const endTime=Math.min(s.motion.duration,t+1);
          if(endTime-t<.1)throw Error('動きを入れる時間が足りません');
          endHold(s.motion,[4,5].filter(j=>!scope.lock.includes(j)),t);
          for(let k=0;k<=8;k++)for(const j of [4,5])if(!scope.lock.includes(j))
            addKey(s.motion,j,t+(endTime-t)*k/8,rig.neck(j,wave(k/8),male));
        }
      });
      if(wasPlaying)play();
    }
    stopDetail=(resume=false)=>{
      cancelAnimationFrame(raf);cancelAnimationFrame(thumbJob);lens.remove();box.replaceChildren();box.hidden=true;box.className='';
      if(syncDetail)media?.pause();stopDetail=null;t=before;pins();draw();if(resume&&wasPlaying)play();
    };
    $('#backQuick').onclick=()=>stopDetail(true);$('#okQuick').onclick=()=>run(accept);
    // Dragging only previews. The same explicit buttons finish both hand and head edits.
    function previewTile(e){
      const tile=root.elementFromPoint(e.clientX,e.clientY)?.closest('[data-choice]');
      const i=tiles.indexOf(tile);
      if(i>=0&&i!==selected)choose(i);
    }
    rail.onpointerdown=e=>{
      if(e.button!==0||!e.target.closest('[data-choice]'))return;
      rail.setPointerCapture(e.pointerId);previewTile(e);
    };
    rail.onpointermove=e=>{if(rail.hasPointerCapture(e.pointerId))previewTile(e);};
    rail.onclick=e=>{
      const i=tiles.indexOf(e.target.closest('button'));
      if(!e.detail&&i>=0)choose(i);
    };
    if(neck){
      const pad=$('#pad');
      let ring=false;
      const padMove=e=>{
        if(!pad.hasPointerCapture(e.pointerId))return;
        const r=pad.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;
        if(ring)rot[2]=Math.round(clamp(Math.atan2(x,-y)*180/Math.PI,-40,40));
        else if(Math.hypot(x,y)<5)rot=[0,0,0];
        else{rot[0]=Math.round(clamp(x*1.65,-55,55));rot[1]=Math.round(clamp(y,-32,32));}
        adjust();
      };
      pad.onpointerdown=e=>{const r=pad.getBoundingClientRect();ring=Math.hypot(e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2)>r.width*.39;pad.setPointerCapture(e.pointerId);padMove(e);};
      pad.onpointermove=padMove;$('#tilt').oninput=e=>{rot[2]=+e.target.value;adjust();};
    }
    const initial=Math.max(0,selected);
    $('#value').textContent=neck?'首・頭':which==='r'?'右手':'左手';
    $('#okQuick').disabled=true;
    if(selected>=0)tiles[selected].classList.add('on');
    selected=-1;
    rig.closeup(lens,which);
    if(!neck){
      let i=0;
      const next=()=>{
        const j=(initial+i)%tiles.length;
        const tile=tiles[j].querySelector('canvas'),key=s.actor+':'+which+':'+items[j];
        if(handImages.has(key))tile.getContext('2d').drawImage(handImages.get(key),0,0);
        else{
          rig.handTile(tile,which,items[j]);
          if(handImages.size>=72)handImages.delete(handImages.keys().next().value);
          const image=document.createElement('canvas');image.width=image.height=96;
          image.getContext('2d').drawImage(tile,0,0);handImages.set(key,image);
        }
        i++;
        if(i<tiles.length)thumbJob=requestAnimationFrame(next);
      };
      thumbJob=requestAnimationFrame(next);
    }
  }
  function setMic(value){
    s.mic=true;
    event(s.motion.micKeys??=[],{at:t,value});
    timeline();draw();
  }
  function begin(){if(!pen){t=round(t);pen={prev:stamp(),start:normalized()};}}
  function patch(values,fingers=[19,20]){
    const c=s.motion;
    if(mirrorArms&&pen){
      const ids=Object.keys(values).map(Number).filter(i=>i>=6&&i<=11);
      if(ids.length){
        const temp=pen.start.slice();
        for(const j of ids)temp.splice(j*4,4,...values[j]);
        rig.apply(temp,s.mic,spec.sex==='m',true);
        const reflected=rig.mirror(temp);
        for(const j of ids){
          const other=j<9?j+3:j-3;
          if(!ids.includes(other))values[other]=portion(reflected,other);
        }
      }
    }
    for(const [j,v] of Object.entries(values)){
      const n=Number(j);
      if(n!==19&&scope.lock.includes(n))continue;
      if(n===19&&scope.lock.some(i=>i>=19)){
        const before=hands(sample()[79]),after=hands(v[0]);
        if(scope.lock.includes(19))after.l=before.l;
        if(scope.lock.includes(20))after.r=before.r;
        after.swap=before.swap;v[0]=encode(after);
      }
      if(n===19){
        for(const id of fingers)if(!scope.lock.includes(id))hold(c,id,t,v,hi);
      }else hold(c,n,t,v,hi);
    }
    timeline();draw();
  }
  function commit(){if(!pen)return;remember(pen.prev);pen=null;render();store();}
  function putPose(p){
    if(!effective().length)throw Error('適用する部位を選んでください');
    const ids=effective(),q=combine(normalized(),p,ids);
    patch(Object.fromEntries([...new Set(ids.map(j=>Math.min(19,j)))].map(j=>[j,portion(q,j)])),ids.filter(i=>i>=19));
  }
  function pack(){
    let at=0;for(const p of s.routine.parts){p.at=at;at=round(at+p.length);}
    s.routine.duration=at||1;
  }
  function append(c,name,item){
    const p={...trim(c,0,c.duration),label:name,...refOf(item),soft:true};
    s.routine.parts.push(p);pack();s.mode='routine';resetTime(p.at);
  }
  function place(c,name,at,d,item,link){
    const duration=Math.min(d||c.duration,lengths[s.song]-at);
    if(duration<.033)throw Error('もう少し前の位置を選んでください');
    const p={...trim(c,0,c.duration),at,length:round(duration),label:name,...refOf(item),group:link?.key,kind:link?.type};
    clearSpan(s.book.layers?.[s.song],at,round(at+duration));
    s.book.shows[s.song]=insert(s.book.shows[s.song],p);
  }
  let choices=[],intent,saveItem,numberAction;
  function picker(what){
    choices=[];intent=what;
    const entry=(name,type,fn,item)=>btn('pick:'+choices.push({name,fn,item}),esc(name)+'<small>'+esc(type)+'</small>');
    const groups=[];
    const group=(title,list)=>list.length?`<h4 id="group${groups.push(title)}">${title} ・ ${list.length}</h4><div class="list">${list.join('')}</div>`:'';
    const items=s.book.library.filter(i=>what==='loadRoutine'?i.type==='ルーチン':what==='pose'?i.type==='ポーズ':true);
    let html=group('保存一覧',items.map(i=>entry(i.name,i.type+' ・ '+secs(i.clip.duration)+' ／ '+useText(i),()=>copy(i.clip),i)));
    if(!['pose','loadRoutine'].includes(what)){
      html+=group('日常',Object.entries(daily).map(([k,name])=>entry(name,secs(anim.motions.dur[k]),()=>empty(k,Math.max(.1,anim.motions.dur[k])))));
      html+=group('ライブの初期振付',dances.slice(24).map((n,i)=>entry(n,counts(i+24),()=>empty('d:'+(i+24),round(480/176)))));
      html+=group('旧振付',dances.slice(0,24).map((n,i)=>entry(n,'従来の8拍',()=>empty('d:'+i,round(480/176)))));
    }
    const jump=groups.length>1?'<div class="row jump">'+groups.map((n,i)=>btn('group:'+(i+1),n.startsWith('ライブ')?'ライブ':n,'grow')).join('')+'</div>':'';
    sheet({laneLoad:'選んだ部位に適用',pose:'ここにポーズを貼る',load:'動きを読み込む',loadRoutine:'ルーチンを読み込む',place:'ライブに配置',add:'動きを追加',addAt:'前に挿入',addAfter:'後ろに挿入'}[what],jump+(html||'<p>「保存」で一覧に追加できます。</p>')+(items.length?btn('manage','使用場所の確認・削除','full'):''));
  }
  function loadMotion(c,name,from,item){
    s.loaded=JSON.stringify(c);s.mode='motion';s.name=name;s.motion=c;s.from=from;s.editId=item?.id;resetTime();
    s.mic=!!from||c.source==='combo'||c.source.startsWith('d:')||!!lengths[c.source];
  }
  function pick(i){
    const {fn,name,item}=choices[i-1],c=fn();
    if(intent==='laneLoad'){
      const [a,b]=span();
      const clip=linkPose()&&item?.type==='ポーズ'?
        {...empty('combo',b-a),sequence:[anim.relative(anim.sample(c,0))],step:-1,titles:[name]}:c;
      addLayer(clip,name,a,b,laneMask());return;
    }
    if(intent==='load'){
      if(effective().length===all.length)loadMotion(c,name,null,item);
      else{
        const a=lo||hi!=null?lo:0,d=round(rangeEnd()-a);
        if(d<=0)throw Error('適用範囲を選択してください');
        const layer=applyParts(c,a,d,effective()),prior=current();
        const wrap=empty('stand',prior.duration);
        wrap.parts=insert([trim(prior,0,prior.duration)],{...trim(layer,0,d),at:a,label:name});
        s.motion=wrap;
      }
    }
    if(intent==='pose')putPose(anim.relative(anim.sample(c,0)));
    if(intent==='add')append(c,name,item);
    if(intent==='loadRoutine'){s.routine=c;s.routineName=name;s.routineId=item.id;resetTime();}
    if(intent==='place'){
      if(lo||hi!=null){place(c,name,lo,rangeEnd()-lo,item);t=lo;}
      else{
        const p=atTime(lineup(),t);
        const duration=p.gap?Math.min(c.duration,end(p)-t):end(p)-t;
        place(c,name,t,duration,item);
      }
    }
  }
  function counts(dance){
    return Object.keys(songs).map(k=>songs[k]+' '+slots(anim.bars,k,dance).length).join(' ／ ');
  }
  function useText(item){
    const list=uses(s.book,item);
    if(!list.length)return 'ライブ未配置';
    const entries=Object.keys(songs).map(k=>{
      const n=list.filter(p=>p.song===k&&!p.old).length;
      return n?songs[k]+' '+n+'か所':'';
    }).filter(Boolean);
    if(list.some(p=>p.version==='live'))entries.push('ライブで編集済み');
    if(list.some(p=>p.old&&p.version!=='live'))entries.push('旧版の配置あり');
    return entries.join('・');
  }
  function updateStatus(){
    const shows=JSON.stringify([s.book.shows,s.book.routes,s.book.layers]);
    if(lastShows!==shows){previewOnClose=true;lastShows=shows;}
    const sync=$('#sync'),unsent=published!==JSON.stringify(s.book);
    sync.textContent=unsent?'端末保存・未公開':published?'公開変更なし':'端末の下書き';
    sync.classList.toggle('pending',unsent);
    lastContext='';
  }
  function context(){
    const part=active(),ph=live()?phrase():null;
    const key=live()?ph[0]+'-'+part?.at:edit()?'edit':'part'+part?.at;
    if(lastContext===key)return;
    lastContext=key;
    let name,where;
    if(live()){
      name=part?.label||dances[ph[1]];
      where=songs[s.song]+' ・ '+(part?(part.preset!=null?'一括変更':'個別配置')+' '+interval(part):'初期振付');
    }else{
      const item=s.book.library.find(x=>x.id===(edit()?s.editId:s.routineId));
      const dance=edit()?danceOf(s.motion):null;
      name=edit()?s.name:(s.routineName||'新規ルーチン')+(part?' ／ '+part.label:'');
      const origin=edit()&&s.from?(s.from.slot?'配置を編集':s.from.routine?'ルーチン':originText(s.from)):item?'保存一覧':dance!=null?'初期振付':edit()&&daily[s.motion.source]?'日常':'下書き';
      const signature=JSON.stringify(current());
      const same=item&&JSON.stringify(item.clip)===signature;
      const dirty=!same&&(item||(edit()?s.loaded?signature!==s.loaded:!!(times(s.motion).length||s.motion.layers):!!part));
      if(dirty){
        $('#sync').textContent='編集中・未保存';
        $('#sync').classList.add('pending');
      }
      where=origin+' ・ '+(dirty?'変更は未適用':same?useText(item):dance!=null?counts(dance):'編集中');
    }
    $('#sourceName').textContent=name;$('#where').textContent=where;
  }
  function placementRow(p,i){
    const item=s.book.library.find(x=>x.id===p.ref);
    const desc=p.preset!=null?'一括変更'+(p.label===dances[p.preset]?'':' ／ '+dances[p.preset]):'個別配置';
    const old=p.version==='live'?' ・ ライブで編集':item&&p.version!==item.version?' ・ 旧版':p.ref&&!item?' ・ 保存元削除済み':!p.ref?' ・ 直接配置':'';
    return `<div class="entry row"><button data-a="jump:${i}" class="grow location">${esc(p.label)}<small>${interval(p)}　${desc+old}</small></button>${btn('drop:'+i,'外す','danger')}</div>`;
  }
  function placementList(){
    const parts=current().parts;
    const partial=Object.entries(layerRows()).flatMap(([k,row])=>row.map(p=>btn('rowJump:'+k+':'+p.at,esc(laneNames[k]||k)+' ・ '+esc(p.label)+'　'+interval(p),'full location')));
    sheet(songs[s.song]+'の配置一覧',`<div class="row">${Object.entries(songs).map(([k,n])=>btn('songList:'+k,n+' '+(s.book.shows[k].length+allEntries(s.book.layers?.[k]).length),'grow '+(s.song===k?'on':''))).join('')}</div>
      <p>名前を押すとその位置へ移動します。「外す」で元の振付に戻ります。</p>`+
      (parts.length?parts.map(placementRow).join(''):partial.length?'':'<p>全区間が初期振付です。</p>')+partial.join(''));
  }
  function summary(){
    return Object.entries(songs).map(([k,n])=>{
      const parts=s.book.shows[k];
      return `<details><summary>${n}の変更 ・ ${parts.length}か所</summary>${parts.map(p=>`<p>${interval(p)}　${esc(p.label)}</p>`).join('')||'<p>すべて初期振付</p>'}</details>`;
    }).join('');
  }
  function whereUsed(item){
    const list=uses(s.book,item);
    return list.length?list.map(p=>btn('locate:'+p.song+':'+p.at,
      songs[p.song]+'　'+interval(p)+'　'+(p.version==='live'?'ライブで編集':p.old?'旧版':p.preset!=null?'一括変更':'個別配置'),'full location')).join(''):'<p>ライブへの配置はありません。</p>';
  }
  function details(){
    if(live())return placementList();
    const item=s.book.library.find(x=>x.id===(edit()?s.editId:s.routineId));
    const dance=edit()?danceOf(s.motion):null;
    const spots=dance!=null?Object.entries(songs).map(([k,title])=>`<h4>${title}の「${dances[dance]}」</h4>`+
      slots(anim.bars,k,dance).map(({at,end})=>{
        const ps=s.book.shows[k].filter(p=>p.at<end&&round(p.at+p.length)>at);
        const label=ps.length?[...new Set(ps.map(p=>p.label))].join('、'):'初期振付';
        return btn('locate:'+k+':'+at,originText({a:at,b:end,song:k})+'　'+esc(label),'full location');
      }).join('')).join(''):'';
    sheet('編集中の動き',`<h3>${esc($('#sourceName').textContent)}</h3><p>${esc($('#where').textContent)}</p>
      ${item?'<h4>保存済みの動きの使用場所</h4>'+whereUsed(item):''}
      ${item&&spots?'<details><summary>初期振付の場所と現在の配置</summary>'+spots+'</details>':spots}${btn('save','保存先を選ぶ','accent full')}${btn('manage','保存一覧を見る','full')}`);
  }
  function save(range=false){
    const loaded=s.book.library.find(v=>v.id===s.editId);
    const type=range||live()?'区間':edit()?(s.from?.slot?(s.from.slot.point?'ポーズ':s.from.slot.k==='step'?'ステップ':'動き'):
      loaded?.type|| (s.from?.link?.type==='ルーチン'?'ルーチン':'動き')):'ルーチン';
    if(!edit()&&!live()&&!current().parts.length)throw Error('先に動きを追加してください');
    saveItem={type,clip:type==='区間'?section({...current(),route:undefined},lo,rangeEnd()):copy(current())};
    let suggested=live()?songs[s.song]+' '+$('#sourceName').textContent+' '+secs(lo):edit()?s.name:s.routineName||'ルーチン';
    if(edit()&&s.from&&!s.editId&&!s.from.link?.key?.startsWith('ref:')&&s.book.library.some(x=>x.name===suggested))
      suggested+=' ・ '+(songs[s.from.song]||'ルーチン')+' '+secs(s.from.a);
    sheet('名前と保存先',`<div class="row"><select id="type">${opts(edit()&&!range?{動き:'動き',[type]:type,ポーズ:'今のポーズ',ステップ:'下半身をステップ登録'}:{[type]:type},type)}</select><input aria-label="名前" id="name" placeholder="名前" maxlength="64" value="${esc(suggested)}"></div><div id="options"></div>
      <p>保存先はこの端末です。全員に反映するには「公開」から GitHub に送ってください。</p>`);
    saveOptions();
  }
  function saveOptions(){
    const dance=danceOf(saveItem.clip),motion=edit()&&['動き','ルーチン'].includes($('#type').value);
    let html='';
    if(motion&&s.from&&!s.from.slot){
      html=`<h4>編集元 ・ ${s.from.routine?'ルーチン':originText(s.from)}</h4>${optionsFor(s.from,true)}`;
    }else if(motion&&dance!=null&&dance>=24){
      const all=Object.keys(songs).map(k=>slots(anim.bars,k,dance).length);
      html=`<h4>「${dances[dance]}」の初期振付をまとめて変更</h4>
      <p>ショート ${all[0]}か所 ／ ロング ${all[1]}か所。個別に配置した区間を優先します。</p>
      ${btn('applyAll','保存してライブに一括適用','accent full')}`;
    }
    $('#options').innerHTML=html+btn('register','保存のみ（ライブは変更しない）',html?'full':'accent full')+'<small>一覧だけの保存では、配置済みの動きは変わりません。</small>';
  }
  function register(cmd){
    const name=$('#name').value.trim(),type=$('#type').value;
    if(!name)throw Error('名前を付けてください');
    const clip=type==='ポーズ'?poseOf(normalized()):saveItem.clip;
    const prev=s.book.library.find(i=>i.name===name&&i.type===type);
    if(prev&&!confirm('保存一覧の「'+name+'」を上書きしますか？'))return;
    const item={id:prev?.id||id(),name,type,clip,version:id()};
    if(type==='ポーズ')item.image=rig.snapshot();
    let messageText='保存一覧に保存しました。ライブの配置は変わりません';
    change(()=>{
      if(prev)s.book.library[s.book.library.indexOf(prev)]=item;
      else s.book.library.unshift(item);
      if(edit()&&['動き','ルーチン'].includes(type)){s.name=name;s.editId=item.id;s.loaded=JSON.stringify(clip);}
      if(type==='ルーチン'&&!edit()){s.routineName=name;s.routineId=item.id;}
      if(cmd==='applyAll'){
        replaceDance(s.book,anim.bars,danceOf(clip),item);
        messageText=uses(s.book,item).some(x=>!x.old)?'ライブに適用 ・ '+useText(item):'全区間に個別配置があるため、一覧にだけ保存しました';
      }
      if(cmd==='applySection'||cmd==='saveAllLinked')messageText=applyFrom(clip,name,cmd==='saveAllLinked',item);
    });message(messageText,3800);
  }
  function seconds(title,value,min,max,fn){
    numberAction=fn;
    sheet(title,`<div class="row"><input type="number" id="number" inputmode="decimal" step="0.001" min="${min}" max="${max}" value="${round(value)}">秒${btn('number','決定','accent')}</div>`);
  }
  function bake(){
    const e=engine(api,preview);e.setMotions(anim.motions);e.cast(hips,'w');return e.bake(s.book.shows,s.book.routes,s.book.layers);
  }
  function publishDialog(){
    const key=api.ghToken.get();
    sheet('公開内容の確認',`<p>保存一覧の ${s.book.library.length} 件とライブの配置（ショート ${s.book.shows.short.length} 件・ロング ${s.book.shows.long.length} 件）を polish に送ります。編集中の未保存の動きは送りません。ライブの配置は、下の内容で公開されます。</p>
    <p>部分編集 ・ ショート ${allEntries(s.book.layers?.short).length}件 ／ ロング ${allEntries(s.book.layers?.long).length}件</p>
    <p>立ち位置 ・ ショート ${s.book.routes?.short?.length||0}点 ／ ロング ${s.book.routes?.long?.length||0}点</p>
    ${summary()}
    ${key?'':'<input id="token" type="password" autocomplete="off" placeholder="運営用のGitHubキー（今回のみ）">'}
    ${btn('send','GitHub に送って公開','accent full')}${btn('refresh','公開版を読み直す','quiet full')}`);
  }
  async function send(){
    const token=($('#token')?.value||api.ghToken.get()).trim();
    button('send').textContent='反映中…';
    try{
      const data=bake(),res=await publish(api,token,s.book,data);
      s.book.revision=res.revision;published=JSON.stringify(s.book);updateStatus();store();api.setTake(data);hide();message('polish に反映しました ・ '+res.commit,5000);
    }finally{if(button('send'))button('send').textContent='GitHub に送る';}
  }
  async function action(code){
    const [cmd,n]=code.split(':'),i=Number(n),c=current();
    if(cmd==='close'){stopDetail?.();if(previewOnClose)api.setTake(bake());close();return;}
    if(!ready)return;
    stopDetail?.();
    if(cmd==='sound'){
      audible=!audible;if(media)media.muted=!audible;refreshPlay();return;
    }
    if(cmd==='play'){closeJoint();return play();}
    if(cmd==='loop'){loop=!loop;button(cmd).classList.toggle('on',loop);return;}
    if(!stopPreview)stop();
    t=round(t);
    if(cmd==='dismiss'){hide();return;}
    if(cmd==='fullClip'||cmd==='replaceClip'||cmd==='stepHere'){
      const segment=atTime(lineup(),t);
      hide();
      if(cmd==='fullClip')return openClip(true,false);
      if(cmd==='stepHere')return openAt('step',t,true);
      lane='all';lo=segment.at;hi=end(segment);t=lo;render();
      return picker('place');
    }
    if(['timePoint','erasePointKey','replacePoint','refinePoint'].includes(cmd))return handlePoint(cmd);
    if(cmd==='return'&&s.from?.slot)return sheet('この配置を編集',btn('applyPlaced','この配置に反映','accent full')+btn('discardPlaced','変更を破棄して戻る','full'));
    if(cmd==='applyPlaced'||cmd==='discardPlaced')return finishPlaced(cmd==='applyPlaced');
    if(cmd==='lines')return displaySettings();
    if(cmd==='around'){hide();return play(true);}
    if(cmd==='syncSnap'){hide();const edges=localBeats();if(edges.length)locate(snapTime(edges,t));return;}
    if(cmd==='compare'||cmd==='wave'){
      if(cmd==='compare')compare=!compare;
      else {wave=!wave;if(wave)loadWave();}
      hide();timeline();store();return;
    }
    if(cmd==='laneLoad')return picker('laneLoad');
    if(cmd.startsWith('lane'))return laneAction(cmd,n);
    if(cmd in modes){
      if(edit()&&s.from?.slot&&cmd!=='motion')return action('return');
      selecting=false;
      if(cmd!==s.mode){lane='all';s.mode=cmd;resetTime();if(live()&&compare)zoom=true;$('#panel').scrollTop=0;render();store();}
      return;
    }
    if(['reset','side','back','focus'].includes(cmd))return rig.view(cmd);
    if(['load','pose','add','loadRoutine','place'].includes(cmd))return picker(cmd);
    if(cmd==='undo')return history(undo,redo);
    if(cmd==='redo')return history(redo,undo);
    if(cmd==='jumpHook'){
      const hooks=api.festival.catalog.hooks[s.song].map(([i])=>anim.bars[s.song].phrases[i][0]);
      resetTime(hooks.find(x=>x>t+.02)??hooks[0]);zoom=true;render();store();return;
    }
    if(cmd==='maker'&&edit()&&upperRow().some(p=>p.point)&&effective().length===all.length)
      return openAt('pose',t,false);
    if(cmd==='maker'||cmd==='compose')return poseRoom(cmd==='compose');
    if(cmd==='multi'){multi=!multi;if(!multi)selection=selection.slice(-1);updateQueue();return;}
    if(cmd==='poseNo'||cmd==='mine'){
      const item=cmd==='mine'?s.book.library.filter(x=>x.type==='ポーズ')[i]:null;
      const v=item?{mine:i,name:item.name,p:anim.relative(anim.sample(item.clip,0))}:{name:api.festival.catalog.poses[i],p:i};
      if(!multi)selection=[];
      selection.push(v);if(previewMode==='solo')previewMode='mix';updateQueue();return;
    }
    if(cmd==='eject'){selection.splice(i,1);updateQueue();return;}
    if(cmd==='useStep')return createMix(true,true);
    if(cmd==='make'||cmd==='usePose')return createMix(cmd==='usePose');
    if(cmd==='save'||cmd==='saveRange')return save(cmd==='saveRange');
    if(['register','applyAll','applySection','saveAllLinked'].includes(cmd))return register(cmd);
    if(cmd==='publish')return publishDialog();
    if(cmd==='send')return send();
    if(cmd==='refresh'){
      if(!confirm('端末の登録一覧とライブ配置を公開版に入れ替えますか？'))return;
      const book=await freshBook();linkLegacy(book);published=JSON.stringify(book);change(()=>s.book=book);return;
    }
    if(cmd==='group'){$('#group'+i).scrollIntoView({block:'start'});return;}
    if(cmd==='manage')return sheet('保存一覧',s.book.library.map((x,k)=>`<div class="entry row"><button data-a="saved:${k}" class="grow location">${esc(x.name)}<small>${x.type} ・ ${useText(x)}</small></button>${btn('erase:'+k,'削除','danger')}</div>`).join('')||'<p>保存した動きはまだありません。</p>');
    if(cmd==='saved'){
      const item=s.book.library[i];
      return sheet('保存した動き',`<h3>${esc(item.name)}</h3><p>${item.type} ・ ${secs(item.clip.duration)}</p>
        ${btn('reopen:'+i,'読み込んで編集','accent full')}<h4>ライブでの使用場所</h4>${whereUsed(item)}`);
    }
    if(cmd==='reopen')return change(()=>{
      const item=s.book.library[i];
      lane='all';jointOpen=false;scope.ids=[...all];
      if(item.type==='ルーチン'){s.mode='routine';s.routine=copy(item.clip);s.routineName=item.name;s.routineId=item.id;resetTime();}
      else loadMotion(copy(item.clip),item.name,null,item);
    });
    if(cmd==='erase'){
      if(confirm('「'+s.book.library[i].name+'」を保存一覧から削除しますか？ ライブの配置は残ります。'))change(()=>s.book.library.splice(i,1));
      return;
    }
    if(cmd==='rowJump'){
      lane=partNames.includes(n)?'part':n;if(lane==='part')part=n;
      resetTime(Number(code.split(':')[2]));zoom=true;hide();render();store();return;
    }
    if(cmd==='songList'){s.song=n;lane='all';resetTime();render();placementList();return;}
    if(cmd==='locate'){s.song=n;s.mode='live';resetTime(Number(code.split(':')[2]));zoom=true;hide();render();return;}
    if(cmd==='pick'&&['addAt','addAfter'].includes(intent)){
      const {fn,name,item}=choices[i-1],clip=fn();
      return offerInsert({...trim(clip,0,clip.duration),label:name,soft:true,...refOf(item)},intent==='addAfter');
    }
    if(cmd==='pick')return change(()=>pick(i));
    if(cmd==='number'){
      const input=$('#number'),v=input.valueAsNumber;
      if(!Number.isFinite(v)||v<+input.min||v>+input.max)throw Error(input.min+' 〜 '+input.max+' 秒で指定してください');
      hide();numberAction(round(v));return;
    }
    if(cmd==='seek')return seconds('位置を指定',songTime(t),songTime(0),songTime(c.duration),v=>locate(toClip(binding(),v)));
    if(cmd==='duration')return seconds('動きの長さ',c.duration,.1,300,v=>change(()=>{resizeClip(c,v);resetTime();}));
    if(cmd==='length'){
      const p=c.parts[i];
      return seconds('動きの長さ',p.length,.1,300,v=>change(()=>{
        p.rate=(p.rate||1)*p.length/v;p.length=v;pack();resetTime(p.at);
      }));
    }
    if(cmd==='ik'){ik=!ik;show=true;message(ik?'手足を動かすと、ひじ・ひざも連動':'選んだ関節だけを回転');}
    if(cmd==='pins')show=!show;
    if(cmd==='mic')s.mic=!s.mic;
    if(cmd==='clearMicKey'){
      if(!c.micKeys?.some(v=>Math.abs(v.at-t)<=.001))return message('この時刻には角度の点がありません');
      return change(()=>{c.micKeys=c.micKeys.filter(v=>Math.abs(v.at-t)>.001);});
    }
    if(cmd==='autoMic'||cmd==='flipMic')return change(()=>{
      const value=[...(sample().mic||defaultMic)];
      if(cmd==='autoMic')value[0]=1-value[0];
      else value[1]+=value[1]>0?-180:180;
      value[4]=0;setMic(value);
    });
    if(cmd==='closeJoint')return closeJoint();
    if(cmd==='jointList')return openJoint(axis);
    if(cmd==='micJoint'){show=true;return openJoint(20);}
    if(cmd==='switchHand'||cmd==='micTools')return micTools();
    if(cmd==='holdTools')return holdTools();
    if(cmd==='mirrorPair'){
      mirrorArms=!mirrorArms;
      holdTools();return;
    }
    if(cmd==='pickPins'){
      hide();selecting=!selecting;
      if(selecting){scope.ids=[];show=true;message('関節か下の一覧をタップ → 選択を維持');}
      else if(!scope.ids.length)scope.ids=[...all];
      lane='all';render();$('#panel').scrollTop=0;return;
    }
    if(cmd==='holdNow'||cmd==='holdSpan')return saveHold(cmd==='holdSpan');
    if(cmd==='holdEnd'||cmd==='holdClear')return change(()=>{
      if(!endHold(c,holdIds(),t,cmd==='holdClear'))throw Error('選択部位に持続中の点がありません');
    });
    if(cmd==='start'){if(t>=rangeEnd()-.03)throw Error('終点より前を選んでください');lo=t;}
    if(cmd==='end'){
      if(t<=lo+.03)throw Error('始点より後を選んでください');
      if(!lo&&lane==='pose'&&laneAt()?.point&&laneAt().at<t&&finish(laneAt())-t>=.029){
        const row=rowNow(),p=laneAt();
        return change(()=>{
          written().pose=replaceSpan(row,t,finish(p));
          hi=t;message('ここで元の振付に戻ります');
        });
      }
      if(edit()&&!inLane()){
        const ids=holdIds().filter(j=>activeHold(c,j,t)?.at<t);
        if(ids.length)return change(()=>{hi=t;endHold(c,ids,t);message('選択した部位の持続をここで終了');});
      }
      hi=t;
    }
    if(cmd==='clear'){lo=0;hi=null;zoom=inLane()||live()&&compare;}
    if(cmd==='zoom')zoom=!zoom;
    if(cmd==='snap')t=snapTime(anim.bars[s.song].edges,t);
    if(cmd==='prev'||cmd==='next'){
      const nodes=pairedView()?[...new Set([...times(c),...upperRow().map(v=>v.at),...layerRows().step?.map(v=>v.at)||[]])].sort((a,b)=>a-b):[];
      const marks=nodes.length?nodes:edit()&&times(c).length?times(c):binding()?localBeats():c.parts.map(x=>x.at);
      t=cmd==='next'?marks.find(k=>k>t+.001)??c.duration:marks.findLast(k=>k<t-.001)??0;
    }
    if(cmd==='copy'){clipBoard=normalized();message('今の姿勢をコピーしました');}
    if(cmd==='paste')return change(()=>putPose(clipBoard));
    if(cmd==='key')return change(()=>{
      const thumb=rig.snapshot(true);putPose(normalized());
      const key=effective().map(i=>activeHold(s.motion,i,t)).find(h=>h?.at===t);
      if(key)key.thumb=thumb;
    });
    if(cmd==='mirror')return change(()=>putPose(anim.relative(rig.mirror(pose))));
    if(cmd==='hand')return change(()=>{const h=hands(sample()[79]);h[h.swap?'r':'l']=i;patch({19:[encode(h)]},[h.swap?20:19]);});
    if(cmd==='neutral'&&axis===20)return change(()=>setMic([...defaultMic]));
    if(cmd==='neutral'){
      const base=anim.relative(anim.sample(empty(),0)),ids=neutralChain(axis).filter(j=>j!==19);
      // A reset changes the selected fingers, never which hand holds the microphone.
      const now=hands(sample()[79]),rest=hands(base[79]);
      const sides=axis===19?[now.swap?20:19]:axis<=3?[19,20]:axis>=6&&axis<=8?[20]:axis>=9&&axis<=11?[19]:[];
      if(sides.includes(19))now.l=rest.l;
      if(sides.includes(20))now.r=rest.l;
      const edits=Object.fromEntries(ids.map(j=>[j,portion(base,j)]));
      if(sides.length)edits[19]=[encode(now)];
      change(()=>patch(edits,sides));
      message((joints[axis]||'選択部位')+(ids.length>1?'から先':'')+'を基本姿勢に戻しました');
      return;
    }
    if(cmd==='restore'&&axis===20)return change(()=>{delete c.micKeys;});
    if(cmd==='restore')return change(()=>{delete c.tracks[axis];if(c.holds){delete c.holds[axis];if(axis===19)delete c.holds[20];}});
    if(cmd==='remove'){
      const upper=upperRow().find(v=>v.point&&Math.abs(v.at-t)<.001);
      if(upper&&!times(c).some(x=>Math.abs(x-t)<.001))return editTime({point:'pose',at:upper.at},null);
      const k=times(c).find(x=>Math.abs(t-x)<.025);
      if(k==null)throw Error('◀ ▶ で削除する点に移動してください');
      return change(()=>{
        const ids=manualIds();
        for(const j in c.tracks)if(ids.includes(+j)||+j===19&&ids.includes(20))c.tracks[j]=c.tracks[j].filter(a=>a[0]!==k);
        const rows=ids.map(j=>c.holds?.[j]).filter(Boolean);
        if(ids.length===all.length)rows.push(c.passes||[],c.micKeys||[]);
        for(const row of rows){
          for(let i=row.length-1;i>=0;i--){
            if(row[i].at===k)row.splice(i,1);else if(row[i].end===k)row[i].end=null;
          }
        }
      });
    }
    if(cmd==='new')return change(()=>loadMotion(empty(),'新しい動き'));
    if(cmd==='batch')return change(()=>append(c,s.name,s.book.library.find(x=>x.id===s.editId&&JSON.stringify(x.clip)===JSON.stringify(c))));
    if(cmd==='empty')return change(()=>{s.routine=empty('stand',1);s.routineName='';s.routineId=null;resetTime();});
    if(cmd==='goto')t=c.parts[i].at;
    if(['up','down','del'].includes(cmd))return change(()=>{
      const [item]=c.parts.splice(i,1);
      if(cmd!=='del')c.parts.splice(i+(cmd==='up'?-1:1),0,item);
      pack();resetTime(cmd==='del'?0:item.at);
    });
    if(cmd==='editRoutine')return change(()=>loadMotion(copy(c),s.routineName||'ルーチン'));
    if(cmd==='trial'){
      const {actor,ch,renderTown}=api.player(),h=await getHips(actor);
      const e=engine(api,preview);e.setMotions(anim.motions);e.cast(h,cast[actor].sex);
      const {trial}=await import('./trial.js');
      await trial(api,root,ch,renderTown,e,current(),lo,rangeEnd());
      return;
    }
    if(cmd==='test'){api.setTake(bake());previewOnClose=false;message('この端末で試せます。編集を閉じてビーチへ',4800);return;}
    if(cmd==='list')return placementList();
    if(cmd==='jump'){resetTime(c.parts[i].at);zoom=true;hide();}
    if(cmd==='unplace')return deleteMenu();
    if(cmd==='size')return editLength();
    if(cmd==='less'||cmd==='more'){
      const el=$('#beatCount');
      el.value=Math.max(.25,round(+el.value+(cmd==='more'?1:-1)));el.oninput();return;
    }
    if(cmd==='sizeOK'){
      const list=lineup(),k=selectedIndex(list),p=list[k];
      return requestSize(k,p.at,round(p.at+$('#seconds').valueAsNumber));
    }
    if(cmd==='overwrite'||cmd==='shift')return resolveSize(cmd==='shift');
    if(['deleteAll','resetSong','deleteBlock','deleteRange'].includes(cmd)){
      const p=atTime(lineup(),t),all=cmd==='deleteAll'||cmd==='resetSong';
      const a=all?0:cmd==='deleteRange'?lo:p.at,b=all?c.duration:cmd==='deleteRange'?rangeEnd():end(p);
      if(all&&!confirm(songs[s.song]+(cmd==='deleteAll'?'の振りを全消去しますか？':'の振りを初期状態に戻しますか？')))return;
      change(()=>{clearSpan(s.book.layers?.[s.song],a,b);s.book.shows[s.song]=cmd==='resetSong'?[]:erase(c.parts,a,b);resetTime(a);});
      return;
    }
    if(cmd==='drop'){
      const p=cmd==='drop'?c.parts[i]:active();
      if(!p)throw Error('緑か紫の区間を選んでください');
      return change(()=>c.parts.splice(c.parts.indexOf(p),1));
    }
    if(cmd==='extract'||cmd==='parseBlock'||cmd==='child')return openClip(cmd!=='extract',cmd==='child');
    if(cmd==='return')return sheet('適用先を選ぶ',`<h3>${esc(s.name)}</h3><p>${s.from.routine?'ルーチン':originText(s.from)}</p>${optionsFor(s.from,false)}<p>保存一覧は変更しません。両方を更新するときは「保存」から選べます。</p>`);
    if(cmd==='single'||cmd==='allLinked'){
      let result;
      change(()=>{result=applyFrom(c,s.name,cmd==='allLinked');});
      message(result);return;
    }
    if(cmd==='axis'){space=n;render();store();return;}
    if(cmd==='wide'){wide=!wide;rig.wide(wide);button('wide').classList.toggle('on',wide);return;}
    if(cmd==='magnet'){magnet=!magnet;render();store();return;}
    if(cmd==='blockPrev'||cmd==='blockNext'){
      const list=lineup(),next=clamp(selectedIndex(list)+(cmd==='blockPrev'?-1:1),0,list.length-1);
      resetTime(list[next].at);zoom=live();render();return;
    }
    if(cmd==='blockMenu')return menuBlock();
    if(cmd==='cutBlock'||cmd==='cutHere')return splitAt(cmd==='cutHere'?$('#splitTime').valueAsNumber:undefined);
    if(cmd==='dup')return offerInsert(copy(atTime(lineup(),t)),true,true);
    if(cmd==='addAt'||cmd==='addAfter')return picker(cmd);
    if(cmd==='fitIn'||cmd==='pushIn')return insertBlock(cmd==='fitIn');
    if(cmd==='removeSlot')return change(()=>{
      const p=atTime(lineup(),t);
      clearSpan(s.book.layers?.[s.song],p.at,end(p));
      const cut={...p,reset:true};
      s.book.shows[s.song]=insert(s.book.shows[s.song],cut).filter(slot=>!slot.reset);
      resetTime(p.at);
    });
    if(cmd==='stage'||cmd==='map')return stageMap(cmd==='map'?i:t);
    if(cmd==='goPoint'){hide();resetTime(i);wide=true;rig.wide(true);render();return;}
    if(cmd==='erasePoint')return change(()=>{s.book.routes[s.song]=route().filter(pt=>pt.at!==i);});
    if(cmd==='setPoint'){
      const cue=readPoint();
      change(()=>{s.book.routes??={};s.book.routes[s.song]=putCue(route(),cue,cue.at);resetTime(cue.at);zoom=true;});
      if(!wide){wide=true;rig.wide(true);button('wide').classList.add('on');}
      message('本番の立ち位置を記録しました');return;
    }
    if(cmd==='details')return details();
    if(cmd==='help')return sheet('モーションの作り方',`<h4>時間軸で編集</h4><p>上段の空白にポーズを追加。画像を横にドラッグして時刻を変更。画像や下段の動きはタップで編集・差し替えできます。時刻の目盛りをなぞると再生位置が移動します。</p><h4>ポーズをつなぐ</h4><p>時刻を決めて姿勢を選ぶか「＋ 今の姿勢」を押します。次の点まで滑らかに移り、最後の姿勢は終点まで続きます。「全身」で部位を選択できます。</p><p>マイクの金色の点をドラッグして向きを変更。マイクを選ぶと角度と持ち替えを調整できます。ステップは「＋ 重ねる」から追加できます。</p><h4>曲の途中だけ変える</h4><p>ライブで時刻を押して開始位置を指定し「上半身 ポーズ」か「下半身 ステップ」を選択。拍数または始点・終点で範囲を決めて適用します。前後はそのままです。「部位」で片腕などを優先できます。部分編集は曲の時刻に残ります。</p><p>「振りを編集」でも同じ曲の時刻から再生します。♫ で消音、⋯ から波形・比較・前後１秒の確認ができます。</p><h4>手・首・部分適用</h4><p>右手・左手・首をタップ。何度でも試して「決定」で反映します。関節の点をタップすると角度を調整できます。マイク側は「マイク」→「持ち替え」で空けます。首の円は中央で正面、内側で上下左右、外周で傾き。うなずきと首振りは現在の点から最大1秒です。</p><p>「全身」で人型を開いて適用部位を指定。固定した部位は橙色です。固定は、別の動きの読込や貼り付けでも優先します。</p><h4>ポーズ × ステップ</h4><p>ステップ名で単独再生。「現在の振付」で脚だけを試し、「組み合わせ」で選んだポーズと確認。保存時に「下半身をステップ登録」を選ぶと★付きで再利用できます。</p><p>1枚を選び、ステップを指定して再生。「連続選択」で選んだ順に踊ります。「全身そのまま」は脚も含む姿勢を使います。自作は「保存」→「今のポーズ」から追加。</p><h4>① 手足をドラッグ</h4><p>「読み込む」で歩きやダンスを選びます。IK ON は手足の位置に合わせて腕・脚が曲がり、OFF は選んだ関節を回します。細かな角度は下のスライダーで調整します。</p>
      <h4>② 点と点の間を自動でつなぐ</h4><p>最初の姿勢で「＋ 今の姿勢」。再生位置を動かして次の姿勢を作ります。関節を動かすとその部位の点が自動で付きます。◀ ▶ で移動、↶ で１つ戻ります。</p>
      <h4>③ 登録して使う</h4><p>「保存」で動き・静止ポーズを保存。左上で別のキャラを選ぶと同じ動きを試せます。ルーチンでは動きを順に追加します。</p>
      <h4>④ ライブに合わせる</h4><p>曲を止めて「この振りを編集」から直し、「適用先…」で１か所か同じ動き全部かを選べます。初期振付は「保存」から両曲にまとめて適用できます。「公開」でGitHubに送ります。ライブ本番のキャラはヒカリです。</p><h4>⑤ ブロックと立ち位置</h4><p>ブロックは横スワイプでスクロール、長押しで交換・移動。端をドラッグで長さを調整。長押しで複製や挿入ができます。ステージの位置は到着時刻で指定します。背景をドラッグすると視点が回転。2本指で視点の移動と拡大ができます。</p>`);
    render();store();
  }
  async function run(fn){
    if(busy||closed)return;
    busy=true;
    try{await fn();}catch(e){error(e);}
    finally{busy=false;if(ready&&!closed)pins();}
  }
  function visibility(){if(document.hidden&&ready){stopDetail?.();stopPreview?.pause();stop();}}
  document.addEventListener('visibilitychange',visibility);
  const init=async()=>{
    const [catalog,poses,initial,revue,extra]=await Promise.all([read('catalog.json'),...['poses.bin','steps.bin','../paid/revue.bin','extra-steps.bin'].map(path=>read(path,'arrayBuffer').then(a=>new Float32Array(a)))]);
    const steps=new Float32Array(initial.length+extra.length);
    steps.set(initial);steps.set(extra,initial.length);
    if(poses.length!==8000||steps.length!==catalog.steps.length*96*80||revue.length!==489420)throw Error('振付のデータを読み直してください');
    api.festival={catalog,poses,steps,revue};
    const [css,people,book,data,motions]=await Promise.all([read('ui.css','text'),read('cast.json'),freshBook(),read('../paid/encore.bin','arrayBuffer'),read('../models/motions_all.json')]);
    if(closed)return;
    root.innerHTML='<style>'+css+'</style>'+stageHTML();
    (document.fullscreenElement||document.body).append(host);
    host.tabIndex=-1;host.focus({preventScroll:true});
    host.onkeydown=host.onkeyup=keys;
    root.addEventListener('pointerdown',e=>{
      if(stopDetail&&!e.target.closest('#quick,#detail'))stopDetail();
    },true);
    root.addEventListener('click',e=>{
      const cmd=e.target.closest('[data-a]')?.dataset.a;
      if(cmd==='close'&&!ready)return close();
      if(cmd&&!pen)run(()=>action(cmd));
      if(e.target===$('#sheet')&&!busy)hide();
    });
    message('キャラを読み込み中…',15000);
    let draft;
    try{db=await drafts();draft=await db.read();}catch{draft=JSON.parse(localStorage.getItem('town:studio:backup')||'null');}
    if(closed)return;
    linkLegacy(book);
    s=draft?.state||defaultState(book);linkLegacy(s.book);
    published=s.book.revision===book.revision?JSON.stringify(book):(draft?.published||'');
    lastShows=JSON.stringify([s.book.shows,s.book.routes,s.book.layers]);t=draft?.time||0;ik=draft?.ik??true;space=draft?.space||'joint';magnet=draft?.magnet??true;lo=draft?.lo||0;hi=draft?.hi??null;
    if(draft?.scope){scope.ids=draft.scope.ids;scope.lock=draft.scope.lock;}
    lane=draft?.lane||'all';part=draft?.part||'右腕';beats=draft?.beats||0;audible=draft?.audible??true;compare=draft?.paired??true;wave=!!draft?.wave;zoom=draft?.zoom??(live()&&compare);
    cast=people;preview=new Float32Array(data);anim=engine(api,preview);anim.setMotions(motions);
    $('#cast').innerHTML=opts(Object.fromEntries([idol,...Object.keys(cast).filter(k=>k!==idol)].map(k=>[k,label(k)])),s.actor);
    rig=makeRig(api,$('#view'),{stop,marked:j=>selecting?scope.ids.includes(j):undefined,
      select:j=>{
        axis=j;
        if(selecting){
          togglePin(j);return true;
        }
        if(inLane())lane='all';
        openJoint(j);return false;
      },begin,patch,commit,mic:setMic,background:closeJoint});
    hips=await getHips(idol);if(closed)return;
    await choose(s.actor);if(closed)return;
    ready=true;render();$('#status').hidden=true;
    if(s.book.revision!==book.revision)message('下書きを復元しました。公開版と異なる場合は「反映」で確認できます。',4800);
    const tr=$('#track');
    bindTimeline(tr,{
      ready:()=>!busy&&!pen,stop,
      scrub(time){
        const near=times(current()).find(k=>Math.abs(time-k)<+tr.dataset.span*5/tr.clientWidth);
        locate(near??time);
      },
      target(data,x,scale){
        const row=upperRow(),at=+data.at,i=row.findIndex(p=>p.at===at);
        let min=0,max=current().duration;
        if(data.point==='pose'&&i>=0){
          const prev=row[i-1];
          min=prev?.point&&finish(prev)===at?prev.at+.03:prev?finish(prev):0;
          max=finish(row[i])-.03;
        }
        if(data.point==='manual'){
          for(const j of manualIds()){
            const row=current().holds?.[j],i=row?.findIndex(k=>k.at===at);
            if(!(i>=0))continue;
            if(i>0)min=Math.max(min,row[i-1].at+.001);
            max=Math.min(max,(row[i].end??(max+1))-.001,(row[i+1]?.at??(max+1))-.001);
          }
        }
        if(magnet&&binding()){
          const beat=snapTime(localBeats(),x);
          if(Math.abs(x-beat)<scale*5)x=beat;
        }
        return round(clamp(x,min,max));
      },
      preview(x,data){
        const c=current(),at=+data.at;
        let draft;
        if(data.point==='pose')draft={...c,layers:{...c.layers,pose:movePoint(upperRow(),at,x)}};
        else if(data.point==='manual'){
          draft={...c,holds:copy(c.holds)};
          try{manualChange(draft,at,x);}catch{draft=null;}
        }
        if(draft)rig.apply(anim.sample(draft,x),live()||s.mic,spec.sex==='m');

        $('#clock').textContent=songTime(x).toFixed(2);
        tr.querySelector('b').style.left=clamp((x-tr.dataset.a)*100/tr.dataset.span,0,99.65)+'%';
      },
      cancel(){timeline();draw();},
      open:data=>run(()=>pickAt(data)),
      move:(data,x)=>run(()=>editTime(data,x)),
      insert:(k,x)=>run(()=>openAt(k,x,false))
    });
    // Native range inputs change on touch-down. Capture the wrapper and wait for
    // a horizontal gesture instead. Vertical pans are still handled by the browser.
    let slide;
    root.addEventListener('pointerdown',e=>{
      const pad=e.target.closest('.anglePad');
      if(!pad||e.button||busy||pen||slide)return;
      const input=pad.querySelector('input');
      slide={pad,input,id:e.pointerId,x:e.clientX,y:e.clientY,value:+input.value};
      pad.setPointerCapture(e.pointerId);
    });
    root.addEventListener('pointermove',e=>{
      const a=slide;if(!a||e.pointerId!==a.id||a.vertical)return;
      const dx=e.clientX-a.x,dy=e.clientY-a.y;
      if(!a.moved){
        if(Math.max(Math.abs(dx),Math.abs(dy))<8)return;
        if(Math.abs(dx)<1.35*Math.abs(dy)){a.vertical=true;return;}
        a.moved=true;
      }
      const el=a.input;
      const delta=(dx-Math.sign(dx)*Math.min(7,Math.abs(dx)))*(el.max-el.min)/a.pad.clientWidth;
      const value=clamp(Math.round(a.value+delta),+el.min,+el.max);
      if(+el.value===value)return;
      el.value=value;el.dispatchEvent(new Event('input',{bubbles:true}));
    });
    function endSlide(e){
      if(!slide||slide.id!==e.pointerId)return;
      const a=slide;slide=null;
      if(a.moved&&a.input.isConnected)a.input.dispatchEvent(new Event('change',{bubbles:true}));
    }
    for(const evt of ['pointerup','pointercancel','lostpointercapture'])root.addEventListener(evt,endSlide);
    root.addEventListener('input',e=>{
      const el=e.target;
      if(!el.matches('[data-axis]')||busy)return;
      stop();begin();
      const i=+el.dataset.axis,v=+el.value;
      el.parentElement.nextElementSibling.textContent=v+(axis===18&&i<3?' cm':'°');
      if(axis===20){
        const value=[...(pen.start.mic||defaultMic)],k=[1,3,2][i];
        value[k]=v;value[4]=0;
        return setMic(value);
      }
      const start=portion(pen.start,axis);
      if(axis===18){start[i+3]+=i===3?v*Math.PI/180:v/100;patch({18:start});}
      else patch({[axis]:rig.rotate(axis,start,i,v*Math.PI/180,space)});
    });
    root.addEventListener('change',e=>run(async()=>{
      const el=e.target;
      if(el.matches('[data-axis]')){commit();return;}
      if(el.id==='laneLength'||el.id==='partPick'){
        stop();
        if(el.id==='laneLength'){if(el.value==='range')return;beats=+el.value;lo=0;hi=null;}
        else part=el.value;
        timeline();laneStatus();return;
      }
      if(el.id==='type'){saveOptions();return;}
      if(el.id==='speed'){if(media)media.playbackRate=+el.value;baseTime=t;started=performance.now();return;}
      if(!['cast','joint','curve','song'].includes(el.id))return;
      stop();
      if(el.id==='cast'){
        $('#view').inert=true;
        try{await choose(el.value);}finally{$('#view').inert=false;el.value=s.actor;}
      }
      if(el.id==='joint'){axis=+el.value;if(axis===20)s.mic=true;if(axis<18||axis===20)rig.select(axis);}
      if(el.id==='curve')return change(()=>s.motion.curve=el.value);
      if(el.id==='song'){s.song=el.value;resetTime();zoom=compare;}
      render();store();
    }));
  };
  try{
    await init();
    if(!closed)await done;
  }finally{
    closed=true;document.removeEventListener('visibilitychange',visibility);api.signal.removeEventListener('abort',close);cancelAnimationFrame(frame);clearTimeout(timer);
    stopPreview?.();stopDetail?.();releaseAudio();
    strip?.clear();store();db?.close();rig?.dispose();host.remove();
  }
}
