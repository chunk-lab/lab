# PDF「前置詞コアイメージ」の線画を、そのまま共通データにする（形は変えない。0.1単位に丸めるだけ）
# 使い方: python3 -I series/tools/coreimg.py series/data/coreimg/preposition-core.pdf series/core/coreimg_data.js
import re,sys,subprocess,json,tempfile,os
pdf,out=sys.argv[1:3];K=1/1.5278
ROW={1:[(195,308),(430,520),(685,785),(932,1032)],2:[(195,310),(452,548),(668,768)],3:[(195,310),(450,545),(668,770)],4:[(210,300),(388,478),(624,698),(858,920),(1068,1112)]}
W={1:[['on','off','in'],['at','by','beside'],['above','below','over'],['under','within']],2:[['for','to','toward'],['from','away','beyond'],['up','down','against']],3:[['into','out','through'],['across','along','about'],['around']],4:[['between','among','as'],['with','of','without'],['besides','aside from','apart from'],['until','during','since'],['after','before']]}
T='''on|接触|進行中・バス・日付・曜日
off|完全に離れている|
in|立体的な空間の中|車・〜後・月・年・季節
at|点|時刻(6時、12時など)
by|近く・そば・直前|直前まで・強調・手段・方法・〜までには(それ以前ならいつでも)
beside|そばにいる|
above|位置関係で上|
below|位置関係で下|
over|上から全体を覆う|出来事を乗り越える・半分・支配・一通り・出来事→結果
under|下に及ぶ範囲|支配・影響
within|ある範囲の中|
for|ある方向へ広がる|目的・目標・交換・期間の間ずっと
to|行き着く先(到達点)|
toward|ただの方向|
from|起点から離れる|起点に焦点
away|特定の物・場所・人から離れる|不在・減少
beyond|境界線を越える|
up|上昇|不足を補う・完全に・接近
down|下降|完全に・消失・停止
against|向かい合う力|止まっているものでもよい
into|中に入り込む|扉の向こうの別世界・変化
out|中から外へ出る|出現・強調・最後まで(完全に)・逸脱・中断
through|入る→通過する→抜ける|トンネル(入口は含まない)・過程・経験・終了・克服・完全に
across|端から端まで横切る|交差・幅
along|平行に沿って進む|一緒・仲が良い
about|〜の周辺|
around|周辺をぐるっと回る|円・時計・角を曲がる
between|両側が明確なものの間|
among|ごちゃごちゃしたものの間|
as|イコール|
with|一緒にいる|〜に対して・一方通行・対立
of|全体と一部分のつながり|所有・分離(一部がつながる)・同じ材質
without|一緒にいない|
besides|プラス・加える|
aside from|起点からサイドに離す|
apart from|起点から一部分が離れる|
until|基準となる時点までずっと|
during|途中のどこか|
since|起点からずっと続く|原因・キッカケ
after|後ろから追いかける|
before|今を基準に過去を見る|'''
T={l.split('|')[0]:l.split('|')[1:] for l in T.split('\n')}
hx=lambda c:'#'+''.join('%02x'%round(float(v)*2.55) for v in re.findall(r'([\d.]+)%',c))
res={}
for pg in ROW:
    tmp=tempfile.mktemp('.svg');subprocess.run(['pdftocairo','-svg','-f',str(pg),'-l',str(pg),pdf,tmp],check=True);s=open(tmp).read();s=s[s.rindex('</defs>')+7:]
    cells={}
    for m in re.finditer(r'<path ([^>]*)/>',s):
        a=dict(re.findall(r'([\w-]+)="([^"]*)"',m[1]));M=[float(v) for v in re.findall(r'[-\d.]+',a.get('transform','matrix(1,0,0,1,0,0)'))]
        tk=re.findall(r'[MLCZ]|-?[\d.]+',a['d']);pts=[];cur=None;seq=[];nums=[]
        for t in tk:
            if t in 'MLCZ':seq.append([t,[]])
            else:seq[-1][1].append(float(t))
        while seq and seq[-1][0]=='M':seq.pop()
        for c in seq:
            v=c[1];c[1]=[(M[0]*v[i]+M[2]*v[i+1]+M[4],M[1]*v[i]+M[3]*v[i+1]+M[5]) for i in range(0,len(v),2)];pts+=c[1]
        if not pts:continue
        X=[p[0] for p in pts];Y=[p[1] for p in pts];cx,cy=(min(X)+max(X))/2,(min(Y)+max(Y))/2
        if max(X)-min(X)>300:continue
        col=0 if cx<208 else 1 if cx<388 else 2
        for r,(y0,y1) in enumerate(ROW[pg]):
            if y0*K<=cy<=y1*K:cells.setdefault((r,col),[]).append((a,seq,min(X),min(Y),max(X),max(Y)))
    for (r,c),L in cells.items():
        w=W[pg][r][c];ox=(min(l[2] for l in L)+max(l[4] for l in L))/2-70;oy=(min(l[3] for l in L)+max(l[5] for l in L))/2-39;o=''
        for a,seq,*_ in L:
            d=''.join(k+' '.join('%g %g'%(round(x-ox,1),round(y-oy,1)) for x,y in p) for k,p in seq)
            f=a.get('fill','none');st=a.get('stroke');q='' if f=='none' else ' fill="%s"'%hx(f)+(' fill-opacity="%s"'%a['fill-opacity'] if a.get('fill-opacity','1')!='1' else '')
            if st:q+=' stroke="%s" stroke-width="%s"'%(hx(st),a['stroke-width'])+(' stroke-opacity="%s"'%a['stroke-opacity'] if a['stroke-opacity']!='1' else '')+(' stroke-dasharray="%s"'%a['stroke-dasharray'] if 'stroke-dasharray' in a else '')+(' stroke-linecap="round"' if a.get('stroke-linecap')=='round' else '')+(' stroke-linejoin="round"' if a.get('stroke-linejoin')=='round' else '')
            o+=f'<path d="{d}"{q}/>'
        assert w not in res;res[w]=o
        bw=max(l[4] for l in L)-min(l[2] for l in L);bh=max(l[5] for l in L)-min(l[3] for l in L);assert bw<=139 and bh<=77,(w,bw,bh)
assert set(res)==set(T),set(T)^set(res)
# ユーザーの希望でPDFから形を変えた語。off: PDFは真上に離れる形で up と同じに見えるため、板の上から山なりにはみ出す形にした(2026-12-28)
_P='<path d="%s" stroke="#247dcc" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round"/>'
CHANGED={'off':'<path d="M13.8 51.6L87 51.6C88 51.6 88.8 52.4 88.8 53.4L88.8 60.6C88.8 61.6 88 62.4 87 62.4L13.8 62.4C12.8 62.4 12 61.6 12 60.6L12 53.4C12 52.4 12.8 51.6 13.8 51.6Z" fill="#edf0f2" stroke="#69737c" stroke-width="1.35" stroke-linejoin="round"/>'
 '<path d="M59.2 43.6C59.2 47.6 56 50.8 52 50.8C48 50.8 44.8 47.6 44.8 43.6C44.8 39.6 48 36.4 52 36.4C56 36.4 59.2 39.6 59.2 43.6Z" stroke="#69737c" stroke-width="1.35" stroke-dasharray="3.6 3.6"/>'
 +_P%'M54 33C64 5 92 2 109 33'+_P%'M103.6 30L109 33L109.3 26.8'+
 '<path d="M124.7 49.5C124.7 53.5 121.5 56.7 117.5 56.7C113.5 56.7 110.3 53.5 110.3 49.5C110.3 45.5 113.5 42.3 117.5 42.3C121.5 42.3 124.7 45.5 124.7 49.5Z" fill="#247dcc" stroke="#247dcc" stroke-width="1.35"/>'}
res.update(CHANGED)
js='''/* 前置詞・副詞のコアイメージ 41語（自動で作ったデータ。手で直さない）
   元: ユーザーの「前置詞コアイメージ.pdf」。作り直し: python3 -I series/tools/coreimg.py series/data/coreimg/preposition-core.pdf series/core/coreimg_data.js
   青 = 注目するもの・動き、灰色 = 基準になるもの・範囲。[絵(viewBox 0 0 140 78), コア, 広がる意味] */
export const COREIMG = {
'''+''.join(f"  {json.dumps(w)}: [{json.dumps(res[w])}, {json.dumps(T[w][0],ensure_ascii=False)}, {json.dumps(T[w][1],ensure_ascii=False)}],\n" for w in T)+'};\n'
open(out,'w',encoding='utf8').write(js);print(len(res),'語',len(js)//1024,'KB')
