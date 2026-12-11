"""Corta una narración de ElevenLabs (un MP3 por video) en un WAV por frase, con el formato de frases.json
que espera build.py. Los cortes salen de los tiempos por palabra que devuelve ElevenLabs.
Uso: python cortar_elevenlabs.py <base>/<slug> <url_mp3> <cortes separados por coma> <fin>
Cortes: segundos entre una frase y la siguiente (n_frases - 1 valores)."""
import json, re, subprocess, sys, numpy as np, soundfile as sf
d, url, cortes, fin = sys.argv[1], sys.argv[2], [float(x) for x in sys.argv[3].split(",")], float(sys.argv[4])
out = d + "/out"; subprocess.run(["mkdir", "-p", out], check=True)
mp3 = out + "/voz.mp3"
subprocess.run(["curl", "-sSfL", "-o", mp3, url], check=True)
subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", mp3, "-ac", "1", "-ar", "24000", out + "/voz.wav"], check=True)
a, sr = sf.read(out + "/voz.wav")
segs = json.load(open(d + "/guion.json"))
frases = [(si, f) for si, s in enumerate(segs) for f in re.split(r'(?<=[.,:])\s+', s["text"]) if f]
assert len(frases) == len(cortes) + 1, (len(frases), len(cortes))
lim = [0.0] + cortes + [fin + 0.08]
res = {s["id"]: [] for s in segs}; cnt = {}
for i, (si, f) in enumerate(frases):
    x = a[int(lim[i] * sr):int(lim[i + 1] * sr)]
    idx = np.where(np.abs(x) > 0.012)[0]
    x = x[max(idx[0] - 150, 0): idx[-1] + 600]
    fi = cnt.get(si, 0); cnt[si] = fi + 1
    fn = f"{out}/s{si:02d}_{fi}.wav"; sf.write(fn, x, sr)
    res[segs[si]["id"]].append({"text": f, "file": fn, "dur": len(x) / sr})
json.dump([{"id": k, "frases": v} for k, v in res.items()], open(out + "/frases.json", "w"), ensure_ascii=False, indent=1)
print(d.split("/")[-1], "frases", len(frases), "dur", round(len(a) / sr, 2))
