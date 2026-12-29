# 朝焼けの空(360度の1枚絵)を作る。太陽は +z(走ってくる海のほう)。 python3 tools/gen_sky.py
import numpy as np, cv2, os
W,H=2048,1024; out=os.path.join(os.path.dirname(__file__),'../assets/sky.webp'); rng=np.random.default_rng(7)
v=(np.arange(H)+.5)/H; el=(0.5-v)*np.pi; u=(np.arange(W)+.5)/W
# three.js の球(内側から見る): u=0.75 が +z になるよう描く
az=(u-.75)*2*np.pi; AZ,EL=np.meshgrid(az,el)
hexc=lambda h:np.array([int(h[i:i+2],16) for i in (1,3,5)],float)/255
stops=[(-1.6,'#7fb4d8'),(-.02,'#ffd9a6'),(.03,'#ffcf9a'),(.12,'#ffb59a'),(.26,'#f7a7b4'),(.45,'#a9b4ea'),(.8,'#5f9df0'),(1.6,'#3a7fe6')]
base=np.zeros((H,W,3)); e=[s[0] for s in stops]; c=np.array([hexc(s[1]) for s in stops])
for k in range(3): base[:,:,k]=np.interp(EL,e,c[:,k])
# 太陽の反対がわは、すこし青く
anti=(1-np.cos(AZ))/2; cool=np.zeros_like(base); c2=np.array([hexc(x) for x in ('#8fc0e4','#dff0ff','#cfe6ff','#a9d2ff','#86bcff','#5fa2f7','#3d86ee','#2f74e0')])
for k in range(3): cool[:,:,k]=np.interp(EL,e,c2[:,k])
base=base*(1-anti[...,None]*.85)+cool*anti[...,None]*.85
sx=np.cos(EL)*np.sin(AZ); sy=np.sin(EL); sz=np.cos(EL)*np.cos(AZ); se=.17; d=np.arccos(np.clip(sy*np.sin(se)+sz*np.cos(se),-1,1))
def fbm(sh,oct,seed):
    r=np.random.default_rng(seed); o=np.zeros((H,W)); a=1; t=0
    for i in range(oct):
        n=r.random((sh[0]*2**i,sh[1]*2**i)).astype(np.float32); n=np.concatenate([n,n[:,:1]],1); o+=a*cv2.resize(n,(W+W//n.shape[1],H),interpolation=cv2.INTER_CUBIC)[:,:W]; t+=a; a*=.52
    return o/t
n=fbm((10,9),6,3); n2=fbm((18,7),6,11)
band=np.clip(1-np.abs(EL-.34)/.36,0,1)**.7; cl=np.clip((n*.75+n2*.35-.55+.09*band)*7,0,1)*np.clip(EL/.07,0,1)*np.clip((1.25-EL)/.5,0,1)
sh=np.roll(cl,14,0); light=np.clip(cl-sh*.75+.35,0,1); warm=np.exp(-d*1.1)[...,None]
top=np.array([1,.985,.97])*(1-warm)+np.array([1,.93,.74])*warm; low=np.array([.72,.77,.93])*(1-warm)+np.array([1,.62,.52])*warm
ccol=low+(top-low)*light[...,None]; img=base*(1-cl[...,None]*.93)+ccol*cl[...,None]*.93
glow=np.exp(-d*3.2)*.55+np.exp(-d*9)*.6; img+=glow[...,None]*np.array([1,.74,.4]); img[d<.052]=[1,.98,.88]
# 光のすじ
ang=np.arctan2(sy-np.sin(se),sx); rays=(np.sin(ang*17)+np.sin(ang*29+1.3))*.5; img+=(np.clip(rays,0,1)*np.exp(-d*2.2)*np.clip(d-.05,0,1)*.5)[...,None]*np.array([1,.85,.55])
img=cv2.GaussianBlur((np.clip(img,0,1)*255).astype(np.uint8),(3,3),0)
cv2.imwrite(out,cv2.cvtColor(img,cv2.COLOR_RGB2BGR),[cv2.IMWRITE_WEBP_QUALITY,88]); print(os.path.getsize(out)//1024,'KB')
# 左右の端をつなぐ(ぐるっと見回しても、つぎ目が出ないように)
import cv2 as _c, numpy as _n, os as _o
_p=_o.path.join(_o.path.dirname(_o.path.abspath(__file__)),'../assets/sky.webp'); _i=_c.imread(_p).astype(_n.float32); _w=_i.shape[1]; _b=_w//10; _k=(_n.arange(_b)/_b)[None,:,None]; _k=_k*_k*(3-2*_k)
_i[:,::-1][:,:_b]=_i[:,:_b]*(1-_k)+_i[:,::-1][:,:_b].copy()*_k; _c.imwrite(_p,_n.clip(_i,0,255).astype(_n.uint8),[_c.IMWRITE_WEBP_QUALITY,88])
