#!/usr/bin/env python3
"""Construye una serie de guiones del replicador a partir de fichas compactas.

Uso:  python3 scripts/replica/serie.py scripts/replica/lotes/<lote>.py

Cada ficha define el gancho y los pasos; este script añade la hoja de ruta, el repaso y el
cierre con la estructura de la referencia, valida que todas las anclas existan en el texto,
escribe scripts/replica/<slug>/guion.json y genera docs/replica/GUIONES-<lote>.md con el texto
listo para pegar en ElevenLabs.
"""
import importlib.util, json, os, re, sys, unicodedata

RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
NUM = {1: "uno", 2: "dos", 3: "tres", 4: "cuatro", 5: "cinco", 6: "seis", 7: "siete"}
ORD = {1: "Uno", 2: "Dos", 3: "Tres", 4: "Cuatro", 5: "Cinco"}


def norm(p):
    p = unicodedata.normalize("NFD", p.lower())
    return re.sub(r"[^a-z0-9ñ]", "", "".join(c for c in p if unicodedata.category(c) != "Mn"))


def validar(escena):
    palabras = [norm(w) for w in escena["texto"].replace("*", "").split()]
    anclas = list(escena.get("marcas", {}).values()) + [e["en"] for e in escena.get("eventos", [])]
    for a in anclas:
        if isinstance(a, (int, float)):
            continue
        m = re.match(r"^(.*?)(?:#(\d+))?([+-]\d+)?$", a)
        w, n = norm(m.group(1)), int(m.group(2) or 1)
        if palabras.count(w) < n:
            raise SystemExit(f"[{escena['id']}] la ancla '{a}' no está en: {escena['texto']}")
    if escena["texto"].count("*") % 2:
        raise SystemExit(f"[{escena['id']}] asteriscos sin cerrar: {escena['texto']}")


def construir(f, lote):
    pasos = f["pasos"]
    n = len(pasos)
    defensa = f.get("defensa", False)  # nicho dinero: N-1 trucos + 1 defensa
    unidad = f.get("unidad", "pasos")
    escenas = []
    g = f["gancho"]
    escenas.append({"id": "gancho", "etiqueta": "01 · el gancho", "texto": g["texto"], "pose": "apunta",
                    "widget": {"tipo": "gancho", **g["widget"]}, "marcas": g["marcas"], "eventos": g["eventos"]})
    items = [{"t": p["t"], "s": p["s"]} for p in pasos]
    if defensa:
        k = n - 1
        mapa_txt = f"Son {NUM[k]} {unidad}, y una *defensa.*"
        mapa_tit = f"{k} {unidad.upper()} + *1*"
        ultima = "defensa"
    else:
        mapa_txt = f"Son {NUM[n]} {unidad}. *Apúntalos.*"
        mapa_tit = f"{n} *{unidad.upper()}*"
        ultima = "apúntalos"
    marcas = {f"i{i}": f"son+{4 + 5 * i}" for i in range(n - 1)}
    marcas[f"i{n - 1}"] = ultima
    escenas.append({"id": "mapa", "etiqueta": "02 · la hoja de ruta", "texto": mapa_txt, "pose": "arriba",
                    "widget": {"tipo": "pasos", "titulo": mapa_tit, "items": items}, "marcas": marcas})
    for i, p in enumerate(pasos, 1):
        es_def = defensa and i == n
        etq = (f"tu defensa · {p['etq']}" if es_def else
               f"{'paso' if not defensa else f.get('singular', unidad[:-1])} {i} · {p['etq']}")
        tipo = p["widget"]["tipo"]
        pose = p.get("pose") or {"escribir": "explica", "progreso": "arriba"}.get(tipo, "apunta")
        escenas.append({"id": f"paso{i}", "etiqueta": etq, "texto": p["texto"], "pose": pose,
                        "titulo": {"texto": p["titulo"], "num": i, "sobre": p.get("sobre", "")},
                        "widget": p["widget"], "marcas": p["marcas"], "eventos": p.get("eventos", [])})
    cierre = f["cierre"]  # p. ej. "un minuto"
    k = n - 1 if defensa else n
    rep_txt = f"{NUM[k].capitalize()} {unidad}, *{cierre}.*"
    rep_tit = f"{k} {unidad.upper()}, *{f.get('cierre_corto', cierre.upper())}*"
    ult = cierre.split()[-1]
    marcas = {f"c{i}": f"{unidad}+{5 * i}" for i in range(n - 1)}
    marcas[f"c{n - 1}"] = ult
    escenas.append({"id": "repaso", "etiqueta": "el proceso entero", "texto": rep_txt, "pose": "arriba",
                    "widget": {"tipo": "pasos", "repaso": True, "titulo": rep_tit, "items": items}, "marcas": marcas})
    c = lote.CTA
    escenas.append({"id": "cta", "etiqueta": c["etiqueta"], "texto": c["texto"], "pose": "arriba",
                    "titulo": {"texto": "*GUÁRDALO* Y SÍGUEME", "sobre": "en mi perfil"},
                    "widget": {"tipo": "perfil", "nombre": "zerx.ai", "usuario": "@zerx.ai0", "bio": c["bio"],
                               "miniaturas": f.get("miniaturas", c["miniaturas"])},
                    "marcas": {"bio": "guárdalo", "seguir": "sígueme"}})
    for e in escenas:
        validar(e)
    return {"slug": f["slug"], "voz": {"motor": "kokoro", "velocidad": 1.08}, "cola": 1.8, "escenas": escenas}


def main():
    ruta = sys.argv[1]
    spec = importlib.util.spec_from_file_location("lote", ruta)
    lote = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(lote)
    nombre = os.path.splitext(os.path.basename(ruta))[0]
    md = [f"# Guiones · {lote.NICHO}\n",
          "Pega cada guion **tal cual** en ElevenLabs (un MP3 por video, de una sola vez).",
          "Si cambias alguna palabra, avísame: los subtítulos y animaciones van anclados al texto.",
          "Nombra cada MP3 con su `slug` (p. ej. `ia-correos.mp3`).\n"]
    for i, f in enumerate(lote.VIDEOS, 1):
        g = construir(f, lote)
        destino = os.path.join(RAIZ, "scripts", "replica", f["slug"])
        os.makedirs(destino, exist_ok=True)
        previo = os.path.join(destino, "guion.json")
        if os.path.exists(previo) and json.load(open(previo)).get("audio"):
            g["audio"] = json.load(open(previo))["audio"]  # conserva el MP3 del usuario si ya existe
        json.dump(g, open(previo, "w"), ensure_ascii=False, indent=2)
        texto = " ".join(re.sub(r"\s+", " ", e["texto"].replace("*", "")).strip() for e in g["escenas"])
        md.append(f"## {i}. {f['titulo']}\n\n`slug: {f['slug']}` · {len(texto)} caracteres\n\n```\n{texto}\n```\n")
        print(f"ok  {f['slug']:<22} {len(texto)} caracteres")
    os.makedirs(os.path.join(RAIZ, "docs", "replica"), exist_ok=True)
    open(os.path.join(RAIZ, "docs", "replica", f"GUIONES-{nombre}.md"), "w").write("\n".join(md))


if __name__ == "__main__":
    main()
