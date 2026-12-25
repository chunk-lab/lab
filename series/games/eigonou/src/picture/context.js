import {correctD} from './review17d.js';
import {correctA} from './review17a.js';
import {correctB} from './review17b.js';
import {correctC} from './review17c.js';
// Refinements apply to the current words, including edits and new sentences.
// No dependence on a dictionary entry ID, the lesson order or the UI mode.
import {art} from './property.js';
import {context1} from './context1.js';
import {context2} from './context2.js';
import {context3} from './context3.js';
import {context4} from './context4.js';

export function refine(s,scenes){
 const v=s.word;
 if(/\bcouple$/i.test(s.subj))s.cast=['he','she'];
 if(!v)return;
 if(s.state||v==='have'||v<'calculate')context1(s);
 else if(v<'hide')context2(s);
 else if(v<'remind')context3(s,scenes.m);
 else context4(s);
 for(const slot of ['subj','obj','iobj','place']){
   if(!s[slot]||s.art?.[slot]||(slot==='obj'&&s.state))continue;
   const cue=headArt(s[slot]);
   if(cue){
     s.art={...s.art,[slot]:cue};
     if(slot==='subj')s.rig=false;
   }
 }
 references(s,scenes.m);
 correctA(s,scenes);correctB(s,scenes);correctC(s,scenes);correctD(s);
}

const quantities={two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,twelve:12,twenty:20};
export function quantity(text){
 const match=/^(?:(?:the|these|those|about|my|your|his|her|our|their|some|another|each|a|an|both|only|nearly|just|exactly|all|of) )*(two|three|four|five|six|seven|eight|nine|ten|twelve|twenty|[2-9]) (?!hundred|thousand|million|times|hours|years|days|minutes)/i.exec(text);
 return match?(quantities[match[1].toLowerCase()]||Number(match[1])):0;
}

// Override only heads whose role changes the drawing. Keep the original
// English and Japanese on the sentence ribbon and in the saved sentence.
function floor(g,x,y,d){
 g.translate(x,y);g.scale(d/60,d/60);
 for(let i=0;i<4;i++)for(let j=0;j<3;j++){
  g.fillStyle=(i+j)%2?'#f4cb8a':'#d39a58';
  g.fillRect(-26+i*13-j*2,-11+j*9,12,8);
 }
}
function nobody(g,x,y,d){
 g.translate(x,y);g.scale(d/60,d/60);
 g.strokeStyle='#41617a';g.lineWidth=3;g.setLineDash([4,5]);g.beginPath();
 g.arc(0,-13,10,0,Math.PI*2);g.moveTo(-20,21);g.bezierCurveTo(-20,-10,20,-10,20,21);g.closePath();g.stroke();
 g.setLineDash([]);g.strokeStyle='#c63c36';g.beginPath();g.moveTo(-20,23);g.lineTo(21,-20);g.stroke();
}
function waterGlass(g,x,y,d){
 g.translate(x,y);g.scale(d/60,d/60);g.fillStyle='#bce9f4';g.strokeStyle='#19759b';g.lineWidth=3;
 g.beginPath();g.moveTo(-18,-9);g.lineTo(18,-9);g.lineTo(13,25);g.lineTo(-13,25);g.closePath();g.fill();
 g.beginPath();g.moveTo(-20,-25);g.lineTo(-13,25);g.lineTo(13,25);g.lineTo(20,-25);g.closePath();g.stroke();
 g.fillStyle='white';g.fillRect(-10,-5,3,17);
}
export function headArt(value,entity){
 const t=(value||'').toLowerCase();
 if(/\b(?:hardwood |wooden |wet |smooth |bare |the )?floors?$/.test(t)&&!/(?:first|second|third|top|upper|lower|ground|\dth) floor/.test(t))return floor;
 if(/^(?:no one|nobody)\b/.test(t))return nobody;
 if(t==='outside'||t==='outdoors')return '🌳';
 if(/\b(?:baby|babies|infant|infants)$/.test(t))return '👶';
 if(/\b(?:glass|cup|glasses|cups) of (?:clean |fresh |cold |warm |hot |cool )?water$/.test(t))return waterGlass;
 if(/\b(?:grain|grains) of rice$/.test(t))return (g,x,y,d)=>{g.beginPath();g.fillStyle='#fffde8';g.strokeStyle='#9b7949';g.lineWidth=2;g.ellipse(x,y,.39*d,.16*d,-.55,0,Math.PI*2);g.fill();g.stroke()};
 if(/\b(?:a |long )noodle$/.test(t))return (g,x,y,d)=>{g.strokeStyle='#d99c33';g.lineWidth=d*.12;g.beginPath();g.moveTo(x,y-d*.5);g.bezierCurveTo(x+d*.65,y-d*.15,x-d*.68,y+d*.15,x,y+d*.5);g.stroke()};
 if(/\b(?:a |the |wet |dry )sand$/.test(t))return '🏖️';
 if(/\b(?:walls?|bricks?)$/.test(t))return '🧱';
 if(/\b(?:departures?|arrival) of (?:our |the |a )?train/.test(t))return '🚆';
 if(/\b(?:turn|corner) of (the )?road$/.test(t))return '↪️';
 if(/\b(?:a |the )?bus terminal$/.test(t))return '🚏';
 if(/\b(?:a |the )?bus stop$/.test(t))return '🚏';
 if(/\b(?:a |the )?post office$/.test(t))return '🏣';
 if(/\b(?:computer |school |training |educational |software )programs?$/.test(t))return /school|training|educational/.test(t)?'📋':'💻';
 if(/\b(?:school|private) bus$/.test(t))return '🚌';
 if(/\b(?:kinds?|types?|sorts?|piece|pieces|group|part|bits?|pairs?|samples?|collection|range|variety|bunch) of /.test(t)){
   const name=t.split(' of ').pop();
   if(/\b(?:wood|paper|bread|shoes?|rooms?|flowers?|books?|birds?|fruit|fish|stone|meat|cake|news|candy|cards?|clothes|plants?|melons?|cheese|apples?|equipment|vegetables?|advice|music|people|tools|water|postcards?|music|land|rice|grass|plastic|information|chocolate|cloth|furniture|luggage|fruit|island|world|city|country|building|food|movie|leaves|animals|fabrics?|medicines?|snacks?|metal|glass|trees?|rock|photos?|toys|students?)$/.test(name))return art(name);
 }
 if(/\b(?:bananas?|apples?|the books?|pencil|a cup|a glass|flower|clock|ball|hat|keys?) (?:on|near|under|in|next to|beside|by) /.test(t))return art(t.split(/ (?:on|near|under|in|next to|beside|by) /)[0]);
 return '';
}
function references(s,main){
 if(!main||main===s)return;
 if(/^both$/i.test(s.subj)&&main.cast.length>1)s.cast=main.cast.slice();
 // Only infer a previous noun when there is a concrete referent. In
 // particular "it was dark" must not point to the previous participant.
 const prev=main.subj,thing=main.obj;
 const concrete=/\b(?:cats?|kittens?|horses?|dogs?|birds?|pupp(?:y|ies)|mice|fish|bus|trains?|birds?|ducks?|elephants?|foxes|rabbits?|lions?|monkeys?|bears?)$/i;
 if(/^(it|they)$/i.test(s.subj)&&(concrete.test(prev)||/^it$/i.test(s.subj)&&/\b(room|machine|car|phone|house|door|window|watch|bag|bike|camera|restaurant|plan|book)$/i.test(prev)&&!/(?:late|dark|cold|rain|sunny|important|difficult)/i.test(s.obj))){
    s.refSubject=prev;s.cast=[];s.rig=false;
    s.art={...s.art,subj:main.art?.subj||art(prev,main.actors[0])};
 }
 if(/^it$/i.test(s.obj)){
   const from=/\b(?:book|apple|cake|ball|key|letter|door|bag|box|gift|pen|computer|phone|ticket|hat|dress|bike|car|bottle|paper|picture|story|toy|camera|bike|picture|watch)$/i.test(thing)?thing:concrete.test(prev)||/\b(?:cake|book|car|bag|gift|phone|song|apple|idea|movie|plan)$/i.test(prev)?prev:'';
   if(from)s.art={...s.art,obj:art(from)};
 }
}
