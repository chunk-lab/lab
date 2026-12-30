import {layoutFor} from './layout.js';
import {concept,relation,descriptor,detail,coreWord} from './concept.js';
import {goal,target,locationPin,application} from './links.js';
import {regionalSpeech,peopleSetting,actorSetting,objectSetting,pirateHat} from './qualified.js';
import {reaction} from './reaction.js';
import {embrace,lesson} from './kinship.js';
import {paintPerson,profile} from './identity.js';
import {objectMotion} from './thingMotion.js';
import {jumpAction} from './jump.js';
import {storyScene} from './storyScenes.js';
import {stageAction} from './stagecraft.js';
import {sketch,inScene,finishPaper} from './paper.js';
import {quantity} from './context.js';
import {nounDetail,drawNounDetail} from './nounArt.js';
import {stateArt} from './stateArt.js';
import {drawEvent} from './event.js';
import {art,shapes,drawProperty,hasProperty} from './property.js';
import {drawMark} from './marks.js';
import {travel,nounRoute} from './travel.js';
import {rig} from './rig.js';
import {labParts} from './meaning.js';
// Logical coordinates are CSS pixels; canvas backing resolution is managed by the controller.
export const labPaint=(()=>{
 const PI=Math.PI,TAU=2*PI,clamp=x=>Math.min(1,Math.max(0,x)),ease=x=>clamp(x)**2*(3-2*clamp(x));
 const ink='#193753',teal='#007a73',red='#b73735',gold='#d7661b',white='#fffefa',blue='#235aaf';
 const people={i:'#1352a7',you:'#467636',he:'#bb4e0d',she:'#b52f51',we:'#185a96',they:'#554790'};
 const glyphs={steps:'👣',fast:'💨',wheel:'🛞',plane:'✈️',waves:'🌊',flag:'🚩',door:'🚪',hill:'⛰️',jump:'👟',drop:'💧',rain:'🌧️',turn:'↻',feet:'👟',ball:'⚽',parcel:'🎁',hand:'✋',box:'📦',bag:'🎒',cart:'🛒',coin:'🪙',mouth:'🍎',cup:'🥛',food:'🍳',leaf:'🌱',heat:'🔥',tool:'🔧',cut:'✂️',mix:'🌀',anchor:'⚓',moon:'🌙',eye:'👁️',sun:'☀️',beat:'🎵',note:'♪',sound:'🔊',chat:'💬',ask:'?',pen:'✎',book:'📖',ear:'👂',lens:'🔍',star:'✦',heart:'♥',thought:'💭',smile:'😊',shield:'🛡️',check:'✓',compare:'⚖️',clash:'💥',clean:'🧽',breath:'💨',shirt:'👕',clock:'🕘',talk:'💬',spark:'✦'};
 function paint(ctx,w,h,s,t=1,effect=1,opts={}){
   return inScene(ctx,opts.hidden?.size?null:s,()=>compose(ctx,w,h,s,t,effect,opts));
 }
 function compose(ctx,w,h,s,t,effect,opts){
   if(w<4||h<4||!s)return;
   const mark=(role,x,y,a,b)=>{if(opts.hits)opts.hits.push({role,x,y,a:Math.max(18,a),b:Math.max(18,b)})};
   const g=ctx,ratio=Math.min(1.35,Math.max(.83,w/350)),u=Math.min(ratio,h/165),r=clamp(t),flow=ease((r-.07)/.82);
   const focus=s.focus||'verb',isVerb=focus==='verb',part=opts.sequence?.[opts.step]||s.tokens.find(i=>i.role===focus),inkT=s.theme;
   const hidden=opts.hidden||new Set(),visible=k=>!hidden.has(k),blocked=s.neg||s.question||s.modal&&!['will','prob'].includes(s.modal);
   const future=s.future&&!s.perfect, forecast=future||s.question||!!s.modal,neg=s.neg;
   const position=opts.position??(s.past?-1:s.future?1:0);
   const atTime=(past,present,future)=>present+Math.abs(position)*((position<0?past:future)-present);
   const anchor=w*atTime(.2,.5,.8);
   const fit=(x,lo,hi)=>Math.max(lo,Math.min(hi,x));
   // The ribbon already identifies the current word. Keep the height for
   // the actor in the short mobile preview and retain the role captions.
   // A selected activity is performed by the adjective's subject.
   const activity=s.activity?.move&&s.cast.length&&!s.passive&&visible('sobj')&&!s.neg;
   const cue=opts.choosing||activity||s.prepGloss&&focus==='sobj'?null:descriptor(s,opts);
   const shelf=h>205&&(cue||(!opts.choosing&&hidden.size&&descriptor(s,{})))?Math.min(84,h*.21,w*.26):0;
   const short=h<128&&opts.hasTimeBar;
   const bottom=h-shelf-(short?2:opts.hasTimeBar?5:Math.max(16,18*u));
   const top=Math.max(short?3:Math.max(25,29*u),(opts.captionInset||0)+3);
   // A completed picture can be taller than it is wide. Keep the ground
   // within reach of the actors, and keep the time marker at the very bottom.
   const full=!!opts.full;
   const baseFloor=bottom-(short?16:Math.max(18,21*u));
   const feeling=s.mood||(s.state&&s.actors[1]?.en||s.obj).toLowerCase();
   const moodScene=s.state&&!s.art?.subj&&s.cast.length&&(activity||rig.moods.includes(feeling))&&!s.passive;
   const margin=full&&(s.rig||moodScene)?Math.max(0,baseFloor-top-w*(s.cast.length>1?.55:.8))*.43:0;
   const floor=baseFloor-margin,area=Math.max(1,floor-top);
   const tall=full&&area>w*(opts.choosing?.41:.54);
   const mid=top+area*.5;
   const captionSize=Math.max(tall?13:10.5,12*u);
   g.save();g.lineJoin='round';g.lineCap='round';
   function disk(x,y,r,c,ry=r){g.beginPath();g.ellipse(x,y,Math.max(0,r),Math.max(0,ry),0,0,TAU);g.fillStyle=c;g.fill()}
   function box(x,y,a,b,f,rad=6,border,lw=1.35,dots=[]){
     g.beginPath();
     if(typeof g.roundRect==='function')g.roundRect(x,y,Math.max(0,a),Math.max(0,b),rad);
     else g.rect(x,y,Math.max(0,a),Math.max(0,b));
     if(f){g.fillStyle=f;g.fill()}
     if(border){g.strokeStyle=border;g.lineWidth=lw;g.setLineDash(dots);g.stroke();g.setLineDash([])}
   }
   function line(points,c=ink,lw=2,dash=[]){
     g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.strokeStyle=c;g.lineWidth=lw;
     g.setLineDash(dash);g.stroke();g.setLineDash([]);
   }
   function arrow(x,y,x1,y1,c=gold,th=2.6,dash=false){
     const a=Math.atan2(y1-y,x1-x),len=Math.hypot(y1-y,x1-x);
     if(len<2)return;
     line([[x,y],[x1,y1]],c,th,dash?[4,5]:[]);
     const d=Math.min(9,th*3,len*.44);
     line([-.58,0,.58].map(b=>b===0?[x1,y1]:[x1-d*Math.cos(a+b),y1-d*Math.sin(a+b)]),c,th);
   }
   function label(v,x,y,size,c=ink,limit=w,font=700,align='center'){
     if(!v||sketch(g,v,x,y,Math.min(size*1.19,limit),r))return;
     g.font=font+' '+size+'px system-ui, Noto Sans CJK JP, Noto Color Emoji, sans-serif';g.textBaseline='middle';g.textAlign=align;g.fillStyle=c;
     let str=String(v);
     if(g.measureText(str).width>limit*1.08){
       let n=Math.max(1,Math.floor(limit/g.measureText(str).width*str.length));
       while(n>1&&g.measureText(str.slice(0,n)+'…').width>limit)n--;
       str=str.slice(0,n)+'…';
     }
     g.fillText(str,x,y+.35,Math.max(1,limit));
   }
   function pill(v,x,y,color,limit=w*.42,active=false,size=captionSize){
     if(!v)return;g.font='700 '+size+'px system-ui, Noto Sans CJK JP, Noto Color Emoji, sans-serif';
     // Do not repeat a clipped word from the large bilingual caption.
     const measured=g.measureText(v).width;
     if(opts.bilingual&&measured>limit-10&&s.tokens.some(p=>p.en===v||p.ja===v))return;
     let b=Math.min(limit,measured+16),a=size+6;
     y=fit(y,a/2+1,h-a/2-1);
     x=Math.max(b/2+3,Math.min(w-b/2-3,x));
     box(x-b/2,y-a/2,b,a,active?color:'#ffffffef',a/2,active?null:color+'55',1);
     label(v,x,y,size,active?white:color,b-10);
   }
   function icon(key,x,y,size,deg=0){
     if(!key)return;
     if(typeof key==='function'){
       g.save();
       try{key(g,x,y,size,neg?0:flow,s.passive)}finally{g.restore()}
     }else if(shapes.has(key)){
       g.save();g.translate(x,y);g.rotate(deg);
       shared().symbol(g,key,size);g.restore();
     }else label(key,x,y,size,ink,size*1.4,600);
   }
   function shared(){return rig}
   function avatar(name,x,y,radius,mirror=false,spec){
     g.save();g.translate(x,y);if(mirror)g.scale(-1,1);const k=name.replace('Peer','');const p=rig.pose('idle',0,'book');
     const v=radius/56;g.scale(v,v);g.translate(0,50);paintPerson(g,name,p,'head',spec);g.restore();
   }
   function pulse(x,y,d,c){
     const rad=d*(1+Math.sin(effect*PI)*.1);
     g.beginPath();g.ellipse(x,y,Math.max(rad,1),Math.max(rad,1),0,0,TAU);g.lineWidth=2.2;g.strokeStyle=c;g.stroke();
   }
   function tree(x,y,a){
     box(x-a*.11,y-a*1.35,.22*a,a*1.35,'#ad8050',2);
     disk(x,y-a*1.34,a*.69,'#7cb88a',a*.9);disk(x-a*.19,y-a*1.57,a*.49,'#a2d692',a*.56);
     line([[x-a*.26,y-a*1.36],[x,y-a*.98],[x+a*.29,y-a*1.22]],'#598f69',1.6);
   }
   const terrain=visible('place')&&visible('verb')&&s.rig&&/^(walk|run)$/.test(s.verb)?s.place.toLowerCase():'';
   const bus=tall&&/bus$/.test(terrain);
   const slope=/slope|downhill/.test(terrain);
   const level=x=>slope?floor-(1-x/w)*area*.35:floor;
   function backdrop(){
     const park=!/outside of/i.test(s.place)&&!/\bport\b/i.test(s.place)&&visible('place')&&/\b(park|field|garden|outside|forest)\b/i.test(s.place);
     const school=visible('place')&&/\bschool\b/i.test(s.place);
     const outdoor=(s.rig&&(/walk|kick|run/.test(s.verb)||visible('place')&&s.place)||park||school||visible('place')&&/\bport\b/i.test(s.place))&&visible('verb');
     const base=s.past?'#ffefd9':s.future?'#eeeaff':outdoor?'#def4fc':'#fef4de';
     const bg=g.createLinearGradient(0,0,0,h);bg.addColorStop(0,base);bg.addColorStop(1,s.future?'#fcfaff':outdoor?'#f5fbeb':'#fffaf1');
     g.fillStyle=bg;g.fillRect(0,0,w,h);
     if(outdoor){
       const a=Math.min(w*(tall?.081:.066),area*.22),ground=floor-area*.19;
       const evening=visible('time')&&/sunset|evening|dusk/.test(s.time);
       const night=visible('time')&&/night|midnight/.test(s.time);
       if(evening||night)box(0,0,w,ground,night?'#374870':'#ffcc95',0);
       if(night)icon('🌙',w*.86,top+area*.21,a*1.2);
       else disk(w*.86,evening?ground-area*.34:top+area*.21,a*.67,evening?'#fb8d4d':s.future?'#d9c7fc':'#ffda79');
       for(let i=0;i<3;i++)disk(.31*w+15*i,top+area*.22-(i%2)*6,15,'#ffffffb0',8);
       if(park){
         disk(w*.27,ground+area*.35,w*.52,'#bfdfae',area*.52);disk(w*.78,ground+area*.35,w*.46,'#abd6a6',area*.44);
         for(const f of [.05,.14,.88,.965])tree(w*f,ground,a*(f===.05||f===.88?1.12:.72));
       }
       box(0,ground,w,h-ground,park?'#cce7b8':'#f9eac6',0);
       if(s.soccer||visible('place')&&/field/.test(s.place)){
         line([[0,ground+3],[w,ground+3]],'#ffffffcf',2);
         line([[w*.78,ground+3],[w*.84,bottom]],'#ffffffcb',2);
       }else if(park)box(0,floor-5,w,18,'#ffedc7',0);
       if(school&&s.rig)icon('🏫',(terrain?atTime(.67,.86,.91):.91)*w,ground-a*.8,2.4*a);
       if(/bus$/.test(terrain))icon('🚌',(bus?.881:atTime(.69,.865,.912))*w,ground-a*.4,a*(bus?2.31:2.57));
       if(/sky/.test(terrain)){
         box(0,0,w,ground,/dark/.test(terrain)?'#364367':'#92a3b1',0);
         for(let i=0;i<7;i++)disk(i*w/6,top+3+(i%3)*7,w*.13,'#ffffff46',13);
       }
       if(/wall/.test(terrain)){
         for(let i=0;i<4;i++)for(let j=0;j<=12;j++)box((j-(i%2)*.5)*w/12,ground-area*.1*(i+1),w/12-1,area*.1-1,'#cf8c6b',1);
       }else if(/stage/.test(terrain)){
         box(0,0,w,ground,'#fff0cc',0);
         for(let i=0;i<4;i++)for(let x of [0,w*.91])box(x+w*.022*i,0,w*.023,floor,i%2?'#c84151':'#e76858',3);
         const edge=w*atTime(.126,.378,.54);box(edge,floor-4,w-edge,h-floor+4,'#a46039',2);
         line([[edge,floor-2],[w,floor-2]],'#eeac66',4);
       }else if(/beach|river|sand/.test(terrain)||visible('place')&&/\bport\b/i.test(s.place)){
         box(0,ground-area*.3,w,area*.32,'#7ccbdd',0);
         for(let i=0;i<12;i++)disk(w*i/11+Math.sin(r*TAU)*3,ground,20,'#fcfcf5',3);
         box(0,ground+4,w,h-ground,/river/.test(terrain)?'#bcd78f':'#f6d695',0);
       }else if(slope){
         g.beginPath();g.moveTo(0,level(0));g.lineTo(w,floor);g.lineTo(w,h);g.lineTo(0,h);g.fillStyle='#9ccb6d';g.fill();
         line([[0,level(0)],[w,floor]],'#79af65',4);
       }else if(/path|grass/.test(terrain)){
         box(0,ground,w,h-ground,'#aed687',0);
         if(/path/.test(terrain))box(0,floor-6,w,12,'#eabe84',0);
         else for(let i=0;i<16;i++)line([[w*i/15-3,ground],[w*i/15,ground+6],[w*i/15+2,ground-2]],'#83ae65',2);
       }
     }else if(s.rig){
       disk(w*.5,mid,w*.32,'#ffffff69',area*.67);
       box(0,floor-area*.08,w,h-floor+area*.08,s.future?'#e1ddf6':'#f8dfb5',0);
     }
     if(s.future)box(2,2,w-4,bottom-3,null,13,'#977eda',1.6,[5,5]);
     if(s.past){line([[4,top],[4,floor]],'#bb7736',3)}
   }
   // One short pointer joins the actor to the period. It is not a second rail.
   function placeInTime(x){
     if(s.form==='imp'||!visible('subj'))return;
     const y=baseFloor+1;
     g.save();g.beginPath();g.moveTo(x-13*u,y);g.lineTo(x+13*u,y);
     g.lineTo(anchor+4,bottom+2);g.lineTo(anchor-4,bottom+2);g.closePath();
     g.fillStyle=inkT+'25';g.fill();g.restore();
     if(opts.hasTimeBar){
       line([[anchor-9,bottom+1],[anchor,bottom+4],[anchor+9,bottom+1]],inkT,2.6);
     }
   }
   function time(){
     const bottom=h-Math.max(16,18*u);
     const now=w*.5,base=bottom+(h-bottom)*.5,x=anchor;
     box(0,bottom,w,h-bottom,'#fffffff0',0);
     line([[w*.07,base],[w*.93,base]],'#bdcbd1',1.5);
     if(s.future)line([[now,base],[x,base]],inkT,2,[3,4]);
     if(s.perfect)arrow(x-.138*w,base,x,base,inkT,2);
     if(s.progressive)box(x-.064*w,base-4,w*.128,8,inkT+'66',4);
     if(s.tense==='pres'&&!s.state&&!s.modal&&!s.neg)for(const off of [-.24,-.12,.12,.24])disk(x+w*off,base,2.1,inkT+'9e');
     line([[now,base-6],[now,base+6]],ink,1.3);
     disk(x,base,4.4,inkT);disk(x,base,2,white);
     if(s.past||s.future)label('今',now+12,base,9,ink,16);
     if(s.progressive)disk(x-.058*w+.116*w*r,base,3.4,inkT);
     if(s.perfect)disk(x-.138*w,base,3,inkT);
     if(s.neg||s.question)label(s.neg?'×':'?',w*.955,base,13,s.neg?red:inkT,15);
   }
   function space(x,y,d,what,p){
     if(opts.core?.('mid',coreWord(what,focus==='sobj'?s.sobj:s.place),focus==='sobj'?s.sobj:s.place,x,y,d*1.15))return;
     relation(g,what,x,y,d,p);
   }
   function members(names,x,y,radius){
     const n=names.length;
     if(n===0)return;
     const rad=radius*(n>1?.72:1);
     names.forEach((who,i)=>{
       let a=x+(i-(n-1)*.5)*rad*1.85;
       disk(a,y,rad+2,white);avatar(who,a,y,rad*.88,false,s.wardrobe?.[names===s.receivers?'iobj':names===s.locationCast?'place':names===s.relatedCast?'related':'against']?.[i]);
       if(who==='i')pill('I',a,y+rad,people.i,19,true,10);
     });
   }
   function animateActors(){
     const many=s.cast.length>1,verb=visible('verb')?s.verb:'idle',running=['walk','run'].includes(verb);
     const giving=verb==='give',kicking=verb==='kick',holding=verb==='hold',need=giving||holding||kicking;
     const openItem=visible('obj')&&!s.pending,them=visible('iobj')&&!!s.other;
     const layout=layoutFor(opts.source||s,'actors',w,top,area,position,full,tall,verb,visible('place'),()=>{
       const origin=s.who==='they'&&(!giving||s.other!=='i');
       // Keep the feet over the selected period. Leave room ahead for the
       // recipient, the striking leg and the flight of a ball.
       const span=many?(kicking?203:169):0;
       const marker=origin?Math.min(42,w*.115):0;
       const pad=marker+4;
       const half=span/2;
       const direction=visible('place')&&s.preposition==='from'?-1:1;
       // Allow for the ponytail on whichever side of the group she stands.
       const hair=/^she/.test(s.cast[many?1:0]);
       const back=hair?145:kicking?112:running?87:80;
       const lead=giving?184+(/^she/.test(s.other)?137:77):kicking?194:running?119:holding?118:84;
       // Keep the destination beyond the front foot for the entire stride.
       const end=bus?w*.783:w;
       const room=end-pad-6;
       const aim=giving?atTime(.2,.434,.58):kicking?atTime(.2,.47,.635):
         running?atTime(.245,.5,.765):holding?atTime(.2,.5,.735):anchor/w;
       const closeUp=many?(giving?562:kicking?573:running?561:454):(giving?404:kicking?429:running?376:294);
       const maxZoom=full?w/closeUp:w/(many?giving?710:kicking?755:running?790:590:giving?516:kicking?614:running?523:435);
       const before=(direction===-1&&running?lead:back)+half;
       const after=(direction===-1&&running?back:lead)+half;
       const zoom=Math.min((area-3)*(slope?.67:1)/329,maxZoom,
         room/(before+after+(running?112:full&&kicking?60:0)),
         full?Infinity:Math.min((w-5-w*aim)/after,Math.max(w*.17,w*aim-pad)/before*(many?1.14:1.07)));
       if(zoom<=0)return {zoom};
       const teamSpace=span*zoom;
       const left=pad+before*zoom,right=end-5-after*zoom;
       // Anchor the END of a walk/run. The future preview only takes the
       // opening stride, so give it a short lead-in on the future side.
       const stride=running?Math.min(w*.143,(right-left)*.49):0;
       const group=fit(w*aim,left+(direction>0?stride:0),right-(direction<0?stride:0));
       const travel=running?Math.min(w*.246,direction>0?group-left:right-group):0;
       const base=group+teamSpace/2;
       const center=giving?base+92*zoom:group;
       const cycles=running?Math.max(1,Math.round(travel/zoom/(verb==='walk'?296:472))):1;
       return {origin,marker,direction,zoom,teamSpace,group,travel,base,center,cycles};
     });
     const {origin,marker,direction,zoom,teamSpace,group,travel,base,center,cycles}=layout;
     if(zoom<=0)return;
     if(verb==='idle'&&s.verb==='idle'){
       const side=base>w*.6?-1:1;
       arrow(base+side*zoom*88,mid,base+side*zoom*140,mid,'#317ea8',2,true);
       mark('verb',base+side*zoom*118,mid,w*.14,area*.45);
     }
     // Only the preview moves in the future. The initial, unfulfilled position survives.
     const displayPhase=neg?0:kicking&&s.pending?.345*ease(r):giving&&(!them||s.pending)?.46*ease(r):s.progressive?(.09+.68*r):future?(kicking?.315:running?.165:giving?.11:.21)*ease(r):r;
     // For one shared ball a partner passes before the main contact. Neither leg moves the
     // ball in advance. For subject-only changes the timeline keeps the active phase.
     const pairKick=many&&kicking&&s.item==='ball'&&!s.pending&&!neg&&!future;
     const phase=pairKick?clamp((displayPhase-.4)/.6):displayPhase;
     const passTime=clamp(displayPhase/.46);
     const x=running?base-direction*travel*(1-phase)*(future?.23:1):base;

     const actorX=x-teamSpace;
     placeInTime(x-teamSpace/2);
     if(visible('place')&&s.preposition==='in'){
       const rad=Math.min(w*.485,(w*.38+effect*w*.1));
       box(w*.5-rad,top-1,rad*2,bottom-top-1,'#60bb780a',15,focus==='place'?teal:'#498b6c85',focus==='place'?2.5:1.3,[5,3]);
     }
     if(running&&visible('manner')&&s.rate>1&&!neg&&phase>0&&phase<1){
       const back=actorX-direction*43*zoom;
       for(let i=0;i<3;i++){
         const yy=level(actorX)-(115+22*i)*zoom;
         const trail=fit(back-direction*(26+(i===1?28:12)*Math.sin(phase*PI))*zoom,5,w-5);
         line([[trail,yy],[back,yy]],'#de9144',1.85);
       }
     }
     if(running&&(focus==='verb'||forecast)){
       const here=x+direction*65*zoom;
       arrow(here,mid,fit(here+direction*Math.min(48*zoom,w*.13),marker+4,w-4),mid,inkT,2.7,forecast);
     }
     if(origin&&visible('subj')){
       const a=marker*.6,y=top+area*.52;
       disk(a,y,marker*.38,'#ffffffdd');avatar('i',a,y,marker*.31);
       label('I',a,y+marker*.5,11,people.i,marker);
       line([[marker+2,top+area*.2],[marker+2,floor]],'#8095a7',1.5,[3,4]);
     }
     function pose(name,time,other=false){return rig.pose(name,time,shapes.has(s.item)?s.item:'box',other)}
     function actor(person,where,py,sz,action,ph,dir,second=false){
       return {person,where,py,sz,dir,pose:pose(action,ph,second),
         outfit:second?s.wardrobe?.iobj[0]:s.wardrobe?.subj[s.cast.indexOf(person)]};
     }
     const participants=[];
     if(visible('subj')||s.form==='imp'){
       if(many){
         const act=running||holding||pairKick?verb:'idle';
         participants.push(actor(s.cast[1],actorX,level(actorX)-3*zoom,zoom*(pairKick?1:.92),act,pairKick?passTime:running?(phase*cycles+.23)%1:phase,direction));
       }
       participants.push(actor(s.cast[0],x,level(x),zoom,verb,running?phase*cycles:phase,running?direction:1));
     }
     const px=center+92*zoom;
     if(giving&&them)participants.push(actor(s.other,px,floor,zoom,verb,phase,-1,true));
     const actors=participants.filter(p=>p.dir===1||running);
     const captionY=floor+Math.min((bottom-floor)*.54,full?21:Infinity);
     if(many&&actors.length){
       const lo=actorX-65*zoom,hi=x+66*zoom;
       const head=Math.max(top,floor-334*zoom);
       box(lo-1,head-1,hi-lo+2,Math.min(bottom,captionY+15)-head-1,'#ffffff2d',Math.min(21,area*.14),people[s.who]||blue,focus==='subj'?2.5:1.3);
     }
     if(running&&future){
       line([[x,floor],[fit(base+direction*travel*.5,marker+4,w-4),floor]],inkT,2,[4,4]);
     }
     function puppet(p,layer){
       g.save();g.translate(p.where,p.py);g.scale(p.dir*p.sz,p.sz);
       paintPerson(g,p.person,p.pose,layer,p.outfit);g.restore();
     }
     for(const p of participants){
       disk(p.where,p.py+1,65*p.sz,'#78512825',7*p.sz);
       if((p.dir>0||running)&&focus==='subj'||giving&&p.dir<0&&focus==='iobj'){
         disk(p.where,p.py-149*p.sz,84*p.sz,'#ffffff65',156*p.sz);
         disk(p.where,p.py,62*p.sz,people[p.person]||teal,3*p.sz);
       }
     }
     function propAt(ph,obj=pose(verb,ph).prop){
       return [(giving?center:x)+obj.x*zoom,floor+obj.y*zoom,obj.rot];
     }
     const objectSize=({apple:36,stone:38,pebble:28,can:45}[s.item]||54)*zoom;
     if(actors.length)mark('subj',x-teamSpace*.5,mid,teamSpace*.5+73*zoom,area*.48);
     if(giving&&them)mark('iobj',px,mid,66*zoom,area*.49);
     mark('verb',Math.min(w*.38,90),top*.5,68,18);
     if(kicking&&visible('verb')){
       // The ball never teleports before foot contact. Sample the same bouncing path as the pose.
       const route=visible('place')?s.preposition:'';
       const goal=/goal/.test(s.place)&&!!route;
       const curve=(pt,t,arc=Math.sin(Math.PI*t))=>{
         if(route==='over')pt[1]=floor-27*zoom-area*.69*arc;
         else if(route==='into')pt[1]=floor-27*zoom-area*.21*arc;
         else if(s.item==='stone'||s.item==='pebble')pt[1]=floor-25*zoom+(pt[1]-floor+25*zoom)*.36;
         else if(s.item==='can')pt[1]=floor-23*zoom+(pt[1]-floor+23*zoom)*.6;
         return pt;
       };
       if(!layout.flight){
         const points=[];
         const flight=rig.flight?.[shapes.has(s.item)?s.item:'box'];
         if(flight)for(const sample of flight)points.push(curve(propAt(null,sample),null,sample.arc));
         else for(let i=0;i<=34;i++)points.push(curve(propAt(.5+i/68),i/34));
         let maxX=w*.88,dist=Math.min(w*.34,Math.max(0,maxX-points[0][0]));
         let stretch=1+Math.max(0,dist/(points[34][0]-points[0][0])-1)*.96;
         const factor=route==='toward'?.54:route==='into'?.89:route==='across'?.94:route==='over'?.9:0;
         if(factor)stretch=(w*factor+(1-factor)*points[0][0]-points[0][0])/(points[34][0]-points[0][0]);
         else if(s.item==='stone'||s.item==='pebble')stretch*=.73;
         else if(s.item==='can')stretch*=.81;
         // Do not scale the contact point itself. Only shorten the flight when
         // a future action starts nearer the right edge.
         stretch=Math.min(stretch,(w-7-objectSize*.61-points[0][0])/Math.max(1,points[34][0]-points[0][0]));
         for(let i=0;i<points.length;i++)points[i][0]=points[0][0]+(points[i][0]-points[0][0])*stretch;
         layout.flight={points,stretch};
       }
       const {points,stretch}=layout.flight;
       if(goal){
         const netX=points[0][0]+.74*(w-points[0][0]);
         box(netX,floor-area*.5,w-netX-4,area*.51,'#fff8',2,'#24756c',2);
         for(let i=1;i<4;i++)line([[netX,floor-area*i/8],[w-4,floor-area*i/8]],'#24756c88',1);
         if(route==='toward')arrow(netX-17,floor-area*.28,netX-2,floor-area*.28,teal,1.6,true);
       }
       if(route==='over'){
         const wallX=points[0][0]+(w-points[0][0])*.6;
         box(wallX-6,floor-area*.38,12,area*.39,'#bb7859',2,'#8c533e',1);
       }
       if(route)mark('place',w*.81,mid,w*.2,area*.47);
       if(s.pending&&!neg)arrow(points[0][0]+12,floor-33*zoom,Math.min(w-15,points[0][0]+w*.22),floor-area*.35,gold,2.3,true);
       const end=points.at(-1);
       if(!neg){
         if(forecast||phase>.44||focus==='place')line(points,inkT+'7d',1.8,[3,4]);
         const length=Math.round(34*clamp((phase-.5)*2));
         if(length>0)line(points.slice(0,length+1),gold,2.5);
         if(s.preposition==='across'&&visible('place')){
           [points[0],end].forEach(([X],i)=>line([[X,floor-area*.31],[X,floor+2]],teal,2,[3,4]));
           arrow(points[0][0],floor+8,end[0],floor+8,teal,2.1);
         }
         if(future||phase>.91)disk(end[0],floor,objectSize*.6,inkT+'42',4);
         if(future){
           const tip=points[Math.round(r*34)];
           pulse(tip[0],tip[1],objectSize*.5,inkT);
         }
       }
       opts.height=phase<=.5?null:curve(propAt(phase),2*phase-1)[1];
       opts.track=phase<=.5?points[0][0]:points[0][0]+(propAt(phase)[0]-points[0][0])*stretch;
     }
     participants.forEach(p=>puppet(p,'back'));
     if(need){
       const showProp=giving&&!them?Math.min(phase,.47):phase;
       let [X,Y,a]=propAt(showProp);if(kicking){X=opts.track;Y=opts.height??Y}
       if(pairKick&&passTime<1){
         const pass=pose('kick',passTime).prop,first=pose('kick',0).prop,last=pose('kick',1).prop;
         const fraction=(pass.x-first.x)/(last.x-first.x);
         X=actorX+zoom*first.x+fraction*teamSpace;Y=floor+pass.y*zoom;a=pass.rot;
         if(fraction>0)line([[actorX+zoom*first.x,floor+3],[X,floor+3]],inkT,1.7,[2,4]);
       }
       if(kicking)disk(X,floor,objectSize*.48,'#60401a32',2.4);
       if((focus==='obj'||s.soccer)&&openItem)pulse(X,Y-(s.item==='flower'?zoom*24:0),objectSize*.72,teal);
       if(visible('obj')||s.pending)mark('obj',X,Y,objectSize*.67,objectSize*.67);
       if(openItem){
         const shape=s.art?.obj||(shapes.has(s.item)?s.item:art(s.obj,s.actors[1]));
         if(shape)icon(shape,X,Y,objectSize,a);
         else {disk(X,Y,objectSize*.55,white);label(s.obj,X,Y,11,ink,objectSize*1.5)}
         if(holding&&many)icon(shape,X-teamSpace-zoom*4,Y+zoom*6,objectSize*.92,a);
       }else{
         g.setLineDash([3,3]);pulse(X,Y,Math.max(objectSize*.48,7),inkT);g.setLineDash([]);
       }
       if(kicking&&Math.abs(phase-.51)<.077&&!neg){
         const burst=Math.sin(Math.PI*clamp((phase-.433)/.154));
         for(let a of [-2,-1.4,-.82])line([[X+objectSize*.58*Math.cos(a),Y+objectSize*.58*Math.sin(a)],[X+objectSize*(.6+burst*.45)*Math.cos(a),Y+objectSize*(.6+burst*.45)*Math.sin(a)]],gold,2.3);
       }
       if(giving&&!neg){
         const ax=center-42*zoom,ay=floor-83*zoom;
         arrow(ax,ay,center+42*zoom,ay,gold,2.4,!them||future);
         if(!them)pill('だれに？',Math.max(px+35*zoom,center+50),mid,ink,w*.25);
       }
       if(holding)arrow(X+46*zoom,Y-15*zoom,X+27*zoom,Y-4*zoom,teal,2);
     }
     participants.forEach(p=>puppet(p,'front'));
     const name=s.subj.replace(/^./,v=>v.toUpperCase());
     if(actors.length){
       const isSelf=s.who==='we'||s.who==='i';
       if(many&&isSelf)pill('I',x,Math.max(top+8,floor-307*zoom),people.i,23,true,10);
       const title=s.who==='we'?'We · 自分も':s.who==='they'?'They · 自分以外':name;
       const tagX=x-teamSpace*.5;
       const tagWidth=Math.min(w*.48,Math.max(w*.31,teamSpace+100));
       const left=giving&&them?Math.min(tagX,center-tagWidth*.5-2):tagX;
       pill(title,left,captionY,people[s.who]||blue,tagWidth,true);
     }
     if(giving&&them)pill(s.iobj,Math.max(px,center+Math.min(w*.18,s.iobj.length*4+9)),captionY,people[s.other]||teal,w*.34,focus==='iobj');
     if(visible('place')&&s.place&&focus==='place'&&!['at','here','there','home','across','in','over','into','toward'].includes(s.preposition)){
       const xx=s.preposition==='from'?w*.15:w*.83;
       disk(xx,top+area*.31,Math.min(33,area*.38),'#ffffffef');
       space(xx,top+area*.31,Math.min(54,area*.63),s.preposition,effect);
     }
   }
   let middlePin=0;
   function diagram(){
     const flip=s.passive;
     const layout=layoutFor(opts.source||s,'diagram',w,top,area,position,full,tall,null,null,()=>{
       // On portrait screens give the central action a row of its own.
       // Preserve speaker / receiver order and past–present–future offsets.
       const roomy=!s.layout&&!s.emerge&&s.form!=='exist'&&
         !(s.cast.length&&!s.art?.subj&&s.state&&!s.place&&!s.iobj&&!flip)&&
         !!(s.obj||s.iobj||s.place)&&s.degree!=='more'&&s.degree!=='as'&&s.degree!=='most',raised=tall&&roomy;
       const pair=tall&&!raised&&!s.obj&&!s.place&&!s.iobj&&!s.layout&&!s.emerge;
       const a=pair&&!flip?w*atTime(.204,.24,.287):raised?w*(flip?atTime(.68,.754,.8):atTime(.2,.246,.32)):flip?w*atTime(.58,.71,.84):w*atTime(.16,.29,.42);
       const b=raised?w*(flip?atTime(.18,.235,.28):atTime(.72,.765,.82)):flip?w*atTime(.14,.17,.22):w*atTime(.78,.83,.86);
       const m=(a+b)/2;
       const cy=raised?top+area*.27:mid+area*.03;
       const row=raised?top+area*.736:cy;
       const d=raised?Math.min(w*.58,area*.48):Math.min(w*.245,area*.92);
       const size=raised?Math.min(w*.223,area*.246):tall?Math.min(w*.212,area*.36):Math.min(47,d*.62);
       return {roomy,raised,pair,a,b,m,cy,row,d,size};
     });
     const {roomy,raised,pair,a,b,m,cy,row,d,size}=layout;
     const hasVerb=visible('verb')||s.form==='exist';
     if(short&&s.place&&visible('place')&&!s.state)middlePin=m;
     const kind=s.type.path,ac=inkT;
     const p=neg?0:future?.42*flow:flow;
     const subj=flip?!!s.subj&&visible('by'):visible('subj');
     const obj=flip?visible('subj'):visible('obj')&&visible('state')&&visible('thing');
     const focusS=focus===(flip?'by':'subj'),focusO=focus===(flip?'subj':'obj')||focus==='state'||focus==='thing';
     // Use the same joint rig for both sides of a meaning diagram. The
     // receiving character faces the action instead of looking offscreen.
     function figures(names,x,y,v,toRight,acting,slot){
       const setting=peopleSetting(g,s[slot],x,y,v);
       if(setting){y+=v*.224;v*=.75}
       const n=names.length,k=Math.min(area*.92,v*(n>1?1.8:2.09))/332;
       const gesture=acting&&hasVerb&&!neg&&!s.state&&s.type.move;
       for(let i=n-1;i>=0;i--){
         const name=names[i],cx=x+(i-(n-1)/2)*k*147;
         const outfit=actorSetting(setting,i,s.wardrobe?.[slot]?.[i]);
         const sizeRatio=outfit?.size||1;
         const pose=gesture?rig.motion(s.type,p,s.expression):rig.pose('idle',p,'book');
         const resting=gesture&&/^(?:lie|sleep|faint)$/.test(s.type.move);
         if(gesture&&/\b(grass|beach|sand|ground|floor|mat|rock|bench|sofa|bed|log|steps?|stairs|rug)\b/.test(s.place))pose.chair=false;
         if(resting){
           const t=s.type.move==='sleep'?1:ease(p*1.45);
           const z=k*sizeRatio*(1-.32*t), angle=-t*1.45;
           g.save();g.translate(cx,y+21*k*t);g.scale(toRight?z:-z,z);
           g.rotate(angle);g.translate(0,148-12*t);
           for(const layer of ['back','front'])paintPerson(g,name,pose,layer,outfit);
           g.restore();continue;
         }
         const base=y+k*154;
         disk(cx,base+1,k*58,'#57341724',k*8);
         g.save();g.translate(cx,base);g.scale((toRight?k:-k)*sizeRatio,k*sizeRatio);
         if(pose.chair){
           box(-43,-179,13,100,'#a86138');box(-43,-77,79,13,'#cc874a');
           for(const x of [-36,26])box(x,-72,10,72,'#a86138');
         }
         for(const layer of ['back','front'])paintPerson(g,name,pose,layer,outfit);
         if(/\bpirates?\b/i.test(s[slot]))pirateHat(g,pose,outfit);
         g.restore();
         if(n>1&&name==='i')pill('I',cx-27*k,y+75*k,people.i,20,true,10);
       }
     }
     const compactTag=Math.min(w*.298,Math.abs(b-a)*.48);
     function node(x,text,entity,cast,active,color,y=cy,scale=1,role='obj',inner='',inR=0){
       const bare=!!inner;if(bare)text=inner;
       const slot=role==='by'?'subj':flip&&role==='subj'||role==='thing'||role==='state'?'obj':role;
       const custom=s.art?.[slot];
       if(custom&&!s.wardrobe?.[slot]?.[0])cast=null;
       // A tall finished scene has more room than the short swipe preview.
       // Leave space for the ponytail, the other person and the action sign.
       const boost=cast?.length===1?Math.min(1.72,(Math.min(x,w-x)-3)/(size*.9),w*.22/size):1;
       const edge=Math.min(x,w-x)-5;
       const reach=cast?.length?(cast.length>1?1.03:.9):.75;
       const radius=cast?.length?Math.min(y-top,floor-y)/1.12:area*.52;
       const v=bare?inR*(cast?.length?.8:1.28):tall?Math.min(edge/reach,radius,size*scale*(cast?.length===1?1.32:1.13))
                    :size*scale*Math.max(1,Math.min(boost,area/(size*2.5)));
       mark(role,x,y,v*.81,v*(cast?.length?1.07:.81));
       const actor=role==='by'||!flip&&role==='subj';
       if(cast?.length&&s.art?.[slot]&&/^(?:nobody|no one) in /i.test(text)){
         peopleSetting(g,text,x,y,v);
         icon(s.art[slot],x,y+v*.2,v);
       }else if(cast?.length){
         if(active||cast.length>1)box(x-v*.82,y-v*1.02,v*1.64,v*2.02,'#ffffff60',13,color+(active?'bc':'55'),active?2.2:1.35);
         figures(cast,x,y,v,actor?!flip:flip,actor,slot);
       }else{
         disk(x,y,v*.7,active?'#ffffff':'#ffffffb0');
         if(active)pulse(x,y,v*.72,color);
         // A noun modifier describes the head. It must not replace it (a book
         // on the table still shows the book, with the table in the callout).
         const head=s.attached?.post&&s.attached.role===role&&text.endsWith(s.attached.en)
           ?text.slice(0,-s.attached.en.length).trim():text;
         const key=/^(it|this|that|these|those)$/i.test(text)?'':role==='state'?stateArt(head,entity):art(head,entity);
         const amount=quantity(text);
         if(!s.attached?.post&&role!=='state'&&objectSetting(g,head,x,y,v,icon,p)){}
         else if(amount&&!custom&&key&&amount<=4&&amount>=2&&!nounDetail(head)){
           for(let i=0;i<amount;i++){
             const half=v*(amount===2?.32:.27),row=i>>1;
             icon(key,x+((i%2?1:-1)*(amount===3&&i===2?0:half)),y+(amount===2?0:row?half:-half),half*1.8);
           }
         }
         else if(custom)icon(custom,x,y,v);
         else if(text==='?'||/^(what|who|where|when|which|whose|how|why)$/i.test(text))drawMark(g,'ask',x,y,v*.9,p);
         else if(/^(?:here|there)$/i.test(text))drawMark(g,'anchor',x,y,v*(/^here$/i.test(text)?1:.56),p);
         else if(key){
           if(nounDetail(head)&&!s.nominal?.[slot]){
             drawNounDetail(g,nounDetail(head),x,y,v);
           }else if(key==='flower')icon(key,x,y+v*.35,v*.58);
           else icon(key,x,y,v*.94);
         }else if(/^(it|this|that|these|those)$/i.test(text)){
           // Deictic reference: one or more focal points near or far.
           const far=/^th(a|os)/i.test(text),side=/^(these|those)$/i.test(text)?[-1,1]:[0];
           for(const i of side)disk(x+i*v*.19,y+v*(far?-.25:.18),v*(far?.12:.16),teal);
           if(!/^it$/i.test(text))arrow(x-v*.4,y+v*.46,x-v*.16,y+v*(far?-.06:.27),gold);
         }else{
           const detail=entity?.ja||text;
           const lineW=Math.min(w*.138,x-3,w-x-3);
           box(x-lineW,y-12,2*lineW,24,white,10,color+'4d');
           label(detail,x,y,captionSize,color,2*lineW-6);
         }
       }
       const num=quantity(text);
       if(!bare&&num&&(custom||cast?.length||num>4||nounDetail(text)))pill(String(num),x+v*.49,y-v*.52,color,32,true,11);
       if(!bare)pill(text,x,floor+8,color,compactTag,active);
     }
     // 物・店・町などが主語の have は「手に持つ」ではなく「中にある・付いている」。
     // 主語の絵の中から点線の丸が開き、その中に目的語が見える。
     const heldInside=full&&area>64&&roomy&&!flip&&!neg&&s.word==='have'&&s.type.possession&&!s.type.scene&&!s.cast.length&&!/\bfamil(?:y|ies)\b/i.test(s.subj)&&!!s.obj&&!s.iobj&&!s.state;
     if(heldInside&&subj){
       if(!layout.inside){
         const A=Math.min(w*.44,area*.60),ax=w*atTime(.266,.292,.32),ay=top+area*.645;
         const R=Math.min(w*.212,area*.30),bx=w*.755,by=top+Math.max(R+4,area*.33)+(s.question||s.modal?Math.min(16,area*.06):0);
         const rx=ax+A*.17,ry=ay-A*.10,r=A*.125;
         const angle=Math.atan2(by-ry,bx-rx)+Math.PI/2;
         layout.inside={A,ax,ay,R,bx,by,rx,ry,r,dx:Math.cos(angle),dy:Math.sin(angle)};
       }
       const {A,ax,ay,R,bx,by,rx,ry,r,dx,dy}=layout.inside;
       const open=!hasVerb?0:opts.sequence?(focus==='verb'?ease(effect):1):ease(p*1.9);
       const fill=!obj?0:opts.sequence?(focus==='obj'?ease(effect):1):ease(p*2-.95);
       placeInTime(ax);
       disk(ax,ay+A*.5,A*.42,'#79472118',A*.045);
       inScene(g,{signature:s.subj},()=>node(ax,'',s.actors[0],s.cast,false,people[s.who]||blue,ay,1,'subj',s.subj,A/(1.28*.94)*(quantity(s.subj)>=2&&quantity(s.subj)<=4?.8:1)));
       pill(s.subj.replace(/^./,z=>z.toUpperCase()),Math.max(ax,w*.235),floor+8,people[s.who]||blue,w*.44,focusS);
       if(hasVerb){
         const cx=rx+(bx-rx)*open,cyy=ry+(by-ry)*open,cr=r+(R-r)*open;
         g.save();g.globalAlpha*=.34*open;g.beginPath();
         g.moveTo(rx+r*dx,ry+r*dy);g.lineTo(cx+cr*dx,cyy+cr*dy);
         g.lineTo(cx-cr*dx,cyy-cr*dy);g.lineTo(rx-r*dx,ry-r*dy);
         g.closePath();g.fillStyle='#58b3a0';g.fill();g.restore();
         disk(rx,ry,r,'#ffffff66');g.save();g.setLineDash([5,4]);g.beginPath();g.arc(rx,ry,r,0,7);g.strokeStyle=teal;g.lineWidth=2.4;g.stroke();g.restore();
         disk(cx,cyy,cr,white);
         if(fill>0){
           g.save();g.globalAlpha*=fill;
           const z=.55+.45*fill;g.save();g.translate(bx,by);g.scale(z,z);g.translate(-bx,-by);
           g.beginPath();g.arc(bx,by,R-1,0,7);g.clip();
           let t=s.actors[1],others=t?.p?labParts.cast('p:'+t.id,t):s.wardrobe?.objectPeople||[];
           inScene(g,s,()=>{if(/\b(?:lake|river|pond)s?$/i.test(s.obj))icon('🌊',bx,by,R*1.42);else node(bx,'',t,others,false,teal,by,1,'obj',s.obj,R);});
           g.restore();g.restore();
           pill(s.obj,w*.745,floor+8,teal,w*.46,focusO);
         }
         g.save();if(fill<.5)g.setLineDash([8,6]);g.beginPath();g.arc(cx,cyy,cr,0,7);g.strokeStyle=teal;g.lineWidth=3;g.stroke();g.restore();
         const n=quantity(s.obj);if(n>4&&fill>.6)pill(String(n),bx+R*.72,by-R*.72,teal,32,true,11);
         mark('verb',(rx+cx)/2,(ry+cyy)/2,A*.3,A*.3);mark('obj',bx,by,R,R);
         const tell=s.gloss||'ある';
         if(!opts.bilingual)pill(tell,bx,Math.min(floor-14,by+R+17),inkT,w*.4,true,Math.max(12,captionSize));
       }
       return;
     }
     if(tall&&opts.sequence&&subj&&!hasVerb&&!flip&&s.subj){
       const x=w*atTime(.32,.5,.68);
       placeInTime(x);
       node(x,s.subj,s.actors[0],s.cast,focusS,people[s.who]||blue,mid,2.1,'subj');
       return;
     }
     // An appearing subject and the event are a single image.
     if(s.emerge&&subj&&hasVerb&&!neg&&!flip){
       const setting=visible('place')&&s.place,x=setting?(a+m)/2:w*atTime(.27,.5,.71);
       const v=tall?Math.min(w*(setting?.49:.78),area*.93,Math.min(x,w-x)*1.92):Math.min(w*.33,area*.95);
       placeInTime(x);
       icon(s.emerge,x,cy,v);
       mark('subj',x,cy,v*.4,v*.4);
       mark('subj',a,floor+8,compactTag/2,12);
       mark('verb',m,floor+8,compactTag/2,12);
       pill(s.subj,a,floor+8,blue,compactTag,focusS);
       pill(s.cue||s.type.cue||s.displayVerb,m,floor+8,inkT,Math.min(w*.32,Math.abs(b-a)-compactTag-5),true);
       if(setting)node(b,s.place,s.location,s.locationCast,focus==='place',teal,cy,1,'place');
       return;
     }
     if(s.layout&&subj&&obj&&hasVerb&&!neg&&!flip){
       const v=full?Math.min(w*(.88-.24*Math.abs(position)),area*.93):Math.min(w*.47,area*.98);
       const x=fit(w*atTime(.26,.5,.74),v*.5+2,w-v*.5-2);
       placeInTime(x);
       icon(s.layout,x,cy,v);
       mark('subj',w*.24,floor+8,w*.225,14);
       mark('subj',x,cy,v*.43,v*.43);
       mark('verb',x,cy+v*.42,v*.4,10);
       mark(s.state?'state':'obj',w*.73,floor+8,w*.235,14);
       pill(s.subj,w*.24,floor+8,blue,w*.46,focusS);
       pill(s.obj,w*.73,floor+8,teal,w*.47,focusO);
       return;
     }
     if(s.form==='exist'){
       const m=w*atTime(.33,.5,.67),expand=.64+.36*p;
       box(m-w*.31*expand,top+1,w*.62*expand,bottom-top-4,'#d8f1db99',15,teal,2);
       if(visible('thing'))node(m,s.obj,s.actors[1],labParts.cast(s.actors[1]?.p?'p:'+s.actors[1].id:'',s.actors[1]),true,teal,cy,.65+.35*p,'thing');
       return;
     }
     if(subj&&s.cast.length&&!s.art?.subj&&!flip&&!s.place&&!s.iobj&&s.state){
       const x=w*atTime(.2,.5,.69),y=cy;
       placeInTime(x);
       node(x,s.who==='we'?'We · 自分も':s.who==='they'?'They · 自分以外':s.subj,s.actors[0],s.cast,focusS,people[s.who]||blue,y,1,'subj');
       if(hasVerb){
         const target=obj&&s.obj||'?';
         const emoji=/^(who|what|whose)$/i.test(target)?'❓':obj&&(s.art?.obj||stateArt(target,s.actors[1]))||{sleep:'💤',laugh:'😆',smile:'🙂',cry:'😢',think:'💭',rest:'💤',wait:'⏳',jump:'↟',swim:'🏊',happy:'😊',sad:'😢',hungry:'🍽',busy:'⏰',fine:'🙂',tired:'😴'}[target.toLowerCase()];
         const tx=fit(x+(position>.1?-1:1)*size*1.58,w*.15,w*.85),ty=cy-size*(.15+.3*p);
         mark(s.state?'state':'verb',tx,ty,size*.8,size*.7);
         if(!neg)pulse(x,y,size*(.75+.3*p),teal);
         if(emoji)icon(emoji,tx,ty,size*.89);
         else pill(target,tx,ty,teal,w*.3,true);
         if(emoji&&s.state)pill(target,tx,floor+8,teal,w*.29,focusO);
       }
       return;
     }
     // Only reveal the pets at the object step, and the roof at the
     // location step. They belong with the owner, not in a second box.
     if(s.word==='have'&&s.type.possession&&subj&&hasVerb&&obj&&!neg&&!flip&&s.cast.length===1&&
        /^(?:(?:a|one|two|my|his|her|their|friendly|little|small|pet) )*(?:dogs?|cats?)$/i.test(s.obj)){
       const home=visible('place')&&/\b(?:house|home)$/i.test(s.place);
       const count=quantity(s.obj)||(/s$/.test(s.obj)?2:1);
       const x=w*atTime(.217,.266,.318), z=Math.min(w*.00187,area*.00194);
       const y=top+area*.86, step=Math.min(area*.37,w*(count===1?.33:.245));
       const phase=opts.sequence&&focus==='obj'?ease(effect):opts.sequence?1:p;
       const mat=w*.666;
       placeInTime(x);
       if(home){
         const k=opts.sequence&&focus==='place'?ease(effect):opts.sequence?1:p;
         g.save();g.globalAlpha*=k;
         box(w*.08,top+area*.297,w*.84,area*.61,'#feedcf',6);
         box(w*.715,top+area*.075,w*.07,area*.154,'#c6764e',3);
         line([[w*.06,top+area*.31],[w*.5,top+area*.05],[w*.94,top+area*.31]],'#be5b37',Math.max(5,z*26));
         const d=Math.min(w*.138,area*.18);
         box(w*.642-d/2,top+area*.338,d,d,'#98ccdf',3,'#b47a42',2);
         line([[w*.642,top+area*.338],[w*.642,top+area*.338+d]],white,2);
         line([[w*.642-d/2,top+area*.338+d/2],[w*.642+d/2,top+area*.338+d/2]],white,2);
         g.restore();mark('place',w*.5,top+area*.15,w*.37,area*.17);
       }
       disk(w*.5,y,w*.44,'#bedfc4',area*.08);
       figures(s.cast,x,y-z*154,z*332/2.09,true,true,'subj');
       mark('subj',x,y-z*150,z*96,z*146);
       const animal=art(/dogs?$/i.test(s.obj)?'dog':'cat');
       for(let i=0;i<count;i++){
         const u=clamp((phase-.15*i)*1.22),dy=step*.088*Math.abs(Math.sin(u*PI*2));
         const cx=mat+(i-(count-1)/2)*step*.91+step*.27*(1-u),cy=y-step*.455-dy;
         disk(cx,y,step*.38,'#417e693e',step*.056);
         g.save();g.translate(cx,cy);g.scale(-1,1);icon(animal,0,0,step);g.restore();
         mark('obj',cx,cy,step*.46,step*.48);
       }
       const hx=(x+mat)*.5,hy=y-z*212;
       drawMark(g,'heart',hx,hy,Math.min(w*.078,area*.128)*(.55+.45*phase),phase);
       mark('verb',hx,hy,w*.067,area*.1);
       if(!opts.bilingual){
         pill(s.subj,x,floor+8,blue,w*.32,focusS);
         pill(s.obj,mat,floor+8,teal,w*.45,focusO);
       }
       return;
     }
     let v=kind==='keep'&&s.type.icon==='box'||kind==='inside'&&s.type.icon==='box';
     if((v||s.state)&&hasVerb&&!neg&&obj){
       const span=w*(.29+.61*p);
       box(flip?w*.95-span:w*.05,top+1,span,bottom-top-2,'#d4efe560',14,teal,1.65,s.future?[4,3]:[]);
     }
     const eventSize=middlePin?Math.min(d*.93,area-18):pair?Math.min(w*.503,area*.85):d*.93;
     const eventX=pair?w*(flip?.31:atTime(.648,.69,.733)):m;
     mark('verb',eventX,cy,pair?eventSize*.5:d*.49,raised?d*.52:area*.46);
     const lo=m-d*.51,hi=m+d*.51;
     // Selecting the setting must not turn a transitive verb into a
     // diagram about its object (read a book in the park).
     const spatial=focus==='place'&&s.place&&!s.obj&&!s.iobj&&s.word==='be';
     const path=spatial||focus==='sobj'&&s.sobj&&!s.prepGloss?'space':kind,iconName=s.type.icon;
     if(hasVerb){
       const dir=flip?-1:1,L=flip?hi:lo,R=flip?lo:hi;
       const y=cy+d*.27;
       const y1=cy-d*.15;
       const sz=d*.41;
       function dot(x,y,sc=1,col=gold){disk(x,y,Math.max(2,sz*.19*sc),col)}
       const sign=iconName==='chat'&&s.word==='show'?'show':iconName;
       const symbol=glyphs[iconName];
       const core=(x,y,size)=>drawMark(g,sign,x,y,size,p)||(symbol?icon(symbol,x,y,size):false);
       const early=opts.sequence&&((s.obj&&!obj)||(s.place&&!visible('place'))||(s.iobj&&!visible('iobj')));
       const event=early&&s.type.scene?{...s.type,scene:null}:s.type;
       const hold=s.word==='have'&&((early&&/^(?:have|contain)$/.test(event.move))||(event.possession&&!event.scene));
       const apply=s.word==='apply'&&/\bfor\b/i.test(s.displayVerb);
       const targetArt=obj&&s.obj&&(s.art?.obj||art(s.obj,s.actors[1]));
       const preview=targetArt?(a,b,v)=>icon(targetArt,a,b,v*.9):null;
       const simple=!!(hold&&preview&&concept(g,"have",eventX,cy,eventSize,p,preview))||!!(s.state&&obj&&raised&&!s.degree&&!event.scene&&!spatial&&concept(g,s.tokens.find(a=>a.role==='state')?.en,eventX,cy,eventSize,p))||!s.state&&path!=='space'&&!apply&&!hold&&(!event.scene||early)&&
         !/^(?:take|give|put|have|be|get|turn|lead|make|pick)$/.test(s.word)&&
         concept(g,s.word,eventX,cy,Math.min(eventSize*1.18,raised?w*.65:pair?w*.52:w*.29),neg?0:opts.sequence&&focus==='verb'?effect:p,preview);
       const drawn=simple|| (apply?(application(g,eventX,cy,eventSize,p),true):hold?drawMark(g,s.cast.length?'have':'include',eventX,cy+(middlePin?8:0),eventSize*.83,p)
         :path!=='space'&&(!s.state||event.scene)&&drawEvent(g,event,eventX,cy+(middlePin?8:0),Math.max(8,eventSize),p,flip));
       if(!drawn&&!['space','hide','lost','find','grow','shrink','change','build','appear','wish','inside','keep','repeat','orbit','split','open','close'].includes(path))core(m,y1,sz);
       if(!drawn)switch(path){
        case 'space':space(m,cy,d,focus==='sobj'?s.sobjPrep:s.preposition,opts.sequence?flow:effect);break;
        case 'hide':case 'lost':case 'find':case 'appear':{
          const z=['find','appear'].includes(path)?p:1-p;
          disk(m,cy,d*.38,'#fff9ec');g.save();g.globalAlpha=.15+.85*z;core(m,cy,sz);g.restore();
          if(z<.93)line([[lo+.2*d,cy+.26*d],[hi-.2*d,cy-.26*d]],ac,3);
          else pulse(m,cy,d*.36,ac);break;
        }
        case 'wish':{
          disk(m-d*.42,cy+d*.22,d*.05,white);disk(m-d*.26,cy+d*.11,d*.09,white);
          disk(m+.06*d,cy-.08*d,d*(.26+.14*p),white,d*.31);core(m+.06*d,cy-.08*d,sz*(.67+.38*p));break;
        }
        case 'keep':case 'inside':{
          const xd=m+(path==='inside'?(1-p)*d*.43:0);
          if(path==='keep'&&!v&&!s.state&&!neg){
            const centre=L+(m-L)*p;
            line([[L,cy],[centre,cy]],ac,2.5);
            dot(centre,cy,.75,ac);
          }
          const radius=d*(path==='keep'?.23+.13*p:.36);
          box(m-radius,cy-radius,2*radius,2*radius,'#ffffffb0',11,ac,2);
          if(iconName==='state'||iconName==='link')label(iconName==='link'?'∞':'＝',m,cy,sz,teal);
          else if(symbol&&!v)core(xd,cy,sz);
          else{dot(xd,cy,1.35);arrow(m+d*.56,cy,m+d*.3,cy,teal,2)}
          if(path==='keep')line([[lo,cy],[m-d*.36,cy]],ac,2);break;
        }
        case 'change':case 'grow':case 'shrink':case 'build':{
          const rev=path==='shrink';
          const s1=path==='change'?1:.4+.9*(rev?1-p:p);
          if(symbol||iconName==='blocks')core(m,y1,sz*s1);
          else{const rr=d*.35*s1;box(m-rr/2,y1-rr/2,rr,rr,p>.55?teal:gold,Math.max(1,rr*(1-p)/2))}
          arrow(L,y,R,y,ac,2.2);dot(L+(R-L)*p,y,.8);break;
        }
        case 'split':case 'open':case 'close':{
          const progress=path==='close'?1-p:p;
          for(const v of [-1,1]){
            box(m+v*d*(.13+.23*progress)-.12*d,cy-.28*d,.24*d,.56*d,v<0?'#5a96c1':'#f6a749',3);
            if(progress>.6)arrow(m,cy,m+v*d*.2,cy,ac,1.8);
          }break;
        }
        case 'wave': {
          const points=Array.from({length:37},(_,i)=>[lo+i*d/36,y-Math.sin(i/36*TAU*1.4)*.095*d]);
          line(points,ac,2);dot(...points[Math.round(p*36)]);break;
        }
        case 'repeat':case 'orbit':{
          const rad=.35*d; pulse(m,cy,rad,ac);dot(m+rad*Math.cos(TAU*p),cy+rad*Math.sin(TAU*p));
          core(m,cy,sz*.87);break;
        }
        case 'up':case 'down':{
          const dy=d*.29*(path==='up'?-1:1);
          arrow(hi-3,cy-dy,hi-3,cy+dy,ac);dot(hi-3,cy-dy+dy*2*p);break;
        }
        case 'opposed':case 'join':case 'apart':{
          const n=path==='apart'?1-p:p;
          for(const j of [1,-1]){line([[m-j*d*.51,y],[m,y]],ac,2);dot(m-j*d*(.5-.43*n),y,1,j<0?gold:teal)}break;
        }
        case 'choose': {
          line([[L,y],[m,y],[R,y+d*.14]],'#9caaad',2);
          line([[L,y],[m,y],[R,y-d*.14]],teal,2);dot(L+(R-L)*p,y-Math.max(0,p-.5)*d*.28);break;
        }
        case 'swap':{
          arrow(L,y-6,R,y-6,teal,2);arrow(R,y+5,L,y+5,gold,2);
          dot(L+(R-L)*p,y-6,.75,teal);dot(R+(L-R)*p,y+5,.75);break;
        }
        case 'stop': {
          arrow(L,y,m,y,ac,2);line([[m+5,y-11],[m+5,y+8]],red,4);dot(L+(m-L)*p,y);break;
        }
        default:{
          const inward=path==='in'||path==='back';
          let start=inward?R:L,end=inward?L:R;
          arrow(start,y,end,y,ac,2.5,forecast);
          if(!neg)dot(start+(end-start)*p,y);
          if(path==='follow')dot(start+(end-start)*Math.max(0,p-.25),y,.7,teal);
        }
       }
       const detail=early&&s.state&&!obj?(part?.ja||"どんな？"):spatial?labParts.space[s.preposition]:isVerb||focus==='aux'||focus==='place'?(s.cue||s.type.cue):part?.en||s.displayVerb;
       if(detail&&detail!==s.obj&&detail!==s.subj&&detail!==s.iobj)pill(detail,drawn?eventX:m,floor+8,inkT,Math.min(w*.32,Math.abs(b-a)-compactTag-5),true,Math.max(10,captionSize-1));
     }
     let left=s.subj.replace(/^./,z=>z.toUpperCase());
     if(s.who==='we'&&/^we$/i.test(s.subj))left='We · 自分も';if(s.who==='they'&&/^they$/i.test(s.subj))left='They · 自分以外';
     if(subj&&left)placeInTime(a);
     if(subj&&left)node(a,left,s.actors[0],s.cast,focusS,people[s.who]||blue,row,1,flip?'by':'subj');
     const to=s.iobj&&visible('iobj');
     if(to&&(focus==='iobj'||!s.obj||!obj)){
       node(b,s.iobj,s.actors[2],s.receivers,true,teal,row,1,'iobj');
     }else if(obj&&s.obj){
       let t=s.actors[1],others=t?.p?labParts.cast('p:'+t.id,t):s.wardrobe?.objectPeople||[];
       node(b,s.obj,t,others,focusO,teal,row,1,s.state?'state':flip?'subj':'obj');
       if(to){
         const tagY=top+9;
         if(s.art?.iobj)icon(s.art.iobj,b-w*.117,tagY,18);
         else if(s.receivers.length)members(s.receivers,b-w*.117,tagY,11);
         pill(s.iobj,b+w*.027,tagY,teal,w*.24,true,10.5);
         mark('iobj',b,tagY,w*.12,13);
       }
     }else if(visible('place')&&s.place){
       node(b,s.place,s.location,s.locationCast,focus==='place',teal,row,1,'place');
     }else if(!to&&s.state&&s.form!=='exist'&&visible('state')){
       label('?',b,cy,22,teal);
     }
   }
   function describe(){
     const place=s.place,spoken=part?.en;
     const ja=part?.pair?.ja||part?.ja;
     if(part?.pair&&/^(to|aux|qaux)$/.test(focus))return [spoken,ja];
     if(s.neg&&isVerb)return [s.displayVerb,'しない・成り立たない'];
     if(s.state&&isVerb&&!visible('state'))return [s.displayVerb,'どんな？'];
     if(s.question&&focus==='qaux')return [spoken,ja&&ja!=='？'?ja:'本当かな？'];
     if(focus==='aux'&&/^(please|don['’]t)/i.test(spoken))return [spoken,ja];
     if(focus==='sobj'&&s.prepGloss)return [s.sobj,s.prepGloss];
     if(focus==='place'||focus==='sobj')return [focus==='place'?place:s.sobj,labParts.space[focus==='place'?s.preposition:s.sobjPrep]||ja||labParts.roles[focus]];
     if(focus==='aux'||focus==='time')return [spoken||s.displayVerb,focus==='time'?ja:s.modal&&spoken?ja:s.perfect?'基準の時点につながる':s.progressive?'動きの途中':s.future?'これから':s.past?'今より前':'今・ふだん'];
     if(focus==='subj'){
       if(s.passive)return [spoken,'働きかけを受ける'];
       const key={we:'自分も入る',they:'自分は入らない',i:'話している自分',you:'話しかける相手',he:'話題の男性',she:'話題の女性'};
       return [s.subj||spoken,key[s.who]&&s.sid==='p:'+s.who?key[s.who]:ja||'中心'];
     }
     if(focus==='iobj')return [spoken||s.iobj,'相手'];
     if(focus==='by')return [spoken,'行った人'];
     if(!isVerb&&spoken)return [spoken,ja||labParts.roles[focus]];
     return [s.displayVerb||s.subj||s.obj,s.soccer?'サッカーをする':s.gloss||s.type.cue];
   }
   // Before either participant is visible, give the opening word its own
   // visual meaning. Never peek at the next subject or complement.
   function opening(){
     const key=part.en.toLowerCase().replace(/,$/,'');
     const rel=['cj','that','to','if'].includes(focus);
     const prev=rel&&opts.previous;
     const progress=ease(effect),x=prev?w*.75:w*.5;
     const v=Math.min(area*.76,w*(prev ? .226 : .31));
     if(key==='to'&&prev&&area>w*.77&&area>215){
       // Use both halves of a portrait screen for the link itself.
       const height=area*.46,offset=top+area*.005;
       g.save();g.translate(w*.054,offset);
       g.beginPath();g.rect(0,0,w*.892,height);g.clip();
       paint(g,w*.892,height,prev,1,1,{choosing:true,full:true,hasTimeBar:true});
       g.restore();
       const goalY=top+area*.791,sz=Math.min(w*.37,area*.363);
       const start=offset+height+2,end=goalY-sz*.57;
       arrow(w*.5,start,w*.5,start+Math.max(6,(end-start)*progress),inkT,4);
       pill('to',w*.5+28,(start+end)*.5,inkT,52,true,15);
       target(g,w*.5,goalY,sz,Math.max(0,(progress-.43)/.57));
       mark(focus,w*.5,goalY,sz*.59,sz*.55);return;
     }
     if(prev){
       g.save();
       const scale=Math.min(w*.425/320,area/158);
       g.translate(w*.245-160*scale,mid-79*scale);
       g.scale(scale,scale);
       g.beginPath();
       if(g.roundRect)g.roundRect(0,0,320,158,18);else g.rect(0,0,320,158);
       g.clip();
       paint(g,320,158,prev,1,1,{choosing:true,hasTimeBar:true});
       g.strokeStyle='#b4cfcf';g.lineWidth=4;g.stroke();
       g.restore();
       const a=w*.48,b=w*(.51+.1*progress);
       if(/^(because|since|after)$/.test(key))arrow(b,mid,a,mid,inkT);
       else if(/^(but|though|although|unless|nor|otherwise)$/.test(key)){
         line([[a,mid+9],[(a+b)*.5,mid-7],[b,mid+9]],red,3);
       }else if(/^(when|while|as|whenever|meanwhile)$/.test(key)){
         for(const d of [-4,4])line([[a,mid+d],[b,mid+d]],inkT,2);
       }else arrow(a,mid,b,mid,inkT);
     }
     const first=key.split(' ')[0];
     const picture={
       when:'🕒',whenever:'🕒',before:'⏳',after:'⏱️',until:'⏳',meanwhile:'🕒',while:'🕒',as:'🕒',
       to:'🎯',that:'💬',whether:'⚖️',if:'🔀',unless:'🔀',or:'🔀',wherever:'📍',because:'🔍',since:'🔍',
       but:'↪',although:'↪',though:'↪',therefore:'⇒',so:'⇒',otherwise:'↪',similarly:'＝',and:'＋',besides:'＋',moreover:'＋',nor:'×',
       what:'📦',which:'⚖️',where:'📍',who:'👤',whose:'👤',whom:'👤',how:'⚙️',why:'🔍',
       can:'💪',could:'💪',will:'→',did:'←',were:'←',was:'←',please:'🙏',
       goodbye:'👋',bye:'👋',hi:'👋',hello:'👋',wow:'😮',oh:'😮',unfortunately:'😟',yes:'✓',no:'×',at:'🕒',however:'↪',excuse:'🙋',pardon:'👂'
     }[first];
     const question=focus==='wh'||focus==='qaux',cross=/don['’]t/.test(key);
     const c=cross?red:inkT;
     disk(x,mid,v*.49,white);
     const sym=cross?'×':picture||(question?'?':rel?'⇢':'💬');
     if(first==='to')target(g,x,mid,v*.94,progress);
     else if(first==='here'||first==='there')locationPin(g,x,mid+v*.38,v*(first==='here'?.25:.16));
     else icon(sym,x,mid+(1-progress)*v*.085,v*(.43+progress*.16));
     if(first==='whose')icon('🏷️',x-v*.29,mid+v*.2,v*.33);
     if(question&&sym!=='?'){
       disk(x+v*.34,mid-v*.29,v*.18,c);
       label('?',x+v*.34,mid-v*.29,v*.29,white,v*.32);
     }
     pill(part.en,x,floor+7,c,w*.44,true,captionSize);
     mark(focus,x,mid,v/2,v/2);
   }
   // A perfect auxiliary retains the earlier event up to a reference
   // time. Use the same gold point as lexical 'have', without showing
   // the next action or hiding a person that has already been selected.
   function auxiliaryHave(){
     const t=ease(effect),must=/\bto\b/i.test(part.en);
     const owner=visible('subj')&&s.subj&&s.subj!=='?';
     const stack=tall&&area>w*.56;
     const room=Math.min(w*(owner&&!stack?.67:.88),area*(owner&&stack?.98:1.55));
     const x=w*(owner&&!stack?.62:.5),y=mid+(owner&&stack?area*.192:0);
     if(owner){
       const ax=stack?w*.5:w*.16,ay=stack?top+area*.243:mid;
       const radius=Math.min(w*(stack?.172:.108),area*(stack?.18:.33));
       const obj=s.art?.subj||art(s.subj,s.actors[0]);
       if(s.cast.length){
         const z=radius/(s.cast.length>1?170:148);
         s.cast.forEach((n,i)=>{
           g.save();g.translate(ax+(i-(s.cast.length-1)*.5)*z*137,ay+z*151);
           g.scale(z,z);const pose=rig.pose('idle',t);
           for(const layer of ['back','front'])paintPerson(g,n,pose,layer,s.wardrobe?.subj[i]);
           g.restore();
         });
       }else if(obj)icon(obj,ax,ay,radius*2);
       else pill(s.subj,ax,ay,blue,w*(stack?.66:.29),false);
       mark('subj',ax,ay,radius,radius);
     }
     if(must){
       // have to is an obligation, distinct from perfect have.
       const d=room*.43;
       box(x-d*.87,y-d*.54,d*.78,d*1.04,'#bb7639',d*.07);
       box(x-d*.8,y-d*.45,d*.64,d*.87,white,d*.06);
       box(x-d*.66,y-d*.59,d*.37,d*.17,ink,d*.04);
       for(let i=0;i<3;i++)line([[x-d*.67,y+d*(.17*i-.19)],[x-d*.28,y+d*(.17*i-.19)]],'#94afbf',d*.055);
       disk(x-d*.14,y+d*.19,d*.24,red);label('!',x-d*.14,y+d*.18,d*.4,white,d*.35);
       arrow(x+d*.13,y,x+d*(.48+.49*t),y,teal,Math.max(2,d*.05));
     }else{
       const begin=x-room*.39,end=x+room*(s.past?.157:.34),base=y+room*.097;
       const size=room*.335,from=begin+(end-begin)*t;
       const now=s.past?x+room*.442:s.future?x-room*.07:end;
       line([[x-room*.465,base],[x+room*.466,base]],'#b4c7cf',Math.max(2,room*.014));
       line([[begin,base],[from,base]],inkT,Math.max(3,room*.025));
       for(const at of [begin,end]){disk(at,base,room*.037,inkT);disk(at,base,room*.018,white)}
       disk(from,base,room*.025,'#f0a52e');
       if(s.past||s.future)line([[now,base-room*.04],[now,base+room*.04]],ink,2);
       drawMark(g,'have',end,y-room*.115,size,t);
       if(/(?:n['’]t|never|\bnot\b)/i.test(part.en)){
         const dx=size*.38;
         line([[end-dx,y-room*.115+dx],[end+dx,y-room*.115-dx]],red,size*.071);
       }
       const d=room*.094,yy=y-room*.096;
       disk(begin,yy,d,ink);disk(begin,yy,d*.85,white);
       line([[begin,yy-d*.53],[begin,yy],[begin+d*.53,yy+d*.14]],ink,d*.17);
       arrow(begin+d*1.32,yy,end-size*.59,yy,inkT,Math.max(2,d*.14),true);
       const fs=Math.max(9,Math.min(17,room*.085));
       const baseline=base+room*.041+fs*.68;
       label('前',begin,baseline,fs,ink,room*.21);
       label('今',now,baseline,fs,ink,room*.18);
       if(s.past||s.future)label('その時',end,baseline,fs,inkT,room*.295);
     }
     mark(focus,x,y,room*.48,room*.28);
   }
   function crossing(){
     if(!visible('subj')||!visible('verb')||!visible('obj')||s.neg||s.passive||!s.obj||s.iobj)return false;
     const bridge=/\bbridge$/.test(s.obj)&&/\bacross$/.test(s.displayVerb)&&/^(walk|run|go|come)$/.test(s.word)&&s.cast.length;
     const leap=/\b(table|desk|chair|bench)$/.test(s.obj)&&/\boff$/.test(s.displayVerb)&&s.word==='jump'&&/\b(cat|dog|rabbit)$/.test(s.subj);
     if(!bridge&&!leap)return false;
     const t=opts.sequence?(focus==='obj'?effect:1):flow,z=Math.min(w*.92,area*1.24),x=w/2-z/2,y=mid+z*.15;
     if(bridge){
       box(x+z*.1,y+z*.1,z*.8,z*.07,'#92ced9',9);
       for(let i of [.16,.83])line([[x+z*i,y],[x+z*i,y+z*.13]],'#9b603c',z*.04);
       box(x,y,z,z*.05,'#b97b49',4);
       for(let i=0;i<12;i++)line([[x+z*i/12,y],[x+z*i/12,y+z*.022]],'#80512b',2);
       const n=s.cast.length,step=z*.18,at=x+z*.135+(z*.73-(n-1)*step)*t,sc=z/670;
       for(let i=0;i<n;i++){
         const p=rig.pose(s.word==='run'?'run':'walk',t*3+.19*i,'book');
         g.save();g.translate(at+i*step,y);g.scale(sc,sc);
         for(const layer of ['back','front'])paintPerson(g,s.cast[i],p,layer,s.wardrobe?.subj?.[i]);
         g.restore()
       }
       mark('subj',at+(n-1)*step*.5,y-z*.25,n*step*.55,z*.25);
     }else{
       const ref=s.art?.obj||art(s.obj,s.actors[1]),pet=s.art?.subj||art(s.subj,s.actors[0]);
       if(!ref||!pet)return false;
       const a=x+z*(.22+t*.6),b=y+z*(-.19+.20*t-.2*Math.sin(Math.PI*t));
       line([[x,y+z*.15],[x+z,y+z*.15]],'#dbc6a2',4);
       icon(ref,x+z*.22,y,z*.43);icon(pet,a,b,z*.29);
       mark('subj',a,b,z*.14,z*.14);
     }
     mark('obj',bridge?w/2:x+z*.22,y,z*(bridge?.5:.21),z*.13);
     pill(s.subj,w*.22,floor+8,blue,w*.4,focus==='subj',11);
     pill(s.displayVerb,w*.72,floor+8,inkT,w*.43,isVerb,11);
     mark('verb',w*.72,floor+8,w*.21,13);return true
   }
   function located(){
     if(!visible('place')||!visible('subj')||!visible('verb')||s.neg||s.passive||s.obj||s.iobj||s.rig||!s.place)return false;
     const ref=s.art?.place||art(s.place,s.location),actor=s.art?.subj||art(s.subj,s.actors[0]);
     const prep=s.preposition,treeRef=/\btree$/.test(s.place);
     if(!actor||s.cast.length&&!s.art?.subj||!ref&&!treeRef||
        !/^(under|beneath|below|behind|in front of|beside|next to|near|above|on|in|inside|outside|across|through|around)$/.test(prep))return false;
     if(/^(in|on)$/.test(prep)&&!/\b(box|shelf|table|desk|basket|bag|drawer|bed|chair|bowl|plate|roof|water|floor|wall|mat|ground)$/.test(s.place))return false;
     const z=Math.min(area*.88,w*.65),a=w/2,b=mid,ph=opts.sequence&&focus==='place'?effect:flow;
     const base=(x,y,v)=>{if(treeRef)tree(x,y+v*.5,v*.46);else icon(ref,x,y,v);mark('place',x,y,v*.42,v*.45)};
     const mover=(x,y,v)=>{
       const hop=s.word==='play'?Math.abs(Math.sin(ph*6.28))*z*.08:0;
       const n=/^(two|three|four|several) (cats|dogs|birds|fish|ducks|rabbits)\b/i.exec(s.subj);
       if(n){const count=({two:2,three:3,four:4})[n[1].toLowerCase()]||3;for(let i=0;i<count;i++){const gap=v*.78*2/count;icon(actor,x+v*.16+(i-(count-1)/2)*gap,y-(i%2?hop:hop*.25),gap*.97)}}else icon(actor,x,y-hop,v);mark('subj',x,y-hop,v*.54,v*.54)
     };
     if(/^(under|beneath|below)$/.test(prep)){
       base(a,b-z*.11,z*.85);mover(a-z*.09,b+z*.34,z*.39);
     }else if(prep==='behind'||prep==='in front of'){
       if(prep==='behind'){mover(a-z*.2,b-z*.16,z*.57);base(a+z*.12,b+z*.12,z*.76)}
       else{base(a-z*.15,b-z*.1,z*.75);mover(a+z*.1,b+z*.18,z*.56)}
     }else if(prep==='above'||prep==='on'){
       base(a,b+z*.18,z*.6);mover(a,b-z*(prep==='above'?.34:.18),z*.38)
     }else if(/^(across|through|around|inside|in)$/.test(prep)){
       base(a,b,z*.93);const turn=prep==='around',move=/^(across|through)$/.test(prep);
       mover(a+z*(turn?.53*Math.cos(ph*6.28):move?ph-.5:0),b+(turn?z*.35*Math.sin(ph*6.28):0),z*.32)
     }else{base(a+z*.29,b,z*.62);mover(a-z*(prep==='near'?.38:.24),b+z*.11,z*.44)}
     pill(s.subj,w*.22,floor+8,blue,w*.4,focus==='subj',11);
     pill(s.displayVerb,w*.72,floor+8,inkT,w*.43,isVerb,11);
     mark('verb',w*.72,floor+8,w*.21,13);return true
   }
   function verbAnimation(){
     if(!opts.verbCore||!visible('verb')||opts.choosing||s.content)return false;
     const size=Math.min(w*.96,area*1.7),x=w/2,y=mid;
     if(!opts.verbCore(x,y,size,visible('obj'),r,visible('iobj'),visible('place')))return false;
     mark('verb',x,y,size*.49,size*.26);
     const labels=[['subj',s.subj,blue],['iobj',s.iobj,gold],['obj',s.obj,teal],['place',s.place,inkT]]
       .filter(([role,name])=>name&&visible(role));
     const span=w/Math.max(1,labels.length);
     labels.forEach(([role,name,color],i)=>{
       const cx=(i+.5)*span,cy=floor+9;
       pill(name,cx,cy,color,span-5,focus===role,captionSize);
       mark(role,cx,cy,span*.48,14);
     });
     return true;
   }
   backdrop();
   const subject=(s.refSubject||s.subj).toLowerCase();
   const path=visible('place')?s.place.toLowerCase():'';
   let negX=w*.5;
   const way=path.startsWith('out of ')?'out of':path.split(' ')[0];
   if(opts.sequence&&part&&((focus==='qaux'||focus==='aux')&&/^(?:have|has|had)(?:n['’]t)?\b/i.test(part.en)||
      s.perfect&&focus==='freq'&&/^(?:ever|never|already)$/i.test(part.en)))auxiliaryHave();
   else if(opts.sequence&&part&&focus==='aux'&&/\bto$/i.test(part.en)){
     goal(g,s,part,{w,top,area,mid,floor,effect,icon,avatar,arrow,mark,pill,art});
   }
   else if(opts.sequence&&part&&focus==='place'&&!visible('subj')&&/^(here|there),?$/i.test(part.en))opening();
   else if(opts.sequence&&part&&['cj','that','to','if','qaux','wh','lead','aux'].includes(focus)&&
      (!visible('verb')||!s.tokens.some(t=>t.role==='verb'))&&
      (!visible('subj')||!s.tokens.some(t=>t.role==='subj')))opening();
   else if(verbAnimation()||crossing()||located()){}
   else if(s.content&&tall&&!opts.choosing){
     const pane=area*.88,offset=top+area*.025;
     g.save();
     g.translate(0,offset);
     paint(g,w,pane,s.content,r,effect,{full:true,hasTimeBar:true,choosing:true,position});
     g.restore();
     const desire=/^(like|love|enjoy|prefer)$/.test(s.word);
     const a=Math.min(39,area*.116);
     disk(w*.5,offset+a*.81,a*.78,'#fffdf0ed');
     if(desire)icon('❤️',w*.5,offset+a*.81,a*(1+.11*Math.sin(4*Math.PI*r)));
     else drawMark(g,s.type.icon,w*.5,offset+a*.81,a,pane?flow:1);
     mark('verb',w*.5,offset+a*.81,a*.88,a*.88);
     mark('subj',w*.28,mid,w*.22,area*.3);
     pill(s.content.signature,w*.5,floor+8,teal,w*.86,true,captionSize);
   }
   else if(regionalSpeech(g,s,{w,top,area,visible,mark,atTime,placeInTime,phase:r,effect,focus,ordered:!!opts.sequence})){}
   else if(reaction(g,s,{w,top,area,floor,visible,mark,pill,icon,atTime,placeInTime,art,phase:r,effect,ordered:!!opts.sequence,focus})){}
   else if(moodScene){
     const actors=s.cast, count=actors.length;
     // Open arms extend well beyond the torso on the happy jump.
     const gap=(count-1)*145, reach=feeling==='happy'?137:feeling==='excited'?116:88;
     const leftReach=gap+(/^she/.test(actors[0])?148:reach);
     const rightReach=gap+Math.max(reach,['kind','ready','afraid'].includes(feeling)?130:89);
     const scale=Math.min(area/354,w/(count*325),w*(full&&!s.stimulus&&!s.degree?.428:.333)/Math.max(leftReach,rightReach));
     const middle=fit(anchor,leftReach*scale+6,w-rightReach*scale-6);
     placeInTime(middle);
     const setting=visible('subj')&&peopleSetting(g,s.subj,middle,floor-235*scale,Math.min(w*.56,area*.49,245*scale));
     if(visible('subj'))actors.forEach((name,i)=>{
       const x=middle+(i-(count-1)/2)*scale*290;
       const mood=visible('state')&&!neg?feeling:'idle';
       const p=activity?rig.motion(s.activity,future?.22*r:r):rig.mood(mood,future?.22*r:r);
       disk(x,floor+2,scale*59,'#69351020',scale*7);
       g.save();g.translate(x,floor);g.scale(scale,scale);
       for(const layer of ['back','front'])paintPerson(g,name,p,layer,actorSetting(setting,i,s.wardrobe?.subj[i]));
       g.restore();
       mark('subj',x,floor-245*scale,70*scale,65*scale);
       mark('state',x,floor-130*scale,90*scale,62*scale);
     });
     if(s.stimulus&&visible('state')&&!neg){
       const sx=middle>w*.55?w*.17:w*.83;
       icon(s.stimulus,sx,mid,Math.min(w*.16,area*.4));
     }
     if(visible('state'))pill(s.obj,middle,floor+10,teal,w*.47,true);
   }else if(s.word==='be'&&s.state&&!s.cast.length&&!s.passive&&!s.place&&!s.iobj&&
            s.form!=='exist'&&subject&&subject!=='?'&&!s.layout&&!s.art?.obj&&(!s.art?.subj||s.refSubject)&&hasProperty(feeling)){
     // Replay reveals the neutral subject first, then the selected property.
     // Preserve the same anchors as people, including plural noun phrases.
     const count=s.actors[0]?.pl?2:1;
     const size=Math.min(area*(blocked?.83:.98),w*(full?.86:.58)/count);
     const x=fit(anchor,size*count/2+3,w-size*count/2-3);
     const y=mid+(blocked?area*.08:0);
     const phase=opts.sequence?.length&&focus==='state'
       ?ease((r-opts.sequence[opts.step].from)/(opts.sequence[opts.step].to-opts.sequence[opts.step].from||1))
       :ease(r*1.7);
     if(visible('subj')){
       placeInTime(x);negX=x;
       for(let i=0;i<count;i++){
         const cx=x+(i-(count-1)/2)*size;
         g.save();g.translate(cx-size/2,y-size/2);
         const freeIt=subject==='it'&&!/^(sunny|rainy|cloudy|snowy|windy|full|empty|open|closed)$/.test(feeling);
         drawProperty(g,size,size,freeIt?'ball':subject,visible('state')&&!neg?feeling:'',phase,s.actors[0]);
         g.restore();
       }
       mark('subj',x,y,size*count*.44,size*.44);
       if(visible('state')){
         pill(s.obj,x,floor+10,teal,w*.62,true);
         mark('state',x,floor+10,Math.min(w*.26,9+s.obj.length*4),14);
       }
     }
   }else if(objectMotion(g,s,{w,top,area,tall,floor,phase:flow,visible,mark,pill,icon,disk,line,arrow,art,atTime,placeInTime,subject,drawMark})){}
   else if(/^(?:(?:the|a|my|this|that) )?(?:football|ball|it)$/.test(subject)&&
       (s.verb==='idle'||s.verb==='go'||s.word==='be'&&path)&&
       (!path||['into','over','through','to','from','out of','under','toward','across','on','in','onto'].includes(way))){
     if(visible('subj')){
       const prep=visible('verb')&&s.verb!=='idle'?way:'idle';
       const span=w*(1-.21*Math.abs(position)),offset=position>0?w-span:0;
       const pt=travel(g,{x:offset,y:top,w:span,h:area,tall,phase:r,prep,target:prep==='idle'?'':path,neg,future});
       placeInTime(pt.x);
       mark('subj',pt.x,pt.y,pt.r,pt.r);
       if(path&&prep!=='idle'){
         mark('place',pt.tx,pt.ty,w*.18,area*.25);
         pill(path,pt.tx,floor+6,teal,w*.57,true);
       }
     }
   }else if(s.rig)animateActors();
   else if(jumpAction(g,s,{rig,paintPerson,w,top,area,floor,tall,phase:r,visible,mark,pill,icon,disk,line,box,placeInTime,atTime,focus,art})){}
   else if(embrace(g,s,{w,top,area,floor,phase:flow,visible,mark,pill,atTime,placeInTime})){}
   else if(lesson(g,s,{w,top,area,floor,tall,phase:flow,visible,mark,pill,atTime,placeInTime,icon,art})){}
   else if(stageAction(g,s,{w,top,area,floor,tall,visible,mark,pill,icon,disk,placeInTime,atTime,focus,phase:flow,anchor})){}
   else if(storyScene(g,s,{w,area,top,tall,floor,phase:flow,visible,atTime,mark,icon,pill,disk,placeInTime,focus,members})){}
   else if(s.layout||s.type.scene||!nounRoute(g,s,{w,top,h:area,tall,anchor,phase:flow,visible,mark,pill,icon,line,arrow,disk,placeInTime,art,drawMark}))diagram();
   // Keep the real subject on the timeline. Compare the property, not
   // the character's size. Reveal the peer only when its word is reached.
   if(s.state&&visible('state')&&!neg&&['more','as','most'].includes(s.degree)&&
      (s.degree==='most'||s.comparison&&visible('than'))&&area>85){
     const most=s.degree==='most',equal=s.degree==='as';
     const side=position>.1?.2:.776,x=w*side,y=mid+area*.04,size=Math.min(w*.204,area*.58);
     const row=most?3:2,heights=most?[.37,.6,.95]:[.92,equal?.92:.5];
     const baseline=y+size*.19;
     box(x-size*.6,y-size*.54,size*1.2,size*1.07,'#ffffffec',12,'#dccdb6',1);
     const bar=size*.16,span=size*.27;
     for(let j=0;j<row;j++){
       const hi=heights[j]*size*.5*ease(r*2.5);
       const bx=x+span*(j-(row-1)/2);
       box(bx-bar/2,baseline-hi,bar,hi,j===(most?2:0)?blue:teal,bar*.18);
     }
     if(most)label('★',x+span,y-size*.36,size*.24,gold);
     else if(s.against?.length)members(s.against,x+span*.5,baseline+size*.14,size*.12);
     if(!most)label(equal?'＝':'＞',x,baseline-size*.15,size*.15,ink);
     const note=most?(visible('scope')&&s.comparison||'いちばん'):s.comparison;
     pill(note,x,y+size*.65,teal,w*.25,true,11);
     mark(most?'scope':'than',x,y,size*.6,size*.68);
   }
   // A modifier takes the open side of the subject. The state, actor,
   // and time reference remain visible while the relation is selected.
   const modifier=s.sobj||s.attached?.en;
   const modifierRole=s.sobj?'sobj':s.attached?.role;
   if(modifier&&visible(modifierRole)&&!['more','most','as'].includes(s.degree)&&
      (s.sobj||modifierRole!=='place'||s.obj||s.rig)){
     // With a subject and a direct object already on screen, reserve a small
     // callout instead of painting over either participant.
     const compact=!activity&&!s.rig&&(s.obj||s.place)&&!(s.state&&rig.moods.includes(feeling));
     const x=compact?w*(modifierRole==='subj'?.26:.76):position>.35?w*.17:w*.83;
     const y=compact?top+10:mid+area*.03,rad=compact?11:Math.min(area*.28,w*.078);
     const visual=art(modifier,s.related);
     const hasImage=!activity&&(s.relatedCast?.length||visual);
     const cx=x-(compact?w*.133:0);
     if(hasImage){
       disk(cx,y,rad+1,'#fffdfa');
       if(s.relatedCast?.length)members(s.relatedCast,cx,y,rad*.76);
       else if(nounDetail(modifier))drawNounDetail(g,nounDetail(modifier),cx,y,rad*1.5);
       else icon(visual,cx,y,rad*1.35);
     }else if(!compact&&!activity)label(s.related?.ja||s.attached?.ja||modifier,x,y,11,teal,w*.27);
     pill(modifier,x+(compact&&hasImage?12:0),compact?y:floor+8,teal,w*.292,true,11);
     mark(modifierRole,x,y,w*.13,rad);
   }
   if(blocked&&visible('verb')){
     const text=neg?'×　否定':s.question?'?　疑問':s.modalText||s.modal;
     pill(text,w*.83,top+9,neg?red:inkT,w*.31,true,11);
     if(neg){let x=negX,y=mid+area*.22,a=10*u*(.66+.34*ease(r*1.7)+.22*Math.sin(PI*r));disk(x,y,a*1.45,white);for(const f of [-1,1])line([[x-a*f,y-a],[x+a*f,y+a]],red,3.7)}
   }
   if(shelf&&cue){
     const y=h-shelf*.5-(opts.hasTimeBar?1:17),x=w*.5;
     const sz=Math.min(w*.39,shelf*1.48);
     const text=cue.p.en,progress=focus===cue.p.role||cue.p.role==='verb'&&focus==='obj'?effect:1;
     const to=cue.pre==='to'&&cue.p.role==='place';
     const kin=to&&/\b(grandmother|grandfather|grandma|grandpa|mother|father|mom|dad|brother|sister|daughter|son|aunt|uncle)$/.test(cue.en)&&profile(cue.en.slice(3));
     const recipient=to&&(s.locationCast?.[0]||(kin&&(kin.woman?'she':'he')));
     if(recipient){
       if(!opts.core?.('shelf',cue.core,cue.phrase,w*.19,y,Math.min(w*.29,sz*.95)))detail(g,cue,x-w*.25,y,sz*.78,progress);
       avatar(recipient,x-w*.086,y,sz*.17,true,kin||s.wardrobe?.place?.[0]);
     }else if(!opts.core?.('shelf',cue.core,cue.phrase,w*.235,y,Math.min(w*.38,sz*1.05)))detail(g,cue,x-w*.20,y,sz,progress);
     pill(text,x+w*.20,y,teal,w*.51,focus===cue.p.role,Math.min(14,shelf*.24));
     mark(cue.p.role,x,y,w*.43,shelf*.44);
   }
   if(!opts.hasTimeBar)time();
   if(opts.choosing){g.restore();return}
   const [en,ja]=describe();
   const headHeight=short?24:top;
   const titleWidth=opts.hasTimeBar?0:Math.min(w*.34,Math.max(60,s.title.length*12+16));
   const playWidth=opts.playWidth||0;
   // The setting belongs to this scene, independently of the verb label.
   // Keep both visible even for moods and actions with no object icon.
   const separate=!!(path&&visible('verb')&&s.displayVerb);
   const width=w-titleWidth-18-playWidth;
   const locW=separate?Math.min(width*.58,middlePin?w*.32:w,Math.max(54,26+s.place.length*6.2)):0;
   const avail=width-locW;
   const fs=Math.max(11,Math.min(15,13*u));
   if(separate&&!opts.captionInset){
     const active=focus==='place',x=middlePin?fit(middlePin-locW/2,4,w-locW-4):short&&position>0?6:width-locW+12,y=(headHeight+2)*.5;
     box(x,4,locW,headHeight-6,active?teal:'#f7fffc',9,active?null:'#a9cfc3',1);
     const c=active?white:teal,py=y-2-Math.sin(effect*PI)*2;
     const placeIcon=s.art?.place||art(s.place,s.location);
     if(/^(here|there)$/i.test(s.place))locationPin(g,x+10,y+6,4);
     else if(placeIcon)icon(placeIcon,x+10,y,Math.min(16,headHeight-8));
     else{
     disk(x+9,py,4,c);
     g.beginPath();g.moveTo(x+5.3,py+1.5);g.lineTo(x+9,py+7);g.lineTo(x+12.7,py+1.5);g.fillStyle=c;g.fill();
     disk(x+9,py,1.7,active?teal:white);
     }
     label(s.place,x+19,y,Math.min(12,fs),c,locW-22,700,'left');
     mark('place',x+locW*.5,y,locW*.5,12);
   }
   const title=separate&&focus==='place'?s.displayVerb:en;
   const show=separate&&(focus==='place'||avail<118)?title:[title,ja].filter(Boolean).join('  ·  ');
   if(show&&!short&&!opts.bilingual){
     g.font='700 '+fs+'px system-ui, Noto Sans CJK JP, Noto Color Emoji, sans-serif';
     let l=g.measureText(show).width+17;
     const badgeW=Math.min(avail,Math.max(62,l));
     box(6,4,badgeW,headHeight-6,'#fffffff4',9);
     label(show,12,(headHeight+2)*.5,fs,ink,badgeW-11,700,'left');
     if(separate&&focus==='place')mark('verb',6+badgeW/2,(headHeight+2)*.5,badgeW/2,12);
   }
   if(titleWidth&&!opts.captionInset)pill(s.title,w-titleWidth*.5-4-playWidth,(headHeight+2)*.5,inkT,titleWidth,true,Math.max(10.5,11.5*u));
   if(opts.sequence&&opts.count>1){
     const x=w*.06,len=w*.88/opts.count;
     for(let i=0;i<opts.count;i++)line([[x+len*i,h-1],[x+(i+1)*len-2,h-1]],i<=opts.step?inkT:'#bfcfd3',2);
   }
   if(tall)finishPaper(g,w,h);
   g.restore();
 }
 paint.icon=(name,entity)=>art(name,entity)||glyphs[entity?.icon]||'';
 return paint;
})();
