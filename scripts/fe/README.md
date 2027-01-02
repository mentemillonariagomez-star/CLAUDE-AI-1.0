# "Fe": un audio, tres estilos

| ID | Estilo | Código |
| --- | --- | --- |
| `FeCine` | Cine ilustrado: 13 escenas con siluetas | `src/Fe/Cine.tsx` |
| `FeCine3D` | Cine en 3D (versión elegida y mejorada) | `src/Fe3D/` |
| `FeTipo` | Tipografía en movimiento | `src/Fe/Tipo.tsx` |
| `FeLuz` | 6.200 partículas que forman figuras | `src/Fe/Luz.tsx` |

- `palabras.json`: tiempos por palabra (transcripción de ElevenLabs).
- `python3 scripts/fe/build.py` crea las mezclas de `public/fe/` y `src/Fe/datos.ts`
  (necesita `numpy scipy soundfile fonttools brotli` y `ffmpeg`).
- `npx remotion render src/Motivacion/entrada.ts FeCine out/FeCine.mp4`

El audio original (`audio-original.mp3`) procede de un video de TikTok y su autor no está
identificado: confirma los derechos antes de publicar. No se sube al repositorio, ni las mezclas.

## FeCine3D

Motor propio sobre three.js/WebGL2, sin modelos ni texturas descargadas:

- **Geometría procedural** (`geometria.ts`): personaje y manos por campos de distancia, rocas, montañas, árbol, escalera.
- **Texturas PBR** (`ruido.ts`): color, relieve, rugosidad y oclusión de 8 materiales; luz GGX.
- **Dispersión atmosférica, niebla, nubes y fuego volumétricos, partículas y desenfoque de movimiento** (`glsl.ts`).
- Escenas y cámara en `escenas.ts`; la tubería de dibujo, en `motor.ts`.

`npx remotion render src/Motivacion/entrada.ts FeCine3D out/FeCine3D.mp4 --gl=swangle --concurrency=2 --timeout=110000`

`calidad` (0 a 1) es la resolución interna del 3D. Sin tarjeta gráfica tarda unos 2 s por fotograma a 0,8;
con tarjeta, usa `--gl=angle` y `calidad: 1`.
