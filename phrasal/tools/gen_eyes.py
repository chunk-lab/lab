# 目の位置を前もって測る(第5話の、暗い中で光る目)。先に TEST=1 node build.mjs → python3 tools/gen_eyes.py → src/eyes5.js
#  EYE: 正面から撮った絵に目もりを重ねて読んだ、目のまん中(左右・頭の骨+0.22 からの高さ)。前後は、顔の表面に当てて決める
import asyncio,subprocess,time,json,os
from playwright.async_api import async_playwright
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')
EYE={'self:mio':[[-.159,-.085],[.120,-.0755]],'self:ren':[[-.163,-.085],[.1155,-.077]],'sora':[[-.1355,-.085],[.0895,-.082]],'hana':[[-.137,-.094],[.102,-.082]],'choco':[[-.148,-.035],[.106,-.025]],'yuzu':[[-.162,-.0385],[.1125,-.0355]],'luna':[[-.134,-.0955],[.1325,-.0925]],'cat':[[-.055,.308],[.0605,.306]],'duck':[[-.051,.128],[.0504,.128]],
 # 目に見えた物(反射シール・せんたくばさみ)。原点から
 'trash':[[-.045,-.12],[.045,-.12]],'cone':[[-.07,.3],[.07,.3]],'towel':[[-.11,.4],[.11,.4]]}
JS="""([id,E])=>{const g=__g,T=g.T,S=T.S,V=T.cam.position.constructor;let root,hy,b;if(window.__d){__d.removeFromParent();__d=null}
 if(id==='cat'){root=b=S.cat;S.cat.visible=true;S.cat.position.set(0,0,0);S.cat.rotation.set(0,0,0);if(S.catIn)S.catIn.position.y=0;hy=.3}else if(T.P[id]){root=b=window.__d=T.P[id].clone();root.position.set(0,0,0);root.rotation.set(0,0,0);root.scale.setScalar(1);root.visible=true;T.scene.add(root);hy=.2}
 else{const c=S.cast[id];T.place(c,0,0,0,0);c.pose=null;c.spd=0;for(let i=0;i<30;i++)c.update(.05,0);root=c.root;root.updateMatrixWorld(true);root.traverse(o=>{if(/mixamorig:?Head$/.test(o.name))b=o});hy=b.getWorldPosition(new V).y+.22}
 root.updateMatrixWorld(true);const cam=new V(0,hy,12),out=[];
 for(const [x,y] of E){const d=new V(x,hy+y,0).sub(cam).normalize();let best=1e9;const A=new V,B=new V,C=new V,e1=new V,e2=new V,p=new V,q=new V,s=new V;
  root.traverse(o=>{if(!o.isMesh||!o.visible)return;const P=o.geometry.attributes.position,I=o.geometry.index,n=I?I.count:P.count,w=[];const at=(i,t)=>{if(!w[i]){const v=new V;o.getVertexPosition?o.getVertexPosition(i,v):v.fromBufferAttribute(P,i);w[i]=v.applyMatrix4(o.matrixWorld)}return t.copy(w[i])};
   for(let i=0;i<n;i+=3){at(I?I.getX(i):i,A);at(I?I.getX(i+1):i+1,B);at(I?I.getX(i+2):i+2,C);e1.subVectors(B,A);e2.subVectors(C,A);p.crossVectors(d,e2);const det=e1.dot(p);if(Math.abs(det)<1e-12)continue;s.subVectors(cam,A);const u=s.dot(p)/det;if(u<0||u>1)continue;q.crossVectors(s,e1);const v=d.dot(q)/det;if(v<0||u+v>1)continue;const t=e2.dot(q)/det;if(t>0&&t<best)best=t}});
  const h=cam.clone().addScaledVector(d,best);out.push({w:h.toArray().map(x=>+x.toFixed(3)),l:b.worldToLocal(h.clone().add(new V(0,0,.012))).toArray().map(x=>+x.toFixed(4))})}
 if(S.cast[id])S.cast[id].root.visible=false;return out}"""
async def main():
  srv=subprocess.Popen(['python3','-m','http.server','8232','-d',R+'/dist'],stdout=-3,stderr=-3);time.sleep(.6)
  try:
    async with async_playwright() as p:
      b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox'])
      pg=await b.new_page(viewport={'width':360,'height':720});pg.on('pageerror',lambda e:print('PE',str(e)[:300]))
      await pg.goto('http://localhost:8232/index.html');await pg.wait_for_selector('.title');await pg.evaluate("window.__skip=1;0");await pg.evaluate("__g.need('e_light_up')");await pg.evaluate("__g.leave();0");o={}
      for k,E in EYE.items(): r=await pg.evaluate(JS,[k,E]);print(k,[x['w'] for x in r]);o[k.replace('self:','')]=[x['l'] for x in r]
      open(R+'/src/eyes5.js','w').write('// 自動(tools/gen_eyes.py)。目の位置(人は頭の骨から、ネコとアヒルは体の原点から)\nexport default '+json.dumps(o,separators=(',',':'))+';\n');await b.close()
  finally:srv.kill()
asyncio.run(main())
