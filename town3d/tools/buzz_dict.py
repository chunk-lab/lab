"""python tools/buzz_dict.py english-wordnet-2026.xml.gz [path to shared data.js]
Source: https://en-word.net/static/english-wordnet-2026.xml.gz
Open English Wordnet community, CC BY 4.0. Select and reformat definitions.
"""
import gzip, json, re, sys, hashlib
from collections import defaultdict
from pathlib import Path
import xml.etree.ElementTree as ET

root = Path(__file__).resolve().parents[1]
source = Path(sys.argv[1])
assert hashlib.sha256(source.read_bytes()).hexdigest() == '4be64823834af267cb311995bcd46fca7a64f1c7d5b5f21c3fd747f78b861c5c'
shared = Path(sys.argv[2]) if len(sys.argv)>2 else root.parent/'series/core/dict/data.js'
rows = json.JSONDecoder().raw_decode(shared.read_text().split('window.__csDictLoad(')[1])[0]
entries = {}
for line in rows.splitlines():
    w, parts, *_ = line.split('\t')
    if re.fullmatch('[a-z]+', w) and parts:
        entries[w] = [s.split('=',1)[0] for s in parts.split(';')]
defs, senses, synonyms = {}, defaultdict(list), defaultdict(list)
pos = dict(n='n',v='v',a='adj',s='adj',r='adv')
with gzip.open(source) as f:
    for _, el in ET.iterparse(f):
        if el.tag == 'LexicalEntry':
            lemma = el.find('Lemma')
            w = lemma.get('writtenForm')
            p = pos.get(lemma.get('partOfSpeech'))
            if re.fullmatch('[a-z]{2,17}',w):
                for node in el.findall('Sense'):
                    key=node.get('synset')
                    synonyms[key].append(w)
                    if p in entries.get(w,[]): senses[w,p].append(key)
            el.clear()
        elif el.tag == 'Synset':
            defs[el.get('id')] = ' '.join((el.findtext('Definition') or '').split())
            el.clear()
banks=[[],[],[]]
for rank,(w,parts) in enumerate(entries.items()):
    if not 3<=len(w)<=15: continue
    lv=0 if rank<3000 else 1 if rank<7000 else 2
    for p in parts:
        for key in senses[w,p]:
            meaning=defs[key]
            if not 20<=len(meaning)<=88 or len(meaning.split())<5:continue
            if re.search(r'^\(|[<>;]|\b(?:sexually|genitals?|penis|vagina|sexual intercourse|vulgar|slur|offensive term)\b',meaning,re.I):continue
            if re.search(r'\b'+w+r'(?:s|es|ed|ing)?\b',meaning,re.I):continue
            banks[lv].append([w,p,meaning,sorted(set(synonyms[key])-{w})])
            break
        else:continue
        break
for lv,bank in enumerate(banks,1):
    dest=root/f'assets/gamebox/oewn26-{lv}.json'
    dest.write_text(json.dumps(bank,separators=(',',':'),ensure_ascii=False))
    print(lv,len(bank),dest.stat().st_size,bank[100])
