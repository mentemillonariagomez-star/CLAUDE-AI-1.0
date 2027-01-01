"""Narración de un video motivacional, con el tiempo exacto de cada letra.

Uso: python3 voz.py <carpeta_del_guion> <voice_id> [modelo]

Genera en una sola toma (mejor entonación) <carpeta>/voz.mp3 y <carpeta>/tiempos.json.
En la nube el proxy añade la clave; en local usa ELEVENLABS_API_KEY.
"""
import base64
import json
import os
import sys
import urllib.request

carpeta, voz = sys.argv[1], sys.argv[2]
modelo = sys.argv[3] if len(sys.argv) > 3 else "eleven_multilingual_v2"
guion = json.load(open(f"{carpeta}/guion.json"))
cuerpo = {
    "text": "\n\n".join(e["text"] for e in guion),
    "model_id": modelo,
    "voice_settings": {"stability": 0.4, "similarity_boost": 0.8, "style": 0.35, "speed": 0.95},
}
if modelo != "eleven_multilingual_v2":
    cuerpo["language_code"] = "es"
    cuerpo["voice_settings"] = {"stability": 0.5}
pet = urllib.request.Request(
    f"https://api.elevenlabs.io/v1/text-to-speech/{voz}/with-timestamps?output_format=mp3_44100_128",
    data=json.dumps(cuerpo).encode(),
    headers={"Content-Type": "application/json", "xi-api-key": os.environ.get("ELEVENLABS_API_KEY", "proxy-injected")},
)
try:
    r = json.load(urllib.request.urlopen(pet))
except urllib.error.HTTPError as e:
    sys.exit(f"{e.code} {e.read().decode()[:500]}")
open(f"{carpeta}/voz.mp3", "wb").write(base64.b64decode(r["audio_base64"]))
json.dump(r["alignment"], open(f"{carpeta}/tiempos.json", "w"), ensure_ascii=False)
print("duración", r["alignment"]["character_end_times_seconds"][-1])
