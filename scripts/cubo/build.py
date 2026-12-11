"""Arma la línea de tiempo, la narración, la música y los efectos de un video de Cubo Curioso.

Uso: python build.py <base_del_video> <proyecto> <slug>
  <base_del_video>/out/frases.json viene de scripts/viral/tts.py.
Genera public/cubo/<slug>/{narracion,musica-y-efectos}.wav y src/Cubo/datos/<slug>.ts.
"""
import json, os, sys
import numpy as np, soundfile as sf

base, proj, slug = sys.argv[1], sys.argv[2], sys.argv[3]
data = json.load(open(base + "/out/frases.json"))
FPS, SR_V, SR = 30, 24000, 44100
LEAD = {"Gancho": 0.3}
TAIL = {"Gancho": 0.45, "Dato3": 0.45, "Cta": 1.8}
GAP = {".": 0.3, ",": 0.12, ":": 0.25, "?": 0.35}

t, escenas, clips = 0.0, [], []
for s in data:
    ini = t
    t += LEAD.get(s["id"], 0.15)
    frs = []
    for f in s["frases"]:
        clips.append((t, f["file"]))
        pal = f["text"].split()
        pesos = np.array([len(p) + 2 for p in pal], float)
        b = np.concatenate([[0], np.cumsum(pesos)]) / pesos.sum() * f["dur"]
        frs.append({"texto": f["text"], "palabras": [round((t - ini + b[i]) * FPS) for i in range(len(pal))]})
        t += f["dur"] + GAP.get(f["text"][-1], 0.2)
    t -= GAP.get(s["frases"][-1]["text"][-1], 0.2)
    t += TAIL.get(s["id"], 0.3)
    f0, f1 = round(ini * FPS), round(t * FPS)
    escenas.append({"id": s["id"], "from": f0, "dur": f1 - f0, "frases": frs})
    t = f1 / FPS
TOTAL = escenas[-1]["from"] + escenas[-1]["dur"]
fin = TOTAL / FPS
os.makedirs(proj + f"/public/cubo/{slug}", exist_ok=True)
os.makedirs(proj + "/src/Cubo/datos", exist_ok=True)

voz = np.zeros(int(fin * SR_V) + SR_V); habla = []
for st, fn in clips:
    a, _ = sf.read(fn); i = int(st * SR_V); voz[i:i + len(a)] += a; habla.append((st, st + len(a) / SR_V))
voz = voz / np.max(np.abs(voz)) * 0.95
sf.write(proj + f"/public/cubo/{slug}/narracion.wav", voz[: int(fin * SR_V)], SR_V)

N = int(fin * SR); rng = np.random.default_rng(len(slug))
mus, sfx = np.zeros(N), np.zeros(N)
nota = lambda n: 440 * 2 ** ((n - 69) / 12)
def suma(dest, t0, y):
    i0 = int(t0 * SR); n = min(len(y), N - i0)
    if n > 0 and i0 >= 0: dest[i0:i0 + n] += y[:n]
def marimba(n, dur, vol):
    x = np.arange(int(dur * SR)) / SR; f = nota(n)
    return (np.sin(2 * np.pi * f * x) + 0.35 * np.sin(2 * np.pi * f * 4 * x) * np.exp(-x * 30)) * np.exp(-x * 7) * vol
def bombo(vol):
    x = np.arange(int(0.25 * SR)) / SR; fr = 50 + 90 * np.exp(-x * 35)
    return np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-x * 14) * vol
def shaker(vol):
    n = int(0.06 * SR); y = np.diff(np.concatenate([[0], rng.standard_normal(n)]))
    return y * np.exp(-np.arange(n) / SR / 0.015) * vol
def pop(vol, f0=300, f1=900):
    x = np.arange(int(0.12 * SR)) / SR; fr = f0 + (f1 - f0) * (x / x[-1]) ** 0.5
    return np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-x * 25) * vol

# Ritmo alegre a 108 bpm: C - G - Am - F, marimba en corcheas + bajo
beat = 60 / 108; acordes = [[60, 64, 67], [55, 59, 62], [57, 60, 64], [53, 57, 60]]
patron = [0, 1, 2, 1, 0, 2, 1, 2]
b, k = 0.0, 0
while b < fin:
    ac = acordes[k % 4]
    suma(mus, b, marimba(ac[0] - 24, 4 * beat, 0.5))
    for j in range(8):
        tb = b + j * beat / 2
        if tb >= fin: break
        suma(mus, tb, marimba(ac[patron[j]] + 12, 0.5, 0.28))
        if j % 2 == 0: suma(mus, tb, shaker(0.12))
        if j in (0, 4): suma(mus, tb, bombo(0.6))
    b += 4 * beat; k += 1
duck = np.ones(N)
for a, z in habla: duck[int(a * SR):int(z * SR)] = 0.45
mus *= np.convolve(duck, np.ones(2200) / 2200, "same")

# ---- Diseño de sonido (mismos momentos que src/Cubo/CuboCurioso.tsx) ----
import re
TITULO_INI, TITULO_PASO, GOLPE_ETIQUETA, TOQUE_SEGUIR = 3, 4, 8, 46
video = next(v for v in json.load(open(os.path.join(os.path.dirname(__file__), "videos.json"))) if v["slug"] == slug)
norm = lambda w: re.sub(r'[¿?¡!.,:;«»"]', "", w.lower())
E = {e["id"]: e for e in escenas}
seg = lambda id, f: (E[id]["from"] + f) / FPS
def whoosh(t_fin, dur=0.4, vol=0.5):
    n = int(dur * SR); x = np.arange(n) / n
    y = np.convolve(rng.standard_normal(n), np.ones(6) / 6, "same")
    # barrido: más brillante al final
    y = y + np.diff(np.concatenate([[0], y])) * x * 2
    suma(sfx, t_fin - dur, y * x ** 2 * np.exp(-((1 - x) * 0)) * (1 - np.clip((x - 0.92) / 0.08, 0, 1)) * vol)
def boom(t0, vol=0.9):
    x = np.arange(int(0.7 * SR)) / SR; fr = 38 + 110 * np.exp(-x * 18)
    y = np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-x * 5)
    r = rng.standard_normal(len(x)) * np.exp(-x * 40) * 0.5
    suma(sfx, t0, (y + r) * vol)
def golpecito(t0, vol=0.35):
    suma(sfx, t0, bombo(vol * 1.2)); suma(sfx, t0, shaker(vol * 0.8))
def ding(t0, vol=0.18):
    x = np.arange(int(0.35 * SR)) / SR
    suma(sfx, t0, (np.sin(2 * np.pi * 1568 * x) + 0.6 * np.sin(2 * np.pi * 2349 * x)) * np.exp(-x * 14) * vol)
def subida(t_fin, dur=1.1, vol=0.45):
    n = int(dur * SR); x = np.arange(n) / n; tt_ = np.arange(n) / SR
    tono_ = np.sin(2 * np.pi * np.cumsum(300 + 900 * x ** 2) / SR) * 0.4
    ruido_ = np.diff(np.concatenate([[0], rng.standard_normal(n)])) * 0.5
    suma(sfx, t_fin - dur, (tono_ + ruido_) * x ** 2.5 * vol)

boom(0.0, 0.5)  # destello de apertura
# título que cae palabra por palabra
for i in range(len(video["titulo"].split())):
    golpecito(seg("Gancho", TITULO_INI + i * TITULO_PASO + 3), 0.3)
finT = TITULO_INI + len(video["titulo"].split()) * TITULO_PASO
suma(sfx, seg("Gancho", finT), pop(0.5, 250, 1200)); ding(seg("Gancho", finT), 0.15)
# transiciones y etiquetas
for id in ("Dato1", "Dato2", "Dato3", "Cta"):
    whoosh(E[id]["from"] / FPS + 0.03, 0.45, 0.55)
for id in ("Dato1", "Dato2", "Dato3"):
    boom(seg(id, GOLPE_ETIQUETA), 1.2 if id == "Dato3" else 0.8)
    for f in E[id]["frases"]:
        for w, fr in zip(f["texto"].split(), f["palabras"]):
            if norm(w) in video["enfasis"]: ding(seg(id, fr))
# antes del dato increíble: sube la tensión y la música se corta un momento
d3 = seg("Dato3", GOLPE_ETIQUETA)
subida(d3, 1.2, 0.5)
corte = np.ones(N); i0, i1 = int((d3 - 0.5) * SR), int(d3 * SR)
corte[i0:i1] = np.linspace(1, 0.05, i1 - i0); corte[i1:i1 + int(0.4 * SR)] = np.linspace(0.05, 1, len(corte[i1:i1 + int(0.4 * SR)]))
mus *= corte
for k, n in enumerate([84, 88, 91, 96]):
    suma(sfx, d3 + 0.05 + k * 0.05, marimba(n, 0.5, 0.25))
# cierre: golpe, toque en «Sígueme», ding de seguido y confeti
boom(seg("Cta", 2), 0.6)
suma(sfx, seg("Cta", TOQUE_SEGUIR), pop(0.6, 900, 300))
for k, n in enumerate([79, 84]):
    suma(sfx, seg("Cta", TOQUE_SEGUIR + 2) + k * 0.09, marimba(n, 0.6, 0.4))
for k in range(14):
    suma(sfx, seg("Cta", TOQUE_SEGUIR + 2) + rng.random() * 0.5, shaker(0.08))
mix = mus * 0.22 + sfx * 0.55; mix = 0.9 * np.tanh(mix / 0.9)  # limitador suave
f = int(0.5 * SR); mix[-f:] *= np.linspace(1, 0, f)
sf.write(proj + f"/public/cubo/{slug}/musica-y-efectos.wav", mix, SR)

with open(proj + f"/src/Cubo/datos/{slug}.ts", "w") as fh:
    fh.write("// Generado por scripts/cubo/build.py: fotogramas a 30 fps, relativos a cada escena.\n")
    fh.write("export const DURACION = %d;\n\n" % TOTAL)
    fh.write("export const ESCENAS = %s as const;\n" % json.dumps({e["id"]: e for e in escenas}, ensure_ascii=False, indent=2))
print(slug, TOTAL, round(fin, 1), "s")
