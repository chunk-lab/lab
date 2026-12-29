# 使う字だけの書体を作る: python3 tools/gen_font.py (DelaGothicOne / M PLUS Rounded 1c。どちらも OFL)
import glob,subprocess,os
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'); t=set(''.join(open(f,encoding='utf8').read() for f in glob.glob(R+'/src/*.js')+glob.glob(R+'/src/*.html')))|set(map(chr,range(32,127)))
open('/tmp/chars.txt','w').write(''.join(sorted(c for c in t if c.isprintable())))
for a,b in (('dela','dela'),('mplus','maru')): subprocess.check_call(['pyftsubset','/tmp/%s.ttf'%a,'--text-file=/tmp/chars.txt','--flavor=woff2','--layout-features=kern,palt','--output-file=%s/assets/%s.woff2'%(R,b)]); print(b,os.path.getsize('%s/assets/%s.woff2'%(R,b))//1024,'KB')
