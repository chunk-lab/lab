// Chunk Box owns access and the daily quota. Loading or reviewing never spends a play.
const script=document.currentScript?.src || document.baseURI;
let base='chunkrace/',rev=window.__APP__?.build;
try{base=new URL(base,script).href;rev=rev||new URL(script).searchParams.get('v');}catch{}
rev=rev||'race4';
let flight;
function load(){
 if(window.ChunkRace3D)return Promise.resolve(window.ChunkRace3D);
 if(!flight)flight=new Promise((ok,no)=>{
  const s=document.createElement('script');s.src=base+'race.js?v='+encodeURIComponent(rev);
  s.onload=()=>window.ChunkRace3D?ok(window.ChunkRace3D):no(Error('レースの準備に失敗しました'));
  s.onerror=()=>no(Error('レースを読み込めませんでした'));
  document.head.appendChild(s);
 }).catch(e=>{flight=null;throw e;});
 return flight;
}
export default {
 id:'race',en:1,no2p:true,title:'チャンクレース',icon:'🏎️',desc:'英語で加速！ 6台の3Dレース',
 rule:'合図でブレーキを短く押して加速！ 正しい単語の列を走り、毎周ピットで早押し対決！',
 start({host,ctx,gate,exit,start,finish,blocked}){
  let active=true,game;
  const key='race:progress-v1';
  const back=document.createElement('button');back.type='button';back.className='btn sub';back.textContent='もどる';back.onclick=exit;
  const retry=document.createElement('button');retry.type='button';retry.className='btn';retry.textContent='再読み込み';
  const info=document.createElement('div');
  info.style.cssText='position:absolute;inset:0;display:flex;align-items:center;justify-content:center;gap:1em;flex-wrap:wrap;color:white';
  host.appendChild(info);
  const report=(n,save=false)=>ctx.emit('learn',{kind:n.word?'word':'sentence',en:n.word||/[.?!]$/.test(n.phrase)?n.phrase:n.phrase+'!',ja:n.ja,src:'チャンクレース',save});
  function open(){
   info.replaceChildren('レースを準備中…',back);
   load().then(lib=>{
    if(!active||!host.isConnected)return;
    game=lib.mount(host,{base,rev,gate,exit,start,finish,blocked,wordGrade:ctx.storage.get('opt:wordrace')?.lv,read:()=>ctx.storage.get(key),
     write:v=>ctx.storage.set(key,v),audio:ctx.audio,learn:n=>report(n),note:n=>report(n,true)});
    info.remove();
   }).catch(e=>{if(active)info.replaceChildren(String(e.message),retry,back);});
  }
  retry.onclick=open;open();
  return {stop(){active=false;game?.unmount();info.remove();}};
 }
};

