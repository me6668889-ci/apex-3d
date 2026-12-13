#!/usr/bin/env python3
"""Build models.json entries for downloaded Sketchfab GLBs.

Usage: python3 tools/build_manifest.py models_real/manifest_add.json [--kind car|moto] [--dry]

Reads each GLB header, computes an approximate bounding box from POSITION
accessor min/max, and prints manifest entries (id, name, kind, len, file,
license, author, source, brand, weight/cd/df/price/shape/eng defaults).
Nothing is written unless --write models.json is passed.
"""
import json, os, struct, sys

# rough segment defaults by brand keyword
SEG = {
    "bmw": dict(weight=1500, cd=0.31, df=15, price=68000, shape="coupe", hp=400, tq=520, redline=7000),
    "porsche": dict(weight=1450, cd=0.32, df=30, price=145000, shape="sports", hp=450, tq=530, redline=7400),
    "mercedes": dict(weight=1700, cd=0.30, df=12, price=85000, shape="saloon", hp=430, tq=600, redline=6500),
    "audi": dict(weight=1600, cd=0.31, df=14, price=72000, shape="coupe", hp=420, tq=550, redline=6800),
    "ferrari": dict(weight=1500, cd=0.34, df=60, price=280000, shape="super", hp=700, tq=760, redline=8500),
    "lamborghini": dict(weight=1550, cd=0.35, df=70, price=300000, shape="super", hp=750, tq=720, redline=8500),
    "nissan": dict(weight=1450, cd=0.32, df=25, price=45000, shape="coupe", hp=350, tq=450, redline=7200),
    "toyota": dict(weight=1350, cd=0.31, df=18, price=38000, shape="coupe", hp=280, tq=380, redline=7000),
    "honda": dict(weight=1300, cd=0.30, df=16, price=34000, shape="coupe", hp=250, tq=320, redline=7800),
    "ford": dict(weight=1750, cd=0.36, df=12, price=52000, shape="muscle", hp=420, tq=600, redline=6000),
    "chevrolet": dict(weight=1700, cd=0.35, df=14, price=58000, shape="muscle", hp=460, tq=620, redline=6200),
    "dodge": dict(weight=1850, cd=0.37, df=10, price=60000, shape="muscle", hp=490, tq=650, redline=6100),
}
MOTO = dict(weight=200, cd=0.60, df=0, price=18000, shape="bike", hp=120, tq=110, redline=11000)
MOTO_BRANDS = {"ducati", "kawasaki", "yamaha", "harley-davidson", "bmw"}


def glb_bbox(path):
    with open(path, "rb") as fh:
        data = fh.read(20)
        if data[:4] != b"glTF":
            return None
        ln = struct.unpack("<I", data[12:16])[0]
        fh.seek(20)
        js = json.loads(fh.read(ln))
    lo = [1e9] * 3
    hi = [-1e9] * 3
    for acc in js.get("accessors", []):
        if acc.get("type") != "VEC3" or "min" not in acc or "max" not in acc:
            continue
        for i in range(3):
            lo[i] = min(lo[i], acc["min"][i])
            hi[i] = max(hi[i], acc["max"][i])
    if lo[0] > hi[0]:
        return None
    return [hi[i] - lo[i] for i in range(3)]


def main():
    path = sys.argv[1]
    rows = json.load(open(path))
    out = []
    for r in rows:
        f = r.get("file") or ""
        if not os.path.exists(f):
            continue
        dims = glb_bbox(f) or [4.5, 1.4, 1.9]
        # glTF is usually Y-up: x/z are the footprint, y is height
        length = max(dims[0], dims[2])
        brand = r.get("brand", "other")
        kind = "moto" if brand in MOTO_BRANDS and any(
            k in r.get("name", "").lower() for k in ("bike", "motorcycle", "ducati", "ninja", "harley", "yamaha", "kawasaki")) else "car"
        base = dict(MOTO) if kind == "moto" else dict(SEG.get(brand, SEG["bmw"]))
        entry = {
            "id": r["uid"],
            "name": r["name"][:44],
            "kind": kind,
            "len": round(length, 2),
            "file": f,
            "license": r.get("lic", ""),
            "author": r.get("author", ""),
            "source": r.get("url", ""),
            "brand": brand.title(),
            "weight": base["weight"],
            "cd": base["cd"],
            "df": base["df"],
            "price": base["price"],
            "shape": base["shape"],
            "eng": {"hp": base["hp"], "tq": base["tq"], "redline": base["redline"], "asp": "na"},
            "body": ["paint"],
            "wheel": "wheel",
        }
        out.append(entry)
        mb = os.path.getsize(f) / 1e6
        print(f"{entry['id']} {entry['name'][:34]:34s} len={entry['len']:5.2f} dims={[round(d,2) for d in dims]} {mb:5.1f}MB")
    if "--write" in sys.argv:
        target = sys.argv[sys.argv.index("--write") + 1]
        cur = json.load(open(target))
        ids = {c["id"] for c in cur}
        cur.extend([e for e in out if e["id"] not in ids])
        json.dump(cur, open(target, "w"), indent=1, ensure_ascii=False)
        print(f"wrote {target}: {len(cur)} entries")
    else:
        print(json.dumps(out, indent=1, ensure_ascii=False)[:1200])


if __name__ == "__main__":
    main()
