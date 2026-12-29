"""python3 tools/eigolabo-frequencies.py DIR
DIR contains train.conllu, dev.conllu, test.conllu from
https://github.com/UniversalDependencies/UD_English-EWT/tree/r2.17
(en_ewt-ud-*.conllu). No learner or lesson data are read.
"""
from collections import Counter, defaultdict
from pathlib import Path
import json,re,sys
src=Path(sys.argv[1])
counts=defaultdict(Counter)
pos={'VERB':'v','ADJ':'adj','NOUN':'n','ADV':'adv'}
total=0
for part in ('train','dev','test'):
    for block in (src/(part+'.conllu')).read_text().strip().split('\n\n'):
        children=defaultdict(list)
        words={}
        for line in block.splitlines():
            row=line.split('\t')
            if not row[0].isdigit():continue
            i,lemma,tag,features,parent,rel=int(row[0]),row[2].lower(),row[3],row[5],int(row[6]),row[7].split(':')[0]
            words[i]=(lemma,tag,features,rel)
            children[parent].append(i)
        if not words:continue
        total+=1
        for i,(lem,tag,_,_) in words.items():
            if tag not in pos or not re.fullmatch('[a-z]+',lem):continue
            key=pos[tag]+':'+lem
            obj=False
            for j in children[i]:
                if j<i:continue
                w,t,f,r=words[j]
                marks=[words[k][0] for k in children[j] if words[k][3] in ('case','mark') and k<j]
                choice=None
                if r in ('obj','iobj'):
                    choice='object' if r=='obj' else 'receiver'
                elif r in ('xcomp','acl','advcl','ccomp'):
                    if 'to' in marks:choice='purpose' if r=='advcl' else 'to'
                    elif 'VerbForm=Ger' in f or 'VerbForm=Part' in f and w.endswith('ing'):choice='ing'
                    elif r=='xcomp' and 'VerbForm=Inf' in f:choice='bare'
                    elif r=='ccomp':choice='clause'
                    elif r=='acl' and 'VerbForm=Fin' in f:choice='rel'
                    elif r=='advcl' and marks:choice='conj'
                elif r in ('obl','nmod') and marks and re.fullmatch('[a-z]+',marks[0]):
                    choice='+'+marks[0]
                elif r=='advmod' and t=='ADV':
                    choice='time' if w in ('today','later','now','yesterday','tomorrow','then','soon') else 'manner'
                if choice:
                    counts[key][choice]+=1
                    if obj:counts[key+'#'][choice]+=1
                if r in ('obj','iobj'):obj=True
assert total==16622
# Suppress singletons and weak lemma totals. Keep only the top six patterns.
data={k:{x:n for x,n in v.most_common(6) if n>=2} for k,v in sorted(counts.items()) if sum(v.values())>=5}
out=Path(__file__).resolve().parents[1]/'games/eigonou/src/picture/ewt.json'
out.write_text(json.dumps({'source':'https://github.com/UniversalDependencies/UD_English-EWT/tree/r2.17','credit':'UD English Web Treebank annotations © 2013-2021 The Board of Trustees of The Leland Stanford Junior University. Modified: counts by lemma and dependency, no texts.','license':'https://creativecommons.org/licenses/by-sa/4.0/','counts':{k:v for k,v in data.items() if v}},ensure_ascii=False,separators=(',',':'))+'\n')
