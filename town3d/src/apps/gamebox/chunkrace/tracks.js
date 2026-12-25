// Positions use metres along a closed centreline and a continuous lateral offset.
export const DRIVERS = [
 ['hana','はな','#fa417a','#ffed92'], ['sora','そら','#1684ef','#ffe844'],
 ['hikari','ヒカリ','#bb58eb','#85f8ff'],['mii','ミイ','#ff932f','#fff9da'],
 ['choco','チョコ','#e72e37','#ffd36b'],['maru','マル','#14b99e','#f8ffab']
];
export const TRACKS = [
 {name:'しおかぜマリーナ',en:'SUNNY MARINA',subtitle:'カラフルな港と白い灯台',accent:'#10bccd',len:1080,sky:['#1184e2','#85ddff','#fff7d7'],water:'#13b8d5',land:'#94d962',road:'#65778c',mark:'#ffe040',
 path:[[0,0],[0,125],[62,200],[181,186],[233,128],[210,44],[252,-58],[231,-132],[97,-178],[15,-138]]},
 {name:'さくら峠',en:'SAKURA RIDGE',subtitle:'夕焼けに染まる山あいの温泉街',accent:'#ff6685',len:1190,sky:['#834ea8','#ff9c95','#ffeaba'],water:'#6890c8',land:'#a19c51',road:'#756575',mark:'#ffb655',
 path:[[0,0],[0,90],[-52,175],[-19,249],[80,249],[150,142],[108,65],[175,12],[244,-70],[192,-173],[93,-130],[12,-144],[-38,-92]]},
 {name:'ネオンハイウェイ',en:'NEON EXPRESS',subtitle:'光のトンネルを抜ける夜の湾岸',accent:'#8a6cff',len:1280,sky:['#100e39','#433181','#f179b3'],water:'#182b69',land:'#363162',road:'#313057',mark:'#3efcff',
 path:[[0,0],[0,134],[83,185],[149,122],[222,202],[317,186],[333,97],[274,34],[175,29],[185,-49],[267,-112],[206,-170],[55,-162],[-25,-96]]}
];
export const PADS=[[.062,2.7],[.205,-3.8],[.372,3.8],[.57,3.3],[.721,-3.6,1],[.864,1.8,1]];
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const mod=(v,n)=>((v%n)+n)%n;
export const mix=(a,b,k)=>a+(b-a)*k;
export const TAU=Math.PI*2;
export const gap=(to,from,L)=>mod(to-from+L/2,L)-L/2;
export function randomSource(seed){
 let v=seed|0;
 return ()=>{v=(Math.imul(v,1664525)+1013904223)|0;return (v>>>0)/4294967296;};
}
export function circuit(index){
 const info=TRACKS[index], points=info.path,L=info.len,raw=[],len=points.length;
 const interp=(a,b,c,d,t)=>b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)));
 let dist=0;
 for(let j=0;j<=len*80;j++){
  const k=Math.floor(j/80),t=j%80/80;
  const [x,z]=[0,1].map(i=>interp(...[-1,0,1,2].map(f=>points[mod(k+f,len)][i]),t));
  if(j)dist+=Math.hypot(x-raw[j-1].x,z-raw[j-1].z);
  raw.push({x,z,dist});
 }
 const rows=[],sc=L/dist;
 let j=1;
 for(let i=0;i<L;i++){
  while(raw[j].dist*sc<i)j++;
  const a=raw[j-1],b=raw[j],f=(i/sc-a.dist)/(b.dist-a.dist),u=i/L*TAU;
  const h=[1.8,4.4,2.7][index]*(Math.sin(u*2-.4)+.42*Math.sin(u*4+.65));
  rows.push({x:mix(a.x,b.x,f)*sc,y:1+h,z:mix(a.z,b.z,f)*sc});
 }
 for(let i=0;i<L;i++){
  let a=rows[mod(i-2,L)],b=rows[(i+2)%L];rows[i].yaw=Math.atan2(b.x-a.x,b.z-a.z);
 }
 for(let i=0;i<L;i++)rows[i].bend=gap(rows[(i+6)%L].yaw,rows[mod(i-6,L)].yaw,TAU)/12;
 function point(s,off=0,up=0){
  const u=mod(s,L),k=u|0,f=u-k,a=rows[k],b=rows[(k+1)%L];
  const yaw=a.yaw+gap(b.yaw,a.yaw,TAU)*f;
  return {x:mix(a.x,b.x,f)+off*Math.cos(yaw),z:mix(a.z,b.z,f)-off*Math.sin(yaw),y:mix(a.y,b.y,f)+up,yaw,bend:mix(a.bend,b.bend,f)};
 }
 return {index,L,info,rows,point,river:Math.round(L*.54),waterEnd:Math.round(L*.54)+55};
}

