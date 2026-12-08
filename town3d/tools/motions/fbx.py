import struct,zlib
class N:
  def __init__(s,name,props,kids):s.name=name;s.props=props;s.kids=kids
def parse(path):
  d=open(path,'rb').read();ver=struct.unpack('<I',d[23:27])[0];big=ver>=7500
  def rnode(p):
    if big:end,np_,pl=struct.unpack('<QQQ',d[p:p+24]);p+=24
    else:end,np_,pl=struct.unpack('<III',d[p:p+12]);p+=12
    nl=d[p];p+=1;name=d[p:p+nl].decode('latin1');p+=nl
    if end==0:return None,p
    props=[]
    for _ in range(np_):
      t=chr(d[p]);p+=1
      if t=='Y':props.append(struct.unpack('<h',d[p:p+2])[0]);p+=2
      elif t=='C':props.append(d[p]);p+=1
      elif t=='I':props.append(struct.unpack('<i',d[p:p+4])[0]);p+=4
      elif t=='F':props.append(struct.unpack('<f',d[p:p+4])[0]);p+=4
      elif t=='D':props.append(struct.unpack('<d',d[p:p+8])[0]);p+=8
      elif t=='L':props.append(struct.unpack('<q',d[p:p+8])[0]);p+=8
      elif t in 'fdlib':
        n,enc,cl=struct.unpack('<III',d[p:p+12]);p+=12;raw=d[p:p+cl];p+=cl
        if enc:raw=zlib.decompress(raw)
        fm={'f':'f','d':'d','l':'q','i':'i','b':'?'}[t];props.append(list(struct.unpack('<%d%s'%(n,fm),raw)))
      elif t in 'SR':
        l=struct.unpack('<I',d[p:p+4])[0];p+=4;v=d[p:p+l];p+=l;props.append(v.decode('latin1') if t=='S' else v)
    kids=[]
    while p<end:
      k,p=rnode(p)
      if k is None:break
      kids.append(k)
    return N(name,props,kids),end
  p=27;top=[]
  while p<len(d)-200:
    n,p=rnode(p)
    if n is None:break
    top.append(n)
  return top
def find(n,name):return [k for k in n.kids if k.name==name]
