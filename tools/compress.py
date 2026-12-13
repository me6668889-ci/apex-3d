import json, os, subprocess, sys, time
meta=json.load(open('models_real/meta.json'))
lim=int(sys.argv[1]) if len(sys.argv)>1 else 12
t0=time.time(); done=0
for uid,m in meta.items():
    f=m.get('file')
    if not f or not os.path.exists(f): continue
    out='models_real_c/'+os.path.basename(f)
    if os.path.exists(out) and os.path.getsize(out)>1000: continue
    if time.time()-t0>92: break
    try:
        subprocess.run(['npx','--yes','@gltf-transform/cli','optimize',f,out,
                        '--compress','draco','--texture-compress','webp','--texture-size','1024'],
                       check=True,capture_output=True,timeout=60)
        m['cfile']=out; m['cmb']=round(os.path.getsize(out)/1e6,2)
        done+=1
        print(f"{m['cmb']:6.2f}MB  {m['name'][:40]}",flush=True)
    except Exception as e:
        print('ERR',f,str(e)[:60],flush=True)
json.dump(meta,open('models_real/meta.json','w'),indent=1,ensure_ascii=False)
print('compressed this run:',done,'total:',sum(1 for v in meta.values() if v.get('cfile')))
