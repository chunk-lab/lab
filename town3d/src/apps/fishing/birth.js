// 合成専用。表面の点は制作時に各モデルから採取。再生中に形状を走査しない。
import * as T from 'three';

let atlas;
export function spray(url){
  if(!atlas)atlas=fetch(url).then(async r=>{
    if(!r.ok)throw Error('spray '+r.status);
    const data=await r.arrayBuffer();
    const keys=JSON.parse(new TextDecoder().decode(new Uint8Array(data,0,1536)));
    return new Map(keys.map((k,i)=>[k,new Uint8Array(data,1536+i*3456,3456)]));
  }).catch(e=>{atlas=null;throw e;});
  return atlas;
}

const vertex=`
  uniform float time,seed,density;
  uniform mat4 start,finish;
  attribute vec3 goal;
  varying float light,heat;
  float hash(float x){return fract(sin(x*17.259)*283.54);}
  void main(){
    float id=float(gl_VertexID)+seed*1573.;
    float a=hash(id),b=hash(id+8.2),c=hash(id+.3);
    vec3 home=(position-128.)/210.,end=(goal-128.)/210.;
    vec3 A=(start*vec4(home,1.)).xyz;
    vec3 B=(finish*vec4(end,1.)).xyz;
    float release=.84+(.5-home.y)*.68;
    float f=smoothstep(release-.11,release+.97,time);
    float lock=2.54+.81*(end.x+.5)+a*.16;
    float h=smoothstep(lock-.66,lock+.43,time);
    float spin=seed+time*5.35-a*3.6+.14*c;
    float radius=(.105+.21*b)*(.56+.52*sin(3.4*time-1.8*a))+.012;
    vec3 stream=vec3(cos(spin)*radius,(a-.5)*.71+(time-2.2)*.58,sin(spin)*radius);
    vec3 pos=mix(mix(A,stream,f),B,h);
    pos.y+=sin(f*3.14159)*(.04+.2*b);
    float spray=smoothstep(3.95,5.51,time);
    pos+=vec3(cos(c*6.28),sin(c*6.28),b-.5)*spray*(.5+b);
    light=smoothstep(release-.2,release+.06,time)*(1.-smoothstep(3.59+b*.89,4.9+b*.43,time));
    heat=.5+.5*sin(16.*time+b*54.);
    gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
    gl_PointSize=(2.1+3.*heat+3.3*c+spray*5.)*density;
  }`;
const fragment=`
  uniform vec3 hue;
  varying float light,heat;
  void main(){
    float r=length(2.*gl_PointCoord-1.);
    vec3 col=mix(hue,vec3(1.),.47*heat);
    gl_FragColor=vec4(col,(1.-smoothstep(.03,1.,r))*light*(.29+.61*heat));
  }`;

// 同じスキャン面を粒子とモデルが共有する。出発は上から、再構成は左から。
function dissolve(mesh,reveal){
  const mat=mesh.material.clone();
  mesh.material=mat;
  const progress={value:0};
  mesh.updateMatrix();mesh.parent.updateMatrix();
  const frame={value:new T.Matrix4().multiplyMatrices(mesh.parent.matrix,mesh.matrix)};
  mat.customProgramCacheKey=()=>reveal?'tide-in':'tide-out';
  mat.onBeforeCompile=s=>{
    s.uniforms.progress=progress;s.uniforms.frame=frame;
    s.vertexShader='uniform mat4 frame;varying vec3 surface;\n'+s.vertexShader.replace('#include <project_vertex>',
      '#include <project_vertex>\nsurface=(frame*vec4(transformed,1.)).xyz;');
    s.fragmentShader='uniform float progress;varying vec3 surface;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
      float noise=.016*sin(surface.y*47.+surface.z*71.)+.011*cos(surface.x*87.);
      float edge=${reveal?'progress-(surface.x+.5)':'(.5-surface.y)-progress'}+noise;
      if(edge<0.)discard;
      outgoingLight+=vec3(.38,1.,1.)*(1.-smoothstep(0.,.115,edge))*2.;
      #include <opaque_fragment>`);
  };
  return {mat,update(t){
    progress.value=reveal?(t-3.31)/.88:(t-.84)/.68;
  }};
}

function current(scene,from,to,samples,keys,result,density,alive){
  const clouds=[],masks=[];
  for(const part of [...from,to])masks.push(dissolve(part.children[0].children[0],part===to));
  from.forEach((part,i)=>{
    const g=new T.BufferGeometry(),seed=i*6.283/from.length;
    g.setAttribute('position',new T.BufferAttribute(samples.get(keys[i]),3));
    g.setAttribute('goal',new T.BufferAttribute(samples.get(result),3));
    const hue=new T.Color((alive?[0x23e5ff,0xffae58]:[0x27deff,0xff79cf,0xffdd62])[i%3]);
    const mat=new T.ShaderMaterial({vertexShader:vertex,fragmentShader:fragment,
      transparent:true,blending:T.AdditiveBlending,depthWrite:false,
      uniforms:{seed:{value:seed},density:{value:density},time:{value:0},hue:{value:hue},
        start:{value:part.matrix},finish:{value:to.matrix}}});
    const dots=new T.Points(g,mat);dots.frustumCulled=false;dots.renderOrder=5;
    scene.add(dots);clouds.push(dots);
  });
  return {
    update(t){
      for(const dot of clouds){dot.visible=t>.53&&t<5.4;dot.material.uniforms.time.value=t;}
      for(const mask of masks)mask.update(t);
    },
    dispose(){
      for(const dot of clouds){dot.geometry.dispose();dot.material.dispose();}
      for(const mask of masks)mask.mat.dispose();
    }
  };
}
const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
export function direct({scene,cam,renderer,from,to,keys,b,samples,ov,pose,sfx,close}){
  const alive=b.section===6,density=renderer.getPixelRatio();
  const sprayFX=current(scene,from,to,samples,keys,b.shape,density,alive);
  const legend=ov.querySelector('.tide-step'),card=ov.querySelector('.reveal');
  const cues=[[0,'plunge'],[1.03,'foam'],[2.44,'undertow'],[4.02,'breaker']];
  let start=performance.now(),frame=0,index=0,done=false,drag,yaw=0,pitch=0;
  const speed=b.rar===3?1:b.rar===2?1.08:1.2;
  function shot(now){
    if(!ov.isConnected){stop();return;}
    const t=Math.max(0,(now-start)*.001*speed);
    while(index<cues.length&&t>=cues[index][0])sfx.play(cues[index++][1],b.rar===3);
    const fold=ease((t-.3)/1.5);
    from.forEach((part,i)=>{
      const a=i*6.283/from.length+(from.length===3?1.57:.27)+fold*1.05;
      const radius=.303-.106*fold;
      part.visible=t<1.81;
      part.position.set(radius*Math.cos(a),radius*.82*Math.sin(a)+.016*Math.sin(3*t+i),0);
      part.rotation.set(.12,-.43+.31*Math.sin(2*t+i),.056*Math.sin(4*t+i));
      part.scale.setScalar((from.length===3 ? .361:.41)*(.68+.32*ease(t/.45)));
      part.updateMatrix();
      if(part.visible){
        const input=part.children[0];
        if(input.shine)input.shine.visible=t<.93;
        pose(input,input.children[0].name==='d10'?2450:now);
      }
    });
    const born=ease((t-3.94)/.95);
    to.visible=t>3.18;
    to.scale.setScalar(.78+.13*Math.sin(born*Math.PI)+.036*born);
    to.rotation.set(.115+pitch,-.32+.27*Math.sin((t-4.5)*1.45)+yaw-.72*Math.sin(born*Math.PI),alive ? .056*Math.sin(2*t):0);
    to.position.y=(alive ? .023:.009)*Math.sin(2*t);
    to.updateMatrix();
    const group=to.children[0],shine=group.shine;
    if(shine)shine.visible=t>4;
    if(to.visible)pose(group,b.shape==='d10'?2470+Math.max(0,t-4.2)*1000:(t-3.4)*1000);
    sprayFX.update(t);
    const power=ease((t-1.72)/.8)*(1-ease((t-2.53)/.74));
    ov.style.setProperty('--dark',power*(b.rar===3 ? .95:.65));
    ov.style.setProperty('--surf',Math.sin(Math.PI*ease((t-3.78)/1.15)));
    const label=t<1.16?'共　鳴':t<2.71?'融　合':alive?'覚　醒':'結　晶';
    if(legend.textContent!==label)legend.textContent=label;
    if(!done&&t>=4.36){
      done=true;ov.classList.add('arrived');card.hidden=false;
    }
    renderer.render(scene,cam);
    frame=requestAnimationFrame(shot);
  }
  function stop(){cancelAnimationFrame(frame);sprayFX.dispose();close();}
  ov.onpointerdown=e=>{
    if(!done||e.target.closest('button'))return;
    ov.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,yaw,pitch];
  };
  ov.onpointermove=e=>{
    if(!drag)return;
    yaw=drag[2]+(e.clientX-drag[0])*.017;
    pitch=Math.max(-1,Math.min(1,drag[3]+(e.clientY-drag[1])*.012));
  };
  ov.onlostpointercapture=()=>{drag=null;};
  ov.onclick=e=>{
    e.stopPropagation();
    if(!done){
      if(index<3)index=3;
      start=Math.min(start,performance.now()-4040/speed);return;
    }
    const button=e.target.closest('button');
    if(button){stop();if(button.hasAttribute('data-look'))b.look();}
  };
  frame=requestAnimationFrame(shot);
}
