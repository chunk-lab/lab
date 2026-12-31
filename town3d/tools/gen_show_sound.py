# 番組の音(ワードバズ・タウンチェイスの結果発表)を前もって作る
#   python3 tools/gen_show_sound.py → assets/gamebox/show.mp3(効果音と実況)・buzz_title.mp3・buzz_game.mp3(ワードバズの曲。元は assets_gen/show_src/) と src/apps/gamebox/show_data.js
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
# 雑音で作る音(歓声・拍手・シンバル・風切り)は使わない(2026-12-31 ユーザー「安っぽい・うるさい・ノイズ」)。歓声は本物の録音 cheer.mp3 だけ
kick=lambda s=.5:sweep(s,120,46)*np.exp(-T(s)*8)
ding=lambda f,s=.5,d=5.5:(np.sin(2*np.pi*f*T(s))+.22*np.sin(2*np.pi*f*2*T(s))*np.exp(-T(s)*4))*np.minimum(1,T(s)*500)*np.exp(-T(s)*d)
wood=lambda f,s=.35:(np.sin(2*np.pi*f*T(s))+.35*np.sin(2*np.pi*f*3.93*T(s))*np.exp(-T(s)*40))*np.minimum(1,T(s)*600)*np.exp(-T(s)*13)
soft=lambda fs,s,d=2,att=.012:sum(sum(np.sin(2*np.pi*f*h*T(s)*(1+e))/h**1.7 for h in(1,2,3,4) for e in(-.0015,.0015)) for f in fs)*np.minimum(1,T(s)/att)*np.exp(-T(s)*d)*np.minimum(1,(s-T(s))*20)/len(fs)
C,D,E,F,Gn,A,B4,Cc=523.3,587.3,659.3,698.5,784,880,987.8,1046.5
S={
 'roll':mix(2.7,*[(k*.09,sweep(.22,130,82)*np.exp(-T(.22)*16)*(.2+.8*(k/28)**1.5)) for k in range(28)]),
 'big':rev(mix(1.9,(0,kick(.9)*.9),(0,soft((C/2,Gn/2,C,E),1.8,2.2)*.55)),1,.18),
 'place':rev(mix(1.1,(0,soft((E,Gn,Cc),1.1,3.4))),.7,.15),
 'fan':rev(mix(3.6,*[(a,soft(f,d,r)) for a,d,f,r in((0,.2,(C,E,Gn),5),(.18,.2,(C,E,Gn),5),(.36,.2,(C,E,Gn),5),(.54,.5,(F,A,Cc),2.2),(1.02,.4,(Gn,B4,D*2),2.4),(1.42,2.1,(C,Gn,Cc,E*2),1.2))],(1.42,kick(.8)*.9)),1.2,.2),
 'row':wood(C,.4),
 'yes':mix(1.0,(0,ding(1318.5,.5,5)),(.17,ding(1046.5,.8,4.2))),
 'safe':rev(mix(1.5,*[(k*.07,ding(f,1.2,3)*.6) for k,f in enumerate((C,E,Gn,Cc))]),.6,.15),
 'no':mix(.5,(0,soft((155.6,),.2,3)),(.22,soft((146.8,),.28,4))),
 'push':mix(.45,(0,kick(.2)*.5),(0,soft((Gn,Cc),.45,7)*.8)),
 'tap':ding(1175,.08)*np.exp(-T(.08)*30),'tick':wood(1046.5,.12),'hint':mix(.4,(0,wood(Gn)),(.09,wood(Cc))),'next':mix(.4,(0,wood(C/2*1.5)),(.1,wood(C))),
 'stop':rev(mix(.9,(0,soft((C/2,C/2*1.189),.9,3.5))),.6,.15),
 'trap':mix(1.35,(0,sweep(1.1,1000,190)*np.minimum(1,T(1.1)*30)*np.minimum(1,(1.1-T(1.1))*8)*.45),(1.1,kick(.25))),
 'aww':mix(1.5,(0,soft((392,),.34,1.5)),(.36,soft((370,),.34,1.5)),(.72,soft((349.2,),.75,2))),
 'spark':mix(1.1,*[(k*.06,ding(f,.7,5)*.5) for k,f in enumerate((Cc,E*2,Gn*2,Cc*2))]),
}
X=np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',R+'/assets_gen/show_src/cheer.mp3','-ac','1','-ar',str(SR),'-f','f32le','-']),np.float32).astype(float)
S['cheer']=X*np.minimum(1,(len(X)-np.arange(len(X)))/(SR*1.0))
VOL={'tap':.2,'tick':.3,'row':.42,'next':.25,'hint':.35,'no':.42,'push':.45,'yes':.5,'roll':.5,'stop':.45,'trap':.42,'aww':.42,'spark':.35,'place':.45,'cheer':.6}
V={'first':'First place!','second':'Second place!','third':'Third place!','results':'Here are the results!','winner':'And the winner is!','welcome':'Welcome to Word Buzz!','stage1':'Stage one! Eight players! Four seats!','stage2':'Stage two! Only two seats!','final':'The final! Head to head!','correct':'Correct!','through':'You are through!','out':'Eliminated!','lastseat':'Last seat!','point':'Match point!','champ':'We have a champion!','defend':'The champion is back!','wrong':'Wrong!','up':"Time's up!"}
k=Kokoro('/tmp/kk/kokoro-v1.0.int8.onnx','/tmp/kk/voices-v1.0.bin')
out=[np.zeros(int(SR*.1))]; pos=.1; D_={}
def put(n,x,v):
    global pos
    x=x/np.abs(x).max()*v; f=200; x[-f:]*=np.linspace(1,0,f); D_[n]=[round(pos,3),round(len(x)/SR,3)]; z=np.zeros(int(SR*.1)); out.extend([x,z]); pos+=(len(x)+len(z))/SR
for n,x in S.items(): put(n,x,VOL.get(n,.55))
for n,t in V.items():
    a,_=k.create(t,voice='am_fenrir',speed=1.08,lang='en-us'); a=np.asarray(a,float); a=np.interp(np.arange(0,len(a),24000/SR),np.arange(len(a)),a); e=np.abs(a)>.012; a=a[max(0,np.argmax(e)-600):len(a)-max(0,np.argmax(e[::-1])-2500)]; a=np.tanh(a/np.abs(a).max()*1.9); put('v_'+n,rev(a,.7,.1),.8)
sf.write('/tmp/kk/show.wav',np.concatenate(out),SR); subprocess.check_call(['ffmpeg','-y','-v','error','-i','/tmp/kk/show.wav','-b:a','80k','-ac','1',G+'show.mp3'])
# 曲(ユーザーの曲): 大きさをそろえて小さくするだけ。タイトル=終わりまで流して頭へ、試合=最後まで行かず、同じ和音・同じ拍の所へ戻る
LOOPS={}
def tune(name,src,end,back=None,db=-3.6):
    x=np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',R+'/assets_gen/show_src/'+src+'.mp3','-ac','2','-ar',str(SR),'-f','f32le','-']),np.float32).reshape(-1,2).astype(float)
    if back is not None:   # つなぎ目の拍を、打つ音の並びで細かく合わせる
        m=x.mean(1); en=lambda c,w=3.: np.maximum(0,np.diff(np.convolve(np.abs(m[int((c-w)*SR):int((c+w)*SR)]),np.ones(220)/220,'same')[::44]))
        r=en(back); best=max(((float(np.corrcoef(r,en(end+d/1000))[0,1]),d) for d in range(-60,61)),key=lambda v:v[0]); end+=best[1]/1000; print(name,'拍の一致',round(best[0],2),'ずれ',best[1],'ms')
    a=int((back or 0)*SR); b=int(end*SR); y=x[:b].copy(); f=int(.05*SR)
    if back is not None: u=np.linspace(0,1,f)[:,None]; y[-f:]=y[-f:]*np.cos(u*np.pi/2)+x[a-f:a]*np.sin(u*np.pi/2)
    p=int(.3*SR); z=np.concatenate([np.zeros((p,2)),y,x[a:a+p] if back is not None else np.zeros((p,2))])*10**(db/20); z=np.clip(z,-.95,.95)
    sf.write('/tmp/kk/sl.wav',z,SR); subprocess.check_call(['ffmpeg','-y','-v','error','-i','/tmp/kk/sl.wav','-b:a','80k','-joint_stereo','1',G+name+'.mp3']); LOOPS[name]=[.3,round(.3+a/SR,4),round(.3+b/SR,4)]
tune('buzz_title','your_lucky_day',58.6); tune('buzz_game','the_lucky_guess',51.86,18.6)
open(R+'/src/apps/gamebox/show_data.js','w').write('// 自動(tools/gen_show_sound.py)。CUE=[始まり, 長さ](秒)、SONG=曲の[頭, くり返しの始まり, 終わり]\nexport const CUE = '+json.dumps(D_,separators=(',',':'))+';\nexport const SONG = '+json.dumps(LOOPS)+';\n')
print(len(D_),'個',round(pos),'秒',[os.path.getsize(G+f)//1024 for f in('show.mp3','buzz_title.mp3','buzz_game.mp3')],'KB')
