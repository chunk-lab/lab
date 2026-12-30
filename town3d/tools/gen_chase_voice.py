# タウンチェイスの英語の声を前もって作る(Kokoro)。文は src/apps/gamebox/chase/places.js の LINES だけに書く
#   python3 tools/gen_chase_voice.py → assets/gamebox/chase_voice.mp3 と src/apps/gamebox/chase/voice.js(どこから何秒か)
import json,subprocess,os,numpy as np,soundfile as sf
from scipy.signal import butter,sosfilt
from kokoro_onnx import Kokoro
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')
L=json.loads(subprocess.check_output(['node','--input-type=module','-e',"import {LINES} from '%s/src/apps/gamebox/chase/places.js';console.log(JSON.stringify(LINES))"%os.path.abspath(R)]))
k=Kokoro('/tmp/kk/kokoro-v1.0.int8.onnx','/tmp/kk/voices-v1.0.bin'); SR=24000; rng=np.random.default_rng(3)
WHO={'w':('af_bella',1.05),'h':('am_fenrir',1.08),'p':('bm_george',1.0)}
def bp(x,a,b): return sosfilt(butter(3,[a,b],'band',fs=SR,output='sos'),x)
def fx(x,w):
    if w=='h':   # 本部の無線: 帯域をせまく、少しつぶし、前後に「ザッ」
        y=np.tanh(bp(x,350,3400)*3.2); n=bp(rng.normal(0,1,int(SR*.09)),900,3500)*.35; return np.concatenate([n,y,n*.8])
    if w=='w':   # 仲間の無線: 少しだけ帯域をせまく
        y=bp(x,220,5200)*1.3; n=bp(rng.normal(0,1,int(SR*.05)),1500,5000)*.16; return np.concatenate([n,y])
    y=np.concatenate([np.tanh(bp(x,260,4500)*2),np.zeros(int(SR*.5))]); z=y.copy()   # 町の放送: こだま
    for d,g in((.17,.34),(.34,.17),(.5,.08)): i=int(SR*d); z[i:]+=y[:-i]*g
    return z
out=[np.zeros(int(SR*.1))]; pos=.1; T={}
for i,t,w in L:
    v,s=WHO[w]; a,_=k.create(t,voice=v,speed=s*(.92 if i=='count' else 1),lang='en-us'); a=np.asarray(a,float); e=np.abs(a)>.012; a=a[max(0,np.argmax(e)-400):len(a)-max(0,np.argmax(e[::-1])-1600)]; a=fx(a/np.abs(a).max(),w); a=a/np.abs(a).max()*.93; f=120; a[:f]*=np.linspace(0,1,f); a[-f:]*=np.linspace(1,0,f)
    T[i]=[round(pos,3),round(len(a)/SR,3)]; z=np.zeros(int(SR*.12)); out+=[a,z]; pos+=(len(a)+len(z))/SR
sf.write('/tmp/kk/chase.wav',np.concatenate(out),SR); o=R+'/assets/gamebox/chase_voice.mp3'
subprocess.check_call(['ffmpeg','-y','-v','error','-i','/tmp/kk/chase.wav','-b:a','40k','-ac','1',o])
open(R+'/src/apps/gamebox/chase/voice.js','w').write('// 自動(tools/gen_chase_voice.py)。[始まり, 長さ](秒)\nexport default '+json.dumps(T,separators=(',',':'))+';\n'); print(len(L),'本',round(pos),'秒',os.path.getsize(o)//1024,'KB')
