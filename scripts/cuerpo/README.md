# Nicho "Cuerpo · 100 días"

Formato recreado a partir de un video de referencia (ducha fría 100 días): **sin narración**,
un texto corto por plano (~1 s), muñeco de palitos + planos "por dentro del cuerpo" + hoja de registro.

## Estructura que funciona (≈20 s, 18 planos)
1. **Gancho** (0–2 s): `1 MIN DE <HÁBITO> AL DÍA` → `DURANTE 100 DÍAS.` con rayos X.
2. **Dolor** (2–6 s): todo tiembla → plano del órgano/músculo "al límite" → `ME RINDO.`
3. **Constancia** (6–9 s): `OTRA VEZ.` / `CADA DÍA.` + primer cambio interno.
4. **Progreso** (9–16 s): `DÍA 30` → mejora interna → `DÍA 60` → `DÍA 100`.
5. **Recompensa + bucle** (16–20 s): `MISMO MINUTO.` (antes/después) → `OTRO TÚ.` → vuelve al día 1 (loop).

## Crear otro video del nicho
1. Copia `src/Cuerpo100/plancha.json` a `src/Cuerpo100/<slug>.json` y cambia textos, días y escenas
   (`sala`, `musculo`, `columna`, `hoja`, `fantasma`).
2. `python3 scripts/cuerpo/audio.py <slug>` → `public/cuerpo/<slug>/musica-y-efectos.wav`.
3. Exporta un componente en `src/Cuerpo100/Cuerpo100.tsx` (como `Plancha100Dias`), regístralo en
   `src/Root.tsx` y añade su ID a `TODOS` en el flujo de GitHub.

## Versión con voz (B)
1. Genera la voz en ElevenLabs con el guion (`plancha-guion-voz.txt`) y guárdala en `scripts/cuerpo/voces/<slug>.mp3`.
2. Cada toma del JSON lleva `"palabra"`: índice de la palabra con la que empieza.
3. `python3 scripts/cuerpo/voz.py <slug> scripts/cuerpo/voces/<slug>.mp3` → recorta pausas, acelera ×1,1,
   escribe `src/Cuerpo100/<slug>-voz.json` y `public/cuerpo/<slug>-voz/narracion.wav`.
4. `python3 scripts/cuerpo/audio.py <slug>-voz` → música con ducking bajo la voz.

## Al publicar
- La música es original (sin derechos). En TikTok/Reels baja su volumen y pon un **sonido en tendencia**:
  el video de referencia funciona con canción viral, no con voz.
- Descripción con pregunta para comentarios ("¿Qué hábito pruebo después?") + 3–5 hashtags del nicho.
