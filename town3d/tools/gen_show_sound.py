# 番組の音(ワードバズ・タウンチェイスの結果発表)を前もって作る
#   python3 tools/gen_show_sound.py → assets/gamebox/show.mp3(効果音と実況)・show_loop.mp3(ワードバズの曲) と src/apps/gamebox/show_data.js
import os,json,subprocess,numpy as np,soundfile as sf
from scipy.signal import butter,sosfilt,fftconvolve
from kokoro_onnx import Kokoro
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'); G=R+'/assets/gamebox/'; SR=44100; rng=np.random.default_rng(11)
T=lambda s:np.arange(int(SR*s))/SR; N=lambda s:rng.normal(0,1,int(SR*s))
B=lambda x,a,b:sosfilt(butter(2,[a,b],'band',fs=SR,output='sos'),x); LP=lambda x,a:sosfilt(butter(2,a,fs=SR,output='sos'),x); HP=lambda x,a:sosfilt(butter(2,a,'high',fs=SR,output='sos'),x)
def mix(s,*xs):
    y=np.zeros(int(SR*s))
    for at,x in xs: i=int(at*SR); n=min(len(x),len(y)-i); y[i:i+n]+=x[:n]
    return y
def rev(x,s=1.2,g=.3): h=N(s)*np.exp(-T(s)*5/s); h/=np.sqrt((h**2).sum()); w=fftconvolve(x,LP(h,5500)); z=np.zeros(len(x)+int(SR*s)); z[:len(x)]=x; z[:len(w)]+=g*w[:len(z)]; return z
def sweep(s,a,b): t=T(s); return np.sin(2*np.pi*np.cumsum(a*(b/a)**(t/s))/SR)
saw=lambda f,s,d=0:2*((T(s)*f*(1+d))%1)-1
def brass(fs,s,att=.03,rel=2.2,cut=3400): t=T(s); return LP(sum(saw(f,s,d) for f in fs for d in(-.004,0,.005)),cut)*np.minimum(1,t/att)*np.exp(-t*rel)*np.minimum(1,(s-t)*25)/len(fs)/2
kick=lambda:sweep(.32,150,44)*np.exp(-T(.32)*11); snare=lambda s=.2:(HP(N(s),1400)*np.exp(-T(s)*19)*.7+np.sin(2*np.pi*190*T(s))*np.exp(-T(s)*24)*.7); crash=lambda s=2.4:HP(N(s),4200)*np.exp(-T(s)*2.3)*.6
hat=lambda s=.05:HP(N(s),8000)*np.exp(-T(s)*70)
def crowd(s,lo=450,hi=3400): n=sum(B(N(s),lo*(1+.25*k),hi)*(1+.5*np.sin(2*np.pi*(2.1+k*1.3)*T(s)+k*2)) for k in range(4)); return n*np.minimum(1,T(s)*5)*np.minimum(1,(s-T(s))*1.2)
def applause(s):
    y=np.zeros(int(SR*s))
    for _ in range(int(210*s)): i=int(rng.uniform(0,s-.03)*SR); c=B(N(.018),900,rng.uniform(3000,6500))*np.exp(-T(.018)*170); y[i:i+len(c)]+=c*rng.uniform(.3,1)
    return y*np.minimum(1,T(s)*6)*np.minimum(1,(s-T(s))*1.1)
roll=np.zeros(int(SR*2.7)); t=0
while t<2.65: v=snare(.12)*(.22+.78*(t/2.65)**1.6); i=int(t*SR); n=min(len(v),len(roll)-i); roll[i:i+n]+=v[:n]; t+=.052
ding=lambda f,s=.5:(np.sin(2*np.pi*f*T(s))+.4*np.sin(2*np.pi*f*2*T(s))+.15*np.sin(2*np.pi*f*3.01*T(s)))*np.exp(-T(s)*5.5)
C,E,Gn,A,Bb,Cc,D,F=261.6,329.6,392,440,466.2,523.3,293.7,349.2
S={
 'roll':roll,'crash':mix(2.4,(0,crash()),(0,kick()*1.6),(0,snare(.3))),
 'slam':rev(mix(.5,(0,kick()*1.5),(0,B(N(.1),500,5000)*np.exp(-T(.1)*40))),.4,.18),
 'big':rev(mix(2.2,(0,sweep(1.1,120,34)*np.exp(-T(1.1)*3.4)*1.7),(0,crash(2.2)),(0,brass((C,Gn/1,Cc,E*2),1.5)*1.1)),1.3,.35),
 'fan':rev(mix(4.4,*[(a,brass(f,d,rel=r)) for a,d,f,r in((0,.2,(C,E,Gn),4),(.2,.2,(C,E,Gn),4),(.4,.2,(C,E,Gn),4),(.6,.62,(F,A,Cc),1.6),(1.2,.42,(Gn,Bb*1.06,D*2),2),(1.62,2.7,(C,Gn,Cc,E*2,Gn*2),.75))],(1.62,crash(2.4)),(1.62,kick()*1.6),(0,snare()),(.2,snare()),(.4,snare())),1.2,.3),
 'cheer':mix(3.4,(0,crowd(3.4)*.55),(0,applause(3.4)*.8)),'clap':applause(2),
 'aww':LP(sum(saw(f,1.5,0)*np.interp(T(1.5),[0,1.5],[1,.72]) for f in(210,263,318,247)),950)*np.hanning(int(SR*1.5))*.5+crowd(1.5,250,1200)*np.hanning(int(SR*1.5))*.5,
 'gasp':B(N(.7),600,3800)*np.hanning(int(SR*.7))**1.4,
 'yes':rev(mix(1.15,(0,ding(1318)),(.13,ding(1047)),(.34,ding(1318)),(.47,ding(1047,.65))),.5,.15),
 'no':LP(np.sign(np.sin(2*np.pi*112*T(.85)))+np.sign(np.sin(2*np.pi*119*T(.85))),1700)*np.minimum(1,(.85-T(.85))*14)*np.where((T(.85)>.22)&(T(.85)<.3),0,1),
 'push':mix(.75,(0,kick()*1.2),(0,B(N(.04),1500,7000)*np.exp(-T(.04)*90)*1.2),(.03,(saw(740,.6)+saw(1110,.6))*np.exp(-T(.6)*5)*.28)),
 'tap':ding(1500,.08)*np.exp(-T(.08)*30),'tick':ding(980,.12)*np.exp(-T(.12)*16),'hint':mix(.5,(0,ding(784,.4)*.7),(.09,ding(1175,.4)*.7)),
 'whoosh':np.convolve(B(N(.55),400,5200),[1],'same')*np.hanning(int(SR*.55))**2,
 'trap':rev(mix(1.7,(0,B(N(.18),200,2600)*np.exp(-T(.18)*22)*1.6),(.04,np.sign(np.sin(2*np.pi*60*T(.2)))*np.exp(-T(.2)*16)*.5),(.16,sweep(1.15,1250,170)*np.hanning(int(SR*1.15))*.6),(1.36,kick()*1.5)),.5,.2),
 'spark':mix(1,*[(i*.05,ding(1568*2**(k/12),.45)*.4) for i,k in enumerate((0,4,7,12,16,19,24))]),
}
V={'first':'First place!','second':'Second place!','third':'Third place!','results':'Here are the results!','winner':'And the winner is!','welcome':'Welcome to Word Buzz!','stage1':'Stage one! Eight players! Four seats!','stage2':'Stage two! Only two seats!','final':'The final! Head to head!','correct':'Correct!','through':'You are through!','out':'Eliminated!','lastseat':'Last seat!','point':'Match point!','champ':'We have a champion!','defend':'The champion is back!','wrong':'Wrong!','up':"Time's up!"}
k=Kokoro('/tmp/kk/kokoro-v1.0.int8.onnx','/tmp/kk/voices-v1.0.bin')
out=[np.zeros(int(SR*.1))]; pos=.1; D_={}
def put(n,x,v):
    global pos
    x=x/np.abs(x).max()*v; f=200; x[-f:]*=np.linspace(1,0,f); D_[n]=[round(pos,3),round(len(x)/SR,3)]; z=np.zeros(int(SR*.1)); out.extend([x,z]); pos+=(len(x)+len(z))/SR
for n,x in S.items(): put(n,x,{'tap':.3,'tick':.45,'clap':.6,'gasp':.5,'no':.5,'hint':.5}.get(n,.9))
for n,t in V.items():
    a,_=k.create(t,voice='am_fenrir',speed=1.08,lang='en-us'); a=np.asarray(a,float); a=np.interp(np.arange(0,len(a),24000/SR),np.arange(len(a)),a); e=np.abs(a)>.012; a=a[max(0,np.argmax(e)-600):len(a)-max(0,np.argmax(e[::-1])-2500)]; a=np.tanh(a/np.abs(a).max()*1.9); put('v_'+n,rev(a,.7,.13),.95)
sf.write('/tmp/kk/show.wav',np.concatenate(out),SR); subprocess.check_call(['ffmpeg','-y','-v','error','-i','/tmp/kk/show.wav','-b:a','72k','-ac','1',G+'show.mp3'])
# 曲: 132BPM・16小節。ドラム+ファンクのベース+ブラスの合いの手
bpm=132; q=60/bpm; L=int(round(64*q*SR)); y=np.zeros(L+SR*2)
def add(at,x,g=1): i=int(at*q*SR); y[i:i+len(x)]+=x*g
bassn=lambda f,s:LP(saw(f,s)+.6*np.sign(np.sin(2*np.pi*f*T(s))),760)*np.minimum(1,T(s)*200)*np.exp(-T(s)*5)*np.minimum(1,(s-T(s))*60)
prog=[55,55,73.4,82.4]*4
for bar in range(16):
    b=bar*4; r=prog[bar]
    for i in range(4): add(b+i,kick(),.95); add(b+i+.5,hat(.12),.32); add(b+i+.25,hat(),.16); add(b+i+.75,hat(),.2)
    for i in(1,3): add(b+i,snare(),.62)
    if bar%4==3: [add(b+3+i*.25,snare(.13),.3+.1*i) for i in range(4)]
    for at,m in((0,1),(.75,1),(1.5,2),(2,1),(2.75,1.498),(3.5,1.782)): add(b+at,bassn(r*m,q*.45),.62)
    if bar%2==1:
        for at in(0,.75,1.5): add(b+at,brass((r*4,r*4*1.189,r*4*1.498),q*.42,rel=5,cut=2700),.75)
    if bar>=8:
        for i in range(8): add(b+i*.5,ding(r*8*[1,1.189,1.498,1.782,2,1.782,1.498,1.189][i],.2),.12)
    if bar%8==0: add(b,crash(2),.35)
y[:SR*2]+=y[L:L+SR*2]; y=np.tanh(y[:L]*.9)*.62; p=int(.3*SR); z=np.concatenate([y[-p:],y,y[:p]]); sf.write('/tmp/kk/sl.wav',z,SR); subprocess.check_call(['ffmpeg','-y','-v','error','-i','/tmp/kk/sl.wav','-b:a','64k','-ac','1',G+'show_loop.mp3'])
open(R+'/src/apps/gamebox/show_data.js','w').write('// 自動(tools/gen_show_sound.py)。CUE=[始まり, 長さ](秒)、LOOP=くり返す範囲\nexport const CUE = '+json.dumps(D_,separators=(',',':'))+';\nexport const LOOP = [0.3, '+str(round(.3+L/SR,4))+'];\n')
print(len(D_),'個',round(pos),'秒',[os.path.getsize(G+f)//1024 for f in('show.mp3','show_loop.mp3')],'KB')
