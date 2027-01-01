// 表情確認の水着モデル用。通常の目と同じ5段階で、奥行きと目尻の移動量は1/500 mm単位。
import * as THREE from 'three';
import { eyeSheetGLSL } from '../world/face.js';

const bathIntervals=[[1.15,5.17],[7.12,9.64]];
const showerIntervals=[[.79,5.72],[7.12,9.64],[13.97,18.16],[20.15,23.92]];
const morph=[0,.25,.5,.75,1].map(w=>{
  const t=Math.min(1,w*1.75);
  return .76*t*t*(3-2*t)+.24*w;
});

export function eyeStage(bath,t){
  for(const [start,end] of bath?bathIntervals:showerIntervals){
    if(t>=start && t<end) return Math.round(4*Math.min(1,(t-start)/.14,(end-t)/.16));
  }
  return 0;
}

export function decodeEyes(ab,offset,nv,ni){
  const h=new DataView(ab,offset);
  if(h.byteLength<12 || h.getUint32(0)!==0x4d5a4533) throw Error('bath eye version'); // MZE3
  const top=h.getInt16(4,true), added=h.getUint16(6,true), n=h.getUint32(8,true);
  const start=offset+12, last=start+nv*8+added*2, image=last+n*2;
  if(nv>=65536 || ni%3 || !n || n>ni/3 || added%3 || image+12>ab.byteLength ||
     h.getUint32(image-offset+8)!==0x57454250) throw Error('bath eye data');
  // 描画中は動作用の元バイト列や画像ファイルを保持しない。
  const data=new Int16Array(ab,start,4*nv).slice();
  const seam=new Uint16Array(ab,last-added*2,added), locks=new Uint16Array(ab,last,n);
  if(seam.some(i=>i>=nv) || locks.some(i=>i*3>=ni)) throw Error('bath eye indices');
  return {top,data,seam,locks,webp:new Uint8Array(ab,image)};
}

// 元の共有モデルに属性を追加しない。変化する面だけを元の深度と比較する。
// 元の髪が見えている所はステンシルに残し、手や顔の後ろにある髪は保護しない。
export function eyeGeometry(source,{data,locks,seam}){
  const index=source.index.array, kind=new Uint8Array(index.length/3);
  for(const f of locks) kind[f]=1;
  let moving=0;
  for(let i=0;i<index.length;i+=3){
    if(kind[i/3]) continue;
    for(let j=i;j<i+3;j++){
      const k=index[j]*4;
      if(data[k] || data[k+1] || data[k+2] || data[k+3]){
        kind[i/3]=2; moving+=3; break;
      }
    }
  }
  const hair=index.length-3*locks.length-moving, eyes=index.length-moving;
  const out=new Uint16Array(index.length+seam.length), next=[0,hair,eyes];
  for(let i=0;i<index.length;i+=3){
    const k=kind[i/3], j=next[k];
    out[j]=index[i]; out[j+1]=index[i+1]; out[j+2]=index[i+2]; next[k]+=3;
  }
  out.set(seam,index.length);
  const g=source.clone();
  g.setIndex(new THREE.BufferAttribute(out,1));
  g.setAttribute('bathLid',new THREE.BufferAttribute(data,4));
  g.clearGroups();
  g.addGroup(0,hair,0);                     // 体と動かない部分
  g.addGroup(hair,eyes-hair,1);             // 前髪
  g.addGroup(eyes,moving,2);                // 元のまぶたの深度判定だけ
  g.addGroup(eyes,moving+seam.length,3);    // まぶたと目尻
  return g;
}

export async function bathEyes(src,pack,id,second,edge){
  const image=await createImageBitmap(new Blob([pack.webp],{type:'image/webp'}),{premultiplyAlpha:'none'});
  const geometry=eyeGeometry(src.geometry,pack);
  const sheet=new THREE.Texture(image);
  sheet.flipY=false; sheet.colorSpace=THREE.SRGBColorSpace;
  sheet.generateMipmaps=false; sheet.minFilter=sheet.magFilter=THREE.LinearFilter; sheet.needsUpdate=true;
  const frame=new THREE.Vector2(), layout=new THREE.Vector2(pack.top,0);
  const ref=second?2:1, head=id==='yuzu'||id==='koharu';
  // 不透明メッシュの描画順（グループ順・マテリアルID順）を揃える。2人分の印は別。
  function material(options={},animated=false){
    const {map,side,alphaTest}=src.material;
    const mat=new THREE.MeshBasicMaterial({map,side,alphaTest,...options});
    mat.customProgramCacheKey=()=> 'bath-mz3-'+edge+'-'+(animated?(head?'head':'eyes'):'base');
    mat.onBeforeCompile=shader=>{
      let skin='#include <skinning_vertex>';
      if(animated){
        shader.uniforms.faceFrame={value:frame};
        shader.uniforms.faceLayout={value:layout};
        shader.uniforms.faceSheet={value:sheet};
        shader.vertexShader=`
          attribute vec4 bathLid;
          uniform vec2 faceFrame;
          varying vec3 vFace;
        `+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
          vFace=vec3(vec2(150.,298.)+position.yz*vec2(1000.,-1000.),bathLid.x);
          transformed+=vec3(bathLid.yz*faceFrame.y,${head?'0.':'bathLid.w'})/500000.;
          vec3 lidPoint=transformed;`);
        // ゆず・こはるは首と頭のウェイト境界で線が折れないよう、変位後の点を使う。
        if(head) skin+=`
          if(bathLid.w>0. && faceFrame.y>0.){
            vec3 p=(bindMatrixInverse*getBoneMatrix(39.)*bindMatrix*vec4(lidPoint,1.)).xyz;
            transformed=mix(transformed,p,faceFrame.y*(bathLid.w*.001));
          }`;
        shader.fragmentShader=`
          varying vec3 vFace;
          uniform vec2 faceFrame, faceLayout;
          uniform sampler2D faceSheet;
        `+shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
          if(vFace.z>.5 && faceFrame.x>0.){
            float y=vFace.y;
            vec3 c=diffuseColor.rgb;
            ${eyeSheetGLSL()}
            diffuseColor.rgb=c;
          }`);
      }
      shader.vertexShader=shader.vertexShader.replace('#include <skinning_vertex>',skin+edge);
    };
    return mat;
  }
  const materials=[
    material(),
    material({stencilWrite:true,stencilRef:ref,stencilZPass:THREE.ReplaceStencilOp}),
    material({colorWrite:false,depthWrite:false,depthFunc:THREE.LessDepth,
      stencilWrite:true,stencilFunc:THREE.EqualStencilFunc,stencilRef:ref,stencilZPass:THREE.ZeroStencilOp}),
    material({stencilWrite:true,stencilFunc:THREE.NotEqualStencilFunc,stencilRef:ref},true),
  ];
  return {geometry,materials,
    update(bath,t){const i=eyeStage(bath,t);frame.set(i,morph[i]);},
    dispose(){geometry.dispose();for(const m of materials)m.dispose();sheet.dispose();image.close();}
  };
}
