# 英語の声を前もって作る(Kokoro)。 python3 tools/gen_voice.py [2] (2=第2話。voice2) → assets/voice.mp3 と src/voice.js(どこからどこまでか)
import json,subprocess,os,re,sys,numpy as np,soundfile as sf
N=sys.argv[1] if sys.argv[1:] in (['2'],['3'],['4'],['5'],['6']) else ''; X=N or '1'
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')
J=json.loads(subprocess.check_output(['node','--input-type=module','-e',"import {EX%s as EX,TALK%s as TALK} from '%s/src/expr%s.js';console.log(JSON.stringify({EX,TALK}))"%(X,N,R,N)]))
from kokoro_onnx import Kokoro
k=Kokoro('/tmp/kk/kokoro-v1.0.int8.onnx','/tmp/kk/voices-v1.0.bin'); V=dict(mio='af_heart',ren='am_puck',hana='af_bella',sora='am_liam',ann='am_fenrir',baron='bm_george',maru='am_michael',gon='am_onyx',mii='af_nova',shiori='bf_emma',tetsu='bm_lewis',luna='af_nicole',hikari='af_sky',suna='am_echo',choco='af_sarah',yuzu='bf_isabella',koharu='bf_alice')
jobs=[]
for i,e in J['EX'].items():
    t=e['en'].replace('[','').replace(']',''); w=e['b'].replace('|',' ').lower().capitalize()
    jobs+= [('ann:'+i,w+'!','ann',1.02),('mio:'+i,t,'mio',1.0),('ren:'+i,t,'ren',1.0)]
for i,(v,t) in J['TALK'].items(): jobs.append((i,t,v,1.05))
SR=24000; out=[np.zeros(int(SR*.1),np.float32)]; pos=.1; T={}
# 前に作った声(文が同じ物)は、そのまま使い回す
TX='/tmp/kk/t%s.json'%X; old=json.load(open(TX)) if os.path.exists(TX) else {}; OW='/tmp/kk/v%s.wav'%N; PM={}; pw=None
if os.path.exists(OW): pw=sf.read(OW,dtype='float32')[0]; PM=json.loads(open(R+'/src/voice%s.js'%N).read().split('export default ')[1].strip().rstrip(';'))
for i,t,v,s in jobs:
    if pw is not None and i in PM and old.get(i,t)==t and int(SR*sum(PM[i]))<=len(pw)+9:
        p0=int(round(PM[i][0]*SR)); a=pw[p0:p0+int(round(PM[i][1]*SR))]; T[i]=[round(pos,3),round(len(a)/SR,3)]; out+=[a,np.zeros(int(SR*.12),np.float32)]; pos+=len(a)/SR+int(SR*.12)/SR; continue
    a,_=k.create(t,voice=V[v],speed=s,lang='en-us'); a=np.asarray(a,np.float32); e=np.abs(a)>.012; a=a[max(0,np.argmax(e)-600):len(a)-max(0,np.argmax(e[::-1])-2400)]
    a=a/max(1e-3,np.abs(a).max())*.92; n=len(a); f=min(240,n//4); a[:f]*=np.linspace(0,1,f); a[-f:]*=np.linspace(1,0,f); T[i]=[round(pos,3),round(n/SR,3)]; out+= [a,np.zeros(int(SR*.12),np.float32)]; pos+=n/SR+int(SR*.12)/SR
json.dump({i:t for i,t,_,_ in jobs},open(TX,'w')); w=np.concatenate(out); sf.write('/tmp/kk/v%s.wav'%N,w,SR); subprocess.check_call(['ffmpeg','-y','-v','error','-i','/tmp/kk/v%s.wav'%N,'-b:a','56k','-ac','1',R+'/assets/voice%s.mp3'%N])
open(R+'/src/voice%s.js'%N,'w').write('// 自動(tools/gen_voice.py)\nexport default '+json.dumps(T,separators=(',',':'))+';\n'); print(len(jobs),'本',round(pos),'秒',os.path.getsize(R+'/assets/voice%s.mp3'%N)//1024,'KB')
