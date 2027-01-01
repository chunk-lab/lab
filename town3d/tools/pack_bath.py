"""Repack the motion only. Keep the current baked MZ eyes.
Usage: python tools/pack_bath.py /path/to/prototype/dist
Requires numpy and existing assets/bath/*.gz from tools/faces/bake-bath.cjs.
"""
import gzip
import pathlib
import struct
import sys
import numpy as np

source = pathlib.Path(sys.argv[1])
dest = pathlib.Path(__file__).resolve().parents[1] / 'assets' / 'bath'
dest.mkdir(parents=True, exist_ok=True)
for name in ['choco','hanaSpa','hikari','koharu','luna','mie','shiori','yuzu']:
    data = (source / (name+'.bin')).read_bytes()
    nv, ni, nf = struct.unpack_from('<III', data)
    assert nf == 360
    a = np.frombuffer(data, dtype='<f4', offset=12+nv*52+((ni*2+3)&~3)).reshape(-1,789)
    assert len(a) == 793
    seq = np.concatenate([a[:360:2,:780], a[360:720:2,:780], a[720::2,:780]])
    q = np.rint(seq*4096).astype('<i2')
    delta = np.diff(q, axis=0, prepend=np.zeros((1,780), dtype='<i2'))
    encoded = delta.T.copy().view(np.uint8).reshape(780,-1,2).transpose(2,0,1).copy().tobytes()
    out = dest / (name+'.gz')
    previous = gzip.decompress(out.read_bytes())
    old_nv, old_ni, count, size = struct.unpack_from('<IIII', previous)
    eye = previous[16+count*780*2:]
    if (old_nv, old_ni, count) != (nv, ni, len(seq)) or len(eye) != size or not eye.startswith(b'MZE3'):
        raise ValueError(f'{name}: incompatible model or face pack')
    pack = struct.pack('<IIII',nv,ni,len(seq),len(eye))+encoded+eye
    out.write_bytes(gzip.compress(pack,9,mtime=0))
    print(out.name, out.stat().st_size)
