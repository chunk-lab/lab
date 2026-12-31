// 表情テストで調整した絵と頂点の移動量。骨・ポーズ・元のテクスチャは共用する。
import * as THREE from 'three';

const cache = new WeakMap();
const cast = new Set('baron choco gon hana hikari hikari_idol koharu luna maru mii philosopher shiomi shiori sora yuzu'.split(' '));
const blinkFrames = [0,1,2,3,4,4,4,4,3,3,2,2,1,0];
const quiet = { vowel:-1, opening:0 };

// ファイルはモデルごとに一つ。WebP と頂点順の符号付きバイト列を同時に復元。
async function loadFace(url, geometry, mask) {
  const r = await fetch(url);
  if (!r.ok) throw Error('face ' + r.status);
  return decodeFace(await r.arrayBuffer(),geometry,mask);
}
// 入浴も同じ表情バイナリと頂点属性を使用する。
export async function decodeFace(buffer,geometry,mask=false){
  const b=new Uint8Array(buffer),end=b.indexOf(10);
  const h = JSON.parse(new TextDecoder().decode(b.subarray(0,end)));
  if (h.n !== geometry.attributes.position.count) throw Error('face vertex mismatch');
  const split = end+1+h.length;
  const stream = new Blob([b.subarray(end+1,split)]).stream().pipeThrough(new DecompressionStream('gzip'));
  const [data, image] = await Promise.all([
    new Response(stream).arrayBuffer(),
    createImageBitmap(new Blob([b.subarray(split)],{type:'image/webp'}),{premultiplyAlpha:'none'})
  ]);
  const stride = mask ? 28 : 12;
  if (data.byteLength !== h.n*stride) { image.close(); throw Error('face data'); }
  const texture = new THREE.Texture(image);
  texture.flipY = false;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  const attrs = new THREE.InterleavedBuffer(new Int8Array(data),stride);
  const field = (name,size,index) => geometry.setAttribute(name,new THREE.InterleavedBufferAttribute(attrs,size,index,false));
  field('faceArea',4,0);
  field('faceRest',3,4);
  field('faceBlink',3,7);
  if (mask) for(let i=0;i<5;i++) field('faceMask'+i,3,10+i*3);
  return {texture,h};
}

// スキニング前の頂点を使い、髪や眼鏡にまぶたの絵が乗らないよう面を限定する。
export function shaderParts(mask,guard=false,winkRows=false) {
  const names = mask ? Array.from({length:5},(_,i)=>'faceMask'+i) : [];
  return {
    vertex: `
      attribute vec4 faceArea;
      attribute vec3 faceRest, faceBlink;
      ${names.map(n=>'attribute vec3 '+n+';').join('\n')}
      varying vec4 vFace;
      uniform vec4 faceFrame, faceLayout;
      uniform float faceSide;
    `,
    begin: `
      vec2 fLocal = faceLayout.w < .5 ? position.yz : position.xy;
      vFace = vec4(vec2(150.,faceLayout.w > 1.5 ? 798. : 298.) + fLocal * vec2(1000.,-1000.) + faceArea.zw * .125, faceArea.x,faceArea.y/16.);
      transformed += faceRest * .000125 + faceBlink * (faceSide*(vFace.x-150.)<0. ? 0. : .00005*faceFrame.x);
      ${names.map((n,i)=>'if(faceFrame.y=='+i+'.) transformed += '+n+' * (.0001*faceFrame.z);').join('\n')}
    `,
    fragment: `
      varying vec4 vFace;
      uniform vec4 faceFrame, faceLayout;
      uniform float faceSide;
      uniform sampler2D faceSheet;
      ${guard?'uniform sampler2D faceGuard;':''}
      vec3 drawFace(vec3 c${guard?', vec2 guardUv':''}) {
        float x=vFace.x-150., y=vFace.y;
        float ax=abs(x);
        bool hood=faceFrame.w==2. && ax>71. && ax<119. && vFace.w<.45 && c.g<.21 && c.r>.114 && abs(y-64.)<24.;
        bool temple=faceFrame.w==2. && x>80. && x<111. && abs(y-110.)<35.;
        if(faceFrame.w==3. && vFace.z<=.5 && vFace.w<1. && vFace.w> -3.){
          float q=clamp((x-97.-.26*(y-80.))/8.,0.,1.);
          vec2 d=vec2((x-99.-.27*(y-80.))/7.,(y-82.)/10.);
          c=mix(c,mix(vec3(.0024,.107,.347),vec3(.007,.527,.956),q),clamp(2.2-dot(d,d),0.,1.));
        }
        if((vFace.z<=.5 && !hood && !temple) || vFace.w<=-2.8 || vFace.w>=(temple?3.8:1.)) return c;
        if(faceFrame.w==1. && c.b>c.r+.015 && c.b>c.g+.042 && c.b>.222 && (ax>86.||ax<32.||(y-faceLayout.x<34.&&ax<48.)) && !(ax>92.&&ax<105.&&abs(y-79.)<16.))return c;
        if(vFace.x>0. && vFace.x<300. && y>faceLayout.x && y<faceLayout.x+140.) {
          float row=faceSide*x<0. ? 0. : faceFrame.x;
          ${winkRows?'if(abs(faceSide)>.5 && row>0.) row+=4.;':''}
          vec2 uv = vec2(vFace.x/300.,((y-faceLayout.x)/140.+row)*180./SHEET_HEIGHT);
          vec4 eyeInk = texture2D(faceSheet,uv);
          c=mix(c,eyeInk.rgb,eyeInk.a${guard?'*texture2D(faceGuard,guardUv).r':''});
        }
        MOUTH
        return c;
      }
    `.replace('SHEET_HEIGHT',winkRows?'1620.':mask?'900.':'1340.')
      .replace('MOUTH',mask||winkRows?'':`
        vec2 lip = (vFace.xy-faceLayout.yz) / vec2(120.,80.);
        if(faceFrame.y>=0. && lip.x>0. && lip.y>0. && lip.x<1. && lip.y<1.) {
          vec2 uv = (vec2(128.,88.)*(lip+vec2(faceFrame.z-1.,faceFrame.y))+vec2(0.,900.))/vec2(384.,1340.);
          vec4 ink = texture2D(faceSheet,uv);
          c=mix(c,ink.rgb,ink.a);
        }`),
  };
}

export function decorate(original, pack, frame, mask, side, guard=null) {
  const mat = original.clone(), {texture,h} = pack;
  mat.customProgramCacheKey = () => (mask?'town-face-mask-1':'town-face-1')+(guard?'-surface':'');
  mat.onBeforeCompile = shader => {
    const src = shaderParts(mask,!!guard,!!guard && h.winkRows===4);
    if(guard)shader.uniforms.faceGuard={value:guard};
    shader.uniforms.faceSheet = {value:texture};
    shader.uniforms.faceSide = side;
    shader.uniforms.faceFrame = {value:frame};
    shader.uniforms.faceLayout = {value:new THREE.Vector4(h.top,h.ox,h.oy,h.u)};
    shader.vertexShader = src.vertex + shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+src.begin);
    shader.fragmentShader = src.fragment + shader.fragmentShader
      .replace('#include <map_fragment>','#include <map_fragment>\n diffuseColor.rgb=drawFace(diffuseColor.rgb'+(guard?',vMapUv':'')+');')
      .replace('#include <emissivemap_fragment>','totalEmissiveRadiance *= diffuseColor.rgb;');
  };
  return mat;
}

export function bindFace(ch, model, key, urlOf, studio) {
  if (!cast.has(key) || typeof DecompressionStream==='undefined' || typeof createImageBitmap==='undefined') return;
  let mesh;
  model.traverse(m=>{ if(!mesh && m.isSkinnedMesh && m.material?.map)mesh=m; });
  if (!mesh) return;
  const mask=key==='luna', original=mesh.material, geo=mesh.geometry;
  const frame=new THREE.Vector4(0,-1,0,mask?2:key==='hikari'?1:key==='sora'?3:0);
  let next=performance.now()+1300+Math.random()*4200, pending=false, disposed=false, material, voice, retry=0;
  const old=mesh.onBeforeRender,side={value:0};
  let code=0,sheet;
  function releaseSheet(texture){
    if(!studio)return;
    cache.delete(geo);
    texture?.dispose();texture?.image?.close?.();
  }
  function prepare() {
    if (pending || disposed || performance.now()<retry) return;
    pending=true;
    if(!cache.has(geo))cache.set(geo,loadFace(urlOf('faces/'+key+'.bin?v=1'),geo,mask));
    const task=cache.get(geo);
    task.then(data=>{
      if(disposed){releaseSheet(data.texture);return;}
      sheet=data.texture;
      mesh.material=material=decorate(original,data,frame,mask,side);
      studio?.ready(true);
    }).catch(()=>{
      // 通信が切れたときは元の顔で続け、近くにいるときだけ再試行。
      if(cache.get(geo)===task)cache.delete(geo);
      pending=false;retry=performance.now()+30000;
      if(!disposed)studio?.ready(false);
    });
  }
  ch.facePose = value => {code=value; if(code&&!pending)prepare()};
  ch.faceVoice = sample => {voice=sample; if(sample)prepare()};
  mesh.onBeforeRender=function(renderer,scene,camera) {
    old.apply(this,arguments);
    if (!pending) {
      if (camera.position.distanceToSquared(ch.root.position)<100) prepare();
      return;
    }
    if (!material) return;
    const time=performance.now();
    if (!code && !voice && time<next && frame.y===-1 && !frame.x) return;
    const step=Math.floor((time-next)/16);
    frame.x=step>=0 ? blinkFrames[step]||0 : 0;
    if (step>=blinkFrames.length)next=time+2700+Math.random()*4100;
    const eye=code&15,lip=code>>4;
    side.value=eye>9?1:eye>5?-1:0;
    if(eye)frame.x=eye===1?0:1+((eye-2)%4);
    else if(studio&&!studio.playing())frame.x=0;
    if(lip){
      frame.y=Math.floor((lip-1)/3);
      frame.z=(1+(lip-1)%3)/(mask?3:1);
      return;
    }
    const mouth=voice?.(time)||quiet;
    frame.y=mouth.opening>.1?mouth.vowel:-1;
    frame.z=mask?mouth.opening:Math.max(1,Math.round(mouth.opening*3));
  };
  ch.releaseFace=()=>{
    disposed=true;
    mesh.onBeforeRender=old;mesh.material=original;
    material?.dispose();releaseSheet(sheet);voice=null;ch.faceVoice=ch.facePose=null;
  };
}
