# Cubo Curioso

59 videos verticales (9:16, ~30–37 s) de datos curiosos con la mascota del canal: un cubo con cara, barba y lentes
(`DISFRAZ` en `src/Cubo/CuboCurioso.tsx`; la barba es `public/cubo/barba.png`).

Edición: el título cae palabra por palabra con sacudida de cámara; cada dato entra con una transición de cubo,
una etiqueta con impacto y una tarjeta que gira en 3D; el dato increíble lleva subida, corte de música, destello y
confeti; las palabras clave (`enfasis` en `videos.json`) saltan en rosa con un «ding»; el cierre muestra la mano que
toca «Sígueme». Los momentos de cada efecto están en la plantilla y en `build.py` (mismas constantes).
Cada video sigue el orden de los guiones: pregunta gancho, tres datos y cierre con comentario.

- `videos.json`: los 59 videos (número, ID, título, color de fondo, iconos, palabra para comentar, palabras clave y el texto
  que se narra, con los números escritos en letras para que la voz los lea bien).
- Visual: `src/Cubo/CuboCurioso.tsx` (plantilla) y `src/Cubo/lista.ts` (generado).
- Iconos: [Twemoji](https://github.com/jdecked/twemoji) (CC-BY 4.0) en `public/cubo/emoji/`.

## Voz de ElevenLabs (todos los videos, 1–59)

Todos los videos (1 a 59) usan la voz «Dan – Upbeat, Dynamic and Friendly» de ElevenLabs (modelo `eleven_v4`): un MP3
por video con todo el guion, cortado por frases con `cortar_elevenlabs.py` usando los tiempos por palabra que da
ElevenLabs. Después se ejecutan `build.py` y `lista.py` como abajo.

## Rehacer la narración y los tiempos

Voz anterior (Kokoro), mezcla `em_alex` + `am_michael` a velocidad 1.1 (ver `scripts/viral/README.md`
para instalar Kokoro y sus modelos en `<base>/models`).

```console
python scripts/cubo/preparar.py <base>                       # <base>/<slug>/guion.json
python scripts/viral/tts.py <base>/<slug> "$(cat scripts/viral/voz.txt)" 1.1 <base>/<slug>/out
python scripts/cubo/build.py <base>/<slug> . <slug>          # public/cubo/<slug>/*.wav y src/Cubo/datos/<slug>.ts
python scripts/cubo/lista.py .                               # src/Cubo/lista.ts
```

Si grabas tu propia voz, reemplaza los WAV de `<base>/<slug>/out/` (uno por frase, mismos nombres) y vuelve a
ejecutar `build.py` y `lista.py`.
