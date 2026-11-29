#!/usr/bin/env python3
"""Fails (exit 1) if an official club name is hard-coded in UI source code.
Usage, from the repo root:  python3 scripts/check_no_official_names.py
        python3 scripts/check_no_official_names.py --strict   (also scans the data and build output)
Reads official names from src/data/futbolx_data.json. Data files are allowed to contain them; the UI must not display them."""
import json, pathlib, sys
ROOT = pathlib.Path(__file__).resolve().parent.parent
PRIVATE = ROOT / "src" / "data" / "futbolx_data.json"
STRICT = "--strict" in sys.argv
SCAN_DIRS = ["src", "public", "dist", "supabase", "index.html"] if STRICT else ["src/components", "src/screens", "src/App.tsx", "index.html"]
EXTS = {".ts", ".tsx", ".js", ".jsx", ".json", ".css", ".html", ".sql", ".md"}
if not PRIVATE.exists():
    sys.exit(f"Missing {PRIVATE}. Put futbolx_data_private.json there first.")
d = json.loads(PRIVATE.read_text(encoding="utf-8"))
terms = set()
for c in d["clubs"]:
    terms.add(c.get("name", ""))
    if STRICT:
        terms.update([c.get("stadium", "")] + [p["name"] for p in c.get("players", [])])
terms = sorted(t for t in terms if len(t) >= 5)
hits = []
for target in SCAN_DIRS:
    p = ROOT / target
    files = [p] if p.is_file() else list(p.rglob("*")) if p.exists() else []
    for f in files:
        if f.is_file() and f.suffix in EXTS and "node_modules" not in f.parts and not (STRICT is False and f.name.endswith(".json")) and f.name != "futbolx_data.json":
            text = f.read_text(encoding="utf-8", errors="ignore").lower()
            hits += [(str(f.relative_to(ROOT)), t) for t in terms if t.lower() in text]
if hits:
    print(f"FAIL: {len(hits)} official name(s) found:")
    for f, t in hits[:50]: print(f"  {f}: {t}")
    sys.exit(1)
print(f"OK: none of {len(terms)} official names found in {', '.join(SCAN_DIRS)}")