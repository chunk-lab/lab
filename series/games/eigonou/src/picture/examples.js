import {ENV} from '../env.js';
import {illustrateChoice} from './miniature.js';
import {rig} from './rig.js';
import {sketch} from './paper.js';
import './examples.css';

// Only read the English concordance on demand. A missing optional index
// must never block the native headword list or its editable entries.
let loading;
function lines(){
 if(window.__csEigoExamples)return Promise.resolve(window.__csEigoExamples);
 if(!loading)loading=new Promise(resolve=>{
   const script=document.createElement('script');
   const version=window.__APP__?.build;
   script.src=ENV.core.base+'core/dict/eigoExamples.js'+(version?'?v='+encodeURIComponent(version):'');
   script.onload=script.onerror=()=>{
     script.remove();loading=null;
     resolve(window.__csEigoExamples||null);
   };
   document.head.append(script);
 });
 return loading;
}

const picks={kick:'⚽',tent:'⛺',jump:'jump',watch:'🐦',share:'🥪',drink:'🍵',swim:'🏊',bird:'🐦',give:'',hold:'',read:'📖',park:'🌳'};
// The first unlocked set contains mostly function words. Illustrate the
// sentence's objects on those cards, not generic symbols for 'do' or 'of'.
const subjects=new Set('and as at be do for have in it not of on that this to with give hold'.split(' '));
function detail(g,word){
 // Different senses of these nouns appear in the general picture dictionary.
 const paint=(color,path)=>{g.fillStyle=color;g.fill(new Path2D(path))};
 if(word==='bulb'){
   paint('#ce9864','M14 62Q15 50 32 41L46 26Q56 39 73 45C102 67 64 86 48 85Q13 83 14 62');
   paint('#f5d499','M44 31C47 53 5 62 46 85C40 65 60 53 44 31');
   paint('#efb970','M49 32C55 57 39 71 51 85Q88 72 49 32');
   paint('#669944','M49 38Q47 3 79 5Q73 25 49 38M47 37Q20 30 23 6Q49 15 47 37');
 }else if(word==='belt'){
   paint('#87512f','M6 33Q48 8 92 33V62Q49 86 6 60Z');
   paint('#512d24','M10 37Q49 15 88 37Q51 57 10 37');
   paint('#c47c47','M6 37Q42 52 92 37V60Q49 80 6 60Z');
   paint('#f3c252','M42 40H73V71H42Z');
   paint('#79472d','M48 46H67V65H48Z');
   paint('#f3c252','M56 52H72V57H56Z');
   for(let x of [17,28]){g.beginPath();g.arc(x,52,2.6,0,2*Math.PI);g.fillStyle='#452626';g.fill()}
 }else if(word==='give'){
   paint('#8d5931','M34 4H64V94H34Z');
   for(const [r,col] of [[32,'#234665'],[26,'#fff5dc']]){g.beginPath();g.arc(49,49,r,0,2*Math.PI);g.fillStyle=col;g.fill()}
   paint('#234665','M47 30H52V47L66 55L63 60L47 51Z');
 }else return false;
 return true;
}
function preview(b,word,en){
 const key=picks[word];
 if(key||word==='give'||word==='bulb'||word==='belt'){
   const tile=document.createElement('canvas');
   tile.width=tile.height=98;
   const g=tile.getContext('2d');
   if(word==='jump'){
     const q=rig.motion({move:'jump',icon:'jump'},.49);
     for(const [who,x] of [['i',26],['she',72]]){
       g.save();g.translate(x,101);g.scale(.23,.23);
       for(const layer of ['back','front'])rig.person(g,who,q,layer);
       g.restore();
     }
     g.lineWidth=6;g.lineCap='round';
     for(const [y,color] of [[85,'#5bc8d4'],[94,'#2693be']]){
       g.strokeStyle=color;g.beginPath();g.moveTo(4,y);
       for(let i=0;i<3;i++)g.bezierCurveTo(14+i*30,y-7,24+i*30,y+7,34+i*30,y);
       g.stroke();
     }
   }
   if(word==='jump'||detail(g,word)||typeof key==='string'&&sketch(g,key,49,49,92,.7)){
     tile.setAttribute('aria-hidden','true');b.append(tile);return;
   }
 }
 const object=subjects.has(word)&&en.match(/\b(door|teacher|dinner|home|homework|gift|dog|cat|cake|schoolbag|friend|book|bike|room|bag|watch|hand)s?\b/i);
 const keyWord=object?object[1].toLowerCase():word;
 illustrateChoice(b,keyWord);
 if(!b.firstChild){
   const item=en.match(/\b(ball|cat|cake|book|dog|bag|garden|friend|car|bus|tree|school|train|tea|apple|cup|box|bird|house|window|snow|rain|schoolbag|movie|sun)s?\b/i);
   if(item)illustrateChoice(b,item[1]);
 }

}
const norm=str=>str.toLowerCase().replace(/[‘’]/g,"'").replace(/[^a-z0-9']+/g,' ').trim();

export function labExamples(api,root){
 if(root.querySelector('.lab-examples[open]'))return;
 const modal=document.createElement('dialog');
 modal.className='lab-examples lab-reader';
 modal.setAttribute('aria-label','例文を選ぶ');
 modal.innerHTML='<div class="lab-sheet"><div class="lab-head"><strong>例文を選ぶ</strong><button type="button" class="lab-dismiss" autofocus>閉じる</button></div><input type="search" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" lang="en" enterkeyhint="search" aria-label="英単語・英文で検索" placeholder="英単語・英文で検索"><div class="lab-found" role="status"></div><div class="lab-grid"></div></div>';
 root.appendChild(modal);
 const close=modal.querySelector('button'),input=modal.querySelector('input'),status=modal.querySelector('.lab-found'),list=modal.querySelector('.lab-grid');
 let entries=[],pending=false,request=0,results=[],compact=false;
 // Long scrolls must not keep thousands of individual pixel buffers.
 const drawTile=tile=>{
   if(!tile.parentElement||tile.childElementCount)return;
   try{preview(tile,tile.parentElement.dataset.head,tile.dataset.en)}catch{}
 };
 const thumbnails=window.IntersectionObserver&&new IntersectionObserver(changes=>{
   for(const {target,isIntersecting} of changes){
     if(isIntersecting)drawTile(target);
     else target.replaceChildren();
   }
 },{root:list,rootMargin:'360px 0px'});
 function exit(){request++;thumbnails?.disconnect();if(modal.open)modal.close();modal.remove()}
 close.onclick=exit;modal.oncancel=exit;
 modal.onclick=ev=>{if(ev.target===modal)exit()};
 modal.showModal();status.textContent='読み込み中…';
 const alive=()=>modal.open&&modal.isConnected;
 async function select(word){
   if(pending||!word)return;
   const mark=++request;
   pending=true;input.readOnly=true;status.textContent=word+' …';
   try{
     const row=await api.entry(word);
     if(mark!==request||!alive())return;
     if(!row||api.useEntry(word,row,true)===false)throw Error('Unavailable entry');
     exit();
   }catch{
     if(mark===request)status.textContent='読み込めませんでした。もう一度タップしてください。';
   }finally{pending=false;input.readOnly=false}
 }
 function search(){
   input.placeholder=compact?'英単語で検索':'英単語・英文で検索';
   const q=norm(input.value);
   results=entries;
   if(q){
     const ranks=[[],[],[],[],[]];
     for(const entry of entries){
       const {word,text}=entry;
       const rank=word===q?0:word.startsWith(q)?1:(' '+text+' ').includes(' '+q+' ')?2:
         word.includes(q)?3:text.includes(q)?4:-1;
       if(rank>=0)ranks[rank].push(entry);
     }
     results=ranks.flat();
   }else if(input.value.trim())results=[];
   if(!pending)status.textContent=results.length?(compact?'見出し語で検索　':q?'検索結果　':'全 ')+results.length.toLocaleString('ja-JP')+' 件':'該当する例文がありません';
   thumbnails?.disconnect();list.replaceChildren();list.scrollTop=0;
   let n=0;
   function fill(){
     const end=Math.min(n+18,results.length),batch=document.createDocumentFragment();
     while(n<end){
       const {word,en}=results[n++],b=document.createElement('button');b.type='button';b.lang='en';
       b.dataset.head=word;
       const tile=document.createElement('span');tile.className='lab-tile';tile.dataset.en=en;
       const copy=document.createElement('span'),key=document.createElement('b');
       key.textContent=word;copy.append(key);
       if(en){
         const line=document.createElement('span');line.textContent=en;copy.append(line);
       }
       b.append(tile,copy);
       if(thumbnails)thumbnails.observe(tile);else drawTile(tile);
       b.onclick=()=>select(word);batch.append(b);
     }
     list.append(batch);
   }
   fill();list.onscroll=()=>{if(list.scrollTop+list.clientHeight>=list.scrollHeight-160)fill()};
 }
 input.oninput=search;
 input.onkeydown=ev=>{
   if(ev.key==='Enter'&&!ev.isComposing&&input.value.trim()&&results.length){ev.preventDefault();select(results[0].word)}
 };
 async function init(){
   status.textContent='読み込み中…';
   const extra=lines();
   try{
     const allowed=new Set((await api.index()).flat());
     if(!alive())return;
     const heads=[...Object.keys(picks).filter(k=>allowed.has(k)),...[...allowed].filter(k=>!Object.prototype.hasOwnProperty.call(picks,k)).sort()];
     const build=data=>heads.map(word=>{
       const en=typeof data?.[word]==='string'?data[word]:'';
       return {word,en,text:norm(en)};
     });
     // Keep the headword picker immediately usable if the network stalls.
     let timer=setTimeout(()=>{if(alive()){compact=true;entries=build();search()}},550);
     const data=await extra;clearTimeout(timer);
     if(!alive())return;
     if(!data&&compact)return;
     compact=!data;entries=build(data);search();
   }catch{
     if(!alive())return;
     status.textContent='一覧を読み込めませんでした。';
     const retry=document.createElement('button');retry.type='button';retry.textContent='再読み込み';
     retry.onclick=init;status.append(retry);
   }
 }
 init();
}
