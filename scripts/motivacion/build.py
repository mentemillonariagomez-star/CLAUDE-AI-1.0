"""Monta voz + música + efectos de un video motivacional y genera los tiempos.

Uso (desde la raíz): python3 scripts/motivacion/build.py disciplina
Lee scripts/motivacion/<video>/{guion.json,voz.mp3,tiempos.json}
Crea public/motivacion/<video>/{narracion,musica-y-efectos}.wav y src/Motivacion/datos/<video>.ts
"""
import json
import re
import subprocess
import sys

import numpy as np
import soundfile as sf
from scipy.signal import butter, fftconvolve, sosfilt

V = sys.argv[1]
D, P = f"scripts/motivacion/{V}", f"public/motivacion/{V}"
SR, FPS = 44100, 30
INICIO, FINAL = 0.25, 0.9
# Silencio extra (s) antes de una escena o de una palabra concreta (escena, índice).
PAUSA_ESCENA = {"Cama": 0.35, "Lluvia": 0.3, "Ladrillos": 0.5, "Cien": 0.5, "Levantate": 0.6, "Cima": 0.8}
PAUSA_PALABRA = {("Cama", 10): 0.35, ("Cien", 6): 0.25, ("Cien", 12): 0.45, ("Levantate", 8): 0.55, ("Cima", 12): 0.5}

guion = json.load(open(f"{D}/guion.json"))
al = json.load(open(f"{D}/tiempos.json"))
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{D}/voz.mp3", "-ar", str(SR), "-ac", "1", "-af",
                "highpass=f=70,equalizer=f=140:t=q:w=1:g=2.5,equalizer=f=3500:t=q:w=1.2:g=2,acompressor=threshold=-20dB:ratio=3:attack=8:release=120:makeup=2",
                "/tmp/voz_motivacion.wav"], check=True)
cruda, _ = sf.read("/tmp/voz_motivacion.wav")

# --- Palabras con su tiempo original, y cortes donde se añade silencio ---
ini, fin = al["character_start_times_seconds"], al["character_end_times_seconds"]
pos, palabras = 0, []
for e in guion:
    for k, m in enumerate(re.finditer(r"\S+", e["text"])):
        palabras.append({"esc": e["id"], "k": k, "t": m.group(), "a": ini[pos + m.start()], "b": fin[pos + m.end() - 1]})
    pos += len(e["text"]) + 2
extra, corte, trozos = INICIO, 0.0, []
for i, p in enumerate(palabras):
    pausa = PAUSA_ESCENA.get(p["esc"], 0) if p["k"] == 0 and i else PAUSA_PALABRA.get((p["esc"], p["k"]), 0)
    if pausa:
        # Corta en el punto más silencioso entre las dos palabras.
        a, b = palabras[i - 1]["b"] - 0.12, p["a"] + 0.02
        if p["a"] - palabras[i - 1]["b"] < 0.1:
            a = palabras[i - 1]["b"] - 0.35
        s = cruda[int(a * SR):int(b * SR)]
        e2 = np.convolve(s ** 2, np.ones(1300) / 1300, "same")
        c = a + int(np.argmin(e2[650:-650]) + 650) / SR
        trozos.append((corte, c, extra)); corte = c; extra += pausa
    p["A"], p["B"] = p["a"] + extra, p["b"] + extra
trozos.append((corte, len(cruda) / SR, extra))
TOTAL = round((palabras[-1]["B"] + FINAL) * FPS)
N = int(TOTAL / FPS * SR)
voz = np.zeros(N + SR * 2)
for a, b, d in trozos:
    s = cruda[int(a * SR):int(b * SR)].copy()
    f = 220
    s[:f] *= np.linspace(0, 1, f); s[-f:] *= np.linspace(1, 0, f)
    i = int((a + d) * SR); voz[i:i + len(s)] += s
voz = voz[:N]

def t(esc, k=0):
    return next(p["A"] for p in palabras if p["esc"] == esc and p["k"] == k)

ids = [e["id"] for e in guion]
# El corte de imagen va un poco antes de la primera palabra.
cortes = [0] + [round((t(x) - 0.3) * FPS) for x in ids[1:]] + [TOTAL]
C = {x: cortes[i] / FPS for i, x in enumerate(ids)}

# --- Sonidos sintetizados ---
rng = np.random.default_rng(5)
mus, sfx, seco = np.zeros((N, 2)), np.zeros((N, 2)), np.zeros((N, 2))
hz = lambda n: 440 * 2 ** ((n - 69) / 12)
filt = lambda y, f, tipo: sosfilt(butter(2, f, tipo, fs=SR, output="sos"), y)

def pon(dest, y, t0, vol=1.0, pan=0.0):
    i = int(t0 * SR)
    if i < 0: y, i = y[-i:], 0
    y = y[: max(0, N - i)]
    dest[i:i + len(y), 0] += y * vol * (1 - max(0, pan)); dest[i:i + len(y), 1] += y * vol * (1 + min(0, pan))

def eje(d): return np.arange(int(d * SR)) / SR

def cuerdas(notas, t0, t1, vol, corte_hz=1400, a=0.8, r=1.0):
    x = eje(t1 - t0 + r)
    e = np.minimum(1, x / a) * np.clip((t1 - t0 + r - x) / r, 0, 1)
    for n in notas:
        for j, det in enumerate((-0.07, 0.0, 0.06)):
            ph = (hz(n + det) * x + rng.random() + 0.002 * np.sin(2 * np.pi * 5 * x + j)) % 1
            pon(mus, filt(2 * ph - 1, corte_hz, "low") * e, t0, vol / len(notas) / 2, (j - 1) * 0.6)

def piano(n, t0, vol, pan=0.0):
    x = eje(3.0)
    y = sum(np.sin(2 * np.pi * hz(n) * h * (1 + 0.0004 * h * h) * x) * np.exp(-x * (1.1 + 0.9 * h)) / h ** 1.4 for h in range(1, 7))
    pon(mus, y * np.minimum(1, x / 0.004), t0, vol, pan)

def golpe(t0, vol, f0=130, f1=44, dec=0.35, dest=None, aire=0.25):
    x = eje(dec * 5)
    y = np.sin(2 * np.pi * np.cumsum(f1 + (f0 - f1) * np.exp(-x * 28)) / SR) * np.exp(-x / dec)
    y += filt(rng.standard_normal(len(x)), 900, "low") * np.exp(-x / 0.05) * aire
    pon(mus if dest is None else dest, y, t0, vol)

def impacto(t0, vol):
    golpe(t0, vol, 95, 31, 1.1, sfx, 0.9)
    x = eje(2.5); pon(sfx, filt(rng.standard_normal(len(x)), [200, 3500], "band") * np.exp(-x / 0.45), t0, vol * 0.35)

def whoosh(tc, vol=0.3, d=0.6):
    x = eje(d); u = x / d
    y = filt(rng.standard_normal(len(x)), [350, 4200], "band") * np.where(u < 0.7, (u / 0.7) ** 3, ((1 - u) / 0.3) ** 1.5)
    k = np.linspace(-0.8, 0.8, len(x)); i = int((tc - d * 0.7) * SR)
    if i < 0: return
    n = min(len(x), N - i); sfx[i:i + n] += np.stack([y * (1 - k) / 1.8, y * (1 + k) / 1.8], 1)[:n] * vol

def subida(t0, t1, vol):
    x = eje(t1 - t0); u = x / (t1 - t0)
    y = np.sin(2 * np.pi * np.cumsum(110 * 2 ** (2.2 * u)) / SR) * 0.35 + filt(rng.standard_normal(len(x)), [500, 6000], "band") * 0.6
    y *= u ** 2.5; y[-400:] *= np.linspace(1, 0, 400); pon(sfx, y, t0, vol)

def tic(t0, vol, alto):
    x = eje(0.06); pon(seco, np.sin(2 * np.pi * (2300 if alto else 1750) * x) * np.exp(-x / 0.007) + filt(rng.standard_normal(len(x)), 3000, "high") * np.exp(-x / 0.003) * 0.5, t0, vol)

def alarma(t0, vol):
    for j in range(3):
        x = eje(0.09); pon(seco, np.sin(2 * np.pi * 1976 * x) * np.minimum(1, np.minimum(x, 0.09 - x) / 0.006), t0 + j * 0.14, vol)

RE, SIb, FA, DO, SOL = [38, 45, 50, 53, 57], [34, 46, 50, 53, 58], [41, 45, 48, 53, 57], [36, 43, 48, 52, 60], [43, 47, 50, 55, 59]
REM = [38, 45, 50, 54, 57, 62]
cinco = t("Alarma", 2)
# 1-2 · Habitación a oscuras: zumbido grave, reloj, piano suelto
cuerdas([26, 38, 45], 0, C["Lluvia"], 0.55, 420, 0.3, 1.2)
for j in range(int(C["Lluvia"] / 0.5)): tic(0.05 + j * 0.5, 0.10, j % 2 == 0)
alarma(cinco, 0.10); impacto(0.0, 0.55); golpe(cinco, 0.5, 90, 36, 0.8, sfx)
for k, (n, d) in enumerate([(62, 0), (69, 1.1), (65, 2.3), (64, 3.5)]): piano(n, C["Cama"] + d, 0.20, (-1) ** k * 0.3)
golpe(t("Cama", 10), 0.55, 80, 33, 1.0, sfx)
# 3 · Lluvia
ll, di = t("Lluvia", 8), t("Lluvia", 9) - 0.12
x = eje(C["Ladrillos"] - ll + 0.8); amb = np.minimum(1, x / 0.7) * np.clip((x[-1] - x) / 0.8, 0, 1)
for lado in (-1, 1): pon(sfx, filt(rng.standard_normal(len(x)), [900, 9000], "band") * amb, ll - 0.1, 0.11, lado)
cuerdas(SIb, C["Lluvia"], di, 0.5, 600); cuerdas(RE, di, C["Ladrillos"], 0.75, 900, 0.2)
x = eje(3.0); pon(sfx, filt(rng.standard_normal(len(x)), 160, "low") * np.exp(-((x - 0.5) / 0.7) ** 2), ll - 0.2, 1.3)
impacto(di, 0.6)
ZANCADA = 10 / FPS
q = di
while q < C["Ladrillos"] - 0.1: golpe(q, 0.34, 150, 55, 0.12, aire=0.6); q += ZANCADA
# 4-5 · Construcción: ostinato que crece
compas, zona0, zona1 = 4 * 0.6, C["Ladrillos"], C["Levantate"] - 0.25
q, k = zona0, 0
while q < zona1:
    z = min(q + compas, zona1); u = (q - zona0) / (zona1 - zona0); ac = [RE, SIb, FA, DO][k % 4]
    cuerdas(ac, q, z, 0.5 + 0.4 * u, 700 + 1100 * u, 0.25, 0.35)
    for j in range(16):
        tq = q + j * 0.15
        if tq >= z: break
        x = eje(0.22); n = ac[[1, 3, 4, 3][j % 4]] + 12
        pon(mus, filt(2 * ((hz(n) * x) % 1) - 1, 900 + 1800 * u, "low") * np.exp(-x / 0.07), tq, 0.10 + 0.09 * u, 0.35 * (-1) ** j)
        if j % 4 == 0: golpe(tq, 0.38 + 0.3 * u)
        elif u > 0.45 and j in (6, 11, 14): golpe(tq, 0.3, 180, 70, 0.14)
    q += compas; k += 1
# Ladrillos: los primeros caen con las palabras; el resto acelera
LAD = [t("Ladrillos", 1), t("Ladrillos", 7), t("Ladrillos", 11), t("Ladrillos", 13)]
q, paso = t("Ladrillos", 14), 0.22
while q < C["Cien"] - 0.15 and len(LAD) < 400: LAD.append(q); q += paso; paso = max(0.0105, paso * 0.9)
for j, a in enumerate(LAD[:40]):
    golpe(a, 0.55 if j < 4 else 0.25, 210, 75, 0.09, sfx, 1.2)
golpe(t("Cien", 1), 0.35, 200, 60, 0.15, sfx)
x = eje(1.6); pon(sfx, np.sin(2 * np.pi * np.cumsum(330 * 2 ** (-2.2 * x / 1.6)) / SR) * np.exp(-x / 0.7), t("Cien", 7), 0.18); impacto(t("Cien", 7), 0.5)
for j in range(25): piano(62 + [0, 3, 7, 10, 12][j % 5] + 12 * (j // 10), t("Cien", 13) + j * 0.035, 0.06, (j % 5 - 2) / 3)
impacto(t("Cien", 13), 0.5)
# 6 · Silencio, tres golpes y el clímax
climax = t("Levantate", 9) - 0.03
cuerdas([26, 38], C["Levantate"], climax - 0.3, 0.5, 350, 0.6, 0.2)
for k in (2, 3, 4, 6): impacto(t("Levantate", k), 0.45 if k == 2 else 0.8)
subida(t("Levantate", 7) + 0.1, climax, 0.55)
impacto(climax, 1.1)
# 7 · Triunfo en re mayor
fin7 = t("Cima", 12) - 0.25
q, k = climax, 0
while q < fin7:
    z = min(q + compas, fin7); ac = [REM, [s - 2 if s in (53, 58) else s for s in [43, 47, 50, 55, 59, 62]], [45, 49, 52, 57, 61, 64], [35, 47, 50, 54, 59, 62]][k % 4]
    cuerdas(ac, q, z, 1.15, 2600, 0.12, 0.9); cuerdas([ac[-1] + 12], q, z, 0.28, 3500, 0.2, 0.9)
    for j in range(8):
        tq = q + j * 0.3
        if tq >= z: break
        if j in (0, 3, 4, 6): golpe(tq, 0.75 if j == 0 else 0.5)
        piano(ac[[2, 4, 5, 3][j % 4]] + 12, tq, 0.10, 0.3 * (-1) ** j)
    q += compas; k += 1
# Final: vuelve el reloj (enlaza con el principio)
cuerdas([26, 38, 45], fin7, TOTAL / FPS, 0.55, 420, 0.5, 0.01); piano(62, fin7 + 0.1, 0.22); piano(50, fin7 + 0.1, 0.2)
for j in range(20):
    if fin7 + 0.3 + j * 0.5 < TOTAL / FPS - 0.1: tic(fin7 + 0.3 + j * 0.5, 0.10, j % 2 == 0)
alarma(t("Cima", 14), 0.10)
for x_ in ids[1:]: whoosh(C[x_], 0.28)
whoosh(di, 0.3); whoosh(fin7, 0.35)

# --- Reverberación, ducking y mezcla ---
xi = eje(2.2); ir = np.stack([filt(rng.standard_normal(len(xi)), 5000, "low") * np.exp(-xi / 0.5) for _ in (0, 1)], 1); ir /= np.sqrt((ir ** 2).sum(0))
rev = lambda y, k: y + k * np.stack([fftconvolve(y[:, c], ir[:, c])[:N] for c in (0, 1)], 1)
mus, sfx = rev(mus, 0.35), rev(sfx, 0.25)
env = np.convolve(np.abs(voz), np.ones(4000) / 4000, "same"); env = np.minimum(1, env / 0.05)
env = np.convolve(env, np.ones(9000) / 9000, "same")[:, None]
mus *= 1 - 0.55 * env
rms = lambda y: np.sqrt((y ** 2).mean())
voz_st = np.stack([voz, voz], 1); voz_st = voz_st + 0.05 * (rev(voz_st, 1) - voz_st)
hablado = voz_st[np.abs(voz_st).max(1) > 0.02]
voz_st *= 0.215 / rms(hablado)
cama = mus * (0.078 / rms(mus)) + sfx * (0.066 / rms(sfx)) + seco * 0.5
# Limitador suave
lim = lambda y, m: np.tanh(y / m) * m
voz_st, cama = lim(voz_st, 0.8), lim(cama, 0.5)
cama[-int(0.12 * SR):] *= np.linspace(1, 0, int(0.12 * SR))[:, None]
sf.write(f"{P}/narracion.wav", voz_st[:, 0], SR); sf.write(f"{P}/musica-y-efectos.wav", cama, SR)

# --- Subtítulos: páginas de hasta 3 palabras que respetan la puntuación ---
paginas = []
for e in guion:
    frase = []
    for p in [p for p in palabras if p["esc"] == e["id"]]:
        frase.append(p)
        if p["t"][-1] in ".,":
            n = max(1, -(-len(frase) // 3)); tam = -(-len(frase) // n)
            paginas += [frase[i:i + tam] for i in range(0, len(frase), tam)]; frase = []
r = lambda s: round(s * FPS)
datos = {
    "escenas": {x: {"from": cortes[i], "dur": cortes[i + 1] - cortes[i], "palabras": [r(p["A"]) - cortes[i] for p in palabras if p["esc"] == x]} for i, x in enumerate(ids)},
    "subtitulos": [[{"texto": p["t"].strip(".,"), "ini": r(p["A"]), "fin": r(p["B"]), "escena": p["esc"]} for p in g] for g in paginas],
    "ladrillos": [r(a) - cortes[ids.index("Ladrillos")] for a in LAD],
}
with open(f"src/Motivacion/datos/{V}.ts", "w") as f:
    f.write("// Generado por scripts/motivacion/build.py. Tiempos en fotogramas (30 fps).\n")
    f.write(f"export const DURACION = {TOTAL};\n")
    for k, v in datos.items(): f.write(f"export const {k.upper()} = {json.dumps(v, ensure_ascii=False)};\n")
print("fotogramas", TOTAL, TOTAL / FPS, "s · ladrillos", len(LAD)); print(json.dumps(datos["escenas"]))
