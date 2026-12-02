// Formato "Qué le pasa a tu cuerpo si haces X durante 100 días".
// Las tomas salen de un JSON (p. ej. plancha.json): cambiar el hábito = cambiar el JSON.
import { AbsoluteFill, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { Cara, Figura, FiltrosFigura, mezclar, POSES } from "./Figura";
import { ANTON, Columna, Crono, H, Hoja, Musculo, Sala, W } from "./Escenas";
import plancha from "./plancha.json";
import planchaVoz from "./plancha-voz.json";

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
};

type Guion = { habito: string; subtitulo: string; grafica: string; voz?: boolean; tomas: Toma[] };

export const duracion = (g: Guion) => g.tomas.reduce((a, t) => a + t.dur, 0);
export const DURACION_PLANCHA = duracion(plancha);
export const DURACION_PLANCHA_VOZ = duracion(planchaVoz);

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
    const a = POSES[toma.pose ?? "plancha"];
    const b = POSES[toma.pose2 ?? toma.pose ?? "plancha"];
    const inicio = toma.golpe ?? 3;
    const mezcla = toma.pose2 ? spring({ frame: frame - inicio, fps, config: { damping: toma.golpe ? 9 : 14, stiffness: toma.golpe ? 220 : 120 } }) : 0;
    const pose = fantasma ? POSES.plancha : mezclar(a, b, mezcla);
    const tiembla = toma.pose2 === "suelo" && mezcla > 0.5 ? 0 : (toma.tiembla ?? 0);
    const [t0, t1] = toma.t ?? [0, 0];
    const corre = toma.pose2 === "suelo" ? Math.min(t0 + frame / fps, t1) : t0 + (t1 - t0) * k;
    const dia = toma.dia ?? 100;
    const cara = (toma.cara ?? "serio") as Cara;
    const fig = <Figura pose={pose} frame={frame} cara={fantasma ? "sonrisa" : cara} tiembla={tiembla} rayos={toma.rayos} frente={toma.pose2 === "fuerza" && mezcla > 0.4} />;
    contenido = (
      <>
        <AbsoluteFill style={{ filter: fantasma ? "sepia(0.85) saturate(1.3) brightness(1.15) contrast(0.85)" : undefined }}>
          <Sala dia={dia} sombraFig={<Figura pose={pose} frame={frame} sombra />}>
            <FiltrosFigura />
            {fantasma ? (
              <g transform="translate(-60 -330) scale(1.12)">
                <Figura pose={POSES.plancha} frame={frame} tiembla={1.2} fantasma />
              </g>
            ) : null}
            {fig}
            {toma.pose2 === "fuerza" ? <Destellos frame={frame} /> : null}
          </Sala>
        </AbsoluteFill>
      </>
    );
    hud = fantasma ? null : (
      <Crono
        dia={dia}
        s={Math.round(corre * 100) / 100}
        ok={toma.meta || (dia === 100 && corre >= 60)}
        fallo={toma.pose2 === "suelo" && frame > (toma.golpe ?? 0)}
      />
    );
  } else if (toma.escena === "musculo") {
    contenido = <Musculo frame={frame} modo={toma.modo ?? ""} etiqueta={toma.etiqueta ?? ""} />;
  } else if (toma.escena === "columna") {
    contenido = <Columna frame={frame} fps={fps} modo={toma.modo ?? ""} etiqueta={toma.etiqueta ?? ""} />;
  } else if (toma.escena === "hoja") {
    contenido = <Hoja frame={frame} fps={fps} dia={toma.dia ?? 1} habito={guion.habito} subtitulo={guion.subtitulo} grafica={guion.grafica} />;
  }

  const sala = toma.escena === "sala" || toma.escena === "fantasma";
  const plancha = toma.escena === "fantasma" || toma.pose === "plancha";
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

