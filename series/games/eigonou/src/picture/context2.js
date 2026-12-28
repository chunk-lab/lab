import {inkText} from './paper.js';
// Vocabulary in context. Use the same signs for the same relation, but let
// the words determine what moves, its direction and its result.
import {art} from './property.js';
const ink='#29456d', blue='#3481b9', teal='#078373', yellow='#ffb847', red='#d74948', sand='#ce8552', green='#66a55b', white='#fffefa';
const tau=2*Math.PI, limit=t=>Math.max(0,Math.min(1,t));
const symbol=key=>({flower:'🌼',ball:'⚽',apple:'🍎',box:'📦',book:'📗'})[key]||key;
function canvas(draw){
 return (g,x,y,d,t,flip)=>{
   g.translate(x,y);g.scale(d/100,d/100);g.lineCap='round';g.lineJoin='round';
   function disk(x,y,r,color=blue,h=r){
     g.fillStyle=color;g.beginPath();g.ellipse(x,y,r,h,0,0,tau);g.fill();
   }
   function line(c,w,...pts){
     g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(pts[0],pts[1]);
     for(let i=2;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1]);
     g.stroke();
   }
   function mark(m,x=0,y=0,r=54){
     if(!m||r<=1)return;
     if(typeof m==='function'){g.save();m(g,x,y,r,t,false);g.restore();return}
     g.fillStyle=ink;g.textAlign='center';g.textBaseline='middle';
     g.font='bold '+r+'px system-ui,sans-serif';inkText(g,symbol(m),x,y+2,r,Math.min(96,1.25*r),t);
   }
   function arrow(x,y,X,Y,c=teal){
     const a=Math.atan2(Y-y,X-x),j=Math.cos(a)*9,k=Math.sin(a)*9;
     line(c,5,x,y,X,Y);line(c,5,X-j+k,Y-k-j,X,Y,X-j-k,Y-k+j);
   }
   draw({g,disk,line,mark,arrow,t,flip,b:Math.sin(Math.PI*t),q:Math.sin(tau*t)});
 };
}
const reveal=(sign,base=16)=>canvas(({mark,t,b})=>mark(sign,0,-b*6,base+48*t));
const evolve=(before,after)=>canvas(({mark,t})=>{
 mark(before,-18*t,0,65*(1-t));
 mark(after,18*(1-t),0,65*t);
});
const send=(sign,back=false,carrier=false)=>canvas(({mark,t,b,arrow,flip})=>{
 const dir=back!==flip?-1:1,x=dir*(t*54-27),y=-8-12*b;
 arrow(-32*dir,29,32*dir,29);
 mark(sign,x,y,42);
 if(carrier)mark('🫴',x,y+19,32);
});
const celebrate=canvas(({line,mark,t,b})=>{
 for(let i=0;i<9;i++){
   const a=i*tau/9,r=8+t*35;
   line([teal,red,yellow][i%3],6,Math.cos(a)*r,Math.sin(a)*r,Math.cos(a)*(r+6),Math.sin(a)*(r+6));
 }
 mark('🎉',0,0,31+b*20);
});
const finish=canvas(({line,disk,t,mark})=>{
 line('#c6d5d2',9,-36,17,36,17);line(teal,9,-36,17,t*72-36,17);
 disk(72*t-36,17,7,ink);mark('✓',20,-14,40*limit(t*2.8-1.8));
});
const solve=canvas(({line,disk,t})=>{
 for(let n=0;n<3;n++){const x=(n-1)*30;
   line(ink,5,x-12,24,x+12,24);disk(x,24-limit(t*4-n)*27,9,[teal,yellow,red][n]);
 }
});
const note=canvas(({line,disk,t,mark})=>{
 line(blue,4,-41,-25,21,-25,21,13,-16,13,-26,24,-26,13,-41,13,-41,-25);
 for(let i=0;i<3;i++)disk(-25+14*i,-6,3.5+1.6*Math.sin(2*tau*t-i),ink);
 mark('💡',25,10-6*t,42*limit(t*2));
});
const cause=canvas(({disk,line,arrow,t,b})=>{
 for(let i=0;i<3;i++){
   const r=limit(3*t-i)*1.25,x=-35+i*23;
   line([ink,blue,teal][i],8,x,12,x+24*Math.sin(r),12-24*Math.cos(r));
 }
 arrow(-35,29,35,29);disk(35,-14,3+11*t,yellow);
});
const salute=canvas(({mark,q})=>mark('👋',12*q,0,60));
const heal=canvas(({line,disk,t,mark})=>{
 disk(0,0,35,'#ecfbf6');
 line(red,12,-19,0,19,0);line(red,12,0,-19,0,19);
 mark('✅',23,21,37*t);
});
const support=canvas(({mark,t,b})=>{
 mark('🫴',-20+11*t,19-9*t,49);mark('🫲',20-11*t,-10-7*t,49);
 mark('✦',0,-26,22*b);
});
const join=canvas(({mark,t,disk})=>{
 for(let i=0;i<4;i++){
   const a=i*tau/4,r=38-22*t;disk(r*Math.cos(a),r*Math.sin(a),8,[teal,blue,sand,green][i]);
 }
 if(t>.55)mark('✓',0,0,22*t);
});
const pureWater=canvas(({disk,line,t})=>{
 line(blue,5,-44,-34,-14,-34,-14,-19);
 for(let i=0;i<3;i++)disk(-14,((i+t*3)%3)*14-10,4,blue,6);
 line(teal,5,-33,26,-21,33,0,30,18,33,33,27);
});
const extract=glyph=>canvas(({mark,line,t})=>{
 line(ink,5,-37,-15,-34,31,34,31,37,-15);
 mark(glyph,0,13-46*t,38);
});
const sunDown=canvas(({disk,line,g,t})=>{
 disk(0,-26+t*48,20,yellow);
 g.fillStyle=green;g.beginPath();g.moveTo(-49,34);g.lineTo(-24,0);g.lineTo(6,17);
 g.lineTo(30,-6);g.lineTo(49,35);g.fill();
 line(teal,3,-48,35,48,35);
});
const flow=(glyph='💧')=>canvas(({mark,line,t,q})=>{
 line(blue,4,-42,14,-24,11,-5,16,17,11,42,15);
 mark(glyph,56*t-28,-9+4*q,39);
});
const wave=canvas(({disk,line,t,q})=>{
 for(let i=-2;i<=2;i++){disk(i*14,-10+Math.sin(t*tau+i)*12,5,blue)}
 line(teal,4,-37,21,35,21);
});
const fill=(glyph='💧')=>canvas(({g,line,t,mark})=>{
 line(ink,5,-35,-25,-35,32,35,32,35,-25);
 g.fillStyle='#8aceeb';g.fillRect(-31,29-47*t,62,47*t);
 mark(glyph,0,13-39*t,37);
});
const band=(a,b)=>canvas(({mark})=>{mark(a,-19,-11,52);mark(b,20,13,51)});
const blueHat=canvas(({line,disk})=>{
 disk(0,-3,30,blue,27);disk(0,13,49,blue,11);line(ink,8,-30,7,30,7);
});
const bag=canvas(({line,g})=>{
 line(ink,8,-23,-13,-23,-39,23,-39,23,-13);g.fillStyle=blue;g.fillRect(-40,-19,80,58);
 line('#ace2ff',6,-33,3,33,3);
});
const rails=canvas(({line})=>{
 for(let y=-30;y<=30;y+=15)line(sand,9,-39,y,39,y);
 for(let x of [-23,23])line(ink,7,x,-41,x,41);
});
const dye=canvas(({disk,t,line})=>{
 disk(0,0,21,blue);disk(0,0,20*t,red);
 line(teal,4,-24,30,24,30);
});
const liver=canvas(({g,line})=>{
 g.beginPath();g.moveTo(-40,32);g.quadraticCurveTo(-57,-26,-15,-30);
 g.bezierCurveTo(5,-34,59,-26,42,-7);g.bezierCurveTo(31,6,24,-9,7,12);
 g.lineTo(-24,36);g.closePath();g.fillStyle='#994140';g.fill();line('#6b272d',5,1,-23,-3,13);
});
const wind=canvas(({line,q})=>{
 for(let j=0;j<3;j++){const y=j*18-20,x=q*5;
  line(blue,6,x-33,y,x+18,y,x+28,y-7,x+22,y-12)}
});
const off=canvas(({line,disk,t,mark})=>{
 mark('💡',0,0,55);disk(0,0,30,'rgba(32,44,70,'+t*.86+')');
 line(white,4,-16,14,16*t,-14*t);
});
const caress=canvas(({mark,t})=>{mark('🖐️',0,10-18*t,56);mark('✨',22,-12,28*t)});
const utensil=canvas(({line,t})=>{
 const a=16*Math.sin(2*tau*t);
 line(sand,6,-20,-25,13,12+a);line(ink,12,8,6+a,20,16+a);
 line(teal,5,-34,26,-5,30,33,28);
});
function drawStroke(text){
 return canvas(({g,line,t,mark})=>{
  g.fillStyle=white;g.fillRect(-38,-34,76,68);g.strokeStyle=blue;g.lineWidth=4;
  if(/circle|loops?/.test(text)){
    g.beginPath();g.arc(0,0,25,0,tau*t);g.stroke();
  }else if(/triangle|angle/.test(text)){
    const pts=[[-28,23],[0,-25],[28,23],[-28,23]],n=/triangle/.test(text)?3:2;
    for(let i=0;i<n;i++){
      const [x,y]=pts[i],[u,v]=pts[i+1],q=limit(t*n-i);
      line(blue,4,x,y,x+(u-x)*q,y+(v-y)*q);
    }
  }else if(/line|perpendicular/.test(text)){
    if(/diagonal/.test(text))line(blue,4,-25,25,50*t-25,25-50*t);
    else if(/vertical|perpendicular/.test(text))line(blue,4,0,-25,0,50*t-25);
    else line(blue,4,-27,0,54*t-27,0);
  }else{
    const motif=/dog/.test(text)?'🐕':/mountain/.test(text)?'⛰️':/cells/.test(text)?'🔬':'🎨';
    mark(motif,0,0,t*50);mark('✏️',52*t-25,-10,31);
  }
 });
}
function waver(glyph){
 return canvas(({g,line,mark,t,q})=>{
   g.translate(0,q*6);g.rotate(.20*q);mark(glyph,0,0,55);
 });
}
function enlarge(glyph,shrink=false){
 return canvas(({mark,t})=>mark(glyph,0,0,17+51*(shrink?1-t:t)));
}
function uncover(glyph,opening){
 return canvas(({g,mark,t})=>{
   mark(glyph,0,0,59);
   g.fillStyle=teal;g.fillRect(-34,-34,68,(opening?1-t:t)*68);
 });
}
function slice(glyph){
 return canvas(({g,mark,line,t,b})=>{
   for(const j of [-1,1]){
     g.save();g.translate(j*limit(2*t-1)*13,0);g.beginPath();g.rect(j<0?-31:0,-35,31,72);g.clip();
     mark(glyph,0,0,50);g.restore();
   }
   line(ink,4,0,-31,0,-30+56*limit(2*t));
 });
}
function getFood(item){
 return canvas(({mark,disk,t,b})=>{
   disk(-22,1,20,'#f4bc53');
   disk(-27,-8,2,ink);disk(-11,4,8,ink,3+b*6);
   mark(item,30-40*t,3,35*(1-limit((t-.67)*3)));
 });
}
function discover(item){
 return canvas(({mark,t,line,disk,b})=>{
  mark(item,12,1,42*t);
  const x=t*49-31,y=b*-5;
  disk(x,y,19,'#c5edff80');line(ink,8,x-14,y+14,x-25,y+25);
  disk(x,y,19,ink);disk(x,y,15,white);mark(item,x,y,20+10*t);
 });
}
function hoop(words){
 return canvas(({mark,disk,t,line})=>{
   const a=tau*t;
   mark(words,0,0,43);
   disk(33*Math.cos(a),32*Math.sin(a),7,'#e4b437');
 });
}
// Small objects should keep their shape in motion (also in the route view).
const bottle=canvas(({g,line})=>{
 line(blue,14,0,-37,0,-18);line(ink,9,-8,-40,8,-40);
 line('#a0dcf2',44,0,-8,0,19);line(blue,37,0,4,0,19);
 line(white,4,-11,-8,-11,13);
});
const table=canvas(({line})=>{
 for(const x of [-33,33])line('#91552f',9,x,-5,x,34);
 line(sand,16,-39,-13,39,-13);
});
const coat=c=>canvas(({line})=>{
 line(c,22,-38,17,-19,-26,19,-26,38,17);line(c,48,0,-14,0,19);
 line(white,3,-10,-33,0,-22,10,-33);line(white,3,0,-22,0,39);
 for(const x of [-14,14])line(ink,4,x-5,15,x+5,15);
});
const pile=canvas(({disk})=>{
 for(let i=0;i<4;i++)for(let j=0;j<=i;j++){
   const x=(j-i/2)*21,y=14*i-18;
   disk(x,y,12,j%2?'#e2a74e':'#f4c363');
   disk(x,y-3,2,'#ab6f2f');
 }
});
const gravity=thing=>canvas(({mark,t,arrow})=>{
  const y=47*t*t-20;mark(thing,-9,y,44);arrow(24,-25,24,28);
});
const looseHair=canvas(({g})=>{
 g.lineWidth=7;g.strokeStyle='#68422d';g.beginPath();
 g.moveTo(-32,-39);g.bezierCurveTo(24,-27,-10,24,30,40);g.stroke();
});
const crumb=canvas(({disk})=>{
 disk(0,0,30,sand,28);disk(12,-8,28,'#f4c370');
 disk(-6,-1,5,'#c58536');disk(30,26,7,sand);
});
const sugar=canvas(({line,g})=>{
 g.fillStyle='#dae9f7';g.fillRect(-32,-22,61,57);
 line(ink,5,-32,-20,-6,-35,40,-35,40,16,29,35,-32,35,-32,-20,29,-20,40,-35);
 line(ink,4,29,-20,29,35);
});
const paper=canvas(({line,g})=>{
 g.fillStyle=white;g.fillRect(-38,-28,76,49);
 line('#7890b4',5,-38,20,-38,-28,38,-28,38,20,16,15,0,23,-21,15,-38,20);
 line(blue,5,-23,-11,20,-11);line(blue,4,-23,3,3,3);
});
const nail=canvas(({line})=>{
 line(ink,10,0,-32,0,7,10,36);line('#697789',13,-17,-31,17,-31);
});
const drone=canvas(({line,disk,q})=>{
 for(const x of [-29,29]){
   line(ink,6,0,2,x,-5,x,-16);line(blue,6,x-12-q*4,-16,x+12+q*4,-16);
 }
 line(ink,23,-9,1,9,1);disk(0,5,6,white);
 line(ink,5,-16,0,-24,19);line(ink,5,16,0,24,19);
});
const bud=canvas(({line,disk})=>{
 line(teal,6,-20,-32,17,-32,5,-11);disk(0,6,19,'#7b9957',35);
 for(let i=0;i<3;i++)line('#bacc6d',5,-14,i*12+1,14,i*12-10);
});
const stomach=canvas(({line,disk})=>{
 line('#c65e47',15,-12,-36,-12,-9,8,0);
 disk(12,0,26,'#d96d4f',30);line('#d96d4f',17,15,11,-22,23,-27,35);
 line('#f9bc94',6,2,-11,11,-14);
});
const spine=canvas(({line,disk})=>{
 for(let i=-3;i<=3;i++){
   const x=11*Math.sin(i*.9),y=12*i;
   line(ink,12,x-9,y,x+9,y);line('#f5daaf',7,x-9,y,x+9,y);
 }
});
const dust=canvas(({disk})=>{disk(-10,2,15,'#8e746a');disk(14,-8,8,sand);disk(17,18,6,sand)});
const tuck=canvas(({line})=>{line(ink,16,-31,-33,-31,27);line(sand,11,-31,-2,34,-2)});
const stamp=canvas(({g,line,mark})=>{
 g.fillStyle=teal;g.fillRect(-35,-38,70,76);g.fillStyle=white;g.fillRect(-31,-34,62,68);
 for(const x of [-33,33])for(let i=-3;i<=3;i++)line(white,5,x,i*10,x,i*10+1);
 mark('🌄',0,0,49);
});
const key=canvas(({line,t,disk})=>{
 line(sand,18,-34,17,36,17);line(ink,7,-27,8,-25,-7,28,-19+15*t);
 disk(26,-20+15*t,10,ink);line(ink,8,22,12,22,4);line(blue,5,-26,-8,-39,-25);
});
const downstairs=canvas(({line,disk,t})=>{
  line(blue,5,-40,-30,-18,-30,-18,-10,3,-10,3,10,24,10,24,30,44,30);
  disk(-30+t*61,-39+Math.floor(t*3.99)*20,7,ink);
});
const network=canvas(({mark,line,t})=>{
 mark('🐟',0,0,55);
 for(let i=-3;i<=3;i++) {
    line(ink,2,i*11,-30,i*11,t*60-30);
    if(i<(t*6-3))line(ink,2,-32,i*10,32,i*10);
 }
});
const grind=canvas(({mark,line,t,q,disk})=>{
 const x=q*11;
 line(ink,12,x-15,-28,x,12);
 for(let i=0;i<3;i++)disk((i-1)*17,14+8*t,9-6*t,'#823e27',12-9*t);
 line(blue,7,-36,4,-21,27,21,27,36,4);
});
const drill=canvas(({line,disk,t,q})=>{
 line(sand,8,-32,25,32,25);
 line(ink,7,q*2,-18+17*t,q*2,12+17*t);line(blue,21,0,-25+17*t,22,-25+17*t);
 disk(0,25,2+9*t,ink,5);
});
const erupt=canvas(({line,disk,t})=>{
 line('#734e43',17,-30,31,-8,1,7,1,30,31);
 for(let j=-2;j<=2;j++)disk(j*16*t,-49*t+9*t*t,7,j%2?red:yellow);
});
const shimmer=canvas(({mark,t,line,b})=>{
 mark('☀️',23,-27,30+12*b);line('#ffd59e',13,-25,-15,-13,22);
 line('#ad6b36',13*t,-24,-13,-24+10*t,-13+34*t);
});
const pipe=canvas(({line})=>{line('#738ba5',26,-34,-20,19,-20,19,8);line(blue,7,19,20,19,36)});
const count=canvas(({mark,t})=>{for(let i=1;i<=3;i++)if(t>=(i-1)/3)mark(i+'',24*i-48,0,33)});
const check=canvas(({line,t})=>line(teal,9,-31,-5,-13,16,-13+45*t,16-40*t));
// Test the head and the surrounding phrase separately. For example a nut
// in a cake is food; a nut on a wheel remains a fastener.
const leaf=canvas(({line,disk,g})=>{
 g.rotate(-.55);disk(0,0,25,'#e7a923',37);
 line('#ac6825',5,0,-24,0,45);
 for(const w of [-1,1])for(let j=0;j<2;j++)line('#ac6825',4,0,19-j*20,18*w,6-j*20);
});
const fan=canvas(({line,disk,g,t})=>{
 line(ink,7,0,7,0,35);line(ink,8,-24,35,24,35);
 disk(0,-7,38,ink);disk(0,-7,33,white);
 g.translate(0,-7);g.rotate(t*tau);
 for(let i=0;i<4;i++){g.rotate(tau/4);disk(7,-16,9,blue,14)}
 disk(0,0,6,teal);
});
const fringe=canvas(({g,disk,line})=>{
 disk(0,-1,37,'#60402e');disk(0,8,30,'#ffcd9c');
 for(const x of [-21,6,24])disk(x,-16,14,'#60402e',18);
 for(const x of [-10,10])disk(x,13,3,ink);
 line('#c46532',3,-5,24,1,25,6,23);
});
const beam=canvas(({line,g})=>{
 g.fillStyle='#f2b229';g.beginPath();g.moveTo(-39,-10);g.lineTo(43,-30);g.lineTo(43,30);g.lineTo(-39,10);g.fill();
 line(white,5,-27,0,37,0);
});
const relocate=thing=>canvas(({arrow,mark,t})=>{
  arrow(-32,26,32,26);mark(thing,56*t-28,-10,40);
});
const snatch=claw=>canvas(({mark,line,t})=>{
 const x=32-54*t,y=-12*Math.sin(Math.PI*t);
 if(claw)mark('🐾',x,17,35);
 else line('#cc5a76',8,-38,17,x,10);
 mark(claw?'🧸':'🪲',x,y-3,36);
});
const tangles=canvas(({line,t})=>{
 for(let i=0;i<3;i++){
  line([teal,red,yellow][i],4,-34,-25+i*25,33,-25+25*i*(1-t)+25*(2-i)*t);
 }
});
const opinion=canvas(({mark,t})=>{
 mark('💬',-19,-9,33+8*t);mark('💬',19,9,38-7*t);mark('✖',0,0,24*t);
});
const vine=canvas(({line})=>{
 for(const j of [-1,1])for(let i=0;i<3;i++)line(j===1?yellow:sand,5,j*3,i*22-18,j*13,i*22-30,j*26,i*22-25,j*31,i*22-35);
});
const vanish=thing=>canvas(({mark,t})=>mark(thing,0,0,62*(1-t)));
const nerve=canvas(({line,disk})=>{
 for(let i=0;i<4;i++){const a=i*tau/4+.41;line(sand,6,-14,1,-14+Math.cos(a)*27,Math.sin(a)*34)}
 disk(-16,0,16,sand);disk(-16,0,9,yellow);line(sand,5,0,0,37,0,47,-8);
 line(sand,4,36,0,46,10);line(yellow,10,6,0,13,0);line(yellow,10,21,0,28,0);
});
const anteater=canvas(({line,disk})=>{
 disk(-29,0,23,'#714936',14);disk(-7,-4,26,'#a57d5c',18);disk(18,-8,13,'#936849');
 for(const n of [-16,2])line('#714936',9,n,5,n-4,22);
 line('#754d39',9,25,-3,43,10);line('#eac08c',5,-3,-18,1,5);
 disk(19,-10,3,ink);disk(44,10,3,ink);
});
const ratio=canvas(({mark,arrow,t})=>{
 mark('ft',-27,-6,27);arrow(-7,0,12,0);
 mark('m',30,-6,12+15*t);
});
const nouns=[
 [/\banteater$/i,anteater],[/\bnerve$/,nerve],
 [/piece of bread/,'🍞'],[/\bhair$/,fringe],[/hotel reception/,'🛎️'],[/antiseptic/,'🧴'],[/beams? of light/,beam],
 [/contents of the box/,band('📦','📄')],[/contradictory information/,'💬'],[/offer of another dessert/,'🍰'],
 [/bottle of water/,bottle],[/water valves/,'🚰'],[/water vapou?r/,'💨'],[/outside of cold glasses/,'🥛'],
 [/a .*sense of peace/,'🕊️'],[/a lack of|lack of .*experience/,'📉'],[/unfair treatment/,'⚖️'],[/\bpesos?$/,'🪙'],
 [/brown cow/,'🐂'],[/gray weather/,'☁️'],
 [/^your team$/,'👥'],[/\bdesk$|\btable$/,table],[/difficult situations/,'⚠️'],
 [/broken nail/,nail],[/amount of work/,'📚'],[/\bspine\b/,spine],[/\bhandle$/,tuck],[/spurs/,band('🥾','⚙️')],
 [/\bmuscle in your leg/,'🦵'],[/\bdiscipline$/,'📋'],[/^this program$/,'💻'],[/\b(?:difficult |the )course$/,'📘'],
 [/baby birds/,'🐣'],[/\bground around/,'🟫'],[/whole grains/,'🌾'],[/rice and vegetables/,band('🌾','🥕')],
 [/\b(?:on this|a flat) plane$/,paper],[/\bwireless$/,'📻'],[/\ba quartet\b/,band('🎻','🎼')],
 [/\bspiritual peace/,'🕊️'],
 [/\bblue bag\b/,bag],[/red coat/,coat(red)],[/blue hat/,blueHat],[/blue jacket|blue coat/,coat(blue)],
 [/insect repellent/,'🧴'],[/bundle of newspapers/,'📰'],[/\bsmoke\b/,'💨'],
 [/\bsand\b/,pile],[/\bfluid\b/,'💧'],[/\brails\b/,rails],[/figures on|\bfigures$/,'🔢'],
 [/freshness of.*fish/,'🐟'],[/progress\b/,'📈'],[/her work$/,'📝'],[/soft feminine style/,'👗'],
 [/\bair\b/,'💨'],[/\bgrease\b/,'💧'],[/a mess\b|their mess\b/,'🧸'],[/blue tab/,'🔵'],[/\bstamps?\b/,stamp],
 [/richness of the soup/,'🍲'],[/in.*\btea\b|brands of tea|sample of tea/,'🍵'],
 [/\b(?:quarter|piece).*pizza/,'🍕'],[/piece.*cake/,'🍰'],[/your tea\b|a cup of tea\b/,'🍵'],
 [/fruit pulp/,'🍊'],[/green beans/,'🫛'],[/\b(?:jumble of )?pens and/,'🖊️'],[/\bfrost\b/,'❄️'],
 [/pile of clothes|heap of .*clothes/,'👕'],[/mass of clouds/,'☁️'],[/\bhillside\b/,'⛰️'],
 [/\brugs?\b|carpet/,'🟪'],[/\bmark$/,'🔴'],[/old program/,'💻'],[/study space/,'📚'],[/\bunity\b/,'🤝'],
 [/\bdiscord\b/,'💢'],[/^the (?:finish )?line$/,'🏁'],[/disagreement|opposition/,'🙅'],[/heavy equipment/,'🏗️'],
 [/\b(?:messages?|email)\b/,'✉️'],[/from platform/,'🚉'],[/treatment of animals/,'🐾'],[/life of a slave/,'⛓️'],
 [/\bcorrupt\b/,'💸'],[/\bslaughter of farm animals/,'🐄'],[/\baction$/,'🏃'],[/\btrial$/,'⚖️'],
 [/\baddress$/,'📍'],[/kind of food/,'🍲'],[/\bways to improve/,'💡'],[/good actions/,'⚖️'],
 [/summer hats/,'👒'],[/primitive tools/,'🪓'],[/\bold wooden shield/,'🛡️'],[/shipwreck/,'⚓'],
 [/telegraph/,key],[/territorial behavior/,'🐾'],[/\bsign$/,'🚸'],[/fine powder/,'🧂'],[/shape of your face/,'🙂'],
 [/a puddle|puddles/,'💦'],[/tall buildings/,'🏙️'],[/experiment/,'🧪'],[/imitation of/,'🗣️'],[/excellent job/,'🏆'],
 [/cartoon about.*dog|picture of.*dog/,'🐕'],[/pictures of cells/,'🔬'],[/^(?:(?:the|a|in|into|some|cool|deep|warm|cold|clear|of|on|hot|fresh|sea) )*water$/,'💧'],[/\bpipe\b/,pipe],
 [/salary|enough money|dollar bills|\bloan\b/,'💵'],[/food industry/,'🏭'],[/something warm/,'🍲'],[/unnecessary steps/,'📋'],
 [/fellowship/,'🤝'],[/\b(?:[a-z]+ )?isolation\b/,'🧍'],[/volunteer work/,'🤝'],[/success in/,'🏆'],
 [/the baby(?:$|.s birth)/,'👶'],[/music and lights/,band('🎵','💡')],[/exchange of ideas|interchange of views/,'💬'],
 [/new job\b/,'💼'],[/a shaft of sunlight/,'☀️'],[/poverty/,'🪙'],[/\babsence/,'🪑'],[/kinds of flowers/,'🌼'],
 [/rights|obligations|fairness/,'⚖️'],[/\bderivation\b|origin of/,'📜'],[/digestion/,stomach],[/explosions/,'💥'],
 [/guidelines/,'📋'],[/imperative/,'❗'],[/inversion/,'🔄'],[/parking offences/,'🚫'],[/reproduction in plants/,'🌱'],
 [/republic/,'🗳️'],[/features of.*bicycle/,'🚲'],[/\bsnares\b/,'🪤'],[/tobacco/,'🌿'],[/\bcontract was void/,'❌'],
 [/themes of love/,'💞'],[/old bricks/,'🧱'],[/garden behind/,'🌳'],[/water shortage/,'💧'],
 [/sales records/,'📊'],[/crafts/,'🪵'],[/happy voices/,'🗣️'],[/faint smell of flowers/,'🌼'],
 [/warmth/,'☀️'],[/melancholy/,'😢'],[/\ba way into/,'➡️'],[/\bmistakes?\b/,'❌'],[/\bpip inside/,'🌱'],
 [/\bwreck\b/,'🚢'],[/\bshelter\b/,'🏠'],[/\bgroove\b/,'➖'],[/\b(?:small )?piece of dust/,dust],[/\bface$/,'🙂'],
 [/dairy cattle/,'🐄'],[/regular cycle/,'🔄'],[/meeting this afternoon/,'📆'],[/strong fall/,'⬇️'],[/conflict/,'💢'],
 [/\bcoffee beans/,'🫘'],[/kinds of melons/,'🍈'],[/noise outside/,'🔊'],
 [/difference in pitch|tune coming/,'🎵'],[/murmur of.*stream/,'💧'],[/resonance.*bell/,'🔔'],[/\boil$/,'🫗'],
 [/hurt feelings/,'💔'],[/\bwhole class/,'👥'],[/\babsorption of water/,'💧'],[/positive attitude/,'😊'],[/the liver/,liver],
 [/personal experience/,'🧠'],[/her proposal/,'📋'],[/a negative answer/,'❌'],[/familiarity with the instrument/,'🎼'],
 [/grim picture/,'🌨️'],[/number of students$/,'👥']
];
const flipBook=canvas(({line,t,g})=>{
 const a=t*Math.PI;
 line(ink,5,-37,22,37,22);line(blue,5,-36,14,35,14);
 g.fillStyle=yellow;g.fillRect(-32*Math.cos(a),-23,32*Math.cos(a),34);
 line(ink,3,0,-25,0,22);
});
const tank=canvas(({g,disk,line})=>{
 line(green,9,6,-19,45,-24);disk(0,-12,25,green,14);
 g.fillStyle=green;g.fillRect(-36,-8,70,21);line(ink,25,-30,21,28,21);
 for(let x=-30;x<=30;x+=20)disk(x,21,7,white);
});
const split=canvas(({disk,line,t})=>{
 for(let i=0;i<6;i++){
   const group=i%2;disk((group?1:-1)*(11*t+15)+(Math.floor(i/2)-1)*14,6*(i%3),6,group?teal:yellow);
 }
 line(ink,4,0,-34,0,-33+61*t);
});
const mist=canvas(({line,q,t})=>{
 for(let i=-1;i<=1;i++)line(teal,5,i*22,20,i*22+8*q,7-7*t,i*22,-5-9*t,i*22+9*q,-19-9*t);
});
const relation=canvas(({line,t,disk})=>{
 line(ink,4,-28,0,-28+56*t,0);disk(-28,0,14,teal);disk(28,0,14,blue);
});
const pair=canvas(({disk,t,arrow,mark})=>{
 disk(0,2,35,'#dbf3ed');
 for(let i of [0,.42]){const a=(t+i)*tau;disk(31*Math.cos(a),2+29*Math.sin(a),8,i?red:blue)}
 arrow(-9,2,11,2);
});
const motionFrom=(thing)=>send(thing,true);
const point=canvas(({line,mark,t,b,disk})=>{
 disk(0,-5,20,'#d1e7f2');disk(0,-5,16,white);disk(0,-5,12*b,blue);
 mark('👆',6,25-13*b,44);
});
const signal=canvas(({line,disk,t})=>{
 line(ink,5,-38,14,37,14);const x=66*t-33;disk(x,-9,9,blue);
 line(teal,4,-2,-27,-2,29);
});
const sparks=canvas(({line,t,b,disk})=>{
 for(let i=0;i<6;i++){
  const x=Math.cos(i*tau/6),y=Math.sin(i*tau/6);
  line(y>0?red:yellow,4,x*t*37,y*t*37,x*t*44,y*t*44);
 }
 disk(0,0,26*(1-t),'#7bcad8');
});
const detail=(m)=>canvas(({mark,line,t,b})=>{
 mark(m,0,0,39+8*b);
 for(let j=0;j<3;j++){const x=-23+23*j;line(t>j/3?teal:ink,4,x-5,33,x+4,33)}
});
function tile(name,at,c){
 if(!name)return;
 if(/\bnuts?\b/.test(name)&&/squirrel|cake|eat|bake|food|tree/.test(c))return '🌰';
 if(c.includes('lamb')&&/its mother/.test(name))return '🐑';
 if(/\btank\b/.test(name)&&/戦車|old tank/.test(c))return tank;
 if(/\bweekend work/.test(name))return '📅';
 if(/\bshade\b/.test(name))return '🌳';
 if(/\bfertile soil/.test(name))return '🟫';
 if(at==='obj'&&/^(?:his |her |a |the )?(?:good |new )?job$/.test(name))return '💼';
 if(at==='obj'&&/\b(?:tank|nut)s?$/.test(name))return;
 for(const [re,glyph] of nouns)if(re.test(name))return glyph;
}
export function context2(s){
 const v=s.word,a=(s.subj||"").toLowerCase(),o=(s.obj||"").toLowerCase(),c=s.signature.toLowerCase(),r=s.type;
 const icon=(slot,value)=>{if(value)(s.art||(s.art={}))[slot]=value};
 const obj=value=>icon('obj',value),subj=value=>icon('subj',value),place=value=>icon('place',value);
 const scene=fn=>{r.scene=fn};
 // Preserve physical travel when it is available.
 if(v==='fall'&&r.move==='fall'&&!s.cast.length){
   if(a.includes('strand of hair')){
     subj(looseHair);
     if(c.includes('face'))scene(canvas(({mark,t})=>{
       mark('🙂',0,0,64);mark(looseHair,8*t,-40+35*t,58);
     }));
   }
   if(a.includes('crumb'))subj(crumb);
   if(a.includes('yellow leaf'))subj(leaf);
   if(a.includes('lump of sugar'))subj(sugar);
   if(a.includes('scrap of paper'))subj(paper);
   return;
 }
 if(v==='fly'&&a.includes('drone'))subj(drone);
 if(v==='fly'&&s.place&&/^(above|away from|over|around|across|from|through)$/.test(s.preposition))return;
 for(const slot of ['subj','obj','place']){
   const text=(s[slot]||"").toLowerCase();
   if(!text||(slot==='obj'&&s.actors[1]?.p&&!/\bmothers?$/.test(text)))continue;
   icon(slot,tile(text,slot,c));
 }
 const item=()=>s.art?.obj||art(o,s.actors[1]);
 const actor=()=>s.art?.subj||art(a,s.actors[0]);
 if(v==='calculate'||v==='count')scene(v==='count'?count:solve);
 if(v==='call'&&r.move==='call')scene(reveal(/hero/.test(c)?'🏅':/fool/.test(c)?'😜':/holy/.test(c)?'✨':'🏷️'));
 if(v==='camouflage')scene(uncover(item()||'📦'));
 if(v==='capitalize')scene(check);
 if(v==='capture')scene(reveal(/photograph/.test(c)?'📷':/art|paint/.test(c)?'🎨':'🔍'));
 if(v==='carry'){
   if(a.includes('wind'))subj(wind);
   if(a.includes('nerve')&&o.includes('message'))obj('⚡');
   scene(send(o.includes('passenger')?'👥':item()||'📦',false,!!s.cast.length));
 };
 if(v==='carry'&&s.preposition==='up'&&o)scene(canvas(({mark,t,arrow})=>{
   arrow(-26,30,-26,-30);mark(item()||'📦',12,47*(.5-t),41);
 }));
 if(v==='cast'&&/character|role|actor|film|movie/.test(c))scene(reveal('🎭'));
 if(v==='catch'&&r.move==='ride')scene(send(item()||'🚆',true));
 if(v==='catch'&&(/anteater/.test(a)||/cat/.test(a)&&o.includes('toy')))scene(snatch(!a.includes('anteater')));
 if(v==='cause'){scene(cause);if(/^no (?:harm|damage|injury)/.test(o))s.neg=true;if(/confusion|annoyance/.test(o))obj('😖')}
 if(/^(celebrate|congratulate|cheer)$/.test(v))scene(celebrate);
 if(v==='change'){
  if(c.includes('seasons'))scene(evolve('🌻','❄️'));
  else if(c.includes('mood'))scene(evolve('😞','😊'));
  else if(/colou?r/.test(c))scene(dye);
  if(/ways? .*shop/.test(o)){obj('🛒');scene(evolve('🏬','📱'))}
  if(o.includes('position')&&o.includes('desk'))scene(relocate(table));
  if(o.includes('room'))scene(relocate('🛋️'));
  if(c.includes('centuries')&&a.includes('town'))scene(evolve('🏘️','🏙️'));
  if(o.includes('schedule')||o.includes('plans'))scene(relocate('📆'));
  if(/shared? information/.test(o)){obj('📱');scene(evolve('📰','📱'))}
 }
 if(v==='charge'&&r.icon==='coin')scene(send('🪙',true,true));
 if(v==='charter')scene(reveal('🎟️'));
 if(v==='chase')scene(pair);
 if(v==='cheat')scene(evolve('🤝','❌'));
 if(v==='chew')scene(getFood(item()||'🥕'));
 if(v==='choke'||v==='gag')scene(reveal('😣'));
 if(v==='circulate'){
   if(a.includes('fan')&&o.includes('air'))subj(fan);
   scene(hoop(o.includes('air')?'💨':item()||'🔄'));
 }
 if(v==='clap')scene(waver('👏'));
 if(v==='clasp'||v==='clutch'||v==='grab'||v==='grasp')scene(evolve('🖐️','✊'));
 if(v==='complicate')scene(tangles);
 if(v==='classify')scene(split);
 if(v==='clean'&&/face/.test(o)&&/cat/.test(a)){obj('🐱');scene(waver('👅'))}
 if(v==='click')scene(point);
 if(v==='close'&&o.includes('book'))scene(flipBook);
 if(v==='collapse'&&a.includes('bridge'))scene(evolve('🌉','💥'));
 if(v==='collect'||v==='gather')scene(join);
 if(v==='come'){
   if(r.move==='receive')scene(send('🔑'));
   if(/foul smell|cold air|shaft of sunlight|dim light|cold draft|blood|income|richness/.test(a)){
    if(a.includes('draft')){subj(wind);place('🪟')}
    scene(motionFrom(/income/.test(a)?'💵':/light/.test(a)?'☀️':/blood/.test(a)?'🩸':/richness/.test(a)?'🍲':'💨'));
   }
   if(/wave/.test(a)){subj('🌊');scene(flow('🌊'))}
   if(/truck|bus/.test(a))scene(send(actor(),true));
   if(/light/.test(a)&&r.move==='start')scene(reveal('💡'));
   if(c.includes('ice cream'))scene(reveal('🍦'));
   if(c.includes('home'))scene(send('👣'));
   if(c.includes('downstairs'))scene(downstairs);
 }
 if(v==='commend')scene(reveal('👍'));
 if(v==='commit'&&o.includes('time'))scene(detail('⏰'));
 if(v==='commute'&&c.includes('train')){scene(send('🚆'));place('🏢')}
 if(v==='compensate'&&!c.includes('pay'))scene(evolve('📉','✅'));
 if(v==='compose'&&/song|music/.test(o))scene(waver('🎶'));
 if(v==='concern')scene(relation);
 if(v==='conclude'||v==='culminate')scene(finish);
 if(v==='condense'||v==='form'&&/condensation/.test(a))scene(evolve('💨','💧'));
 if(v==='confuse')scene(reveal('😵'));
 if(v==='conserve'||v==='protect')scene(enlarge('🛡️'));
 if(v==='contain'&&a.includes('grains')&&/fi(?:ber|bre)/.test(o))obj(vine);
 if(v==='consume'&&o.includes('electricity'))scene(evolve('🔋','🪫'));
 if(v==='control'&&/rage|temper|anger/.test(o))scene(evolve('😡','😌'));
 if(v==='convert'&&o.includes('garage'))scene(evolve('🚗','🛠️'));
 if(v==='convert'&&c.includes('metric units'))scene(ratio);
 if(v==='convey'&&o.includes('feelings'))scene(send('❤️'));
 if((v==='copy'||v==='duplicate')&&o.includes('file'))scene(evolve('📄','📑'));
 if(v==='cover'&&r.move==='cover')scene(uncover(/floor/.test(o)?'🟫':item()||'☀️'));
 if(v==='crawl'||v==='creep'){if(a.includes('baby'))subj('👶');scene(flow(actor()||'👣'))}
 if(v==='cruise'&&/ship|boat/.test(a))scene(flow('🚢'));
 if(v==='crunch')scene(evolve('❄️','👢'));
 if(v==='cross'&&s.cast.length)scene(c.includes('boat')?flow('🚣'):signal);
 if(v==='curl')scene(waver('➰'));
 if(v==='cure'||v==='heal')scene(heal);
 if((v==='cut'||v==='chop')&&item())scene(slice(item()));
 if(v==='dance'&&/^nor\b/.test(c))s.neg=true;
 if(v==='dart'||v==='dash')scene(send(actor()||'💨'));
 if(v==='deal'&&r.move==='deal')scene(finish);
 if(v==='decline'&&/断/.test(s.gloss))scene(reveal('🙅'));
 if(v==='decorate')scene(enlarge('🎀'));
 if(v==='deflate')scene(enlarge('🎈',true));
 if(v==='deflect')scene(canvas(({line,t})=>line(yellow,6,-33,28,0,0,-32*t,-28*t)));
 if(v==='deform'||v==='distort')scene(waver('〰️'));
 if(v==='delete'||v==='eliminate')scene(vanish(item()||'📄'));
 if(v==='deliver'&&item())scene(send(item()));
 if(v==='depart'&&actor())scene(send(actor()));
 if(v==='derive')scene(send('💡',true));
 if(v==='descend'&&a.includes('plane'))scene(canvas(({mark,t})=>mark('✈️',52*t-26,52*t-26,39)));
 if(v==='deserve')scene(reveal('🏅'));
 if(v==='design'||v==='devise')scene(drawStroke(o));
 if(v==='deviate'||v==='dodge')scene(canvas(({line,disk,t,b})=>{
   line(ink,3,-41,15,41,15);disk(0,15,7,yellow);disk(74*t-37,15-36*(v==='dodge'?b:t),8,blue);
 }));
 if(v==='die'&&/tree|plant|leaf/.test(a))scene(evolve('🌿','🍂'));
 if(v==='dig')scene(utensil);
 if(v==='drill')scene(drill);
 if(v==='grind')scene(grind);
 if(v==='hack'&&/tree|wood/.test(o))scene(waver('🪓'));
 if(v==='forge'&&/metal|tool/.test(o))scene(waver('🔨'));
 if(v==='dip')scene(canvas(({line,t,mark,g})=>{
   mark(item()||'🦶',0,40*t-24,42);
   g.fillStyle='#4eabe3aa';g.fillRect(-35,0,70,28);line(blue,4,-35,0,35,0);
 }));
 if(v==='disappear')scene(vanish(actor()||'⚫'));
 if(v==='discharge'||v==='drip'||v==='dribble'&&a.includes('water'))scene(pureWater);
 if(v==='dispatch')scene(send('👷'));
 if(v==='dispose'&&o.includes('batteries'))scene(evolve('🔋','♻️'));
 if(v==='disperse')scene(split);
 if(v==='dissolve')scene(evolve('🧂','💧'));
 if(v==='distil'||v==='distill')scene(pureWater);
 if(v==='distribute')scene(send(item()||'📦'));
 if(v==='disturb')scene(evolve('😴','😖'));
 if(v==='dive')scene(canvas(({mark,line,t,b})=>{line(blue,6,-41,27,41,27); mark('🏊',46*t-23,45*t-24-15*b,40)}));
 if(v==='divide'&&o.includes('students'))scene(split);
 if(v==='do'&&r.move==='do')scene(detail(item()||'✅'));
 if(v==='dominate')scene(enlarge('🏙️'));
 if(v==='double')scene(canvas(({mark,t})=>mark('×2',0,0,26+t*32)));
 if(v==='download')scene(canvas(({mark,arrow,t})=>{arrow(-26,-34,-26,29);mark('📄',10,t*49-26,37)}));
 if(v==='drag')scene(send(item()||'📦',true));
 if(v==='drain')scene(evolve('🌊','💧'));
 if(v==='draw')scene(/condemnation/.test(c)?reveal('👎'):drawStroke(o));
 if(v==='drink'&&/\b(?:dog|cat)\b/.test(a))scene(evolve('🥣','💧'));
 if(v==='drop'&&o)scene(gravity(item()||'📦'));
 if(v==='drown')scene(fill('🐾'));
 if(v==='dry'&&a.includes('ink'))scene(evolve('💧','🖋️'));
 if(v==='dump')scene(gravity(item()||'📦'));
 if(v==='earn')scene(send(/esteem/.test(o)?'🏅':'💵',true));
 if(v==='ease')scene(evolve('😰','😌'));
 if(v==='eat'||v==='graze'){
    const food=/grass/.test(o)||v==='graze'?'🌿':/breakfast/.test(o)?'🥞':/dinner|meal|food/.test(o)?'🍲':item()||'🍲';
    scene(getFood(food));
 }
 if(v==='embrace'&&o.includes('ideas'))scene(evolve('💡','🤲'));
 if(v==='emerge'&&a.includes('butterfly')){scene(evolve(bud,'🦋'));place(bud)}
 if(v==='employ')scene(reveal('🤝'));
 if(v==='encourage')scene(enlarge('👍'));
 if(v==='end'||v==='finish')scene(finish);
 if(v==='engage'&&o.includes('volunteer'))scene(support);
 if(v==='enjoy'){s.expression='happy';scene(enlarge('😄'))}
 if(v==='enrich')scene(evolve('🍂','🌱'));
 if(v==='enter'&&a.includes('sunlight'))scene(motionFrom('☀️'));
 if(v==='entertain')scene(evolve('🎵','😄'));
 if(v==='erupt')scene(erupt);
 if(v==='escape'&&/poverty/.test(o))scene(evolve('🪙','💵'));
 if(v==='escape'&&/cat/.test(a))scene(send('🐈'));
 if(v==='evoke')scene(evolve('💭','🏡'));
 if(v==='execute')scene(finish);
 if(v==='exist'&&c.includes('fancy'))scene(evolve('💭','🏰'));
 if(v==='expand')scene(enlarge(item()||'🖼️'));
 if(v==='experience'&&/growth/.test(o))scene(enlarge('📈'));
 if(v==='explain'){scene(note);r.genericNote=note}
 if(v==='explode')scene(sparks);
 if(v==='export')scene(send(item()||'📦'));
 if(v==='expose'&&o.includes('brick'))scene(uncover('🧱',true));
 if(v==='extinguish')scene(vanish('🔥'));
 if(v==='extract')scene(extract(item()||'🔧'));
 if(v==='fade')scene(enlarge(actor()||'🎵',true));
 if(v==='fake')scene(reveal('🎭'));
 if(v==='falsify'){scene(evolve('✅','❌'));if(a==='nobody')s.neg=true}
 if(v==='feature')scene(reveal('⭐'));
 if(v==='feed')scene(send('🌾',false,true));
 if(v==='feel'){
  const emotion=[[/pity/,'🥺','sad'],[/fresh/,'😄','happy'],[/shame/,'😳','upset'],[/shock/,'😱','afraid'],
   [/confident/,'💪','happy'],[/pain/,'😣','sad'],[/pulse/,'🫀',''],[/uncomfortable/,'😟','upset'],[/better/,'🙂','happy']].find(([re])=>re.test(c));
  if(emotion){scene(enlarge(emotion[1]));s.expression=emotion[2]}
  else if(c.includes('larger'))scene(enlarge('🛋️'));
  else if(c.includes('soft'))scene(caress);
 }
 if(v==='fill'){
  const symbol=c.includes('rainwater')?'💧':c.includes('happy')?'😄':c.includes('flowers')?'🌸':c.includes('melancholy')?'😢':c.includes('warmth')?'❤️':actor()||item();
  scene(fill(symbol));
 }
 if((v==='find'&&r.move==='find'||v==='discover')&&!s.neg)scene(discover(!o&&c.includes('shelter')?'🏠':item()||'✦'));
 if(v==='fit')scene(canvas(({disk,line,t})=>{line(ink,6,-24,0,-24,29,24,29,24,0);disk(0,42*t-34,17,blue)}));
 if(v==='fix'&&o.includes('paper'))scene(reveal('📌'));
 if(v==='flash'&&a.includes('lightning'))scene(enlarge('⚡'));
 if(v==='flap'||v==='flutter')scene(waver('🚩'));
 if(v==='flex')scene(waver('🦶'));
 if(v==='flee'&&!s.cast.length)scene(send(actor()||'💨'));
 if(v==='flick')scene(send(item()||'💨'));
 if(v==='flicker')scene(waver('🔥'));
 if(v==='flip'&&o.includes('page'))scene(flipBook);
 if(v==='float')scene(flow(actor()||'🍃'));
 if(v==='flop')scene(evolve('🐕','💤'));
 if(v==='flow'&&a.includes('cascade'))scene(gravity('💧'));
 if(v==='flush')scene(evolve('🙂','😳'));
 if(v==='fly'&&(o.includes('kite')||a.includes('bird')||a.includes('jet')))scene(canvas(({mark,line,t,b})=>{
   line(teal,3,-40,27,35,27);
   mark(o.includes('kite')?'🪁':actor(),48*t-24,7-t*20-7*b,45);
 }));
 if(v==='fold')scene(flipBook);
 if(v==='follow'){
   if(/moon/.test(a))scene(hoop(o.includes('orbit')?'🌎':'🌑'));
   else if(/command|conscience|precedent|process|instruction|principle/.test(o))scene(finish);
   else if(/lamb|dog/.test(a))scene(canvas(({mark,t})=>{mark(actor(),32*t-32,5,36);mark(/lamb/.test(a)?'🐑':'👣',32*t,0,37)}));
 }
 if(v==='form'&&/ensemble|quartet/.test(o))scene(join);
 if(v==='form'&&a.includes('river'))scene(wave);
 if(v==='freeze')scene(evolve('💧','🧊'));
 if(v==='frighten')scene(reveal('😱'));
 if(v==='fumble')scene(waver('🔑'));
 if(v==='furnish')scene(evolve('🪑','🛏️'));
 if(v==='fuss')scene(waver('😣'));
 if(v==='gain')scene(send(s.actors[1]?.p?'👥':item()||'➕',true));
 if(v==='gauge')scene(detail('📏'));
 if(v==='get'){
    if(r.move==='catch'&&a.includes('fish'))scene(network);
    if(/\btea\b/.test(o))scene(reveal('🍵'));
    if(/rid of/.test(c))scene(enlarge('💨',true));
    if(/light tan/.test(c))scene(shimmer);
    if(/power/.test(o))obj('⚡');
    if(r.icon==='parcel')scene(send(item()||'📦',true,true));
 }
 if(v==='give'||v==='grant'){
    if(/\banswers?\b/.test(o)&&!/(right|negative|correct|wrong)/.test(o))obj('💬');
    if(o.includes('eraser'))obj(canvas(({line})=>{line(red,41,-24,-12,14,5);line(blue,41,12,4,26,11)}));
    if(o.includes('pleasant sensation'))obj('☺️');
    if(o.includes('smile'))s.expression='happy';
    if(o.includes('change and receipt'))obj(band('💵','🧾'));
    if(r.icon==='parcel'&&!s.rig){
      if(/hug/.test(o))scene(enlarge('🤗'));
      else if(/smile/.test(o))scene(enlarge('🙂'));
      else scene(send(item()||'📦',false,true));
    }
    if(r.move==='emit')scene(mist);
    if(o.includes('contradictory'))scene(opinion);
 }
 if(v==='glide'&&a.includes('skater'))scene(send('⛸️'));
 if(v==='go'){
    if(/sun/.test(a)&&/down/.test(c))scene(sunDown);
    if(/connection/.test(a))scene(send('📅',true));
    if(/number of/.test(a))scene(enlarge('📈'));
    if(/light/.test(a)&&r.move==='vanish')scene(off);
    if(/driver/.test(a))scene(send('🚗'));
    if(/south/.test(c)&&a.includes('train'))scene(canvas(({mark,t})=>mark('🚆',0,-21+42*t,40)));
 }
 if(v==='govern'||v==='handle')scene(detail('📋'));
 if(v==='graduate')scene(reveal('🎓'));
 if(v==='greet'){s.expression='happy';scene(salute)}
 if(v==='grow'){
    if(/business/.test(a))scene(enlarge('📈'));
    else if(/coral/.test(a))scene(enlarge('🪸'));
    else if(/seed/.test(a))scene(evolve('🌱','🌼'));
 }
 if(v==='grumble'||v==='complain')scene(reveal('😠'));
 if(v==='guide')scene(canvas(({arrow,disk,t})=>{
   arrow(-38,18,0,18);arrow(0,18,25,-25);
   disk(32*t-20,14-25*t,7,blue);
 }));
 if(v==='hang')scene(canvas(({line,mark,t})=>{
   line(ink,6,-25,-33,25,-33);line(sand,4,0,-33,0,-16);
   mark(item()||'🖼️',0,28-24*t,47);
 }));
 if(v==='happen')scene(reveal('❗'));
 if(v==='harden')scene(evolve('🟫','🪨'));
 if(v==='harness'&&/wind/.test(o)){obj(wind);scene(evolve('💨','⚡'))}
 if(v==='hatch')scene(evolve('🥚','🐣'));
 if(v==='hear'&&/hardly/.test(c))scene(enlarge('🔈',true));
 if(v==='heave')scene(canvas(({mark,t})=>mark('📦',0,22-46*t,42)));
 if(v==='help'){
   if(/prevent|protect/.test(c))scene(enlarge('🛡️'));
   else if(/help.*heal/.test(c))scene(heal);
   else if(/strengthen/.test(c))scene(enlarge(/leg/.test(o)?'🦵':'💪'));
   else if(/help.*clean/.test(c))scene(waver('🧹'));
   else if(/carry/.test(c))scene(send(item()||'📦',false,true));
   else if(/with (?:this|the|my) bag/.test(c))scene(send('👜',false,true));
   else if(/keep.*flexible/.test(c))scene(waver('🦵'));
   else if(/build/.test(c))scene(enlarge(item()||'🏗️'));
   else scene(support);
 }
}
