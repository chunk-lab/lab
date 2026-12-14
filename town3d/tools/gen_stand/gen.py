# 立ち姿の「最終の骨の数値」を1回だけ作る: python3 tools/gen_stand/gen.py  → src/world/stand_pose.json
#   values.json(ページ「立ち姿ちょうせい」で決めた、いまの立ち方からの差・度。m=男性用 w=女性用)を、
#   idle_q.json(元の立ち姿 Breathing Idle の0コマ目の骨の数値)に当てた結果を、骨ごとの最終の数値(クォータニオン)にして保存する。
#   町では、この最終の数値をそのまま入れるだけ(差を足したり、コマごとに加工したりしない)。
# 環境: three(r186)の置き場所を THREE_DIR で指定(既定 /tmp/pose/three)、モデルは assets/models/ の hana.glb・self_ren.glb
import json, os, sys, threading, http.server, socketserver, functools
from playwright.sync_api import sync_playwright
here = os.path.dirname(os.path.abspath(__file__)); root = os.path.abspath(os.path.join(here, '../..'))
THREE = os.environ.get('THREE_DIR', '/tmp/pose/three')
tmp = '/tmp/gen_stand_site'; os.makedirs(tmp, exist_ok=True)
for n, t in [('three', THREE), ('models', os.path.join(root, 'assets/models'))]:
    l = os.path.join(tmp, n)
    if os.path.islink(l): os.unlink(l)
    os.symlink(t, l)
import base64
tpl = open(os.path.join(here, 'tpl.html')).read()
models = {n: base64.b64encode(open(os.path.join(root, 'assets/models', f + '.glb'), 'rb').read()).decode() for n, f in [('hana', 'hana'), ('self_ren', 'self_ren')]}
page = tpl.replace('{{IDLE}}', open(os.path.join(here, 'idle_q.json')).read().strip()).replace('{{MODELS}}', json.dumps(models)).replace('{{IMPORTMAP}}', '<script type="importmap">{"imports":{"three":"/three/build/three.module.js"}}</script>').replace('{{ADDONS}}', '/three/examples/jsm/')
open(os.path.join(tmp, 'index.html'), 'w').write(page)
H = functools.partial(http.server.SimpleHTTPRequestHandler, directory=tmp); H.log_message = lambda *a, **k: None
srv = socketserver.TCPServer(('127.0.0.1', 8772), H); threading.Thread(target=srv.serve_forever, daemon=True).start()
V = json.load(open(os.path.join(here, 'values.json'))); out = {}
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get('CHROME', '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'), args=['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
    pg = b.new_page(viewport={'width': 430, 'height': 900}); pg.on('pageerror', lambda e: print('PAGEERR', e))
    pg.goto('http://127.0.0.1:8772/index.html'); pg.wait_for_function('window.__ready', timeout=90000)
    for key, model in [('m', 'self_ren'), ('w', 'hana')]:
        pg.evaluate('n => window.__pick(n)', model); pg.wait_for_timeout(1500)
        pg.evaluate('v => window.__setAll(v)', V[key]); out[key] = pg.evaluate('window.__final()')
    b.close()
srv.shutdown()
json.dump(out, open(os.path.join(root, 'src/world/stand_pose.json'), 'w'), separators=(',', ':'))
print('bones', {k: len(v) for k, v in out.items()}, os.path.getsize(os.path.join(root, 'src/world/stand_pose.json')), 'bytes')
