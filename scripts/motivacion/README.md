# Videos motivacionales

Guion original, voz de ElevenLabs y música y efectos sintetizados (sin derechos de terceros).

1. Escribe `scripts/motivacion/<video>/guion.json`.
2. Voz: `python3 scripts/motivacion/voz.py scripts/motivacion/<video> <voice_id> eleven_v4`
   (`disciplina` usa Brian: `nPczCjzI2devNBz1zQrb`). Gasta créditos.
3. Audio y tiempos: `python3 scripts/motivacion/build.py <video>` (necesita `numpy scipy soundfile` y `ffmpeg`).
   Las pausas y los efectos de `build.py` están escritos para las escenas de `disciplina`; adáptalos a cada guion.
4. Video: `npx remotion render src/Motivacion/entrada.ts MotivacionDisciplina out/disciplina.mp4`

El plan gratuito de ElevenLabs no incluye uso comercial: para monetizar hace falta un plan de pago.
