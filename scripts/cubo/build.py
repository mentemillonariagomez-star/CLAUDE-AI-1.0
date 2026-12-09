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
for e in escenas[1:]:
    suma(sfx, e["from"] / FPS - 0.02, pop(0.5))
cta = escenas[-1]["from"] / FPS
for i, n in enumerate([72, 76, 79, 84]):
    suma(sfx, cta + i * 0.07, marimba(n, 0.6, 0.35))
suma(sfx, 0.0, pop(0.45, 200, 700))
mix = mus * 0.22 + sfx * 0.5; mix /= max(1, np.max(np.abs(mix)) / 0.9)
f = int(0.5 * SR); mix[-f:] *= np.linspace(1, 0, f)
sf.write(proj + f"/public/cubo/{slug}/musica-y-efectos.wav", mix, SR)

with open(proj + f"/src/Cubo/datos/{slug}.ts", "w") as fh:
    fh.write("// Generado por scripts/cubo/build.py: fotogramas a 30 fps, relativos a cada escena.\n")
    fh.write("export const DURACION = %d;\n\n" % TOTAL)
    fh.write("export const ESCENAS = %s as const;\n" % json.dumps({e["id"]: e for e in escenas}, ensure_ascii=False, indent=2))
print(slug, TOTAL, round(fin, 1), "s")
