# もらった猫のモデル(Tripo の glb)を、町の猫の部品に変える道具。町では計算せず、ここで前もって決まったデータにする
#   python3 tools/import_cat.py 黒猫.glb  →  /tmp/cat_parts.json と /tmp/cat_pivots.json
#   そのあと:  git checkout -- assets/buildings/wildlife.glb && python3 tools/put_cat.py && node tools/pack_cat.mjs
# やること:
#   ・頭と胴を首の斜めの面で切る(つなぎめは重ねて、頭を動かしてもすき間が見えないように)
#   ・脚は左だけ使う(右はコードで左右反転)。歩きのポーズを前もってまっすぐ立てる(ひざから下だけ)
#   ・絵(テクスチャ)の色は毛色ごとの色データにする(黒・白・茶トラ)。目は新しく作って顔に置く
#   ・町の向き(+x が前・足元 y=0)に直す。動く支点は /tmp/cat_pivots.json に出す(ambient.js に書く数字)
import sys, json, io, math, struct
import numpy as np
from PIL import Image

SRC = sys.argv[1]
S = 0.70            # 町の猫の大きさに合わせる倍率
Z0 = 0.084          # 体の前後の真ん中(この値が町の x=0 になる)


def load(path):
    d = open(path, 'rb').read()
    jl = struct.unpack('<I', d[12:16])[0]; j = json.loads(d[20:20 + jl]); bin_ = d[20 + jl + 8:]
    def acc(i):
        a = j['accessors'][i]; bv = j['bufferViews'][a['bufferView']]
        ct = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}[a['type']]
        dt = {5126: '<f4', 5125: '<u4', 5123: '<u2', 5121: 'u1'}[a['componentType']]
        off = bv.get('byteOffset', 0) + a.get('byteOffset', 0)
        return np.frombuffer(bin_, dtype=dt, count=a['count'] * ct, offset=off).reshape(a['count'], ct)
    parts = []
    for n in j['nodes']:
        if 'mesh' not in n: continue
        p = j['meshes'][n['mesh']]['primitives'][0]; at = p['attributes']
        parts.append(dict(pos=acc(at['POSITION']).astype(np.float64), nor=acc(at['NORMAL']).astype(np.float64),
                          uv=acc(at['TEXCOORD_0']).astype(np.float64), idx=acc(p['indices']).reshape(-1, 3).astype(np.int64), mat=p['material']))
    imgs = []
    for im in j['images']:
        bv = j['bufferViews'][im['bufferView']]; o = bv.get('byteOffset', 0)
        imgs.append(np.asarray(Image.open(io.BytesIO(bin_[o:o + bv['byteLength']])).convert('RGB')).astype(int))
    texof = [j['textures'][m['pbrMetallicRoughness']['baseColorTexture']['index']]['source'] for m in j['materials']]
    return parts, imgs, texof


parts, imgs, texof = load(SRC)
X0 = (parts[0]['pos'][:, 0].min() + parts[0]['pos'][:, 0].max()) / 2   # 体の左右の真ん中


def sample(part_i):
    p = parts[part_i]; t = imgs[texof[part_i]]; H, W, _ = t.shape
    return t[np.clip((p["uv"][:, 1] * H).astype(int), 0, H - 1), np.clip((p['uv'][:, 0] * W).astype(int), 0, W - 1)]


def lin(hex_):
    c = np.array([(hex_ >> 16) & 255, (hex_ >> 8) & 255, hex_ & 255]) / 255.0
    return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)


COATS = {
    'Black': dict(fur=0x4f4a5e, belly=0x58536a, ear=0xc98593, stripe=None),
    'White': dict(fur=0xf1eee8, belly=0xf7f5f1, ear=0xf2b3bd, stripe=None),
    '': dict(fur=0xe2a066, belly=0xf5dfbd, ear=0xf0b0a8, stripe=0xb4672e),
}
WHISKER = 0xe6e4ea
NOSE = 0x3a2a2c


def to_old(P):   # もとのモデル(+z が前)→ 町の猫(+x が前・足元 y=0)
    return np.stack([S * (P[:, 2] - Z0), S * P[:, 1], -S * (P[:, 0] - X0)], 1)


def to_old_n(N):
    return np.stack([N[:, 2], N[:, 1], -N[:, 0]], 1)


def smooth_normals(P, idx):   # 同じ位置の頂点の法線を、面の向きの平均にそろえる(足首などの段差の影をなくす)
    key = np.round(P * 1e5).astype(np.int64); _, inv = np.unique(key, axis=0, return_inverse=True); inv = inv.ravel()
    fn = np.cross(P[idx[:, 1]] - P[idx[:, 0]], P[idx[:, 2]] - P[idx[:, 0]]); acc = np.zeros((inv.max() + 1, 3))
    for k in range(3): np.add.at(acc, inv[idx[:, k]], fn)
    n = acc[inv]; return n / (np.linalg.norm(n, axis=1)[:, None] + 1e-12)


def sub(P, N, C, idx, keep):   # 三角形の一部だけ取り出して、頂点を詰める
    sel = idx[keep]; u, inv = np.unique(sel.ravel(), return_inverse=True)
    return P[u], N[u], (C[u] if C is not None else None), inv.reshape(-1, 3), u


# ---- 胴体・頭(part_0) ----
p0 = parts[0]; P0, N0 = p0['pos'], p0['nor']
px0 = sample(0)
pink0 = (px0[:, 0] - px0[:, 1] > 30) & (px0[:, 0] > 110) & ~((px0[:, 0] > 150) & (px0[:, 1] > 100) & (px0[:, 2] < 110))
ex = [(X0 - 0.067, 0.552, 0.45), (X0 + 0.067, 0.552, 0.45)]
nearEye = np.zeros(len(P0), bool)
for e in ex: nearEye |= np.linalg.norm(P0 - np.array(e), axis=1) < 0.075
nose = (P0[:, 2] > 0.47) & (P0[:, 1] < 0.53) & (np.abs(P0[:, 0] - X0) < 0.035)
pink0 = (pink0 & ~nearEye & (P0[:, 1] > 0.6)) | (pink0 & nose)
NECK = dict(z=0.28, y=0.48, dz=0.59, dy=0.81)      # 首の面(これより前が頭)
HEADP = (X0, 0.39, 0.26)                            # 頭が動く支点(もとのモデルの座標)
dist = lambda z, y: (z - NECK['z']) * NECK['dz'] + (y - NECK['y']) * NECK['dy']
tc = P0[p0['idx']].mean(1); dd = dist(tc[:, 2], tc[:, 1])
OV_B, OV_H = 0.06, 0.04     # 首のつなぎめの重ね幅(胴側は前へ・頭側は後ろへ)

# ---- 脚(左だけ) ----
def leg_half(part_i, y_hip, y_knee):
    p = parts[part_i]; P, N, idx = p['pos'], p['nor'], p['idx']
    keep = (P[idx].mean(1)[:, 0] < X0) & (P[idx].mean(1)[:, 1] < y_hip + 0.075)   # 胴の中に入る上のほうは捨てる
    Pl, Nl, _, il, u = sub(P, N, None, idx, keep)
    Nl = smooth_normals(Pl, il)
    lo = (Pl[:, 1] > y_hip - 0.03) & (Pl[:, 1] < y_hip + 0.03)
    hip = np.array([Pl[lo, 0].mean(), y_hip, Pl[lo, 2].mean()])
    paw = Pl[Pl[:, 1] < 0.03]; pz = paw[:, 2].mean() - hip[2]; py = paw[:, 1].mean() - y_hip
    phi = math.atan(pz / py)                         # ひざから下をまっすぐ下へ向ける角度
    t = np.clip((y_hip - Pl[:, 1]) / (y_hip - y_knee), 0, 1); w = t * t * (3 - 2 * t)
    a = phi * w; c, s_ = np.cos(a), np.sin(a)
    dz, dy = Pl[:, 2] - hip[2], Pl[:, 1] - y_hip
    Pl = Pl.copy(); Pl[:, 2] = hip[2] + dz * c - dy * s_; Pl[:, 1] = y_hip + dz * s_ + dy * c
    nz, ny = Nl[:, 2], Nl[:, 1]; Nl = Nl.copy(); Nl[:, 2] = nz * c - ny * s_; Nl[:, 1] = nz * s_ + ny * c
    return Pl, Nl, il, hip, u

FORE = leg_half(2, 0.30, 0.16)
HIND = leg_half(1, 0.33, 0.19)

# ---- しっぽ(part_3) ----
p3 = parts[3]; Pt = p3['pos']; p3['nor'] = smooth_normals(Pt, p3['idx']); base = Pt[Pt[:, 2] > Pt[:, 2].max() - 0.04].mean(0)
TAILP = base

# ---- 色 ----
def stripes_fn(kind, P, N):
    if kind == 'body':
        band = np.clip(1 - np.abs(((P[:, 2] / 0.07) % 1) - 0.5) * 2 / 0.5, 0, 1)
        return 0.7 * np.clip(band * 1.6 - 0.2, 0, 1) * np.clip((N[:, 1] + 0.35) / 0.8, 0, 1) * np.clip((P[:, 1] - 0.24) / 0.1, 0, 1) * (P[:, 2] < 0.30)
    if kind == 'head':
        band = np.clip(1 - np.abs((((P[:, 0] - X0) / 0.034) % 1) - 0.5) * 2 / 0.4, 0, 1)
        return np.clip(band * 1.6 - 0.2, 0, 1) * np.clip((P[:, 1] - 0.64) / 0.05, 0, 1) * np.clip((N[:, 1] - 0.1) / 0.4, 0, 1) * (P[:, 2] > 0.3)
    if kind == 'leg':
        band = np.clip(1 - np.abs(((P[:, 1] / 0.075) % 1) - 0.5) * 2 / 0.45, 0, 1)
        return np.clip(band * 1.6 - 0.2, 0, 1) * np.clip((P[:, 1] - 0.05) / 0.05, 0, 1)
    if kind == 'tail':
        d = np.linalg.norm(P - TAILP, axis=1)
        band = np.clip(1 - np.abs(((d / 0.075) % 1) - 0.5) * 2 / 0.5, 0, 1)
        return np.clip(band * 1.6 - 0.2, 0, 1)


def coat_color(C, P, N, kind, pink=None):
    fur, belly, ear = lin(C['fur']), lin(C['belly']), lin(C['ear'])
    col = np.tile(fur, (len(P), 1))
    if kind in ('body', 'head'):
        kb = np.clip((0.36 - P[:, 1]) / 0.10, 0, 1) * np.clip((0.1 - N[:, 1]) / 0.6, 0, 1) * np.clip((0.36 - P[:, 2]) / 0.08, 0, 1)
        col = col + (belly - col) * kb[:, None] * 0.9
    if pink is not None: col[pink] = ear
    if C['stripe'] is not None:
        st = stripes_fn(kind, P, N)
        if st is not None: col = col + (lin(C['stripe']) - col) * st[:, None] * 0.92
    return col


# ---- 目: もとの目の位置を、顔の表面にそって作り直す ----
def eye_frames():
    out = []
    for sgn in (-1, 1):
        cx = X0 + sgn * 0.067; cy = 0.552
        m = (np.abs(P0[:, 0] - cx) < 0.02) & (np.abs(P0[:, 1] - cy) < 0.02) & (P0[:, 2] > 0.35)
        i = np.argmax(np.where(m, P0[:, 2], -9)); pt = P0[i]
        n = N0[m].mean(0); n /= np.linalg.norm(n)
        up = np.array([0, 1.0, 0]); up -= n * up.dot(n); up /= np.linalg.norm(up)
        rt = np.cross(up, n); out.append((pt, rt, up, n, sgn))
    return out


def ell(c, u, v, n, r, nu=22, nv=14):
    th = np.linspace(0, 2 * np.pi, nu, endpoint=False); ph = np.linspace(0, np.pi, nv)
    TH, PH = np.meshgrid(th, ph); x = np.cos(TH) * np.sin(PH); y = np.sin(TH) * np.sin(PH); z = np.cos(PH)
    pts = (c + np.outer(x.ravel() * r[0], u) + np.outer(y.ravel() * r[1], v) + np.outer(z.ravel() * r[2], n))
    nr = (np.outer(x.ravel() / r[0], u) + np.outer(y.ravel() / r[1], v) + np.outer(z.ravel() / r[2], n))
    nr /= np.linalg.norm(nr, axis=1)[:, None]
    ix = []
    for a in range(nv - 1):
        for b in range(nu):
            q = (a * nu + b, a * nu + (b + 1) % nu, (a + 1) * nu + b, (a + 1) * nu + (b + 1) % nu)
            ix += [(q[0], q[2], q[1]), (q[1], q[2], q[3])]
    return pts, nr, np.array(ix)


def tube(pts_, rad, ring=6):
    pts_ = np.array(pts_); k = len(pts_); P, N, I = [], [], []
    for i in range(k):
        t = pts_[min(i + 1, k - 1)] - pts_[max(i - 1, 0)]; t /= np.linalg.norm(t)
        a = np.cross(t, [0, 1, 0]); a = a / np.linalg.norm(a) if np.linalg.norm(a) > 1e-6 else np.array([1, 0, 0]); b = np.cross(t, a)
        for j in range(ring):
            th = 2 * np.pi * j / ring; d = a * np.cos(th) + b * np.sin(th); P.append(pts_[i] + d * rad * (0.6 if i in (0, k - 1) else 1)); N.append(d)
    for i in range(k - 1):
        for j in range(ring):
            q = (i * ring + j, i * ring + (j + 1) % ring, (i + 1) * ring + j, (i + 1) * ring + (j + 1) % ring); I += [(q[0], q[2], q[1]), (q[1], q[2], q[3])]
    return np.array(P), np.array(N), np.array(I)


def cat_(lst):   # [(P,N,C,I)...] を1つに
    Ps, Ns, Cs, Is, o = [], [], [], [], 0
    for P, N, C, I in lst:
        Ps.append(P); Ns.append(N); Cs.append(C); Is.append(I + o); o += len(P)
    return np.vstack(Ps), np.vstack(Ns), np.vstack(Cs), np.vstack(Is)


def build_eyes():
    lst = []
    for pt, rt, up, n, sgn in eye_frames():
        A, B = 0.034, 0.038; off = 0.0
        def layer(ra, rb, col_fn, h, mv=(0, 0)):
            c = pt + n * (0.004 + off + h) + rt * mv[0] + up * mv[1]
            P, N, I = ell(c, rt, up, n, (ra, rb, 0.004))
            C = np.array([col_fn(p) for p in P]); lst.append((P, N, C, I))
        layer(A * 1.12, B * 1.1, lambda p: lin(0x1b1a20), 0.0)
        layer(A * 1.0, B * 1.0, lambda p: lin(0xe0a23a) + (lin(0xf6dc78) - lin(0xe0a23a)) * np.clip((pt[1] + 0.02 - p[1]) / 0.05, 0, 1), 0.002)
        layer(A * 0.4, B * 0.62, lambda p: lin(0x0d0c10), 0.004)
        layer(A * 0.2, B * 0.2, lambda p: lin(0xffffff), 0.006, (A * 0.28 * sgn * 0 + A * 0.25, B * 0.35))
        layer(A * 0.1, B * 0.1, lambda p: lin(0xffffff), 0.006, (-A * 0.3, -B * 0.3))
    return cat_(lst)


def build_happy():
    lst = []
    for pt, rt, up, n, sgn in eye_frames():
        A, B = 0.036, 0.04; c = pt + n * 0.006
        pts = [c + rt * (-A * 0.95) + up * (-B * 0.3), c + rt * (-A * 0.45) + up * (B * 0.28), c + up * (B * 0.5), c + rt * (A * 0.45) + up * (B * 0.28), c + rt * (A * 0.95) + up * (-B * 0.3)]
        P, N, I = tube(pts, 0.0068); lst.append((P, N, np.tile(lin(0x1b1a20), (len(P), 1)), I))
    return cat_(lst)


# ---- 出力 ----
def pack(P, N, C, I, rel=(0, 0, 0)):
    Po = to_old(P) - np.array(rel); No = to_old_n(N)
    key = np.round(np.hstack([Po, No]) * 1e5).astype(np.int64); seen = {}; order = []; remap = np.zeros(len(P), int)
    for i, k in enumerate(map(tuple, key)):
        if k not in seen: seen[k] = len(order); order.append(i)
        remap[i] = seen[k]
    o = np.array(order); I2 = remap[I]
    ok = np.array([len(set(t)) == 3 for t in I2]); I2 = I2[ok]
    nrm = No[o] / (np.linalg.norm(No[o], axis=1)[:, None] + 1e-12)
    return dict(pos=[round(float(v), 5) for v in Po[o].ravel()], nor=[round(float(v), 4) for v in nrm.ravel()], col=[round(float(v), 4) for v in C[o].ravel()], idx=[int(v) for v in I2.ravel()])


out = {}
pivots = {}
head_old = to_old(np.array([HEADP]))[0]; tail_old = to_old(np.array([TAILP]))[0]
fore_old = to_old(np.array([FORE[3]]))[0]; hind_old = to_old(np.array([HIND[3]]))[0]
pivots.update(head=head_old.round(4).tolist(), tail=tail_old.round(4).tolist(), fore=fore_old.round(4).tolist(), hind=hind_old.round(4).tolist())

nh = np.array([len(P0)])
for pre, C in COATS.items():
    # 胴(首より後ろ)と頭(首より前)。つなぎめは重ねる
    keep_b = dd < OV_B; keep_h = (dd > -OV_H) & ((tc[:, 1] > 0.40) | (dd > 0.0))   # 胸の毛は頭についていかない
    colP0 = coat_color(C, P0, N0, 'body', pink0)
    Pb, Nb, Cb, Ib, _ = sub(P0, N0, colP0, p0['idx'], keep_b)
    Ph, Nh, Ch, Ih, _ = sub(P0, N0, coat_color(C, P0, N0, 'head', pink0), p0['idx'], keep_h)
    p1 = parts[1]; hk = p1['pos'][p1['idx']].mean(1)[:, 1] > 0.26      # 後ろ脚のももを、動かない複製として胴にも入れる(脚を振っても穴が見えない)
    Pk, Nk, _, Ik, _ = sub(p1['pos'], p1['nor'], None, p1['idx'], hk)
    fur_c = lin(C['fur']); core = lambda c, r: (lambda P, N, I: (P, N, np.tile(fur_c, (len(P), 1)), I))(*ell(np.array(c), np.array([1., 0, 0]), np.array([0, 1., 0]), np.array([0, 0, 1.]), r))
    Pb2, Nb2, Cb2, Ib2 = cat_([(Pb, Nb, Cb, Ib), (Pk, Nk, coat_color(C, Pk, Nk, 'body'), Ik), core((X0, 0.42, 0.29), (0.10, 0.09, 0.08))])   # 首の芯(すき間から向こうが見えないように)
    out[pre + 'CatBody'] = pack(Pb2, Nb2, Cb2, Ib2)
    out[pre + 'CatFace'] = pack(*cat_([(Ph, Nh, Ch, Ih), core((X0, 0.50, 0.36), (0.11, 0.09, 0.10))]))
    # ひげ・耳の内側など(part_4〜14)
    det = []
    for k in range(4, 15):
        p = parts[k]; col = np.tile(lin(C['ear']) if k in (4, 5) else lin(NOSE) if k == 6 else lin(WHISKER), (len(p['pos']), 1)); det.append((p['pos'], p['nor'], col, p['idx']))
    out[pre + 'CatDetails'] = pack(*cat_(det))
    # 脚(左だけ・付け根からの位置)。右はコードで左右反転
    for nm, (Pl, Nl, il, hip, u) in (('Fore', FORE), ('Hind', HIND)):
        hp = to_old(np.array([hip]))[0]
        out[pre + 'Cat' + nm] = pack(Pl, Nl, coat_color(C, Pl, Nl, 'leg'), il, hp)
    tp = to_old(np.array([TAILP]))[0]
    out[pre + 'CatTail'] = pack(Pt, p3['nor'], coat_color(C, Pt, p3['nor'], 'tail'), p3['idx'], tp)
    out[pre + 'CatHappy'] = pack(*build_happy())
out['CatEyes'] = pack(*build_eyes())

# 頭・しっぽは「顔の中の位置」で入れる(町のコードが 支点 を引いて戻す)ので、しっぽだけ支点からの位置
json.dump(out, open('/tmp/cat_parts.json', 'w'))
json.dump(pivots, open('/tmp/cat_pivots.json', 'w'))
print('pivots', pivots)
print({k: (len(v['pos']) // 3, len(v['idx']) // 3) for k, v in out.items() if k.startswith('Black') or k == 'CatEyes'})
