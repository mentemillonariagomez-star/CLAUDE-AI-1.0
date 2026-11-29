# CLAUDE-AI-1.0 · Videos

Proyecto de videos hechos con código ([Remotion](https://www.remotion.dev)).

## Renderizar en GitHub (sin instalar nada)

El flujo [`.github/workflows/render-videos.yml`](.github/workflows/render-videos.yml) renderiza todos los videos:

- **Automático:** cada vez que subes cambios en `src/` o `public/`.
- **Manual:** pestaña **Actions** → **Renderizar videos** → **Run workflow**. Escribe un ID (p. ej. `TrucoAncla`) o deja `todos`.
- **Descargar:** abre la ejecución y baja los MP4/PNG desde **Artifacts** (se guardan 30 días).

## Índice de videos

| ID | Formato | Código | Guion y audio |
| --- | --- | --- | --- |
| **Trucos de tiendas** | | | |
| `TrucoPrecio999` | 9:16 · 33 s | [src/Serie/Trucos.tsx](src/Serie/Trucos.tsx) | [scripts/serie/precio999](scripts/serie/precio999) · [public/serie/precio999](public/serie/precio999) |
| `TrucoSenuelo` | 9:16 · 35 s | [src/Serie/Trucos.tsx](src/Serie/Trucos.tsx) | [scripts/serie/senuelo](scripts/serie/senuelo) · [public/serie/senuelo](public/serie/senuelo) |
| `TrucoAncla` | 9:16 · 27 s | [src/Serie/Trucos.tsx](src/Serie/Trucos.tsx) | [scripts/serie/ancla](scripts/serie/ancla) · [public/serie/ancla](public/serie/ancla) |
| **Serie zerx.ai** | | | |
| `Regla1Porciento` | 9:16 · 29 s | [src/Serie/Videos.tsx](src/Serie/Videos.tsx) | [scripts/serie/regla1](scripts/serie/regla1) · [public/serie/regla1](public/serie/regla1) |
| `IAAhorraTiempo` | 9:16 · 34 s | [src/Serie/Videos.tsx](src/Serie/Videos.tsx) | [scripts/serie/ia-tiempo](scripts/serie/ia-tiempo) · [public/serie/ia-tiempo](public/serie/ia-tiempo) |
| `InteresCompuesto` | 9:16 · 29 s | [src/Serie/Videos.tsx](src/Serie/Videos.tsx) | [scripts/serie/interes](scripts/serie/interes) · [public/serie/interes](public/serie/interes) |
| **Portátil / pantalla** | | | |
| `ZerxDeNadaATodo` | 9:16 · 44 s | [src/Pantalla/DeNadaZerx.tsx](src/Pantalla/DeNadaZerx.tsx) | [scripts/pantalla](scripts/pantalla) · [public/pantalla](public/pantalla) |
| `ClaudeCanal` | 9:16 · 29 s | [src/Pantalla/Pantalla.tsx](src/Pantalla/Pantalla.tsx) | [scripts/pantalla](scripts/pantalla) · [public/pantalla](public/pantalla) |
| **Viral** | | | |
| `ViralDeNadaATodo` | 9:16 · 44 s | [src/Viral/Viral.tsx](src/Viral/Viral.tsx) | [scripts/viral](scripts/viral) · [public/viral](public/viral) |
| **Horizontales** | | | |
| `DeNadaATodo` | 16:9 · 46 s | [src/DeNadaATodo](src/DeNadaATodo) | — |
| `MiPrimerVideo` | 16:9 · 8 s | [src/MiPrimerVideo](src/MiPrimerVideo) | — |
| **Replicador (estilo de referencia)** | | | |
| `Replica-ahorro1000` | 9:16 · 48 s | [src/Replica](src/Replica) | [scripts/replica/ahorro1000](scripts/replica/ahorro1000) · [public/replica/ahorro1000](public/replica/ahorro1000) |
| `Replica-cvia` | 9:16 · 49 s | [src/Replica](src/Replica) | [scripts/replica/cvia](scripts/replica/cvia) · [public/replica/cvia](public/replica/cvia) |
| `Replica-supermercado` | 9:16 · 45 s | [src/Replica](src/Replica) | [scripts/replica/supermercado](scripts/replica/supermercado) · [public/replica/supermercado](public/replica/supermercado) |
| **Serie IA paso a paso + Psicología del dinero (borradores, voz Kokoro)** | | | |
| `Replica-din-2x1` | 9:16 · 33 s | [src/Replica](src/Replica) | [scripts/replica/din-2x1](scripts/replica/din-2x1) |
| `Replica-din-black-friday` | 9:16 · 31 s | [src/Replica](src/Replica) | [scripts/replica/din-black-friday](scripts/replica/din-black-friday) |
| `Replica-din-cuotas` | 9:16 · 35 s | [src/Replica](src/Replica) | [scripts/replica/din-cuotas](scripts/replica/din-cuotas) |
| `Replica-din-delivery` | 9:16 · 32 s | [src/Replica](src/Replica) | [scripts/replica/din-delivery](scripts/replica/din-delivery) |
| `Replica-din-envio-gratis` | 9:16 · 36 s | [src/Replica](src/Replica) | [scripts/replica/din-envio-gratis](scripts/replica/din-envio-gratis) |
| `Replica-din-escasez` | 9:16 · 31 s | [src/Replica](src/Replica) | [scripts/replica/din-escasez](scripts/replica/din-escasez) |
| `Replica-din-restaurante` | 9:16 · 34 s | [src/Replica](src/Replica) | [scripts/replica/din-restaurante](scripts/replica/din-restaurante) |
| `Replica-din-sueldo` | 9:16 · 35 s | [src/Replica](src/Replica) | [scripts/replica/din-sueldo](scripts/replica/din-sueldo) |
| `Replica-din-suscripciones` | 9:16 · 31 s | [src/Replica](src/Replica) | [scripts/replica/din-suscripciones](scripts/replica/din-suscripciones) |
| `Replica-din-tarjeta` | 9:16 · 33 s | [src/Replica](src/Replica) | [scripts/replica/din-tarjeta](scripts/replica/din-tarjeta) |
| `Replica-ia-correos` | 9:16 · 35 s | [src/Replica](src/Replica) | [scripts/replica/ia-correos](scripts/replica/ia-correos) |
| `Replica-ia-entrevista` | 9:16 · 34 s | [src/Replica](src/Replica) | [scripts/replica/ia-entrevista](scripts/replica/ia-entrevista) |
| `Replica-ia-estafas` | 9:16 · 37 s | [src/Replica](src/Replica) | [scripts/replica/ia-estafas](scripts/replica/ia-estafas) |
| `Replica-ia-foto-excel` | 9:16 · 33 s | [src/Replica](src/Replica) | [scripts/replica/ia-foto-excel](scripts/replica/ia-foto-excel) |
| `Replica-ia-ideas` | 9:16 · 31 s | [src/Replica](src/Replica) | [scripts/replica/ia-ideas](scripts/replica/ia-ideas) |
| `Replica-ia-ingles` | 9:16 · 36 s | [src/Replica](src/Replica) | [scripts/replica/ia-ingles](scripts/replica/ia-ingles) |
| `Replica-ia-pdf` | 9:16 · 33 s | [src/Replica](src/Replica) | [scripts/replica/ia-pdf](scripts/replica/ia-pdf) |
| `Replica-ia-presupuesto` | 9:16 · 38 s | [src/Replica](src/Replica) | [scripts/replica/ia-presupuesto](scripts/replica/ia-presupuesto) |
| `Replica-ia-semana` | 9:16 · 34 s | [src/Replica](src/Replica) | [scripts/replica/ia-semana](scripts/replica/ia-semana) |
| `Replica-ia-viaje` | 9:16 · 35 s | [src/Replica](src/Replica) | [scripts/replica/ia-viaje](scripts/replica/ia-viaje) |
| **Fotos de perfil (PNG)** | | | |
| `PerfilNegroOro` · `PerfilAmarillo` · `PerfilNeon` | 1080×1080 | [src/Perfil/Perfil.tsx](src/Perfil/Perfil.tsx) | — |

Todos se registran en [src/Root.tsx](src/Root.tsx). Para crear un video nuevo de la serie mira
[scripts/serie/README.md](scripts/serie/README.md); para la narración, [scripts/viral/README.md](scripts/viral/README.md).
Para crear videos con el replicador mira [scripts/replica/README.md](scripts/replica/README.md).
Si añades un video, agrega también su ID a la lista `TODOS` del flujo de GitHub.

## En tu computadora

```console
npm i --loglevel=error      # instalar
npm run dev                 # vista previa (Remotion Studio)
npx remotion render <ID>    # renderizar un video
npx remotion still <ID>     # renderizar una foto de perfil
```
