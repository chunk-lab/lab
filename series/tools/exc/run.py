# 使い方: python3 run.py specs.jsonl out.json [v]
from playwright.sync_api import sync_playwright
import json,sys
specs=[json.loads(l) for l in open(sys.argv[1],encoding='utf8') if l.strip() and not l.startswith('#')]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    pg=b.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
    pg.goto('http://localhost:8790/index.html')
    pg.evaluate("""async()=>{const mem={};const store={get:k=>mem[k],set:(k,v)=>{mem[k]=v},load:k=>mem[k],save:(k,v)=>{mem[k]=v}};
     const core={ai:{ready:false},speech:{speak(){},stop(){}},member:{isPaid:()=>false,aiLeft:()=>0}};
     const R=document.getElementById('r');R.className='ct-eigo';R.innerHTML=window.__VIEW;await window.__EIGONOU.start(R,{core,store,opts:{},report(){}});}""")
    pg.add_script_tag(path='/tmp/eg/bld.js')
    res=pg.evaluate("([s,v])=>s.map(x=>window.__build(x,v))",[specs,len(sys.argv)>3])
    json.dump(res,open(sys.argv[2],'w'),ensure_ascii=False)
    ok=sum(r['ok'] for r in res); print('OK',ok,'/',len(res))
    for r in res:
        if not r['ok'] or len(sys.argv)>3:
            print(('OK ' if r['ok'] else 'NG ')+r['h']+' | '+r['target']+' => '+(r.get('en') or '')+' / '+(r.get('ja') or r.get('err','')))
            for v in r.get('v') or []: print('   ',v)
    print('ERR',errs[:3]); b.close()
