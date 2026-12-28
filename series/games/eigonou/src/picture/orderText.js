// Captions are read-only. Never replace the native sentence, its edit
// targets, saved translation or scroll position while sound is playing.
import './orderText.css';
const roles={
 subj:'主役',verb:'動き・状態',state:'ようす',obj:'対象',iobj:'相手',by:'動作主',
 place:'場所・方向',time:'時間',manner:'様子',lead:'はじめに',freq:'頻度',with:'一緒に',
 neg:'否定',wh:'疑問詞',qaux:'問いかけ',aux:'助動詞',thing:'あるもの',there:'存在',
 than:'比較',scope:'範囲',that:'内容',if:'条件',cj:'つなぎ',to:'つなぎ',sobj:'対象',prep:'関係',tail:'補足'
};
const colors={subj:'#1a51b3',pred:'#bc352a',obj:'#08734a',iobj:'#08734a',thing:'#08734a',state:'#a45b04',q:'#b52074',modal:'#673cad',tense:'#673cad',place:'#066962',time:'#36598e',neg:'#a21c38'};
const gloss={
 'in it':'その中に',yet:'まだ',ever:'これまでに',before:'以前に','several meters':'数メートル',
 together:'ひとつに',aside:'わきへ','in place':'その位置に固定して','a hearty welcome':'心からの歓迎を',
 safe:'安全な状態に',warm:'暖かい状態に',tired:'疲れた状態に',calm:'落ち着いた状態に',
 'with heavy boxes':'重い箱を載せて','into consideration':'考慮に入れて',out:'外へ',over:'家に'
};
export function spokenPair(token,scene,index){
 const key=token.en.trim().toLowerCase(),role=token.role;
 const en=index?token.en:token.en.replace(/[a-z]/i,s=>s.toUpperCase());
 const name=role==='to'?(token.cl==='purpose'?'目的':'次の動き'):key==='several meters'?'距離':role==='aux'&&token.cat==='tense'?'時制':roles[role]||'つづき';
 let ja=String(token.ja||'').trim();
 // Keep the short question cue meaningful when it is shown in isolation.
 if(role==='qaux'){
   if(/^(do|does)$/.test(key)&&ja==='？')ja='〜しますか？';
   else if(key==='did'&&/^(した・)?？$/.test(ja))ja='〜しましたか？';
   else if(/^(was|were)$/.test(key)&&ja==='？')ja='〜でしたか？';
   else if(key==='will'&&ja==='？')ja='これから〜しますか？';
   else ja=ja.replace(/・？$/,'？');
 }
 if(role==='qaux'||role==='aux'){
   if(/^(?:had|have|has) to$/.test(key))ja=key==='had to'?'〜しなければならなかった':'〜しなければならない';
   if(scene.perfect&&/^(?:have|had|has)(?:n['’]t| not)?$/.test(key)){
     const when=(scene.freq+' '+scene.time).trim();
     const past=key.startsWith('had'),neg=scene.neg||/n.t| not/.test(key);
     if(/\b(ever|never|before)\b/.test(when))ja=neg?'〜したことがない':'〜したことがある';
     else if(/\b(for|since|over)\b/.test(when)||scene.progressive)ja=neg?'ずっと〜していない':'ずっと〜している';
     else ja=neg?'まだ〜していない':past?'その時にはすでに〜していた':'すでに〜した';
     if(role==='qaux')ja+='？';
   }
 }
 if(key==='her colleagues'&&ja==='同僚を')ja='かのじょの同僚を';
 if(!ja||ja==='？'){
   if(role==='there')ja='〜がある・いる';
   else if(role==='qaux')ja='〜ですか？';
   else if(key==='to')ja=token.cl==='caus'?'〜するように':'〜するために';
   else if(key==='away')ja=scene.word==='put'?'元の場所にしまって':'遠くへ';
   else if(key==='together'&&scene.word==='bring')ja='一か所に';
   else if(key==='open')ja=scene.word==='hold'?'開けたままに':'開いた状態に';
   else if(key==='ever'&&scene.word==='attack')ja='〜することがある';
   else ja=Object.prototype.hasOwnProperty.call(gloss,key)?gloss[key]:role==='verb'?scene.gloss||name:name;
 }
 const color=colors[role==='neg'?'neg':token.cat]||'#3e536f';
 // Even with voice disabled, allow time to read the longer side of the pair.
 const seconds=Math.min(4.8,Math.max(1.28,.68+en.length*.068,.63+ja.length*.106));
 return {en,ja,name,color,seconds};
}

export function createOrderText(){
 const card=document.createElement('div');
 const en=document.createElement('div'),ja=document.createElement('div');
 card.className='lab-order-text';en.lang='en';ja.lang='ja';card.append(en,ja);
 card.setAttribute('aria-live','polite');card.setAttribute('aria-atomic','true');
 let header,footer,current,inset=0;
 function reset(){
   header?.classList.remove('order-covered');
   if(footer){footer.removeAttribute('data-order-step');footer.style.removeProperty('--order-color')}
   inset=0;card.remove();header=footer=current=null;
 }
 function fit(){
   if(!header?.isConnected||!current)return;
   const width=header.offsetWidth,height=header.offsetHeight;
   if(!width||!height)return;
   // The finished sentence sits behind the canvas in its own stacking
   // context. Position its read-only caption on the scene itself.
   const parent=card.offsetParent;
   if(!parent)return;
   const origin=parent.getBoundingClientRect(),box=header.getBoundingClientRect();
   card.style.left=(box.left-origin.left)*parent.offsetWidth/origin.width-parent.clientLeft+parent.scrollLeft+'px';
   card.style.top=(box.top-origin.top)*parent.offsetHeight/origin.height-parent.clientTop+parent.scrollTop+'px';
   inset=0;
   card.style.width=width+'px';card.style.height=height+'px';
   // Measure the actual font on the device, only at a chunk boundary or
   // resize. Do not truncate a long noun phrase or split English mid-word.
   const max=Math.min(40,Math.round(width*.104),Math.floor((height-7)/2.16));
   let font=Math.max(19,max);
   for(;;){
     card.style.setProperty('--english',font+'px');
     card.style.setProperty('--japanese',Math.max(14,Math.round(font*.79))+'px');
     const needed=en.offsetHeight+ja.offsetHeight+10;
     if(needed<=height&&en.scrollWidth<=en.clientWidth+1&&ja.scrollWidth<=ja.clientWidth+1)break;
     if(font<=17){
       // Compact editor: use the blank caption line above the picture if needed.
       inset=Math.max(0,needed-height);card.style.height=(height+inset)+'px';break;
     }
     font--;
   }
 }
 function show(container,finished,part,index,count){
   if(!part){if(current)reset();return false}
   if(part===current&&header?.isConnected&&card.isConnected)return true;
   const target=container?.querySelector(finished?'.finscroll':'.pic-line');
   if(!target?.offsetParent){reset();return false}
   if(header!==target||!card.isConnected){
     reset();
     header=target;header.classList.add('order-covered');
     (finished?container:header.offsetParent).append(card);
     footer=container.querySelector(finished?'.lab-meaning':'.player-translation');
   }
   current=part;
   const pair=part.pair;
   card.style.setProperty('--order-color',pair.color);
   en.textContent=pair.en;ja.textContent=pair.ja;
   if(footer){
     footer.style.setProperty('--order-color',pair.color);
     footer.dataset.orderStep=pair.name+'\n'+(index+1)+' / '+count;
   }
   fit();return true;
 }
 return {show,reset,fit,get inset(){return inset}};
}
