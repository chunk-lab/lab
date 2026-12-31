// 自宅の家具で試作の焼き込み済みスキニングを再生する。物理やIKは使わない。
import * as THREE from 'three';
import { loadBathModel, urlModels } from '../world/glbchar.js';
import { BATH_CAST } from './bathAccess.js';

const EYE_W=580, EYE_H=480, EYE_PIXELS=EYE_W*EYE_H;
const STRIDE = 65 * 12, N = 180, UP = 37, FRAMES = N * 2 + UP;
const clamp = (v,a,b) => Math.max(a,Math.min(b,v));
const rand = n => { const x = Math.sin(n*127.1+17.8)*43758.5453; return x-Math.floor(x); };
const casts = new Map(BATH_CAST.map(c => [c.id,c]));

export function decodeBathPack(ab) {
  const h = new DataView(ab);
  const nv=h.getUint32(0,true), ni=h.getUint32(4,true), count=h.getUint32(8,true), eyeBytes=h.getUint32(12,true);
  if(count!==FRAMES || !nv || !ni || eyeBytes!==EYE_PIXELS*5 || ab.byteLength!==16+count*STRIDE*2+eyeBytes) throw Error('bath data version');
  const bytes=new Uint8Array(ab,16,count*STRIDE*2), frames=new Float32Array(count*STRIDE), plane=count*STRIDE;
  for(let k=0;k<STRIDE;k++){
    let z=0;
    for(let t=0;t<count;t++){
      const at=k*count+t, q=bytes[at]|bytes[at+plane]<<8;
      z+=(q<<16)>>16; frames[t*STRIDE+k]=z/4096;
    }
  }
  return {nv,ni,frames,eyeRGBA:new Uint8Array(ab,16+plane*2,EYE_PIXELS*4),eyeDepth:new Uint8Array(ab,16+plane*2+EYE_PIXELS*4,EYE_PIXELS)};
}
async function readPack(c) {
  const r=await fetch(urlModels('bath/'+c.asset+'.gz?v=2'));
  if(!r.ok) throw Error('bath '+r.status);
  let ab=await r.arrayBuffer();
  if(new Uint8Array(ab)[0]===31 && new Uint8Array(ab)[1]===139) {
    if(typeof DecompressionStream==='undefined') throw Error('gzip unsupported');
    ab=await new Response(new Blob([ab]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  }
  return decodeBathPack(ab);
}
// 顔の元座標に投影するため、UV境界の塗り残しや継ぎ目が発生しない。
function faceTexture(data,format,colorSpace){
  const tex=new THREE.DataTexture(data,EYE_W,EYE_H,format);
  tex.colorSpace=colorSpace;tex.minFilter=tex.magFilter=THREE.LinearFilter;
  tex.generateMipmaps=false;tex.flipY=false;tex.needsUpdate=true;return tex;
}
function showerClock(t) {
  const phase=t%24;
  return phase;
}
function actorClock(bath,offset) {
  let t=offset, hold=10+Math.random()*12, insert=Math.random()<.5?0:12;
  return dt => {
    t+=dt;
    if(bath) {
      while(t>=12+hold){t-=12+hold;hold=10+Math.random()*12;}
      // 3.125秒付近のもたれた姿勢を最低10秒保つ。つなぎ目も連続。
      const u=t-3.125;
      if(u<=0) return t;
      if(u>=hold) return t-hold;
      const w=2*Math.PI*Math.ceil(hold/6.8)/hold;
      return 3.125+Math.sin(w*u)/w;
    }
    if(t>=24){t%=24;insert=[0,12,20][Math.floor(Math.random()*3)];}
    const base=showerClock(t);
    return base<insert?base:base<insert+4?20+base-insert:base-4;
  };
}
function isClosed(bath,t) {
  return bath ? (t>=1.15&&t<5.17)||(t>=7.12&&t<9.64)
    : (t>=.79&&t<5.72)||(t>=7.12&&t<9.64)||(t>=13.97&&t<18.16)||(t>=20.15&&t<23.92);
}
function framePair(bath,t){
  let start=0,count=N,at;
  if(bath){start=N;at=(t%12)*N/12;}
  else if(t>=20){start=2*N;count=UP;at=clamp((t-20)*9,0,UP-1);}
  else at=(t%20)*N/20;
  const i=Math.floor(at), j=start===2*N?Math.min(count-1,i+1):(i+1)%count;
  return [(start+i)*STRIDE,(start+j)*STRIDE,at-i];
}
async function makeActor(id,bath,pair,second) {
  const c=casts.get(id);
  if(!c) throw Error('bath cast');
  const pack=await readPack(c), gltf=await loadBathModel(c.sku,pack.nv,pack.ni);
  let src;
  gltf.scene.traverse(o=>{if(!src&&o.isSkinnedMesh)src=o;});
  if(!src || src.geometry.attributes.position.count!==pack.nv || src.geometry.index?.count!==pack.ni || src.skeleton.bones.length!==65)
    throw Error('bath model changed: '+id);
  // 焼き込み行列は元GLBの頂点座標から家具ローカルへの変換。既存の骨を変更しない。
  // 試作と同じく、陰影が描かれた元のテクスチャをそのまま表示する。
  // 家の強い照明を二重に掛けると肌や水着の色が白く飛ぶため。
  const original=src.material.map, mat=new THREE.MeshBasicMaterial({map:original,color:0xffffff,side:src.material.side,alphaTest:src.material.alphaTest,transparent:src.material.transparent});
  const lid=faceTexture(pack.eyeRGBA,THREE.RGBAFormat,THREE.SRGBColorSpace);
  const lidDepth=faceTexture(pack.eyeDepth,THREE.RedFormat,THREE.NoColorSpace);
  const eyeOn={value:0};
  mat.customProgramCacheKey=()=> 'home-bath-eye-v2-'+id+'-'+(bath?(pair?'pair':'single'):'shower');
  mat.onBeforeCompile=shader=>{
    shader.uniforms.bathEyeOn=eyeOn;
    shader.uniforms.bathEyeColor={value:lid};
    shader.uniforms.bathEyeDepth={value:lidDepth};
    shader.vertexShader='varying vec3 vBathLocal;\nuniform float bathEyeOn;\nuniform sampler2D bathEyeColor;\nuniform sampler2D bathEyeDepth;\n'+shader.vertexShader;
    shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvBathLocal=position;');
    shader.fragmentShader='varying vec3 vBathLocal;\nuniform float bathEyeOn;\nuniform sampler2D bathEyeColor;\nuniform sampler2D bathEyeDepth;\n'+shader.fragmentShader;
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
      if(bathEyeOn>.5){
        vec2 eyeUv=vec2((vBathLocal.y*1000.+145.)/290.,(360.-vBathLocal.z*1000.)/240.);
        if(eyeUv.x>=0.&&eyeUv.x<=1.&&eyeUv.y>=0.&&eyeUv.y<=1.){
          vec4 ink=texture2D(bathEyeColor,eyeUv);
          float d=vBathLocal.x*1000.-texture2D(bathEyeDepth,eyeUv).r*255.;
          float cover=smoothstep(-48.,-32.,d)*(1.-smoothstep(18.,36.,d));
          diffuseColor.rgb=mix(diffuseColor.rgb,ink.rgb,ink.a*cover);
        }
      }`);
    // 2体は眼の周辺の首・頭の骨ウェイトが混在する。閉じたときだけ頭に揃え、線の段差を防ぐ。
    if(id==='yuzu'||id==='koharu'){
      shader.vertexShader=shader.vertexShader.replace('#include <skinning_vertex>',`#include <skinning_vertex>
      if(bathEyeOn>.5){
        vec2 uv=vec2((position.y*1000.+145.)/290.,(360.-position.z*1000.)/240.);
        if(uv.x>0.&&uv.x<1.&&uv.y>0.&&uv.y<1.){
          float a=texture2D(bathEyeColor,uv).a;
          float d=position.x*1000.-texture2D(bathEyeDepth,uv).r*255.;
          float w=a*smoothstep(-48.,-32.,d)*(1.-smoothstep(18.,36.,d));
          vec3 head=(bindMatrixInverse*getBoneMatrix(39.)*bindMatrix*vec4(position,1.)).xyz;
          transformed=mix(transformed,head,w);
        }
      }`);
    }
    // 浴槽の縁補正は元のまま。
    if(bath) shader.vertexShader=shader.vertexShader.replace('#include <skinning_vertex>',`#include <skinning_vertex>
        float xx=transformed.x+${pair?'.36':'0.'};
        float zz=transformed.z-${pair?'.048':'0.'};
        if(position.z>-.15 || skinIndex.x==39. || skinIndex.x==40.){
          float edge=abs(xx)-${pair?'1.25':'.9'};
          transformed.y=max(transformed.y,.63+edge*.18-3.5*max(0.,abs(edge)-.081));
          if(skinIndex.x==39. || skinIndex.x==40.)transformed.y=max(transformed.y,.49);
          float side=${pair?'.36':'.29'}+max(0.,transformed.y-.6)*1.5;
          transformed.z=clamp(zz,-side,side)+${pair?'.048':'0.'};
        }`);
  };
  const mesh=new THREE.SkinnedMesh(src.geometry,mat), bones=Array.from({length:65},()=>new THREE.Bone());
  const skeleton=new THREE.Skeleton(bones,bones.map(()=>new THREE.Matrix4()));
  mesh.bindMode='detached'; mesh.bind(skeleton,new THREE.Matrix4()); mesh.frustumCulled=false;
  // Threeが描画前に呼ぶupdateは、事前計算行列を上書きしない。
  skeleton.update=()=>{if(skeleton.boneTexture)skeleton.boneTexture.needsUpdate=true;};
  const root=new THREE.Group(); root.add(mesh);
  if(pair){root.scale.setScalar(.72);root.position.set(second?-.26:.26,.14,second?.035:-.035);if(second)root.rotation.y=Math.PI;}
  const time=actorClock(bath,second?4.6:0);
  function update(dt){
    const t=time(dt),[a,b,k]=framePair(bath,t), F=pack.frames, M=skeleton.boneMatrices;
    for(let j=0;j<65;j++){
      const x=a+j*12,y=b+j*12,z=j*16;
      const v=i=>F[x+i]+(F[y+i]-F[x+i])*k;
      M[z]=v(0);M[z+1]=v(4);M[z+2]=v(8);M[z+3]=0;
      M[z+4]=v(1);M[z+5]=v(5);M[z+6]=v(9);M[z+7]=0;
      M[z+8]=v(2);M[z+9]=v(6);M[z+10]=v(10);M[z+11]=0;
      M[z+12]=v(3);M[z+13]=v(7);M[z+14]=v(11);M[z+15]=1;
    }
    eyeOn.value=isClosed(bath,t)?1:0;
  }
  update(0);
  return {root,update,dispose(){root.removeFromParent();skeleton.dispose();mat.dispose();lid.dispose();lidDepth.dispose();}};
}
// 元の浴槽の水面三角形だけ外す。終了時に元の共有geometryへ戻す。
function openWaterSurface(fixture) {
  fixture.updateWorldMatrix(true,true);
  const inv=fixture.matrixWorld.clone().invert(), restore=[];
  fixture.traverse(m=>{
    if(!m.isMesh || !m.geometry?.index) return;
    const g=m.geometry, p=g.attributes.position, ix=g.index, x=new THREE.Matrix4().multiplyMatrices(inv,m.matrixWorld);
    const A=new THREE.Vector3(), kept=[]; let cut=0;
    for(let j=0;j<ix.count;j+=3){
      let inside=true;
      for(let k=0;k<3;k++){
        A.fromBufferAttribute(p,ix.getX(j+k)).applyMatrix4(x);
        if(!(A.y>.455&&A.y<.513&&Math.abs(A.x)<.86&&Math.abs(A.z)<.36))inside=false;
      }
      if(inside)cut++;else kept.push(ix.getX(j),ix.getX(j+1),ix.getX(j+2));
    }
    if(cut){
      // 量子化された家具の色/UV属性は共有したまま、インデックスだけ差し替える。
      const clone=new THREE.BufferGeometry();
      for(const [name,attr] of Object.entries(g.attributes))clone.setAttribute(name,attr);
      clone.setIndex(kept); m.geometry=clone;
      restore.push(()=>{m.geometry=g;clone.dispose();});
    }
  });
  return ()=>restore.forEach(f=>f());
}
function waterEffects(group,bath,pair) {
  const own=[],add=o=>{group.add(o);own.push(o);return o;};
  let stream, positions, clock=0;
  if(bath){
    const sh=new THREE.Shape(), x=.82,z=.32,r=.14;
    sh.moveTo(-x+r,-z);sh.lineTo(x-r,-z);sh.quadraticCurveTo(x,-z,x,-z+r);sh.lineTo(x,z-r);sh.quadraticCurveTo(x,z,x-r,z);sh.lineTo(-x+r,z);sh.quadraticCurveTo(-x,z,-x,z-r);sh.lineTo(-x,-z+r);sh.quadraticCurveTo(-x,-z,-x+r,-z);
    const water=add(new THREE.Mesh(new THREE.ShapeGeometry(sh,12),new THREE.MeshBasicMaterial({color:0x8edce8,transparent:true,opacity:.48,depthWrite:false,side:THREE.DoubleSide})));
    water.rotation.x=-Math.PI/2;water.position.y=.499;
    const foam=add(new THREE.InstancedMesh(new THREE.SphereGeometry(1,7,5),new THREE.MeshBasicMaterial({color:0xf2ffff}),44));
    const dummy=new THREE.Object3D();
    for(let i=0;i<44;i++){
      const a=i*2.4,d=Math.sqrt(i/44),s=.034+rand(i)*.027;
      dummy.position.set((pair?0:-.32)+Math.cos(a)*d*(pair?.24:.22),.501+rand(i+44)*.013,Math.sin(a)*d*.23);
      dummy.scale.set(s,s*.65,s); dummy.updateMatrix();foam.setMatrixAt(i,dummy.matrix);
    }
    foam.instanceMatrix.needsUpdate=true;
  } else {
    const g=new THREE.BufferGeometry();positions=new Float32Array(70*6);g.setAttribute('position',new THREE.BufferAttribute(positions,3));
    stream=add(new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:0xc5f2ff,transparent:true,opacity:.53,depthWrite:false})));stream.frustumCulled=false;
  }
  return {update(dt){
    clock+=dt;
    if(!stream)return;
    for(let i=0;i<70;i++){
      const a=rand(i*3)*Math.PI*2,r=Math.sqrt(rand(i*3+1))*.24, phase=(rand(i*3+2)+clock*.92)%1;
      const y=1.91-1.79*phase, k=i*6, x=-.12+Math.cos(a)*r*(.3+phase), z=-.17+Math.sin(a)*r*(.3+phase);
      positions.set([x,y,z,x+.018*Math.cos(a),y-.085,z+.018*Math.sin(a)],k);
    }
    stream.geometry.attributes.position.needsUpdate=true;
  },dispose(){for(const o of own){o.removeFromParent();o.geometry.dispose();o.material.dispose();}}};
}
export async function createBathView({scene,fixture,ids,bath}) {
  const group=new THREE.Group(); group.position.copy(fixture.position);group.quaternion.copy(fixture.quaternion);
  const actors=[];
  try {
    // 逐次ロード。スマホで2人分を一度に展開しない。
    for(let i=0;i<ids.length;i++){const a=await makeActor(ids[i],bath,ids.length===2,i===1);actors.push(a);group.add(a.root);}
  } catch(e){actors.forEach(a=>a.dispose());throw e;}
  let restore=()=>{},water;
  try { if(bath)restore=openWaterSurface(fixture); water=waterEffects(group,bath,ids.length===2);scene.add(group); }
  catch(e){restore(); actors.forEach(a=>a.dispose());throw e;}
  let dead=false;
  return {group,update(dt){if(dead)return;actors.forEach(a=>a.update(dt));water.update(dt);},dispose(){if(dead)return;dead=true;water.dispose();actors.forEach(a=>a.dispose());restore();group.removeFromParent();}};
}

