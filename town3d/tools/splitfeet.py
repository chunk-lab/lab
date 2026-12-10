# 足のくっつきを直す(面は消さない・前もって1回だけ): 左右の足の骨の両方に重みをもつ足元の点を、面ごとに「左足用」「右足用」に分ける
#   python3 tools/splitfeet.py 入力.glb 出力.glb      … 分けて書く(止まっている姿の点の位置は変えない)
#   python3 tools/splitfeet.py --check 体.glb ...      … 歩く動き(hana.glb の Standard Walk)を当てて、足元(高さ0.2まで)でのびる面の数を数える(0 ならよい)
#   python3 tools/splitfeet.py --apply 名前 ...         … 下の表の値で assets/models/名前.glb を直す
# 2026-12-02 にヒカリ3体で使った方法と同じ(しきい値: 高さ 0.2 まで・重み 0.01 より大きい)。
# スカート・すそにも両足の重みがあるので、体ごとに分ける範囲を表で決める(歩かせて、のびる面が足元0・ほかも増えない値を選んだ。2026-12-09)
#   ymax: この高さより下だけ / dmax: すね〜つま先の骨の線からこの距離まで(None は制限なし)
PRESET = {'baron': (0.2, 0.06), 'yuzu': (0.12, None, 0.2)}   # こはる先生・マルさんは 2026-12-10 の作り直しで足が分かれているので不要(--check で 0)   # 3つめ: 左右の靴の間の面も、この高さまで寄せる(2026-12-10 の作り直したゆず)
import sys, json, struct, numpy as np, os
LEGS = ('UpLeg', 'Leg', 'Foot', 'ToeBase', 'Toe_End')
NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}; DT = {5126: np.float32, 5125: np.uint32, 5123: np.uint16, 5121: np.uint8, 5122: np.int16, 5120: np.int8}
def rd(p):
    d = open(p, 'rb').read(); jl = struct.unpack('<I', d[12:16])[0]; J = json.loads(d[20:20 + jl]); o = 20 + jl; bl = struct.unpack('<I', d[o:o + 4])[0]
    return J, bytearray(d[o + 8:o + 8 + bl])
def acc(J, B, i):
    a = J['accessors'][i]; v = J['bufferViews'][a['bufferView']]; n = NC[a['type']]; dt = DT[a['componentType']]; sz = np.dtype(dt).itemsize
    off = v.get('byteOffset', 0) + a.get('byteOffset', 0); st = v.get('byteStride', 0) or n * sz
    raw = np.frombuffer(bytes(B[off:off + st * (a['count'] - 1) + n * sz]), np.uint8)
    out = np.lib.stride_tricks.as_strided(raw, (a['count'], n * sz), (st, 1)).copy().view(dt).reshape(a['count'], n)
    if a.get('normalized'): out = out.astype(np.float64) / np.iinfo(dt).max
    return out
def q2m(q):
    x, y, z, w = q; return np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)], [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)], [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]])
def local(n, rot=None):
    if 'matrix' in n and rot is None: return np.array(n['matrix']).reshape(4, 4).T
    if 'matrix' in n:
        M = np.array(n['matrix']).reshape(4, 4).T; t = M[:3, 3]; s = np.linalg.norm(M[:3, :3], axis=0)
    else: t = n.get('translation', [0, 0, 0]); s = n.get('scale', [1, 1, 1])
    M = np.eye(4); M[:3, :3] = q2m(rot if rot is not None else n.get('rotation', [0, 0, 0, 1])) @ np.diag(s); M[:3, 3] = t; return M
def posed(J, B, rots=None):   # rots: 骨の名前(':' なし) → 四元数。返り値: 皮膚の点(世界)・面・骨・重み・骨の名前
    N = J['nodes']; par = {c: i for i, n in enumerate(N) for c in n.get('children', [])}; W = {}
    def w(i):
        if i in W: return W[i]
        k = N[i].get('name', '').replace(':', ''); M = local(N[i], rots.get(k) if rots and k in rots else None)
        W[i] = w(par[i]) @ M if i in par else M; return W[i]
    sk = J['skins'][0]; IBM = acc(J, B, sk['inverseBindMatrices']).reshape(-1, 4, 4).transpose(0, 2, 1)
    Mj = np.array([w(j) @ IBM[k] for k, j in enumerate(sk['joints'])])
    pr = J['meshes'][0]['primitives'][0]; at = pr['attributes']; P = acc(J, B, at['POSITION']).astype(np.float64)
    Jn = acc(J, B, at['JOINTS_0']).astype(int); Wt = acc(J, B, at['WEIGHTS_0']).astype(np.float64)
    Ph = np.c_[P, np.ones(len(P))]; V = np.zeros((len(P), 4))
    for c in range(4): V += Wt[:, c:c + 1] * np.einsum('nij,nj->ni', Mj[Jn[:, c]], Ph)
    return V[:, :3], acc(J, B, pr['indices']).astype(np.int64).reshape(-1, 3), Jn, Wt, [N[j]['name'] for j in sk['joints']]
def walk_rots(t):   # hana.glb の Standard Walk の t 秒の骨の向き(全員の骨の立ち姿はそろっているので、そのまま当てられる)
    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); J, B = rd(root + '/assets/models/hana.glb')
    a = [x for x in J['animations'] if x['name'] == 'Standard Walk'][0]; out = {}
    for ch in a['channels']:
        if ch['target']['path'] != 'rotation': continue
        s = a['samplers'][ch['sampler']]; T = acc(J, B, s['input'])[:, 0]; Q = acc(J, B, s['output'])
        i = min(np.searchsorted(T, t), len(T) - 1); out[J['nodes'][ch['target']['node']]['name'].replace(':', '')] = Q[i]
    return out
def side_w(Jn, Wt, names):
    isleg = lambda s: np.array([n.startswith('mixamorig:' + s) and n.endswith(LEGS) for n in names])
    return (Wt * isleg('Left')[Jn]).sum(1), (Wt * isleg('Right')[Jn]).sum(1)
def check(p, ymax=0.2):
    J, B = rd(p); V0, I, Jn, Wt, names = posed(J, B); worst = np.zeros(len(I))
    e = lambda V: np.stack([np.linalg.norm(V[I[:, a]] - V[I[:, b]], axis=1) for a, b in ((0, 1), (1, 2), (2, 0))], 1).max(1)
    e0 = e(V0)
    for t in [0.1, 0.15, 0.2, 0.3, 0.45, 0.6, 0.75, 0.9]:
        V, *_ = posed(J, B, walk_rots(t)); worst = np.maximum(worst, e(V) - e0)
    low = V0[I][:, :, 1].max(1) < ymax; bad = int(((worst > 0.03) & low).sum())
    wl, wr = side_w(Jn, Wt, names); both = int(((wl > 0.01) & (wr > 0.01) & (V0[:, 1] < ymax)).sum())
    return bad, both, len(I), len(V0)
def near_shin(J, V):   # すね〜つま先の骨の線からの距離(スカートやすそは遠いので外れる)
    N = J['nodes']; par = {c: i for i, n in enumerate(N) for c in n.get('children', [])}; W = {}
    def w(i):
        if i not in W: W[i] = (w(par[i]) @ local(N[i])) if i in par else local(N[i])
        return W[i]
    pos = {N[i].get('name', ''): w(i)[:3, 3] for i in range(len(N))}; d = np.full(len(V), 9.0)
    for S in ('Left', 'Right'):
        ch = [pos.get('mixamorig:' + S + k) for k in ('Leg', 'Foot', 'ToeBase', 'Toe_End')]; ch = [c for c in ch if c is not None]
        for a, b in zip(ch, ch[1:]):
            ab = b - a; t = np.clip(((V - a) @ ab) / max(ab @ ab, 1e-12), 0, 1); d = np.minimum(d, np.linalg.norm(V - (a + t[:, None] * ab), axis=1))
    return d
def split(src, dst, ymax=0.2, th=0.01, dmax=None, bridge=False):
    J, B = rd(src); V, I, Jn, Wt, names = posed(J, B); idx = {n: i for i, n in enumerate(names)}
    pr = J['meshes'][0]['primitives'][0]; at = pr['attributes']
    wl, wr = side_w(Jn, Wt, names); both = (wl > th) & (wr > th) & (V[:, 1] < ymax)
    if dmax is not None: both &= near_shin(J, V) < dmax
    if bridge:   # 左足だけの点と右足だけの点を1枚の面でつないでいる所(左右の靴の間の面)も、面ごとにどちらかの足へ寄せる
        lowleg = lambda S: np.array([n.startswith('mixamorig:' + S) and n.endswith(('Leg', 'Foot', 'ToeBase', 'Toe_End')) and not n.endswith('UpLeg') for n in names])
        pL, pR = (Wt * lowleg('Left')[Jn]).sum(1) > 0.5, (Wt * lowleg('Right')[Jn]).sum(1) > 0.5; tb = (pL[I].any(1)) & (pR[I].any(1)) & (V[I][:, :, 1].max(1) < (bridge if bridge is not True else ymax))
        both[np.unique(I[tb])] = True
    tside = np.where((wl[I] - wr[I]).sum(1) >= 0, 'L', 'R')
    attrs = {k: acc(J, B, i) for k, i in at.items()}
    remap = {}
    for t in np.where(both[I].any(1))[0]:
        for c in range(3):
            vi = I[t, c]
            if both[vi]: remap.setdefault((vi, tside[t]), None)
    n0 = len(V); newrows = []
    for vi in np.where(both)[0]:
        for q, S in enumerate([S for S in 'LR' if (vi, S) in remap]):
            if q == 0: remap[(vi, S)] = vi
            else: remap[(vi, S)] = n0 + len(newrows); newrows.append(vi)
    Jw = attrs['JOINTS_0'].astype(np.int64); Ww = attrs['WEIGHTS_0'].astype(np.float64)
    if newrows:
        for k in attrs: attrs[k] = np.concatenate([attrs[k], attrs[k][newrows]])
        Jw = np.concatenate([Jw, Jw[newrows]]); Ww = np.concatenate([Ww, Ww[newrows]])
    def reweight(j, w, S):   # その側の足だけで引っぱる(反対の足の重みは、同じ側の同じ骨へ)
        O = 'Right' if S == 'L' else 'Left'; T = 'Left' if S == 'L' else 'Right'; j = j.copy(); w = w.copy()
        for k in range(4):
            n = names[j[k]]
            if w[k] > 0 and n.startswith('mixamorig:' + O) and n.endswith(LEGS):
                to = idx.get(n.replace(O, T, 1))
                if to is None: continue
                same = [q for q in range(4) if j[q] == to and q != k and w[q] > 0]
                if same: w[same[0]] += w[k]; w[k] = 0
                else: j[k] = to
        return j, w
    J0, W0, A0 = Jw.copy(), Ww.copy(), {k: v.copy() for k, v in attrs.items()}   # 付けなおす前の値
    for (vi, S), ni in remap.items(): Jw[ni], Ww[ni] = reweight(Jw[ni], Ww[ni], S)
    if bridge:   # 反対の足だけについていた点をこの足の面に使うときは、その点をこの足のいちばん近い点に重ねる(左右の靴の間の膜がつぶれて見えなくなる。面の数は同じ)
        for S, own, other in (('L', pL, pR), ('R', pR, pL)):
            cand = np.where(own & (V[:, 1] < bridge))[0]
            for (vi, S2), ni in remap.items():
                if S2 != S or not other[vi] or not len(cand): continue
                q = cand[np.argmin(np.linalg.norm(V[cand] - V[vi], axis=1))]
                for k in attrs: attrs[k][ni] = A0[k][q]
                Jw[ni], Ww[ni] = J0[q], W0[q]
    for t in np.where(both[I].any(1))[0]:
        for c in range(3):
            vi = I[t, c]
            if both[vi]: I[t, c] = remap[(vi, tside[t])]
    wdt = J['accessors'][at['WEIGHTS_0']]
    attrs['JOINTS_0'] = Jw.astype(DT[J['accessors'][at['JOINTS_0']]['componentType']])
    attrs['WEIGHTS_0'] = (np.round(Ww * np.iinfo(DT[wdt['componentType']]).max).astype(DT[wdt['componentType']]) if wdt.get('normalized') else Ww.astype(DT[wdt['componentType']]))
    def put(arr, ctype, typ, target, minmax=False, norm=False):
        while len(B) % 4: B.append(0)
        off = len(B); b = np.ascontiguousarray(arr).astype(DT[ctype]).tobytes(); B.extend(b)
        J['bufferViews'].append({'buffer': 0, 'byteOffset': off, 'byteLength': len(b), 'target': target})
        a = {'bufferView': len(J['bufferViews']) - 1, 'componentType': ctype, 'count': len(arr), 'type': typ}
        if norm: a['normalized'] = True
        if minmax: a['min'] = np.asarray(arr).min(0).tolist(); a['max'] = np.asarray(arr).max(0).tolist()
        J['accessors'].append(a); return len(J['accessors']) - 1
    for k, arr in attrs.items():
        old = J['accessors'][at[k]]; at[k] = put(arr, old['componentType'], old['type'], 34962, minmax=(k == 'POSITION'), norm=old.get('normalized', False))
    nv = len(attrs['POSITION']); ct = 5123 if nv < 65536 else 5125
    pr['indices'] = put(I.reshape(-1), ct, 'SCALAR', 34963)
    # 使っていない置き場を詰める
    used = sorted({a['bufferView'] for a in J['accessors'] if 'bufferView' in a} | {im['bufferView'] for im in J.get('images', []) if 'bufferView' in im})
    ref = set(); [ref.update(p['attributes'].values()) or ('indices' in p and ref.add(p['indices'])) for m in J['meshes'] for p in m['primitives']]
    for s in J.get('skins', []): ref.add(s['inverseBindMatrices'])
    for a in J.get('animations', []):
        for sm in a['samplers']: ref.add(sm['input']); ref.add(sm['output'])
    keep = sorted(ref); am = {o: n for n, o in enumerate(keep)}; J['accessors'] = [J['accessors'][i] for i in keep]
    for m in J['meshes']:
        for p in m['primitives']:
            p['attributes'] = {k: am[v] for k, v in p['attributes'].items()}
            if 'indices' in p: p['indices'] = am[p['indices']]
    for s in J.get('skins', []): s['inverseBindMatrices'] = am[s['inverseBindMatrices']]
    for a in J.get('animations', []):
        for sm in a['samplers']: sm['input'] = am[sm['input']]; sm['output'] = am[sm['output']]
    used = sorted({a['bufferView'] for a in J['accessors'] if 'bufferView' in a} | {im['bufferView'] for im in J.get('images', []) if 'bufferView' in im})
    NB = bytearray(); vm = {}
    for i in used:
        v = J['bufferViews'][i]; o = v.get('byteOffset', 0)
        while len(NB) % 4: NB.append(0)
        v = dict(v); seg = B[o:o + v['byteLength']]; v['byteOffset'] = len(NB); NB.extend(seg); vm[i] = len(vm); J['bufferViews'][i] = v
    J['bufferViews'] = [J['bufferViews'][i] for i in used]
    for a in J['accessors']:
        if 'bufferView' in a: a['bufferView'] = vm[a['bufferView']]
    for im in J.get('images', []):
        if 'bufferView' in im: im['bufferView'] = vm[im['bufferView']]
    while len(NB) % 4: NB.append(0)
    J['buffers'][0]['byteLength'] = len(NB); js = json.dumps(J, separators=(',', ':')).encode()
    while len(js) % 4: js += b' '
    open(dst, 'wb').write(struct.pack('<III', 0x46546C67, 2, 28 + len(js) + len(NB)) + struct.pack('<I', len(js)) + b'JSON' + js + struct.pack('<I', len(NB)) + b'BIN\0' + bytes(NB))
    # 確かめ: 止まっている姿の点の位置が変わっていない・面の数が同じ
    J2, B2 = rd(dst); V2, I2, *_ = posed(J2, B2)
    moved = np.abs(V2[:n0] - V).max(1) > 1e-5; d = float(np.abs(V2[:n0][~moved] - V[~moved]).max()); print('  膜をつぶした点', int(moved.sum())); print(os.path.basename(src), '分けた点', int(both.sum()), '増えた点', len(newrows), '面', len(I), '→', len(I2), '止まった姿のずれ', f'{d:.1e}')
    assert len(I2) == len(I) and d < 1e-5
if __name__ == '__main__':
    if sys.argv[1] == '--check':
        for p in sys.argv[2:]: print(os.path.basename(p), 'のびる面', *check(p)[:1], '両足に重みの点', check(p)[1])
    elif sys.argv[1] == '--apply':
        root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
        for n in sys.argv[2:]:
            p = f'{root}/assets/models/{n}.glb'; y, d, *b = PRESET[n]; split(p, p, ymax=y, dmax=d, bridge=(b[0] if b else False))
    else: split(sys.argv[1], sys.argv[2], dmax=float(sys.argv[3]) if len(sys.argv) > 3 else None)
