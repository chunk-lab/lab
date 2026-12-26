// Furniture workshop. Only the packed matrices for one house reach the device.
// Local space is metres, +z faces the open side of the room. The front aisle stays clear.
import { Matrix4, Quaternion, Euler, Vector3, Color } from 'three';

const tau=Math.PI*2;
const round=v=>+v.toFixed(4);
const transform=(x,y,z,w,h,d,ry=0,rz=0,rx=0)=>new Matrix4().compose(
  new Vector3(x,y,z),new Quaternion().setFromEuler(new Euler(rx,ry,rz,'YXZ')),new Vector3(w,h,d));
export const C={paper:0xfff6df,wood:0xac6044,dark:0x593a43,gold:0xffbc48,leaf:0x4eb689,light:0xffde97,
  sky:0x70cee3,pink:0xf47693,berry:0xb54265,ink:0x30334e,blue:0x498aca,milk:0xfffcf6,mint:0x89dbc3};
const {paper,wood,dark,gold,leaf,light,sky,pink,berry,ink,blue,milk,mint}=C;
const mix=(a,b,f)=>new Color(a).lerp(new Color(b),f).getHex();

export function workshop(p, owner, catalog){
  const [floor,wall,trim,accent,rug,bg]=p;
  const groups=[],labels=[],sky=[];
  let mat=new Matrix4(),batch={};
  groups.push({batch,blockers:[]});
  // Partition the back wall and its decoration once at build time.
  const rear={batch:{},wall:2};
  groups.push(rear);
  function local(x,y,z,yaw,fn,scale=1){
    const old=mat;
    mat=mat.clone().multiply(transform(x,y,z,scale,scale,scale,yaw));fn();mat=old;
  }
  function moving(x,y,z,tracks,fn){
    const old=mat,prev=batch;
    batch={};
    const group={origin:new Vector3(x,y,z).applyMatrix4(mat).toArray().map(round),batch,tracks};
    groups.push(group);
    mat=mat.clone().setPosition(0,0,0);fn();mat=old;batch=prev;return group;
  }
  // The shop can request local-space meshes at build time. A visit only
  // carries placement data and the original instanced room batches.
  const furniture=[];
  let capture=null;
  function piece(key,x,z,w,d,pose,draw){
    const id='resident.'+owner+'.'+key;
    if(furniture.some(f=>f.id===id))throw Error('duplicate piece '+id);
    const m=mat.clone().multiply(transform(x,0,z,1,1,1,0)), e=m.elements;
    const spec={id,w,d,...pose};
    furniture.push({...spec,x:round(e[12]),z:round(e[14]),lift:round(e[13]),yaw:round(Math.atan2(e[8],e[10]))});
    if(catalog){
      const model={...spec,batch:{}};
      catalog.push(model);capture={inverse:m.invert(),model};
    }
    draw();capture=null;
  }
  function shape(type,c,x,y,z,w,h,d,ry=0,rz=0,rx=0){
    const a=mat.clone().multiply(transform(x,y,z,w,h,d,ry,rz,rx)).elements;
    if(!Number.isFinite(c)||!a.every(Number.isFinite))throw Error('bad '+type+' at '+[x,y,z]);
    if(capture){
      const b=capture.inverse.clone().multiply(new Matrix4().fromArray(a)).elements;
      (capture.model.batch[type]??=[]).push(c,...[0,1,2,4,5,6,8,9,10,12,13,14].map(i=>round(b[i])));
    }
    const dest=batch===groups[0].batch && a[14]<-2.34 && a[13]>.04 ? rear.batch : batch;
    (dest[type]??=[]).push(c,...[0,1,2,4,5,6,8,9,10,12,13,14].map(i=>round(a[i])));
  }
  const box=(...a)=>shape('b',...a),ball=(...a)=>shape('s',...a),cyl=(...a)=>shape('c',...a),ring=(...a)=>shape('r',...a);
  const lit=(...a)=>shape('l',...a),glow=(...a)=>shape('g',...a),cone=(...a)=>shape('v',...a);
  function shade(x,z,w,d,y=.006){
    // 家具の接地面を制作時に部屋の座標へ変換する。
    const center = new Vector3(x,0,z).applyMatrix4(mat), m=mat.elements;
    const dx=(Math.abs(m[0])*w+Math.abs(m[8])*d)*.37;
    const dz=(Math.abs(m[2])*w+Math.abs(m[10])*d)*.37;
    groups[0].blockers.push({x0:round(center.x-dx),x1:round(center.x+dx),z0:round(center.z-dz),z1:round(center.z+dz)});
    shape('a',0x36132b,x,y,z,w,.002,d);shape('a',0x351e31,x,y+.001,z,w*.74,.002,d*.77)}
  function sign(x,y,z,w,h,text,fg=ink,bg=paper,turn=0){
    const pos=new Vector3(x,y,z).applyMatrix4(mat);
    labels.push([text,fg,bg,...pos.toArray().map(round),w,h,turn,batch===groups[0].batch&&pos.z< -2.31?1:groups.findIndex(g=>g.batch===batch)]);
  }
  function star(x,y,z,r,c=gold){
    for(let i=0;i<5;i++){const a=i*tau/5;cone(c,x-Math.sin(a)*r*.6,y+Math.cos(a)*r*.6,z,r*.9,r*.98,r*.24,0,a)}
    cyl(c,x,y,z,r,.04,r,0,0,Math.PI/2);
  }
  function woodtop(x,y,z,w,d,c=wood){
    box(c,x,y,z,w,.115,d);box(mix(c,paper,.21),x,y+.043,z,w+.012,.04,d+.012);
  }
  function table(x,z,w=1.75,d=.85,h=.76,c=wood){
    shade(x,z,w*1.3,d*1.4);woodtop(x,h-.06,z,w,d,c);
    for(let i of [-1,1])for(let j of [-1,1]){
      box(dark,x+i*(w/2-.1),h*.46,z+j*(d/2-.1),.088,h*.92,.085);
      box(gold,x+i*(w/2-.1),.067,z+j*(d/2-.1),.094,.08,.09)
    }
  }
  function dresser(x,z,w=1.7,h=.83,c=trim){
    shade(x,z,w*1.24,.94);
    box(c,x,h/2,z,w,h,.74);woodtop(x,h,z,w+.08,.82,c);
    for(let i of [-1,1])for(let j of [.27,.7]){
      box(mix(c,paper,.2),x+i*w*.24,h*j,z+.385,w*.452,h*.366,.07);
      ball(gold,x+i*w*.24,h*j,z+.45,.08,.08,.076)
    }
  }
  function plant(x,y,z,r=1,flower=false){
    local(x,y,z,0,()=>{
      cyl(paper,0,.146,0,.37,.3,.37);cyl(accent,0,.253,0,.39,.073,.39);
      cyl(dark,0,.307,0,.324,.04,.324);
      for(let i=0;i<7;i++)local(0,.31,0,i*2.4,()=>{
        const h=.41+i%3*.13;
        cyl(0x44825e,.105,h*.42,0,.025,h,.025,0,-.37);
        ball(i%2?leaf:0x81ca72,.19,h*.68,0,.14,h*.78,.23,0,-.65);
        if(flower){for(let k=0;k<5;k++)ball(i%2?pink:milk,.22+Math.cos(k*tau/5)*.074,h+.071*Math.sin(k*tau/5),0,.11,.116,.077);ball(gold,.22,h,.045,.077,.077,.077)}
      })
    },r);
  }
  function lamp(x,y,z,s=1,c=light){
    local(x,y,z,0,()=>{
      cyl(trim,0,.036,0,.37,.07,.37);cyl(gold,0,.407,0,.052,.78,.052);
      glow(0xffecc7,0,.82,0,.38,.4,.38);shape('shade',c,0,.86,0,.64,.4,.64);cyl(gold,0,.66,0,.65,.036,.65)
    },s);
  }
  function cup(x,y,z,c=paper,steam=false){
    cyl(c,x,y+.014,z,.31,.025,.31);cyl(c,x,y+.112,z,.211,.179,.211);
    cyl(0x70392e,x,y+.204,z,.175,.008,.175);
    ring(c,x+.112,y+.127,z,.128,.13,.14);
    if(steam)for(let k=0;k<2;k++)moving(x+k*.08-.04,y+.25,z,[['position.y',1.8+k*.32,[0,.29,.4]],['scale.x',1.8+k*.32,[.4,1,0]]],()=>{
      ball(0xfffdf1,0,0,0,.024,.13,.023,0,k?.22:-.2)
    });
  }
  function book(x,y,z,w=.48,c=accent,turn=0){
    local(x,y,z,turn,()=>{
      box(c,0,.051,0,w,.102,w*.72);
      box(paper,.01,.051,.01,w-.023,.058,w*.73);
      box(gold,-w*.34,.105,0,.021,.01,w*.68)
    })
  }
  function pages(x,y,z){
    for(let i of [-1,1]){
      box(berry,x+i*.18,y+.058,z,.38,.09,.46,0,.15*i);
      box(paper,x+i*.18,y+.105,z,.367,.05,.45,0,.15*i);
      for(let j=0;j<4;j++)box(0xa5a1a6,x+i*.18,y+.14,z-.12+j*.07,.235,.012,.014,0,.15*i);
    }
  }
  function shelf(x,z,w=1.6,n=4,c=trim,full=true){
    const h=n*.49+.15;shade(x,z,w*1.3,.8);
    box(mix(c,ink,.38),x,h*.5,z-.18,w,h,.12);
    for(const i of [-1,1])box(c,x+i*(w/2-.048),h*.5,z,.096,h,.48);
    for(let k=0;k<=n;k++){
      const y=.11+k*.49;woodtop(x,y,z,w,.47,c);
      if(k<n&&full){
        for(let i=0;i<Math.floor((w-.29)/.128);i++){
          const h=.245+.036*((k*17+i*7)%5);
          const col=[paper,berry,mint,gold,accent,blue,pink,light][(k*5+i*3)%8];
          const a=x-w*.5+.19+i*.128;
          box(col,a,y+.054+h*.5,z+.024,.117,h,.34);
          box(i%2?paper:gold,a,y+.11,z+.197,.1,.017,.018)
        }
      }
    }
  }
  function pillow(x,y,z,c=paper,a=0){
    ball(c,x,y,z,.73,.53,.34,0,a,-.14);
    ball(mix(c,ink,.23),x,y,z+.164,.052,.053,.024)
  }
  function sofa(x,z,w,c=accent){
    shade(x,z,w*1.27,1.24);box(trim,x,.2,z,w,.3,.82);
    box(c,x,.68,z-.33,w,.87,.28);
    for(const d of [-1,1]){
      box(mix(c,paper,.28),x+d*w*.21,.434,z+.055,w*.414,.207,.72);
      box(c,x+d*(w/2-.1),.497,z,.215,.48,.89);
      ball(c,x+d*(w/2-.1),.74,z,.22,.14,.9)
    }
    pillow(x-.23*w,.786,z-.053,paper,.21)
  }
  function plush(x,y,z,c=0xcb8053,s=1){
    local(x,y,z,0,()=>{
      ball(c,0,.25,0,.42,.45,.34);ball(c,0,.57,0,.53,.444,.416);
      for(let i of [-1,1]){
        ball(c,i*.192,.74,0,.169,.16,.13);ball(pink,i*.192,.74,.04,.105,.1,.075);
        ball(ink,i*.092,.6,.201,.046,.049,.025);ball(c,i*.164,.115,.13,.17,.167,.24);
        ball(c,i*.19,.299,.108,.142,.266,.166,0,i*.38)
      }
      ball(paper,0,.514,.174,.235,.144,.109);ball(dark,0,.537,.228,.075,.047,.047);cyl(accent,0,.356,0,.36,.08,.34)
    },s)
  }
  function cake(x,y,z,c=pink){
    cyl(paper,x,y+.022,z,.49,.04,.49);cyl(c,x,y+.144,z,.37,.21,.37);
    cyl(paper,x,y+.148,z,.373,.044,.373);cyl(milk,x,y+.25,z,.382,.04,.382);
    for(let i=-1;i<=1;i++)ball(c===pink?0xed4962:c,x+i*.095,y+.295,z,.085,.11,.085)
  }
  function frame(x,y,z,w,h,c=accent){
    box(trim,x,y,z,w,h,.082);box(paper,x,y,z+.049,w-.082,h-.082,.028);
    box(c,x,y,z+.067,w-.137,h-.137,.025);
    ball(gold,x-w*.18,y+.14*h,z+.087,.18*w,.18*w,.02);
    ball(leaf,x+.04*w,y-.18*h,z+.089,w*.61,h*.23,.022)
  }
  function matRound(x,z,w,d,c=rug){
    cyl(trim,x,.012,z,w+.11,.025,d+.11);cyl(c,x,.028,z,w,.023,d);
    cyl(mix(c,paper,.35),x,.042,z,w-.245,.009,d-.245);
    cyl(c,x,.049,z,w-.343,.012,d-.343)
  }
  function screen(x,y,z,w,h,c=ink){
    box(ink,x,y,z,w,h,.091);lit(c,x,y,z+.052,w-.09,h-.1,.024)
  }
  function windowAt(x,y,w,h,night=false,curtains=true){
    const prev=batch;
    batch=rear.batch;
    local(x,y,-2.6,0,()=>{
      box(trim,0,0,0,w+.16,h+.14,.126);
      // Negative palette keys are baked day, dusk and night swatches.
      const tint=(day,dusk,dark)=>night?dark:-sky.push([day,dusk,dark]);
      for(let i=0;i<8;i++)lit(tint(mix(0x57b9ea,0xffe6b7,i/8),mix(0xaf74ad,0xffbc7a,i/8),
        mix(0x201856,0x8d7dcb,i/8)),0,h*(.4375-i/8),.074,w,h/8+.004,.016);
      glow(tint(0xfffbdf,0xffd467,0xffefa1),-w*.198,h*.193,.09,.264,.264,.032);
      const trees=[tint(0x519a87,0x755574,0x384579),tint(0x75bf91,0x964f60,0x505692)];
      for(let i=0;i<7;i++)ball(trees[i%2],w*(i-3)/7,-h*.365,.122,w*.14,.24+(i%3)*.059,.042)
      for(let d of [-1,1])box(paper,d*w*.497,0,.148,.06,h+.089,.095);
      box(paper,0,0,.147,.052,h,.07);box(paper,0,.036,.15,w,.052,.05);
      woodtop(0,-h*.5-.026,.15,w+.3,.357,trim);
      if(curtains)for(let s of [-1,1])for(let a=0;a<3;a++) {
        cyl(mix(accent,paper,.24*a),s*(w*.485-.09*a),0,.21+(a%2)*.043,.156,h+.25,.168);
        box(gold,s*(w*.485-.095*a),-.224,.304,.133,.068,.032)
      }
    });
    batch=prev;
  }
  function room(style){
    const {night=false,skyRoom=false,tatami=false,window=true,stone=false}=style;
    box(trim,0,-.18,0,6.68,.32,5.59);
    box(floor,0,-.09,0,6.48,.17,5.4);
    for(let j=0;j<14;j++) {
      const n=j%2?3:2;
      for(let i=0;i<n;i++)box(mix(floor,paper,(j*19+i*13)%5*.033),-3.22+(i+.5)*6.44/n,-.026,-2.5+j*.387,6.44/n-.013,.05,.378);
    }
    if(tatami)for(let i=0;i<4;i++)for(let j=0;j<2;j++){
      box(0x718b65,(i-1.5)*1.6,.004,(j-.5)*2.64,1.598,.015,2.623);
      box((i+j)%2?0xe2d895:0xd3ce8c,(i-1.5)*1.6,.014,(j-.5)*2.64,1.51,.01,2.598)
    }
    if(!skyRoom){
      box(wall,0,1.562,-2.736,6.65,3.15,.169);
      box(mix(wall,trim,.29),0,.388,-2.628,6.48,.787,.073);
      for(let y of [.091,.772,3.13])box(trim,0,y,-2.621,6.64,.1,.145);
      for(let s of [-1,1])moving(0,0,0,[],()=>{
        box(trim,s*3.245,1.55,-2.648,.15,3.22,.16);
        box(wall,s*3.228,1.54,-1.29,.147,3.075,2.78);
        box(trim,s*3.228,3.11,-1.29,.171,.128,2.83);
        box(trim,s*3.218,1.55,.044,.17,3.2,.128);
        box(mix(wall,trim,.24),s*3.226,.265,1.336,.137,.53,2.578);
        box(trim,s*3.22,.54,1.342,.18,.089,2.647);
        box(trim,s*3.13,.07,0,.11,.13,5.36);
        for(let i=0;i<6;i++)box(mix(wall,paper,.32),s*3.147,1.54,-2.418+i*.408,.026,3.022,.052)
      }).wall=s;
      for(let i=0;i<19;i++)box(mix(wall,trim,.12),.344*(i-9),1.929,-2.637,.042,2.23,.057)
      if(window)windowAt(0,2.025,2.034,1.528,night,true);
    }
    if(!stone)matRound(0,.56,4.116,3.483);
  }
  function lights(x,y,z,w,count=9){
    for(let i=0;i<count;i++) {
      const u=i/(count-1),px=x+(u-.5)*w,py=y-.22*Math.sin(u*Math.PI);
      glow([0xffeca4,0xffb499,0xfff4dd][i%3],px,py,z,.105,.131,.11);
      if(i+1<count)box(wood,px+w/(count-1)*.5,py+.058,z,w/(count-1)+.016,.017,.02,0,-Math.cos(u*Math.PI)*.135);
    }
  }
  return {piece,furniture,groups,labels,sky,bg,accent,trim,wall,local,moving,shape,box,ring,cone,sign,lit,glow,ball,cyl,shade,star,woodtop,room,
    table,dresser,plant,lamp,cup,book,pages,shelf,pillow,sofa,plush,cake,frame,matRound,screen,windowAt,lights}
}
