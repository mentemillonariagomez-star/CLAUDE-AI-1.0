"""Renderiza videos 100 Días Después, busca fotogramas corruptos y los rehace.

Uso: python3 scripts/cuerpo/render.py <bundle> <slug>:<CompositionId> [...]
- Render con Chromium local (chrome-for-testing).
- Escaneo: fotogramas "teselados" (el mismo trozo repetido) o destellos sueltos.
- Cada fotograma malo se renderiza aparte como imagen y se pega encima con ffmpeg.
- Comprueba la sincronía con la voz (STT de ElevenLabs) y deja out/<Id>.mp4 y una hoja de contactos.
"""
import difflib, json, subprocess, sys, tempfile
from pathlib import Path
import numpy as np

RAIZ = Path(__file__).resolve().parents[2]
CHROME = ["--browser-executable=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome", "--chrome-mode=chrome-for-testing", "--timeout=90000", "--log=error"]


def escanear(vid, cortes):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", vid, "-vf", "scale=54:96,format=gray", "-f", "rawvideo", "-"], capture_output=True).stdout
    f = np.frombuffer(raw, np.uint8).reshape(-1, 96, 54).astype(float)
    malos = {i for i, x in enumerate(f) if np.abs(x[4:22] - x[23:41]).mean() < 2 and np.abs(x[23:41] - x[42:60]).mean() < 2 and x.std() > 8}
    d = np.abs(np.diff(f, axis=0)).mean((1, 2))
    malos |= {i for i in range(1, len(d)) if d[i - 1] > 25 and d[i] > 25 and not ({i, i + 1} & cortes)}
    return sorted(malos)


def uno(bundle, slug, cid, tmp):
    g = json.load(open(RAIZ / f"src/Cuerpo100/{slug}.json"))
    cortes = set(np.cumsum([t["dur"] for t in g["tomas"]]).tolist())
    vid = tmp / f"{cid}.mp4"
    subprocess.run(["npx", "remotion", "render", bundle, cid, str(vid), *CHROME], check=True, cwd=RAIZ)
    malos = escanear(str(vid), cortes)
    if malos:
        ins, filtro, prev = ["-i", str(vid)], [], "0:v"
        for k, n in enumerate(malos, 1):
            png = tmp / f"{cid}-{n}.png"
            subprocess.run(["npx", "remotion", "still", bundle, cid, str(png), f"--frame={n}", *CHROME], check=True, cwd=RAIZ)
            ins += ["-i", str(png)]
            filtro.append(f"[{prev}][{k}:v]overlay=enable='eq(n\\,{n})'[v{k}]"); prev = f"v{k}"
        filtro[-1] = filtro[-1][: -len(f"[v{len(malos)}]")] + ",format=yuv420p[vf]"
        arreglado = tmp / f"{cid}-ok.mp4"
        subprocess.run(["ffmpeg", "-v", "error", "-y", *ins, "-filter_complex", ";".join(filtro), "-map", "[vf]", "-map", "0:a", "-c:v", "libx264", "-crf", "17", "-preset", "medium", "-c:a", "copy", "-movflags", "+faststart", str(arreglado)], check=True)
        vid = arreglado
    quedan = escanear(str(vid), cortes)
    # sincronía: cada toma debe empezar ~0,1 s antes de su palabra
    mp3 = tmp / f"{cid}.mp3"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(vid), "-vn", "-ac", "1", "-ar", "16000", "-b:a", "48k", str(mp3)], check=True)
    stt = json.loads(subprocess.run(["curl", "-s", "https://api.elevenlabs.io/v1/speech-to-text", "-H", "xi-api-key: dummy", "-F", "model_id=scribe_v1", "-F", "language_code=spa", "-F", f"file=@{mp3}"], capture_output=True, text=True).stdout)
    w = [x for x in stt.get("words", []) if x["type"] == "word"]
    # los índices de "palabra" son del STT original; el STT del video puede partir
    # distinto ("5:00 a.m." frente a "cinco de la mañana"), así que se alinean
    orig = RAIZ / f"scripts/cuerpo/voces/{slug.removesuffix('-voz')}.stt.json"
    norma = lambda s: s.lower().strip(".,:;¿?¡!-")
    mapa = {i: i for i in range(len(w))}
    if orig.exists():
        o = [norma(x["text"]) for x in json.loads(orig.read_text())["words"] if x["type"] == "word"]
        sm = difflib.SequenceMatcher(None, o, [norma(x["text"]) for x in w], autojunk=False)
        mapa = {a + i: b + i for a, b, k in sm.get_matching_blocks() for i in range(k)}
    err, ini = [], 0
    for i, t in enumerate(g["tomas"]):
        if i and t["palabra"] in mapa:
            err.append(round(w[mapa[t["palabra"]]]["start"] - ini / 30, 2))
        ini += t["dur"]
    destino = RAIZ / f"out/{cid}.mp4"
    destino.parent.mkdir(exist_ok=True)
    destino.write_bytes(vid.read_bytes())
    # hoja de contactos: un fotograma por toma
    ts, ini = [], 0
    for t in g["tomas"]:
        ts.append(ini + min(t["dur"] - 1, max(12, int(t["dur"] * 0.6)))); ini += t["dur"]
    sel = "+".join(f"eq(n\\,{x})" for x in ts)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(destino), "-vf", f"select='{sel}',scale=216:384,tile=7x3", "-frames:v", "1", str(tmp / f"hoja-{cid}.png")], check=True)
    fuera = [e for e in err if not 0.0 <= e <= 0.25]
    print(f"{cid}: {ini} fotogramas · rehechos {malos} · quedan {quedan} · palabras {len(w)} · desfases fuera de rango {fuera}")


if __name__ == "__main__":
    bundle = sys.argv[1]
    tmp = Path(sys.argv[2]) if len(sys.argv) > 2 and not ":" in sys.argv[2] else Path(tempfile.mkdtemp())
    for arg in [a for a in sys.argv[2:] if ":" in a]:
        slug, cid = arg.split(":")
        uno(bundle, slug, cid, tmp)
