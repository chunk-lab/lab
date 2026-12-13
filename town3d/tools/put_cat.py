# tools/gen_cat.mjs で作ったねこの部品を、assets/buildings/wildlife.glb の猫の部品と差しかえる
#   node tools/gen_cat.mjs && python3 tools/put_cat.py
# 位置は int16・法線は int8・色は uint8 にちぢめて入れる(元と同じ KHR_mesh_quantization)。毛色ちがいで同じ形は共有する
import json, struct, hashlib, math

SRC = 'assets/buildings/wildlife.glb'
parts = json.load(open('/tmp/cat_parts.json'))
b = open(SRC, 'rb').read()
jl = struct.unpack('<I', b[12:16])[0]; g = json.loads(b[20:20 + jl]); bl = struct.unpack('<I', b[20 + jl:24 + jl])[0]
binc = bytearray(b[28 + jl:28 + jl + bl])
BUF = next(i for i, bf in enumerate(g['buffers']) if 'uri' not in bf and not (bf.get('extensions', {}).get('EXT_meshopt_compression', {}).get('fallback')))
coat = next(i for i, m in enumerate(g['materials']) if m['name'] == 'Coat')
cache = {}

def add_view(data, stride=None, target=None):
    while len(binc) % 4: binc.append(0)
    off = len(binc); binc.extend(data)
    v = {'buffer': BUF, 'byteOffset': off, 'byteLength': len(data)}
    if stride: v['byteStride'] = stride
    if target: v['target'] = target
    g['bufferViews'].append(v); return len(g['bufferViews']) - 1

def accessor(key, data, stride, ctype, count, typ, norm, mn=None, mx=None, target=34962):
    h = hashlib.sha1(data).hexdigest() + key
    if h in cache: return cache[h]
    a = {'bufferView': add_view(data, stride, target), 'componentType': ctype, 'count': count, 'type': typ}
    if norm: a['normalized'] = True
    if mn is not None: a['min'] = mn; a['max'] = mx
    g['accessors'].append(a); cache[h] = len(g['accessors']) - 1; return cache[h]

for name, p in parts.items():
    node = next(n for n in g['nodes'] if n.get('name') == name)
    P, N, C, I = p['pos'], p['nor'], p['col'], p['idx']; n = len(P) // 3
    lo = [min(P[k::3]) for k in range(3)]; hi = [max(P[k::3]) for k in range(3)]
    c = [(lo[k] + hi[k]) / 2 for k in range(3)]; e = max((hi[k] - lo[k]) / 2 for k in range(3)) or 1
    q = lambda v, k: max(-32767, min(32767, round((v - c[k]) / e * 32767)))
    pos = bytearray(); qs = [[], [], []]
    for i in range(n):
        xyz = [q(P[i * 3 + k], k) for k in range(3)]
        for k in range(3): qs[k].append(xyz[k])
        pos += struct.pack('<hhhh', *xyz, 0)
    nor = bytearray()
    for i in range(n):
        v = N[i * 3:i * 3 + 3]; l = math.sqrt(sum(x * x for x in v)) or 1
        nor += struct.pack('<bbbb', *[max(-127, min(127, round(x / l * 127))) for x in v], 0)
    col = bytearray()
    for i in range(n): col += struct.pack('<BBBB', *[max(0, min(255, round(x * 255))) for x in C[i * 3:i * 3 + 3]], 0)
    idx = struct.pack('<%dH' % len(I), *I)
    prim = {'attributes': {
        'POSITION': accessor('p', bytes(pos), 8, 5122, n, 'VEC3', True, [min(x) / 32767 for x in qs], [max(x) / 32767 for x in qs]),
        'NORMAL': accessor('n', bytes(nor), 4, 5120, n, 'VEC3', True),
        'COLOR_0': accessor('c', bytes(col), 4, 5121, n, 'VEC3', True)},
        'indices': accessor('i', idx, None, 5123, len(I), 'SCALAR', False, target=34963), 'material': coat}
    g['meshes'][node['mesh']] = {'name': name, 'primitives': [prim]}
    node['translation'] = c; node['scale'] = [e, e, e]; node.pop('rotation', None)

# 影の板は地面すれすれに置く(浮いていると、その下の足先が暗く透けて見える)
for n in g['nodes']:
    if n.get('name') == 'CatShade': n['translation'] = [0, 0.012, 0]

# 使わなくなった部品のデータを捨てて、ファイルを小さくする
used_acc = set()
for m in g['meshes']:
    for pr in m['primitives']:
        used_acc.update(pr['attributes'].values())
        if 'indices' in pr: used_acc.add(pr['indices'])
used_view = {g['accessors'][a]['bufferView'] for a in used_acc if 'bufferView' in g['accessors'][a]}
used_view |= {im['bufferView'] for im in g.get('images', []) if 'bufferView' in im}
old_bin = bytes(binc); binc = bytearray(); vmap = {}; new_views = []
for i, v in enumerate(g['bufferViews']):
    if i not in used_view: continue
    nv = dict(v); ext = nv.get('extensions', {}).get('EXT_meshopt_compression')
    if ext is not None:   # 圧縮されたデータは、圧縮されたまま移す(元にもどす前のデータは外部の空のバッファ)
        ext = dict(ext); data = old_bin[ext.get('byteOffset', 0):ext.get('byteOffset', 0) + ext['byteLength']]
        while len(binc) % 4: binc.append(0)
        ext['byteOffset'] = len(binc); binc.extend(data); nv['extensions'] = {'EXT_meshopt_compression': ext}
    else:
        data = old_bin[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']]
        while len(binc) % 4: binc.append(0)
        nv['byteOffset'] = len(binc); binc.extend(data)
    vmap[i] = len(new_views); new_views.append(nv)
g['bufferViews'] = new_views
amap = {}; new_acc = []
for i, a in enumerate(g['accessors']):
    if i not in used_acc: continue
    na = dict(a)
    if 'bufferView' in na: na['bufferView'] = vmap[na['bufferView']]
    amap[i] = len(new_acc); new_acc.append(na)
g['accessors'] = new_acc
for m in g['meshes']:
    for pr in m['primitives']:
        pr['attributes'] = {k: amap[v] for k, v in pr['attributes'].items()}
        if 'indices' in pr: pr['indices'] = amap[pr['indices']]
for im in g.get('images', []):
    if 'bufferView' in im: im['bufferView'] = vmap[im['bufferView']]
while len(binc) % 4: binc.append(0)
g['buffers'][BUF]['byteLength'] = len(binc)
js = json.dumps(g, separators=(',', ':')).encode()
while len(js) % 4: js += b' '
out = struct.pack('<III', 0x46546C67, 2, 12 + 8 + len(js) + 8 + len(binc)) + struct.pack('<II', len(js), 0x4E4F534A) + js + struct.pack('<II', len(binc), 0x004E4942) + bytes(binc)
open(SRC, 'wb').write(out)
print('ok', len(out), 'bytes')
