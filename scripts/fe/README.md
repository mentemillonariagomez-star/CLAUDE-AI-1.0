# "Fe": un audio, tres estilos

| ID | Estilo | Código |
| --- | --- | --- |
| `FeCine` | Cine ilustrado: 13 escenas con siluetas | `src/Fe/Cine.tsx` |
| `FeTipo` | Tipografía en movimiento | `src/Fe/Tipo.tsx` |
| `FeLuz` | 6.200 partículas que forman figuras | `src/Fe/Luz.tsx` |

- `palabras.json`: tiempos por palabra (transcripción de ElevenLabs).
- `python3 scripts/fe/build.py` crea las mezclas de `public/fe/` y `src/Fe/datos.ts`
  (necesita `numpy scipy soundfile fonttools brotli` y `ffmpeg`).
- `npx remotion render src/Motivacion/entrada.ts FeCine out/FeCine.mp4`

El audio original (`audio-original.mp3`) procede de un video de TikTok y su autor no está
identificado: confirma los derechos antes de publicar. No se sube al repositorio, ni las mezclas.
