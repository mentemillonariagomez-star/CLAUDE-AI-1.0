// Formato "Qué le pasa a tu cuerpo si haces X durante 100 días".
// Las tomas salen de un JSON (p. ej. plancha.json): cambiar el hábito = cambiar el JSON.
import { AbsoluteFill, interpolate, random, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { escaladores, talones, rodillas, sentadillaSalto, piernas, lanzar, cantar, dibujar, hilo, abdominales, bailar, boxeo, burpees, caminar, curl, dominadas, puentes, rasguear, tijeras, yoga, Cara, correr, estirar, flexiones, pedalear, saltar, sentadillas, zancadas, Figura, FiltrosFigura, mezclar, Pose, POSES } from "./Figura";
import { ANTON, Columna, EtiquetaY, Crono, Cuenta, H, Hoja, logrado, Metrica, Musculo, Sala, W } from "./Escenas";
import { Cerebro, Corazon, Escaleras, Glucosa, Objeto, Paladar } from "./Escenas2";
import { Objeto3, Organo, Reloj } from "./Escenas3";
import { Objeto4 } from "./Escenas4";
import { Accesorio, Objeto5, Ojo } from "./Escenas5";
import { BarraDias, Candado, Comenta, Flash, Palabra, Revela, Subtitulos, Versus } from "./Pro";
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
  mano?: string;
  revela?: boolean;
  cta?: boolean;
  caraB?: string;
  objetoB?: string;
  soloB?: boolean;
};

export type Guion = { habito: string; subtitulo: string; grafica: string; voz?: boolean; metrica?: string; cuenta?: Cuenta; cartel?: string; musica?: { bpm?: number; transponer?: number }; tomas: Toma[]; pro?: boolean; palabras?: Palabra[] };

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

const CICLOS: Record<string, (f: number) => Pose> = {
  camina: (f) => caminar(f), sentadillas: (f) => sentadillas(f), flexiones: (f) => flexiones(f), salta: (f) => saltar(f),
  estira: (f) => estirar(f, "tocar"), "estira-poco": (f) => estirar(f, "agacharse"), corre: (f) => correr(f), abdominales: (f) => abdominales(f),
  burpees: (f) => burpees(f), zancadas: (f) => zancadas(f), bici: (f) => pedalear(f), dominadas, yoga, tijeras, boxeo, bailar, puentes, curl, rasguear,
  escaladores, talones, rodillas, "sentadilla-salto": sentadillaSalto, piernas, lanzar, cantar, dibujar, hilo,
};
const poseNombre = (n: string, f: number): Pose => (CICLOS[n] ? CICLOS[n](f) : POSES[n]);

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
    const poseDe = (n: string, f = frame) => poseNombre(n, f);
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
                <Objeto5 tipo={o} frame={frame} />
              </g>
            ))}
            {fig}
            {toma.mano && !fantasma ? <Accesorio tipo={toma.mano} pose={pose} frame={frame} /> : null}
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
  } else if (toma.escena === "versus") {
    const c = guion.cuenta;
    const extra = (o?: string) => (o ? o.split("+").map((x) => <g key={x}><Objeto tipo={x} frame={frame} /><Objeto3 tipo={x} frame={frame} /><Objeto4 tipo={x} frame={frame} /><Objeto5 tipo={x} frame={frame} /></g>) : null);
    const pa = poseNombre(toma.pose ?? "caido", frame);
    const pb = poseNombre(toma.pose2 ?? "fuerza", frame);
    contenido = (
      <Versus frame={frame} a={pa} b={pb} caraA={(toma.cara ?? "rendido") as Cara} caraB={(toma.caraB ?? "sonrisa") as Cara} metrica={(c ?? guion.metrica ?? "tiempo") as Metrica} ini={c?.ini ?? 0} meta={c?.meta ?? 0} sufijo={toma.etiqueta}
        extraA={<>{extra(toma.objeto)}{toma.mano && !toma.soloB ? <Accesorio tipo={toma.mano} pose={pa} frame={frame} /> : null}</>}
        extraB={<>{extra(toma.objetoB ?? toma.objeto)}{toma.mano ? <Accesorio tipo={toma.mano} pose={pb} frame={frame} /> : null}</>} />
    );
  } else if (toma.escena === "candado") {
    contenido = <Candado frame={frame} />;
  } else if (toma.escena === "ojo") {
    contenido = <Ojo frame={frame} modo={toma.modo ?? ""} etiqueta={toma.etiqueta ?? ""} />;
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
  const plancha = ["plancha", "flexiones", "acostado", "acostadoCel", "abdominales", "abdoAbajo", "puentes", "puenteAbajo", "puenteArriba", "escaladores", "escaladorA", "caderaArriba", "lateral", "lateralCae", "piernas", "piernasAbajo", "piernasArriba", "piernasMedio"].includes(toma.pose ?? "") || (toma.escena === "fantasma" && !toma.pose);
  const alto = sala && ["colgado", "dominadas"].includes(toma.pose ?? "");
  const base = sala ? (alto ? 1.05 : plancha ? 1.2 : 1.3) : 1;
  const foco = sala ? (alto ? "50% 85%" : plancha ? "51% 66%" : "50% 64%") : "50% 55%";
  const dg = frame - (toma.golpe ?? 1e9);
  const sacude = guion.pro && dg >= 0 && dg < 10 ? (10 - dg) * 2.4 : 0;
  const sx = sacude ? (random(`sx${frame}`) - 0.5) * sacude * 2 : 0;
  const sy = sacude ? (random(`sy${frame}`) - 0.5) * sacude * 2 : 0;
  const versus = toma.escena === "versus" || toma.escena === "candado";
  const sube = guion.pro && !sala && !versus ? -115 : guion.pro && plancha && toma.escena === "sala" ? -75 : 0;
  return (
    <AbsoluteFill style={{ backgroundColor: "#111" }}>
      <AbsoluteFill style={{ transform: `translate(${sx}px, ${sy + sube}px) scale(${versus ? 1 : zoom * base})`, transformOrigin: foco }}>{contenido}</AbsoluteFill>
      {toma.cta ? null : hud}
      <Titulo texto={toma.titulo} color={toma.color} />
      {toma.revela ? <Revela /> : null}
      {toma.cta ? <Comenta /> : null}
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

const Progreso: React.FC<{ guion: Guion }> = ({ guion }) => {
  const frame = useCurrentFrame();
  let desde = 0, previo = 1, dia = 1, inicio = 0, mostrar = false;
  for (const t of guion.tomas) {
    const d = t.escena === "versus" || t.escena === "candado" ? 1 : t.dia ?? (t.escena === "fantasma" ? 100 : previo);
    if (frame >= desde && frame < desde + t.dur) {
      mostrar = !(t.escena === "versus" || t.escena === "candado" || t.escena === "hoja" || t.cta);
      dia = d; inicio = desde;
      break;
    }
    previo = d; desde += t.dur;
  }
  if (!mostrar) return null;
  const v = interpolate(frame - inicio, [0, 14], [previo, dia], { extrapolateRight: "clamp" });
  return <BarraDias dia={v} />;
};

export const Video100Dias: React.FC<{ guion: Guion; slug: string }> = ({ guion, slug }) => {
  let desde = 0;
  if (guion.pro) {
    let d2 = 0;
    return (
      <EtiquetaY.Provider value={1540}>
        <AbsoluteFill style={{ backgroundColor: "#111", width: W, height: H }}>
          {guion.tomas.map((toma, i) => {
            const el = (
              <Sequence key={i} from={d2} durationInFrames={toma.dur}>
                <TomaVista toma={toma} guion={guion} />
                {i > 0 ? <Flash /> : null}
              </Sequence>
            );
            d2 += toma.dur;
            return el;
          })}
          <Progreso guion={guion} />
          {guion.palabras ? <Subtitulos palabras={guion.palabras} /> : null}
          <Audio src={staticFile(`cuerpo/${slug}/musica-y-efectos.wav`)} />
          {guion.voz ? <Audio src={staticFile(`cuerpo/${slug}/narracion.wav`)} /> : null}
        </AbsoluteFill>
      </EtiquetaY.Provider>
    );
  }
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

