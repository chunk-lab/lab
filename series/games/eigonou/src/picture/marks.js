// Small, flat-colour signs drawn at the same scale as the existing puppets.
// Only the fixed paths are cached. No per-sentence bitmap or animation is kept.
const curves=new Map();
export function drawMark(g,name,x,y,size,t=1){
 const navy='#213860',teal='#167d72',blue='#2b66bb',leaf='#629038',red='#d8404b',
   cream='#fff8dd',yellow='#fabc36',peach='#ffc787',orange='#df6726';
 function path(d,c,stroke,width=3){
   if(!curves.has(d))curves.set(d,new Path2D(d));
   const shape=curves.get(d);
   if(c){g.fillStyle=c;g.fill(shape)}
   if(stroke){g.lineWidth=width;g.strokeStyle=stroke;g.stroke(shape)}
 }
 function oval(cx,cy,rx,ry,c){
   g.beginPath();g.ellipse(cx,cy,rx,ry,0,0,2*Math.PI);
   g.fillStyle=c;g.fill();
 }
 const motion=Math.sin(Math.PI*t);
 g.save();g.translate(x,y);g.scale(size/40,size/40);g.lineJoin=g.lineCap='round';
 switch(name){
   case 'eye':
   case 'show':
     path('M-21 0Q0 -26 21 0Q0 26 -21 0Z',cream,navy,2.4);
     oval(4*t-2,0,10,11,blue);oval(4*t-2,0,5.8,7,navy);oval(4*t+1,-4,2.6,2.6,cream);
     if(name==='show')path('M-10 -13L-13 -19M0 -16V-23M10 -13L13 -19',null,orange,2.6);
     break;
   case 'ear':
     path('M-12 -2C-16 -24 20 -27 15 -4C13 5 7 4 6 11C5 21 -8 22 -10 11',peach,orange,3.6);
     path('M-5 -5C-5 -15 13 -13 7 -2C1 3 -3 3 -1 8',null,'#af5327',3);
     break;
   // The same point is enclosed by a person's reach or by the boundary
   // of a thing. No guesses about an object that has not appeared yet.
   case 'have':case 'include':{
     const owns=name==='have',cx=owns?1:0,cy=owns?-5:0;
     const reach=Math.min(1,t*1.35);
     oval(0,0,19.8,19.8,'#e5f4e9');
     g.beginPath();g.arc(0,0,19.8,-1.57,-1.57+Math.PI*2*(.3+.7*reach));
     g.strokeStyle=teal;g.lineWidth=1.7;g.stroke();
     if(owns){
       g.save();g.translate(0,3.7+3*(1-reach));g.scale(.78,.78);
       path('M-16 4L-8 0Q-5 -1 2 0Q6 0 4 3L1 4L13 -1Q20 -3 15 3L6 10Q3 12 -13 12Z',peach);
       path('M-6 4H1L4 3',null,'#d48c55',1.4);
       path('M-20 1L-12 0L-10 13L-18 15Z',blue);
       g.restore();
     }else{
       path('M-9 9L-14 15M9 -9L14 -15',null,teal,1.8);
       oval(0,0,12.4,12.4,cream);
     }
     const r=(owns?7:8)*(.65+.35*reach),y=cy-(1-reach)*3;
     oval(cx,y,r,r,'#e78226');oval(cx-.4,y-.6,r*.9,r*.88,yellow);
     oval(cx-2,y-2,r*.31,r*.25,cream);
     break;
   }
   case 'hand':
     path('M-18 4L-6 -3Q-2 -7 4 -5L11 -8Q18 -10 14 -5L8 -2L18 -4Q24 -4 13 4L0 12H-15Z',peach);
     path('M-21 2L-13 0L-10 14L-18 16Z',blue);
     path('M-5 3L5 1L10 -2',null,'#ce6937',1.6);
     break;
   case 'heart':
     g.scale(1+.1*motion,1+.1*motion);
     path('M0 17Q-20 4 -19 -6C-18 -17 -8 -20 0 -10C9 -22 20 -14 19 -5Q18 4 0 17Z',red);
     path('M-13 -7Q-12 -11 -8 -10',null,'#ffada1',2.5);
     break;
   case 'thought':
   case 'chat':
   case 'ask':
     if(name==='thought'){
       oval(-18,16,2.6,2.6,teal);oval(-12,11,4,4,teal);
       path('M-13 7C-24 6 -24 -8 -15 -9Q-14 -18 -5 -15Q3 -23 10 -14C22 -15 25 3 15 6Q7 12 1 8Q-7 13 -13 7Z',teal);
     }else path('M-21 -4Q-21 -18 0 -18Q21 -18 21 -4Q21 10 0 10L-13 18L-10 8Q-21 6 -21 -4Z',blue);
     if(name==='ask'){
       path('M-5 -9Q-4 -13 1 -13C8 -13 8 -7 3 -5Q0 -4 0 -2',null,cream,3.5);
       oval(0,3,2,2,cream);
     }else for(let i=-1;i<2;i++)oval(i*9,-3-2*motion*(i===0),2.8,2.8,cream);
     break;
   case 'blocks':
     path('M-17 -1H-2V16H-17Z',blue);
     g.save();g.translate(5*(1-t),0);path('M1 0H17V16H1Z',yellow);g.restore();
     g.translate(0,-8*(1-t));path('M-19 -4L0 -20L19 -4Z',red);
     break;
   case 'parcel':
     path('M-15 -7H15V16H-15Z',teal);path('M-19 -9H19V-2H-19Z',leaf);
     path('M-3 -9H3V16H-3Z',yellow);
     path('M0 -9Q-15 -11 -10 -17Q-6 -21 0 -9Q5 -21 10 -18Q16 -11 0 -9',null,yellow,3);
     break;
   case 'steps':
   case 'fast':
     for(let i=0;i<2;i++){
       g.save();g.translate(i?9:-9,i?-6:7);g.rotate(.36);
       g.globalAlpha*=.55+.45*(i?t:1-t);
       oval(0,-4,5.4,9,i?blue:teal);oval(0,9,4,4,i?blue:teal);g.restore();
     }
     if(name==='fast')path('M-18 -8L-12 -8M-21 -2H-17',null,orange,2);
     break;
   case 'leaf':
     path('M0 16Q-3 -2 1 -14',null,leaf,3.4);
     path('M0 6Q-17 7 -19 -8Q-3 -8 0 6',leaf);
     path('M0 0Q1 -17 18 -17Q17 -1 0 0',teal);
     break;
   case 'arrow':
     path('M-20 -5H1V-15L20 0L1 15V5H-20Z',teal);break;
   case 'fork':
     path('M-16 0H-4L12 12H3M12 12V4',null,'#a9acaa',4);
     path('M-16 0H-4L12 -14H3M12 -14V-5',null,teal,4);
     break;
   case 'anchor':
     oval(0,13,18,4,'#bfd9b2');
     path('M0 13C-6 4 -15 -3 -12 -11Q-9 -19 0 -19Q9 -19 12 -11C15 -3 6 4 0 13Z',red);
     oval(0,-8,6,6,cream);break;
   case 'play':
     oval(0,0,17,17,teal);path('M-5 -10L11 0L-5 10Z',cream);break;
   case 'stop':
   case 'wall':
     path('M-14 -17H14V17H-14Z',red);path('M-9 0H9',null,cream,5);break;
   case 'star':
     path('M0 -20L6 -7L21 -6L10 4L13 18L0 11L-13 18L-10 4L-21 -6L-6 -7Z',yellow,orange,1.5);break;
   case 'tool':
     path('M-17 10L3 -7Q2 -18 14 -18L8 -11L13 -6L20 -13Q21 -2 8 -1L-10 18Q-21 20 -17 10Z',blue);
     oval(-12,12,2.3,2.3,cream);break;
   case 'table':
     path('M-17 -4V15H-12L-11 -4M17 -4V15H12L11 -4','#995736');
     path('M-20 -4L-14 -12H14L20 -4Z','#ecba70');
     path('M-20 -4H20V1H-20Z','#ba733a');
     break;
   case 'pen':
     path('M-17 17L-13 4L8 -17L18 -7L-3 14Z',yellow);
     path('M-17 17L-15 9L-9 15Z',navy);path('M5 -14L10 -19L20 -9L15 -4Z',red);break;
   case 'book':
     path('M-21 -13Q-9 -17 0 -11Q9 -17 21 -13V14Q9 11 0 17Q-9 11 -21 14Z',blue);
     path('M-17 -17Q-9 -20 -1 -14V12Q-9 6 -17 9ZM17 -17Q9 -20 1 -14V12Q9 6 17 9Z',cream,teal,1.4);
     path('M-13 -9L-6 -7M-13 -3L-6 -1M13 -9L6 -7M13 -3L6 -1',null,teal,2);break;
   default:g.restore();return false;
 }
 g.restore();return true;
}
