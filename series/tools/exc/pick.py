import json,sys,collections
rows=json.load(open('/tmp/eg/an/rows.json'))
f=sys.argv[1]  # 例: W1-01
src=open(f'/home/claude/lab/series/data/examples/{f}.txt',encoding='utf8').read().splitlines()
order=[];by=collections.defaultdict(list)
idx={(r['h'],r['en']):r for r in rows}
for l in src:
    p=[x.strip() for x in l.split(' | ')]
    if len(p)!=4: continue
    if p[0] not in by: order.append(p[0])
    by[p[0]].append(idx.get((p[0],p[2]),dict(h=p[0],ty=p[1],en=p[2],ja=p[3],tags=[])))
def score(r):
    t=set(r['tags'])-{'q-yn'}; return (len(t), 'q-yn' in r['tags'], len(r['en']))
out=[]
for h in order:
    b=sorted(by[h],key=score)[0]; out.append(b)
    print(f"{h}\t{b['ty']}\t{b['en']}")
json.dump(out,open(f'/tmp/eg/an/pick_{f}.json','w'),ensure_ascii=False)
