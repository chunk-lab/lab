"""Index observed continuations, not a whitelist. Run on the private QA export
(JSON array of {key,en,parts:labParts.read().parts} after playExc/loadPlay).
Arguments: export.json core/dict output.js audit.json. The store gets only
lemma -> offsets in the original ordered headword index, never lesson text.
"""
from pathlib import Path
from collections import defaultdict,Counter
import re,sys,json
read=lambda file:Path(file).read_text(encoding='utf8')
def dump(obj):
    return json.dumps(obj,ensure_ascii=False,separators=(',',':'))
source,folder,out,report=sys.argv[1:]
folder=Path(folder)
entries=json.loads(read(source))
idx=json.loads(read(folder/'exc/index.js').split('__csExcIdx=')[1].strip().rstrip(';'))
heads={w:i for i,w in enumerate(sum(idx,[]))}
assert len(heads)==len(entries) and set(heads)==set(r['key'] for r in entries)
table=json.loads('['+read(folder/'data.js').split('__csDictLoad(')[1].rsplit(');',1)[0]+']')[0]
lex=defaultdict(dict)
for l in table.splitlines():
    if not l:continue
    base,senses,*extra=l.split('\t')
    for tag in senses.split(';'):
        pos=tag.split('=')[0]
        for surface in (extra or [''])[0].split(','):
            if surface:lex[surface].setdefault(pos,base)
        lex[base][pos]=base
for x in 'am are is was were been being'.split():lex[x]['v']='be'
for x in 'has had having'.split():lex[x]['v']='have'
for x,y in {'found':'find','wants':'want','needs':'need','went':'go','sat':'sit','saw':'see','felt':'feel','lay':'lie','kept':'keep','held':'hold','told':'tell','won':'win','made':'make','met':'meet','got':'get','took':'take','lost':'lose'}.items():lex[x]['v']=y
for w in list(lex):
    for tail in ['ies','es','s']:
        if w.endswith(tail):
            b=w[:-len(tail)]+('y' if tail=='ies' else '')
            if 'n' in lex[b] and w not in ('us','news','his','this','as','was','its','yes','bus','gas','series','species','tennis','maths','physics'):
                lex[w]['n']=b;break
prep=set('opposite minus plus about above across after against along among around as at before behind below beneath beside between beyond by despite down during except for from in inside into like near of off on onto outside over past since through throughout till to toward towards under underneath until up upon via with within without'.split())
multi='in front of|on top of|out of|because of|according to|instead of|next to|due to|thanks to|away from|up to|across from|such as|along with|in spite of|close to'.split('|')
adv=set('very really altogether unusually surprisingly completely partly slightly highly exactly always almost too so quite rather just often usually never sometimes still even only already more most also less pretty especially much'.split())
det=set('a an the some any enough this these that those my your his her its our their another every each many few other several much both all no one two three'.split())
personal=set('us me them her him you herself yourself themselves myself ourselves'.split())
times=set('monday tuesday wednesday thursday friday saturday sunday week year minute month hour day afternoon night time morning noon weekend seven nine eight six five evening today yesterday tomorrow summer spring winter autumn september january february march april may june july august october november december'.split())
def words(t):return re.findall("[a-z]+(?:['’][a-z]+)?|[0-9]+",t.lower())
def code(w,k):
    base=lex[w].get(k,w)
    if k=='v' and base==w and w not in {'need','sing','bring','feed','ring','shed','red','breed','sting','sling','swing','proceed','exceed','succeed','bleed','speed','read','run','rise'}:
        for tail in ['ies','es','s','ed','ing']:
            if w.endswith(tail):
                t=w[:-len(tail)]
                for b in ([t+'y'] if tail=='ies' else [t,t+'e',t[:-1]+'y' if t.endswith('i') else '',t[:-1] if t[-1:]==t[-2:-1] else '']):
                    if 'v' in lex[b]:return b
    return base
def split(p,nxt):
    """Keep a native part intact unless there is evidence of a sub-boundary.
    A noun anchor is the head of its group. Separate particles from prepositions."""
    role=p['role'];w=words(p['en']);r=[]
    def add(pos,kind,i,j,head=None):
        if i>=j:return
        r.append([pos,kind,' '.join(w[i:j]),head or code(w[j-1],pos)])
    def nominal(i,j,k='名詞'):
        if i>=j:return
        while i<j-1 and w[i] in det:i+=1
        while i<j-1 and w[i] in adv and 'adj' in lex[w[i+1]]:
            add('adv','程度',i,i+1);i+=1
        while i<j-1 and 'adj' in lex[w[i]] and w[i] not in {'school','team','home','city','family','summer','winter','spring','class','sports','business','work','school'}:
            add('adj','特徴',i,i+1);i+=1
        add('n',k,i,j)
    def rem(i,k):
        if i==len(w):return
        if w[i].endswith('ing') and (i+1<len(w) or 'v' in lex[w[i]]) and w[i] not in {'morning','evening','building','meeting','ring','something','nothing','anything','everything','spring','thing','clothing','ceiling','king','wing','shopping'}:
            add('v','進行・動名詞',i,i+1);i+=1
        nominal(i,len(w),k)
    if not w:return []
    # A handful of lessons carry an entire indirect question or relative
    # clause inside the object field. Do not count "why she is happy" as
    # a noun named "happy". Retain linked expressions as one boundary.
    if role in ('obj','subj'):
        question={'how','why','where','what','whether','whatever','when'}
        relative=next((a for a in range(1,len(w)-1) if w[a] in ('who','that','which') and w[a-1] not in prep),None)
        omitted=next((a for a in range(1,len(w)-1) if w[a] in ('you','we','i') and w[a+1] in ('eat','like','hear','breathe')),None)
        if w[0] in question or relative or omitted:
            start=relative or omitted or 0
            if start:nominal(0,start,'対象' if role=='obj' else '主役')
            if not omitted:
                add('','関係節' if relative and w[start-1] not in ('conclusion','realization') else '内容節',start,start+1)
                start+=1
            if start<len(w) and w[start]=='to':
                add('','to不定詞',start,start+1);start+=1
            verbset=set('work uses is are was were would can has will changed wanted needed damaged required kept came help helps feels tells spread eat like developed does share shared rob chooses affected grown harm learn saying works breathe hear want make'.split())
            if start<len(w) and w[start] in ('soft','old','late'):
                add('adj','状態',start,start+1);start+=1
            at=next((i for i in range(start,len(w)) if w[i] in verbset),start)
            if at>start:nominal(start,at,'主役')
            if at<len(w):
                if w[at] in ('would','can','has','will'):
                    add('','助動詞',at,at+1);at+=1
                if at>=len(w):return r
                be=code(w[at],'v')=='be'
                add('v','be' if be else '動詞',at,at+1);at+=1
                if at<len(w) and w[at] in ('never','always','often'):
                    add('adv','頻度',at,at+1);at+=1
                if at<len(w) and w[at] in ('made','saying','grown'):
                    add('v','進行・動名詞' if w[at]=='saying' else '受け身',at,at+1);at+=1;be=False
                if at<len(w):
                    if w[at] in ('in','over','about','at'):
                        add('prep','前置詞',at,at+1);rem(at+1,'基準')
                    elif w[at:]==['long','ago']:add('adv','時間',at,len(w))
                    else:r.extend(split({'en':' '.join(w[at:]),'role':'state' if be or w[at]=='soft' else 'obj','cl':p['cl']},nxt))
            return r
    if role in ('cj','if','that','to'):
        add('',{'cj':'接続','if':'内容節','that':'内容節','to':'目的のto' if p['cl']=='purpose' else 'to不定詞'}[role],0,len(w));return r
    if role in ('aux','qaux','wh','there'):
        if len(w)>1 and w[-1]=='to' and 'v' in lex[code(w[-2],'v')]:
            add('v','動詞',0,len(w)-1);add('','to不定詞',len(w)-1,len(w))
        elif w[0] in {'am','is','are','was','were'}:add('v','be',0,len(w),'be')
        else:add('','問い' if role=='wh' else '助動詞',0,len(w))
        return r
    if role=='tail':add('adv','句動詞',0,len(w));return r
    i=0
    if role=='verb':
        head=code(w[0],'v')
        add('v','be' if head=='be' else '進行・動名詞' if w[0].endswith('ing') else '原形' if p['cl']=='caus' else '動詞',0,1,head)
        i=1
        if i==len(w):return r
    if role in {'state','manner','place','time'}:
        while i<len(w)-1 and w[i] in adv:
            add('adv','程度',i,i+1);i+=1
    while i<len(w):
        j=i
        while j<len(w) and (w[j] not in prep or j==i==0 and role in {'obj','subj','thing','iobj'} and w[j]!='to'):j+=1
        if i<j:
            if role=='state' and (w[i] in {'a','an','the','my','your','our','its','his','their','her','one','two','five','twenty','fifty','friday'} or ' '.join(w[i:j]) in {'vegetable soup','good fortune','good friends'}):
                nominal(i,j,'名詞補語')
            elif role=='state' and w[i]=='what':
                add('','内容節',i,i+1);add('n','主役',i+1,i+2);add('v','動詞',i+2,j)
            elif role=='state':
                for x in range(i,j):
                    if w[x] in ('and','but','or'):add('','接続',x,x+1)
                    elif w[x]=='meeting' and x>i:
                        add('v','進行・動名詞',x,x+1);nominal(x+1,j,'対象');break
                    elif w[x]=='than':add('','比較',x,x+1)
                    elif w[x] in adv and x+1<j:add('adv','程度',x,x+1)
                    elif w[x]=='planned':add('v','動詞',x,x+1)
                    elif w[x] in ('here','there','away'):add('adv','場所',x,x+1)
                    else:add('adj','状態',x,x+1)
            elif role=='manner' and w[i] in ('a','an','the') and w[j-1] not in ('lot','little'):
                nominal(i,j,'名詞補語')
            elif role=='manner' and 'adj' in lex[w[i]] and 'adv' not in lex[w[i]]:
                add('adj','状態',i,j)
            elif role in ('freq','manner','lead','time','place','with'):
                if w[i]=='and':add('','接続',i,i+1);i+=1
                add('adv',{'freq':'頻度','lead':'文頭','time':'時間','place':'場所'}.get(role,'様子'),i,j)
            elif role=='verb' and i==1 and j==2 and w[i] not in det:
                if 'v' in lex[w[i]] and r[0][-1]=='help':add('v','原形',i,j)
                else:add('adv','句動詞',i,j)
            else:nominal(i,j,{'obj':'対象','iobj':'相手','subj':'主役','thing':'あるもの','than':'比較','state':'名詞補語'}.get(role,'名詞'))
        if j==len(w):break
        phrase=next((s for s in multi if w[j:j+len(s.split())]==s.split()),w[j])
        i=j+len(phrase.split())
        if phrase=='to' and i<len(w) and 'v' in lex[w[i]] and w[i] not in det and ('n' not in lex[w[i]] or w[i] in ('help','read','stay','keep','play','learn','make','see','get','meet','buy','find','take','go','visit','eat','give','watch','look','work','win','study','catch','shorten','plant','improve','reduce','forget','cook','blend','express')):
            add('','to不定詞',j,i);add('v','動詞',i,i+1);rem(i+1,'対象');break
        if i==len(w) and (nxt not in {'obj','iobj','thing'} or phrase in {'off','up','down','away','out'} and role=='verb'):
            add('adv','句動詞' if role=='verb' else '場所',j,i,phrase);break
        kind={'place':'場所','time':'時間','with':'同伴'}.get(role,'前置詞')
        add('prep',kind,j,i,phrase)
        if i<len(w):
            if w[i] in ('what','who','where','how','whether','why','when'):
                add('','内容節',i,i+1)
                k=i+1
                if k<len(w) and w[k]=='fast':add('adv','様子',k,k+1);k+=1
                nominal(k,len(w)-1,'主役');add('v','動詞',len(w)-1,len(w));break
            limit=next((x for x in range(i+1,len(w)-1) if w[x] in prep),len(w))
            kind='時点' if role=='time' or any(x.rstrip('s') in times for x in w[i:limit]) else '人' if w[i] in personal else '基準'
            if limit==len(w):rem(i,kind);break
            nominal(i,limit,kind);i=limit
    return r

dirs=['状態 特徴 程度 頻度','相手 比較 人','対象 動詞 原形 目的のto to不定詞 名詞 あるもの 名詞補語 基準 主役','内容節 関係節','進行・動名詞 様子 句動詞','場所 前置詞 同伴','時間 時点 受け身','接続 助動詞 文頭 問い','be 文末']
point={k:i for i,g in enumerate(dirs) for k in g.split()}
matches=defaultdict(set);audit=[];totals=Counter();branches=defaultdict(set);lexical=defaultdict(set)
def base36(n):return (base36(n//36) if n>=36 else '')+'0123456789abcdefghijklmnopqrstuvwxyz'[n%36]
records=0
for row in entries:
    cells=[];ps=row['parts']
    assert ''.join(words(row['en']))==''.join(words(' '.join(p['en'] for p in ps))),row['key']
    for i,p in enumerate(ps):
        nxt=ps[i+1]['role'] if i+1<len(ps) else None
        cells.extend(split(p,nxt))
    links=[]
    for j,(pos,kind,txt,head) in enumerate(cells):
        if not pos:continue
        following=cells[j+1] if j+1<len(cells) else ['','文末','∎','']
        role=following[1];direction=point[role]
        if role=='動詞' and following[-1]=='have' and kind=='主役':direction=6;role='have'
        if role=='接続' and following[2] not in ('and','but','or'):role=following[2]
        links.append([pos,head,txt,role,direction,following[2]])
        key=pos+':'+head
        totals[pos]+=1;records+=1
        if role!='文末':
            branches[key].add(role);lexical[key].add(following[2])
            matches[key].add(str(direction)+base36(heads[row['key']]).rjust(3,'0'))
    assert links
    audit.append([row['key'],row['en'],links])
print(len(audit),len({r[1] for r in audit}),sum(len(r['parts']) for r in entries),records,totals)
for p in totals:
    for c in [branches,lexical]:
        pool=Counter({k:len(v) for k,v in c.items() if k.startswith(p+':') and len(v)>8})
        print(p,len(pool),pool.most_common(5))
Path(out).write_text('window.__csEigoRoutes='+dump({k:''.join(sorted(v)) for k,v in matches.items()})+';\n')
Path(report).write_text(dump(audit))
