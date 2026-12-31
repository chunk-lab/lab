"""Generate character-specific closed-eyelid textures from original prototype meshes.
Usage: python tools/bath_face_projection.py /path/to/prototype/dist /tmp/bath-eyes
Requires numpy, Pillow, scipy. Outputs RGBA and face depth, matching bathView.js.
"""
from pathlib import Path
import numpy as np,struct,sys
from PIL import Image,ImageDraw
from scipy.ndimage import map_coordinates
src=Path(sys.argv[1])
names=['choco','hanaSpa','hikari','koharu','luna','mie','shiori','yuzu']
S=2; X0=-145; Y0=360; W=580; H=480
def load(n):
 b=(src/(n+'.bin')).read_bytes(); nv,ni,nf=struct.unpack_from('<III',b); v=np.frombuffer(b,dtype='<f4',offset=12,count=nv*13).reshape(nv,13); ix=np.frombuffer(b,dtype='<u2',offset=12+nv*52,count=ni).reshape(-1,3)
 return v,ix
def raster(n,tex,ret=False):
 v,ix=load(n); xyz=v[:,:3]*1000; uvs=v[:,3:5]
 pos=np.stack([(xyz[:,1]-X0)*S,(Y0-xyz[:,2])*S],axis=1)
 depth=np.full((H,W),-10000.,np.float32); uvmap=np.zeros((H,W,2),np.float32); face=np.zeros((H,W,3),np.float32)
 for inds in ix:
  p=pos[inds]; z=xyz[inds,0]
  if z.max()<40 or p[:,1].min()>H or p[:,1].max()<0 or p[:,0].max()<0 or p[:,0].min()>W: continue
  lo=np.maximum(0,np.floor(p.min(0)).astype(int));hi=np.minimum([W-1,H-1],np.ceil(p.max(0)).astype(int)); 
  if np.any(hi<lo):continue
  a,b,c=p; ab=b-a;ac=c-a;det=ab[0]*ac[1]-ab[1]*ac[0]
  if abs(det)<1e-6:continue
  yy,xx=np.mgrid[lo[1]:hi[1]+1,lo[0]:hi[0]+1];dx=xx+.5-a[0];dy=yy+.5-a[1];r=(dx*ac[1]-dy*ac[0])/det;q=(ab[0]*dy-ab[1]*dx)/det;w=1-r-q
  Z=w*z[0]+r*z[1]+q*z[2];D=depth[yy,xx];mask=(r>=-1e-4)&(q>=-1e-4)&(w>=-1e-4)&(Z>D)
  if not mask.any():continue
  y,x=yy[mask],xx[mask];depth[y,x]=Z[mask]; uvmap[y,x]=w[mask,None]*uvs[inds[0]]+r[mask,None]*uvs[inds[1]]+q[mask,None]*uvs[inds[2]]
  face[y,x]=w[mask,None]*xyz[inds[0]]+r[mask,None]*xyz[inds[1]]+q[mask,None]*xyz[inds[2]]
 q=uvmap*tex.shape[0]-.5;img=np.stack([map_coordinates(tex[:,:,i],(q[:,:,1],q[:,:,0]),order=1,mode='nearest') for i in range(3)],2).astype('uint8');img[depth<-1000]=[218,225,230]
 return (img,depth,uvmap,face) if ret else img
from scipy.ndimage import distance_transform_edt, gaussian_filter
# Pixel coordinates in the front orthographic view, 2px/mm, origin [-145,360].
# Separate left/right contours so the original eye size, spacing, hair and brow remain intact.
# (outline, relaxed closed line outer-to-inner, droop in mm)
P={
'choco':[
([(34,124),(40,108),(59,98),(78,91),(96,96),(113,107),(123,123),(114,144),(101,158),(78,159),(55,148),(38,138)],(36,122,121,122,7)),
([(166,123),(176,105),(195,93),(218,91),(237,98),(251,112),(256,124),(245,140),(228,155),(208,159),(188,151),(172,138)],(254,122,169,122,7))],
'hanaSpa':[
([(29,168),(37,151),(52,142),(77,135),(99,142),(116,156),(124,176),(116,202),(106,214),(79,215),(53,205),(36,189)],(33,166,122,172,7)),
([(163,176),(176,156),(194,140),(215,135),(236,143),(250,154),(263,168),(254,190),(236,207),(214,215),(189,212),(173,199)],(255,165,168,172,7))],
'hikari':[
([(60,100),(66,86),(80,80),(96,79),(111,83),(125,95),(131,108),(119,125),(105,130),(89,130),(72,119),(62,111)],(63,98,128,103,5)),
([(159,107),(165,92),(181,81),(197,77),(214,81),(226,93),(230,103),(221,118),(208,130),(193,130),(175,122),(165,116)],(228,98,164,103,5))],
'koharu':[
([(28,90),(36,73),(56,63),(78,61),(99,67),(111,77),(119,90),(114,112),(104,128),(81,132),(60,127),(41,114)],(32,87,116,93,6)),
([(163,91),(170,77),(188,65),(211,61),(232,66),(248,76),(260,89),(252,111),(234,127),(211,132),(190,124),(170,111)],(254,87,167,93,6))],
'luna':[
([(49,86),(63,76),(80,76),(100,80),(116,87),(128,97),(123,113),(110,122),(96,123),(80,119),(62,112),(52,101)],(54,90,125,97,4)),
([(158,97),(170,87),(188,78),(206,76),(226,76),(239,86),(242,100),(231,111),(213,120),(192,124),(174,119),(162,111)],(237,89,161,97,4))],
'mie':[
([(30,141),(39,128),(57,117),(77,113),(97,118),(111,134),(119,148),(115,168),(101,185),(82,188),(60,182),(43,165)],(34,140,116,148,6)),
([(167,147),(177,132),(193,117),(212,113),(233,118),(249,131),(259,143),(252,165),(234,183),(212,188),(191,183),(176,166)],(255,142,171,148,6))],
'shiori':[
([(24,99),(34,82),(53,73),(73,67),(94,73),(109,85),(117,103),(114,123),(100,139),(79,141),(57,134),(38,119)],(30,96,114,103,6)),
([(168,105),(175,88),(191,74),(212,68),(233,72),(250,84),(260,99),(252,120),(236,134),(212,141),(189,136),(176,121)],(254,95,173,103,6))],
'yuzu':[
([(25,91),(35,72),(52,61),(73,58),(95,63),(114,78),(125,102),(121,120),(95,132),(75,131),(53,125),(37,110)],(31,91,114,100,6)),
([(162,100),(173,78),(194,62),(215,58),(237,65),(252,76),(262,92),(254,111),(234,125),(215,132),(189,130),(169,117)],(255,91,173,100,6))]
}
def poly_mask(poly):
 im=Image.new('L',(W,H));ImageDraw.Draw(im).polygon([(int(x*S),int(y*S)) for x,y in poly],fill=255);return np.asarray(im)>0
def robust_fit(x,y,value,points,xc,yc):
 x1=(x-xc)/45;y1=(y-yc)/45
 A=np.stack([np.ones_like(x1),x1,y1,x1*x1,x1*y1,y1*y1],-1)
 pp=A[points];vv=value[points];w=np.ones(len(vv))
 for _ in range(5):
  coef=np.linalg.lstsq(pp*w[:,None],vv*w[:,None] if vv.ndim>1 else vv*w,rcond=None)[0]
  err=pp@coef-vv
  if err.ndim>1:err=np.linalg.norm(err,axis=1)
  er=np.abs(err); med=np.median(er)+1e-4;w=np.minimum(1,2.5*med/np.maximum(er,1e-4))
 return A@coef
def paint(n,tex):
 im,dep,uv,face=raster(n,tex,True); im=im.astype(float)
 yy,xx=np.mgrid[0:H,0:W]/S
 alpha=np.zeros((H,W),float); rgb=np.zeros((H,W,3),float)
 for poly,curve in P[n]:
  m=poly_mask(poly); in_dst=distance_transform_edt(m)/S; out_dst=distance_transform_edt(~m)/S
  # The ring is sampled on the actual face. Avoid hair, iris, brows and highlights.
  r,g,b=im.transpose(2,0,1); skin=(r>205)&(g>142)&(b>102)&(g<r+3)&(b<g+9)&(g>r*.67)&(dep>40)
  ring=(out_dst>3)&(out_dst<20)&skin
  xc=np.mean([p[0] for p in poly]);yc=np.mean([p[1] for p in poly])
  skinfit=robust_fit(xx,yy,im,ring,xc,yc)
  zfit=robust_fit(xx,yy,dep,ring,xc,yc)
  # Face surface protection: hair is usually a separate raised surface. Prevent painting it.
  dz=dep-zfit
  # limit to original polygon, with tiny feathered skin border
  w=np.clip((in_dst-out_dst+6.0)/2.5,0,1)
  w*=np.clip((19-dz)/7,0,1)*np.clip((dz+50)/10,0,1)
  # The sculpted lash spikes project ahead of the skin surface. Remove only
  # the six measured spikes on Mii and tiny old lash points on Hana.
  fixes={'mie':[(88.5,118.7),(62.5,122.6),(47.6,131.9),(201.3,118.3),(227,122.6),(241.4,132.5)],
         'hanaSpa':[(233.8,148.6),(244.6,158.3),(50,155),(63,146)]}
  for cx,cy in fixes.get(n,[]):
   if abs(cx-xc)>57:continue
   w=np.maximum(w,np.clip((7.0-np.hypot(xx-cx,yy-cy))/2.2,0,1))
  # Use the actual surrounding skin gradient, regularized to avoid overfitting extreme corners.
  lo=np.percentile(im[ring],5,axis=0);hi=np.percentile(im[ring],95,axis=0)
  skinfit=np.clip(skinfit,lo-7,hi+7)
  x0,y0,x1,y1,droop=curve
  u=(xx-x0)/(x1-x0);uc=np.clip(u,0,1)
  yline=y0+(y1-y0)*uc+droop*4*uc*(1-uc)
  # A fine tapered eyelash, drawn using the actual upper lash's dark tone.
  # At the outer corner the lid is a little thicker; the inner tip tapers.
  inrange=(u>=-.018)&(u<=1.018)
  thick=(.30+1.42*np.sin(np.pi*uc)**.72+.55*(1-uc)*np.sin(np.pi*uc)**.25)*inrange
  lash=np.clip((thick+.65-np.abs(yy-yline))/1.3,0,1)*inrange
  # Follow the individual's lash taper at the outer eye corner.
  flick_len={'choco':3,'hanaSpa':5,'hikari':2,'koharu':4,'luna':3,'mie':6,'shiori':4,'yuzu':4}[n]
  fx=(xx-x0)*np.sign(x1-x0);fy=y0+fx*.52
  flick=np.clip((1.05*(1+fx/flick_len)+.48-np.abs(yy-fy))/.92,0,1)*(fx<0)*(fx>=-flick_len)
  lash=np.maximum(lash,flick)
  # select dark lash color but avoid very black pupils by sampling the upper strip around the real eye
  dark=m&(yy<yc)&(r<105)&(g<83)&(b<86)&(np.abs(dz)<22)
  color=np.median(im[dark],axis=0) if dark.any() else np.array([68,41,44])
  color=np.clip(color,[36,21,20],[95,67,73])
  # Slight warm shading above lid, no painted heavy crease.
  shade=np.exp(-((yy-yline+3.6)/4.8)**2)*np.sin(np.pi*uc)**2*inrange
  fill=skinfit-np.array([1.4,4.6,4.4])*shade[:,:,None]
  fill=fill*(1-lash[:,:,None])+color*lash[:,:,None]
  take=w>alpha; rgb[take]=fill[take];alpha[take]=w[take]
  print(n,'ring',ring.sum(),'skin',np.round(np.median(im[ring],axis=0),1),'depth resid',np.round(np.percentile(dz[m],[5,50,95]),1),'color',np.round(color,1))
 out=im*(1-alpha[:,:,None])+rgb*alpha[:,:,None]
 return np.clip(out,0,255).astype(np.uint8),np.clip(rgb,0,255),alpha,dep

if __name__=='__main__':
 dest=Path(sys.argv[2])
 dest.mkdir(parents=True,exist_ok=True)
 for n in names:
  tex=np.asarray(Image.open(src/(n+'.jpg')).convert('RGB').resize((1024,1024))).copy()
  _,rgb,alpha,dep=paint(n,tex)
  rgba=np.dstack((np.round(rgb).astype(np.uint8),np.round(alpha*255).astype(np.uint8)))
  z=np.clip(np.round(dep),0,255).astype(np.uint8)
  (dest/(n+'.projected')).write_bytes(rgba.tobytes()+z.tobytes())
