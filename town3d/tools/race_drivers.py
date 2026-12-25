"""Optional offline asset build from the town's six lightweight rigged GLBs.
Dependencies: Python numpy + scipy and local Node sharp. No runtime dependency.
"""
from pathlib import Path
import json,struct,subprocess,sys
import numpy as np
from scipy.spatial.transform import Rotation

home=Path(__file__).resolve().parents[1]
source=Path(sys.argv[1]) if len(sys.argv)>1 else home/'assets_gen/lite'
target=Path(sys.argv[2]) if len(sys.argv)>2 else home/'assets/chunkrace'
target.mkdir(exist_ok=True,parents=True)
PACK="""require('sharp')(require('fs').readFileSync(0)).resize(768).webp({quality:88})
 .toBuffer().then(data=>process.stdout.write(data)).catch(e=>{ console.error(e);process.exitCode=1; });"""

def load(n):
 n=str(source/n)
 buf=open(n+'.glb','rb').read();ln=struct.unpack_from('<I',buf,12)[0];d=json.loads(buf[20:20+ln]);o=28+ln
 def attr(k):
  a=d['accessors'][k];v=d['bufferViews'][a['bufferView']];ty=np.dtype({5120:'i1',5121:'u1',5122:'<i2',5123:'<u2',5125:'<u4',5126:'<f4'}[a['componentType']]);sz={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}[a['type']]
  x=np.ndarray((a['count'],sz),ty,buf,o+v.get('byteOffset',0)+a.get('byteOffset',0),strides=(v.get('byteStride',sz*ty.itemsize),ty.itemsize))
  return x/np.iinfo(ty).max if a.get('normalized') else x
 p=d['meshes'][0]['primitives'][0];v=d['bufferViews'][d['images'][0]['bufferView']];j=o+v.get('byteOffset',0)
 xyz,nor,uv,ids,w=(attr(p['attributes'][a]) for a in ['POSITION','NORMAL','TEXCOORD_0','JOINTS_0','WEIGHTS_0'])
 w=w/w.sum(1,keepdims=True)
 nodes=d['nodes'];parent={j:i for i,a in enumerate(nodes) for j in a.get('children',[])}
 def mx(i):
  a=nodes[i];q=np.eye(4)
  q[:3,3]=a.get('translation',[0]*3);q[:3,:3]=Rotation.from_quat(a.get('rotation',[0,0,0,1])).as_matrix()*a.get('scale',[1]*3)
  if 'matrix' in a:q=np.array(a['matrix']).reshape(4,4).T
  return mx(parent[i])@q if i in parent else q
 sk=d['skins'][0];idx=sk['joints'];r=np.stack([mx(i) for i in idx]);bones=r@attr(sk['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1)
 pts=np.einsum('vbij,vj,vb->vi',bones[ids.astype(int)],np.c_[xyz,np.ones(len(xyz))],w)[:,:3];lo=pts.min(0);hi=pts.max(0)
 norm=np.eye(4);norm[:3,3]=-(hi+lo)*.5;norm[:3,:]*=2/(hi[1]-lo[1])
 return locals()

for n in 'hana sora hikari mii choco maru'.split():
 m=load(n)
 ix=m['attr'](m['p']['indices'])
 names=[m['nodes'][i]['name'].split(':')[-1] for i in m['idx']]
 joints=(m['norm']@m['r'])[:,:3,3]
 def bone(name):return joints[names.index(name)]
 xf=m['norm']@m['bones']
 def aim(src,dst,end):
  a=bone(src);b=bone(dst)-a;b=b/np.linalg.norm(b);v=np.array(end);v/=np.linalg.norm(v)
  M=np.eye(4);M[:3,:3]=Rotation.align_vectors([v],[b])[0].as_matrix();M[:3,3]=a-M[:3,:3]@a
  for k,id in enumerate(m['idx']):
   while id in m['parent'] and id!=m['idx'][names.index(src)]:id=m['parent'][id]
   if id==m['idx'][names.index(src)]:xf[k]=M@xf[k]
  for k,j0 in enumerate(names):
   if j0==dst or j0==src.replace('Arm','Hand') or (src.endswith('UpLeg') and j0==src.replace('UpLeg','Foot')):
    joints[k]=(M@np.r_[joints[k],1])[:3]
 for h,u in [('Left',1),('Right',-1)]:
  aim(h+'Arm',h+'ForeArm',[u*.47,-.67,.64])
  aim(h+'ForeArm',h+'Hand',[-u*.35,.26,.95])
  aim(h+'UpLeg',h+'Leg',[u*.13,.04,1.])
  aim(h+'Leg',h+'Foot',[u*.04,-.75,.55])
 X=np.einsum('vbij,vb->vij',xf[m['ids'].astype(int)],m['w'])
 pts=np.einsum('vij,vj->vi',X,np.c_[m['xyz'],np.ones(len(X))])[:,:3]-bone('Hips')
 norm=np.einsum('vij,vj->vi',X[:,:3,:3],m['nor'])
 norm/=np.maximum(1e-7,np.linalg.norm(norm,axis=1,keepdims=True))
 shade=np.clip(.9+.17*(norm@np.array([.35,.87,.3])),.7,1.)
 tri=ix.reshape(-1,3);tri=tri[np.max(pts[tri,1],axis=1)>-.07]
 verts,order=np.unique(tri.reshape(-1),return_inverse=True)
 buf=np.column_stack((pts*15000,shade*30000,m['uv']*30000)).round().astype('<i2')[verts]
 print(n,len(verts),len(tri),np.min(pts[verts],0).round(2),np.max(pts[verts],0).round(2),(bone('LeftHand')-bone('Hips')).round(2))
 if len(verts)>65535: raise ValueError('Driver needs a smaller mesh')
 data=struct.pack('<II',len(verts),len(order))+buf.tobytes()+order.astype('<u2').tobytes()
 texture=m['buf'][m['j']:m['j']+m['v']['byteLength']]
 packed=subprocess.run(['node','-e',PACK],input=texture,cwd=home,stdout=subprocess.PIPE,check=True).stdout
 if packed[8:12]!=b'WEBP': raise ValueError('Driver texture conversion failed')
 (target/(n+'.kart')).write_bytes(data+packed)
