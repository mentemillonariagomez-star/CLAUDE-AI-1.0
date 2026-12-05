#!/usr/bin/env python3
"""Convierte los guiones narrativos (terror, datos curiosos, motivación) del documento
"50 guiones virales" en guiones de la plantilla "historia".

Uso:  python3 scripts/replica/historias.py [scripts/replica/lotes/guiones50.txt]

Escribe scripts/replica/<slug>/guion.json y docs/replica/GUIONES-historias.md.
"""
import json, os, re, sys, unicodedata

RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
NICHOS = {
    "Historias de terror": dict(pre="terror", tema="terror", musica="terror", velocidad=1.0,
                                serie="historia de terror · ficción"),
    "Datos curiosos y ciencia": dict(pre="dato", tema="datos", musica="datos", velocidad=1.1, serie="dato curioso"),
    "Motivación y desarrollo personal": dict(pre="moti", tema="motivacion", musica="epica", velocidad=0.98,
                                             serie="motivación"),
}


def slugify(t):
    t = unicodedata.normalize("NFD", t.lower())
    t = "".join(c for c in t if unicodedata.category(c) != "Mn")
    return re.sub(r"[^a-z0-9]+", "-", t).strip("-")[:28].strip("-")


def limpiar(b):
    b = re.sub(r"^Plano final[^.]*\.\s*Texto:\s*", "", b.strip())
    b = re.sub(r"\s*\([^)]*\)", "", b)                    # acotaciones entre paréntesis
    b = re.sub(r"[\"“”«»]", "", b).replace("'", "")
    b = re.sub(r"(\d),(\d{3})", r"\1\2", b)              # 2,500 -> 2500 (la voz lo lee bien)
    b = re.sub(r"\s+", " ", b).strip()
    b = re.sub(r"([?!…])\s*\.", r"\1", b)                # "decía?." -> "decía?"
    if b and b[-1] not in ".?!…":
        b += "."
    return b


def foco(b):
    m = re.search(r"(\d[\d.:]*\s?%?)(\s+(?:veces|días|minutos|millones|años|metros|kilómetros|corazones|segundos|toneladas|horas|semanas|personas))?", b)
    if not m:
        return ""
    return (m.group(1).strip() + ((" " + m.group(2).strip()) if m.group(2) else "")).upper()


# Texto grande de las escenas 2, 3 y 4 de cada video (la 1 es el título y la 5 el cierre).
FOCOS = {
    "terror-1": ["NO ABRAS LA PUERTA", "3:06", "DESDE AL LADO"],
    "terror-2": ["EL PAYASO", "SAL DE LA CASA", "NO HAY ESTATUA"],
    "terror-3": ["PISO 13", "MI MISMA ROPA", "CENA PARA UNO"],
    "terror-4": ["46 FOTOS", "MÁS CERCA", "FOTO 47"],
    "terror-5": ["NO VAYAS", "EL PUENTE", "1 MENSAJE NUEVO"],
    "terror-6": ["7:00", "NO ESTABA", "3 SEMANAS"],
    "terror-7": ["CUARTO 208", "TRAJE GRIS", "REGLA 5"],
    "terror-8": ["GIRE A LA DERECHA", "MI NOMBRE", "2 MINUTOS"],
    "terror-9": ["LA SEÑORA", "2:00", "YA SABEN"],
    "terror-10": ["CEMENTERIO", "NOS VEMOS PRONTO", "MI APELLIDO"],
    "dato-1": ["3 CORAZONES", "SANGRE AZUL", "DEJA DE LATIR"],
    "dato-2": ["243 DÍAS", "225 DÍAS", "AL REVÉS"],
    "dato-3": ["ESTRELLA DE NEUTRONES", "20 KM", "ATRAVIESA LA TIERRA"],
    "dato-4": ["ESPACIO VACÍO", "1 TERRÓN", "MISMO PESO"],
    "dato-5": ["2560 A. C.", "30 A. C.", "1969"],
    "dato-6": ["450 MILLONES", "390 MILLONES", "5 EXTINCIONES"],
    "dato-7": ["MENOS DE 1 MM", "2007", "REVIVEN"],
    "dato-8": ["8 MINUTOS", "8 MIN 20 S", "MILES DE AÑOS"],
    "dato-9": ["1 FLOR", "BANANA · UVA · TOMATE", "LA FRESA NO"],
    "dato-10": ["2 METROS", "BILLONES", "150 MILLONES KM"],
    "moti-1": ["1.01 → 38", "0.99 → 0.03", "+1 % HOY"],
    "moti-2": ["2 MINUTOS", "SOLO EMPIEZA", "EMPEZAR"],
    "moti-3": ["VA Y VIENE", "DISCIPLINA", "IGUAL"],
    "moti-4": ["DOCENAS DE FRACASOS", "+60 AÑOS", "KFC"],
    "moti-5": ["MADRE SOLTERA", "RECHAZADA", "UN SÍ"],
    "moti-6": ["EL PROMEDIO", "TE CONTAGIAS", "ELIGE"],
    "moti-7": ["NADA", "RAÍCES", "METROS EN SEMANAS"],
    "moti-8": ["5 · 4 · 3 · 2 · 1", "MUÉVETE", "MEL ROBBINS"],
    "moti-9": ["TODO CUENTA", "CADA HORA", "TÚ EN 5 AÑOS"],
    "moti-10": ["NO VES SUS FRACASOS", "TU RITMO", "TÚ HACE UN AÑO"],
}


def main():
    fuente = sys.argv[1] if len(sys.argv) > 1 else os.path.join(RAIZ, "scripts/replica/lotes/guiones50.txt")
    lineas = open(fuente).read().splitlines()
    videos, nicho, actual = [], None, None
    for l in lineas:
        if l.startswith("## "):
            nicho = next((v for k, v in NICHOS.items() if k in l), None)
        elif l.startswith("### ") and nicho:
            n, titulo = re.match(r"### (\d+)\. (.*)", l).groups()
            actual = {"n": int(n), "titulo": titulo, "beats": [], **nicho}
            videos.append(actual)
        elif l.startswith("- ") and nicho and actual:
            actual["beats"].append(limpiar(l[2:]))
    md = ["# Guiones · Terror, Datos curiosos y Motivación\n",
          "Pega cada guion **tal cual** en ElevenLabs (un MP3 por video, de una sola vez) y nómbralo con su `slug`.",
          "Terror: voz grave y pausada. Datos: voz enérgica. Motivación: voz profunda y pausada.\n"]
    for v in videos:
        slug = f"{v['pre']}-{v['n']:02d}-{slugify(v['titulo'])}"
        escenas = []
        for i, b in enumerate(v["beats"]):
            w = {"tipo": "beat"}
            if i == 0:
                w["titulo"] = v["titulo"]
            elif i < len(v["beats"]) - 1:
                manual = FOCOS.get(f"{v['pre']}-{v['n']}")
                w["foco"] = manual[i - 1] if manual and i - 1 < len(manual) else foco(b)
            escenas.append({"id": f"b{i}", "etiqueta": "", "texto": b, "widget": w})
        serie = v["serie"] if v["tema"] == "terror" else f"{v['serie']} #{v['n']}"
        g = {"slug": slug, "plantilla": "historia", "tema": v["tema"], "musica": v["musica"], "serie": serie,
             "voz": {"motor": "kokoro", "velocidad": v["velocidad"]}, "cola": 1.6, "escenas": escenas}
        d = os.path.join(RAIZ, "scripts", "replica", slug)
        os.makedirs(d, exist_ok=True)
        ruta = os.path.join(d, "guion.json")
        if os.path.exists(ruta) and json.load(open(ruta)).get("audio"):
            g = {"slug": slug, "audio": json.load(open(ruta))["audio"], **{k: x for k, x in g.items() if k != "slug"}}
        json.dump(g, open(ruta, "w"), ensure_ascii=False, indent=2)
        texto = " ".join(e["texto"] for e in escenas)
        md.append(f"## {v['titulo']}\n\n`slug: {slug}` · {len(texto)} caracteres\n\n```\n{texto}\n```\n")
        print(f"{slug:<36} {len(texto):>4} car. · focos: {[e['widget'].get('foco') for e in escenas if e['widget'].get('foco')]}")
    open(os.path.join(RAIZ, "docs", "replica", "GUIONES-historias.md"), "w").write("\n".join(md))


if __name__ == "__main__":
    main()
