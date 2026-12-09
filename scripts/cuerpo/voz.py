"""Sincroniza un video "100 días" con una narración de ElevenLabs.

Uso:
  python3 scripts/cuerpo/voz.py <slug> <voz.mp3> [tempo=1.1] [pausa_max=0.28]

- Transcribe la voz con ElevenLabs (palabra a palabra), acorta las pausas largas
  y acelera un poco (sin cambiar el tono) para el ritmo de TikTok.
- Cada toma de src/Cuerpo100/<slug>.json lleva "palabra": índice de la palabra
  con la que empieza. Se escribe src/Cuerpo100/<slug>-voz.json con las nuevas
  duraciones y public/cuerpo/<slug>-voz/narracion.wav.
- Después: python3 scripts/cuerpo/audio.py <slug>-voz  (música con ducking).
Necesita numpy, ffmpeg y el paquete elevenlabs (scripts/elevenlabs).
"""
import json, subprocess, sys, tempfile, wave
from pathlib import Path
import numpy as np

RAIZ = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(RAIZ / "scripts/elevenlabs"))

slug, mp3 = sys.argv[1], sys.argv[2]
TEMPO = float(sys.argv[3]) if len(sys.argv) > 3 else 1.1
PAUSA = float(sys.argv[4]) if len(sys.argv) > 4 else 0.28
SR, FPS = 44100, 30
guion = json.load(open(RAIZ / f"src/Cuerpo100/{slug}.json"))

# 1) transcripción palabra a palabra
cache = Path(mp3).with_suffix(".stt.json")
if cache.exists():
    stt = json.load(open(cache))
else:
    from cliente import cliente
    with open(mp3, "rb") as f:
        r = cliente().speech_to_text.convert(file=f, model_id="scribe_v1", language_code="spa")
    stt = {"words": [{"text": w.text, "start": w.start, "end": w.end, "type": w.type} for w in r.words]}
    json.dump(stt, open(cache, "w"), ensure_ascii=False)
pal = [w for w in stt["words"] if w["type"] == "word"]

# 2) audio -> numpy
tmp = Path(tempfile.mkdtemp())
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", mp3, "-ac", "1", "-ar", str(SR), tmp / "v.wav"], check=True)
with wave.open(str(tmp / "v.wav")) as w:
    x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768

# 3) acortar pausas entre palabras (con fundido para evitar clics)
trozos, mapa, t_nuevo = [], [], 0.0
ini = max(0.0, pal[0]["start"] - 0.06)
cursor = ini
for i, w in enumerate(pal):
    fin_hueco = pal[i + 1]["start"] if i + 1 < len(pal) else min(len(x) / SR, w["end"] + 0.25)
    hueco = fin_hueco - w["end"]
    if hueco > PAUSA or i + 1 == len(pal):
        corte = w["end"] + min(hueco, PAUSA) / 2
        seg = x[int(cursor * SR):int(corte * SR)].copy()
        n = min(int(0.012 * SR), len(seg) // 2)
        seg[:n] *= np.linspace(0, 1, n); seg[-n:] *= np.linspace(1, 0, n)
        mapa.append((cursor, corte, t_nuevo))
        trozos.append(seg); trozos.append(np.zeros(int(min(hueco, PAUSA) / 2 * SR)))
        t_nuevo += (len(seg) + len(trozos[-1])) / SR
        cursor = fin_hueco - min(hueco, PAUSA) / 2 if i + 1 < len(pal) else corte
        if i + 1 < len(pal):
            trozos.append(np.zeros(0))
voz = np.concatenate(trozos)


def nuevo(t):  # tiempo original -> tiempo final (tras recortar y acelerar)
    for a, b, tn in mapa:
        if a <= t <= b:
            return (tn + t - a) / TEMPO
    return min(mapa, key=lambda m: abs(m[0] - t))[2] / TEMPO


# 4) acelerar sin cambiar tono
with wave.open(str(tmp / "c.wav"), "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.clip(voz, -1, 1) * 32767).astype(np.int16).tobytes())
salida = RAIZ / f"public/cuerpo/{slug}-voz/narracion.wav"
salida.parent.mkdir(parents=True, exist_ok=True)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp / "c.wav", "-af", f"atempo={TEMPO},loudnorm=I=-14:TP=-1.5", "-ar", str(SR), salida], check=True)
dur_voz = len(voz) / SR / TEMPO

# 5) nuevas duraciones de cada toma
LEAD = 0.1
inicios = [0] + [round(max(0, nuevo(pal[t["palabra"]]["start"]) - LEAD) * FPS) for t in guion["tomas"][1:]]
fin = round((dur_voz + 0.9) * FPS)
nuevo_guion = dict(guion, voz=True, tomas=[])
for i, t in enumerate(guion["tomas"]):
    hasta = inicios[i + 1] if i + 1 < len(inicios) else fin
    toma = dict(t, dur=hasta - inicios[i])
    if "golpe" in toma:  # el golpe cae en "rindes"
        gp = t.get("golpePalabra", t["palabra"] + 2)
        toma["golpe"] = max(3, round((nuevo(pal[gp]["start"]) - LEAD) * FPS) - inicios[i])
    nuevo_guion["tomas"].append(toma)
if guion.get("pro"):  # subtítulos palabra a palabra
    nuevo_guion["palabras"] = [{"w": w["text"], "f": round(nuevo(w["start"]) * FPS)} for w in pal]
json.dump(nuevo_guion, open(RAIZ / f"src/Cuerpo100/{slug}-voz.json", "w"), ensure_ascii=False, indent=1)
print(f"voz {dur_voz:.2f}s · video {fin / FPS:.2f}s ({fin} frames)")
