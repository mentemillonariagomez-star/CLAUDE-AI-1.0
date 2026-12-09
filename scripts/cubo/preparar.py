"""Escribe <base>/<slug>/guion.json para cada video de videos.json (escenas Gancho, Dato1-3, Cta).

Uso: python preparar.py <base>
"""
import json, os, sys
from pathlib import Path

base = Path(sys.argv[1])
IDS = ["Gancho", "Dato1", "Dato2", "Dato3", "Cta"]
for v in json.load(open(Path(__file__).with_name("videos.json"))):
    d = base / v["slug"]
    (d / "out").mkdir(parents=True, exist_ok=True)
    json.dump([{"id": i, "text": t} for i, t in zip(IDS, v["escenas"])], open(d / "guion.json", "w"), ensure_ascii=False, indent=1)
    print(v["slug"])
