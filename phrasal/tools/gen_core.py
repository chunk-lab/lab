# 共通のコアイメージ(series/core/coremotion.js)の「注目するもの」が通る道を、前もって測って表にする → src/core_way.js
# 図は描かない・変えない。測るだけ。共通の素材が変わったら、これを1回通す:  python3 tools/gen_core.py
import json,math,pathlib,re
from playwright.sync_api import sync_playwright
R=pathlib.Path(__file__).resolve().parents[2]; js=(R/'series/core/coremotion_data.js').read_text()+'\n'+re.sub(r"import .*\n","",(R/'series/core/coremotion.js').read_text()); js=js.replace('export ','')
# 言葉: 動く部品, 指で動かす所の始め%, 終わり%, そのあと見せる終わり%
W={'on':('b',6,28,44),'off':('b',20,47,57),'in':('b',6,34,49),'out':('b',6,46,50),'by':('b',6,36,44),'over':('b',6,46,67),'under':('b',20,48,52),'to':('h',6,40,52),'away':('b',6,46,50),'up':('b',6,46,50),'down':('b',6,46,50),'into':('b',20,54,60),'through':('b',6,52,58),'across':('b',6,46,50),'along':('b',6,54,58),'around':('b',6,60,64),'after':('b',16,52,60),'with':('b',6,30,47),'of':('s',12,30,60),'apart from':('b',12,40,50),'for':('',12,46,50),'at':('',6,33,53)}
o={}
with sync_playwright() as p:
  b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']); g=b.new_page(viewport={'width':1400,'height':780}); g.set_content('<body style="margin:0"></body>'); g.add_script_tag(content=js+';window.coreMove=coreMove')
  for w,(part,a,z,end) in W.items():
    if part:
      P=g.evaluate("""([w,c,a,z])=>{document.body.innerHTML=coreMove(w,{attr:'width=1400 height=780'});const s=document.querySelector('svg'),A=s.getAnimations({subtree:true}),e=s.querySelector('.cm-'+w.replace(/ /g,'-')+'-'+c),r=[];A.forEach(x=>x.pause());for(let i=0;i<=400;i++){const t=a+(z-a)*i/400;A.forEach(x=>x.currentTime=t*34);const q=e.getBoundingClientRect();r.push([(q.x+q.width/2)/10,(q.y+q.height/2)/10,t])}return r}""",[w,part,a+.11,z])
    else: P=[[30+63.5*i/400 if w=='for' else 70,39,a+(z-a)*i/400] for i in range(401)]
    L=[0]
    for i in range(1,401): L.append(L[-1]+math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]))
    T=L[-1]; q=[]; j=0
    for i in range(49):
      if T: 
        while j<400 and L[j]<T*i/48-1e-9: j+=1
      else: j=round(i*400/48)
      q.append([round(v,1) for v in P[j]])
    q[-1][2]=z; q[0][2]=a; o[w]={'l':round(T,1),'e':end,'p':q}; print(w,o[w]['l'],q[0],q[24],q[48])
  b.close()
(R/'phrasal/src/core_way.js').write_text('// 自動(tools/gen_core.py)。共通のコアイメージの、注目するものが通る道。l=長さ、e=見せ終わる%、p=[x, y, 動きの%]を49個\nexport default '+json.dumps(o,separators=(',',':'))+';\n')
