#!/usr/bin/env python3
"""Download CC-licensed Sketchfab models listed in a candidates JSON.

Usage:
  SKETCHFAB_TOKEN=xxxx python3 tools/fetch_sketchfab.py /tmp/sf_candidates.json [--limit N] [--out models_real]

Writes models_real/<uid>.glb and models_real/manifest_add.json (id/name/author/license/source).
The token needs the "download" scope. Models must be downloadable and CC0 / CC-BY / CC-BY-SA.
"""
import json, os, sys, urllib.request, urllib.error

API = "https://api.sketchfab.com/v3"


def get(url, token=None, raw=False):
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    if token:
        req.add_header("Authorization", "Token " + token)
    with urllib.request.urlopen(req, timeout=120) as r:
        data = r.read()
    return data if raw else json.loads(data)


def main():
    args = [a for a in sys.argv[1:]]
    cand_path = args[0]
    limit = None
    out_dir = "models_real"
    if "--limit" in args:
        limit = int(args[args.index("--limit") + 1])
    if "--out" in args:
        out_dir = args[args.index("--out") + 1]
    token = os.environ.get("SKETCHFAB_TOKEN", "").strip()
    if not token:
        sys.exit("SKETCHFAB_TOKEN is not set")

    cands = json.load(open(cand_path))
    flat = []
    for brand, rows in cands.items():
        for r in rows:
            r = dict(r)
            r["brand"] = brand
            flat.append(r)
    if limit:
        flat = flat[:limit]

    os.makedirs(out_dir, exist_ok=True)
    added, failed = [], []
    for r in flat:
        uid = r["uid"]
        dest = os.path.join(out_dir, uid + ".glb")
        if os.path.exists(dest) and os.path.getsize(dest) > 1024:
            added.append({**r, "file": dest})
            continue
        try:
            info = get(f"{API}/models/{uid}/download", token)
        except urllib.error.HTTPError as e:
            failed.append((uid, r["name"], f"HTTP {e.code}"))
            continue
        url = (info.get("glb") or {}).get("url") or (info.get("gltf") or {}).get("url")
        if not url:
            failed.append((uid, r["name"], "no glb/gltf url"))
            continue
        try:
            blob = get(url, raw=True)
        except Exception as e:  # noqa: BLE001
            failed.append((uid, r["name"], str(e)))
            continue
        with open(dest, "wb") as fh:
            fh.write(blob)
        size_mb = len(blob) / 1e6
        print(f"ok {uid} {r['name'][:40]} {size_mb:.1f}MB")
        added.append({**r, "file": dest, "mb": round(size_mb, 1)})

    with open(os.path.join(out_dir, "manifest_add.json"), "w") as fh:
        json.dump(added, fh, indent=1, ensure_ascii=False)
    print(f"\n{len(added)} downloaded, {len(failed)} failed")
    for f in failed:
        print("  fail", f)


if __name__ == "__main__":
    main()
