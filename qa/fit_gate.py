#!/usr/bin/env python3
"""Release gate. Independently check the rendered body from a matching screenshot pair."""
import argparse
import hashlib
import io
import json
import os
import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]

REQUIRED = ['G30,950,560,en','R34,950,560,en','G30,1440,900,en','G30,360,740,ar','R34,390,844,en']
RECORDS = ROOT / '.git' / 'apex-fit-proof'


def proof_id(spec):
    name = spec.split(',')[0].casefold()
    manifest = json.loads((ROOT/'models.json').read_text())
    files = ['index.html','models.json','data.js','mech.js','i18n.js','anchors.json','sw.js','qa/fit_gate.py']
    match = next((m for m in manifest if name==m['id'].casefold()),None) or next((m for m in manifest if name in m['name'].casefold()),None)
    if match: files.append(match['file'])
    for group in ('fonts','vendor','models_parts'):
        files += [str(f.relative_to(ROOT)) for f in sorted((ROOT/group).rglob('*')) if f.is_file()]
    d = hashlib.sha256(spec.encode())
    for rel in files:
        d.update(rel.encode());d.update(hashlib.sha256((ROOT/rel).read_bytes()).digest())
    return d.hexdigest()


def pixel_box(front, empty):
    a = np.asarray(Image.open(io.BytesIO(front)).convert('RGB'), dtype=np.int16)
    b = np.asarray(Image.open(io.BytesIO(empty)).convert('RGB'), dtype=np.int16)
    ys, xs = np.where(np.abs(a-b).sum(axis=2) > 18)
    if len(xs) < 100:
        raise AssertionError('body mask is empty')
    return [int(xs.min()), int(ys.min()), int(xs.max()+1), int(ys.max()+1)]


def checks(box, state, vp):
    l, t, r, b = box
    w, h = r-l, b-t
    f = state['fit']
    if not f or 'free' not in f:
        return ['fit produced no bounds']
    a = f['free']
    gaps = [l-a['x0'], t-a['y0'], a['x1']-r, a['y1']-b]
    limitw = min(.92*(a['x1']-a['x0']), a['x1']-a['x0']-24)
    limith = min(.92*(a['y1']-a['y0']), a['y1']-a['y0']-24)
    occupancy = max(w/limitw, h/limith) if min(limitw,limith) > 0 else float('inf')
    fw, fh = f['right']-f['left'], f['bottom']-f['top']
    errors = []
    if min(gaps) < 12 or l <= 0 or t <= 0 or r >= vp[0] or b >= vp[1]:
        errors.append(f'12 px inset violated: gaps={gaps}')
    if not .95 <= occupancy <= 1.05:
        errors.append(f'drawn limiting dimension outside ±5%: occupancy={occupancy:.3f}')
    if max(abs(fw/w-1),abs(fh/h-1)) > .05 or max(
        abs(l-f['left'])/w,abs(r-f['right'])/w,abs(t-f['top'])/h,abs(b-f['bottom'])/h) > .05:
        errors.append(f'fit vs screenshot differs by over 5%: fit={fw}x{fh}, pixels={w}x{h}')
    errors.extend(f'UI overlap: {x}' for x in state['overlap'])
    return errors


def new_page(browser, base, w, h, lang, audit_dpr):
    ctx = browser.new_context(viewport={'width':w,'height':h}, device_scale_factor=audit_dpr or 1,
                          is_mobile=w<600, has_touch=w<600, service_workers='block')
    page = ctx.new_page()
    page.on('pageerror',lambda e: print(str(e),file=sys.stderr,flush=True))
    page.on('console',lambda m: print(m.text,file=sys.stderr,flush=True) if m.text.startswith('Vehicle fit gate') else None)
    page.add_init_script(f"sessionStorage.setItem('apex.splash','1'); localStorage.setItem('apex.lang',{json.dumps(lang)});")
    page.add_init_script('''(()=>{
      const raf=window.requestAnimationFrame.bind(window);
      window.requestAnimationFrame=cb=>{
        if(cb.name!=='tick')return raf(cb);
        if(window.__qaFreeze){window.__qaTick=cb;return 0;}
        return setTimeout(()=>raf(cb),700);
      };
    })()''')
    if audit_dpr: page.add_init_script('window.__qaFreeze=true')
    page.goto(base, wait_until='domcontentloaded')
    page.wait_for_function('Boolean(window.ELG?.closeStart)',polling=250,timeout=55_000)
    page.evaluate('window.ELG.closeStart()')
    page.wait_for_function('window.APP?.current && document.getElementById("load").hidden', timeout=90_000)
    return ctx,page

def run(page, spec, out, release):
    model,w,h,lang=spec
    page.evaluate('''async needle=>{
      const app=window.APP;
      const m=app.MODELS3D.find(x=>x.id===needle) || app.MODELS3D.find(x=>x.name.toLowerCase().includes(needle.toLowerCase()));
      if(!m) throw Error('Model missing: '+needle);
      if(app.current.entry.id!==m.id) await app.loadModel(m);
    }''',model)
    page.wait_for_function('document.getElementById("load").hidden',timeout=90_000)
    if release:
        page.wait_for_function('window.__PIXEL_GATE?.entry === window.APP.current.entry.id && ["pass","fail"].includes(window.__PIXEL_GATE.status) && performance.now()-window.__PIXEL_GATE.at>750',timeout=90_000)
    print(f'{spec} ready for independent capture',file=sys.stderr,flush=True)
    page.evaluate('''()=>{
      const {current:c,renderer:r}=window.APP;
      window.__qaFreeze=true;window.__APEX_SWING=0;c.root.rotation.y=c.baseY;if(c.parts)c.parts.rotation.y=0;
      window.__qaState={root:c.root.visible,parts:c.parts?.visible,shadow:c.shadow?.visible,
        auto:r.shadowMap.autoUpdate,needs:r.shadowMap.needsUpdate,surfaces:[]};
      window.APP.scene.traverse(o=>{if(o.material?.isShadowMaterial && o.visible){o.visible=false;window.__qaState.surfaces.push(o);}});
      r.shadowMap.autoUpdate=false;r.shadowMap.needsUpdate=false;
      if(c.shadow)c.shadow.visible=false;
      const style=document.createElement('style');style.id='qa-hide-ui';
      style.textContent='body > :not(#app),body > :not(#app) *{visibility:hidden !important;transition:none !important;animation:none !important}';document.head.append(style);
      r.render(window.APP.scene,window.APP.camera);
    }''')
    page.evaluate('()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))')
    front=page.screenshot(timeout=40_000,scale='css')
    page.evaluate('''()=>{const {current:c,renderer,scene,camera}=window.APP;
      c.root.visible=false;if(c.parts)c.parts.visible=false;renderer.render(scene,camera);
    }''')
    page.evaluate('()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))')
    blank=page.screenshot(timeout=40_000,scale='css')
    page.evaluate('''()=>{
      const {current:c,renderer:r}=window.APP, s=window.__qaState;
      c.root.visible=s.root;if(c.parts)c.parts.visible=s.parts;if(c.shadow)c.shadow.visible=s.shadow;
      r.shadowMap.autoUpdate=s.auto;r.shadowMap.needsUpdate=s.needs;
      for(const o of s.surfaces)o.visible=true;
      document.getElementById('qa-hide-ui').remove();
      if(window.__qaTick)window.__qaTick();else r.render(window.APP.scene,window.APP.camera);
    }''')
    state = page.evaluate('''(box)=>{
      const r=id=>{const e=document.getElementById(id), p=e?.getBoundingClientRect();
        return p?.width && getComputedStyle(e).display!=='none' ? [p.left,p.top,p.right,p.bottom] : null;};
      const hit=(a,b)=>a&&b&&a[0]<b[2]&&a[2]>b[0]&&a[1]<b[3]&&a[3]>b[1];
      const overlap=['hud','dock','rail','credit','sitefoot'].filter(id=>hit(box,r(id)));
      for(const f of ['credit','sitefoot']) for(const u of ['hud','dock'])
        if(hit(r(f),r(u)))overlap.push(f+'/'+u);
      const cr=r('credit'),sf=r('sitefoot');
      if(hit(cr,sf))overlap.push('credit/sitefoot');
      if(cr && cr[3]>innerHeight-8)overlap.push('credit/bottom');
      const hud=r('hud');
      if(sf && hud){
        const dx=Math.max(0,sf[0]-hud[2],hud[0]-sf[2]),dy=Math.max(0,sf[1]-hud[3],hud[1]-sf[3]);
        if(Math.max(dx,dy)<16)overlap.push('brand / stats gap under 16 px');
      }
      if(innerWidth<600){
        const sp=r('spinBtn'), menu=r('menuBtn');
        if(!sp||sp[2]-sp[0]<44||sp[3]-sp[1]<44||!menu)overlap.push('mobile controls under 44 px');
        for(const tile of document.querySelectorAll('.hud .hrow .g')){
          const b=tile.getBoundingClientRect();if(b.left<12||b.right>innerWidth-12)overlap.push('mobile stat cut off');
        }
      }
      if(sf && (document.getElementById('sitefoot').scrollWidth>sf[2]-sf[0]+1))overlap.push('brand overflow');
      const {current,camera}=window.APP;
      return {id:current.entry.id,name:current.entry.name,kind:current.entry.kind,fit:window.__FITRECT, gate:window.__PIXEL_GATE, rotY:current.root.rotation.y,
        dist:camera.position.distanceTo(window.APP.controls.target),view:camera.view,direction:camera.getWorldDirection(new window.APP.THREE.Vector3()).toArray(),overlap};
    }''', (box := pixel_box(front,blank)))
    shot = out/f'{model.replace(" ","-")}-{w}x{h}-{lang}-rotY{state["rotY"]:.3f}.png'
    errors = checks(box,state,(w,h))
    if release and state.get('gate',{}).get('status')!='pass': errors.append('runtime fit gate did not pass')
    data = dict(model=model, viewport=[w,h], language=lang, box=box, errors=errors, screenshot=str(shot), **state)
    print(json.dumps(data),flush=True)
    (out/(shot.stem+'.json')).write_text(json.dumps(data,indent=2))
    if page.locator('#start').evaluate("e=>!e.classList.contains('gone')"):
        raise AssertionError('catalog overlay covers the validation screenshot')
    page.screenshot(path=shot,timeout=45_000,animations='disabled',scale='css')
    page.evaluate('delete window.__APEX_SWING')
    return not errors



def main():
    p=argparse.ArgumentParser()
    p.add_argument('--case', action='append', help='model,width,height,lang')
    p.add_argument('--url')
    p.add_argument('--out',default='/tmp/apex-fit-gate')
    p.add_argument('--audit-dpr',type=float,help='Preview audit at a lower rendering resolution; not a release proof')
    p.add_argument('--batch',action='store_true',help='Reuse the scene across a slice of models with the same viewport and language')
    p.add_argument('--verify-records',action='store_true',help='Require every release case on the current source')
    p.add_argument('--legacy',action='store_true',help='Audit old build without waiting for the runtime gate')
    a=p.parse_args()
    if a.verify_records:
        missing=[spec for spec in REQUIRED if not (RECORDS/proof_id(spec)).is_file()]
        if missing:
            for spec in missing: print(f'Gate missing for this build: python3 qa/fit_gate.py --case {spec!r}',file=sys.stderr)
            return 1
        print('Fit gate passed for the exact candidate sources.')
        return 0
    out=Path(a.out);out.mkdir(parents=True,exist_ok=True)
    cases=[]
    for v in a.case or REQUIRED:
        m,w,h,lang=v.split(',');cases.append((m,int(w),int(h),lang))
    local_proof=not a.url and not a.legacy and not a.audit_dpr
    labels=[f'{m},{w},{h},{lang}' for m,w,h,lang in cases]
    proof=[proof_id(v) for v in labels] if local_proof else []
    if local_proof:
        RECORDS.mkdir(exist_ok=True)
        for digest in proof: (RECORDS/digest).unlink(missing_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        portfile=Path(tmp)/'port'
        proc=None
        if not a.url:
            proc=subprocess.Popen([sys.executable,'-c',
                'import http.server,pathlib,sys; s=http.server.ThreadingHTTPServer(("127.0.0.1",0),http.server.SimpleHTTPRequestHandler);pathlib.Path(sys.argv[1]).write_text(str(s.server_port));s.serve_forever()',str(portfile)],cwd=ROOT,stdout=subprocess.PIPE,stderr=open(out/'server.log','w'))
            import time
            for _ in range(100):
                if portfile.exists(): break
                time.sleep(.05)
            a.url='http://127.0.0.1:'+portfile.read_text()+'/index.html'
        try:
            with sync_playwright() as p:
                b=p.chromium.launch(executable_path=os.environ.get('CHROME','/usr/bin/google-chrome'),args=['--enable-unsafe-swiftshader'])
                results=[]
                ctx,page,layout=None,None,None
                for i,c in enumerate(cases):
                    try:
                        if page is None or layout!=c[1:] or not a.batch:
                            if ctx: ctx.close()
                            ctx,page=new_page(b,a.url,*c[1:],a.audit_dpr);layout=c[1:]
                        passed=run(page,c,out,not a.legacy)
                        if passed and local_proof:
                            if proof[i]!=proof_id(labels[i]): raise AssertionError('Source changed during the gate')
                            (RECORDS/proof[i]).write_text(labels[i]+'\n')
                        results.append(passed)
                    except Exception as e:
                        print(f'FAIL {c}: {e}',file=sys.stderr);results.append(False)
                        if ctx: ctx.close()
                        ctx,page=None,None
                if ctx:ctx.close()
                b.close()
                return 0 if all(results) else 1
        finally:
            if proc: proc.terminate();proc.wait()


if __name__=='__main__':
    raise SystemExit(main())
