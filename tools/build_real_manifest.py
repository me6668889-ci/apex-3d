#!/usr/bin/env python3
"""Build models.json (real Sketchfab layer) from models_real/meta.json + compressed GLBs."""
import json, os, re, struct

META = 'models_real/meta.json'
OUT = 'models.json'

MOTO_BRANDS = {'Kawasaki', 'Ducati', 'Harley-Davidson'}
MOTO_WORDS = re.compile(r'motorbike|motorcycle|bike|ninja|panigale|harley|sportster|yzf|super bike|superbike', re.I)

# name-pattern -> (hp, tq, weight, len, shape, price)
SPEC = [
    (r'bmw m3 e30', (192, 230, 1200, 4.36, 'coupe', 42000)),
    (r'bmw m4 csl|bmw m4csl', (550, 650, 1625, 4.80, 'coupe', 140000)),
    (r'bmw m4', (425, 550, 1572, 4.67, 'coupe', 78000)),
    (r'bmw e34', (190, 250, 1450, 4.72, 'saloon', 38000)),
    (r'ferrari f40', (471, 577, 1369, 4.36, 'super', 320000)),
    (r'sf90', (1030, 804, 1560, 4.85, 'super', 480000)),
    (r'488', (710, 770, 1385, 4.61, 'super', 280000)),
    (r'centenario', (770, 690, 1520, 4.92, 'super', 400000)),
    (r'911 carrera', (443, 530, 1565, 4.52, 'sports', 120000)),
    (r'911 \(930\)|930', (260, 343, 1140, 4.29, 'sports', 76000)),
    (r'gt3 rs', (518, 465, 1450, 4.57, 'sports', 220000)),
    (r'r34', (276, 392, 1560, 4.60, 'coupe', 55000)),
    (r'c110|kenmeri', (160, 177, 1300, 4.46, 'coupe', 32000)),
    (r'ae86', (128, 149, 940, 4.18, 'coupe', 28000)),
    (r'supra', (320, 440, 1500, 4.51, 'coupe', 62000)),
    (r'nsx', (270, 285, 1370, 4.43, 'sports', 88000)),
    (r'civic type r', (182, 160, 1100, 4.19, 'hatch', 24000)),
    (r'civic', (158, 187, 1200, 4.30, 'hatch', 18000)),
    (r'ford gt', (500, 700, 1200, 4.65, 'super', 250000)),
    (r'mustang', (335, 550, 1500, 4.92, 'muscle', 52000)),
    (r'f150|raptor', (450, 690, 2500, 5.90, 'truck', 68000)),
    (r'corvette', (455, 624, 1567, 4.49, 'sports', 72000)),
    (r'impala', (325, 480, 1700, 5.30, 'muscle', 34000)),
    (r'camaro', (455, 614, 1700, 4.78, 'muscle', 48000)),
    (r'srt demon', (840, 1044, 1941, 5.01, 'muscle', 90000)),
    (r'challenger', (485, 644, 1900, 5.02, 'muscle', 45000)),
    (r'model 3|tesla m3', (283, 420, 1611, 4.69, 'saloon', 42000)),
    (r'chiron', (1500, 1600, 1996, 4.54, 'super', 2400000)),
    (r'720s', (710, 770, 1419, 4.54, 'super', 300000)),
    (r'300 sl', (215, 275, 1295, 4.52, 'sports', 180000)),
    (r'190e', (235, 245, 1200, 4.54, 'saloon', 40000)),
    (r'sl63', (585, 800, 1870, 4.64, 'coupe', 165000)),
    (r'g63', (585, 850, 2560, 4.87, 'suv', 190000)),
    (r'maybach', (496, 700, 2400, 5.47, 'saloon', 210000)),
    (r'gt3 evo|amg gt', (550, 700, 1300, 4.75, 'super', 200000)),
    (r'audi r8|\br8\b', (540, 540, 1560, 4.43, 'super', 145000)),
    (r'zx-6r', (130, 70, 196, 2.03, 'bike', 11000)),
    (r'h2r', (310, 165, 216, 2.05, 'bike', 55000)),
    (r'ninja h2', (228, 141, 238, 2.08, 'bike', 32000)),
    (r'panigale v4 sp', (214, 124, 194, 2.10, 'bike', 32000)),
    (r'panigale v4', (214, 124, 195, 2.10, 'bike', 26000)),
    (r'ducati super', (210, 130, 200, 2.07, 'bike', 22000)),
    (r'yzf-r1|yamaha r1|\br1\b', (200, 113, 201, 2.05, 'bike', 20000)),
    (r'yamaha 500', (90, 70, 160, 2.10, 'bike', 9000)),
    (r'harley.*police', (90, 150, 350, 2.40, 'bike', 21000)),
    (r'seventy-two', (75, 130, 250, 2.35, 'bike', 14000)),
    (r'el ohv', (40, 90, 220, 2.30, 'bike', 18000)),
]
BRAND_DEFAULT = {
    'BMW': (300, 400, 1500, 4.60, 'coupe', 60000),
    'Ferrari': (600, 700, 1450, 4.60, 'super', 250000),
    'Porsche': (400, 480, 1450, 4.50, 'sports', 110000),
    'Lamborghini': (640, 600, 1500, 4.80, 'super', 260000),
    'Nissan': (280, 350, 1450, 4.55, 'coupe', 40000),
    'Toyota': (200, 250, 1300, 4.40, 'coupe', 34000),
    'Honda': (200, 220, 1250, 4.35, 'coupe', 30000),
    'Ford': (400, 550, 1600, 4.85, 'muscle', 55000),
    'Chevrolet': (450, 600, 1650, 4.80, 'muscle', 58000),
    'Dodge': (500, 650, 1900, 5.00, 'muscle', 52000),
    'Tesla': (350, 500, 1800, 4.70, 'saloon', 50000),
    'Bugatti': (1200, 1500, 1900, 4.55, 'super', 2000000),
    'McLaren': (700, 750, 1400, 4.55, 'super', 280000),
    'Mercedes-AMG': (500, 700, 1800, 4.80, 'coupe', 120000),
    'Kawasaki': (150, 110, 200, 2.05, 'bike', 15000),
    'Ducati': (180, 120, 195, 2.08, 'bike', 22000),
    'Yamaha': (150, 110, 195, 2.05, 'bike', 16000),
    'Harley-Davidson': (80, 140, 300, 2.35, 'bike', 18000),
}
BRAND_MAP = {'Mercedes-Benz': 'Mercedes-AMG'}


def clean_name(n):
    n = re.sub(r'\[[^\]]*\]|\([^)]*\)', ' ', n)
    n = re.sub(r'www\.\S+', ' ', n, flags=re.I)
    n = re.sub(r'\b(SDC|FREE|Free Asset|Free Raw Scan|3D Model|LB★WORKS|TM|3d model)\b', ' ', n, flags=re.I)
    n = re.sub(r'[^\w\s\-\.\/]', ' ', n)
    n = re.sub(r'\s+', ' ', n).strip(' -|')
    return n[:46].strip()


def bbox(path):
    try:
        with open(path, 'rb') as fh:
            head = fh.read(20)
            if head[:4] != b'glTF':
                return None
            ln = struct.unpack('<I', head[12:16])[0]
            js = json.loads(fh.read(ln))
    except Exception:
        return None
    lo = [1e9] * 3
    hi = [-1e9] * 3
    for acc in js.get('accessors', []):
        if acc.get('type') == 'VEC3' and 'min' in acc and 'max' in acc:
            for i in range(3):
                lo[i] = min(lo[i], acc['min'][i])
                hi[i] = max(hi[i], acc['max'][i])
    if lo[0] > hi[0]:
        return None
    return [hi[i] - lo[i] for i in range(3)]


def main():
    meta = json.load(open(META))
    out = []
    for uid, m in meta.items():
        cf = m.get('cfile')
        if not cf or not os.path.exists(cf):
            continue
        name = clean_name(m['name'])
        brand = BRAND_MAP.get(m['brand'], m['brand'])
        kind = 'moto' if (brand in MOTO_BRANDS or MOTO_WORDS.search(m['name'])) else 'car'
        hp, tq, wt, ln, shape, price = BRAND_DEFAULT.get(brand, BRAND_DEFAULT['BMW'])
        for pat, spec in SPEC:
            if re.search(pat, m['name'], re.I):
                hp, tq, wt, ln, shape, price = spec
                break
        dims = bbox(cf)
        if dims:
            longest = max(dims)
            if kind == 'car' and not 3.4 < longest < 6.5:
                # units are not metres; trust the spec table
                pass
        out.append({
            'id': uid, 'name': name, 'kind': kind, 'len': ln, 'file': cf,
            'license': m.get('lic', ''), 'author': m.get('author', ''), 'source': m.get('url', ''),
            'brand': brand, 'real': True, 'weight': wt, 'cd': 0.32 if kind == 'car' else 0.60,
            'df': 20 if kind == 'car' else 0, 'price': price, 'shape': shape,
            'eng': {'hp': hp, 'tq': tq, 'redline': 7000 if kind == 'car' else 11000, 'asp': 'na'},
            'body': ['paint', 'body'], 'wheel': 'wheel',
        })
    out.sort(key=lambda x: (x['brand'], -meta[x['id']].get('likes', 0)))
    json.dump(out, open(OUT, 'w'), indent=1, ensure_ascii=False)
    from collections import Counter
    print('models.json:', len(out))
    for b, n in Counter(x['brand'] for x in out).most_common():
        print(f'  {b:16s} {n}')
    print('bikes:', sum(1 for x in out if x['kind'] == 'moto'))


if __name__ == '__main__':
    main()
