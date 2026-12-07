# 建物の絵を1Kにしたものを作る(元の assets/buildings は書き換えない)。建物を差し替えたら、これを1回動かす
#   python3 tools/gen_bldg1k.py  → assets_gen/bldg_1k/NAME.glb (組み立てで dist/buildings/NAME_1k.glb になる)
# 形のデータ(圧縮のまま)には手を付けず、絵だけを長い辺1024のJPEGに置きかえる
import os, io, json, struct
from PIL import Image
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src = os.path.join(root, 'assets/buildings'); out = os.path.join(root, 'assets_gen/bldg_1k'); os.makedirs(out, exist_ok=True)
for f in sorted(os.listdir(src)):
    if not f.endswith('.glb'): continue
    d = open(os.path.join(src, f), 'rb').read(); jl = struct.unpack('<I', d[12:16])[0]; J = json.loads(d[20:20 + jl]); B = d[20 + jl + 8:]
    gi = next(i for i, b in enumerate(J['buffers']) if 'uri' not in b)   # GLBの中のデータ
    regs = {}   # (offset,len) → 新しい中身
    imgv = {im['bufferView'] for im in J.get('images', []) if 'bufferView' in im}
    for i, v in enumerate(J['bufferViews']):
        if v['buffer'] == gi:
            o, n = v.get('byteOffset', 0), v['byteLength']; regs.setdefault((o, n), B[o:o + n])
        m = v.get('extensions', {}).get('EXT_meshopt_compression')
        if m and m['buffer'] == gi:
            o, n = m.get('byteOffset', 0), m['byteLength']; regs.setdefault((o, n), B[o:o + n])
    big = False
    for i in imgv:
        v = J['bufferViews'][i]; o, n = v.get('byteOffset', 0), v['byteLength']
        im = Image.open(io.BytesIO(B[o:o + n])); im.load()
        if max(im.size) <= 1024: continue
        big = True
        if True:
            s = 1024 / max(im.size); im = im.resize((max(1, round(im.width * s)), max(1, round(im.height * s))), Image.LANCZOS)
        bio = io.BytesIO(); im.convert('RGB').save(bio, 'JPEG', quality=88); regs[(o, n)] = bio.getvalue()
        J['images'][[k for k, x in enumerate(J['images']) if x.get('bufferView') == i][0]]['mimeType'] = 'image/jpeg'
    if not big: open(os.path.join(out, f), 'wb').write(d); print(f, 'そのまま'); continue
    nb = bytearray(); omap = {}
    for k in sorted(regs):
        while len(nb) % 4: nb.append(0)
        omap[k] = (len(nb), len(regs[k])); nb += regs[k]
    while len(nb) % 4: nb.append(0)
    for v in J['bufferViews']:
        if v['buffer'] == gi:
            no, nn = omap[(v.get('byteOffset', 0), v['byteLength'])]; v['byteOffset'] = no; v['byteLength'] = nn
        m = v.get('extensions', {}).get('EXT_meshopt_compression')
        if m and m['buffer'] == gi:
            no, nn = omap[(m.get('byteOffset', 0), m['byteLength'])]; m['byteOffset'] = no; m['byteLength'] = nn
    J['buffers'][gi]['byteLength'] = len(nb)
    js = json.dumps(J, separators=(',', ':')).encode()
    while len(js) % 4: js += b' '
    glb = struct.pack('<III', 0x46546C67, 2, 12 + 8 + len(js) + 8 + len(nb)) + struct.pack('<II', len(js), 0x4E4F534A) + js + struct.pack('<II', len(nb), 0x004E4942) + bytes(nb)
    open(os.path.join(out, f), 'wb').write(glb)
    print(f, len(d) // 1024, '→', len(glb) // 1024, 'KB')
for f in os.listdir(out):
    if not os.path.exists(os.path.join(src, f)): os.remove(os.path.join(out, f))
