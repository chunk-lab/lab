# 第2話の動き: 町の動きのデータから、使う所だけ切り出す(骨の数字はそのまま)。 python3 tools/gen_moves2.py → assets/moves2.json
import json,os
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../town3d/assets/'); A=json.load(open(R+'models/motions_all.json')); D=json.load(open(R+'paid/dance.json'))
FING=('Thumb','Index','Middle','Ring','Pinky')
def cut(rot,a,b,step,only=None):
    o={}
    for n,t in rot.items():
        if 'Hips' in n or any(f in n for f in FING) or (only and not only(n)): continue
        T=t['t']; V=t['v']; I=[i for i,x in enumerate(T) if a<=x<=b] or [min(range(len(T)),key=lambda i:abs(T[i]-a))]; I=I[::step] if len(I)>step else I; o[n]={'t':[round(T[i]-a,3) if T[i]>=a else 0 for i in I],'v':[round(v,4) for i in I for v in V[i*4:i*4+4]]}
    return o
up=lambda n:not any(k in n for k in ('Leg','Foot','Toe'))
M={'dance':{'dur':6.0,'tracks':cut(D['rot'],4.0,10.0,3)},'talk':{'dur':3.6,'tracks':cut(A['rot']['ManTalking'],0,3.6,3,up)},'throw':{'dur':2.1,'tracks':cut(A['rot']['Throw Object'],0,2.1,2,up)}}
p=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../assets/moves2.json'); json.dump(M,open(p,'w'),separators=(',',':')); print({k:len(v['tracks']) for k,v in M.items()},os.path.getsize(p)//1024,'KB')
