"""Genera src/Cubo/lista.ts (los 19 videos con sus datos y tiempos) a partir de videos.json.

Uso: python lista.py <proyecto>
"""
import json, sys
from pathlib import Path

proj = Path(sys.argv[1])
vs = json.load(open(Path(__file__).with_name("videos.json")))
lineas = ["// Generado por scripts/cubo/lista.py a partir de scripts/cubo/videos.json.", 'import type { VideoCubo } from "./CuboCurioso";']
for v in vs:
    lineas.append(f'import * as d{v["n"]:02d} from "./datos/{v["slug"]}";')
lineas.append("\nexport const VIDEOS: VideoCubo[] = [")
for v in vs:
    lineas.append("  " + json.dumps({k: v[k] for k in ("n", "slug", "id", "titulo", "color", "emojis", "clave", "enfasis")}, ensure_ascii=False)[:-1]
                  + f', "duracion": d{v["n"]:02d}.DURACION, "escenas": d{v["n"]:02d}.ESCENAS}},')
lineas.append("];\n")
(proj / "src/Cubo/lista.ts").write_text("\n".join(lineas))
print(len(vs), "videos")
