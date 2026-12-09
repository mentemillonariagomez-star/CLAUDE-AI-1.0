// Formato "Qué le pasa a tu cuerpo si haces X durante 100 días".
// Las tomas salen de un JSON (p. ej. plancha.json): cambiar el hábito = cambiar el JSON.
import { AbsoluteFill, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { abdominales, burpees, caminar, Cara, correr, estirar, flexiones, pedalear, saltar, sentadillas, zancadas, Figura, FiltrosFigura, mezclar, Pose, POSES } from "./Figura";
import { ANTON, Columna, Crono, Cuenta, H, Hoja, logrado, Metrica, Musculo, Sala, W } from "./Escenas";
import { Cerebro, Corazon, Escaleras, Glucosa, Objeto, Paladar } from "./Escenas2";
import { Objeto3, Organo, Reloj } from "./Escenas3";
import { Objeto4 } from "./Escenas4";
import azucarVoz from "./azucar-voz.json";
import pasosVoz from "./pasos-voz.json";
import plancha from "./plancha.json";
import planchaVoz from "./plancha-voz.json";
import plancha2Voz from "./plancha2-voz.json";
import sentadillasVoz from "./sentadillas-voz.json";

type Toma = {
  dur: number;
  escena: string;
  titulo: string;
  color: string;
  pose?: string;
  pose2?: string;
  dia?: number;
  t?: number[];
  cara?: string;
  tiembla?: number;
  rayos?: boolean;
  zoom?: number;
  modo?: string;
  etiqueta?: string;
  golpe?: number;
  meta?: boolean;
  palabra?: number;
  objeto?: string;
  organo?: string;
  hora?: string;
  golpePalabra?: number;
};

export type Guion = { habito: string; subtitulo: string; grafica: string; voz?: boolean; metrica?: string; cuenta?: Cuenta; cartel?: string; musica?: { bpm?: number; transponer?: number }; tomas: Toma[] };

export const duracion = (g: Guion) => g.tomas.reduce((a, t) => a + t.dur, 0);
export const DURACION_PLANCHA = duracion(plancha);
export const DURACION_PLANCHA_VOZ = duracion(planchaVoz);
export const DURACION_AZUCAR_VOZ = duracion(azucarVoz);
export const DURACION_PASOS_VOZ = duracion(pasosVoz);
export const DURACION_PLANCHA2_VOZ = duracion(plancha2Voz);
export const DURACION_SENTADILLAS_VOZ = duracion(sentadillasVoz);

const COLORES: Record<string, string> = {
  blanco: "#ffffff",
  rojo: "#ff5a6e",
  cian: "#7fe3ff",
  oro: "#ffd27a",
  grande: "#ffffff",
};

const Titulo: React.FC<{ texto: string; color: string }> = ({ texto, color }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (!texto) return null;
  const pop = spring({ frame, fps, config: { damping: 11, stiffness: 260 } });
  const grande = color === "grande";
  return (
    <div
      style={{
        position: "absolute",
        top: grande ? 170 : 230,
        width: "100%",
        textAlign: "center",
        fontFamily: ANTON,
        fontSize: grande ? 190 : 112,
        lineHeight: 1.02,
        color: COLORES[color] ?? "#fff",
        whiteSpace: "pre-line",
        padding: "0 50px",
        transform: `scale(${interpolate(pop, [0, 1], [1.3, 1])})`,
        opacity: interpolate(frame, [0, 2], [0, 1], { extrapolateRight: "clamp" }),
        textShadow: "0 6px 0 #000, 0 0 30px rgba(0,0,0,0.85), 4px 4px 0 #000, -4px -4px 0 #000, 4px -4px 0 #000, -4px 4px 0 #000",
      }}
    >
      {texto}
    </div>
  );
};

const TomaVista: React.FC<{ toma: Toma; guion: Guion }> = ({ toma, guion }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const k = frame / toma.dur;
  // empujón de cámara: golpe al entrar + acercamiento lento
  const zoom = (toma.zoom ?? 1) * (1 + k * 0.05) * interpolate(frame, [0, 4], [1.06, 1], { extrapolateRight: "clamp" });

  let contenido: React.ReactNode = null;
  let hud: React.ReactNode = null;
  if (toma.escena === "sala" || toma.escena === "fantasma") {
    const fantasma = toma.escena === "fantasma";
    const poseDe = (n: string, f = frame): Pose =>
      n === "camina" ? caminar(f) : n === "sentadillas" ? sentadillas(f) : n === "flexiones" ? flexiones(f) : n === "salta" ? saltar(f) : n === "estira" ? estirar(f, "tocar") : n === "estira-poco" ? estirar(f, "agacharse") : n === "corre" ? correr(f) : n === "abdominales" ? abdominales(f) : n === "burpees" ? burpees(f) : n === "zancadas" ? zancadas(f) : n === "bici" ? pedalear(f) : POSES[n];
    const a = poseDe(toma.pose ?? "plancha");
    const b = poseDe(toma.pose2 ?? toma.pose ?? "plancha");
    const inicio = toma.golpe ?? 3;
    const mezcla = toma.pose2 ? spring({ frame: frame - inicio, fps, config: { damping: toma.golpe ? 9 : 14, stiffness: toma.golpe ? 220 : 120 } }) : 0;
    const cae = toma.pose2 === "suelo" || toma.pose2 === "sentado" || toma.pose2 === "caido";
    const pose = fantasma ? a : mezclar(a, b, mezcla);
    const tiembla = cae && mezcla > 0.5 ? 0 : (toma.tiembla ?? 0);
    const [t0, t1] = toma.t ?? [0, 0];
    const corre = cae ? t0 + (t1 - t0) * Math.min(1, frame / Math.max(1, inicio)) : t0 + (t1 - t0) * k;
    const metrica = (guion.cuenta ?? guion.metrica ?? "tiempo") as Metrica;
    const dia = toma.dia ?? 100;
    const cara = (toma.cara ?? "serio") as Cara;
    const fig = <Figura pose={pose} frame={frame} cara={fantasma ? "sonrisa" : cara} tiembla={tiembla} rayos={toma.rayos} frente={toma.pose2 === "fuerza" && mezcla > 0.4} />;
    contenido = (
      <>
        <AbsoluteFill style={{ filter: fantasma ? "sepia(0.85) saturate(1.3) brightness(1.15) contrast(0.85)" : undefined }}>
          <Sala dia={dia} cartel={guion.cartel} sombraFig={<Figura pose={pose} frame={frame} sombra />}>
            <FiltrosFigura />
            {fantasma ? (
              <g transform="translate(-60 -330) scale(1.12)">
                <Figura pose={toma.pose === "camina" ? caminar(frame + 7, 0.25) : poseDe(toma.pose ?? "plancha", frame + 9)} frame={frame} tiembla={1.2} fantasma />
              </g>
            ) : null}
            {(toma.objeto ?? "").split("+").map((o) => (
              <g key={o}>
                <Objeto tipo={o} frame={frame} />
                <Objeto3 tipo={o} frame={frame} />
                <Objeto4 tipo={o} frame={frame} />
              </g>
            ))}
            {fig}
            {toma.pose2 === "fuerza" ? <Destellos frame={frame} /> : null}
          </Sala>
        </AbsoluteFill>
      </>
    );
    hud = fantasma ? null : (
      <Crono
        dia={dia}
        s={typeof metrica === "object" ? corre : metrica === "tiempo" ? Math.round(corre * 100) / 100 : Math.round(corre)}
        metrica={metrica}
        ok={toma.meta || (dia === 100 && logrado(metrica, corre))}
        fallo={(cae && frame > (toma.golpe ?? 0)) || (toma.cara === "rendido" && !cae)}
      />
    );
  } else if (toma.escena === "musculo") {
    contenido = <Musculo frame={frame} modo={toma.modo ?? ""} etiqueta={toma.etiqueta ?? ""} />;
  } else if (toma.escena === "columna") {
    contenido = <Columna frame={frame} fps={fps} modo={toma.modo ?? ""} etiqueta={toma.etiqueta ?? ""} />;
  } else if (toma.escena === "hoja") {
    contenido = <Hoja frame={frame} fps={fps} dia={toma.dia ?? 1} habito={guion.habito} subtitulo={guion.subtitulo} grafica={guion.grafica} metrica={(guion.cuenta ?? guion.metrica ?? "tiempo") as Metrica} />;
  } else if (toma.escena === "cerebro") {
    contenido = <Cerebro frame={frame} modo={toma.modo ?? ""} etiqueta={toma.etiqueta ?? ""} />;
  } else if (toma.escena === "glucosa") {
    contenido = <Glucosa frame={frame} modo={toma.modo ?? ""} etiqueta={toma.etiqueta ?? ""} />;
  } else if (toma.escena === "corazon") {
    contenido = <Corazon frame={frame} modo={toma.modo ?? ""} etiqueta={toma.etiqueta ?? ""} />;
  } else if (toma.escena === "paladar") {
    contenido = <Paladar frame={frame} fps={fps} etiqueta={toma.etiqueta ?? ""} />;
  } else if (toma.escena === "organo") {
    contenido = <Organo frame={frame} tipo={toma.organo ?? "higado"} modo={toma.modo ?? ""} etiqueta={toma.etiqueta ?? ""} />;
  } else if (toma.escena === "reloj") {
    contenido = <Reloj frame={frame} hora={toma.hora ?? "5:00"} modo={toma.modo ?? ""} etiqueta={toma.etiqueta ?? ""} />;
  } else if (toma.escena === "escaleras") {
    contenido = <Escaleras frame={frame} etiqueta={toma.etiqueta ?? ""} />;
  }

  const sala = toma.escena === "sala" || toma.escena === "fantasma";
  const plancha = ["plancha", "flexiones", "acostado", "acostadoCel", "abdominales", "abdoAbajo"].includes(toma.pose ?? "") || (toma.escena === "fantasma" && !toma.pose);
  const base = sala ? (plancha ? 1.2 : 1.3) : 1;
  const foco = sala ? (plancha ? "51% 66%" : "50% 64%") : "50% 55%";
  return (
    <AbsoluteFill style={{ backgroundColor: "#111" }}>
      <AbsoluteFill style={{ transform: `scale(${zoom * base})`, transformOrigin: foco }}>{contenido}</AbsoluteFill>
      {hud}
      <Titulo texto={toma.titulo} color={toma.color} />
    </AbsoluteFill>
  );
};

const Destellos: React.FC<{ frame: number }> = ({ frame }) => (
  <g>
    {Array.from({ length: 8 }).map((_, i) => {
      const a = (i / 8) * Math.PI * 2;
      const r = 140 + ((frame * 4) % 80);
      return <line key={i} x1={540 + Math.cos(a) * r} y1={800 + Math.sin(a) * r} x2={540 + Math.cos(a) * (r + 30)} y2={800 + Math.sin(a) * (r + 30)} stroke="#ffd27a" strokeWidth="8" strokeLinecap="round" opacity={0.8} />;
    })}
  </g>
);

export const Video100Dias: React.FC<{ guion: Guion; slug: string }> = ({ guion, slug }) => {
  let desde = 0;
  return (
    <AbsoluteFill style={{ backgroundColor: "#111", width: W, height: H }}>
      {guion.tomas.map((toma, i) => {
        const el = (
          <Sequence key={i} from={desde} durationInFrames={toma.dur}>
            <TomaVista toma={toma} guion={guion} />
          </Sequence>
        );
        desde += toma.dur;
        return el;
      })}
      <Audio src={staticFile(`cuerpo/${slug}/musica-y-efectos.wav`)} />
      {guion.voz ? <Audio src={staticFile(`cuerpo/${slug}/narracion.wav`)} /> : null}
    </AbsoluteFill>
  );
};

export const Plancha100Dias = () => <Video100Dias guion={plancha} slug="plancha" />;
export const Plancha100DiasVoz = () => <Video100Dias guion={planchaVoz} slug="plancha-voz" />;
export const Azucar100DiasVoz = () => <Video100Dias guion={azucarVoz} slug="azucar-voz" />;
export const Pasos100DiasVoz = () => <Video100Dias guion={pasosVoz} slug="pasos-voz" />;
export const Plancha2100DiasVoz = () => <Video100Dias guion={plancha2Voz} slug="plancha2-voz" />;
export const Sentadillas100DiasVoz = () => <Video100Dias guion={sentadillasVoz} slug="sentadillas-voz" />;

