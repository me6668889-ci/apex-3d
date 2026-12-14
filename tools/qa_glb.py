#!/usr/bin/env python3
"""Static quality gate for the car models: reads each GLB before it is ever loaded.

Rejects a model when:
  * any material is transparent (alphaMode BLEND/MASK or baseColor alpha < 0.99)
  * any mesh primitive sits far outside the main body box (detached / flying parts)
Reports mesh/material/triangle counts so thin assets can be compared.
"""
import json, os, struct, sys

def load_glb(path):
    with open(path, 'rb') as f:
        head = f.read(12)
        if head[:4] != b'glTF':
            return None
        ln = struct.unpack('<I', f.read(4))[0]
        f.read(4)  # chunk type
        return json.loads(f.read(ln))

def bbox_of(acc):
    if not acc or 'min' not in acc or 'max' not in acc:
        return None
    return acc['min'], acc['max']

def audit(path):
    g = load_glb(path)
    if not g:
        return {'err': 'not glb'}
    mats = g.get('materials', [])
    trans = []
    for m in mats:
        am = m.get('alphaMode', 'OPAQUE')
        a = ((m.get('pbrMetallicRoughness') or {}).get('baseColorFactor') or [1, 1, 1, 1])[3]
        if am in ('BLEND', 'MASK') or a < 0.99:
            trans.append(m.get('name') or '?')
    prims = []
    accs = g.get('accessors', [])
    for mi, mesh in enumerate(g.get('meshes', [])):
        for p in mesh.get('primitives', []):
            at = p.get('attributes', {})
            b = bbox_of(accs[at['POSITION']]) if 'POSITION' in at else None
            idx = p.get('indices')
            tri = (accs[idx]['count'] // 3) if idx is not None else 0
            if b:
                prims.append({'mesh': mesh.get('name') or ('m%d' % mi), 'min': b[0], 'max': b[1], 'tri': tri})
    if not prims:
        return {'err': 'no positions'}
    lo = [min(p['min'][i] for p in prims) for i in range(3)]
    hi = [max(p['max'][i] for p in prims) for i in range(3)]
    size = [hi[i] - lo[i] for i in range(3)]
    cen = [(hi[i] + lo[i]) / 2 for i in range(3)]
    span = max(size) or 1
    flying = []
    for p in prims:
        c = [(p['min'][i] + p['max'][i]) / 2 for i in range(3)]
        d = max(abs(c[i] - cen[i]) for i in range(3))
        if d > span * 0.75:
            flying.append(p['mesh'])
    tris = sum(p['tri'] for p in prims)
    return {'file': os.path.basename(path), 'meshes': len(g.get('meshes', [])), 'prims': len(prims),
            'mats': len(mats), 'trans': trans, 'flying': flying, 'tris': tris,
            'size': [round(x, 2) for x in size], 'bytes': os.path.getsize(path)}

if __name__ == '__main__':
    root = sys.argv[1] if len(sys.argv) > 1 else 'models_real_c'
    rows = [audit(os.path.join(root, f)) for f in sorted(os.listdir(root)) if f.endswith('.glb')]
    bad = [r for r in rows if r.get('err') or r.get('trans') or r.get('flying')]
    print("total %d  clean %d  rejected %d\n" % (len(rows), len(rows) - len(bad), len(bad)))
    for r in rows:
        if r.get('err'):
            print('ERR ', r['file'], r['err'])
            continue
        flag = ('TRANS ' if r['trans'] else '') + ('FLYING ' if r['flying'] else '')
        print("%-46s tris %7d mats %3d prims %3d %s" % (r['file'][:44], r['tris'], r['mats'], r['prims'], flag))
    json.dump(rows, open('/tmp/qa_glb.json', 'w'), indent=1)
