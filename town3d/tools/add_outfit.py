# 着がえ(浴衣・水着・これから増える服)を足す・そろえ直す道具。これ1回で、町で「その場の計算なし」に使える状態までそろえる
#   python3 tools/add_outfit.py                       … 今ある着がえ(assets/paid)を全部しらべて、そろっていない物だけそろえる
#   python3 tools/add_outfit.py paid:yk_mii mii_yk.glb [--sex m] [--from hana] [--dance]   … 新しい着がえを1つ足す
#   --dry をつけると、しらべるだけ(何も書かない)
# 順番(どこかで1つでもだめなら、そこで止まる。うまくいっている体・データは さわらない):
#   1) 骨の立ち姿を self_mio とそろえる(tools/unify_bones.py。すでにそろっている体は さわらない。見た目が変わらないことを数値で確かめてから書く)
#   2) 体の設定を src/world/glbchar.js の GLB_MODELS に1行足す(ここ以外に書かない)
#   3) 組み立て → 動きのデータ(src/world/motion_clips.json)を作り直す。今ある体・動きの数値が前と同じか比べる
#   4) 足元などの表(assets_gen/measure.json)を作り直す。今ある体の値が前と同じか比べる
#   5) 町を開いて、全員が表を使っていて、その場で測った体が0人か確かめる
import os, sys, json, subprocess, shutil
T = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); LAB = os.path.dirname(T)
args = [a for a in sys.argv[1:] if not a.startswith('--')]; DRY = '--dry' in sys.argv
def run(cmd, cwd=T, env=None, check=True):
    print('$', cmd); r = subprocess.run(cmd, shell=True, cwd=cwd, env={**os.environ, **(env or {})}, text=True, errors='replace', capture_output=True)
    out = (r.stdout or '') + (r.stderr or ''); print('\n'.join(out.strip().splitlines()[-25:]))
    if check and r.returncode: sys.exit('止めた: ' + cmd)
    return out
def stop(msg): sys.exit('止めた: ' + msg)
# 1) 骨をそろえる
files = [args[1]] if len(args) >= 2 else []
out = run('python3 tools/unify_bones.py --dry ' + ' '.join(files), env={'DIR': 'assets/paid'}, check=False)
bad = [l for l in out.splitlines() if ' NG' in l]
if bad and files: stop('骨をそろえられない: ' + bad[0])
if DRY: print('(--dry なので、ここまで)'); sys.exit(0)
if 'そろえる' in out and '--noalign' not in sys.argv: run('python3 tools/unify_bones.py ' + ' '.join(files), env={'DIR': 'assets/paid'}, check=False)
# 2) 体の設定
if len(args) >= 2:
    key, file = args[0], args[1]; g = open(T + '/src/world/glbchar.js').read()
    if f"'{key}':" in g: print('設定はもうある:', key)
    else:
        sex = " sex: 'm'," if '--sex' in sys.argv and sys.argv[sys.argv.index('--sex') + 1] == 'm' else ''
        af = sys.argv[sys.argv.index('--from') + 1] if '--from' in sys.argv else 'hana'
        line = f"  '{key}': {{ url: 'paid/{file}', rotY: 0,{sex} animFrom: '{af}'{', dance: ' + repr('paid/dance.json') if '--dance' in sys.argv else ''} }},\n"
        mark = "  // ---- 着がえ(浴衣・水着)。"
        i = g.index(mark); j = g.index('\n', i) + 1; g = g[:j] + line + g[j:]; open(T + '/src/world/glbchar.js', 'w').write(g); print('設定を足した:', line.strip())
# 3) 組み立て → 動きのデータ
def build():
    run('node build.mjs'); run('git checkout -- index.html', check=False); run('node build.mjs', cwd=LAB + '/series')
os.makedirs('/tmp/sm/genclips', exist_ok=True); os.makedirs('/tmp/sm', exist_ok=True)
if not os.path.exists('/tmp/sm/town'): os.symlink(LAB + '/series/dist/town', '/tmp/sm/town')
subprocess.Popen('cd /tmp/sm && python3 -m http.server 8110', shell=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
build()
mc = T + '/src/world/motion_clips.json'; old = json.load(open(mc)); shutil.copy(mc, '/tmp/motion_clips.before.json')
run('node tools/gen_clips/run.mjs')
new = json.load(open(mc))
def qd(a, b): return min(max(abs(x - y) for x, y in zip(a, b)), max(abs(x + y) for x, y in zip(a, b)))
for k, tr in old['rot'].items():
    for bn, e in tr.items():
        if not bn.startswith('mixamorig'): continue   # mixamo 以外の骨(前の Tripo の骨の体の分)は比べない
        f = new['rot'].get(k, {}).get(bn)
        if not f or len(f['v']) != len(e['v']) or max(qd(e['v'][i:i + 4], f['v'][i:i + 4]) for i in range(0, len(e['v']), 4)) > 1e-4:
            shutil.copy('/tmp/motion_clips.before.json', mc); stop(f'今ある動きの数値が変わった({k} {bn})。元にもどした')
for fl, hs in old['hips'].items():
    if fl in files: continue
    for k, h in hs.items():
        if new['hips'].get(fl, {}).get(k) != h and max(abs(x - y) for x, y in zip(h['v'], new['hips'][fl][k]['v'])) > 1e-4:
            shutil.copy('/tmp/motion_clips.before.json', mc); stop(f'今ある体の腰の高さが変わった({fl} {k})。元にもどした')
print('動きのデータ: 今ある数値は同じ')
# 4) 表
build(); ms = T + '/assets_gen/measure.json'; mold = json.load(open(ms)); shutil.copy(ms, '/tmp/measure.before.json')
run('node tools/gen_measure.mjs')
mnew = json.load(open(ms)); changed = []
for k, e in mold.items():
    if k not in mnew: changed.append(k); continue
    n = mnew[k]
    if e.get('mv') != n.get('mv'): continue   # 体のファイルが新しくなった(そろえ直した)ものは、値が変わってよい
    for kk in ('k', 'px', 'pz'):
        if abs(float(e.get(kk, 0)) - float(n.get(kk, 0))) > 1e-3: changed.append(k + ':' + kk)
    for a, v in (e.get('foot') or {}).items():
        if a in (n.get('foot') or {}) and abs(v - n['foot'][a]) > 2e-3: changed.append(k + ':foot.' + a)
if changed: shutil.copy('/tmp/measure.before.json', ms); stop('今ある体の表の値が変わった: ' + ', '.join(changed[:8]) + '。元にもどした')
print('表: 今ある体の値は同じ')
# 5) 町で「その場で測った体」が0人か
build(); out = run('node tools/check_live.mjs')
if 'live []' not in out: stop('その場で測った体がいる')
print('ぜんぶ OK')
