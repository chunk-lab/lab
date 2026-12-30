# タウンチェイスの曲(つなぎ目のないループ)と効果音を、前もって作る
#   python3 tools/gen_chase_sound.py 普通の曲.mp3 追跡の曲.mp3 → assets/gamebox/chase_calm.mp3・chase_hunt.mp3・chase_sfx.mp3 と src/apps/gamebox/chase/sound_data.js
import sys,subprocess,os,json,numpy as np,soundfile as sf
from scipy.signal import butter,sosfilt,fftconvolve
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'); G=R+'/assets/gamebox/'; SR=44100; info={}
def loop(src,name,t0,lo,hi):
    subprocess.check_call(['ffmpeg','-y','-v','error','-i',src,'-ar',str(SR),'-ac','2','/tmp/kk/m.wav']); x,_=sf.read('/tmp/kk/m.wav'); m=x.mean(1)
    # 同じ形に戻ってくる長さをさがす(小節の切れ目)。1.5秒分をくらべる
    a=int(t0*SR); w=int(1.5*SR); ref=m[a:a+w]; s=m[a+int(lo*SR):a+int(hi*SR)+w]; c=fftconvolve(s,ref[::-1],'valid'); e=np.sqrt(fftconvolve(s**2,np.ones(w),'valid')*(ref**2).sum()); q=c/e; b=int(np.argmax(q)); L=b+int(lo*SR)
    y=x[a:a+L].copy(); f=int(.12*SR); u=np.linspace(0,1,f)[:,None]; y[-f:]=y[-f:]*np.cos(u*np.pi/2)+x[a-f:a]*np.sin(u*np.pi/2)   # 終わり際を、頭の直前の音へ溶かす → 頭へ自然につながる
    p=int(.3*SR); z=np.concatenate([y[-p:],y,y[:p]])   # 前後に余分をつける(圧縮で頭が少しずれても、くり返しがとぎれない)
    sf.write('/tmp/kk/l.wav',z,SR); subprocess.check_call(['ffmpeg','-y','-v','error','-i','/tmp/kk/l.wav','-b:a','80k','-joint_stereo','1',G+name+'.mp3'])
    info[name]=[.3,round(.3+L/SR,4)]; print(name,'ループ',round(L/SR,2),'秒 一致',round(float(q[b]),2),os.path.getsize(G+name+'.mp3')//1024,'KB')
loop(sys.argv[1],'chase_calm',2,38,52); loop(sys.argv[2],'chase_hunt',3,38,51)
rng=np.random.default_rng(5); T=lambda s:np.arange(int(SR*s))/SR
N=lambda s:rng.normal(0,1,int(SR*s)); B=lambda x,a,b:sosfilt(butter(2,[a,b],'band',fs=SR,output='sos'),x); LP=lambda x,a:sosfilt(butter(2,a,fs=SR,output='sos'),x)
def sweep(s,f0,f1): t=T(s); return np.sin(2*np.pi*np.cumsum(f0*(f1/f0)**(t/s))/SR)
def bell(s,f,ps=((1,1),(2.01,.6),(2.76,.45),(5.4,.25),(8.9,.12))): t=T(s); return sum(a*np.sin(2*np.pi*f*r*t)*np.exp(-t*(2+r*1.2)) for r,a in ps)
def mix(s,*xs):
    y=np.zeros(int(SR*s))
    for at,x in xs: i=int(at*SR); n=min(len(x),len(y)-i); y[i:i+n]+=x[:n]
    return y
def rev(x,s=1.4,g=.3): h=N(s)*np.exp(-T(s)*5/s); h/=np.sqrt((h**2).sum()); return np.concatenate([x,np.zeros(int(SR*s))])+g*np.concatenate([fftconvolve(x,LP(h,4500)),[0]])[:len(x)+int(SR*s)]
hit=lambda s=1.2,f=70:(sweep(s,f*2.4,f*.55)*np.exp(-T(s)*4)+LP(N(s),900)*np.exp(-T(s)*16)*1.2)
t=T(.42); beat=np.sin(2*np.pi*52*t)*np.exp(-((t-.05)/.035)**2)+.75*np.sin(2*np.pi*46*t)*np.exp(-((t-.24)/.045)**2)+.12*LP(N(.42),220)*np.exp(-((t-.05)/.03)**2)
strings=lambda s,fs:sum(np.sign(np.sin(2*np.pi*f*T(s)*(1+d)))*.3 for f in fs for d in(-.004,.003))
S={'heart':beat*1.0,'tom':hit(.5,62)*.8,
 'found':rev(mix(1.1,(0,hit(1.1,60)*1.3),(0,LP(strings(.9,(587,622,880,932)),5200)*np.exp(-T(.9)*3)*.55)),1.2,.3),
 'again':mix(.6,(0,hit(.6,75)*.9),(0,LP(strings(.35,(587,622)),4000)*np.exp(-T(.35)*7)*.4)),
 'near':B(N(.12),90,420)*np.exp(-T(.12)*38)*2.2,
 'breath':np.concatenate([B(N(.42),700,2600)*np.hanning(int(SR*.42)),np.zeros(int(SR*.08)),B(N(.55),350,1500)*np.hanning(int(SR*.55))*.9]),
 'cuff':rev(mix(.6,(0,bell(.4,2300)*.35),(.09,bell(.4,3100)*.35),(.13,B(N(.05),2000,8000)*np.exp(-T(.05)*60))),.4,.12),
 'slam':rev(mix(1.2,(0,hit(1.2,48)*1.5),(0,bell(1.2,140,((1,1),(1.5,.7),(2.3,.6),(3.9,.4)))*.8),(.02,B(N(.3),600,5000)*np.exp(-T(.3)*14))),1.6,.4),
 'zap':(B(N(.7),1200,9000)*(np.sign(np.sin(2*np.pi*31*T(.7)))+1)*.5+np.sign(np.sin(2*np.pi*110*T(.7)+6*np.sin(2*np.pi*23*T(.7))))*.35)*np.exp(-T(.7)*3.5),
 'heal':rev(sum(np.pad(np.sin(2*np.pi*f*T(.5))*np.exp(-T(.5)*7),(int(SR*.07*i),int(SR*.07*(3-i)))) for i,f in enumerate((587,740,880,1175))),.6,.25),
 'tick':np.sin(2*np.pi*1500*T(.07))*np.exp(-T(.07)*55),
 'siren':LP(np.sign(np.sin(2*np.pi*np.cumsum(620+260*np.sin(2*np.pi*.8*T(2.5)-1.57))/SR)),2600)*np.minimum(1,T(2.5)*8)*np.minimum(1,(2.5-T(2.5))*3)*.6,
 'bell':rev(bell(2.6,146.8),1.5,.35),
 'boom':rev(mix(1.4,(0,hit(1.4,42)*1.6),(0,LP(N(1.4),2200)*np.exp(-T(1.4)*5))),1.5,.4),
 'cheer':B(N(2.2),500,3200)*np.hanning(int(SR*2.2))*(1+.35*np.sin(2*np.pi*5.3*T(2.2)))*.8,
 'key':rev(mix(.9,*[(i*.06,bell(.5,f)*.4) for i,f in enumerate((1760,2349,2960))]),.5,.2),
 'win':rev(mix(3,*[(a,LP(strings(d,fs),3800)*np.minimum(1,T(d)*60)*np.exp(-T(d)*1.6)) for a,d,fs in((0,.3,(294,370,440)),(.24,.3,(294,370,440)),(.42,.4,(392,494,587)),(.72,2.2,(294,587,740,880)))],(.72,hit(1.2,60))),1.2,.3),
 'lose':rev(mix(2.6,(0,hit(1.2,46)*1.4),*[(a,LP(strings(1.2,fs),1700)*np.exp(-T(1.2)*2.2)) for a,fs in((.1,(220,262,294)),(.7,(196,233,277)),(1.3,(147,175,220)))]),1.2,.3),
 'touch':np.sin(2*np.pi*np.cumsum(420+900*T(.1)*10)/SR)*np.exp(-T(.1)*26)}
out=[np.zeros(int(SR*.1))]; pos=.1; D={}
for n,x in S.items():
    x=x/np.abs(x).max()*(.5 if n in('near','breath','tick','touch') else .92); f=64; x[-f*8:]*=np.linspace(1,0,f*8); D[n]=[round(pos,3),round(len(x)/SR,3)]; z=np.zeros(int(SR*.1)); out+=[x,z]; pos+=(len(x)+len(z))/SR
sf.write('/tmp/kk/s.wav',np.concatenate(out),SR); subprocess.check_call(['ffmpeg','-y','-v','error','-i','/tmp/kk/s.wav','-b:a','80k','-ac','1',G+'chase_sfx.mp3']); print('効果音',len(S),round(pos),'秒',os.path.getsize(G+'chase_sfx.mp3')//1024,'KB')
open(R+'/src/apps/gamebox/chase/sound_data.js','w').write('// 自動(tools/gen_chase_sound.py)。LOOP=くり返す範囲、SFX=[始まり, 長さ](秒)\nexport const LOOP = '+json.dumps(info)+';\nexport const SFX = '+json.dumps(D,separators=(',',':'))+';\n')
