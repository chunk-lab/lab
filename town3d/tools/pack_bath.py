"""Pack existing bath prototype .bin and shared face packs and their UV guard masks (no new motion calculation).
Usage: python tools/pack_bath.py /path/to/prototype/dist /path/to/face-packs
Requires numpy. Keep the source GLBs in sync with the prototype.
"""
import gzip
import json
import pathlib
import struct
import sys
import numpy as np

source = pathlib.Path(sys.argv[1])
face_data = pathlib.Path(sys.argv[2])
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
    face = (face_data / (name+'.face')).read_bytes()
    guard = (face_data / (name+'.mask.png')).read_bytes()
    h = json.loads(face.split(b'\n', 1)[0])
    if h['n'] != nv:
        raise ValueError(name + ': face vertex mismatch')
    if not guard.startswith(b'\x89PNG\r\n\x1a\n'):
        raise ValueError(name + ': invalid UV guard')
    eye = struct.pack('<II', len(face), len(guard)) + face + guard
    pack = struct.pack('<IIII',nv,ni,len(seq),len(eye))+encoded+eye
    out = dest / (name+'.gz')
    out.write_bytes(gzip.compress(pack,9,mtime=0))
    print(out.name, out.stat().st_size)
