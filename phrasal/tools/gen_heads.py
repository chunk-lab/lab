# 頭のてっぺんの位置と向きを、住人ごとに前もって測る(第5話の、暗い中でかぶった物)。先に TEST=1 node build.mjs → python3 tools/gen_heads.py → src/heads5.js
import asyncio,subprocess,time,json,os
from playwright.async_api import async_playwright
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')
IDS=['self:mio','self:ren','sora','hana','koharu','shiori','mii','maru','gon','luna','yuzu','choco','tetsu','suna','baron']
async def main():
  srv=subprocess.Popen(['python3','-m','http.server','8231','-d',R+'/dist'],stdout=-3,stderr=-3);time.sleep(.6)
  try:
    async with async_playwright() as p:
      b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox'])
      pg=await b.new_page(viewport={'width':360,'height':720});pg.on('pageerror',lambda e:print('PE',str(e)[:300]))
      await pg.goto('http://localhost:8231/index.html');await pg.wait_for_selector('.title');await pg.evaluate("window.__skip=1");await pg.evaluate("__g.need('e_come_back_on')")
      o=await pg.evaluate("""(ids)=>{const S=__g.S,out={};for(const k of ids){const c=S.cast[k];__g.T.place(c,0,0,0,0);c.root.visible=true;c.pose=null;for(let i=0;i<30;i++)c.update(.05,0);c.root.updateMatrixWorld(true);let b=null;c.root.traverse(o=>{if(/mixamorig:?Head$/.test(o.name))b=o});const V=b.position.constructor,Q=b.quaternion.constructor;const p=new V,q=new Q,s=new V;b.matrixWorld.decompose(p,q,s);
        let mx=-9,wx=0;c.root.traverse(o=>{if(o.isSkinnedMesh){const n=o.geometry.attributes.position.count,v=new V;for(let i=0;i<n;i+=3){o.getVertexPosition(i,v);v.applyMatrix4(o.matrixWorld);if(v.y>mx)mx=v.y}}});
        c.root.traverse(o=>{if(o.isSkinnedMesh){const n=o.geometry.attributes.position.count,v=new V;for(let i=0;i<n;i+=3){o.getVertexPosition(i,v);v.applyMatrix4(o.matrixWorld);if(v.y>mx-.22&&Math.abs(v.x-p.x)>wx)wx=Math.abs(v.x-p.x)}}});
        const loc=b.worldToLocal(new V(p.x,mx,p.z));const iq=q.clone().invert();out[k.replace('self:','')]=[...loc.toArray(),...iq.toArray(),1/s.x,mx,wx].map(x=>+x.toFixed(4))}return out}""",IDS)
      open(R+'/src/heads5.js','w').write('// 自動(tools/gen_heads.py)。[頭のてっぺん x,y,z, 向き x,y,z,w, 大きさ, 高さ, 上のほうの幅の半分]\nexport default '+json.dumps(o,separators=(',',':'))+';\n');print(json.dumps({k:v[7:] for k,v in o.items()}))
      await b.close()
  finally:srv.kill()
asyncio.run(main())
