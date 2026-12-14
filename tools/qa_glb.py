#!/usr/bin/env python3
"""Static quality gate for the car models: reads each GLB before it is ever loaded.

Rejects a model when:
  * the BODY shell is transparent (alphaMode BLEND/MASK or baseColor alpha < 0.99).
    Glass, lights, lenses, screens, mirrors and emissive trim are expected to be
    transparent and are excluded by name, so they no longer fail a good model.
  * the file has no usable geometry (fewer than 3 primitives with positions).

Reports mesh/material/primitive/triangle counts and the model's real size so thin
or malformed assets can be compared before they enter the roster.
"""
import json, os, re, struct, sys

GLASS = re.compile(r'glass|window|windshield|windscreen|lens|light|lamp|bulb|headlight|taillight|'
                   r'screen|display|monitor|mirror|visor|emissive|gauge|dial|neon|chrome_glass', re.I)


def load_glb(path):
    with open(path, 'rb') as f:
        head = f.read(12)
        if head[:4] != b'glTF':
            return None
        ln = struct.unpack('<I', f.read(4))[0]
        f.read(4)
        return json.loads(f.read(ln))


def mat_name(m, i):
    return m.get('name') or ('mat%d' % i)


def audit(path):
    g = load_glb(path)
    if not g:
        return {'err': 'not glb'}
    mats = g.get('materials', [])
    body_trans, glass_trans = [], 0
    for i, m in enumerate(mats):
        am = m.get('alphaMode', 'OPAQUE')
        a = ((m.get('pbrMetallicRoughness') or {}).get('baseColorFactor') or [1, 1, 1, 1])[3]
        if am in ('BLEND', 'MASK') or a < 0.99:
            if GLASS.search(mat_name(m, i)):
                glass_trans += 1
            else:
                body_trans.append(mat_name(m, i))
    prims = []
    accs = g.get('accessors', [])
    for mi, mesh in enumerate(g.get('meshes', [])):
        for p in mesh.get('primitives', []):
            at = p.get('attributes', {})
            acc = accs[at['POSITION']] if 'POSITION' in at else None
            if not acc or 'min' not in acc:
                continue
            idx = p.get('indices')
            tri = (accs[idx]['count'] // 3) if idx is not None else 0
            prims.append({'mesh': mesh.get('name') or ('m%d' % mi), 'min': acc['min'], 'max': acc['max'], 'tri': tri})
    if len(prims) < 3:
        return {'file': os.path.basename(path), 'err': 'too few prims (%d)' % len(prims)}
    lo = [min(p['min'][i] for p in prims) for i in range(3)]
    hi = [max(p['max'][i] for p in prims) for i in range(3)]
    size = [hi[i] - lo[i] for i in range(3)]
    return {'file': os.path.basename(path), 'meshes': len(g.get('meshes', [])), 'prims': len(prims),
            'mats': len(mats), 'body_trans': body_trans, 'glass_trans': glass_trans,
            'tris': sum(p['tri'] for p in prims),
            'size': [round(x, 2) for x in size], 'bytes': os.path.getsize(path)}


if __name__ == '__main__':
    root = sys.argv[1] if len(sys.argv) > 1 else 'models_real_c'
    rows = [audit(os.path.join(root, f)) for f in sorted(os.listdir(root)) if f.endswith('.glb')]
    bad = [r for r in rows if r.get('err') or r.get('body_trans')]
    print("total %d  clean %d  rejected %d\n" % (len(rows), len(rows) - len(bad), len(bad)))
    for r in rows:
        if r.get('err'):
            print('ERR  %-44s %s' % (r['file'][:44], r['err']))
            continue
        flag = 'BODY-TRANS %s' % r['body_trans'] if r['body_trans'] else ''
        print('%-46s tris %7d mats %3d prims %3d glass %2d %s' % (r['file'][:46], r['tris'], r['mats'], r['prims'], r['glass_trans'], flag))
    json.dump(rows, open('/tmp/qa_glb.json', 'w'), indent=1)
