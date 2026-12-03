import fitz,re,json,warnings;warnings.filterwarnings('ignore')
exec(open('/tmp/parse_spm.py').read().split('out=[]')[0].split('L=open')[0])  # nothing
SECTIONS=set(open('/tmp/parse_spm.py').read().split('SECTIONS=[s.strip() for s in """')[1].split('"""')[0].split('|'))
d=fitz.open('/mnt/user-data/uploads/202c4e2e-SPM-Digital04.pdf')
seq=[]
for pn in range(14,len(d)):
    bl=[b for b in d[pn].get_text('blocks') if b[6]==0]
    W=d[pn].rect.width
    bl.sort(key=lambda b:(0 if b[0]<W/2-20 else 1, b[1]))
    for b in bl:
        t=re.sub(r'[ \t]+',' ',b[4]).strip()
        if t and not t.startswith('GO BACK') : seq.append((pn+1,t))
entries=[];sec=None;title=None;num=None
for pn,t in seq:
    first=t.split('\n')[0].strip()
    if first in SECTIONS and len(t)<60: sec=first; continue
    if 'Special political missions with global mandates' in first: sec='GLOBAL'; continue
    m=re.match(r'^(\d+) / (.+)',t,re.S)
    if m:
        num=int(m.group(1)); body=m.group(2)
        tt=body.split('Mandate start')[0]
        title=' '.join(tt.split())
        if 'Mandate start' not in t: continue
        t='Mandate start'+body.split('Mandate start',1)[1]
    if t.startswith('Mandate start') or '\nMandate start' in t:
        t=t[t.index('Mandate start'):]
        f={}
        # split by labels
        parts=re.split(r'(Mandate start|Mandate end|Mandating bod(?:y|ies)|Mandate decision|First [^:\n]{0,40}|Heads? of Mission|Head of Mission):',t)
        for k in range(1,len(parts)-1,2):
            f[parts[k].strip()]=' '.join(parts[k+1].split())
        entries.append(dict(page=pn,section=sec,n=num,title=title,**f))
json.dump(entries,open('/tmp/spm2.json','w'),ensure_ascii=False,indent=1)
print(len(entries))
for e in entries: print(e['page'],e['section'],'|',e['n'],(e['title'] or '')[:75],'|',e.get('Mandate start'),'→',e.get('Mandate end'),'|',(e.get('Mandate decision') or '')[:50])
