// Palettes: floor, walls, joinery, textile, carpet, surround.
// All authoring logic stays here, outside both the town and the individual visits.
import {workshop,C} from './art.mjs';
const {paper,wood,dark,gold,leaf,light,sky,pink,berry,ink,blue,milk,mint}=C;
const palettes={
 sora:[0xc28860,0x96d5ff,0x436f9d,0x498aea,0x83c8ec,0xceedff],
 hana:[0xd89a78,0xffdece,0xa4575a,0xf780a4,0xffabb6,0xffe2e4],
 koharu:[0xd9ae85,0xd1edff,0x5b799d,0x78b6ec,0x75a7d2,0xd8f1fc],
 yuzu:[0xcda473,0xffedcd,0x8e4836,0xe44e4e,0xbfc883,0xf5e7c5],
 luna:[0x58447e,0x443966,0x302653,0x9665cd,0x653da0,0x191939],
 tetsu:[0xb17d58,0xe3caa4,0x5d4033,0x538773,0x6ca093,0xece0bf],
 hikari:[0xc39782,0xe5d5ef,0x675480,0xd94e91,0xbd98d4,0xe9dcff],
 shiori:[0xd3a07c,0xe7d9f6,0x896797,0xad83db,0xcabeec,0xeee2ff],
 maru:[0xb9824d,0xfcdfaf,0x844532,0x3c978e,0x7bc4a8,0xffe4bd],
 chunkkun:[0x93d4f9,0xa2d6ed,0x7cb7e7,0xf88ab2,0xffd277,0x91d8ff],
 baron:[0x724544,0x7b354c,0x492742,0xc5224d,0x9e1837,0x472337],
 choco:[0xae6759,0xffb7bc,0x763e39,0xf0698a,0xff8da0,0xffded6],
 mii:[0xcc956d,0xffedc5,0x91533d,0x87cbb5,0xf2be8f,0xffe6cc],
 gon:[0x9a694b,0xc1daca,0x664432,0xe2892b,0x77af98,0xdaebcc],
 suna:[0x9c775b,0xbad8d1,0x464d55,0x427b98,0xaac9cc,0xc7e9ed]
};
const tau=2*Math.PI;
// Each stop is choreographed with its furniture. [feet X, feet Z, heading].
// No collision mesh, bone measurements or inverse kinematics in the visitor.
const stops={
 sora:[[-1.229,-.656,-1.943,-.515],[1.123,-.407,.534],[-1.389,.421,-1.175]],
 hana:[[1.092,-.733,2.226,.591],[-1.167,-.633,-2.132],[1.691,.57,1.571]],
 koharu:[[-.969,-.788,-1.27],[2.028,-1.063,3.142,.797],[1.398,.24,1.571]],
 yuzu:[[-1.027,-.551,-1.62,-.451],[.201,-1.091,-2.549],[1.329,-1.085,2.045,.21]],
 luna:[[1.106,-.802,1.915],[1.342,.936,1.571],[-1.061,-.389,-1.993]],
 tetsu:[[-1.083,-.008,-2.037],[.294,-1.042,-.466],[1.486,.932,1.571]],
 hikari:[[-.121,-.732,-.238,-.478],[-1.233,-.833,-1.76],[1.067,.074,.181]],
 shiori:[[-1.411,-.942,.628],[-1.734,1.134,-1.571],[1.323,-.363,-1.981]],
 maru:[[-1.492,-.639,-2.648,-.781],[1.335,-.945,2.292],[1.23,.646,1.571]],
 chunkkun:[[-.789,-.402,-1.401],[.816,-.471,1.618],[1.077,.342,.977]],
 baron:[[-1.277,-.818,-.408],[.008,-.146,.021],[1.258,-.963,1.571]],
 choco:[[-.596,-.674,-1.924,-.532],[-1.173,.138,-1.306],[1.059,.532,1.571]],
 mii:[[-1.188,-1.042,-.621],[1.173,-1.315,1.571],[1.751,1.404,1.571]],
 gon:[[-.771,-.785,2.649],[.615,-1.034,-2.832,-.722],[1.419,.102,1.571]],
 suna:[[-1.349,.23,-.675],[.351,-.706,.731],[.037,-.511,1.575]]
};
// Final beats: stand clear of the reveal and frame it with the host.
// [host x,z,yaw, camera target x,y,z, zoom, camera yaw]
const finales={
 sora:[1.075,-.451,.547,1.67,1.028,-.623,1.771,-.281],
 hana:[.619,-.982,.107,1.355,1.511,-1.692,1.563,.177],
 koharu:[.873,-.619,.4,1.386,1.176,-1.214,1.636,-.113],
 yuzu:[-.978,-.547,.558,.12,1.468,-1.366,1.554,.121],
 luna:[-.948,.038,-.794,-1.759,.766,-.516,1.756,.218],
 tetsu:[-.864,-.71,.37,-.212,1.258,-1.252,1.655,.173],
 hikari:[.474,-.353,.46,1.236,1.381,-.819,1.529,-.166],
 shiori:[1.036,-.861,-.803,.295,1.513,-1.655,1.723,.258],
 maru:[.911,-.781,.568,1.42,1.169,-1.327,1.79,.164],
 chunkkun:[0,-.448,.037,0,1.613,-.548,1.357,.131],
 baron:[.694,-.302,.568,1.569,1.401,-1.236,1.588,-.12],
 choco:[-1.071,-.464,.574,-.319,1.188,-.85,1.753,.038],
 mii:[.992,.347,.862,1.812,.749,.826,1.647,-.31],
 gon:[1.164,-.675,-.702,.623,.932,-1.089,1.825,.181],
 suna:[-.105,-.838,-.681,-.46,1.337,-1.245,1.602,-.336],
};
export function furnish(id,catalog) {
 const a=workshop(palettes[id],id,catalog);
 const {groups,labels,sky:skies,bg,accent,trim,wall,local,moving,shape,box,ring,cone,sign,lit,glow,ball,cyl,shade,star,woodtop,room,
    table,dresser,plant,lamp,cup,book,pages,shelf,pillow,sofa:drawSofa,plush,cake,frame,matRound,screen,windowAt,lights}=a;
 const move=(prop,values,trigger,sec=1)=>[[prop,sec,values,trigger]];
 const toss=(x,y,z,i,fn)=>moving(x,y,z,move('position.y',[0,.24,0,.1,0],i,.86),fn);
 const reveal=(x,y,z,dx,fn)=>moving(x,y,z,move('position.x',[0,dx*.13,dx*.88,dx],3,1.09),fn);
 const cards=(x,y,z,n=4)=>{
   for(let k=0;k<n;k++)local(x+.15*k,y+k*.003,z,(k-1)*.14,()=>{
     box(paper,0,.015,0,.19,.018,.27);box(k%2?blue:berry,0,.03,0,.118,.015,.129);
   })
 };
 function computer(x,z,rgb){
   table(x,z,1.98,.916,.77,trim);
   box(ink,x,1.113,z-.18,.112,.68,.095);screen(x,1.41,z-.13,1.5,.81,0x1d2443);
   box(ink,x,.797,z+.21,.96,.056,.264);
   for(let k=0;k<3;k++)for(let j=0;j<10;j++)lit(rgb?(k===1?sky:pink):paper,x-.399+.089*j,.83,z+.123+.071*k,.076,.013,.05);
   ball(milk,x+.65,.818,z+.204,.156,.083,.188)
 }
 const {piece}=a;
 const sofa=(x,z,w,c,key='sofa')=>piece(key,x,z,w,.89,{sit:.538},()=>drawSofa(x,z,w,c));
 const loose=(key,draw)=>{moving(0,0,0,[],draw).seatProp='resident.'+id+'.'+key};
 const chair=(x,z,c=accent)=>local(x,0,z,-.25,()=>sofa(0,0,1.07,c));
 const bed=(x,z,c=accent)=>piece("bed",x,z,1.57,2.12,{lie:.78},()=>{
   shade(x,z,1.87,2.36);box(trim,x,.32,z,1.52,.32,2.12);
   for(let d of [-1,1])for(let e of [-1,1])box(trim,x+d*.667,.18,z+e*.96,.135,.36,.134);
   box(trim,x,.72,z-.997,1.57,1.114,.168);
   box(paper,x,.568,z,1.476,.24,2.046);
   box(c,x,.683,z+.31,1.512,.191,1.46);
   box(milk,x,.766,z-.34,1.538,.077,.191);ball(paper,x,.795,z-.68,1.068,.261,.472)
 });
 const papers=(x,y,z)=>{
   for(let i=0;i<4;i++){
     box(i===3?paper:0xf6d488,x,y+.009+i*.014,z,.515,.013,.391,.1*i-.21);
   }
   for(let k=0;k<4;k++)box(blue,x,y+.061,z+k*.06-.11,.326,.01,.012,.1)
 };
 const hat=(x,y,z,c)=>{
   cyl(c,x,y+.019,z,.471,.041,.47);ball(c,x,y+.087,z,.359,.24,.36);
   ball(c,x,y+.036,z+.163,.313,.052,.254)
 };
 const mugrack=(x,z)=>{
   dresser(x,z,1.81,.86);for(let h of [1.534,2.023]) {
     woodtop(x,h,z-.12,1.74,.382,trim);
     for(let d of [-.5,0,.5])cup(x+d,h+.064,z-.115,d?accent:paper);
   }
   plant(x+.55,.933,z,.53,true)
 };
 const notice=(x,y,z,w,h,col=paper)=>{
   box(trim,x,y,z,w,h,.075);box(col,x,y,z+.045,w-.108,h-.108,.035)
 };
 const arrow=(x,y,z,d,col)=>{box(col,x,y,z,.42,.065,.05);for(let n of [-1,1])box(col,x+d*.15,y+.058*n,z,.2,.052,.052,0,-d*n*.753)};
 const clock=(x,y,z)=>{
   cyl(trim,x,y,z,.52,.075,.52,0,0,Math.PI/2);cyl(paper,x,y,z+.043,.46,.041,.46,0,0,Math.PI/2);
   box(ink,x,y+.086,z+.07,.026,.188,.022);box(ink,x+.068,y,z+.07,.15,.03,.024)
 };
 if(id==='sora'){
   room({window:false,stone:true});
   // Pixel skyline above the couch and a segmented game mat.
   box(0x203960,0,2.087,-2.577,2.04,1.736,.109);
   for(let j=0;j<9;j++){
     const h=.23+((j*7)%5)*.132;
     box(blue,(j-4)*.211,1.38+h/2,-2.502,.199,h,.063);
     for(let i=0;i<3;i++)if(i*.174+.14<h)lit(i%2?light:mint,(j-4)*.211,1.474+.174*i,-2.459,.067,.069,.018);
   }
   for(let i=-2;i<=2;i++)for(let j=0;j<3;j++)if(Math.abs(i)+j<4&&!(j===2&&!i))
     lit(pink,i*.108,2.423+j*.108,-2.485,.108,.108,.067);
   box(0x245798,0,.01,.63,3.57,.025,2.376);
   for(let i=-2;i<=2;i++)for(let j=-1;j<=1;j++)box((i+j)%2?sky:0x77d1ec,i*.687,.029,.63+j*.747,.664,.014,.72);computer(-2.03,-1.79,false);
   sign(-2.03,1.44,-1.84,1.264,.47,'PLAY   02',milk,blue);
   toss(-2.05,.86,-1.552,0,()=>{ball(ink,0,0,0,.38,.113,.226);for(let i of [-1,1])ball(i>0?gold:pink,i*.1,.046,0,.055,.045,.055)}).putDown="controller";
   shelf(2.26,-2.28,1.54,3);plant(2.62,1.69,-2.19,.58);
   table(2.33,-.877,1.48,.823);pages(2.27,.77,-.84);cup(2.864,.78,-.91,0xffa21a);
   notice(-2.02,2.36,-2.484,1.732,.834,0x275b79);
   sign(-2.02,2.373,-2.4,1.55,.49,'I can     +     fly !',milk,0x275b79);
   sofa(0,-2.036,2.21,accent);pillow(.55,.836,-2.04,light);
   table(-2.336,.836,1.157,.847,.46);cyl(milk,-2.36,.48,.88,.548,.027,.548);
   for(let i=0;i<5;i++)toss(-2.539+i*.09,.517+i*.016,.894+i%2*.048,2,()=>{
     cyl(0xd9924b,0,0,0,.175,.047,.175);for(let d of [-.036,.03])ball(dark,d,.025,d,.042,.016,.042)
   });
   local(2.42,0,.798,.14,()=>{box(blue,0,.204,0,.82,.36,.61);box(paper,0,.445,0,.875,.134,.659);plush(0,.51,0,light,.85)});
   moving(2.27,.78,-.88,move('rotation.z',[0,1.42,3.08],3),()=>box(0xffefd5,.165,.097,0,.329,.019,.44))
 }
 if(id==='koharu'){
   room({window:false});
   windowAt(-.248,2.266,2.28,1.018,false,false);
   for(let j=0;j<3;j++)box(trim,-.242,2.791-.124*j,-2.382,2.427,.088,.046);
   for(let j=0;j<4;j++)box([milk,pink,light,mint][j],-.875+j*.389,1.433,-2.565,.29,.335,.024,0,.08*j-.1);shelf(-2.28,-2.278,1.483,5);table(-2.14,-1.08);papers(-2.326,.763,-1.15);book(-1.628,.763,-1.027,.4,blue);
   computer(2.034,-1.713,true);
   for(let k=0;k<2;k++){
     const x=1.5+k*1.12;
     box(ink,x,1.053,-1.688,.236,.49,.22);ring(sky,x,1.09,-1.55,.144,.145,.1)
   }
   sign(2.034,1.43,-1.748,1.312,.557,'RANK  02',0x8af9fa,0x1e264a);
   moving(1.51,1.204,-1.735,move('scale.x',[.16,.5,.8,1],1,1.28),()=>lit(pink,.531,0,0,1.06,.04,.024));
   lights(2.046,2.84,-2.45,1.746);
   dresser(0,-2.137,1.929,.71);plant(.67,.79,-2.12,.52);clock(-.53,1.089,-2.02);
   local(-2.48,0,.983,.42,()=>{sofa(0,0,1.122,blue);loose("sofa",()=>book(0,.56,.159,.48,paper))});
   table(2.306,.26,1.32,.89,.6);cup(2,.61,.279,leaf,true);
   toss(2.56,.614,.306,2,()=>{cyl(paper,0,.02,0,.39,.052,.385);shape('shade',0xffca5d,0,.144,0,.273,.22,.273);cyl(wood,0,.252,0,.17,.027,.17)});
   moving(2.03,1.93,-2.013,move('position.y',[0,.25,.41],3),()=>{star(0,0,0,.205);star(.44,.06,0,.12);star(-.44,.06,0,.12)})
 }
 if(id==='hana'){
   room({});bed(-2.209,-1.24);loose("bed",()=>plush(-2.174,.782,-1.344,0xf5c575,.983));lights(-1.82,2.85,-2.323,2.445);
   notice(2.123,2.082,-2.477,1.823,1.426,0xb27957);
   for(let j=0;j<2;j++)for(let i=0;i<3;i++){
     let x=1.589+i*.534,y=2.385-j*.57;frame(x,y,-2.368,.432,.47,[mint,sky,pink,gold,blue,milk][j*3+i]);ball(berry,x,y+.21,-2.29,.063,.063,.07)
   }
   dresser(2.112,-2.066,1.735);cake(2.034,.903,-2.066);plant(2.62,.904,-2.09,.48,true);
   table(0,-2,1.992,.829,.56);book(-.49,.57,-2,.66,accent);papers(.42,.57,-1.94);
   pillow(-2.429,.338,.792,milk,-.23);pillow(-2.19,.292,1.102,pink,.33);
   cyl(berry,2.488,.316,.72,.531,.632,.531);ring(paper,2.488,.516,.72,.52,.52,.52,0,0,1.571);
   moving(2.488,.583,.72,move('position.y',[0,.53,.12,0],2),()=>{
     cyl(gold,0,.353,0,.055,.99,.055);cone(sky,0,.32,0,.302,1.028,.27);ring(gold,0,.901,0,.209,.235,.175)
   });
   moving(2.114,2.28,-2.295,move('position.y',[0,.456,.482],3),()=>star(0,0,0,.167));
   plant(-2.58,0,1.9,.689,true)
 }
 if(id==='yuzu'){
   room({tatami:true,stone:true,window:false});
   windowAt(.02,1.764,3.01,2.25,false,false);
   for(let s of [-1,1]){box(paper,s*2.343,1.678,-2.41,1.48,2.649,.082);
     for(let k=0;k<5;k++)box(trim,s*(1.601+k*.367),1.706,-2.352,.043,2.699,.06);
     for(let k=0;k<7;k++)box(trim,s*2.334,.415+k*.429,-2.335,1.525,.035,.075);
     box(trim,s*2.343,.197,-2.271,1.48,.4,.23)
   }
   woodtop(0,.058,-2.025,6.34,.86,trim);
   local(-2.21,0,-.71,.08,()=>{
     piece("kotatsu",0,0,1.8,1.296,{top:.581},()=>{
     shade(0,0,2.23,1.657);
     for(let j=0;j<3;j++)box([accent,berry,accent][j],0,.134+.112*j,0,1.8-.067*j,.161,1.296-.074*j);
     woodtop(0,.521,0,1.666,1.15,0x774739)});cup(-.394,.59,.112,0x9ab779,true);
     cyl(paper,.224,.6,.117,.45,.027,.45);
     for(let i=0;i<3;i++)ball([pink,paper,mint][i],.088+i*.141,.694,.117,.145,.14,.145);
     box(wood,.271,.685,.117,.733,.018,.018)
   });
   for(let k=0;k<3;k++)moving(-1.104+k*.46,2.573,-2.094,move('rotation.z',[-.128,.13,-.128],null,3+k*.4),()=>{
     cyl(gold,0,.19,0,.018,.446,.018);ball(milk,0,0,0,.18,.18,.18);cone(milk,0,-.184,0,.317,.311,.317);cyl(accent,0,-.069,0,.15,.043,.15);
     for(let s of [-1,1])ball(ink,s*.034,-.012,.08,.024,.024,.021)
   });
   dresser(2.249,-1.50,1.49,.58);plant(1.929,.649,-1.326,.66,true);
   lamp(2.48,0,.315,1.128);piece("zabuton",2.449,1.581,1,.924,{sit:.175},()=>box(accent,2.449,.094,1.581,1,.162,.924));
   // Sky at -2.518, sash at -2.488. Keep the arc between these two planes.
   moving(.02,1.79,-2.505,move('scale.y',[.001,.85,1,1,1,.001],3,6),()=>{
     for(let k=0;k<5;k++)for(let j=0;j<30;j++){
       const t=Math.PI*(j+.5)/30;
       lit([pink,gold,light,leaf,sky][k],(1.21-k*.073)*Math.cos(t),(.91-k*.073)*Math.sin(t),0,.074,.134,.005,0,t)
     }
   }).hidden=true
 }
 if(id==='luna'){
   room({night:true,window:false});
   ball(0x152352,0,2.101,-2.565,1.918,1.912,.14);
   ring(gold,0,2.101,-2.448,1.954,1.954,.325);
   glow(milk,.341,2.422,-2.433,.52,.52,.053);
   ball(0x152352,.45,2.48,-2.394,.449,.449,.057);
   for(let i=0;i<6;i++)star(-.573+i*.174,2.195+.408*Math.sin(i*1.2),-2.393,.048,light);
   bed(-2.198,-1.231,0x714bc0);pillow(-2.13,1.03,-1.906,0xfe98bd);
   for(let i=0;i<13;i++)star(-2.824+(i%5)*.292,.804,-1.39+Math.floor(i/5)*.368,.058,light);
   for(let i=0;i<3;i++)moving(-2.541+i*.314,.055,-.58,move('position.z',[0,.124,.612,1.071],3,1.33),()=>book(0,0,.1,.389,[berry,pink,milk][i],.21*i));
   dresser(.07,-2.151,1.889,.813);cup(.477,.891,-2.092,mint,true);cake(-.392,.898,-2.096);
   for(let i=0;i<24;i++){let x=-2.965+i%12*.537,y=2.865-Math.abs(Math.sin(i*19))*.415-(i>11?.63:0);
     if(Math.abs(x)>1.19)star(x,y,-2.309,.071+(i%3)*.038,light)
   }
   for(let s of [-1,1]){cyl(gold,s*1.397,2.923,-1.78,.02,.59,.02);glow(light,s*1.397,2.611,-1.78,.252,.252,.252)}
   local(2.147,0,-1.295,-.37,()=>{
     for(let i=0;i<3;i++)local(0,0,0,i*tau/3,()=>cyl(gold,.192,.526,0,.048,1.163,.048,0,.368));
     moving(0,1.168,0,move('rotation.z',[0,.3,.046,0],0,1.68),()=>{
       cyl(0x654c97,0,.15,0,.311,1.296,.311,0,-1.049);cyl(gold,.524,.454,0,.398,.209,.398,0,-1.049);cyl(sky,.628,.51,0,.308,.036,.308,0,-1.049);
       cyl(gold,-.56,-.176,0,.138,.32,.137,0,-1.049)
     })
   });
   table(2.26,1.072,1.332,.797,.544);cyl(gold,2.258,.626,1.072,.485,.107,.485);
   moving(2.258,.912,1.072,move('position.y',[0,.073,0],null,2.88),()=>{glow(0xa994ff,0,0,0,.525,.525,.525);ball(milk,-.077,.121,.225,.084,.093,.047)});
   matRound(-2.343,1.29,1.402,1.217,0x9e649c);pillow(-2.452,.317,1.193,accent)
 }
 if(id==='tetsu'){
   room({window:false,stone:true});
   // A low bookcase below the sunset rather than two full-height stacks.
   windowAt(.57,1.984,3.42,1.802,false,false);
   shelf(-2.242,-2.286,1.794,5);shelf(2.211,-2.293,1.8,2);
   for(let j=-2;j<=2;j++){
     box(j%2?0x6b8671:0x517766,0,.014,.58+j*.51,3.52,.019,.5);
     for(let k of [-1,1])box(light,1.584*k,.026,.58+j*.51,.04,.006,.52)
   };
   for(let s of [-1,1])local(s*2.256,0,-.517,-s*.316,()=>{
     const key=s===1?'amber':'green';
     sofa(0,0,1.352,s===1?0xd7a25b:0x478774,key);loose(key,()=>book(0,.573,.15,.4,s===1?leaf:gold))
   });
   table(0,-2.02,1.824,.939,.705);pages(0,.716,-2);lamp(.699,.71,-1.98,.583);
   plant(-2.484,0,1.443,1.18);
   table(2.334,1.231,1.182,.719,.61);cup(2.54,.628,1.223,mint,true);
   moving(2.044,.968,1.222,move('rotation.z',[0,1.675,Math.PI],2,1.4),()=>{
     for(let s of [-1,1]){box(dark,0,s*.24,0,.293,.053,.24);cone(light,0,s*.112,0,.214,.215,.214,0,s>0?Math.PI:0)}
   });
   for(let s of [-1,1])moving(s*.49,1.12,-1.666,move('position.y',[0,.38,0],3),()=>arrow(0,0,0,s,trim))
 }
 if(id==='hikari'){
   room({window:false,stone:true});notice(-.502,1.598,-2.452,3.69,2.765,0x8eadc7);
   for(let i=0;i<3;i++){box(0xe3faff,-1.73+i*1.114,1.718,-2.335,.1,1.708,.028,0,-.47);box(0xc1daea,-1.646+i*1.114,1.826,-2.33,.038,1.388,.024,0,-.47)}
   for(let s of [-1,1])for(let k=0;k<7;k++)glow(0xffeda6,-.502+s*1.814,.497+k*.37,-2.326,.105,.105,.108);
   box(trim,2.202,1.385,-2.158,1.726,2.77,.775);box(0x382944,2.202,1.413,-1.751,1.551,2.509,.06);
   cyl(gold,2.2,2.39,-1.615,.047,1.593,.044,0,1.571);
   for(let i=0;i<3;i++){
     const x=1.71+i*.492,c=[pink,blue,0xffedbb][i];
     ring(gold,x,2.3,-1.631,.134,.185,.14);box(c,x,1.87,-1.63,.384,.667,.137);
     cone(c,x,1.333,-1.601,.638,1.102,.306);box(gold,x,1.569,-1.515,.44,.08,.044);star(x,1.984,-1.551,.104)
   }
   for(let d of [-1,1]){
     moving(2.2+d*.84,1.4,-1.496,move('rotation.y',[0,.14*d,1.583*d],3,1.232),()=>{
       box(0xc4b0d6,-d*.418,0,0,.83,2.65,.089);box(gold,-d*.733,0,.072,.051,.253,.064)
     })
   }
   dresser(-2.413,-1.077,1.345,.753);hat(-2.41,.83,-1.093,ink);
   for(let d of [-1,1]){box(trim,2.63,.449,d*.571+.303,.431,.902,.566);for(let y of [.319,.67])cyl(ink,2.63,y,d*.571+.598,.299,.058,.299,0,0,1.571)}
   for(let i=0;i<5;i++)for(let j=0;j<4;j++){
     const c=[0x956dc8,0xb485ce,0x9b89d8,0xd4b0ea][(i+3*j)%4];
     box(c,(i-2)*.777,.012,(j-1.36)*.782,.761,.027,.767);
     if((j+i)%2)box(0xffdbbc,(i-2)*.777,.032,(j-1.36)*.782,.186,.011,.043)
   }
   lamp(-2.58,0,.87,1.53);lights(-.55,3.07,-2.186,3.877);
   moving(-2.237,1.518,-1.066,move('rotation.z',[0,.177,-.157,0],0,1.123),()=>star(0,0,0,.141))
 }
 if(id==='shiori'){
   room({window:false});
   windowAt(0,1.848,1.902,1.846,false,true);

   // Brass library ladder on the far right.
   for(const x of [2.255,2.87])box(gold,x,1.392,-1.887,.057,2.85,.07,0,0,-.102);
   for(let i=0;i<7;i++)box(trim,2.563,.268+.37*i,-1.766-.037*i,.627,.068,.076);piece("library",-2.195,-2.293,1.831,.48,{},()=>shelf(-2.195,-2.293,1.831,5));shelf(2.198,-2.293,1.826,5);
   local(-2.833,0,-.871,1.571,()=>shelf(0,0,1.804,4));
   chair(2.371,-.679);lamp(2.757,0,.386,1.53);
   table(-.04,-1.997,1.899,.85,.682);cup(-.582,.703,-2.004,0xbc94be,true);pages(.095,.696,-2);
   local(-2.37,0,1.022,.24,()=>{
     table(0,0,1.205,.995,.46);
     moving(0,.63,0,move('rotation.z',[-.12,.127,-.12],null,3.77),()=>{
       box(trim,0,-.11,0,.83,.075,.308);
       ball(milk,0,.249,0,.615,.316,.265);ball(milk,.223,.432,0,.227,.467,.225,0,-.378);
       ball(milk,.387,.598,0,.369,.186,.217,0,-.29);cone(milk,.28,.719,0,.074,.174,.081);
       ball(dark,.381,.635,.095,.041,.042,.027);ball(0xeb9fbe,-.32,.237,0,.164,.365,.11,0,-.482);
       for(let i of [-1,1])for(let j of [-1,1])cyl(milk,i*.186,.07,j*.082,.071,.28,.071);
       box(berry,0,.4,0,.253,.045,.321)
     })
   });
   for(let i=0;i<5;i++)book(2.315,.03+i*.113,1.69,.718,[berry,paper,accent,mint,pink][i],i*.212)
   moving(0,2.292,-2.505,[...move('position.x',[-.58,-.47,0,.47,.58],3,4),
     ...move('scale.x',[.001,1,1,1,.001],3,4)],()=>{
     for(let i=-1;i<=1;i++)glow(milk,.154*i,0,0,.29,i?.176:.269,.006)
   }).hidden=true
 }
 if(id==='maru'){
   room({stone:true,window:false});
   windowAt(0,2.31,1.814,.995,false,false);
   for(let i=0;i<5;i++)box(trim,0,1.2+i*.1,-2.545,1.91,.079,.101);
   notice(-2.069,1.997,-2.483,1.958,1.803);
   for(let i=0;i<4;i++){
     const x=-2.753+i*.44;
     box(wood,x,1.98,-2.34,.086,.788,.066,0,.094);box(i===1?gold:ink,x,2.349,-2.31,.295,.136,.099)
   }
   piece("workbench",-2.069,-1.569,1.951,1.156,{top:.793},()=>table(-2.069,-1.569,1.951,1.156,.793));
   for(let k=0;k<3;k++)box([light,wood,0xcc8053][k],-2.11,.857+k*.076,-1.667,1.393,.069,.236,.123*k);
   moving(-1.714,.846,-1.332,[],()=>{
     box(wood,0,.284,0,.076,.555,.074);box(ink,0,.557,0,.39,.146,.127)
   }).putDown="hammer";
   shelf(2.246,-2.076,1.51,4,0xe1ae69,false);
   for(let k=0;k<3;k++)box([wood,light,trim][k],2.42+k*.17,1.006,-1.398,.156,2.151,.156,0,-.12);
   table(2.277,.756,1.556,.922,.742);box(blue,2.249,.757,.742,1.211,.046,.699,.036);
   for(let k=0;k<5;k++)box(paper,2.258,.792,.532+k*.104,.758,.01,.014);
   for(let i of [-1,1])box(paper,2.238+i*.377,.794,.738,.014,.01,.492);
   dresser(0,-2.054,1.886,.721);plant(.606,.804,-2.153,.498);cup(-.622,.792,-2.045,ink);
   box(berry,-2.491,.208,.649,.987,.39,.576);box(trim,-2.491,.411,.649,1.04,.078,.633);ring(ink,-2.484,.44,.649,.412,.277,.12);
   reveal(1.636,1.155,-1.793,.293,()=>{book(0,0,0,.481,0xb88cd2);book(0,.106,0,.39,mint)}).hidden=true
 }
 if(id==='chunkkun'){
   room({skyRoom:true,stone:true});
   for(let i=0;i<7;i++)ring([0xff7292,0xffa75e,0xffe676,0x7ad9a2,0x73ccff,0x8298ee,0xc09beb][i],0,1.131,-2.438,4.32-i*.286,4.32-i*.286,1.114);
   for(let i=0;i<2;i++)for(let j=0;j<8;j++)ball(i?milk:0xcfefff,(j-3.5)*.902,i*.412,-2.264,1.364,1.233+Math.sin(j*3.845)*.42,1.181);
   for(let s of [-1,1])moving(3.075*s,0,0,move('position.x',[0,-s*.371],'rain',1),()=>{
     for(let i=0;i<6;i++)ball(i%2?milk:0xd8f3ff,0,.198,-2.173+i*.806,1.093,1.21+Math.cos(i*2)*.566,1.286);
   });
   for(let j=0;j<8;j++)for(let i=0;i<9;i++)ball(0xedfcff,(i-4)*.74,-.184,(j-3.5)*.666,1.003,.555,.97);
   ring(paper,0,3.262,-.66,2.96,2.04,.98,0,0,1.571);
   for(let i=0;i<5;i++)moving(-2.468+i*1.22,2.214+i%2*.363,-1.947,move('position.y',[0,.262,0],null,2.871+i*.171),()=>star(0,0,0,.138+i%2*.044));
   local(-1.993,0,-1.058,0,()=>{
     piece("pudding",0,0,2.039,1.866,{top:1.079},()=>{
     shade(0,0,2.29,2.1);cyl(paper,0,.26,0,2.039,.196,1.866);shape('shade',0xffcd53,0,.656,0,1.759,.651,1.615);
     cyl(0xbf613d,0,1.017,0,1.188,.124,1.084)});
     toss(-.252,1.109,-.182,0,()=>{ball(milk,0,.086,0,.602,.272,.522);ball(berry,0,.276,0,.19,.199,.19)})
   });
   local(2.082,0,-.913,.06,()=>{
     shade(0,0,1.95,1.8);ball(milk,0,.394,0,1.683,.816,1.523);ball(sky,0,.62,0,1.474,.432,1.319);
     // Pack bubbles with the same beat into one pair of instanced draws.
     for(let k=0;k<4;k++)moving(0,.831,0,move('position.y',[0,.254+k*.13,0],null,1.77+k*.23),()=>{
       for(let i=k;i<13;i+=4){
         const x=.551*Math.cos(i*2.4),z=.428*Math.sin(i*2.4),c=[paper,pink,mint,light,sky][i%5];
         glow(c,x,0,z,.291,.278,.296);ball(milk,x-.054,.056,z+.108,.058,.047,.062)
       }
     })
   });
   for(let k=0;k<3;k++){cyl(k===1?pink:paper,-2.398+k*.201,.307+k*.224,1.031,.949,.367,.814,0,.126)}
   local(2.123,.24,1.32,-.429,()=>{
     ball(gold,0,.716,0,1.016,1.361,.201);ball(0xb0e3ff,0,.731,.066,.876,1.207,.15);
     for(let d of [-1,1])ball(milk,d*.135,.644,.152,.339,.255,.128)
   })
 }
 if(id==='baron'){
   room({window:false,night:true,stone:true});
   box(gold,0,.027,.023,2.386,.055,5.246);box(accent,0,.062,.021,2.179,.022,5.242);
   for(let d of [-1,1])for(let i=0;i<12;i++)box(gold,d*.952,.081,-2.147+i*.404,.088,.014,.09,.78);
   for(let i=0;i<5;i++)cyl(i%2?0x92253d:berry,(i-2)*.418,1.556,-2.385,.593,3.092,.377);
   star(0,2.593,-1.88,.32);
   local(0,.07,-1.64,0,()=>{
     piece("throne",0,.22,1.623,1.1,{sit:.538},()=>{
     box(gold,0,1.102,-.33,1.442,2.168,.23);box(berry,0,1.107,-.194,1.266,1.969,.159);drawSofa(0,.22,1.623,accent);
     for(let i=-1;i<2;i++)for(let j=0;j<3;j++)ball(gold,.309*i,1.232+j*.324,-.087,.058,.058,.054);
     for(let i of [-1,1]){cyl(gold,i*.68,1.088,-.241,.084,2.215,.09);ball(gold,i*.68,2.197,-.243,.201,.207,.202)}
     });
   });
   shelf(-2.16,-2.17,1.662,3,trim,false);
   for(let i=0;i<3;i++)for(let j=0;j<3;j++){
     const x=-2.66+i*.496,y=.186+j*.49;
     cyl(gold,x,y+.17,-2.085,.046,.275,.046);box(ink,x,y+.039,-2.085,.243,.061,.165);
     cone(gold,x,y+.262,-2.085,.277,.263,.231,0,Math.PI);
     for(let s of [-1,1])ring(gold,x+s*.108,y+.251,-2.085,.117,.15,.077)
   }
   sign(-2.172,2.2,-2.304,1.587,.459,'WIN  ×  99',gold,trim);
   notice(2.176,1.606,-2.446,1.832,2.716,ink);
   for(let k=0;k<3;k++)sign(2.167,1.347+k*.43,-2.338,1.293,.323,['try again','in the park','a big'][k]);
   reveal(2.169,1.548,-2.198,-1.683,()=>{box(trim,0,0,0,1.857,2.841,.17);box(gold,0,0,.096,1.558,2.517,.043);box(0x784477,0,0,.139,1.459,2.408,.059);star(0,.452,.199,.369);box(gold,0,-.258,.226,.819,.05,.067)});
   table(2.249,-.809,1.516,.968,.653);cards(1.61,.668,-.821,5);
   table(-2.267,.712,1.378,.824,.636);cake(-2.51,.65,.657,0x673427);cup(-1.97,.654,.751,gold,true);
   cyl(gold,0,2.869,.067,.046,.625,.045);ring(gold,0,2.547,.067,.806,.793,.321,0,0,1.571);
   for(let i=0;i<7;i++){const a=i*tau/7;glow(light,Math.sin(a)*.409,2.609,Math.cos(a)*.4+.067,.122,.246,.12)}
 }
 if(id==='choco'){
   room({window:false});lights(0,3.012,-2.201,5.99,18);
   notice(.064,1.941,-2.431,2.601,1.401,milk);sign(.064,2.219,-2.342,1.99,.386,'本日のお題',berry,milk);
   for(let i=0;i<3;i++){box([sky,pink,light][i],-.621+i*.676,1.673,-2.343,.538,.408,.045,0,i*.172-.176);ball(berry,-.642+i*.676,1.795,-2.302,.065,.065,.04)}
   sofa(-2.132,-1.528,1.766,pink);for(let j=0;j<3;j++)toss(-2.635+j*.484,.557,-1.479,0,()=>plush(0,0,0,[light,0xaf7c5c,paper][j],.819)).seatProp="resident.choco.sofa";
   for(let i=0;i<3;i++){
     const x=1.672+i*.431;
     cyl(ink,x,.592,-1.296,.049,1.178,.049);cyl(ink,x,.034,-1.296,.323,.069,.321);
     ball([ink,berry,dark][i],x,1.19,-1.287,.119,.168,.133)
   }
   table(-2.263,.532,1.416,.982,.667);cake(-2.619,.676,.471,dark);cake(-1.968,.676,.529,dark);
   sign(-2.252,.424,1.024,1.398,.313,'ごほうび  反省会',milk,trim);
   dresser(2.327,.677,1.334,.813);
   for(let k=0;k<3;k++)moving(1.949+k*.377,.911,.673,move('position.x',[0,0,-.056,0],2,1.6),()=>{box([mint,light,pink][k],0,.173,0,.338,.338,.339);box(milk,0,.182,0,.067,.349,.348);ring(berry,0,.39,0,.225,.113,.121)});
   moving(0,-.686,-1.793,move('position.y',[0,1.44,1.86,1.4,1.73],3,1.535),()=>{box(ink,0,0,0,1.074,.529,.372);sign(0,0,.213,.938,.398,'一本！',gold,berry)})
 }
 if(id==='mii'){
   room({window:false,stone:true});
   windowAt(.05,2.095,2.242,1.554,false,false);
   for(let i=-4;i<=4;i++){
     const color=i%2?0xb04b3c:milk;
     box(color,.059+.274*i,2.894,-2.241,.275,.099,.72,0,0,.29);
     ball(color,.059+.274*i,2.736,-1.915,.277,.289,.074)
   }
   matRound(-.34,.383,3.35,2.818,0xd6a162);
   cyl(0xffdda3,-.34,.055,.383,2.721,.007,2.293);mugrack(-2.137,-2.08);
   box(0xa55234,-2.39,1.347,-1.996,.768,.776,.484);box(ink,-2.39,1.217,-1.781,.554,.424,.222);cup(-2.388,.953,-1.624,paper,true);
   cyl(gold,-2.44,1.664,-1.692,.056,.551,.056,0,1.57);
   sofa(.09,-1.897,2.054,accent);pillow(.582,.832,-1.89,light,.13);
   table(2.215,-1.224,1.607,1.099,.682);cards(1.662,.699,-1.178,5);cup(2.693,.715,-1.521,milk);
   for(let i=0;i<3;i++)toss(1.601+i*.24,.718,-.94,1,()=>box(berry,0,0,0,.201,.026,.146));
   local(-2.429,0,.42,.24,()=>{sofa(0,0,1.351,0xffbd89,"chair");lamp(-.393,0,-.773,1.38)});
   matRound(2.37,1.275,1.313,1.53,berry);cyl(trim,2.247,.126,1.586,.574,.184,.574);
   ring(gold,2.247,.224,1.586,.5,.5,.41,0,0,1.571);
   ball(0x394f78,2.247,.545,1.586,.594,.59,.594);
   for(let i=0;i<3;i++)ball(ink,2.175+i*.063,.724+i%2*.072,1.821-i%2*.054,.043,.04,.04);
   for(let i=-1;i<=1;i++)moving(2.378+i*.259,.094,.973,move('rotation.z',[0,0,.726*i+.481,1.481*(i<0?-1:1)],3,1.117),()=>{
     ball(milk,0,.223,0,.228,.46,.225);ball(milk,0,.502,0,.149,.251,.148);cyl(berry,0,.416,0,.133,.069,.13)
   });
   frame(2.226,2.128,-2.457,1.244,1.253,mint)
 }
 if(id==='gon'){
   room({window:false,stone:true});
   notice(0,1.94,-2.527,2.813,1.921,0xe3d99f);
   for(let i=-1;i<=1;i++){box(paper,0,1.942+i*.49,-2.426,2.64,.092,.031);box(paper,i*.91,1.934,-2.431,.096,1.782,.031)}
   for(let k=0;k<9;k++)ball([berry,blue,leaf][k%3],Math.cos(k*2.34)*1.057,1.942+.707*Math.sin(k*1.55),-2.344,.134,.132,.129);
   for(let s of [-1,1]){
     shelf(2.315*s,-2.15,1.435,5,trim,false);
     for(let j=0;j<5;j++)for(let i=-1;i<=1;i++){
       const x=2.315*s+.412*i,y=.357+j*.487;
       box([0xba8452,0x498f8e,wood,0x8f5242][(i+j+1)%4],x,y,-2.113,.381,.32,.405);
       box(paper,x,y,-1.89,.205,.108,.039);box(dark,x,y,-1.86,.144,.043,.031)
     }
   }
   table(0,-1.849,1.914,.973,.777);papers(-.41,.786,-1.823);
   moving(.389,.962,-1.744,move('rotation.z',[-.287,.273,-.287],1,1.6),()=>{
     ring(gold,0,.243,0,.381,.38,.22);cyl(trim,0,-.019,0,.07,.272,.07)
   }).putDown="search";
   box(0x578572,-2.369,.453,.198,1.226,.876,.838);sign(-2.372,.481,.645,1.054,.345,'落とし物',ink,paper);
   for(let k=0;k<3;k++)hat(-2.566+k*.231,.902,.164,[pink,accent,leaf][k]);
   piece("display",2.352,.527,1.449,1.21,{top:.564},()=>table(2.352,.527,1.449,1.21,.564));
   box(trim,2.352,.654,.532,1.394,.136,1.078);
   box(paper,2.352,.728,.532,1.353,.019,1.043);
   for(let i=0;i<6;i++)moving(1.881+i%3*.387,.757,.291+Math.floor(i/3)*.539,
     move('position.x',i?[0,0,0,.045,0]:[0,0,-.028,-.028,0],2,1.57),()=>{
     const c=[berry,blue,leaf,gold,sky,pink][i];cyl(c,0,0,0,.294,.052,.294);
     for(let s of [-1,1])cyl(ink,.039*s,.032,0,.033,.012,.033)
   });
   moving(.115,.574,-1.625,move('position.z',[0,.14,.58],3,1.131),()=>{
     box(trim,0,0,0,1.458,.319,.401);sign(0,0,.218,1.01,.269,'返せたもの',ink,light);
     for(let k=0;k<3;k++)box(paper,0,.166+k*.009,0,1.12,.009,.334,.051*k)
   }).hidden=true
 }
 if(id==='suna'){
   room({window:false,stone:true});windowAt(.313,1.751,3.588,2.229,false,false);
   for(let i=0;i<8;i++)box(0x9abac1,-2.803,.358+i*.347,-2.479,.628,.036,.067);
   piece("futon",-2.299,-.872,1.265,2.807,{lie:.315},()=>{
   box(0x48717d,-2.299,.123,-.872,1.263,.22,2.807);box(0xe4dfc9,-2.299,.235,-.567,1.264,.16,2.231);
   ball(paper,-2.289,.317,-1.801,1.069,.239,.645);box(0xa7b7ac,-2.303,.331,.215,1.265,.072,.313);
   });shade(-2.299,-.872,1.53,3.34);
   table(1.957,-1.311,1.349,.927,.55,0x99694a);
   for(let s of [-1,1]){
     piece(s===1?"indigo":"moss",1.951+s*.863,-.436,.729,.73,{sit:.201},()=>{
     box(s===1?0x466579:0x959379,1.951+s*.863,.106,-.436,.729,.19,.73,s*.13);ball(wood,1.951+s*.863,.197,-.437,.073,.033,.073)})
   }
   moving(1.924,.619,-1.346,[],()=>{
     ball(0x267d91,0,0,0,.352,.128,.206);cyl(0x267d91,.143,0,.113,.077,.189,.072,0,.48,1.571);
     for(let i=-1;i<=1;i++)ball(dark,i*.048,.054,-.024,.022,.024,.023)
   }).putDown="harp";
   local(-2.686,0,1.808,0,()=>{
     cyl(wood,.195,1.219,0,.026,2.482,.026,0,-.172);cyl(ink,.053,.304,0,.072,.559,.07,0,-.172);ring(gold,.197,.398,0,.166,.168,.124)
   });
   moving(-1.28,2.856,-2.194,move('rotation.z',[-.169,.168,-.169],null,4),()=>{
     cyl(gold,0,-.097,0,.015,.183,.018);ball(sky,0,-.232,0,.242,.194,.251);
     box(paper,0,-.548,0,.106,.41,.02,0,-.033)
   })
 }
 // Hand props use the same actor-local space as the gesture clips.
 const carry=(name,x,y,z,fn,tracks=[])=>{moving(x,y,z,tracks,fn).held=name};
 if(['sora','tetsu','shiori'].includes(id))carry('read',0,1.043,.401,()=>{
   for(const s of [-1,1]){
     box(accent,s*.132,.016,0,.264,.035,.383,0,s*.19,-.92);
     box(paper,s*.132,.053,-.028,.252,.036,.365,0,s*.19,-.92);
     for(let k=0;k<4;k++)box(ink,s*.128,.02+.039*k,-.088+.029*k,.168,.013,.012,0,.193*s);
   }
   box(berry,.065,-.105,-.133,.025,.16,.018);
 });
 if(id==='sora')carry('controller',0,1.038,.377,()=>{
   ball(ink,0,0,0,.385,.13,.185);
   for(let i of [-1,1]){ball(ink,.147*i,-.025,0,.095,.141,.148);ball(i>0?gold:pink,i*.097,.058,0,.045,.027,.041)}
 },move('rotation.z',[0,-.122,.092,-.036,0],null,1.6));
 if(['yuzu','mii','sora','koharu'].includes(id))carry('serve',0,.95,.339,()=>{
   cyl(milk,0,.027,0,.356,.039,.356);
   if(id==='sora'){
     for(let i=0;i<3;i++){cyl(0xe39a54,.079*i-.078,.063+.012*i,.038*(i%2),.148,.023,.148);
       for(const d of [-.028,.027])ball(dark,.079*i-.078+d,.076+.012*i,d,.036,.018,.034)}
   }else if(id==='koharu'){
     shape('shade',0xffca5d,0,.113,0,.236,.142,.236);cyl(wood,0,.193,0,.149,.023,.149)
   }else{
     cyl(id==='mii'?paper:0x94c8af,0,.126,0,.216,.182,.216);cyl(id==='mii'?dark:leaf,0,.221,0,.16,.009,.16);
     if(id==='mii')ring(paper,.113,.151,0,.101,.108,.09)
   }
 },[...move('position.y',[0,-.061,-.118,0],null,2.08),...move('position.z',[0,.125,.15,0],null,2.08)]);
 if(id==='suna')carry('harp',-.008,1.363,.505,()=>{
   ball(0x267d91,0,0,0,.391,.148,.209);cyl(0x267d91,0,.006,-.104,.075,.214,.071,0,0,1.571);
   for(let i=-2;i<=2;i++)ball(ink,i*.049,.052,.053,.022,.025,.025)
 });
 if(id==='maru')carry('hammer',-.178,.99,.333,()=>{
   cyl(wood,0,.093,0,.059,.434,.055);box(ink,0,.292,0,.121,.128,.274);box(gold,0,.292,.113,.13,.135,.061)
 },[...move('rotation.x',[.75,.24,.08,1.76,1.58,.75],null,.83),...move('position.z',[0,-.051,-.091,.13,.082,0],null,.83)]);
 if(id==='mii'||id==='baron')carry('deal',.117,.982,.321,()=>{
   for(let i=-1;i<=1;i++){box(paper,.064*i,0,.017*i,.131,.191,.012,0,-.283*i);ball(berry,.071*i,.036,.017*i+.011,.053,.052,.016)}
 });
 if(id==='hana')carry('photo',0,.927,.44,()=>{
   box(paper,0,0,0,.309,.254,.018);box(mint,0,.016,.016,.264,.179,.017);ball(pink,-.053,.043,.031,.067,.068,.015);
 },[...move('position.y',[0,.156,.156,.032,0],null,2.7),...move('position.z',[0,-.153,-.153,-.051,0],null,2.7)]);
 if(id==='gon')carry('search',-.17,.794,.358,()=>{
   ring(gold,0,.178,0,.236,.239,.174);cyl(trim,0,.012,0,.042,.157,.044)
 },[...move('position.y',[0,.05,.132,.068,0],null,2.7),...move('position.z',[0,.032,.073,.029,0],null,2.7)]);
 if(id==='choco')carry('joke',.092,1.03,.301,()=>{
   cyl(ink,0,0,0,.063,.273,.062);ball(berry,0,.16,0,.116,.149,.113);cyl(gold,0,.093,0,.079,.025,.077)
 });
 if(id==='koharu'||id==='maru')carry('fold',.065,1.021,.414,()=>{
   box(id==='koharu'?paper:blue,0,0,0,.402,.021,.304,0,.152,-.69);
   for(let j=0;j<4;j++)box(id==='koharu'?blue:paper,0,-.046+.037*j,-.081+.042*j,.245,.016,.014,0,.149);
   if(id==='koharu')ring(berry,.114,.043,.043,.096,.093,.045,0,0,.686)
 });
 // Individual seats for the studio, workshop, cloud and museum.
 if(id==='hikari')piece('vanity',-2.31,1.72,.82,.82,{sit:.53},()=>{
   shade(-2.31,1.72,1,1);cyl(gold,-2.31,.05,1.72,.61,.072,.61);
   cyl(gold,-2.31,.27,1.72,.103,.41,.103);cyl(berry,-2.31,.442,1.72,.81,.176,.81);
   ring(gold,-2.31,.415,1.72,.81,.81,.041,0,0,1.571)
 });
 if(id==='maru')piece('cypress',-2.32,0.57,1.18,.72,{sit:.49},()=>{
   shade(-2.32,0.57,1.39,.88);
   for(const side of [-1,1])box(trim,-2.32+side*.419,.21,0.57,.138,.42,.61);
   for(let i=-1;i<=1;i++)box(i?0xffd188:0xf2b974,-2.32,.431,0.57+i*.234,1.18,.118,.226)
 });
 if(id==='chunkkun')piece('mochi',-2.25,1.69,1.31,1,{sit:.444},()=>{
   shade(-2.25,1.69,1.4,1.1);ball(paper,-2.25,.222,1.69,1.31,.444,1);
   for(let i=-1;i<=1;i++)ball(i?milk:paper,-2.25+.35*i,.43,1.42,.533,.451,.472)
 });
 if(id==='gon')piece('button',-2.29,1.743,.93,.93,{sit:.51},()=>{
   shade(-2.29,1.743,1.05,1.05);cyl(wood,-2.29,.204,1.743,.612,.407,.612);
   cyl(leaf,-2.29,.449,1.743,.93,.123,.93);
   for(let i of [-1,1])for(let j of [-1,1])cyl(ink,-2.29+.095*i,.51,1.743+.095*j,.101,.009,.101)
 });
 return {furniture:a.furniture,groups,labels,sky:skies,bg,stops:stops[id],finale:finales[id]};
}
