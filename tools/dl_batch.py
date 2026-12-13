import json, os, re, sys, time, urllib.request
TOKF='/home/sandbox/.vault/sketchfab-api-token-me6668889-gmail-com-45da53/password'
TOK=open(TOKF).read().strip()
picked=json.load(open('/tmp/picked.json'))
META='models_real/meta.json'
os.makedirs('models_real',exist_ok=True)
meta=json.load(open(META)) if os.path.exists(META) else {}
def slug(n):
    s=re.sub(r'[^a-z0-9]+','-',n.lower()).strip('-')
    return s[:48] or 'model'
todo=[p for p in picked if p['uid'] not in meta or 'file' not in meta[p['uid']]]
lim=int(sys.argv[1]) if len(sys.argv)>1 else 15
t0=time.time()
for p in todo[:lim]:
    if time.time()-t0>95: print('time budget, stopping'); break
    uid=p['uid']; f=f'models_real/{slug(p["name"])}-{uid[:6]}.glb'
    try:
        r=urllib.request.Request(f'https://api.sketchfab.com/v3/models/{uid}/download',
            headers={'Authorization':'Token '+TOK,'User-Agent':'Mozilla/5.0'})
        info=json.loads(urllib.request.urlopen(r,timeout=60).read())
        url=(info.get('glb') or {}).get('url')
        if not url:
            meta[uid]={**p,'error':'no glb'}; print('skip',uid,'no glb'); continue
        blob=urllib.request.urlopen(urllib.request.Request(url,headers={'User-Agent':'Mozilla/5.0'}),timeout=120).read()
        open(f,'wb').write(blob)
        meta[uid]={**p,'file':f,'mb':round(len(blob)/1e6,1)}
        print(f'ok {len(blob)/1e6:5.1f}MB {p["name"][:40]}',flush=True)
        time.sleep(3.5)
    except Exception as e:
        meta.pop(uid,None); print('ERR',uid,str(e)[:60],flush=True)
    json.dump(meta,open(META,'w'),indent=1,ensure_ascii=False)
json.dump(meta,open(META,'w'),indent=1,ensure_ascii=False)
print('done',len(meta),'of',len(picked))
