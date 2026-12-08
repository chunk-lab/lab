import sys,json,math;sys.path.insert(0,'/tmp')
from fbx import *
import numpy as np
TICK=46186158000
def qmul(a,b):
  x1,y1,z1,w1=a;x2,y2,z2,w2=b
  return [w1*x2+x1*w2+y1*z2-z1*y2,w1*y2-x1*z2+y1*w2+z1*x2,w1*z2+x1*y2-y1*x2+z1*w2,w1*w2-x1*x2-y1*y2-z1*z2]
def qaxis(ax,deg):
  h=math.radians(deg)/2;s=math.sin(h);v=[0,0,0];v['xyz'.index(ax)]=s;return v+[math.cos(h)]
def qeul(x,y,z):  # FBX eXYZ: 先にX、つぎにY、さいごにZ → q = qz*qy*qx
  return qmul(qmul(qaxis('z',z),qaxis('y',y)),qaxis('x',x))
def props70(m):
  P={}
  for p in find(find(m,'Properties70')[0],'P') if find(m,'Properties70') else []:P[p.props[0]]=p.props[4:]
  return P
def conv(path):
  t=parse(path);o=[x for x in t if x.name=='Objects'][0];C=[x for x in t if x.name=='Connections'][0]
  objs={k.props[0]:k for k in o.kids}
  models={k.props[0]:k for k in find(o,'Model')}
  name=lambda m:m.props[1].split('\x00')[0].replace(':','')
  parent={};cn_model={};curve_cn={}
  for c in find(C,'C'):
    typ,a,b=c.props[0],c.props[1],c.props[2]
    if typ=='OO' and a in models and b in models:parent[a]=b
    if typ=='OP' and a in objs and objs[a].name=='AnimationCurveNode' and b in models:cn_model[a]=(b,c.props[3])
    if typ=='OP' and a in objs and objs[a].name=='AnimationCurve':curve_cn.setdefault(b,{})[c.props[3]]=objs[a]
  rest={};local={}
  for mid,m in models.items():
    P=props70(m);pre=P.get('PreRotation',[0,0,0]);lr=P.get('Lcl Rotation',[0,0,0]);lt=P.get('Lcl Translation',[0,0,0])
    assert int(P.get('RotationOrder',[0])[0])==0 if 'RotationOrder' in P else True
    local[mid]=(qeul(*pre),lr,lt)
  def world(mid):
    q=qmul(local[mid][0],qeul(*local[mid][1]))
    return qmul(world(parent[mid]),q) if mid in parent else q
  for mid,m in models.items():
    nm=name(m);par=parent.get(mid);rest[nm]={'s':[round(x,5) for x in world(mid)],'p':[round(x,5) for x in (world(par) if par else [0,0,0,1])]}
    if nm=='mixamorigHips':lt=local[mid][2];rest[nm]['pos']=[round(x,3) for x in lt];rest[nm]['y']=round(lt[1],2)
  # curves
  curves={}
  dur=0
  for cn,(mid,prop) in cn_model.items():
    ch=curve_cn.get(cn,{})
    for k,cv in ch.items():
      kt=[x/TICK for x in find(cv,'KeyTime')[0].props[0]];kv=find(cv,'KeyValueFloat')[0].props[0];dur=max(dur,kt[-1])
      curves.setdefault(mid,{}).setdefault(prop,{})[k[-1]]=(np.array(kt),np.array(kv))
  fps=30;T=np.round(np.arange(0,dur+1e-6,1/fps),4)
  tr={}
  for mid,pp in curves.items():
    nm=name(models[mid]);pre,lr,lt=local[mid];e={}
    def samp(prop,ax,dflt):
      c=pp.get(prop,{}).get(ax)
      return np.interp(T,c[0],c[1]) if c is not None else np.full(len(T),dflt)
    if 'Lcl Rotation' in pp:
      xs,ys,zs=[samp('Lcl Rotation',a,lr[i]) for i,a in enumerate('XYZ')];v=[]
      prevq=None
      for i in range(len(T)):
        q=qmul(pre,qeul(xs[i],ys[i],zs[i]))
        if prevq and sum(a*b for a,b in zip(q,prevq))<0:q=[-x for x in q]
        prevq=q;v+= [round(x,5) for x in q]
      e['quaternion']={'t':[float(x) for x in T],'v':v}
    if nm=='mixamorigHips' and 'Lcl Translation' in pp:
      xs,ys,zs=[samp('Lcl Translation',a,lt[i]) for i,a in enumerate('XYZ')];v=[]
      for i in range(len(T)):v+=[round(float(xs[i]),3),round(float(ys[i]),3),round(float(zs[i]),3)]
      e['position']={'t':[float(x) for x in T],'v':v}
    if e:tr[nm]=e
  return {'d':round(float(T[-1]),3),'tr':tr},rest
if __name__=='__main__':
  c,r=conv(sys.argv[1]);print('dur',c['d'],'tracks',len(c['tr']));print('hips rest',r['mixamorigHips']);json.dump({'clip':c,'rest':r},open(sys.argv[2],'w'))
  h=c['tr']['mixamorigHips']['position']['v'];print('hips pos start',h[:3],'mid',h[len(h)//2//3*3:len(h)//2//3*3+3],'end',h[-3:])
