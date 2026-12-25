// A place on the ground and a goal ahead use the same marker. Distance
// from the speaker affects the height, size and length of the trail.
import {pens} from './paper.js';

export function locationPin(g,x,y,r,color='#cc4f39'){
 const {oval,path}=pens(g);
 g.save();g.translate(x,y);g.scale(r,r);
 oval(0,.12,1.42,.27,'#46655134');
 path('#fffcf0','M0 .17C-2.45 -2.09-.93 -3.11 0 -3.11C.93 -3.11 2.45 -2.09 0 .17');
 path(color,'M0 0C-2.12 -2.12-.72 -2.95 0 -2.95C.72 -2.95 2.12 -2.12 0 0');
 oval(0,-1.91,.5,.5,'#fffae7');g.restore();
}
export function target(g,x,y,size,t){
 const {oval:o,line:l,path}=pens(g);
 g.save();g.translate(x,y);g.scale(size/100,size/100);
 for(const [r,c] of [[48,'#fff7de'],[41,'#da5640'],[31,'#fff7de'],[21,'#da5640'],[11,'#fff7de']])o(0,0,r,r,c);
 g.translate(-44*(1-t),-29*(1-t));
 l('#174767',5,-36,-29,0,0);
 path('#08796c','M-30 -27L-33 -41L-51 -55L-49 -40L-60 -39L-43 -26Z');
 path('#174767','M1 1L-16 -3L-6 -14Z');
 g.restore();
}
export function goal(g,s,part,{w,top,area,mid,floor,effect,icon,avatar,arrow,mark,pill,art}){
 const text=part.en.toLowerCase(),wish=/\b(want|wants|wanted|hope|hopes|like|love|wish)\b/.test(text);
 const left=!!s.subj&&s.subj!=='?',ax=w*.21,x=w*(left?.805:.695),radius=Math.min(w*.128,area*.29);
 const start=w*(left?.382:.16),end=x-radius*1.16;
 const t=Math.min(1,effect*1.42),ty=mid-radius*.08;
 if(left){
   const d=radius*(s.cast.length>1?.67:1);
   if(s.cast.length)s.cast.forEach((name,i)=>avatar(name,ax+(i-(s.cast.length-1)*.5)*1.83*d,ty,d,false,s.wardrobe.subj[i]));
   else icon(s.art?.subj||art(s.subj,s.actors[0]),ax,ty,2*d);
   mark('subj',ax,ty,d,d);
 }
 const {oval:o,path:f,rect:r,line:l}=pens(g);
 const cx=(start+end)*.5,cy=ty-radius*.83;
 g.save();g.translate(cx,cy);g.scale(radius*.033,radius*.033);
 if(wish){
   f('#d94a51','M0 15C-10 7 -24 -4 -13 -13Q-6 -18 0 -9Q9 -19 16 -10C21 0 9 9 0 15');
   o(-9,-8,3,2,'#ffe8d9');
 }else{
   r(-15,-16,30,32,'#d68a3a',4);r(-12,-13,24,26,'#fffcf1',2);
   for(let i=0;i<3;i++)l('#799494',2,-7,-8+i*7,7,-8+i*7);
 }
 g.restore();
 arrow(start,ty,start+Math.max(6,(end-start)*t),ty,'#0d8073',Math.max(2,radius*.092));
 target(g,x,ty,radius*1.9,Math.max(0,(effect-.43)/.57));
 if(s.neg)l('#be3737',4,start,ty-radius*.42,end,ty+radius*.42);
 pill('to',cx,ty+radius*.62,'#176f6c',w*.24,true,Math.max(12,radius*.4));
 mark(part.role,cx,ty,(x-start)*.6,radius);
}
export function application(g,x,y,d,t){
 const {oval:o,path:f,rect:r,line:l}=pens(g);
 g.save();g.translate(x,y);g.scale(d/100,d/100);
 r(-40,-5,80,49,'#d28b39',5);
 g.save();g.translate(0,-18+20*t);
 r(-31,-37,62,67,'#628799',3);r(-29,-35,58,63,'#fffdfa',2);
 o(-13,-20,6,6,'#4476a1');f('#4476a1','M-23 -4Q-21 -15 -13 -13Q-4 -14 -3 -4Z');
 for(let i=0;i<3;i++)l('#87a5b9',2.8,3,-24+7*i,22,-24+7*i);
 l('#87a5b9',2.8,-21,3,21,3);g.restore();
 f('#e49a3d','M-40 -4L0 23L40 -4V39Q40 44 35 44H-35Q-40 44 -40 39Z');
 f('#ffbf59','M-40 41L0 16L40 41Q40 44 36 44H-36Q-40 44 -40 41Z');
 g.restore();
}
