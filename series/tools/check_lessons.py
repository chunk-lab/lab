"""Run with Python Playwright and Chromium. No login, live site, AI, or user storage."""
import json
import os
import sys
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
src = root / 'games/eigonou/src'
page = """<!doctype html><meta charset="UTF-8">
<link rel="stylesheet" href="/series/games/eigonou/src/eigo.css">
<link rel="stylesheet" href="/series/games/eigonou/src/examples.css">
<style>body{margin:0}#host{position:fixed;inset:0}</style>
<div id="host" class="ct-eigo">""" + (src/'view.html').read_text() + """</div>
<script type="module">
import '/series/games/eigonou/src/main.js';
import {createUseit} from '/series/core/useit.js';
import {createEigoInbox} from '/series/core/eigo.js';
import {createStore} from '/series/core/store.js';
const src='/series/games/eigonou/src/';
window.E=await import(src+'engine.js');
window.P=await import(src+'playsent.js');
window.A=(window.UI=await import(src+'play.js')).APP;
window.templates=(await import(src+'lessons.js')).lessons;
window.cm=await import(src+'common.js');
window.calls=0;
const ai={ready:false,askJSON(){calls++;throw Error('AI')},ask(){calls++;throw Error('AI')}};
const core={base:'/series/',config:{appId:location.search?'town':'eigonou'},
  notebook:{list:()=>[]},ui:{toast(){}},speech:{stop(){},speak(){}},eigo:createEigoInbox(),ai};
core.useit=createUseit(core);
await __EIGONOU.start(document.querySelector('#host'),{core,store:createStore('lab'),opts:{},base:'/',report(){}});
window.A=UI.APP;
window.ready=true;
</script>"""

def serve(route):
    url=urlparse(route.request.url)
    if url.hostname!='lessons.test':
        return route.abort()
    if url.path=='/':
        return route.fulfill(body=page,content_type='text/html')
    path=(root/url.path.removeprefix('/series/')).resolve()
    if root not in path.parents or not path.is_file():
        return route.fulfill(status=404)
    if path==src/'main.js':
        js='\n'.join(x for x in path.read_text().splitlines() if not x.endswith(".css';"))
        return route.fulfill(body=js,content_type='application/javascript')
    return route.fulfill(path=path)

pw=sync_playwright().start()
b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
p=b.new_page(viewport={'width':385,'height':735})
p.route('**/*',serve)
errors=[]
p.on('pageerror',lambda e:errors.append(str(e)[:160]))
p.on('console',lambda x:errors.append(x.text[:120]) if x.type=='error' else None)
p.goto('http://lessons.test/'+('?town' if os.getenv('TOWN') else ''))
p.wait_for_function('window.ready')
js=p.evaluate
assert js('templates.size')==937
out=[]
for i in range(0,937,15):
 out+=js("""async ([i,end])=>{let out=[];
 for(let [name,l] of [...templates].slice(i,Math.min(end,i+15))){
 let code=l[0],step='open';try{
 const plan=await P.runTry({en:name});P.loadPlay(plan);
 const txt=()=>E.sentenceText(A.S),get=()=>A.S.main
 if(!E.sentenceComplete(A.S)||txt()!==l[1]||!get().lesson||document.querySelector('.eg-example'))throw Error(txt())
 const orig=txt()
 step='subject';let live=()=>[...document.querySelectorAll('#dkpanel [data-dk]')];if(!document.querySelector('#dkpanel [data-dk]'))document.querySelector('#dkstrip').click()
 const hit=s=>{let b=live().find(el=>el.textContent.trim()===s);if(!b)throw Error('missing '+s);b.click()}
 const before=get().subj, sub=before==='p:it'?'this':get().lesson.nonhuman?(E.N(before).pl?'they':'it'):before==='p:she'?'he':before==='p:he'?'she':before==='p:we'?'they':E.N(before)?.pl?'we':'she'
 hit(sub);let changed=txt();if(changed===orig||get().subj!=='p:'+sub)throw Error('unchanged '+changed)
 step='negative';hit('否定');let neg=txt();if(neg===changed)throw Error(neg)
 step='question';hit('疑問');let q=txt();if(q===neg||!E.sentenceComplete(A.S))throw Error(q)
 hit('疑問');hit('否定');if(txt()!==changed)throw Error('not reversible '+txt())
 step='time';let available=E.allowedTenses(get(),{kind:'main'});let prev=get().tense
 let to=['read','hurt','put','set','let','cut','bet','hit','cost'].includes(E.predV(get())?.en)&&available.includes('fut')?"fut":['past','pres','fut','perf','prog'].find(t=>t!==prev&&available.includes(t))
 if(!to&&get().modal){UI.finModal(null,true);to='past'};if(!to)throw Error('locked '+available)
 let c=get();
 let target=document.querySelector('#tline [data-t="'+to+'"]')
 if(target&& !target.classList.contains('off')){
  let bounds=target.getBoundingClientRect()
  for(let action of ['pointerdown','pointerup'])target.dispatchEvent(new PointerEvent(action,{bubbles:true,pointerId:1,clientX:bounds.x+1,clientY:bounds.y+1}))
 }else throw Error('missing '+to)
 let time=txt()
 if(time===changed||c.tense===prev||!E.sentenceComplete(A.S))throw Error('locked '+txt())
 step='memory';cm.DB.memo=[];if(!P.saveMemo())throw Error('save failed')
 let saved=(await import('/series/games/eigonou/src/env.js')).ENV.store.get('db').memo[0]
 P.loadPlay(saved);if(txt()!==time||!get().lesson||get().tense!==to)throw Error(txt())
 const view=E.sentenceJa(A.S);out.push([code,name,'ok',orig,changed,neg,q,time,view])
 }catch(e){out.push([code,name,step,e.message.slice(0,180)])}
 }
 return out}""",[i,937])
assert js('calls')==0
b.close()
pw.stop()
if len(sys.argv)>1:
    Path(sys.argv[1]).write_text(json.dumps([out,errors],ensure_ascii=False))
failed=[x for x in out if x[2]!='ok']
print(len(out)-len(failed),'passed',len(failed),'failed')
if failed or errors or len(out)!=937:
    raise SystemExit(str(failed[:12]+errors[:5]))
