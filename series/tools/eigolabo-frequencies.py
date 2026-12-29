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
    file=src/(part+'.conllu')
    if not file.exists():file=src/('en_ewt-ud-'+part+'.conllu')
    for block in file.read_text().strip().split('\n\n'):
        children=defaultdict(list)
        words={};nextHead={}
        for line in block.splitlines():
            row=line.split('\t')
            if not row[0].isdigit():continue
            i,lemma,tag,features,parent,rel=int(row[0]),row[2].lower(),row[3],row[5],int(row[6]),row[7].split(':')[0]
            nextHead[i]=parent
            words[i]=(lemma,tag,features,rel)
            children[parent].append(i)
        if not words:continue
        total+=1
        for i,(lem,tag,_,_) in words.items():
            if not re.fullmatch('[a-z]+',lem):continue
            if tag=='ADP':
                head=words.get(nextHead[i])
                if head:
                    shape={'NOUN':'noun','PROPN':'noun','PRON':'pron','NUM':'time','VERB':'ing'}.get(head[1])
                    if shape and (shape!='ing' or 'VerbForm=Ger' in head[2]):counts['prep:'+lem][shape]+=1
                continue
            if tag not in pos:continue
            key=pos[tag]+':'+lem
            obj=False
            for j in children[i]:
                if j<i:continue
                w,t,f,r=words[j]
                marks=[words[k][0] for k in children[j] if words[k][3] in ('case','mark') and k<j]
                choice=None
                if r in ('obj','iobj'):
                    choice='object' if r=='obj' else 'receiver'
                elif r in ('xcomp','acl','advcl','ccomp','csubj'):
                    if 'to' in marks:choice='purpose' if r=='advcl' else 'to'
                    elif 'VerbForm=Ger' in f or 'VerbForm=Part' in f and 'Tense=Pres' in f:choice='ing'
                    elif r=='xcomp' and 'VerbForm=Inf' in f:choice='bare'
                    elif r in ('ccomp','csubj'):choice='clause'
                    elif r=='acl' and 'VerbForm=Fin' in f:choice='rel'
                    elif r=='advcl' and marks:choice='conj'
                elif r in ('obl','nmod') and marks and re.fullmatch('[a-z]+',marks[0]):
                    choice='+'+marks[0]
                elif r=='advmod' and t=='ADV':
                    choice='time' if w in ('today','later','now','yesterday','tomorrow','then','soon') else 'manner'
                if choice:
                    if tag=='ADJ' and any(words[k][0]=='it' and words[k][3] in ('nsubj','expl') for k in children[i]):
                        counts['it:'+lem][choice]+=1
                    counts[key][choice]+=1
                    if obj:counts[key+'#'][choice]+=1
                if r in ('obj','iobj'):obj=True
assert total==16622
# Suppress singletons and weak lemma totals. Keep only the top six patterns.
data={k:{x:n for x,n in v.most_common(6) if n>=2 or k.startswith(('it:','adj:')) and x in ('clause','to')} for k,v in sorted(counts.items()) if sum(v.values())>=4 or k.startswith(('it:','adj:'))}
out=Path(__file__).resolve().parents[1]/'games/eigonou/src/picture/ewt.json'
out.write_text(json.dumps({'source':'https://github.com/UniversalDependencies/UD_English-EWT/tree/r2.17','credit':'UD English Web Treebank annotations © 2013-2021 The Board of Trustees of The Leland Stanford Junior University. Modified: counts by lemma and dependency, no texts.','license':'https://creativecommons.org/licenses/by-sa/4.0/','counts':{k:v for k,v in data.items() if v}},ensure_ascii=False,separators=(',',':'))+'\n')
