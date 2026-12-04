# Nicho "Chisme de crianza"

Formato: historia narrada (inventada) de un dilema de padres, ~50 s, personajes planos 2D,
subtítulos palabra a palabra con palabras clave enmarcadas y pregunta final para comentarios.

## Estructura
1. **Gancho con dato fuerte** (edad + qué hizo): "Un niño de 11 años gastó 400 dólares…"
2. **Cómo se enteró** el padre/madre y **su reacción** (castigo, grito).
3. **Reacción del hijo** (silencio, se encierra).
4. **Giro**: "Pero lo que tiene al papá sin dormir es otra cosa." + descubrimiento.
5. **Dilema doble**: "Si lo castiga… / Si no lo castiga…"
6. **CTA**: "¿Qué consejo le darías?" + "Si tienes un chisme de crianza, mándamelo por mensaje."

## Crear otro
1. `scripts/chisme/<slug>/guion.txt` → voz en ElevenLabs (`voz.mp3`) y transcripción (`voz.stt.json`, Scribe).
2. `python3 scripts/chisme/build.py <slug>` → narración sin pausas largas, música y `src/Chisme/<slug>.datos.json`.
3. En `src/Chisme/Chisme.tsx`: lista de escenas ancladas a índices de palabra + palabras clave, y registro en `Root.tsx`.

Nota: no usar `feGaussianBlur` grandes ni emojis en las escenas (provocan fotogramas corruptos al renderizar).
