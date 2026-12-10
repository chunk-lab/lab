# 前の体のファイルにあった動き(animations)を、新しい体のファイルへ写す(骨の名前で対応させる。前もって1回だけ)
#   python3 tools/copy_anims.py 前の.glb 新しい.glb 出力.glb
import sys, json, struct
def rd(p):
    d = open(p, 'rb').read(); jl = struct.unpack('<I', d[12:16])[0]; J = json.loads(d[20:20 + jl]); o = 20 + jl; bl = struct.unpack('<I', d[o:o + 4])[0]
    return J, bytearray(d[o + 8:o + 8 + bl])
src, dst, out = sys.argv[1:4]
Js, Bs = rd(src); Jd, Bd = rd(dst)
name2d = {n.get('name'): i for i, n in enumerate(Jd['nodes'])}
anims = []
for a in Js.get('animations', []):
    chs, sms, smap = [], [], {}
    for ch in a['channels']:
        nm = Js['nodes'][ch['target']['node']].get('name')
        if nm not in name2d: continue
        si = ch['sampler']
        if si not in smap:
            s = a['samplers'][si]; new = {}
            for k in ('input', 'output'):
                ac = dict(Js['accessors'][s[k]]); bv = dict(Js['bufferViews'][ac['bufferView']])
                seg = Bs[bv.get('byteOffset', 0):bv.get('byteOffset', 0) + bv['byteLength']]
                while len(Bd) % 4: Bd.append(0)
                bv['byteOffset'] = len(Bd); bv['buffer'] = 0; bv.pop('target', None); Bd.extend(seg); Jd['bufferViews'].append(bv)
                ac['bufferView'] = len(Jd['bufferViews']) - 1; Jd['accessors'].append(ac); new[k] = len(Jd['accessors']) - 1
            sms.append({'input': new['input'], 'output': new['output'], 'interpolation': s.get('interpolation', 'LINEAR')}); smap[si] = len(sms) - 1
        chs.append({'sampler': smap[si], 'target': {'node': name2d[nm], 'path': ch['target']['path']}})
    anims.append({'name': a.get('name'), 'channels': chs, 'samplers': sms})
Jd['animations'] = anims
while len(Bd) % 4: Bd.append(0)
Jd['buffers'][0]['byteLength'] = len(Bd); js = json.dumps(Jd, separators=(',', ':')).encode()
while len(js) % 4: js += b' '
open(out, 'wb').write(struct.pack('<III', 0x46546C67, 2, 28 + len(js) + len(Bd)) + struct.pack('<I', len(js)) + b'JSON' + js + struct.pack('<I', len(Bd)) + b'BIN\0' + bytes(Bd))
print('写した動き', [(a['name'], len(a['channels'])) for a in anims])
