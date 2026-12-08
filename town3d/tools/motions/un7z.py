import sys,struct,lzma,os,zlib
d=open(sys.argv[1],'rb').read();out=sys.argv[2];os.makedirs(out,exist_ok=True)
assert d[:6]==b"7z\xbc\xaf'\x1c"
nho,nhs=struct.unpack('<QQ',d[12:28]);H=d[32+nho:32+nho+nhs]
class B:
  def __init__(s,b):s.b=b;s.p=0
  def u8(s):v=s.b[s.p];s.p+=1;return v
  def num(s):
    f=s.u8();m=0x80
    for i in range(8):
      if f&m==0:
        hi=f&(m-1);v=0
        for j in range(i):v|=s.u8()<<(8*j)
        return v|(hi<<(8*i))
      m>>=1
    v=0
    for j in range(8):v|=s.u8()<<(8*j)
    return v
  def bits(s,n):
    r=[];c=0;m=0
    for i in range(n):
      if m==0:c=s.u8();m=0x80
      r.append(bool(c&m));m>>=1
    return r
  def alldef(s,n):
    a=s.u8();return [True]*n if a else s.bits(n)
def skip_digests(b,n):
  df=b.alldef(n);b.p+=4*sum(df)
def streams_info(b):
  R={'packpos':0,'pack':[],'folders':[],'unsz':[],'nsub':None,'subsz':None}
  while True:
    t=b.u8()
    if t==0:break
    if t==6:
      R['packpos']=b.num();n=b.num()
      while True:
        x=b.u8()
        if x==0:break
        if x==9:R['pack']=[b.num() for _ in range(n)]
        elif x==10:skip_digests(b,n)
    elif t==7:
      assert b.u8()==11;n=b.num();assert b.u8()==0
      for _ in range(n):
        nc=b.num();cs=[];tout=0;tin=0
        for _ in range(nc):
          f=b.u8();idl=f&15;cid=bytes(b.b[b.p:b.p+idl]);b.p+=idl;ni=no=1
          if f&0x10:ni=b.num();no=b.num()
          pr=b''
          if f&0x20:l=b.num();pr=bytes(b.b[b.p:b.p+l]);b.p+=l
          cs.append((cid,pr,ni,no));tin+=ni;tout+=no
        bp=[(b.num(),b.num()) for _ in range(tout-1)]
        npk=tin-len(bp)
        if npk>1:[b.num() for _ in range(npk)]
        R['folders'].append({'coders':cs,'bp':bp,'nout':tout})
      assert b.u8()==12
      for f in R['folders']:f['unsz']=[b.num() for _ in range(f['nout'])]
      while True:
        x=b.u8()
        if x==0:break
        if x==10:skip_digests(b,len(R['folders']))
    elif t==8:
      nf=len(R['folders']);R['nsub']=[1]*nf
      while True:
        x=b.u8()
        if x==0:break
        if x==13:R['nsub']=[b.num() for _ in range(nf)]
        elif x==9:
          R['subsz']=[]
          for i,f in enumerate(R['folders']):
            k=R['nsub'][i]
            if k==0:continue
            tot=f['unsz'][-1] if not f['bp'] else max(f['unsz']);s=0
            for _ in range(k-1):v=b.num();R['subsz'].append(v);s+=v
            R['subsz'].append(final_size(f)-s)
        elif x==10:
          n=sum(R['nsub']);skip_digests(b,n)
  return R
def final_size(f):
  bound={o for _,o in f['bp']}
  for i,s in enumerate(f['unsz']):
    if i not in bound:return s
def decode_folder(R,fi,packstart):
  f=R['folders'][fi];assert len(f['coders'])==1 or True
  data=d[packstart:packstart+R['pack'][fi]]
  for cid,pr,ni,no in f['coders']:
    if cid==b'\x21':
      dsz=pr[0];data=lzma.LZMADecompressor(format=lzma.FORMAT_RAW,filters=[{'id':lzma.FILTER_LZMA2,'dict_size':(2|(dsz&1))<<(dsz//2+11) if dsz<40 else 0xFFFFFFFF}]).decompress(data)
    elif cid==b'\x03\x01\x01':
      props=pr[0];lc=props%9;r=props//9;lp=r%5;pb=r//5;ds=struct.unpack('<I',pr[1:5])[0]
      data=lzma.LZMADecompressor(format=lzma.FORMAT_RAW,filters=[{'id':lzma.FILTER_LZMA1,'lc':lc,'lp':lp,'pb':pb,'dict_size':ds}]).decompress(data)
    elif cid==b'\x00':pass
    else:raise Exception('coder %r'%cid)
  return data[:final_size(f)]
b=B(H);t=b.u8()
if t==0x17:
  R=streams_info(b);H=decode_folder(R,0,32+R['packpos']);b=B(H);t=b.u8()
assert t==1
t=b.u8();R=None;names=[];empty=[]
while t!=0:
  if t==4:R=streams_info(b)
  elif t==5:
    n=b.num()
    while True:
      pt=b.u8()
      if pt==0:break
      sz=b.num();e=b.p+sz
      if pt==14:empty=b.bits(n)
      elif pt==17:
        b.u8();raw=bytes(b.b[b.p:e]);names=raw.decode('utf-16-le').split('\x00')[:n]
      b.p=e
  t=b.u8()
if not empty:empty=[False]*len(names)
pos=32+R['packpos'];sizes=R['subsz'] or [final_size(f) for f in R['folders']];si=0;fi=0
files=[nm for nm,e in zip(names,empty) if not e]
for k,f in enumerate(R['folders']):
  data=decode_folder(R,k,pos);pos+=R['pack'][k];off=0
  for _ in range(R['nsub'][k] if R['nsub'] else 1):
    nm=files[si];sz=sizes[si];si+=1;p=os.path.join(out,nm.replace('\\','/'));os.makedirs(os.path.dirname(p) or out,exist_ok=True)
    open(p,'wb').write(data[off:off+sz]);off+=sz
print('ok',si)
