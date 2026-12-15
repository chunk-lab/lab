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
  <div class="hud">${btn('reset','正面')}${btn('side','横')}${btn('back','後ろ')}</div>
  </div>
  <div id="transport"><div class="bar">
  ${btn('prev','◀︎','', 'aria-label="前の点"')}${btn('play','▶ 再生','accent grow')}${btn('next','▶︎','','aria-label="次の点"')}${btn('loop','反復','on')}
  <select id="speed" aria-label="再生速度">${opts({'1':'1×','0.5':'0.5×','0.75':'0.75×','1.5':'1.5×'},1)}</select>
  ${btn('seek','0.00','quiet','id="clock"')}</div>
  <div id="track" aria-label="再生位置"></div>
  <div id="range" class="row">${btn('start','始点')}${btn('end','終点')}<span class="grow ellip"></span>${btn('clear','全体')}${btn('saveRange','区間保存','violet')}</div></div>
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
    if(e.key==='Escape'&&$('#trial')){$('#trial').click();return;}
    if(e.key==='Escape'){e.preventDefault();if(!busy){if($('#sheet').hidden)run(()=>action('close'));else hide();}}
    e.stopPropagation();
  }
  let s,t=0,axis=11,ik=true,show=true,loop=true,playing=false,lo=0,hi=null,pen,clipBoard,pose,anim,spec,cast,hips,src,preview,baseTime,started,zoom=false;
  const undo=[],redo=[],hipCache={};
  let published='',lastShows='',lastContext='',previewOnClose=false;
  const live=()=>s.mode==='live',edit=()=>s.mode==='motion';
  const showClip=()=>({...empty(s.song,lengths[s.song]),parts:s.book.shows[s.song]});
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
    stop();
    const el=$('#sheet');
    el.innerHTML=`<article><div class="row head"><strong class="grow">${esc(title)}</strong>${btn('dismiss','閉じる','quiet')}</div>${html}<div role="alert" id="alert"></div></article>`;
    el.hidden=false;
  }
  function hide(){$('#sheet').hidden=true;$('#sheet').replaceChildren();}
  function store(){
    if(!ready)return;
    const v={state:s,time:t,ik,lo,hi,published};
    try{
      if(db)db.write(v).catch(()=>message('端末への保存に失敗しました',6000));
      else localStorage.setItem('town:studio:backup',JSON.stringify(v));
    }catch{message('端末の空き容量をご確認ください',6000);}
  }
  const stamp=()=>({s:copy(s),t,lo,hi});
  function remember(prev=stamp()){undo.push(prev);if(undo.length>40)undo.shift();redo.length=0;}
  function history(from,to){
    if(!from.length)return;
    to.push(stamp());
    const actor=s.actor,revision=s.book.revision;
    ({s,t,lo,hi}=from.pop());s.actor=actor;s.book.revision=revision;
    render();store();
  }
  function resetTime(time=0){lo=0;hi=null;t=time;zoom=false;}
  function change(fn){
    const prev=stamp();
    try{fn();hide();render();}
    catch(e){({s,t,lo,hi}=prev);render();throw e;}
    remember(prev);button('undo').disabled=false;button('redo').disabled=true;store();
  }
  async function choose(k){
    const h=await getHips(k);
    if(closed||!await rig.load(cast[k]))return;
    s.actor=k;spec=cast[k];anim.cast(h,spec.sex);$('#cast').value=k;
  }
  function sample(){return anim.sample(current(),t);}
  function normalized(){return anim.relative(sample());}
  function pins(){rig.pins(show&&edit()&&!playing&&!busy);}
  function draw(){
    pose=sample();rig.apply(pose,live()||s.mic,spec.sex==='m');
    $('#clock').textContent=t.toFixed(2);
    const track=$('#track'),pct=(t-Number(track.dataset.a))/Number(track.dataset.span);
    if(pct>1.0001||pct<-.0001)timeline();
    else $('#track b').style.left=clamp(pct*100,0,99.65)+'%';
    if(!edit())context();
  }
  function stop(){
    cancelAnimationFrame(frame);media?.pause();playing=false;
    button('play').textContent='▶ 再生';pins();
  }
  function locate(time){t=round(clamp(time,0,current().duration));draw();}
  function tick(){
    if(!playing||closed)return;
    let time=live()?media.currentTime:baseTime+(performance.now()-started)*.001*Number($('#speed').value);
    if(time>=rangeEnd()||live()&&media.ended){
      if(!loop){stop();locate(rangeEnd());return;}
      time=baseTime=lo;started=performance.now();
      if(live()){media.currentTime=lo;if(media.paused)media.play().catch(e=>{stop();error(e);});}
    }
    t=time;draw();frame=requestAnimationFrame(tick);
  }
  // 初回のシークが曲頭に戻らないよう、ライブ編集の選曲後だけ圧縮音源を保持。
  let soundURL,loadingSong;
  function releaseAudio(){
    if(media){media.pause();media.removeAttribute('src');media.load();media=null;}
    if(soundURL)URL.revokeObjectURL(soundURL);
    soundURL=src=null;
  }
  function prepareSong(){
    if(!live()||s.song===src)return;
    releaseAudio();
    const song=src=s.song;
    const job=loadingSong=read('../bgm/theme_'+song+'.mp3','blob').then(blob=>{
      if(closed||loadingSong!==job)return;
      soundURL=URL.createObjectURL(blob);
      media=new Audio();
      return new Promise((resolve,reject)=>{
        media.onloadedmetadata=resolve;media.onerror=reject;
        media.preload='auto';media.src=soundURL;media.load();
      });
    }).catch(()=>{
      if(closed||loadingSong!==job)return;
      releaseAudio();message('楽曲を読み込めませんでした。再生で再試行します');
    }).finally(()=>{
      if(!closed&&loadingSong===job){loadingSong=null;refreshPlay();}
    });
  }
  function refreshPlay(){
    button('play').disabled=!!(live()&&loadingSong);
    button('play').textContent=button('play').disabled?'曲の読込中':playing?'停止':'▶ 再生';
  }
  async function play(){
    if(playing){stop();locate(t);return;}
    if(t<lo||t>=rangeEnd()-.003)t=lo;
    if(live()){
      if(!media||src!==s.song){prepareSong();refreshPlay();return;}
      media.currentTime=t;media.playbackRate=Number($('#speed').value);
      try{await media.play();}catch{throw Error('楽曲を再生できませんでした');}
      if(closed){media.pause();return;}
    }
    baseTime=t;started=performance.now();playing=true;pins();button('play').textContent='停止';tick();
  }
  const active=()=>current().parts.find(p=>t>=p.at&&t<round(p.at+p.length));
  const phrase=()=>anim.bars[s.song].phrases.findLast(p=>p[0]<=t);
  function timeline(){
    const c=current(),span=zoom?Math.min(8,c.duration):c.duration,a=clamp(t-span/2,0,c.duration-span);
    const pct=x=>100*(x-a)/span;
    const rect=(x,y,css,txt='')=>y>a&&x<a+span?`<span class="${css}" style="left:${pct(x)}%;width:${100*(y-x)/span}%">${esc(txt)}</span>`:'';
    let html='';
    for(let i=0;i<4;i++)html+=`<em style="left:${i*25+1}%">${(a+span*i/4).toFixed(span>10?1:2)}</em>`;
    if(live())anim.bars[s.song].phrases.forEach(([x,k],i,arr)=>html+=rect(x,arr[i+1]?.[0]??c.duration,'item original',dances[k]));
    for(const p of c.parts)html+=rect(p.at,p.at+p.length,p.preset!=null?'item preset':'item',p.label||'区間');
    for(const x of times(c))html+=`<i class="key" style="left:${pct(x)}%"></i>`;
    const el=$('#track');el.dataset.a=a;el.dataset.span=span;
    el.innerHTML=html+rect(0,lo,'mask')+rect(rangeEnd(),c.duration,'mask')+`<b style="left:${clamp(pct(t),0,99.65)}%"></b>`;
    $('#range span').textContent=secs(lo)+' 〜 '+secs(rangeEnd());
    button('clear').classList.toggle('on',lo>0||hi!=null);
  }
  function render(){
    const c=current();
    t=clamp(t,0,c.duration);
    for(const k in modes)button(k).classList.toggle('on',k===s.mode);
    button('undo').disabled=!undo.length;button('redo').disabled=!redo.length;
    button('ik').textContent=ik?'IK ON':'IK OFF';button('ik').classList.toggle('on',ik);
    button('pins').classList.toggle('on',show);
    for(const k of ['ik','pins','focus'])button(k).hidden=!edit();
    updateStatus();context();
    const panel=$('#panel');
    if(edit()){
      const jointList=[...joints,'全体の位置','左手の形'];
      const angles=axis===19?[]:axis===18?['左右','高さ','前後','向き']:['曲げる','横に回す','ひねる'];
      panel.innerHTML=`<div class="row">${btn('load','読込・一覧','violet grow')}${btn('key','＋ ポーズ','accent grow')}${s.from?btn('return','区間に適用','on'):btn('remove','点を削除')}</div>
      <div class="row"><select id="joint" aria-label="部位" class="grow">${opts(jointList,axis)}</select>
      ${btn('neutral',axis<18?'ここから先を戻す':'初期値に戻す','on')}${btn('duration',secs(c.duration))}</div>
      ${angles.map((v,i)=>`<label class="angle">${v}<input type="range" data-axis="${i}" min="-180" max="180" value="0"><output>0${axis===18&&i<3?' cm':'°'}</output></label>`).join('')}
      ${axis===19?'<div class="chips">'+['開く','指差し','握る','軽く指す'].map((n,i)=>btn('hand:'+i,n)).join('')+'</div>':''}
      <div class="chips">${s.from?btn('remove','点を削除'):''}${btn('mirror','左右反転')}${btn('copy','コピー')}${btn('paste','貼る','',clipBoard?'':'disabled')}${btn('pose','ポーズ読込')}${btn('mic','マイク',s.mic?'on':'')}</div>
      <div class="row"><small>点の間</small><select class="grow" id="curve">${opts({smooth:'なめらか',linear:'一定速度',hold:'切り替え'},c.curve||'smooth')}</select>${btn('restore','この部位の全編集を消す')}</div>
      <div class="chips">${btn('new','新しく作る')}${btn('batch','ルーチンに追加','violet')}${btn('trial','町の自分で試す')}</div>
      <p>「ここから先を戻す」で今の時点の選択部位から先を基本姿勢に戻せます。角度は現在の姿勢からの変化量です。</p>`;
    }else if(!live()){
      panel.innerHTML=`<div class="row">${btn('add','＋ 動きを追加','accent grow')}${btn('loadRoutine','保存一覧')}${btn('empty','新規')}</div>
      ${c.parts.length?c.parts.map((p,i)=>`<div class="entry row">${btn('goto:'+i,'<small>'+secs(p.at)+'</small> '+esc(p.label),'grow ellip')}${btn('up:'+i,'↑','',i?'':'disabled')}${btn('down:'+i,'↓','',i===c.parts.length-1?'disabled':'')}${btn('length:'+i,secs(p.length))}${btn('del:'+i,'×','danger')}</div>`).join(''):'<p>歩く → 手を振る → お辞儀など、使いたい順に動きを追加。秒数を押すと速さを変更できます。</p>'}
      <div class="chips">${btn('editRoutine','ポーズ編集')}${btn('trial','町の自分で試す')}${btn('mic','マイク',s.mic?'on':'')}</div>`;
    }else{
      panel.innerHTML=`<div class="row"><select id="song" aria-label="曲" class="grow">${opts({short:'ショート',long:'ロング'},s.song)}</select>${btn('snap','拍に合わせる')}${btn('zoom','8秒表示',zoom?'on':'')}</div>
      <div class="row">${btn('place','ここに配置','accent grow')}${btn('extract','この振りを編集','violet grow')}${btn('unplace','外す')}</div>
      <div class="row">${btn('test','この端末で試す','grow')}${btn('list','配置一覧 '+c.parts.length,'grow')}</div>
      <p>青は元の振り、緑はまとめて変更、紫は個別の配置。始点と終点を指定すると、選んだ範囲に長さを合わせて配置します。秒数から位置を直接指定できます。</p>`;
    }
    prepareSong();refreshPlay();rig.setIK(ik);pins();timeline();draw();
  }
  function begin(){if(!pen){t=round(t);pen={prev:stamp(),start:normalized()};}}
  function patch(values){
    const c=s.motion;
    const cache=new Map();
    for(const [j,v] of Object.entries(values)){
      const n=Number(j);
      // 読み込んだ歩きなどの前後を残す。新規はポーズ間をそのまま補間。
      if(c.source!=='stand'||c.parts.length){
        const row=c.tracks[j]||[];
        for(const a of [round(Math.max(0,t-.35)),round(Math.min(c.duration,t+.35))]){
          if(Math.abs(t-a)<.001||row.some(([x])=>a<t?x<t&&x>=a:x>t&&x<=a))continue;
          if(!cache.has(a))cache.set(a,anim.relative(anim.sample(c,a)));
          addKey(c,n,a,portion(cache.get(a),n));
        }
      }
      addKey(c,n,t,v);
    }
    timeline();draw();
  }
  function commit(){if(!pen)return;remember(pen.prev);pen=null;render();store();}
  function putPose(p){patch(Object.fromEntries(Array.from({length:20},(_,j)=>[j,portion(p,j)])));}
  function pack(){
    let at=0;for(const p of s.routine.parts){p.at=at;at=round(at+p.length);}
    s.routine.duration=at||1;
  }
  function append(c,name){
    const p={...trim(c,0,c.duration),label:name};
    s.routine.parts.push(p);pack();s.mode='routine';resetTime(p.at);
  }
  function place(c,name,at,d,item){
    const duration=Math.min(d||c.duration,lengths[s.song]-at);
    if(duration<.033)throw Error('もう少し前の位置を選んでください');
    const p={...trim(c,0,c.duration),at,length:round(duration),label:name,...refOf(item),rate:d?c.duration/d:1};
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
      html+=group('ライブの初期振付',dances.map((n,i)=>entry(n,counts(i),()=>empty('d:'+i,round(480/176)))));
    }
    const jump=groups.length>1?'<div class="row jump">'+groups.map((n,i)=>btn('group:'+(i+1),n.startsWith('ライブ')?'ライブ':n,'grow')).join('')+'</div>':'';
    sheet({pose:'ここにポーズを貼る',load:'動きを読み込む',loadRoutine:'ルーチンを読み込む',place:'ライブに配置',add:'動きを追加'}[what],jump+(html||'<p>「保存」で一覧に追加できます。</p>')+(items.length?btn('manage','使用場所の確認・削除','full'):''));
  }
  function loadMotion(c,name,from,item){
    s.loaded=JSON.stringify(c);s.mode='motion';s.name=name;s.motion=c;s.from=from;s.editId=item?.id;resetTime();
    s.mic=!!from||c.source.startsWith('d:')||!!lengths[c.source];
  }
  function pick(i){
    const {fn,name,item}=choices[i-1],c=fn();
    if(intent==='load')loadMotion(c,name,null,item);
    if(intent==='pose')putPose(anim.relative(anim.sample(c,0)));
    if(intent==='add')append(c,name);
    if(intent==='loadRoutine'){s.routine=c;s.routineName=name;s.routineId=item.id;resetTime();}
    if(intent==='place'){
      if(lo||hi!=null){place(c,name,lo,rangeEnd()-lo,item);t=lo;}
      else place(c,name,t,null,item);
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
    if(list.some(p=>p.old))entries.push('旧版の配置あり');
    return entries.join('・');
  }
  function updateStatus(){
    const shows=JSON.stringify(s.book.shows);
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
      const origin=edit()&&s.from?originText(s.from):item?'保存一覧':dance!=null?'初期振付':edit()&&daily[s.motion.source]?'日常':'下書き';
      const signature=JSON.stringify(current());
      const same=item&&JSON.stringify(item.clip)===signature;
      const dirty=!same&&(item||(edit()?s.loaded?signature!==s.loaded:!!Object.keys(s.motion.tracks).length:!!part));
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
    const old=item&&p.version!==item.version?' ・ 旧版':p.ref&&!item?' ・ 保存元削除済み':!p.ref?' ・ 直接配置':'';
    return `<div class="entry row"><button data-a="jump:${i}" class="grow location">${esc(p.label)}<small>${interval(p)}　${desc+old}</small></button>${btn('drop:'+i,'外す','danger')}</div>`;
  }
  function placementList(){
    const parts=current().parts;
    sheet(songs[s.song]+'の配置一覧',`<div class="row">${Object.entries(songs).map(([k,n])=>btn('songList:'+k,n+' '+s.book.shows[k].length,'grow '+(s.song===k?'on':''))).join('')}</div>
      <p>名前を押すとその位置へ移動します。「外す」で元の振付に戻ります。</p>`+
      (parts.length?parts.map(placementRow).join(''):'<p>全区間が初期振付です。</p>'));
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
      songs[p.song]+'　'+interval(p)+'　'+(p.old?'旧版':p.preset!=null?'一括変更':'個別配置'),'full location')).join(''):'<p>ライブへの配置はありません。</p>';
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
    const type=range||live()?'区間':edit()?'動き':'ルーチン';
    if(!edit()&&!live()&&!current().parts.length)throw Error('先に動きを追加してください');
    saveItem={type,clip:type==='区間'?section(current(),lo,rangeEnd()):copy(current())};
    let suggested=live()?songs[s.song]+' '+$('#sourceName').textContent+' '+secs(lo):edit()?s.name:s.routineName||'ルーチン';
    if(edit()&&s.from&&!s.editId&&s.book.library.some(x=>x.name===suggested))
      suggested+=' ・ '+songs[s.from.song]+' '+secs(s.from.a);
    sheet('名前と保存先',`<div class="row"><select id="type">${opts(edit()&&!range?{動き:'動き',ポーズ:'今のポーズ'}:{[type]:type},type)}</select><input aria-label="名前" id="name" placeholder="名前" maxlength="64" value="${esc(suggested)}"></div><div id="options"></div>
      <p>保存先はこの端末です。全員に反映するには「公開」から GitHub に送ってください。</p>`);
    saveOptions();
  }
  function saveOptions(){
    const dance=danceOf(saveItem.clip),motion=$('#type').value==='動き';
    let html='';
    if(motion&&s.from){
      html=`<h4>編集元 ・ ${originText(s.from)}</h4>${btn('applySection','保存してこの区間に適用','accent full')}`;
    }else if(motion&&dance!=null){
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
    let messageText='保存一覧に保存しました。ライブの配置は変わりません';
    change(()=>{
      if(prev)s.book.library[s.book.library.indexOf(prev)]=item;
      else s.book.library.unshift(item);
      if(type==='動き'){s.name=name;s.editId=item.id;s.loaded=JSON.stringify(clip);}
      if(type==='ルーチン'){s.routineName=name;s.routineId=item.id;}
      if(cmd==='applyAll'){
        replaceDance(s.book,anim.bars,danceOf(clip),item);
        messageText=uses(s.book,item).some(x=>!x.old)?'ライブに適用 ・ '+useText(item):'全区間に個別配置があるため、一覧にだけ保存しました';
      }
      if(cmd==='applySection'){
        const {a,b,song}=s.from;s.song=song;
        place(clip,name,a,b-a,item);
        s.mode='live';resetTime(a);lo=a;hi=round(b);zoom=true;
        messageText=originText(s.from)+' に適用しました';
      }
    });message(messageText,3800);
  }
  function seconds(title,value,min,max,fn){
    numberAction=fn;
    sheet(title,`<div class="row"><input type="number" id="number" inputmode="decimal" step="0.001" min="${min}" max="${max}" value="${round(value)}">秒${btn('number','決定','accent')}</div>`);
  }
  function bake(){
    const e=engine(api,preview);e.setMotions(anim.motions);e.cast(hips,'w');return e.bake(s.book.shows);
  }
  function publishDialog(){
    const key=api.ghToken.get();
    sheet('公開内容の確認',`<p>保存一覧の ${s.book.library.length} 件とライブの配置（ショート ${s.book.shows.short.length} 件・ロング ${s.book.shows.long.length} 件）を polish に送ります。編集中の未保存の動きは送りません。ライブの配置は、下の内容で公開されます。</p>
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
    if(cmd==='close'){if(previewOnClose)api.setTake(bake());close();return;}
    if(!ready)return;
    if(cmd==='play')return play();
    if(cmd==='loop'){loop=!loop;button(cmd).classList.toggle('on',loop);return;}
    stop();t=round(t);
    if(cmd==='dismiss'){hide();return;}
    if(cmd in modes){
      if(cmd!==s.mode){s.mode=cmd;resetTime();$('#panel').scrollTop=0;render();store();}
      return;
    }
    if(['reset','side','back','focus'].includes(cmd))return rig.view(cmd);
    if(['load','pose','add','loadRoutine','place'].includes(cmd))return picker(cmd);
    if(cmd==='undo')return history(undo,redo);
    if(cmd==='redo')return history(redo,undo);
    if(cmd==='save'||cmd==='saveRange')return save(cmd==='saveRange');
    if(['register','applyAll','applySection'].includes(cmd))return register(cmd);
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
      if(item.type==='ルーチン'){s.mode='routine';s.routine=copy(item.clip);s.routineName=item.name;s.routineId=item.id;resetTime();}
      else loadMotion(copy(item.clip),item.name,null,item);
    });
    if(cmd==='erase'){
      if(confirm('「'+s.book.library[i].name+'」を保存一覧から削除しますか？ ライブの配置は残ります。'))change(()=>s.book.library.splice(i,1));
      return;
    }
    if(cmd==='songList'){s.song=n;resetTime();render();placementList();return;}
    if(cmd==='locate'){s.song=n;s.mode='live';resetTime(Number(code.split(':')[2]));zoom=true;hide();render();return;}
    if(cmd==='pick')return change(()=>pick(i));
    if(cmd==='number'){
      const input=$('#number'),v=input.valueAsNumber;
      if(!Number.isFinite(v)||v<+input.min||v>+input.max)throw Error(input.min+' 〜 '+input.max+' 秒で指定してください');
      hide();numberAction(round(v));return;
    }
    if(cmd==='seek')return seconds('位置を指定',t,0,c.duration,v=>locate(v));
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
    if(cmd==='start'){if(t>=rangeEnd()-.03)throw Error('終点より前を選んでください');lo=t;}
    if(cmd==='end'){if(t<=lo+.03)throw Error('始点より後を選んでください');hi=t;}
    if(cmd==='clear'){lo=0;hi=null;zoom=false;}
    if(cmd==='zoom')zoom=!zoom;
    if(cmd==='snap')t=anim.bars[s.song].edges.reduce((a,b)=>Math.abs(b-t)<Math.abs(a-t)?b:a);
    if(cmd==='prev'||cmd==='next'){
      const marks=live()?anim.bars[s.song].edges:edit()?times(c):c.parts.map(x=>x.at);
      t=cmd==='next'?marks.find(k=>k>t+.001)??c.duration:marks.findLast(k=>k<t-.001)??0;
    }
    if(cmd==='copy'){clipBoard=normalized();message('今の姿勢をコピーしました');}
    if(cmd==='paste')return change(()=>putPose(clipBoard));
    if(cmd==='key')return change(()=>putPose(normalized()));
    if(cmd==='mirror')return change(()=>putPose(anim.relative(rig.mirror(pose))));
    if(cmd==='hand')return change(()=>patch({19:[i]}));
    if(cmd==='neutral'){
      const base=anim.relative(anim.sample(empty(),0)),ids=neutralChain(axis);
      change(()=>patch(Object.fromEntries(ids.map(j=>[j,portion(base,j)]))));
      message((joints[axis]||'選択部位')+(ids.length>1?'から先':'')+'を基本姿勢に戻しました');
      return;
    }
    if(cmd==='restore')return change(()=>delete c.tracks[axis]);
    if(cmd==='remove'){
      const k=times(c).find(x=>Math.abs(t-x)<.025);
      if(k==null)throw Error('◀ ▶ で削除する点に移動してください');
      return change(()=>{for(const j in c.tracks)c.tracks[j]=c.tracks[j].filter(a=>a[0]!==k);});
    }
    if(cmd==='new')return change(()=>loadMotion(empty(),'新しい動き'));
    if(cmd==='batch')return change(()=>append(c,s.name));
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
    if(cmd==='unplace'||cmd==='drop'){
      const p=cmd==='drop'?c.parts[i]:active();
      if(!p)throw Error('緑か紫の区間を選んでください');
      return change(()=>c.parts.splice(c.parts.indexOf(p),1));
    }
    if(cmd==='extract'){
      const p=active(),ph=phrase(),arr=anim.bars[s.song].phrases;
      const a=lo||hi!=null?lo:p?.at??ph[0],b=lo||hi!=null?rangeEnd():p?p.at+p.length:arr[arr.indexOf(ph)+1]?.[0]??c.duration;
      const song=s.song;
      const crop=p&&p.at===a&&p.at+p.length===b&&!p.in&&p.length===p.item.duration&&(!p.rate||p.rate===1)?copy(p.item):section({...c,parts:c.parts.filter(x=>x.at<b&&x.at+x.length>a)},a,round(b));
      return change(()=>{const pos=t;loadMotion(crop,p?.label||dances[ph[1]],{a,b,song});t=round(pos-a);});
    }
    if(cmd==='return'){
      change(()=>{
        const {a,b,song}=s.from;s.song=song;
        const item=s.book.library.find(x=>x.id===s.editId&&JSON.stringify(x.clip)===JSON.stringify(c));
        place(c,s.name,a,b-a,item);
        s.loaded=JSON.stringify(c);s.editId=item?.id;
        s.mode='live';resetTime(a);lo=a;hi=round(b);zoom=true;
      });
      message('この区間だけに適用しました。保存一覧は変わりません');
      return;
    }
    if(cmd==='details')return details();
    if(cmd==='help')return sheet('モーションの作り方',`<h4>① 手足をドラッグ</h4><p>「読み込む」で歩きやダンスを選びます。IK ON は手足の位置に合わせて腕・脚が曲がり、OFF は選んだ関節を回します。細かな角度は下のスライダーで調整します。</p>
      <h4>② 点と点の間を自動でつなぐ</h4><p>最初の姿勢で「＋ ポーズ」。再生位置を動かして次の姿勢を作ります。関節を動かすとその部位の点が自動で付きます。◀ ▶ で移動、↶ で１つ戻ります。</p>
      <h4>③ 登録して使う</h4><p>「保存」で動き・静止ポーズを保存。左上で別のキャラを選ぶと同じ動きを試せます。ルーチンでは動きを順に追加します。</p>
      <h4>④ ライブに合わせる</h4><p>曲を止めて「この振りを編集」から直し、「区間に適用」でそこだけ差し替えます。初期振付は「保存」から両曲にまとめて適用できます。「公開」でGitHubに送ります。ライブ本番のキャラはヒカリです。</p>`);
    render();store();
  }
  async function run(fn){
    if(busy||closed)return;
    busy=true;
    try{await fn();}catch(e){error(e);}
    finally{busy=false;if(ready&&!closed)pins();}
  }
  function visibility(){if(document.hidden&&ready)stop();}
  document.addEventListener('visibilitychange',visibility);
  const init=async()=>{
    const [css,people,book,data,motions]=await Promise.all([read('ui.css','text'),read('cast.json'),freshBook(),read('../paid/encore.bin','arrayBuffer'),read('../models/motions_all.json')]);
    if(closed)return;
    root.innerHTML='<style>'+css+'</style>'+stageHTML();
    (document.fullscreenElement||document.body).append(host);
    host.tabIndex=-1;host.focus({preventScroll:true});
    host.onkeydown=host.onkeyup=keys;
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
    lastShows=JSON.stringify(s.book.shows);t=draft?.time||0;ik=draft?.ik??true;lo=draft?.lo||0;hi=draft?.hi??null;
    cast=people;preview=new Float32Array(data);anim=engine(api,preview);anim.setMotions(motions);
    $('#cast').innerHTML=opts(Object.fromEntries([idol,...Object.keys(cast).filter(k=>k!==idol)].map(k=>[k,label(k)])),s.actor);
    rig=makeRig(api,$('#view'),{stop,select:j=>{axis=j;render();},begin,patch,commit});
    hips=await getHips(idol);if(closed)return;
    await choose(s.actor);if(closed)return;
    ready=true;render();$('#status').hidden=true;
    if(s.book.revision!==book.revision)message('下書きを復元しました。公開版と異なる場合は「反映」で確認できます。',4800);
    const tr=$('#track');
    function scrub(e){
      const rect=tr.getBoundingClientRect(),span=+tr.dataset.span;
      let time=+tr.dataset.a+clamp((e.clientX-rect.left)/rect.width,0,1)*span;
      const point=times(current()).find(k=>Math.abs(time-k)<span*7/rect.width);
      locate(point??time);
    }
    tr.onpointerdown=e=>{if(!busy){stop();tr.setPointerCapture(e.pointerId);scrub(e);}};
    tr.onpointermove=e=>{if(tr.hasPointerCapture(e.pointerId))scrub(e);};
    root.addEventListener('input',e=>{
      const el=e.target;
      if(!el.matches('[data-axis]')||busy)return;
      stop();begin();
      const i=+el.dataset.axis,v=+el.value;
      el.nextElementSibling.textContent=v+(axis===18&&i<3?' cm':'°');
      const start=portion(pen.start,axis);
      if(axis===18){start[i+3]+=i===3?v*Math.PI/180:v/100;patch({18:start});}
      else patch({[axis]:rig.rotate(axis,start,i,v*Math.PI/180)});
    });
    root.addEventListener('change',e=>run(async()=>{
      const el=e.target;
      if(el.matches('[data-axis]')){commit();return;}
      if(el.id==='type'){saveOptions();return;}
      if(el.id==='speed'){if(media)media.playbackRate=+el.value;baseTime=t;started=performance.now();return;}
      if(!['cast','joint','curve','song'].includes(el.id))return;
      stop();
      if(el.id==='cast'){
        $('#view').inert=true;
        try{await choose(el.value);}finally{$('#view').inert=false;el.value=s.actor;}
      }
      if(el.id==='joint'){axis=+el.value;if(axis<18)rig.select(axis);}
      if(el.id==='curve')return change(()=>s.motion.curve=el.value);
      if(el.id==='song'){s.song=el.value;resetTime();}
      render();store();
    }));
  };
  try{
    await init();
    if(!closed)await done;
  }finally{
    closed=true;document.removeEventListener('visibilitychange',visibility);api.signal.removeEventListener('abort',close);cancelAnimationFrame(frame);clearTimeout(timer);
    releaseAudio();
    store();db?.close();rig?.dispose();host.remove();
  }
}
