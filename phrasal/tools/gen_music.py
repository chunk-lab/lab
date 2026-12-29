# もらった曲を、ゲーム用に小さくする。くり返しの つなぎ目を前もって作り、どこからどこまで くり返すかの表も書く
#  python3 tools/gen_music.py 元の曲のフォルダ → assets/{day,chase,sneak,night,sunset,title}.mp3 と src/songs.js
import subprocess,sys,os,re,json,numpy as np
U=sys.argv[1]+'/'; R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'); SR=48000
# 名前: (元の曲, [(くり返しの頭, 長さ)…], 音の大きさ LUFS)。night は、はじめの静かな所を くり返し、合図で先へ進む
SONG={'day':('Snack_Time',[(15.256,37.477)],-16.5),'chase':('The_Great_Paper_Chase',[(8.58,41.645)],-16.5),'sneak':('Tiptoe_Through_the_Maze_1',[(8.591,31.997)],-17),'night':('From_Shadow_to_Dawn',[(4.772,10.008),(36.897,39.996)],-16.5),'sunset':('Nostalgic_Sunset',[(23.754,25.414)],-17),'title':('Island_of_Laughter',[(14.733,24.996)],-16.5)}
XF=int(.08*SR); s=lambda v:int(round(v*SR)); T={}
def mix(a,b):  # a から b へ、なめらかに
    k=np.linspace(0,np.pi/2,len(a))[:,None]; return a*np.cos(k)+b*np.sin(k)
for n,(f,L,db) in SONG.items():
    p=[x for x in os.listdir(U) if f in x][0]; x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',U+p,'-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32).reshape(-1,2).copy()
    I=float(re.findall(r'I:\s+(-[\d.]+) LUFS',subprocess.run(['ffmpeg','-hide_banner','-nostats','-i',U+p,'-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr)[-1])
    out=[];pos=0;tab=[]
    for j,(a,l) in enumerate(L):
        a=s(a);b=a+s(l); m=x.mean(1); w=s(.25); A=m[a-w:a+w]; best=max(range(-s(.03),s(.03),6),key=lambda d:float(np.dot(A,m[b+d-w:b+d+w])/(np.linalg.norm(m[b+d-w:b+d+w])+1e-6))); b+=best
        r=float(np.dot(A,m[b-w:b+w])/np.linalg.norm(A)/np.linalg.norm(m[b-w:b+w])); base=sum(len(q) for q in out)-pos   # base: 書き出した位置 - 元の位置
        out.append(np.vstack([x[pos:b-XF],mix(x[b-XF:b],x[a-XF:a])])); mg=s(.06)
        if j<len(L)-1: out.append(np.vstack([x[a:a+mg],mix(x[a+mg:a+mg+XF],x[b+mg:b+mg+XF])])); pos=b+mg+XF
        else: out.append(x[a:a+s(.14)])
        tab.append([round((a+base)/SR+.04,4),round((b+base)/SR+.04,4)]); print(n,'くり返し %.2f〜%.2f 秒'%tuple(tab[-1]),'つなぎの近さ %.2f'%r,'ずらし %dms'%(best*1000/SR))
    y=np.vstack(out)*10**((db-I)/20); pk=np.abs(y).max(); y*=min(1,.97/pk); q='/tmp/mus_%s.f32'%n; y.astype(np.float32).tofile(q); o=R+'/assets/%s.mp3'%n
    subprocess.check_call(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(SR),'-ac','2','-i',q,'-ar','32000','-c:a','libmp3lame','-b:a','64k','-joint_stereo','1',o]); T[n]=tab; print('   %.1f秒 %dKB'%(len(y)/SR,os.path.getsize(o)//1024),'もと %dKB'%(os.path.getsize(U+p)//1024))
open(R+'/src/songs.js','w').write('// 自動(tools/gen_music.py)。曲の くり返す所(秒)\nexport default '+json.dumps(T)+';\n')
