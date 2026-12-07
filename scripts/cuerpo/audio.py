"""Música original + efectos para los videos "100 días" (src/Cuerpo100).

Uso: python3 scripts/cuerpo/audio.py <slug>     (lee src/Cuerpo100/<slug>.json)
Escribe public/cuerpo/<slug>/musica-y-efectos.wav. Solo necesita numpy.
Al publicar en TikTok/Reels se puede bajar este audio y poner un sonido en tendencia.
"""
import json, sys, wave
from pathlib import Path
import numpy as np

RAIZ = Path(__file__).resolve().parents[2]
slug = sys.argv[1] if len(sys.argv) > 1 else "plancha"
g = json.load(open(RAIZ / f"src/Cuerpo100/{slug}.json"))
FPS, SR = 30, 44100
cortes, t = [], 0
for toma in g["tomas"]:
    cortes.append((t / FPS, toma)); t += toma["dur"]
FIN = t / FPS
N = int(FIN * SR) + SR
tt = np.arange(N) / SR
rng = np.random.default_rng(7)
mus, sfx = np.zeros(N), np.zeros(N)
nota = lambda n: 440 * 2 ** ((n - 69) / 12)


def env(n, a, d):
    x = np.arange(n) / SR
    return np.minimum(1, x / a) * np.exp(-x / d)


def tono(dest, t0, f, dur, vol, a=0.005, d=0.3, arm=(1, 0.5, 0.25)):
    i0 = int(t0 * SR); n = min(int(dur * SR), N - i0)
    if n <= 0: return
    x = np.arange(n) / SR
    y = sum(np.sin(2 * np.pi * f * (h + 1) * x) * w for h, w in enumerate(arm))
    dest[i0:i0 + n] += y * env(n, a, d) * vol


def bombo(t0, vol):
    i0 = int(t0 * SR); n = min(int(0.4 * SR), N - i0)
    if n <= 0: return
    x = np.arange(n) / SR; fr = 45 + 110 * np.exp(-x * 35)
    mus[i0:i0 + n] += np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-x * 9) * vol


def ruido(dest, t0, dur, vol, d, agudo=True):
    i0 = int(t0 * SR); n = min(int(dur * SR), N - i0)
    if n <= 0: return
    y = rng.standard_normal(n)
    if agudo: y = np.diff(np.concatenate([[0], y]))
    dest[i0:i0 + n] += y * env(n, 0.002, d) * vol


def barrido(t0, dur, vol):  # "whoosh" de corte
    i0 = int(t0 * SR); n = min(int(dur * SR), N - i0)
    if n <= 0: return
    y = rng.standard_normal(n); k = np.linspace(0.02, 0.5, n)
    out = np.zeros(n); acc = 0.0
    for i in range(n):
        acc += k[i] * (y[i] - acc); out[i] = acc
    sfx[i0:i0 + n] += out * np.sin(np.linspace(0, np.pi, n)) * vol


# --- música: 100 BPM, La menor, oscura -> luminosa en la segunda mitad ---
# el guion puede pedir otra mezcla: "musica": {"bpm": 92, "transponer": 5}
_m = g.get("musica", {})
BPM = _m.get("bpm", 100); beat = 60 / BPM; compas = beat * 4
prog = [[n + _m.get("transponer", 0) for n in ac] for ac in [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]]]  # Am F C G
mitad = FIN * 0.48
k = 0; tb = 0.0
while tb < FIN:
    ac = prog[k % 4]
    for n_ in ac:
        tono(mus, tb, nota(n_), compas, 0.06 if tb < mitad else 0.08, a=0.25, d=2.5, arm=(1, 0.3, 0.1))
    tono(mus, tb, nota(ac[0] - 24), compas, 0.22, a=0.01, d=1.2, arm=(1, 0.2))
    for b in range(4):
        tq = tb + b * beat
        if tq >= FIN: break
        bombo(tq, 0.55 if b % 2 == 0 else 0.35)
        ruido(mus, tq + beat / 2, 0.06, 0.05, 0.02)
        if tq > mitad:  # arpegio cuando llega el progreso
            for q in range(2):
                tono(mus, tq + q * beat / 2, nota(ac[(b + q) % 3] + 12), 0.4, 0.05, d=0.18)
    k += 1; tb += compas

# --- efectos ---
for t0, toma in cortes:
    barrido(max(0, t0 - 0.12), 0.24, 0.35)
    if toma["escena"] == "sala" and toma.get("t") and toma["t"][1] > toma["t"][0]:
        for s in np.arange(0.15, toma["dur"] / FPS, 1 / 3):
            tono(sfx, t0 + s, 2400, 0.03, 0.02 if g.get("voz") else 0.05, d=0.01)
    if toma.get("golpe"):
        tg = t0 + toma["golpe"] / FPS + 0.15
        bombo(tg, 1.0); ruido(sfx, tg, 0.3, 0.5, 0.08, agudo=False)
    if toma["escena"] == "hoja":
        for j in range(6):
            ruido(sfx, t0 + 0.1 + j * 0.1, 0.06, 0.12, 0.02)
    if toma.get("meta"):
        for j, n_ in enumerate([76, 79, 84]):
            tono(sfx, t0 + 0.1 + j * 0.09, nota(n_), 1.2, 0.18, d=0.6)
    if toma["escena"] == "columna" and toma.get("modo") == "blindada":
        tono(sfx, t0 + 0.1, nota(88), 1.0, 0.08, a=0.2, d=0.5)

# --- si hay narración: bajar música/efectos mientras se habla (ducking) ---
voz_wav = RAIZ / f"public/cuerpo/{slug}/narracion.wav"
if g.get("voz") and voz_wav.exists():
    with wave.open(str(voz_wav)) as w:
        v = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(float) / 32768
    v = np.pad(np.abs(v), (0, max(0, N - len(v))))[:N]
    win = int(0.15 * SR)
    envv = np.convolve(v, np.ones(win) / win, mode="same")
    habla = np.clip(envv / 0.02, 0, 1)
    k_suave = int(0.25 * SR)
    habla = np.convolve(habla, np.ones(k_suave) / k_suave, mode="same")
    mus *= 1 - 0.55 * habla
    sfx *= 1 - 0.35 * habla

mix = mus * 0.5 + sfx * 0.7
fade = np.ones(N); nf = int(0.6 * SR); fin_i = int(FIN * SR)
fade[fin_i - nf:fin_i] = np.linspace(1, 0, nf); fade[fin_i:] = 0
mix = (mix * fade)[:fin_i]
mix = mix / np.max(np.abs(mix)) * (0.45 if g.get("voz") else 0.9)
salida = RAIZ / f"public/cuerpo/{slug}/musica-y-efectos.wav"
salida.parent.mkdir(parents=True, exist_ok=True)
with wave.open(str(salida), "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((mix * 32767).astype(np.int16).tobytes())
print("ok", salida, round(FIN, 2), "s")
