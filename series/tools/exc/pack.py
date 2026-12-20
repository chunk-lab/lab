# 例文の組み立て結果(run.py の r_*.json)を、アプリが読むデータ core/dict/exc/<頭文字>.js にする。
# 使い方: python3 pack.py <r_*.json のあるフォルダ> <出力フォルダ(core/dict/exc)>
# 中身は「見出し語 → {en, ja, w(この文の部品), c(組み立て済みの枠)}」。アプリは、さがした語の頭文字のファイルだけを読む。
# v は、この文で切りかえてよいもの(variants.js で全組み合わせを確かめた結果): s=変えてよい主語, t=変えてよい時制, n=否定にできる, q=疑問にできる。復習で使う。
#   python3 pack.py <r> <out> [variants の結果 json]
# 枠(c)は、初期値(newClause と同じ)の項目をはぶいて小さくしてある。読み込むときに初期値へ重ねるだけで元にもどる。
import json, glob, os, sys, collections
DEF = {'type': 'normal', 'tense': 'pres', 'imp': 'do', 'dts': 'oo'}
def cmp(c):
    o = {}
    for k, v in c.items():
        if v is None or v is False: continue
        if k in DEF and v == DEF[k]: continue
        if k == 'subs':
            if not v: continue
            v = {sk: (dict(sv, c=cmp(sv['c'])) if isinstance(sv, dict) and isinstance(sv.get('c'), dict) else sv) for sk, sv in v.items()}
        o[k] = v
    return o
src, out = sys.argv[1], sys.argv[2]
by = collections.defaultdict(dict); n = 0
VX = json.load(open(sys.argv[3]))['vx'] if len(sys.argv) > 3 else {}
for f in sorted(glob.glob(os.path.join(src, 'r_W*.json'))):
    for r in json.load(open(f, encoding='utf8')):
        if not r.get('ok'): sys.exit('NG: ' + r['h'])
        w = [{k: v for k, v in i.items() if k != 'custom'} for i in r['items']]
        h = r['h'].lower(); by[h[0] if h[0].isalpha() else '_'][h] = {'en': r['en'], 'ja': r['ja'], 'w': w, 'c': cmp(r['c'])}; n += 1
        x = VX.get(r['h'])
        if x: by[h[0] if h[0].isalpha() else '_'][h]['v'] = {k: (1 if v is True else v) for k, v in x.items() if v}
for k in sorted(by):
    s = json.dumps(by[k], ensure_ascii=False, separators=(',', ':'))
    open(os.path.join(out, k + '.js'), 'w', encoding='utf8').write('window.__csExc=Object.assign(window.__csExc||{},' + s + ');\n')
# 単語集の並び(段階ごとの見出し語の順)。英ラボの「ことば」の一覧はこれだけを読む
idx = collections.OrderedDict(); seen = set()
for f in sorted(glob.glob(os.path.join(src, 'r_W*.json'))):
    st = os.path.basename(f)[2:4]   # W1 / W2 / W3
    for r in json.load(open(f, encoding='utf8')):
        h = r['h'].lower()
        if h in seen: continue
        seen.add(h); idx.setdefault(st, []).append(h)
open(os.path.join(out, 'index.js'), 'w', encoding='utf8').write('window.__csExcIdx=' + json.dumps(list(idx.values()), ensure_ascii=False, separators=(',', ':')) + ';\n')
print(n, 'words,', len(by), 'files', [len(v) for v in idx.values()])
