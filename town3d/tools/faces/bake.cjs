// オフライン専用。ゲームの起動・ビルドには不要。表情テスト cd75595 の public/ を指定する。
// @napi-rs/canvas 1.2.1 を用意し、node town3d/tools/faces/bake.cjs /path/to/studio/public
const path=require('node:path'),fs=require('node:fs'),{Path2D,createCanvas}=require('@napi-rs/canvas'),{gzipSync}=require('node:zlib');
const root=path.resolve(__dirname,'../..'),studio=path.resolve(process.argv[2]);
const input=fs.readFileSync(path.join(studio,'app.js'),'utf8');
if(require('node:crypto').createHash('sha256').update(input).digest('hex')!=='5a402b6573b1ab7ea743e6ac9df6759ca0d9966830e59d1bfbe0ebec143de2a2')throw Error('Expected the face test version cd75595');
const src=input.replace('top,S,draw,canvas','top,S,draw,speak,canvas'),settings=require('./settings.json'),document={createElement(){return createCanvas(2,2)}};
function gamePosition(id){
 const b=fs.readFileSync(path.join(root, id==='idol'?'assets/paid/hikari_idol.glb':'assets_gen/lite/'+id+'.glb'));
 const len=b.readUInt32LE(12),g=JSON.parse(b.subarray(20,len+20));
 const a=g.accessors[g.meshes[0].primitives[0].attributes.POSITION],v=g.bufferViews[a.bufferView];
 if(a.componentType!==5126||v.byteStride&&v.byteStride!==12)throw Error(id+' position layout');
 return new Float32Array(b.buffer,b.byteOffset+28+len+(v.byteOffset||0)+(a.byteOffset||0),a.count*3)
}
const data=eval(src.slice(src.indexOf('// Face-local'),src.indexOf('function failed'))+
`(function(id,buf,patch){
 const normal=id!=='idol',mask=id==='luna',st=settings[id],style=profiles[id].slice();
 style.splice(0,3,st.lash,st.ink,st.crease);
 `+src.slice(src.indexOf('const bytes='),src.indexOf('function software('))+`
 const {pos}=pose(parts[0],0);
 return {id,st,model,meta,pos,attr,baseTilt,region,layer,style,parts,mouths,sideLocks,shift:faceWeights(pos,0),morph:morphVectors(parts[0],0),raw:attr(parts[0].attributes.POSITION),mouthIndex,morphVectors,pose,base,bytes};
})`)
function load(id){let read=f=>Uint8Array.from(fs.readFileSync(path.join(studio,f))).buffer;return data(id,read((id==='idol'?'hikari':'cast/'+id)+'.glb'),read('compare.bin'))}
const clamp=(n,min=-127,max=127)=>Math.max(min,Math.min(max,Math.round(n)));
// Flatten only the additional locks or idol lip surface into its face-local animation sheet.
function raster(ctx,S,top,geo){
 const {pos,ind,rgb}=geo,W=ctx.canvas.width,H=ctx.canvas.height,img=ctx.getImageData(0,0,W,H),zbuf=new Float32Array(W*H)
 for(let i=0;i<ind.length;i+=3){
  const [a,b,c]=[ind[i]*3,ind[i+1]*3,ind[i+2]*3],x=j=>(pos[j]*1000+150)*S,y=j=>(298-pos[j+1]*1000-top)*S
  let u=x(a),v=y(a),p=x(b)-u,q=y(b)-v,r=x(c)-u,t=y(c)-v,D=p*t-q*r
  if(Math.abs(D)<.00001)continue
  for(let Y=Math.max(0,Math.floor(v+Math.min(0,q,t)));Y<Math.min(H,v+Math.max(0,q,t));Y++)
   for(let X=Math.max(0,Math.floor(u+Math.min(0,p,r)));X<Math.min(W,u+Math.max(0,p,r));X++){
    let B=((X+.5-u)*t-(Y+.5-v)*r)/D,C=((Y+.5-v)*p-(X+.5-u)*q)/D,A=1-B-C
    if(Math.min(A,B,C)<-.001)continue
    let j=Y*W+X,Z=A*pos[a+2]+B*pos[b+2]+C*pos[c+2];if(Z<zbuf[j])continue
    zbuf[j]=Z
    for(let ch=0;ch<3;ch++)img.data[j*4+ch]=A*rgb[a+ch]+B*rgb[b+ch]+C*rgb[c+ch]
    img.data[j*4+3]=255
   }
 }
 ctx.putImageData(img,0,0)
}
const W=384,EH=180,MW=128,MH=88,NE=5
for(const id in settings){
 const d=load(id),{st,pos,meta,layer,region,baseTilt,shift,morph,raw,style,parts,attr}=d
 const {ctx,canvas,S,top}=layer
 const target=id==='idol'?'hikari_idol':id
 const mouth=(d.mouths[id]?.center||meta.mouth), ox=mouth[0]-60,oy=mouth[1]-30
 const atlas=createCanvas(W,EH*NE+(id==='luna'?0:MH*5)),g=atlas.getContext('2d')
 g.imageSmoothingQuality='high'
 const w=[0,0,0,0,0,0,0]
 for(let i=0;i<NE;i++){
  w[0]=w[1]=i/(NE-1)
  layer.draw(w,st.height,style)
  if(d.sideLocks){
   raster(ctx,S,top,d.sideLocks)
   ctx.setTransform(S,0,0,S,0,-top*S)
   ctx.globalCompositeOperation='destination-out'
   // Clip the upper ends of the locks at the hood.
   for(let j=0;j<2;j++){
    ctx.save();if(j){ctx.translate(300,0);ctx.scale(-1,1)}
    ctx.fillStyle='black';ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(150,0);ctx.lineTo(0,100);ctx.fill();ctx.restore()
   }
   ctx.globalCompositeOperation='source-over'
  }
  g.drawImage(canvas,0,0,300*S,140*S,0,i*EH,W,EH)
 }
 w.fill(0)
 if(id!=='luna')for(let m=0;m<15;m++){
  w.fill(0);w[2+Math.floor(m/3)]=(m%3+1)/3
  ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,canvas.width,canvas.height)
  ctx.setTransform(S,0,0,S,0,-S*top)
  if(id==='idol'){
   const p=parts[1],base=d.pose(p,1).pos,delta=d.morphVectors(p,1),rgb=attr(p.attributes.COLOR_0).map(v=>255*(1.055*Math.pow(v,1/2.4)-.055))
   const position=base.map((v,i)=>v+delta.reduce((s,ch,k)=>s+ch[i]*w[k],0))
   raster(ctx,S,top,{pos:position,rgb,ind:d.mouthIndex})
  }else layer.speak(w)
  g.drawImage(canvas,ox*S,(oy-top)*S,120*S,80*S,(m%3)*MW,EH*NE+Math.floor(m/3)*MH,MW,MH)
 }
 // All vertex channels are baked in the unchanged model's original order and local axes.
 const count=pos.length/3,game=gamePosition(id)
 if(count*3!==game.length)throw Error(id)
 const upright=id==='idol'||meta.upright,stride=id==='luna'?28:12,arr=new Int8Array(count*stride)
 const xyz=(x,y,z)=>upright?[x,y,z]:[z,x,y]
 for(let i=0,j=0;i<count;i++,j+=3){
  let o=i*stride,x=pos[j]*1000,y=298-pos[j+1]*1000,z=pos[j+2]*1000
  if(y<top-24||y>top+layer.H/S+25||z<0||Math.abs(x)>159)continue
  const dz=region[2*i+1]
  const normX=1000*game[j+(upright?0:1)],normY=298-1000*(game[j+(upright?1:2)]-(meta.upright?.5:0))
  const origin=xyz(x,298-y+(meta.upright?500:0),z)
  const rest=xyz(st.gap*shift[i*4],st.mouth*shift[i*4+2]-(st.tilt-3.2)*baseTilt[i],st.gap*shift[i*4+1]+st.mouth*shift[i*4+3])
  if(dz>-7&&dz<7||id==='luna'){
   const lip=id==='idol'&&Math.abs(x)<39&&y>84&&y<145&&z>62
   arr[o]=lip||region[2*i]?1:0;arr[o+1]=lip?0:clamp(dz*16)
   arr[o+2]=clamp((x-normX)*8);arr[o+3]=clamp((y-normY)*8)
  }
  const anim=(k,idx)=>xyz(...[0,1,2].map(c=>((morph[k]?.[j+c]||0)+(idx===undefined?0:(morph[idx]?.[j+c]||0)))*1000))
  const blink=anim(0,1)
  for(let c=0;c<3;c++){
   arr[o+4+c]=clamp((origin[c]-game[j+c]*1000+rest[c])*8)
   arr[o+7+c]=clamp(blink[c]*5)
  }
  if(id==='luna')for(let k=0;k<5;k++)arr.set(anim(k+2).map(v=>clamp(v*10)),o+10+3*k)
 }
 const compressed=gzipSync(arr,{level:9,mtime:0}),img=atlas.toBuffer('image/webp',90)
 const header=Buffer.from(JSON.stringify({n:count,top,ox,oy,u:upright?meta.upright?2:1:0,length:compressed.length})+'\n')
 const data=Buffer.concat([header,compressed,img]);fs.writeFileSync(path.join(root,'assets/faces/'+target+'.bin'),data)
 console.log(target,count,compressed.length,img.length)
}
