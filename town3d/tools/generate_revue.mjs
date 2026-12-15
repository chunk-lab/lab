import * as T from 'three';

import fs from 'node:fs';

// node tools/generate_revue.mjs （town3d で実行）
// オフラインの振付制作。ゲームの描画ループや読み込み時には実行しない。
// ポーズの番号は既存の保存データから参照されるため、追加は必ず末尾に。
const base='./';
const read=f=>fs.readFileSync(base+f);
const original=read('assets/paid/encore.bin');
const bin=new Float32Array(original.buffer,original.byteOffset,original.byteLength/4);
const glb=read('assets/paid/hikari_idol.glb');
const nodes=JSON.parse(glb.subarray(20,20+glb.readUInt32LE(12))).nodes;
const objs=nodes.map(n=>{let b=new T.Object3D();b.name=n.name?.replaceAll(':','');if(n.matrix){b.applyMatrix4(new T.Matrix4().fromArray(n.matrix))}else{if(n.translation)b.position.fromArray(n.translation);if(n.rotation)b.quaternion.fromArray(n.rotation);if(n.scale)b.scale.fromArray(n.scale)}return b});
nodes.forEach((n,i)=>n.children?.forEach(c=>objs[i].add(objs[c])));
const score=JSON.parse(read('src/world/encore.json')),stand=JSON.parse(read('src/world/stand_pose.json')).w,find=n=>objs.find(o=>o.name==='mixamorig'+n),bones=score.bones.map(find),pos=b=>b.getWorldPosition(new T.Vector3()),q=b=>b.getWorldQuaternion(new T.Quaternion());
function apply(i){bones.forEach((b,j)=>{if(i>=0)b.quaternion.fromArray(bin,i*80+4*j);else b.quaternion.fromArray(stand[b.name])});bones[0].position.fromArray(bin,Math.max(i,0)*80+72)}
const V=(...a)=>new T.Vector3(...a),Q=()=>new T.Quaternion(),pi=Math.PI,R=pi/180,rot=(x=0,y=0,z=0)=>Q().setFromEuler(new T.Euler(x*R,y*R,z*R,'YXZ'));
const put=(b,w)=>b.quaternion.copy(q(b.parent).invert().multiply(w)).normalize();
const aim=(b,c,d)=>put(b,Q().setFromUnitVectors(pos(c).sub(pos(b)).normalize(),d.clone().normalize()).multiply(q(b)));
function limb(j,target,pole){
 const [a,b,c]=bones.slice(j,j+3),A=pos(a),B=pos(b),C=pos(c);
 const l=B.distanceTo(A),m=B.distanceTo(C),D=target.clone().sub(A),d=T.MathUtils.clamp(D.length(),Math.abs(l-m)+.006,l+m-.00025),dir=D.normalize();
 const u=(d*d+l*l-m*m)/(2*d),v=Math.sqrt(Math.max(0,l*l-u*u));
 pole.addScaledVector(dir,-pole.dot(dir)).normalize();
 const joint=dir.clone().multiplyScalar(u).addScaledVector(pole,v);
 aim(a,b,joint);aim(b,c,dir.multiplyScalar(d).sub(joint));
}
apply(-1);
const ref=bones.map(q),parent=q(bones[0].parent).invert();
apply(0);
const micRef=q(bones[8]),micDir=V(0,1,0).applyQuaternion(micRef.clone().multiply(Q().fromArray(score.mount.q)));
const palm=V(0,1,0);
function align(from,to,q0){return Q().setFromUnitVectors(from.clone().normalize(),to.normalize()).multiply(q0)}
// x, y, z from shoulder (cm), elbow outside/up/back, optional pointing direction
const arms={
 S:[3,-5,20,1,-1,-.45],B:[-4,-6,20,1,-1,-.4],H:[5,-15,4,1,.1,-.8],
 U:[13,23,3,1,0,0],V:[20,18,3,1,-1,0],T:[27,0,1,0,-1,-.4],Y:[25,9,2,0,-1,0],
 L:[21,-16,1,0,-1,-1],D:[6,-25,2,1,0,-.5],W:[18,8,12,1,-1,-.4,0,1,0],
 A:[22,-3,14,0,-1,-1],P:[8,1,25,1,-1,0,0,0,1],F:[1,-13,22,1,-1,0,0,.1,1],
 C:[-6,-6,16,1,-1,-.5],K:[3,1,17,1,-1,-.2,0,1,.1],J:[11,13,12,1,-1,-1,0,1,0],
 R:[11,-7,14,1,-1,-1,.1,1,0],E:[16,12,4,1,-1,-.3,-.5,1,0],Z:[12,11,-6,1,-1,-.2,-.4,1,0],
 X:[-14,-4,14,.45,-1,-.4,-.9,.35,0],N:[-15,-12,13,.6,-1,-.6,-1,-.2,0],O:[-8,6,21,1,-.65,-.5,-1,0,0],
 I:[2,-16,-11,1,-.2,-1],Q:[18,-10,-14,0,1,-1],G:[3,-24,11,1,0,0],
 M:[8,19,15,1,-.4,-1,-.35,.9,-.2],a:[-1,-3,20,1,-.1,-1,0,1,.1],b:[20,14,-8,0,-1,0],
 c:[-1,-18,12,1,-.3,-1,-.8,.1,.1],d:[7,-18,16,1,.3,-1,.4,-.9,.4],
 e:[15,1,15,1,-.9,-1,-.1,1,0],f:[-2,-21,5,1,.2,-1,-.4,-1,0],
 h:[-4,-8,18,1,0,-1,-.6,.8,0],j:[23,-10,8,1,.4,-1,.2,-1,0],
 k:[9,1,-14,1,-.6,.4,0,1,0],l:[26,-5,-3,0,-1,.3],n:[13,1,21,1,-1,-1,0,1,0],
 p:[-8,-18,10,1,-1,-.3,-1,-.1,.4],r:[-1,-7,13,1,.3,-1,-.7,.5,0],
 t:[19,6,5,1,.8,-1,0,-1,0],u:[12,22,8,.5,-1,.1,0,1,0],
 v:[19,3,16,0,1,-1,.8,-.2,.4],w:[10,-19,-8,.4,.4,-1,0,-1,-.4],
};
function upper(j,key,mic,frame){
 const [x,y,z,a,b,c,dx,dy,dz]=arms[key],s=j===6?-1:1,shoulder=bones[j],hand=bones[j+2];
 const sing=key==='S';
 const headQ=q(bones[5]).multiply(ref[5].clone().invert());
 const target=sing?pos(bones[5]).add(V((s===1?.074:.105)*s,-.117,s===1?.233:.212).applyQuaternion(headQ)):pos(shoulder).add(V(s*x,y,z).multiplyScalar(.01).applyQuaternion(frame));
 limb(j,target,V(s*a,b,c).applyQuaternion(frame));
 const fwd=pos(hand).sub(pos(bones[j+1])).normalize();
 if(mic){
   const goal=sing?V(-s*.43,.53,-.73).applyQuaternion(headQ):
     (key==='B'?V(-s*.12,.9,-.35):key==='P'||key==='F'?V(.1*s,.3,1):key==='D'||key==='w'||key==='I'||key==='L'?V(s*.74,-.24,.75):key==='T'||key==='Y'?V(s*.15,.96,.28):V(-s*.16,.96,.25)).applyQuaternion(frame);
   let spin=align(micDir,goal,micRef.clone());
   if(s===1)spin=Q().setFromAxisAngle(goal.normalize(),-1.1).multiply(spin);
   put(hand,spin);
 }else{
   const aimDir=dx==null?fwd:V(dx*s,dy,dz).applyQuaternion(frame);
   const grip=q(hand);
   put(hand,align(palm.clone().applyQuaternion(grip),aimDir,grip));
 }
}
// floor marks, leg lift, hip offset and turn
const feet={
 home:[0,0,-6.4,0,0,6.4,0,0],wide:[0,2,-15,0,0,15,0,0],star:[0,5,-20,0,0,20,0,0],
 pop:[-5,1,-9,0,0,13,3,-7],hip:[6,2,-11,2,9,10,0,0],
 toe:[2,1,-6,0,0,8,5,-13],curl:[-4,2,-8,0,0,13,17,-18],
 knee:[3,1,-12,13,15,7,0,0],kick:[-3,2,-7,0,0,16,14,23],
 side:[4,2,-28,13,3,7,0,0],cross:[0,3,3,2,9,-2,0,-6],
 lunge:[-8,8,-15,0,10,15,0,-7],deep:[3,13,-14,0,4,15,0,1],
 bow:[-1,2,-6,0,3,6,0,-3],low:[-4,11,-9,0,13,13,3,-15],
 run:[2,4,-9,15,-20,8,0,5],back:[-5,2,-10,0,3,9,8,-21],
 front:[0,3,-8,0,-8,9,4,17],skate:[6,4,-16,7,-12,9,0,4],
 sit:[0,16,-10,0,7,11,0,7],hop:[0,1,-12,12,-15,12,12,-15,26],
 jump:[0,3,-21,8,1,21,8,1,35],float:[0,0,-7,1,0,7,1,0,29],
 swing:[-3,1,-8,0,0,20,8,-12],lean:[8,6,-12,0,0,14,0,0],
};
function build(def,stance){
 const [name,ab,leg,turn=0,bend=0,lean=0,twist=0,look=0,tilt=0,hand=0]=def;
 const [cx,drop,rx,ry,rz,lx,ly,lz,jump=0,shift=0,sway=0,spin=0,depth=0]=stance||feet[leg];
 apply(-1);
 const base=rot(0,twist*.19,sway),chest=rot(bend,twist,lean);
 const head=rot(bend*.45-3,look,tilt+lean*.45);

 // bones are parented under an offset object
 bones[0].position.fromArray(bin,72).add(V(cx,-drop,0).multiplyScalar(.01).applyQuaternion(parent));
 for(let i=0;i<6;i++){
  const axis=i===0?base:i<4?base.clone().slerp(chest,i/3):chest.clone().slerp(head,(i-3)/2);
  put(bones[i],axis.clone().multiply(ref[i]));
 }
 for(const [j,x,y,z,s]of [[12,rx,ry,rz,-1],[15,lx,ly,lz,1]]){
  const pole=V(-s*.19,0,1);
  if(leg==='deep'||leg==='sit'||drop>10)pole.x=-s*.09;
  limb(j,V(x,6.7+y,z-1.8).multiplyScalar(.01),pole);
  put(bones[j+2],rot(y>0?Math.min(45,Math.max(-24,-z*1.8)):0,-s*6,y>4?s*6:0).multiply(ref[j+2]));
 }
 const left=hand>=4;
 upper(6,ab[0],!left,chest);upper(9,ab[1],left,chest);
 if(name==='受け渡し'){
  const axis=V(.03,.90,-.28).normalize(),g=align(micDir,axis,micRef.clone());
  for(const [j,dir]of [[6,-1],[9,1]]){
   const spin=dir===-1?g:Q().setFromAxisAngle(axis,pi).multiply(g);
   const hand=V(0,.54,.185).sub(V(...score.mount.p).applyQuaternion(spin));
   limb(j,hand,V(dir,-1,-.5));put(bones[j+2],spin);
  }
 }
 return [...bones.flatMap(b=>b.quaternion.toArray()),...bones[0].position.toArray(),shift,jump*.01,depth,turn*R+spin,hand];
}
const defs=[
['開幕の合図','SU','home',0,-6,0,-6,0,-5,1],
['約束の指','SP','front',-21,10,4,17,17,-8,1],
['大きく手を振る','SW','pop',-9,4,11,12,14,10],
['となりにおいで','SA','cross',18,9,-9,-14,-13,12],
['胸の鼓動','SC','bow',-12,3,6,-5,8,8,2],
['天井まで届け','SV','lunge',-22,-13,-9,17,8,-8,2],
["内緒の話","Se",'toe',21,11,-12,-16,-17,-13,1],
['笑顔の先へ','SY','swing',0,3,14,5,-9,8],
['おねだり','SK','curl',-8,11,14,11,10,-15],
['遠くの君へ','ST','lean',31,1,-7,-13,-24,0,1],
['猫の手','RR','knee',13,8,-13,-10,-12,-11,2],
['花びら','BK','cross',-4,8,15,9,0,-9],
["ツインリボン","WE",'pop',-7,3,0,8,4,9,2],
['くるんとウインク','CE','curl',20,6,-8,-16,-15,-16,1],
['ひよこの羽','tt','sit',0,18,3,0,0,-9],
['うさみみ','MM','toe',-9,10,10,6,11,0,1],
['手のひらにキス','Sa','front',-28,16,-6,11,20,7],
["ほっぺに星","DK",'hip',8,-3,-18,12,-7,19,1],
['小さなガッツ','BR','low',14,15,12,-12,-9,-15,2],
['秘密の扉','Oa','home',-9,2,-7,8,16,7,1],
["両手でバンザイ","uU",'wide',0,-9,0,0,0,0],
['スタージャンプ','Vb','jump',7,-6,-9,0,-6,4],
["エアハート","Me",'hop',-14,6,12,7,9,-10],
['空中ダッシュ','LA','run',19,16,-4,19,-16,11,2],
['スカイキック','UT','kick',-20,-10,12,19,8,-3],
['着地の一撃','FP','deep',-6,21,12,20,4,0,2],
['ダブルパンチ','PP','star',0,13,-2,0,0,4,2],
['飛行機','ll','side',-14,14,-15,-16,12,2],
['ピョンと跳ねる','uR','float',12,-4,-11,9,-10,6,2],
['応援団長','VE','knee',-12,1,9,7,8,-7,2],
["流れ星","Vj",'lunge',21,3,-10,-18,-12,0,1],
['水平線','TT','wide',0,2,0,0,0,7],
['斜めの光','LY','lean',-7,-3,-12,18,8,4],
['風車','Ub','skate',-28,12,19,-15,15,7],
['大きな虹','MU','star',4,4,-25,0,-18,-4],
['スワン','ZQ','cross',54,-6,15,-21,-28,7],
['朝の伸び','uH','hip',-10,-8,21,5,21,-13],
['月の弓','TU','pop',20,0,8,-3,-21,2],
['波打ち際','vL','side',19,16,-17,-26,-11,2],
['解放','bb','back',-16,-21,2,-17,9,0],
['モデル立ち','HD','hip',-36,-2,2,17,23,8],
['見返り','IQ','toe',104,4,-10,-25,-47,4],
['腕をクロス','XN','wide',4,3,-7,-15,6,2,2],
['クールな視線','OH','cross',-18,-5,4,11,17,6],
['片手を背中へ','SI','skate',38,12,11,-22,-23,-9],
['スポットライト','DU','front',-21,-7,-6,-21,27,-13,1],
['低い構え','jX','deep',24,14,-9,-17,-18,4,2],
['背中で決める','YH','wide',172,-4,4,-15,-31,8,1],
['時計の針','TN','lunge',-36,13,4,29,21,0,1],
['ジャケット','rR','pop',31,0,-17,-28,-27,8,2],
["君の番","Pn",'low',0,18,-8,3,0,6],
['マイクを客席へ','PH','wide',22,17,11,-17,-14,-5],
['もっと声を','PE','lean',-18,10,-6,18,18,-9],
['手招き','De','front',-20,15,8,12,18,13],
['指切り','BP','curl',5,12,-8,10,-10,-6,1],
['どうぞこちらへ','XA','bow',-26,17,8,23,16,-5],
["敬礼","SM",'hip',0,3,-7,3,0,4],
['向こうの席へ','AY','kick',38,8,13,0,-26,7],
['一緒に歌おう','FV','cross',-21,8,15,7,21,3],
['客席をあおる','PU','knee',0,-4,9,-8,-5,-9,2],
['深いお辞儀','cf','bow',0,47,0,0,0,0],
['膝に手','GD','sit',8,25,5,-5,-9,6],
['小さなつぼみ','hh','deep',-7,21,0,10,8,-12],
['足元からすくう','dF','low',-24,27,-9,5,13,5],
['忍び足','QL','run',-51,35,4,12,39,-2],
['ランナー','RQ','lunge',29,22,-3,23,-22,1,2],
['クラウチング','Fw','deep',-31,32,-14,14,22,0],
['靴の星','GT','hip',5,26,26,13,-8,5],
['しゃがんで指差し','CP','sit',0,8,6,11,-12,2,1],
['祈り','Bh','home',0,19,0,0,0,0],
['ターンの入り','CX','cross',37,1,0,28,-24,-6,2],
['振り抜き','TY','skate',-67,4,-11,-3,34,-4],
['バレエの一瞬','UV','curl',48,-3,6,-4,-38,5],
['後ろにバイバイ','DW','back',139,7,-7,-26,-37,7],
['しなやかに','QL','toe',71,-13,-9,-29,-32,5],
['リボンを投げる','AV','side',41,9,-14,-23,-21,3],
['追いかけて','FI','run',-42,22,8,-11,24,10],
['ブレーキ','nn','lean',-31,-14,12,20,30,0],
['花火の着火','DU','deep',17,12,-15,-19,-20,7,2],
['回転の頂点','UU','float',-34,3,-11,8,29,3],
['左で歌う','TS','hip',-8,4,6,11,12,6,4],
['右手の合図','WS','swing',26,7,-9,-12,-22,-8,4],
['フロアを指す','jS','knee',-11,14,15,6,16,11,5],
['ライトをつかむ','VS','front',27,-12,10,-9,-12,4,6],
['上目づかい','KS','low',8,9,-8,-15,-5,10,4],
['前列に届け','PS','lunge',16,18,8,-8,-21,-4,5],
['内緒のサイン','aS','cross',-15,8,-11,12,4,-10,5],
['半分ハート','ES','curl',-1,1,13,-8,2,-12,4],
['風を切る','QS','run',-12,21,-6,0,10,5,4],
['颯爽と','HS','wide',41,1,-11,-24,-30,8,4],
['受け渡し','BB','home',0,3,0,0,0,-6],
['ぎゅっと','Ch','toe',14,11,11,-6,-13,9],
['両手で歌う','Sh','bow',0,0,0,-4,0,-4],
['目を閉じる仕草','Oc','cross',-5,10,9,-8,6,0],
['広がる世界','YA','jump',-4,-9,8,6,-1,11],
['拳を高く','SU','knee',-18,-4,-13,19,11,3,2],
['笑顔でジャンプ','SW','hop',18,5,5,-11,-17,-6],
["ラストの指差し","SY",'lunge',13,18,-12,7,-18,-8,1],
['みんなにありがとう','CL','bow',-15,33,-10,5,15,-6],
['最後の星','MV','pop',0,-5,10,0,-11,-9,1]
];
const folder='assets/studio/';
const poses=defs.map(d=>build(d));
fs.writeFileSync(folder+'poses.bin',Buffer.from(new Float32Array(poses.flat()).buffer));

const steps='ビート待機 横ステップ クロスタップ スキップ 腰で八の字 ダブルバウンス ひざ上げ 前キック 横キック かかと上げ Vステップ 小走り ツイスト 星跳び 両足ジャンプ 一回転 ターンジャンプ ワルツ 低いスライド 左右ランジ スケート サイドホップ 回り込み おじぎと伸び かかと蹴りラン 横スキップ 片足キックバック 半回転・背中 振り返り 軸足ターン 小刻みラン 大きな足踏み 浅くしゃがむ 深くしゃがむ しゃがんで伸びる しゃがみスイング お尻フリフリ 背中でフリフリ 腰回し ひざバウンス 半回転ジャンプ'.split(' ');
const smooth=x=>.5-.5*Math.cos(pi*Math.max(0,Math.min(x,1)));
const up=x=>Math.max(0,x);
function step(k,t){
 let a=pi*t,b=a/2,c=b/2,r=up(Math.sin(a)),l=up(-Math.sin(a)),d=Math.sin(b),f=Math.cos(b);
 let h=feet.home.slice(),y=0,x=0,z=0,roll=-d*3,turn=0,pitch=0,body=0;
 let beat=.5+.5*Math.cos(2*a);
 h[1]=1.7*beat;h[0]=1.7*d;
 const foot=(i,X,Y,Z)=>{h[i]=X;h[i+1]=Y;h[i+2]=Z};
 const left=(...v)=>foot(5,...v),right=(...v)=>foot(2,...v);
 switch(k){
 case 0: roll=-d*2;body=d*4;h[1]=.4+beat*1.2;break;
 case 1:x=.42*d;left(7+6*d,5*up(f),0);right(-7+6*d,5*up(-f),0);roll=d*6;break;
 case 2:h[1]+=2;left(7-11*l,4*l,10*l);right(-7+11*r,4*r,10*r);h[0]=4*Math.sin(a);body=12*Math.sin(a);break;
 case 3:y=.13*(l+r)**2;right(-7,r*13,-r*17);left(7,l*13,-l*17);roll=7*(r-l);x=.31*d;break;
 case 4:h[0]=6*d;h[1]=2+3*beat;h[2]=-11;h[5]=11;body=17*Math.sin(a);roll=-9*d;z=.08*Math.cos(a);break;
 case 5:h[1]=1+4*(.5+.5*Math.cos(2*a))**1.4;pitch=6*beat;h[2]=-11;h[5]=11;roll=d*6;break;
 case 6:right(-9,17*r,13*r);left(9,17*l,13*l);h[0]=4*(r-l);pitch=5*(r+l);break;
 case 7:right(-11,13*r,24*r);left(11,13*l,24*l);h[0]=4*(r-l);pitch=-10*(l+r);h[1]+=1.5;break;
 case 8:right(-7-19*r,15*r,3*r);left(7+19*l,15*l,3*l);h[0]=5*(r-l);roll=10*(l-r);h[1]+=2;break;
 case 9:right(-7,r*14,-r*14);left(7,l*14,-l*14);roll=9*(r-l);body=10*(l-r);break;
 case 10:x=.26*d;z=.34*up(Math.sin(c*2));h[2]=-7-8*up(d);h[5]=7+8*up(d);h[1]+=1.7;h[3]=5*r;h[6]=5*l;turn=.32*f;break;
 case 11:y=.065*(l+r)**2;left(7,l*10,11*Math.cos(a));right(-7,r*10,-11*Math.cos(a));pitch=12;z=.24*(1-Math.cos(c));x=.22*Math.sin(c*2);break;
 case 12:turn=.46*Math.sin(a);h[2]=-9;h[5]=9;roll=5*Math.cos(a);h[1]+=1.5;body=-22*Math.sin(a);break;
 case 13:case 14:case 16:{
 const phase=t%4,jump=up(1-((phase-2)/.86)**2),load=up(1-Math.abs(phase-1)*2)+up(1-Math.abs(phase-3)*2);
 y=jump*(k===14?.26:.46);h[1]=1+8*load;pitch=16*load-6*jump;
 left(7+(k===13?14:1)*jump,8*jump,k===13?0:-14*jump);right(-7-(k===13?14:1)*jump,8*jump,k===13?0:-14*jump);
 if(k===16)turn=2*pi*smooth((t-5)/2);break;}
 case 15:turn=2*pi*smooth((t-2)/4);h[3]=5*r;h[6]=5*l;x=.28*Math.sin(c);break;
 case 17:turn=.55*Math.sin(c);roll=11*Math.sin(c);left(6,r*10,-r*16);right(-6,l*5,l*6);x=.26*d;break;
 case 18:h[1]=8+4*beat;h[0]=5*d;h[2]=-14;h[5]=14;x=.78*d;pitch=13;roll=-7*d;break;
 case 19:h[1]=6+4*Math.abs(d);h[0]=9*d;h[2]=-16;h[5]=16;h[4]=7*d;h[7]=-7*d;body=17*d;break;
 case 20:x=.65*d;right(-6-9*up(d),8*up(d),-12*up(d));left(6+9*up(-d),8*up(-d),-12*up(-d));roll=-14*d;pitch=8;break;
 case 21:x=.55*d;y=.16*f*f;h[3]=7*up(f);h[6]=7*up(-f);roll=9*f;break;
 case 22:x=.95*Math.sin(c);z=.29*(1-Math.cos(c));h[3]=6*r;h[6]=6*l;turn=.68*Math.cos(c);break;
 case 24:case 25:case 26:case 30:case 31:{
   const fast=k===30,phase=fast?2*a:a;
   const R=up(Math.sin(phase)),L=k===26?0:up(-Math.sin(phase));
   const height=k===24?29:k===26?25:k===25?16:fast?6:20;
   const back=k===31?13:fast?3:k===25?-10:-15;
   right(-7-4*R,height*R**1.4,back*R);left(7+4*L,height*L**1.4,back*L);
   h[0]=3*(R-L);roll=6*(L-R);
   y=(k===25?.16:k===24?.075:fast?.025:0)*(R+L)**2;
   if(k===25)x=.57*d;
   break;
 }
 case 27:case 28:case 29:case 40:{
   const p=t%4,j=up(1-((p-2)/.85)**2);
   turn=k===29?2*pi*smooth((t-2)/3):k===40?pi*(Math.floor(t/4)+smooth((p-1.15)/1.7)):pi*(smooth((t-.5)/1.5)-smooth((t-5)/1.5));
   if(k===28)turn+=.92*(smooth((t-2)/.8)-smooth((t-4)/.8));
   if(k===40){y=j*.42;h[1]=8*up(1-Math.abs(p-1)*2)+8*up(1-Math.abs(p-3)*2);h[3]=j*7;h[6]=j*10;}
   else if(k===29){const u=smooth((t-1)/.9)-smooth((t-5)/.9);right(-6,0,0);left(7,16*u,-13*u);h[0]=-6*u;x=.12*(Math.cos(turn)-1);z=-.12*Math.sin(turn);}
   else {h[3]=8*r;h[6]=8*l;}
   break;
 }
 case 32:case 33:case 34:case 35:{
   const down=k===34?smooth((t%4)/1.7)-smooth((t%4-1.8)/.6):k===35?smooth(t)-smooth(t-7):.5-.5*Math.cos(b);
   h[1]=1+down*(k===32?8:k===35?15:19);h[0]=k===35?7*down*d:0;
   right(-12,0,3*down);left(12,0,3*down);roll=k===35?-9*d*down:0;
   if(k===34)y=.13*up(1-((t%4-2.7)/.4)**2);
   break;
 }
 case 36:case 37:case 38:case 39:{
   const wave=k===38?d:Math.sin(a);
   h[0]=k===39?1.8*d:8.5*wave;h[1]=k===39?1+7*beat:k===38?6+4*f:5+3*beat;
   roll=k===39?3*d:-13*wave;body=22*wave;
   right(-13,0,0);left(13,0,0);
   if(k===37)turn=pi*(smooth(t)-smooth(t-7));
   if(k===38)z=.085*f;
   break;
 }
 case 23:h[1]=10*up(d);pitch=32*up(d)-7*up(-d);y=.08*up(-d);break;
 }
 return build(['','SS','home',0,pitch,0,body], [...h,y*100,x,roll,turn,z]);
}
const stepsData=steps.flatMap((n,k)=>Array.from({length:96},(_,i)=>step(k,i/12)));
fs.writeFileSync(folder+'steps.bin',Buffer.from(new Float32Array(stepsData.slice(0,24*96).flat()).buffer));
fs.writeFileSync(folder+'extra-steps.bin',Buffer.from(new Float32Array(stepsData.slice(24*96).flat()).buffer));
import {mixer} from '../assets/studio/combo.js';
const mix=mixer(T,new Float32Array(poses.flat()),new Float32Array(stepsData.flat()));
const acts=[
['チャン・チャン！',5,92,1,4,2],
['世界へ',1,3,9,5,0],
['かけ声',6,0,5,52,20],
['弾ける星',13,10,21,31,12],
['走り出す',20,65,23,76,57],
['風のリボン',15,31,70,71,33],
['空中サイン',14,12,24,51,8],
['小さな冒険',0,8,3,6,1],
['はずむ一歩',9,4,2,3,9],
['遠い景色',17,44,56,7,5],
['きらめき',2,8,2,16,0],
['ひとつふたつ',6,1,6,1,4],
['重なる手',4,92,69,4,7],
['宝物',19,5,8,4,97],
['飛び出す前に',-1,9,0,92,62],
['サビ・スターバースト',13,21,95,97,0],
['サビ・集めよう',2,9,3,91,4],
['サビ・笑顔で',21,2,6,96,5],
['サビ・飛び込む',11,44,1,3,0],
['サビ・ドキドキ',12,4,8,4,2],
['サビ・ひとつに',14,7,3,92,0],
['間奏・スライド',18,46,25,48,32],
['間奏・ウインク',8,10,13,15,17],
['差し出すマイク',10,51,52,50,90],
['持ち替え',0,90,80,81,86],
['左のハート',4,84,87,85,89],
['左からの合図',9,82,83,80,90],
['静かな祈り',0,91,92,4,8],
['高鳴り',17,6,7,9,0],
['最終サビ前',-1,69,92,0,62],
['大サビ・飛翔',16,94,20,95,0],
['大サビ・抱きしめて',20,9,4,92,7],
['大サビ・未来',15,3,5,92,0],
['客席と一緒に',7,51,59,52,58],
['フィナーレ',13,42,94,99,20],
['お礼',-1,2,98,60,4],
['最後の星',-1,99,99,99,99],
['幕開き',-1,47,41,20,92],
['はじまりの鼓動',5,2,4,1,5],
['サビ・ありがとう',19,8,4,3,7],
['おまかせコール',21,50,52,59,53],
['おどけて',3,10,14,15,13],
['風を切る',22,44,9,8,1],
['サビ・手を伸ばして',8,1,5,4,0],
['最後のターン',16,70,79,72,31],
['グランドポーズ',-1,62,21,20,99],
['ウィンクで応援',3,8,56,2,95],
['くるりとコール',15,52,40,73,51]
].map(([name,step,...sequence])=>({name,step,sequence,spacing:2}));
const short=[0,1,2,3,5,6,7,8,9,10,11,12,13,28,14,15,16,19,20,33,1,34,36];
const long=[
37,0,1,2,3,4,5,6,
7,8,9,10,24,25,26,42,11,12,13,21,
14,15,16,17,18,43,31,19,20,33,22,47,
7,10,42,8,9,46,38,10,11,12,13,42,28,43,
14,15,16,17,18,43,31,19,20,40,23,41,
27,7,28,9,27,42,12,28,13,29,
30,16,17,43,31,32,39,20,
33,40,0,1,34,4,22,44,35,36];
acts[15].lead=2;acts[30].lead=2;
const schedule={short,long};
const hooks={short:[[15,19]],long:[[21,29],[47,55],[68,76]]};
const beats={};
for(const kind of Object.keys(schedule)){
  const [offset,total]=score[kind],list=beats[kind]=[];
  let prev=-1;
  for(let i=0;i<total;i++){
    const pulse=bin[offset+i]>>4;
    if(prev!==pulse)list.push([i/60]);
    prev=pulse;
  }
}
const bank=acts.flatMap(c=>Array.from({length:96},(_,i)=>mix.sample(c,i/12)));
let rows=[],index=[];
for(const kind of Object.keys(schedule)){
 const ids=schedule[kind],timing=beats[kind],length=score[kind][1],table=[];
 if(Math.ceil(timing.length/8)!==ids.length)throw Error(kind+' '+ids.length);
 for(let n=0;n<ids.length;n++){
  const id=ids[n],next=ids[n+1];
  for(let k=0;k<96;k++){
    let offset=id*96+k;
    if(next!=null&&k>=84){
      const f=bank[id*96+84],g=bank[next*96];
      offset=bank.length+rows.length;
      const u=(k-84)/12;
      const pose=mix.join(f,g,u);
      if(next===15||next===30)pose[76]=g[76]*(1-(1-u)**2);
      rows.push(pose);
    }
    table.push(offset);
  }
 }
 for(let i=0,j=0;i<length;i++){
   while(j+1<timing.length&&timing[j+1][0]<=i/60)j++;
   const u=(i/60-timing[j][0])/((timing[j+1]?.[0]??(timing[j][0]+.34))-timing[j][0]);
   index.push(table[12*j+Math.min(11,Math.floor(u*12))]);
 }
}
// マイクを持ち替えたときの左右の指も事前に書き出す。
const opposite=[score.fingers,...score.hands].flatMap(hand=>Object.values(hand).flatMap(([x,y,z,w])=>[x,-y,-z,w]));
const frames=new Float32Array([...index,...bank.flat(),...rows.flat(),...opposite]);
console.log(acts.length,steps.length,index.length,frames.byteLength)
if(!frames.every(Number.isFinite))throw Error('invalid');
fs.writeFileSync(folder+'catalog.json',JSON.stringify({poses:defs.map(d=>d[0]),steps,acts,schedule,hooks}));
fs.writeFileSync('assets/paid/revue.bin',Buffer.from(frames.buffer));
