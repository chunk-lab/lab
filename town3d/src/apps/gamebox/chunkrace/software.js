// Compatibility renderer for WebViews that don't supply a WebGL 2 context.
// Same indexed road meshes, camera, rider textures and depth ordering as the GPU path.
// One small colour buffer and one inverse-depth buffer, reused across frames.
export function software(canvas){
 const ctx=canvas.getContext('2d',{alpha:false});
 if(!ctx)throw Error('この環境では3Dの描画を開始できません。別のブラウザで開いてください。');
 let width=0,height=0,image,rgba,depth,cam,horizon,verts=new Float32Array(0);
 function put(data,bmp){
  let tex=null;
  if(bmp){
   const sheet=document.createElement('canvas');sheet.width=sheet.height=512;
   const g=sheet.getContext('2d',{willReadFrequently:true});g.drawImage(bmp,0,0,512,512);
   tex=g.getImageData(0,0,512,512).data;sheet.width=sheet.height=1;
  }
  return {v:data.v,i:data.i,tex};
 }
 function begin(eye,sky){
  if(width!==canvas.width||height!==canvas.height){
   width=canvas.width;height=canvas.height;
   image=ctx.createImageData(width,height);rgba=image.data;depth=new Float32Array(width*height);
  }
  depth.fill(0);cam=eye;horizon=sky;
 }
 function triangle(a,b,c,tex,alpha,sky){
  const v=verts;
  if(v[a+1]>v[b+1]){let q=a;a=b;b=q;}
  if(v[b+1]>v[c+1]){let q=c;c=b;b=q;}
  if(v[a+1]>v[b+1]){let q=a;a=b;b=q;}
  const x0=v[a],y0=v[a+1],x1=v[b],y1=v[b+1],x2=v[c],y2=v[c+1];
  const lo=Math.max(0,Math.ceil(y0)),hi=Math.min(height,Math.ceil(y2));
  if(hi<=lo||Math.max(x0,x1,x2)<0||Math.min(x0,x1,x2)>=width)return;
  const dx=x1-x0,dy=y1-y0,ex=x2-x0,ey=y2-y0,det=dx*ey-dy*ex;
  if(Math.abs(det)<.035)return;
  const ux=ey/det,uy=-ex/det,vx=-dy/det,vy=dx/det;
  const z0=v[a+2],dz=v[b+2]-z0,ez=v[c+2]-z0;
  const s1=dy?dx/dy:0,s2=ex/ey,s3=y2===y1?0:(x2-x1)/(y2-y1);
  const r=v[a+3],g=v[a+4],bl=v[a+5];
  const dr=v[b+3]-r,er=v[c+3]-r,dg=v[b+4]-g,eg=v[c+4]-g,db=v[b+5]-bl,eb=v[c+5]-bl;
  const tx=v[a+6],ty=v[a+7],dtx=v[b+6]-tx,etx=v[c+6]-tx,dty=v[b+7]-ty,ety=v[c+7]-ty;
  for(let y=lo;y<hi;y++){
   const l=x0+(y-y0)*s2,k=y<y1?x0+(y-y0)*s1:x1+(y-y1)*s3;
   const x=Math.max(0,Math.ceil(Math.min(l,k))),end=Math.min(width,Math.ceil(Math.max(l,k)));
   let u=(x-x0)*ux+(y-y0)*uy,w=(x-x0)*vx+(y-y0)*vy;
   for(let j=y*width+x,m=y*width+end;j<m;j++,u+=ux,w+=vx){
    const z=z0+dz*u+ez*w;
    if(z<depth[j])continue;
    let rr=r+dr*u+er*w,gg=g+dg*u+eg*w,bb=bl+db*u+eb*w;
    if(tex){
     const col=(((ty+dty*u+ety*w)/z)&511)*512+(((tx+dtx*u+etx*w)/z)&511);
     const ix=col*4;
     rr*=tex[ix];gg*=tex[ix+1];bb*=tex[ix+2];
    }
    const i=j*4;
    if(alpha===1){
     if(!sky)depth[j]=z;
     rgba[i]=rr;rgba[i+1]=gg;rgba[i+2]=bb;
    }else{
     rgba[i]+=(rr-rgba[i])*alpha;rgba[i+1]+=(gg-rgba[i+1])*alpha;rgba[i+2]+=(bb-rgba[i+2])*alpha;
    }
    rgba[i+3]=255;
   }
  }
 }
 const near=.23;
 // Outside points retain their unprojected xy and signed distance to the near plane.
 function edge(out,inside,outside){
  const v=verts,zin=1/v[inside+2],d=v[outside+2],t=-d/(zin-near-d);
  const x=width*.5-.5,y=height*.5-.5;
  v[out]=x+(v[outside]*(1-t)+(v[inside]-x)*zin*t)/near;
  v[out+1]=y+(v[outside+1]*(1-t)+(v[inside+1]-y)*zin*t)/near;
  v[out+2]=1/near;
  for(let k=3;k<6;k++)v[out+k]=v[outside+k]*(1-t)+v[inside+k]*t;
  for(let k=6;k<8;k++)v[out+k]=(v[outside+k]*(1-t)+v[inside+k]*zin*t)/near;
 }
 function draw(it,m,mode=0,alpha=1){
  if(!it)return;
  const {v,i,tex}=it,N=v.length;
  if(verts.length<N+16)verts=new Float32Array(N+16);
  const t=verts,{vx,vy,vz,eye}=cam,cx=width*.5-.5,cy=height*.5-.5;
  const sx=vx[3]*width*.5,sy=-vy[3]*height*.5;
  const ox=m[12]-eye[0],oy=m[13]-eye[1],oz=m[14]-eye[2];
  for(let j=0;j<N;j+=8){
   const a=v[j],b=v[j+1],c=v[j+2];
   const x=m[0]*a+m[4]*b+m[8]*c+ox,y=m[1]*a+m[5]*b+m[9]*c+oy,z=m[2]*a+m[6]*b+m[10]*c+oz;
   const d=vz[0]*x+vz[1]*y+vz[2]*z;
   const xx=(vx[0]*x+vx[2]*z)*sx,yy=(vy[0]*x+vy[1]*y+vy[2]*z)*sy;
   let inv=1,mist=0;
   if(mode<0){t[j]=cx+a*width*.5;t[j+1]=cy-b*height*.5;t[j+2]=.00001;}
   else {
    if(d>near){inv=1/d;t[j]=cx+xx*inv;t[j+1]=cy+yy*inv;t[j+2]=inv;}
    else {t[j]=xx;t[j+1]=yy;t[j+2]=d-near;}
    const p=Math.max(0,Math.min(1,(d-39)/(vz[3]-39)));mist=mode===2?.291:p*p*(3-2*p)*.97;
   }
   if(tex){
    t[j+3]=v[j+3];t[j+4]=v[j+4];t[j+5]=v[j+5];t[j+6]=v[j+6]*512*inv;t[j+7]=v[j+7]*512*inv;
   }else for(let k=0;k<3;k++)t[j+3+k]=255*(v[j+3+k]*(1-mist)+horizon[k]*mist);
  }
  for(let j=0;j<i.length;j+=3){
   let a=i[j]*8,b=i[j+1]*8,c=i[j+2]*8;
   const na=t[a+2]<=0,nb=t[b+2]<=0,nc=t[c+2]<=0;
   if(!na&&!nb&&!nc){triangle(a,b,c,tex,alpha,mode<0);continue;}
   if(na&&nb&&nc)continue;
   if(na){if(nb){let q=a;a=c;c=q;}else{let q=a;a=b;b=q;}}
   if(t[b+2]<=0){let q=b;b=c;c=q;}
   edge(N,a,c);
   if(t[b+2]<=0){edge(N+8,a,b);triangle(a,N,N+8,tex,alpha,false);}
   else{edge(N+8,b,c);triangle(a,b,N,tex,alpha,false);triangle(b,N+8,N,tex,alpha,false);}
  }
 }
 return {put,draw,begin,software:true,drop(){},end(){ctx.putImageData(image,0,0);},dispose(){image=rgba=depth=verts=null;}};
}
