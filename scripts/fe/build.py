"""Tres mezclas (audio original + efectos) y tiempos para las versiones de "Fe".

Uso (desde la raíz): python3 scripts/fe/build.py
"""
import json
import subprocess

import numpy as np
import soundfile as sf
from fontTools.ttLib import TTFont
from scipy.signal import butter, fftconvolve, sosfilt

SR, FPS, DUR, CORTE = 44100, 30, 74.0, 72.15  # tras CORTE solo queda la sintonía de TikTok
P = json.load(open("scripts/fe/palabras.json"))
T = [p[1] for p in P]
N = int(DUR * SR)
subprocess.run("ffmpeg -v error -y -i scripts/fe/audio-original.mp3 -ar 44100 /tmp/fe.wav", shell=True, check=True)
orig, _ = sf.read("/tmp/fe.wav")
base = np.zeros((N, 2)); n = int(CORTE * SR); base[:n] = orig[:n]
base[n - 9000:n] *= np.linspace(1, 0, 9000)[:, None]
rng = np.random.default_rng(3)
eje = lambda d: np.arange(int(d * SR)) / SR
filt = lambda y, f, t: sosfilt(butter(2, f, t, fs=SR, output="sos"), y)
ruido = lambda x: rng.standard_normal(len(x))
def ir(d, k):
    x = eje(d); r = np.stack([filt(ruido(x), 6000, "low") * np.exp(-x / k) for _ in (0, 1)], 1); return r / np.sqrt((r ** 2).sum(0))
def reverb(y, i, k): return y + k * np.stack([fftconvolve(y[:, c], i[:, c])[:N] for c in (0, 1)], 1)
# Cola de reverberación para que el final no se corte en seco
cola = np.zeros_like(base); cola[n - SR:n] = base[n - SR:n]
base += reverb(cola, ir(2.5, 0.7), 1) * 0.35 - cola * 0.35

class Pista:
    def __init__(s): s.y = np.zeros((N, 2))
    def pon(s, y, t, v, pan=0.0):
        i = int(t * SR)
        if i < 0: y, i = y[-i:], 0
        y = y[:max(0, N - i)]; s.y[i:i + len(y), 0] += y * v * (1 - max(0, pan)); s.y[i:i + len(y), 1] += y * v * (1 + min(0, pan))
    def golpe(s, t, v=1.0, f=38, d=0.9):
        x = eje(d * 3); s.pon(np.sin(2 * np.pi * np.cumsum(f + 80 * np.exp(-x * 26)) / SR) * np.exp(-x / d * 2) + filt(ruido(x), 1500, "low") * np.exp(-x / 0.06) * 0.6, t, v)
    def whoosh(s, t, v=0.5, d=0.6, b=(350, 4500)):
        x = eje(d); u = x / d; s.pon(filt(ruido(x), b, "band") * np.where(u < .7, (u / .7) ** 3, ((1 - u) / .3) ** 1.5), t - d * .7, v, rng.uniform(-.5, .5))
    def clic(s, t, v=0.5):
        x = eje(0.09); s.pon(filt(ruido(x), [1200, 7000], "band") * np.exp(-x / 0.012) + np.sin(2 * np.pi * 190 * x) * np.exp(-x / 0.03), t, v, rng.uniform(-.4, .4))
    def brillo(s, t, v=0.3, d=1.6):
        for j in range(16): x = eje(0.5); s.pon(np.sin(2 * np.pi * rng.uniform(3500, 8500) * x) * np.exp(-x / 0.12) * np.minimum(1, x / .004), t + rng.uniform(0, d) ** 1.3, v * rng.uniform(.2, 1) * .3, rng.uniform(-.9, .9))
    def ambiente(s, a, b, v, banda):
        x = eje(b - a)
        e = np.minimum(1, x / .6) * np.clip((x[-1] - x) / .6, 0, 1)
        for p in (-1, 1): s.pon(filt(ruido(x), banda, "band") * e, a, v, p)
    def subida(s, a, b, v):
        x = eje(b - a); s.pon(filt(ruido(x), [600, 7000], "band") * (x / (b - a)) ** 2.6, a, v)
    def trueno(s, t, v):
        x = eje(3); s.pon(filt(ruido(x), 170, "low") * np.exp(-((x - .35) / .7) ** 2) * 3, t, v)

def mezcla(nombre, p, nivel, k):
    fx = reverb(p.y, ir(1.8, 0.4), k); fx *= nivel / (np.abs(fx).max() + 1e-9)
    y = base * 0.85 + fx; y = np.tanh(y / 0.95) * 0.9
    y[-9000:] *= np.linspace(1, 0, 9000)[:, None]
    sf.write(f"/tmp/fe-{nombre}.wav", y, SR)
    subprocess.run(f"ffmpeg -v error -y -i /tmp/fe-{nombre}.wav -b:a 256k public/fe/{nombre}.mp3", shell=True, check=True)

# 1 · Cine: cortes con aire, tormenta, golpes graves
c = Pista()
for i in (12, 29, 53, 63, 89, 109, 118, 128, 134, 146, 147, 148, 152, 169): c.whoosh(T[i] - .13, .55)
c.brillo(T[2], .5); c.ambiente(T[29] - .2, T[49], .10, [700, 8000]); c.trueno(T[31], 1.0); c.golpe(T[31], .9); c.trueno(T[43], .7)
c.brillo(T[50], .6); c.golpe(T[60], .8); c.golpe(T[89], .5); c.golpe(T[91], .5); c.golpe(T[94], .5); c.golpe(T[103], .6)
c.brillo(T[114], .7); c.golpe(T[122], .9); c.golpe(T[125], 1); c.golpe(T[132], 1, 32, 1.3); c.ambiente(T[134], T[146], .07, [200, 1500])
for i in (146, 147, 148): c.golpe(T[i], .9)
c.subida(T[155], T[159], .5); c.brillo(T[159], .8); c.golpe(T[159], .7); c.golpe(T[175], 1, 34, 1.3); c.brillo(T[175], .7); c.golpe(T[196], 1, 34, 1.4)
mezcla("cine", c, 0.34, .35)
# 2 · Tipografía: un clic por palabra, golpes secos en las importantes
b = Pista()
for i, t in enumerate(T): b.clic(t, .28)
for i in (4, 11, 16, 25, 31, 34, 43, 52, 60, 70, 72, 88, 90, 92, 95, 108, 117, 118, 122, 125, 130, 133, 134, 141, 146, 147, 148, 161, 168, 172, 175, 178, 181, 188, 189, 196): b.golpe(T[i], .8, 48, .32)
for i in (8, 12, 19, 29, 35, 44, 53, 63, 71, 80, 89, 103, 109, 118, 122, 128, 134, 137, 152, 162, 169, 173, 179, 187, 190): b.whoosh(T[i] - .08, .35, .28, (700, 7000))
mezcla("tipo", b, 0.36, .08)
# 3 · Luz: barridos etéreos y destellos en cada transformación
l = Pista()
for i in (0, 12, 22, 29, 44, 57, 63, 71, 80, 89, 103, 109, 118, 122, 128, 134, 146, 147, 148, 152, 162, 173, 179, 190): l.whoosh(T[i] + .15, .5, 1.3, (900, 9000)); l.brillo(T[i], .55)
for i in (31, 60, 122, 133, 159, 175, 196): l.golpe(T[i], .8, 34, 1.2)
mezcla("luz", l, 0.30, .7)

f = TTFont("public/fe/ArchivoBlack.woff2"); cm, hm, u = f.getBestCmap(), f["hmtx"], f["head"].unitsPerEm
anchos = {ch: round(hm[cm[ord(ch)]][0] / u, 3) for ch in "ABCDEFGHIJKLMNÑOPQRSTUVWXYZÁÉÍÓÚ¿?,. "}
with open("src/Fe/datos.ts", "w") as o:
    o.write("// Generado por scripts/fe/build.py\n")
    o.write(f"export const DURACION = {int(DUR * FPS)};\n")
    o.write("// [texto, fotograma inicial, fotograma final]\n")
    o.write(f"export const PALABRAS: [string, number, number][] = {json.dumps([[p[0], round(p[1] * FPS), round(p[2] * FPS)] for p in P], ensure_ascii=False)};\n")
    o.write(f"export const ANCHOS: Record<string, number> = {json.dumps(anchos, ensure_ascii=False)};\n")
