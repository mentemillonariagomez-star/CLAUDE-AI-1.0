import { loadFont } from "@remotion/google-fonts/Montserrat";
import { Audio } from "@remotion/media";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  Cuarto,
  Escritorio,
  EstadoPersonaje,
  Manos,
  Personaje,
} from "./Escena2D";
import type { Camara, DatosHistoria, EscenaHistoria } from "./tipos";
import { PiezaUI, useMomento } from "./UI";

const { fontFamily } = loadFont("normal", {
  weights: ["600", "800", "900"],
  subsets: ["latin"],
});
const CLAMP = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const PANEL = { top: 400, h: 1000 };
const BASE: EstadoPersonaje = {
  pose: "mesa",
  ojos: "normal",
  boca: "neutra",
  ojeras: false,
  sudor: false,
  brillo: false,
  luz: false,
  cafes: 0,
};

// Estado actual del personaje y de la cámara (los estados se acumulan dentro de la escena).
const useEstado = (e: EscenaHistoria) => {
  const frame = useCurrentFrame();
  const m = useMomento(e.frases);
  let est = { ...BASE };
  let cam: Camara = { x: 540, y: 500, s: 1 };
  let prev: Camara | null = null;
  let hayCam = false;
  let desdeCam = 0;
  let golpe = false;
  let tCambio = -999;
  for (const s of e.estados) {
    const t = m(s.en);
    if (frame < t && t > 0) break;
    const { cam: c, ...resto } = s;
    delete (resto as { en?: unknown }).en;
    if (
      (resto.ojos && resto.ojos !== est.ojos) ||
      (resto.boca && resto.boca !== est.boca)
    )
      tCambio = t;
    est = { ...est, ...resto };
    if (c) {
      prev = hayCam ? cam : null;
      hayCam = true;
      cam = c;
      desdeCam = t;
      golpe = !!s.golpe;
    }
  }
  return { est, cam, prev, desdeCam, golpe, desdeCambio: frame - tCambio };
};

const Polvo = ({ frame }: { readonly frame: number }) => (
  <g opacity={0.55}>
    {Array.from({ length: 26 }).map((_, i) => {
      const x = (i * 137.5 + frame * (0.4 + (i % 5) * 0.12)) % 1080;
      const y =
        (i * 91.3 +
          Math.sin(frame / 40 + i) * 30 +
          1000 -
          frame * 0.25 * (1 + (i % 3))) %
        1000;
      return (
        <circle
          key={i}
          cx={x}
          cy={(y + 1000) % 1000}
          r={1.5 + (i % 3)}
          fill="#ffe8b0"
          opacity={0.3 + 0.4 * Math.abs(Math.sin(frame / 25 + i))}
        />
      );
    })}
  </g>
);

const Rayos = ({ frame }: { readonly frame: number }) => (
  <g
    opacity={0.14 + 0.05 * Math.sin(frame / 30)}
    style={{ mixBlendMode: "screen" }}
  >
    {[0, 1, 2].map((i) => (
      <polygon
        key={i}
        points={`${260 + i * 200},70 ${360 + i * 200},70 ${520 + i * 230},1000 ${300 + i * 230},1000`}
        fill="#fff6cf"
      />
    ))}
  </g>
);

const Mundo = ({
  e,
  pro,
}: {
  readonly e: EscenaHistoria;
  readonly pro: boolean;
}) => {
  const frame = useCurrentFrame();
  const { est, cam, prev, desdeCam, golpe, desdeCambio } = useEstado(e);
  const dia = e.fondo === "dia";
  let c = cam;
  let s: number;
  if (pro) {
    // Cámara cinematográfica: transición suave entre planos y un leve acercamiento continuo.
    const desde = prev ?? { ...cam, s: cam.s * 0.93 };
    const k = interpolate(
      frame,
      [desdeCam, desdeCam + (golpe ? 5 : 16)],
      [0, 1],
      {
        ...CLAMP,
        easing: golpe ? Easing.out(Easing.cubic) : Easing.inOut(Easing.cubic),
      },
    );
    c = {
      x: desde.x + (cam.x - desde.x) * k,
      y: desde.y + (cam.y - desde.y) * k,
      s: desde.s + (cam.s - desde.s) * k,
    };
    const punchPro = golpe
      ? interpolate(frame, [desdeCam, desdeCam + 7], [1.1, 1], {
          ...CLAMP,
          easing: Easing.out(Easing.cubic),
        })
      : 1;
    s = c.s * punchPro * (1 + 0.025 * ((frame - desdeCam) / 90));
  } else {
    const punch = interpolate(frame, [desdeCam, desdeCam + 6], [1.12, 1], {
      ...CLAMP,
      easing: Easing.out(Easing.cubic),
    });
    s = cam.s * punch * (1 + 0.03 * ((frame - desdeCam) / 90));
  }
  const tiembla = est.temblor
    ? [Math.sin(frame * 2.7) * 6, Math.cos(frame * 3.1) * 5]
    : [0, 0];
  const x = Math.min(Math.max(c.x, 540 / s), 1080 - 540 / s);
  const y = Math.min(Math.max(c.y, 500 / s), 1000 - 500 / s);
  const T = (k: number) => {
    const sk = 1 + (s - 1) * k;
    const xk = Math.min(Math.max(x, 540 / sk), 1080 - 540 / sk);
    const yk = Math.min(Math.max(y, 500 / sk), 1000 - 500 / sk);
    return `translate(${540 - sk * xk + tiembla[0]} ${500 - sk * yk + tiembla[1]}) scale(${sk})`;
  };
  const desenfoque = pro ? Math.min(3, Math.max(0, (s - 1.25) * 3.2)) : 0;
  return (
    <svg
      viewBox="0 0 1080 1000"
      width={1080}
      height={1000}
      style={{ display: "block" }}
    >
      <defs>
        <filter id="dof" x="-10%" y="-10%" width="120%" height="120%">
          <feGaussianBlur stdDeviation={desenfoque} />
        </filter>
      </defs>
      <g
        transform={pro ? T(0.82) : T(1)}
        filter={desenfoque > 0.2 ? "url(#dof)" : undefined}
      >
        <Cuarto dia={dia} desorden={!!e.desorden} />
        {pro && dia ? <Rayos frame={frame} /> : null}
      </g>
      <g transform={T(1)}>
        <Personaje e={est} frame={frame} pro={pro} desdeCambio={desdeCambio} />
        <Escritorio dia={dia} desorden={!!e.desorden} cafes={est.cafes} />
        <Manos e={est} />
      </g>
      {pro && !dia ? <Polvo frame={frame} /> : null}
    </svg>
  );
};

const EscenaVista = ({
  e,
  pro,
}: {
  readonly e: EscenaHistoria;
  readonly pro: boolean;
}) => {
  const frame = useCurrentFrame();
  const entra = pro
    ? interpolate(frame, [0, 7], [1, 0], {
        ...CLAMP,
        easing: Easing.out(Easing.cubic),
      })
    : 0;
  const sale = pro
    ? interpolate(frame, [e.dur - 6, e.dur], [0, 1], {
        ...CLAMP,
        easing: Easing.in(Easing.cubic),
      })
    : 0;
  const trans: React.CSSProperties = pro
    ? {
        scale: String(1 + entra * 0.07 + sale * 0.06),
        filter: entra + sale > 0.02 ? `blur(${(entra + sale) * 6}px)` : undefined,
      }
    : {};
  const zoomFondo: React.CSSProperties = pro
    ? { scale: String(1 + entra * 0.07 + sale * 0.06) }
    : {};
  return (
    <AbsoluteFill style={zoomFondo}>
      {/* Fondo desenfocado: la misma escena, ampliada */}
      <div
        style={{
          position: "absolute",
          left: -60,
          top: -60,
          width: 1200,
          height: 2040,
          overflow: "hidden",
          filter: "blur(30px) brightness(0.85)",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 60,
            top: 0,
            transform: "scale(2.04)",
            transformOrigin: "0 0",
          }}
        >
          <Mundo e={e} pro={pro} />
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          top: PANEL.top,
          left: 0,
          width: 1080,
          height: PANEL.h,
          overflow: "hidden",
          ...(pro ? { filter: trans.filter } : {}),
        }}
      >
        <Mundo e={e} pro={pro} />
        {e.elementos.map((el, i) => (
          <PiezaUI key={i} e={el} frases={e.frases} />
        ))}
      </div>
    </AbsoluteFill>
  );
};

// Subtítulos acumulativos: 1 a 3 palabras que se van sumando, en mayúsculas con contorno.
const Subtitulos = ({
  palabras,
  pro = false,
}: {
  readonly palabras: DatosHistoria["palabras"];
  readonly pro?: boolean;
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ms = (frame / fps) * 1000;
  const paginas: (typeof palabras)[] = [];
  let pag: typeof palabras = [];
  palabras.forEach((p) => {
    pag.push(p);
    if (p.finFrase || pag.length === 3) {
      paginas.push(pag);
      pag = [];
    }
  });
  if (pag.length) paginas.push(pag);
  const actual = [...paginas].reverse().find((pg) => pg[0].startMs <= ms);
  if (!actual) return null;
  const visibles = actual.filter((p) => p.startMs <= ms);
  const ultima = visibles[visibles.length - 1];
  const t = frame - (ultima.startMs / 1000) * fps;
  return (
    <div
      style={{
        position: "absolute",
        top: PANEL.top + 50,
        left: 40,
        right: 40,
        textAlign: "center",
        fontFamily,
        fontWeight: 900,
        fontSize: 70,
        lineHeight: 1.05,
        color: "white",
        textTransform: "uppercase",
        WebkitTextStroke: "12px #1d1530",
        paintOrder: "stroke fill",
        textShadow: "0 6px 0 #1d1530",
        scale: String(interpolate(t, [0, 3], [1.08, 1], CLAMP)),
      }}
    >
      {pro
        ? visibles.map((p, i) => (
            <span
              key={i}
              style={{ color: i === visibles.length - 1 ? "#ffd84a" : "white" }}
            >
              {p.text}
              {i < visibles.length - 1 ? " " : ""}
            </span>
          ))
        : visibles.map((p) => p.text).join(" ")}
    </div>
  );
};

// Formato "POV · historia por partes": título fijo, panel ilustrado, subtítulos, "PARTE N".
export const Historia = ({
  datos,
  conVoz = true,
}: {
  readonly datos: DatosHistoria;
  readonly conVoz?: boolean;
}) => (
  <AbsoluteFill style={{ backgroundColor: "#1d1530" }}>
    {datos.escenas.map((e) => (
      <Sequence key={e.id} name={e.id} from={e.from} durationInFrames={e.dur}>
        <EscenaVista e={e} pro={!!datos.pro} />
      </Sequence>
    ))}
    <div
      style={{
        position: "absolute",
        top: PANEL.top + 18,
        right: 24,
        fontFamily,
        fontWeight: 600,
        fontSize: 24,
        color: "rgba(255,255,255,0.75)",
        textShadow: "0 1px 3px rgba(0,0,0,0.6)",
      }}
    >
      {datos.usuario}
    </div>
    <Subtitulos palabras={datos.palabras} pro={!!datos.pro} />
    <div
      style={{
        position: "absolute",
        top: 175,
        left: 0,
        right: 0,
        display: "flex",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          backgroundColor: "white",
          padding: "14px 36px",
          maxWidth: 820,
          textAlign: "center",
          fontFamily,
          fontWeight: 600,
          fontSize: 52,
          lineHeight: 1.15,
          color: "#111",
        }}
      >
        {datos.serie}
      </div>
    </div>
    <div
      style={{
        position: "absolute",
        top: PANEL.top + PANEL.h + 18,
        left: 0,
        right: 0,
        display: "flex",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          backgroundColor: "white",
          padding: "8px 22px",
          fontFamily,
          fontWeight: 800,
          fontSize: 46,
          color: "#111",
        }}
      >
        {datos.etiqueta ?? `PARTE ${datos.parte}`}
      </div>
    </div>
    {conVoz ? (
      <Audio
        name="Narración"
        src={staticFile(`historia/${datos.slug}/narracion.wav`)}
      />
    ) : null}
    <Audio
      name="Música y efectos"
      src={staticFile(`historia/${datos.slug}/musica.wav`)}
    />
  </AbsoluteFill>
);
