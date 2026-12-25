import {software} from './software.js';
// One opaque pass, shared shader. No shadow pass or screen-sized effect buffers.
export const VERT=`#version 300 es
precision highp float;
layout(location=0) in vec3 pos;
layout(location=1) in vec3 color;
layout(location=2) in vec2 tc;
uniform mat4 model;
uniform vec4 vx,vy,vz;
uniform vec3 eye;
uniform float mode;
out vec3 col;
out vec2 uv;
out float mist;
void main(){
 vec3 p=(model*vec4(pos,1.)).xyz-eye;
 float d=dot(vz.xyz,p);
 vec2 q=vec2(dot(vx.xyz,p)*vx.w,dot(vy.xyz,p)*vy.w);
 gl_Position=vec4(q,1.001*d-.32,d);
 if(mode<0.)gl_Position=vec4(pos.xy,.99998,1.);
 mist=mode>1.5?.3:smoothstep(39.,vz.w,d);
 col=color;uv=tc;
}`;
export const FRAG=`#version 300 es
precision highp float;
in vec3 col;
in vec2 uv;
in float mist;
uniform vec3 horizon;
uniform sampler2D art;
uniform float mode,fade;
out vec4 frag;
void main(){
 vec3 c=col;
 if(mode==1.) c=texture(art,uv).rgb*col;
 if(mode>=0.) c=mix(c,horizon,mist*.97);
 frag=vec4(c,fade);
}`;
export function backend(canvas,lite){
 const g=canvas.getContext('webgl2',{alpha:false,antialias:!lite,stencil:false,depth:true,powerPreference:'default',preserveDrawingBuffer:false});
 if(!g)return software(canvas);
 const program=g.createProgram();
 for(const [type,src] of [[g.VERTEX_SHADER,VERT],[g.FRAGMENT_SHADER,FRAG]]){
  let sh=g.createShader(type);g.shaderSource(sh,src);g.compileShader(sh);
  if(!g.getShaderParameter(sh,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(sh));
  g.attachShader(program,sh);g.deleteShader(sh);
 }
 g.linkProgram(program);
 if(!g.getProgramParameter(program,g.LINK_STATUS))throw Error(g.getProgramInfoLog(program));
 g.useProgram(program);
 const u={};for(const k of ['vx','vy','vz','eye','mode','model','horizon','fade'])u[k]=g.getUniformLocation(program,k);
 const items=new Set();
 const empty=g.createTexture();g.bindTexture(g.TEXTURE_2D,empty);
 g.texImage2D(g.TEXTURE_2D,0,g.RGBA,1,1,0,g.RGBA,g.UNSIGNED_BYTE,new Uint8Array([255,255,255,255]));
 g.enable(g.DEPTH_TEST);g.depthFunc(g.LEQUAL);g.blendFunc(g.SRC_ALPHA,g.ONE_MINUS_SRC_ALPHA);
 let bound=null;
 function put(data,bmp){
  const vao=g.createVertexArray(),v=g.createBuffer(),i=g.createBuffer();
  g.bindVertexArray(vao);g.bindBuffer(g.ARRAY_BUFFER,v);g.bufferData(g.ARRAY_BUFFER,data.v,g.STATIC_DRAW);
  g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,i);g.bufferData(g.ELEMENT_ARRAY_BUFFER,data.i,g.STATIC_DRAW);
  [3,3,2].forEach((size,j)=>{g.enableVertexAttribArray(j);g.vertexAttribPointer(j,size,g.FLOAT,false,32,j*12);});
  let tex=null;
  if(bmp){
   tex=g.createTexture();g.bindTexture(g.TEXTURE_2D,tex);
   g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,bmp);
   g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);
   g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.LINEAR);
   g.generateMipmap(g.TEXTURE_2D);bound=null;
  }
  const item={vao,v,i,tex,n:data.i.length};items.add(item);return item;
 }
 function drop(m){if(!m||!items.delete(m))return;g.deleteBuffer(m.i);g.deleteBuffer(m.v);g.deleteVertexArray(m.vao);if(m.tex)g.deleteTexture(m.tex);}
 function begin(camera,horizon){
  g.viewport(0,0,canvas.width,canvas.height);g.clearColor(...horizon,1);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);
  g.uniform3fv(u.horizon,horizon);g.uniform3fv(u.eye,camera.eye);
  for(const k of ['vx','vy','vz'])g.uniform4fv(u[k],camera[k]);
 }
 function draw(it,m,mode=0,fade=1){
  if(!it)return;
  if(fade<1){g.enable(g.BLEND);g.depthMask(false);}
  if(mode<0)g.depthMask(false);
  g.bindVertexArray(it.vao);
  const t=it.tex||empty;if(t!==bound){g.bindTexture(g.TEXTURE_2D,t);bound=t;}
  g.uniformMatrix4fv(u.model,false,m);g.uniform1f(u.mode,mode);g.uniform1f(u.fade,fade);
  g.drawElements(g.TRIANGLES,it.n,g.UNSIGNED_SHORT,0);
  if(fade<1||mode<0){g.depthMask(true);g.disable(g.BLEND);}
 }
 return {put,begin,draw,drop,dispose(){items.forEach(drop);g.deleteTexture(empty);g.deleteProgram(program);g.getExtension('WEBGL_lose_context')?.loseContext();}};
}

