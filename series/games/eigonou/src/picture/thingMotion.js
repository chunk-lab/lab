// Keep the object chosen in the subject wheel. The pronoun is a ball only
// while it has no antecedent. A specific referent and lesson art take priority.
import {nounRoute} from './travel.js';
export function objectMotion(g,s,opts){
 const {w,top,area,tall,floor,phase,visible,mark,pill,icon,disk,line,arrow,art,atTime,placeInTime,subject}=opts;
 const v=s.word;
 if(!subject||subject==='?'||s.cast.length||s.state||s.passive||s.form==='exist'||s.iobj||s.obj||
    s.layout||!visible('subj'))return false;
 if(s.particle&&!(v==='fall'&&s.particle==='down'))return false;
 if(s.type.scene&&v!=='arrive'&&subject!=='it')return false;
 if(v&&!/^(go|come|move|roll|turn|stop|drop|fall|jump|bounce|fly|arrive|work|rain|snow)$/.test(v))return false;
 const item=subject==='it'?'ball':s.art?.subj||art(subject,s.actors[0]);
 if(!item||s.actors[0]?.animal||/\b(cats?|kittens?|dogs?|birds?|dolphins?|frogs?|rabbits?)$/.test(subject))return false;
 const draw=!!v&&visible('verb');
 if(v==='rain'||v==='snow'||v==='work'){
   if(subject!=='it')return false;
   if(draw){
     const x=w*atTime(.34,.5,.66),y=top+area*.47,d=Math.min(area*.62,w*.58);
     placeInTime(x);
     const weather=v!=='work';
     if(weather){
       // A weather subject has no physical antecedent.
       const yy=y-d*.22;
       disk(x-d*.216,yy,d*.22,'#75a1be',d*.141);disk(x+d*.2,yy,d*.24,'#75a1be',d*.141);
       disk(x,yy-d*.091,d*.22,'#75a1be');
       disk(x-d*.14,yy-d*.087,d*.10,'#92bbce',d*.072);
       if(!s.neg)for(let i=0;i<12;i++){
         const t=(phase*1.57+i*.376)%1;
         const a=x+((i%6)-2.5)*d*.112+(v==='rain'?-.09*d*t:Math.sin(t*6+i)*.026*d),b=yy+(.169+.416*t)*d;
         if(v==='rain')line([[a,b],[a-d*.01,b+d*.044]],'#2b88bb',d*.016);
         else{
           for(let j=0;j<3;j++){
             const rad=j*Math.PI/3+t*1.2,dx=d*.031*Math.cos(rad),dy=d*.031*Math.sin(rad);
             line([[a-dx,b-dy],[a+dx,b+dy]],'#62bada',Math.max(1,d*.011));
           }
           disk(a,b,d*.01,'#fbffff');
         }
       }
     }else{
       for(let i=0;i<2;i++){
         const r=d*.172,rx=x+(i?1:-1)*r*1.03,ry=y+(i?-.38:.38)*r;
         const color=i?'#e18b37':'#348fa2';
         g.save();g.translate(rx,ry);g.rotate((s.neg?0:phase)*Math.PI*(i?1:-1)+(i?.235:0));
         for(let j=0;j<10;j++){g.rotate(Math.PI*.2);g.fillStyle=color;g.fillRect(-r*.145,r*.86,r*.29,r*.34)}
         disk(0,0,r,color);disk(0,0,r*.57,'#fff8ea');disk(0,0,r*.29,color);
         disk(.7*r,0,r*.094,'#fff8ea');g.restore();
       }
     }
     mark('subj',x,y-d*.185,d*.4,d*.185);mark('verb',x,y+d*.17,d*.4,d*.16);
     return true;
   }
 }
 const ball=item==='ball'||item==='⚽',round=ball||/^(🎾|🏀|⚾|🏐|🍊)$/.test(item);
 if(s.place&&visible('place')){
   // A named destination is part of the picture. Keep the cutaway box
   // for entering / exiting and the existing preposition gesture tracks.
   const dest=s.art?.place||art(s.place,s.location);
   if(ball&&(dest==='box'||!dest)&&v==='go')return false;
   if(!/^(go|move|roll|arrive|fly|fall|drop|come)$/.test(v))return false;
   const rel=v==='arrive'?'to':s.preposition;
   const mover={...s,word:v==='fall'||v==='drop'?v:'go',preposition:rel,art:{...s.art,subj:ball?'ball':item}};
   return nounRoute(g,mover,{...opts,h:area,anchor:w*atTime(.22,.5,.78)});
 }
 const fly=v==='fly',arrive=v==='arrive';
 const falling=v==='drop'||v==='fall',hop=v==='jump'||v==='bounce';
 const turn=v==='turn',come=v==='come',stop=v==='stop',vertical=falling||hop;
 const p=!draw||s.neg?0:phase*(s.future?.48:s.progressive?.79:1);
 const progress=stop?1-(1-Math.min(1,p/.71))**2:p;
 const travel=draw&&!turn&&!vertical;
 const n=s.actors[0]?.pl?2:1;
 const nominal=Math.min(w*(travel?.337:vertical?.37:.495),area*(vertical?.35:.64));
 const d=nominal/(n===2?1.49:1);
 const radius=d*(n===2?.84:.5);
 const start=w*atTime(.21,.234,.394),end=w*atTime(.606,.766,.79);
 const a=come?end:start,b=come?start:end;
 const clamp=x=>Math.min(w-radius-3,Math.max(radius+3,x));
 const cx=clamp(travel?a+(b-a)*progress:w*atTime(.29,.5,.71));
 const base=top+area*(vertical?.811:fly?.63:.5)+(!vertical?nominal*.43:0);
 const height=(ball?.482:item==='box'?.442:item==='book'?.333:item==='apple'?.446:item==='flower'?.24:.45)*d;
 let lift=draw&&fly?area*(.20*progress+.197*4*progress*(1-progress)):0;
 if(draw&&falling){
   const u=Math.min(1,p/.76),bounce=Math.max(0,(p-.76)/.24);
   lift=.46*area*(1-u*u)+(round?4*bounce*(1-bounce)*.063*area:0);
 }else if(draw&&hop)lift=.4*area*4*p*(1-p);
 const angle=turn?progress*Math.PI*1.5:travel&&(round||v==='roll')?(cx-a)/(d*.48):0;
 const cy=base-height-lift;
 const warm='#df8a24',teal='#007c70',stroke=Math.min(4,Math.max(2,w*.009));
 if(draw){
   const shadow=vertical?base:base+3;
   if(arrive){
     const fx=b+d*.38;
     line([[fx,base],[fx,base-d*1.17]],'#8b522c',stroke);
     g.beginPath();g.moveTo(fx,base-d*1.16);g.lineTo(fx+d*.204,base-d*1.07);g.lineTo(fx,base-d*.967);
     g.closePath();g.fillStyle='#e55038';g.fill();
   }
   line([[w*.08,shadow],[w*.92,shadow]],'#91572832',2);
   if(!s.neg){
     if(vertical){
       const x=cx+(cx>w*.5?-1:1)*(radius+d*.19),y=top+.26*area,to=base-.05*area;
       arrow(x,hop?to:y,x,hop?y:to,warm,stroke,true);
       mark('verb',x,(y+to)*.5,17,(to-y)*.47);
     }else if(fly){
       const points=Array.from({length:25},(_,i)=>{
         const u=i/24;
         return [a+(b-a)*u,base-height-area*(.20*u+.197*4*u*(1-u))];
       });
       line(points,warm,stroke,[3,6]);
       arrow(...points[20],...points[23],warm,stroke);
       mark('verb',...points[12],w*.21,area*.11);
     }else if(turn){
       const r=d*.67,x=cx,y=base-height;
       const pts=Array.from({length:26},(_,i)=>[x+r*Math.cos(i*.147-2.2),y+r*Math.sin(i*.147-2.2)]);
       line(pts,teal,stroke);arrow(...pts[24],...pts[25],teal,stroke);
       mark('verb',x,y-r,d*.5,15);
     }else{
       const y=base+Math.min(18,area*.109);
       line([[a,y],[b,y]],'#cf833997',stroke,[3,6]);
       if(progress>.035)line([[a,y],[cx,y]],teal,stroke);
       arrow(b+(a-b)*.22,y,b,y,progress>.79?teal:warm,stroke);
       if(stop)line([[b,y-6],[b,y+6]],'#d45437',stroke);
       mark('verb',(a+b)*.5,y,Math.abs(a-b)*.46,18);
     }
   }
   mark('verb',w*.21,top*.5,w*.185,13);
 }
 placeInTime(cx);
 for(let j=0;j<n;j++){
   const x=cx+(j-(n-1)*.5)*.76*d,y=cy-(n===2&&j===0?.087*d:0);
   disk(x,base,d*.408*(1-lift/area),'#79472124',d*.046);
   g.save();g.translate(x,y);g.rotate(angle);
   icon(ball?'ball':item,0,0,d*(item==='flower'?.56:1));g.restore();
   mark('subj',x,y,d*.5,d*.5);
 }
 if(tall){
   pill(s.subj.replace(/^./,c=>c.toUpperCase()),cx,floor+8,'#245698',w*.64,s.focus==='subj');
   mark('subj',cx,floor+8,w*.175,12);
 }
 return true;
}
