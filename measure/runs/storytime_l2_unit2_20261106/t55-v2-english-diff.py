import json,re,subprocess,collections
th=re.compile('[\u0e00-\u0e7f]')
def norm(s):
    s=s.replace('’',"'").replace('“','"').replace('”','"')
    return re.sub(r'\s+',' ',s).strip().lower()
r2=norm(th.sub(' ',open('/home/daniebo/.cache/p5-v2/r2.txt',encoding='utf8').read()))
# r2 hyphen-wrap repair: join "word- \nword"? keep simple
r2c=r2.replace('- ','-')
SKIP_KEYS={'audio','songUrl','readAlongUrl','voice','slowFile','wordClips','sentences','file','prompt','characters','caption','file','image','cover','kind','pictureWord','promptPicture','promptAction','line','startPoint'}
def walk(o,path,out):
    if isinstance(o,dict):
        for k,v in o.items():
            if k in ('th','approval','scripts','tags','song','review','block','benchmark','opening','focus','check') or k in SKIP_KEYS: continue
            walk(v,path+[k],out)
    elif isinstance(o,list):
        for i,v in enumerate(o): walk(v,path+[str(i)],out)
    elif isinstance(o,str):
        out.append((path,o))
def sents(t):
    t=re.sub(r'\s+',' ',t.strip())
    parts=re.findall(r'[^.!?]+[.!?]?',t)
    return [x.strip() for x in parts if re.search('[A-Za-z]',x)]
rows=[]
for w in range(9,17):
    f=f'content/storytime/l2/w{w:02d}.json'
    d=json.load(open(f,encoding='utf8'))
    out=[]
    for k in ('print','books','home'):
        if k in d: walk(d[k],[k],out)
    for path,s in out:
        if th.search(s) or not re.search('[A-Za-z]',s): continue
        for x in sents(s):
            rows.append((w,'.'.join(path),x))

def toks(t):
    return re.findall(r"[a-z0-9']+|/[a-z]+/",t.lower().replace('\u2019',"'"))
R=toks(th.sub(' ',open('/home/daniebo/.cache/p5-v2/r2.txt',encoding='utf8').read()))
Rs=' '+' '.join(R)+' '
def found(tk):
    return (' '+' '.join(tk)+' ') in Rs
def frame(tk):
    # one token replaced by a blank/other token in r2
    for i in range(len(tk)):
        pat=' '+' '.join(tk[:i])+(' ' if i else '')+'[a-z0-9\']+'+' '+' '.join(tk[i+1:])+' '
        pat=re.sub(r'\s+',' ',pat)
        if len(tk)>=3 and re.search(re.escape(pat).replace(re.escape("[a-z0-9']+"),"[a-z0-9']+"),Rs): return True
    return False
seen=set(); total=0; verb=0; fr=[]; other=[]
for w,p,x in rows:
    tk=toks(x)
    if not tk: continue
    key=(w,tuple(tk))
    if key in seen: continue
    seen.add(key); total+=1
    if found(tk): verb+=1; continue
    (fr if frame(tk) else other).append((w,p,x))
print('sentences',total,'verbatim',verb,'frame-filled',len(fr),'other',len(other))
import json
json.dump({'total':total,'verbatim':verb,'frame':fr,'other':other},open('/home/daniebo/.cache/p5-v2/m9-result.json','w'),ensure_ascii=False,indent=1)
for w,p,x in other: print(w,p,'|',x[:100])
