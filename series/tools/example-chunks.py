"""Rebuild the compact word boundaries after editing the four-column example dictionary."""
import json, re
from pathlib import Path

path = Path(__file__).resolve().parents[1] / 'core/dict/ex.js'
raw = path.read_text(encoding='utf8').splitlines()[0]
data = json.loads(raw.split('=',1)[1].strip().removesuffix(';'))
rows = [line.split('\t') for line in data.splitlines()]
verbs = {w for w,p,_,_ in rows if p=='v'}
verbs.update('am are is was were been be do does did made went ate got took gave put ran came saw wrote told felt left had has met sat found bought brought knew spent paid read spoke built sent kept won lost broke said held heard grew chose wore caught stood thought'.split())
adj = {w for w,p,_,_ in rows if p=='a'} | {'lost','japanese','english','twenty','hundred','thousand'}
for w in verbs.copy():
    verbs.update([w+'s', w+'es', w+'ed', w+'d', w+'ing', w.rstrip('e')+'ing'])
    if w.endswith('y'): verbs.update([w[:-1]+'ies', w[:-1]+'ied'])
determiners=set('a an the my your his her its our their this that these those some any another each every one two three many much more several few all no both such next last'.split())
pronouns=set('i he she we they it you me us them him who what which there everyone someone nobody'.split())
aux=set('will would should could may might can must shall cannot do does did have has had am are is was were'.split())
prep=set('at in on for with without by into near after before during from to across through of under over between around about along behind since until against beside outside inside towards toward throughout'.split())
joins=set('when if because and or but while although unless as than so where how why'.split())
times=set('today tomorrow yesterday tonight now soon later again too everyday here there'.split())

def chunks(head,en):
    words=en.split(' ')
    ws=[s.lower().strip('.,?!:;"') for s in words]
    n=len(ws)
    phrase=head.lower().split()
    edges=set(range(1,n))
    # Keep target expressions together, including inflected verbs where possible.
    locked=set()
    end=None
    if 1<len(phrase)<n:
        for i in range(n-len(phrase)+1):
            if ws[i:i+len(phrase)]==phrase or (ws[i+1:i+len(phrase)]==phrase[1:] and
                (ws[i].startswith(phrase[0][:3]) or phrase[0]=='be' and ws[i] in aux)):
                end=i+len(phrase)
                locked.update(range(i+1,i+len(phrase)))
                break
    for i in range(1,n):
        a,b=ws[i-1:i+1]
        if words[i-1][-1:] in (',',';',':'): continue
        if (a,b) in [('ice','cream'),('yesterday','afternoon'),('tomorrow','morning'),('last','night'),('so','easily'),('garden','soil')] or a.endswith(("'s","s'")):
            edges.discard(i)
        if (a in determiners and b not in aux|joins and not (a=='her' and b in prep|determiners)) or (
            a in adj and b not in aux|prep|determiners|joins|times|pronouns and b not in verbs) or (
            a in prep and b not in joins|prep) or (a in aux and (b=='not' or b in verbs and b not in pronouns|determiners)) or (
            a in ('not','never','always','often','usually','please') and b in verbs) or (
            b in ('up','out','off','away','back','down') and a in verbs):
            edges.discard(i)
    if end and end<n and phrase[-1] in prep and phrase[-1]!='of' and phrase[0]!='be':
        edges.add(end)
    edges-=locked
    # Limit oversized groups and preserve a minimum of two pieces.
    last=0
    for k in sorted(edges|{n}):
        while k-last>4:
            if k-last==5 and last+1 in edges and k-1 in locked: break
            last=next((j for j in range(last+3,last,-1) if j not in locked),last+4)
            edges.add(last)
        last=k
    if not edges: edges.add(next((j for j in range(1,n) if j not in locked),1))
    idx=sorted({0,n}|edges)
    parts=[' '.join(words[a:b]) for a,b in zip(idx,idx[1:])]
    assert len(parts)>=2 and all(parts) and ' '.join(parts)==en
    return ''.join(str(b-a) for a,b in zip(idx,idx[1:]))

codes=[]
for w,p,en,ja in rows:
    assert w and p and ja and not re.search(r'\[|\]|\||  |\b(\w+) \1\b',en,re.I), en
    codes.append(chunks(w,en))
path.write_text(raw+'\nwindow.__csExCuts = "'+','.join(codes)+'";\n',encoding='utf8')
print(len(rows),'examples verified')
