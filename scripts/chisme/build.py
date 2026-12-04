"""Prepara el audio y los tiempos de un video "Chisme de crianza" (src/Chisme).

Uso: python3 scripts/chisme/build.py <slug> [tempo=1.05] [pausa_max=0.32]
Lee   scripts/chisme/<slug>/voz.mp3 y voz.stt.json (transcripción ElevenLabs palabra a palabra)
Crea  public/chisme/<slug>/narracion.wav, public/chisme/<slug>/musica.wav
      src/Chisme/<slug>.datos.json  ({palabras:[{t, f}], total})
Solo necesita numpy y ffmpeg.
"""
import json, subprocess, sys, tempfile, wave
from pathlib import Path
import numpy as np

RAIZ = Path(__file__).resolve().parents[2]
slug = sys.argv[1]
TEMPO = float(sys.argv[2]) if len(sys.argv) > 2 else 1.05
PAUSA = float(sys.argv[3]) if len(sys.argv) > 3 else 0.32
SR, FPS = 44100, 30
base = RAIZ / "scripts/chisme" / slug
pal = [w for w in json.load(open(base / "voz.stt.json"))["words"] if w["type"] == "word"]

tmp = Path(tempfile.mkdtemp())
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", base / "voz.mp3", "-ac", "1", "-ar", str(SR), tmp / "v.wav"], check=True)
with wave.open(str(tmp / "v.wav")) as w:
    x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768

# recortar pausas largas: lista de tramos (ini_orig, fin_orig, ini_nuevo)
tramos, partes, tn = [], [], 0.0
cursor = max(0.0, pal[0]["start"] - 0.08)
for i, w in enumerate(pal):
    sig = pal[i + 1]["start"] if i + 1 < len(pal) else min(len(x) / SR, w["end"] + 0.4)
    hueco = sig - w["end"]
    if hueco > PAUSA or i + 1 == len(pal):
        corte = w["end"] + min(hueco, PAUSA) / 2
        seg = x[int(cursor * SR):int(corte * SR)].copy()
        n = min(int(0.012 * SR), len(seg) // 2)
        seg[:n] *= np.linspace(0, 1, n); seg[-n:] *= np.linspace(1, 0, n)
        tramos.append((cursor, corte, tn))
        sil = np.zeros(int(min(hueco, PAUSA) / 2 * SR))
        partes += [seg, sil]; tn += (len(seg) + len(sil)) / SR
        cursor = sig - min(hueco, PAUSA) / 2
voz = np.concatenate(partes)


def nuevo(t):
    for a, b, t0 in tramos:
        if a <= t <= b:
            return (t0 + t - a) / TEMPO
    return min(tramos, key=lambda m: abs(m[0] - t))[2] / TEMPO


out = RAIZ / "public/chisme" / slug
out.mkdir(parents=True, exist_ok=True)
with wave.open(str(tmp / "c.wav"), "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.clip(voz, -1, 1) * 32767).astype(np.int16).tobytes())
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp / "c.wav", "-af", f"atempo={TEMPO},loudnorm=I=-14:TP=-1.5", "-ar", str(SR), out / "narracion.wav"], check=True)
dur = len(voz) / SR / TEMPO
total = round((dur + 1.2) * FPS)

palabras = [{"t": w["text"], "f": round(nuevo(w["start"]) * FPS), "e": round(nuevo(w["end"]) * FPS)} for w in pal]
json.dump({"total": total, "palabras": palabras}, open(RAIZ / f"src/Chisme/{slug}.datos.json", "w"), ensure_ascii=False)

# música: piano/pad suave e intrigante en Re menor, 80 BPM, con ducking bajo la voz
N = int(total / FPS * SR); tt = np.arange(N) / SR
nota = lambda n: 440 * 2 ** ((n - 69) / 12)
mus = np.zeros(N)
beat = 60 / 80; comp = beat * 4
prog = [[50, 53, 57], [46, 50, 53], [43, 46, 50], [45, 49, 52]]  # Dm Bb Gm A
t0, k = 0.0, 0
while t0 < N / SR:
    ac = prog[k % 4]
    i0 = int(t0 * SR); i1 = min(N, int((t0 + comp) * SR)); xx = tt[i0:i1] - t0
    pad = sum(np.sin(2 * np.pi * nota(n) * xx) + 0.3 * np.sin(2 * np.pi * nota(n) * 2 * xx) for n in ac) / 3
    mus[i0:i1] += pad * np.minimum(1, np.minimum(xx / 0.4, (comp - xx) / 0.4)) * 0.18
    for b in range(8):  # arpegio tipo piano
        ts = t0 + b * beat / 2; j0 = int(ts * SR)
        if j0 >= N: break
        m = min(int(1.2 * SR), N - j0); xs = np.arange(m) / SR
        f = nota(ac[[0, 1, 2, 1][b % 4]] + 12)
        mus[j0:j0 + m] += (np.sin(2 * np.pi * f * xs) + 0.4 * np.sin(4 * np.pi * f * xs)) * np.exp(-xs * 4) * 0.12
    j0 = int(t0 * SR); m = min(int(0.5 * SR), N - j0); xs = np.arange(m) / SR
    mus[j0:j0 + m] += np.sin(2 * np.pi * (40 + 60 * np.exp(-xs * 30)) * xs) * np.exp(-xs * 7) * 0.35
    t0 += comp; k += 1
v = np.zeros(N)
with wave.open(str(out / "narracion.wav")) as w:
    vv = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(float) / 32768
v[:min(N, len(vv))] = np.abs(vv[:N])
win = int(0.3 * SR)
hab = np.clip(np.convolve(v, np.ones(win) / win, "same") / 0.03, 0, 1)
mus *= 1 - 0.6 * hab
fade = np.ones(N); nf = int(1.0 * SR); fade[-nf:] = np.linspace(1, 0, nf); mus *= fade
mus = mus / np.max(np.abs(mus)) * 0.32
with wave.open(str(out / "musica.wav"), "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((mus * 32767).astype(np.int16).tobytes())
print(f"voz {dur:.2f}s · video {total / FPS:.2f}s ({total} frames) · {len(palabras)} palabras")
