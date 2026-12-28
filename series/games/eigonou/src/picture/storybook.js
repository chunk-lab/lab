import './storybook.css';

// The original lesson, menus, sentence, dock and picture stay mounted.
// Only the controls relevant to the current gesture occupy the stage.
export function composeStage({panel,foot,top,field,controls,btn,ready,role,page,sheet,fresh,ask,prefix}){
 const app=panel.closest('#app');
 if(!app?.querySelector('.top'))return;
 panel.classList.add('story');
 const opening=fresh&&!prefix&&!ask&&!page&&!sheet;
 const choosing=fresh&&!page&&!sheet&&!!field.querySelector('[data-orb=it]');
 panel.classList.toggle('opening',opening);
 top.querySelectorAll('button').forEach(b=>{if(b.textContent==='辞書')b.classList.add('quick-target')});
 const hide=b=>b.classList.add('in-menu');
 for(const b of foot.querySelectorAll('button')){
   if(b.matches('.follow-phrase,.hands,.feet')||['＋ はじめに','＋ 場所'].includes(b.textContent)||
      (role==='V'||role==='C')&&b.textContent==='絵で探す'){
     if(b.matches('.follow-phrase'))b.dataset.menuLabel='熟語・慣用句';
     hide(b);
   }
 }
 if(!sheet&&['S','V','C','O','R'].includes(role)&&!panel.querySelector('.scope-list,.orb-follow')){
   field.classList.add('picture-first');
   if(opening||choosing||role==='V'&&!page||role==='C'&&!page)scenery(field);
 }
 // The current step is already in the ribbon. A hint appears only while
 // a choice is being explored, without changing the input coordinates.
 if(!sheet&&!page&&role==='S'&&(opening||choosing)){
   for(const [id,label] of [['people','人 ›'],['things','物 ›'],['wh','疑問詞']]){
     const button=panel.querySelector('[data-orb="'+id+'"]');
     if(!button)continue;
     button.replaceChildren(Object.assign(document.createElement('b'),{textContent:label}));
   }
 }
 if(sheet){
   controls.hidden=true;
   return;
 }
 const slot=panel.closest('#slot');
 const toggle=btn(foot,'story-adjust','時制・形',()=>{
   controls.hidden=!controls.hidden;
   slot.dataset.adjust=controls.hidden?'':role;
   toggle.setAttribute('aria-expanded',String(!controls.hidden));
   toggle.textContent=controls.hidden?'時制・形':'閉じる';
   panel.closest('#slot').scrollTop=0;
 });
 toggle.setAttribute('aria-label','時制・否定・疑問・受身など');
 const keep=slot.dataset.adjust===role&&!fresh&&!panel.classList.contains('lookup');
 if(!keep)delete slot.dataset.adjust;
 toggle.setAttribute('aria-expanded',String(keep));controls.hidden=!keep;
 if(keep)toggle.textContent='閉じる';
 const done=foot.querySelector('.pic-finish,.follow-next');
 if(done)foot.insertBefore(toggle,done);
 if(foot.querySelector('.orb-undo'))foot.prepend(foot.querySelector('.orb-undo'));
}

// A single lightweight painted backdrop, shared across state changes.
// No animation loop for scenery while the learner is thinking.
let landscape;
function scenery(field){
 if(!landscape){
   const c=document.createElement('canvas');c.width=720;c.height=1100;
   const g=c.getContext('2d');
   g.scale(2,2);
   const fill=(c,path)=>{g.fillStyle=c;g.fill(new Path2D(path))};
   const dot=(x,y,a,b,color)=>{g.beginPath();g.ellipse(x,y,a,b,0,0,Math.PI*2);g.fillStyle=color;g.fill()};
   const sky=g.createLinearGradient(0,0,0,550);
   sky.addColorStop(0,'#ace0f2');sky.addColorStop(.4,'#fff6d9');sky.addColorStop(1,'#f8daa2');
   g.fillStyle=sky;g.fillRect(0,0,360,550);
   dot(298,55,40,40,'#fff1ad87');dot(298,55,29,29,'#ffcd4d');
   for(const [x,y,k] of [[-5,85,1.16],[257,110,.76],[58,32,.51]]){
     g.save();g.translate(x,y);g.scale(k,k);
     fill('#fffefaec','M0 0Q-2-15 17-15C21-50 62-42 63-20Q86-22 87-8Q112-8 110 2Q51 7 0 0');
     g.restore();
   }
   fill('#bedfba','M0 332 Q120 238 247 314 Q290 282 360 271 V550H0Z');
   fill('#8dc8a4','M0 318 Q110 318 222 371 Q296 302 360 310V550H0Z');
   fill('#c9dd83','M0 362 Q170 312 360 362V550H0Z');
   fill('#acd47b','M0 421Q245 401 360 369V550H0Z');
   fill('#f7e5a9','M175 350 Q228 368 141 421Q50 480 151 550H315Q113 469 183 423Q243 364 175 350');
   for(const [x,y,z] of [[18,370,1],[55,366,.65],[314,365,.66],[353,363,1.29]]){
     g.save();g.translate(x,y);g.scale(z,z);
     dot(0,1,31,5,'#73b568');dot(0,-57,28,41,'#458e76');dot(-5,-67,22,30,'#69b678');
     fill('#9e6341','M-4 2L-2-32L-15-52L-2-40L0-73L3-41L17-58L4-32L5 1Z');g.restore();
   }
   for(let i=0;i<29;i++){
     const x=i%2?18+i*21%73:262+i*31%96,y=390+(i*37)%160;
     if(i%3)fill('#77b766',`M${x} ${y}l-5 -8 5 5 5-9 -2 11z`);
     else{
       for(let j=0;j<5;j++)dot(x+Math.cos(1.257*j)*4,y+Math.sin(1.257*j)*4,3,3,i%2?'#fffdf3':'#ff8d63');
       dot(x,y,2.6,2.6,'#ffbc43');
     }
   }
   landscape=c;
 }
 const c=landscape.cloneNode();c.className='story-sky';c.setAttribute('aria-hidden','true');
 c.getContext('2d').drawImage(landscape,0,0);field.prepend(c);
}
