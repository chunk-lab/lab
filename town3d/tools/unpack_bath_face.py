"""Extract authoritative hand-adjusted face assets from bath packs for further editing.
Usage: python tools/unpack_bath_face.py /tmp/bath-face
The .face files use the same header, gzip attributes and WebP sheet as assets/faces/*.bin.
The matching .mask.png preserves hair in the original material's UV coordinates.
"""
import gzip
import pathlib
import struct
import sys

source = pathlib.Path(__file__).resolve().parents[1] / 'assets' / 'bath'
dest = pathlib.Path(sys.argv[1])
dest.mkdir(parents=True, exist_ok=True)
for path in sorted(source.glob('*.gz')):
    data = gzip.decompress(path.read_bytes())
    _, _, count, length = struct.unpack_from('<IIII', data)
    start = 16 + count*65*12*2
    face, guard = struct.unpack_from('<II', data, start)
    if len(data) != start+length or length != 8+face+guard:
        raise ValueError(path.name + ': invalid shared face pack')
    (dest / (path.stem+'.face')).write_bytes(data[start+8:start+8+face])
    (dest / (path.stem+'.mask.png')).write_bytes(data[start+8+face:])
