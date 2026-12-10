// Plantilla del canal Cubo Curioso: pregunta gancho, tres datos y cierre.
// Mascota: un cubo con cara. Cada video cambia el color de fondo, los iconos y la narración.
import { loadFont } from "@remotion/google-fonts/Baloo2";
import { Audio } from "@remotion/media";
import {
  AbsoluteFill,
  Img,
  interpolate,
  random,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

const { fontFamily: BALOO } = loadFont("normal", {
  weights: ["600", "800"],
  subsets: ["latin", "latin-ext"],
});

// Disfraz en prueba (barba, lentes y sombrero): pon true para usarlo en todos los videos.
export const DISFRAZ = false;

const TINTA = "#1B1B2F";
const CREMA = "#FFF6DA";
const AMARILLO = "#FFE066";
const CLAMP = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

type Frase = { readonly texto: string; readonly palabras: readonly number[] };
type Escena = {
  readonly id: string;
  readonly from: number;
  readonly dur: number;
  readonly frases: readonly Frase[];
};
export type VideoCubo = {
  readonly n: number;
  readonly slug: string;
  readonly id: string;
  readonly titulo: string;
  readonly color: string;
  readonly emojis: readonly string[];
  readonly clave: string;
  readonly duracion: number;
  readonly escenas: Readonly<Record<string, Escena>>;
};

const ORDEN = ["Gancho", "Dato1", "Dato2", "Dato3", "Cta"] as const;

// Archivo de Twemoji para un emoji (public/cubo/emoji/<código>.svg).
const emojiSrc = (e: string) => {
  let cps = Array.from(e).map((c) => c.codePointAt(0)!);
  if (!cps.includes(0x200d)) cps = cps.filter((c) => c !== 0xfe0f);
  return staticFile(`cubo/emoji/${cps.map((c) => c.toString(16)).join("-")}.svg`);
};

const Emoji = ({ e, size }: { readonly e: string; readonly size: number }) => (
  <Img src={emojiSrc(e)} style={{ width: size, height: size }} />
);

// Aclara u oscurece un color hexadecimal.
const tono = (hex: string, k: number) => {
  const n = parseInt(hex.slice(1), 16);
  const c = [n >> 16, (n >> 8) & 255, n & 255].map((v) =>
    Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k)),
  );
  return `rgb(${c.join(",")})`;
};

// ---------- Fondo ----------
const Fondo = ({ color }: { readonly color: string }) => {
  const frame = useCurrentFrame();
  const { height } = useVideoConfig();
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 50% 30%, ${tono(color, 0.35)} 0%, ${color} 55%, ${tono(color, -0.25)} 100%)`,
        overflow: "hidden",
      }}
    >
      <AbsoluteFill
        style={{
          backgroundImage: `repeating-linear-gradient(45deg, rgba(255,255,255,0.07) 0 40px, transparent 40px 80px)`,
          backgroundPosition: `${frame * 0.8}px 0`,
        }}
      />
      {new Array(14).fill(0).map((_, i) => {
        const s = 40 + random(`t${i}`) * 90;
        const x = random(`x${i}`) * 1080;
        const vel = 0.6 + random(`v${i}`) * 1.2;
        const y = ((random(`y${i}`) * (height + 300) - frame * vel) % (height + 300) + height + 300) % (height + 300) - 150;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: y,
              width: s,
              height: s,
              borderRadius: s * 0.18,
              border: `6px solid rgba(255,255,255,${0.12 + random(`o${i}`) * 0.15})`,
              rotate: `${random(`r${i}`) * 90 + frame * (random(`w${i}`) - 0.5)}deg`,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

// ---------- Mascota ----------
type Animo = "curioso" | "habla" | "feliz";
export const Cubo = ({
  size,
  animo,
  boca = 0,
  mirar = 0,
  disfraz = false,
}: {
  readonly size: number;
  readonly animo: Animo;
  readonly boca?: number;
  readonly mirar?: number;
  readonly disfraz?: boolean;
}) => {
  const frame = useCurrentFrame();
  const parpadeo = frame % 96 > 90 ? 0.12 : 1;
  const d = size * 0.22; // profundidad aparente
  const borde = Math.max(5, size * 0.03);
  const ojo = size * 0.17;
  const cara = (
    <div style={{ position: "absolute", inset: 0 }}>
      {[0.3, 0.7].map((cx, i) => (
        <div key={i}>
          <div
            style={{
              position: "absolute",
              left: size * cx - ojo / 2,
              top: size * 0.3,
              width: ojo,
              height: ojo * 1.25 * parpadeo,
              marginTop: (ojo * 1.25 * (1 - parpadeo)) / 2,
              borderRadius: "50%",
              background: "white",
              border: `${borde * 0.8}px solid ${TINTA}`,
              overflow: "hidden",
            }}
          >
            <div
              style={{
                position: "absolute",
                width: ojo * 0.5,
                height: ojo * 0.6,
                borderRadius: "50%",
                background: TINTA,
                left: ojo * 0.15 + mirar * ojo * 0.18,
                top: ojo * 0.3,
              }}
            />
          </div>
          {/* cejas */}
          <div
            style={{
              position: "absolute",
              left: size * cx - ojo * 0.45,
              top: size * 0.2 - (animo === "curioso" && i === 1 ? size * 0.06 : 0),
              width: ojo * 0.9,
              height: borde * 1.1,
              borderRadius: borde,
              background: TINTA,
              rotate: animo === "curioso" ? (i === 0 ? "8deg" : "-14deg") : i === 0 ? "-6deg" : "6deg",
            }}
          />
        </div>
      ))}
      {/* mejillas */}
      {[0.17, 0.83].map((cx) => (
        <div
          key={cx}
          style={{
            position: "absolute",
            left: size * cx - size * 0.07,
            top: size * 0.6,
            width: size * 0.14,
            height: size * 0.07,
            borderRadius: "50%",
            background: "rgba(255,120,140,0.55)",
          }}
        />
      ))}
      {/* boca */}
      {animo === "feliz" ? (
        <div
          style={{
            position: "absolute",
            left: size * 0.33,
            top: size * (0.62 - (disfraz ? 0.14 : 0)),
            width: size * 0.34,
            height: size * 0.2,
            background: "#E8505B",
            border: `${borde}px solid ${TINTA}`,
            borderRadius: `0 0 ${size * 0.2}px ${size * 0.2}px`,
          }}
        />
      ) : animo === "curioso" ? (
        <div
          style={{
            position: "absolute",
            left: size * 0.45,
            top: size * (0.66 - (disfraz ? 0.14 : 0)),
            width: size * 0.1,
            height: size * 0.1,
            borderRadius: "50%",
            background: "#E8505B",
            border: `${borde}px solid ${TINTA}`,
          }}
        />
      ) : (
        <div
          style={{
            position: "absolute",
            left: size * 0.36,
            top: size * (0.64 - (disfraz ? 0.14 : 0)),
            width: size * 0.28,
            height: size * (0.04 + 0.14 * boca),
            borderRadius: size * 0.1,
            background: "#E8505B",
            border: `${borde}px solid ${TINTA}`,
          }}
        />
      )}
    </div>
  );
  return (
    <div style={{ position: "relative", width: size + d, height: size + d }}>
      <svg
        width={size + d}
        height={size + d}
        style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}
      >
        <polygon
          points={`0,${d} ${d},0 ${size + d},0 ${size},${d}`}
          fill="#FFFFFF"
          stroke={TINTA}
          strokeWidth={borde}
          strokeLinejoin="round"
        />
        <polygon
          points={`${size},${d} ${size + d},0 ${size + d},${size} ${size},${size + d}`}
          fill="#E9D49A"
          stroke={TINTA}
          strokeWidth={borde}
          strokeLinejoin="round"
        />
      </svg>
      <div
        style={{
          position: "absolute",
          left: 0,
          top: d,
          width: size,
          height: size,
          background: CREMA,
          border: `${borde}px solid ${TINTA}`,
          borderRadius: borde,
          boxSizing: "border-box",
        }}
      >
        {cara}
      </div>
      {disfraz ? <Disfraz size={size} d={d} /> : null}
    </div>
  );
};

// Barba con lentes oscuros (public/cubo/barba.png) y sombrero vaquero con gafas de aviador.
const Disfraz = ({ size, d }: { readonly size: number; readonly d: number }) => {
  const frame = useCurrentFrame();
  const W = (size + d) * 1.45;
  return (
    <>
      <Img
        src={staticFile("cubo/barba.png")}
        style={{
          position: "absolute",
          left: -size * 0.09,
          top: d + size * 0.2,
          width: size * 1.18,
          rotate: `${Math.sin(frame / 9) * 1.5}deg`,
          transformOrigin: "50% 10%",
          filter: "drop-shadow(0 6px 0 rgba(27,27,47,0.35))",
        }}
      />
      <svg
        viewBox="0 0 300 170"
        width={W}
        style={{
          position: "absolute",
          left: (size + d) / 2 - W / 2,
          top: d + size * 0.06 - (124 / 300) * W,
          overflow: "visible",
        }}
      >
        {/* ala trasera */}
        <path d="M 8 118 Q 40 92 150 96 Q 260 92 292 118 Q 270 104 150 108 Q 30 104 8 118 Z" fill="#5A4027" stroke={TINTA} strokeWidth={7} strokeLinejoin="round" />
        {/* copa con hendidura */}
        <path d="M 72 112 Q 66 52 84 24 Q 118 40 150 22 Q 182 40 216 24 Q 234 52 228 112 Z" fill="#7A5634" stroke={TINTA} strokeWidth={7} strokeLinejoin="round" />
        <path d="M 120 34 Q 150 52 180 34" fill="none" stroke="#5A4027" strokeWidth={6} strokeLinecap="round" />
        {/* cinta */}
        <path d="M 70 92 Q 150 104 230 92 L 229 112 Q 150 124 71 112 Z" fill="#2E2A2A" stroke={TINTA} strokeWidth={6} strokeLinejoin="round" />
        {/* gafas de aviador sobre la cinta */}
        <rect x={118} y={86} width={64} height={14} rx={6} fill="#4B4B4B" stroke={TINTA} strokeWidth={5} />
        <circle cx={112} cy={96} r={21} fill="#8A8F96" stroke={TINTA} strokeWidth={6} />
        <circle cx={112} cy={96} r={13} fill="#6EF07A" />
        <circle cx={107} cy={91} r={4} fill="white" opacity={0.9} />
        <circle cx={188} cy={96} r={21} fill="#8A8F96" stroke={TINTA} strokeWidth={6} />
        <circle cx={188} cy={96} r={13} fill="#F0473B" />
        <circle cx={183} cy={91} r={4} fill="white" opacity={0.9} />
        {/* ala delantera curvada */}
        <path d="M 4 116 Q 20 150 80 140 Q 150 128 220 140 Q 280 150 296 116 Q 290 134 240 128 Q 150 116 60 128 Q 10 134 4 116 Z" fill="#6B4A2C" stroke={TINTA} strokeWidth={7} strokeLinejoin="round" />
      </svg>
    </>
  );
};

// ---------- Piezas ----------
const Marca = ({ n }: { readonly n: number }) => (
  <div
    style={{
      position: "absolute",
      top: 90,
      width: "100%",
      display: "flex",
      justifyContent: "center",
      gap: 18,
    }}
  >
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 16,
        background: TINTA,
        color: "white",
        padding: "10px 34px 10px 18px",
        borderRadius: 60,
        fontFamily: BALOO,
        fontWeight: 800,
        fontSize: 44,
        letterSpacing: 2,
      }}
    >
      <div style={{ scale: "0.55", margin: -26 }}>
        <Cubo size={90} animo="feliz" />
      </div>
      CUBO CURIOSO
    </div>
    <div
      style={{
        background: AMARILLO,
        color: TINTA,
        padding: "10px 26px",
        borderRadius: 60,
        fontFamily: BALOO,
        fontWeight: 800,
        fontSize: 44,
      }}
    >
      #{n}
    </div>
  </div>
);

const Progreso = ({ escenas }: { readonly escenas: VideoCubo["escenas"] }) => {
  const frame = useCurrentFrame();
  return (
    <div style={{ position: "absolute", top: 40, left: 40, right: 40, display: "flex", gap: 12 }}>
      {ORDEN.map((id) => {
        const e = escenas[id];
        const p = interpolate(frame, [e.from, e.from + e.dur], [0, 1], CLAMP);
        return (
          <div key={id} style={{ flex: 1, height: 12, borderRadius: 6, background: "rgba(255,255,255,0.35)" }}>
            <div style={{ width: `${p * 100}%`, height: "100%", borderRadius: 6, background: "white" }} />
          </div>
        );
      })}
    </div>
  );
};

// Subtítulos palabra a palabra: muestra el trozo en curso (máx. 6 palabras) y resalta la palabra que suena.
const trozos = (frases: readonly Frase[]) => {
  const out: Frase[] = [];
  for (const f of frases) {
    const pal = f.texto.split(" ");
    const n = Math.ceil(pal.length / 6);
    const tam = Math.ceil(pal.length / n);
    for (let i = 0; i < pal.length; i += tam)
      out.push({ texto: pal.slice(i, i + tam).join(" "), palabras: f.palabras.slice(i, i + tam) });
  }
  return out;
};

const Subtitulos = ({ frases }: { readonly frases: readonly Frase[] }) => {
  const frame = useCurrentFrame();
  const lista = trozos(frases);
  let k = 0;
  lista.forEach((f, i) => {
    if (frame >= f.palabras[0] - 2) k = i;
  });
  const f = lista[k];
  const pal = f.texto.split(" ");
  const entra = spring({ frame: frame - (f.palabras[0] - 2), fps: 30, config: { damping: 14 } });
  return (
    <div
      style={{
        position: "absolute",
        top: 1060,
        left: 70,
        right: 70,
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        alignContent: "flex-start",
        gap: "4px 18px",
        scale: String(0.9 + 0.1 * entra),
        opacity: entra,
      }}
    >
      {pal.map((p, j) => {
        const ini = f.palabras[j];
        const finP = f.palabras[j + 1] ?? lista[k + 1]?.palabras[0] ?? ini + 12;
        const activa = frame >= ini && frame < finP;
        const dicha = frame >= ini;
        return (
          <span
            key={j}
            style={{
              fontFamily: BALOO,
              fontWeight: 800,
              fontSize: 82,
              lineHeight: 1.15,
              color: activa ? TINTA : "white",
              background: activa ? AMARILLO : "transparent",
              padding: "0 12px",
              borderRadius: 18,
              WebkitTextStroke: activa ? "0px" : `10px ${TINTA}`,
              paintOrder: "stroke fill",
              opacity: dicha ? 1 : 0.8,
              rotate: activa ? "-2deg" : "0deg",
              scale: activa ? "1.06" : "1",
            }}
          >
            {p}
          </span>
        );
      })}
    </div>
  );
};

// Apertura de boca según las palabras que suenan.
const aperturaBoca = (frame: number, frases: readonly Frase[]) => {
  let m = 0;
  for (const f of frases)
    for (const p of f.palabras) {
      const x = frame - p;
      if (x >= 0 && x < 6) m = Math.max(m, Math.sin((x / 6) * Math.PI));
    }
  return m;
};

const Mascota = ({ animo, frases }: { readonly animo: Animo; readonly frases: readonly Frase[] }) => {
  const frame = useCurrentFrame();
  const entra = spring({ frame, fps: 30, config: { damping: 10 } });
  const salto = Math.abs(Math.sin(frame / 7)) * 18;
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: 1450,
        display: "flex",
        justifyContent: "center",
        translate: `0 ${(1 - entra) * 300 - salto}px`,
        rotate: `${Math.sin(frame / 11) * 4}deg`,
      }}
    >
      <Cubo
        size={250}
        animo={animo}
        disfraz={DISFRAZ}
        boca={aperturaBoca(frame, frases)}
        mirar={Math.sin(frame / 25)}
      />
    </div>
  );
};

const Tarjeta = ({
  emoji,
  etiqueta,
  colorEtiqueta,
}: {
  readonly emoji: string;
  readonly etiqueta: string;
  readonly colorEtiqueta: string;
}) => {
  const frame = useCurrentFrame();
  const s = spring({ frame, fps: 30, config: { damping: 9, stiffness: 120 } });
  const flota = Math.sin(frame / 12) * 12;
  return (
    <div
      style={{
        position: "absolute",
        top: 270,
        left: 0,
        right: 0,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 34,
      }}
    >
      <div
        style={{
          background: colorEtiqueta,
          color: TINTA,
          fontFamily: BALOO,
          fontWeight: 800,
          fontSize: 60,
          padding: "6px 44px",
          borderRadius: 24,
          border: `7px solid ${TINTA}`,
          boxShadow: `0 10px 0 ${TINTA}`,
          rotate: `${-4 + (1 - s) * -20}deg`,
          scale: String(s),
        }}
      >
        {etiqueta}
      </div>
      <div
        style={{
          width: 520,
          height: 520,
          borderRadius: 70,
          background: "white",
          border: `10px solid ${TINTA}`,
          boxShadow: `0 22px 0 ${TINTA}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          scale: String(s),
          rotate: `${(1 - s) * 30 + Math.sin(frame / 18) * 3}deg`,
          translate: `0 ${flota}px`,
        }}
      >
        <Emoji e={emoji} size={360} />
      </div>
    </div>
  );
};

const Gancho = ({ v, e }: { readonly v: VideoCubo; readonly e: Escena }) => {
  const frame = useCurrentFrame();
  const s = spring({ frame: frame - 4, fps: 30, config: { damping: 10 } });
  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          top: 250,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
          scale: String(s),
          rotate: `${Math.sin(frame / 9) * 6}deg`,
        }}
      >
        <Emoji e={v.emojis[0]} size={300} />
        <div style={{ position: "absolute", marginLeft: 380, marginTop: -30, rotate: "18deg" }}>
          <Emoji e="❓" size={150} />
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          top: 600,
          left: 60,
          right: 60,
          textAlign: "center",
          fontFamily: BALOO,
          fontWeight: 800,
          fontSize: v.titulo.length > 32 ? 100 : 118,
          lineHeight: 1.02,
          color: "white",
          WebkitTextStroke: `16px ${TINTA}`,
          paintOrder: "stroke fill",
          textShadow: `0 12px 0 ${TINTA}`,
          scale: String(interpolate(s, [0, 1], [0.6, 1])),
          opacity: s,
        }}
      >
        {v.titulo}
      </div>
      <Subtitulos frases={e.frases} />
      <Mascota animo="curioso" frases={e.frases} />
    </AbsoluteFill>
  );
};

const Dato = ({ v, e, i }: { readonly v: VideoCubo; readonly e: Escena; readonly i: number }) => (
  <AbsoluteFill>
    <Tarjeta
      emoji={v.emojis[i]}
      etiqueta={i === 3 ? "¡INCREÍBLE!" : `DATO ${i}`}
      colorEtiqueta={i === 3 ? "#FF8FAB" : AMARILLO}
    />
    <Subtitulos frases={e.frases} />
    <Mascota animo="habla" frases={e.frases} />
  </AbsoluteFill>
);

const Cierre = ({ v, e }: { readonly v: VideoCubo; readonly e: Escena }) => {
  const frame = useCurrentFrame();
  const s = spring({ frame, fps: 30, config: { damping: 10 } });
  const boton = spring({ frame: frame - 40, fps: 30, config: { damping: 8 } });
  const late = 1 + 0.05 * Math.sin(frame / 4);
  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          top: 260,
          left: 90,
          right: 90,
          background: "white",
          border: `10px solid ${TINTA}`,
          boxShadow: `0 20px 0 ${TINTA}`,
          borderRadius: 60,
          padding: "40px 40px 50px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 10,
          scale: String(s),
          rotate: `${(1 - s) * -12}deg`,
        }}
      >
        <Emoji e="💬" size={170} />
        <div style={{ fontFamily: BALOO, fontWeight: 800, fontSize: 62, color: TINTA }}>Comenta</div>
        <div
          style={{
            fontFamily: BALOO,
            fontWeight: 800,
            fontSize: 96,
            lineHeight: 1.05,
            color: TINTA,
            background: AMARILLO,
            padding: "0 36px",
            borderRadius: 28,
            textAlign: "center",
          }}
        >
          «{v.clave}»
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          top: 860,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
          scale: String(boton * late),
        }}
      >
        <div
          style={{
            background: "#FF3B5C",
            color: "white",
            fontFamily: BALOO,
            fontWeight: 800,
            fontSize: 66,
            padding: "8px 56px",
            borderRadius: 80,
            border: `8px solid ${TINTA}`,
            boxShadow: `0 12px 0 ${TINTA}`,
          }}
        >
          + Sígueme
        </div>
      </div>
      <Subtitulos frases={e.frases} />
      <Mascota animo="feliz" frases={e.frases} />
    </AbsoluteFill>
  );
};

export const CuboCurioso = ({ v }: { readonly v: VideoCubo }) => {
  const e = v.escenas;
  return (
    <AbsoluteFill style={{ backgroundColor: v.color }}>
      <Fondo color={v.color} />
      <Sequence from={e.Gancho.from} durationInFrames={e.Gancho.dur}>
        <Gancho v={v} e={e.Gancho} />
      </Sequence>
      {([1, 2, 3] as const).map((i) => {
        const d = e[`Dato${i}`];
        return (
          <Sequence key={i} from={d.from} durationInFrames={d.dur}>
            <Dato v={v} e={d} i={i} />
          </Sequence>
        );
      })}
      <Sequence from={e.Cta.from} durationInFrames={e.Cta.dur}>
        <Cierre v={v} e={e.Cta} />
      </Sequence>
      <Progreso escenas={e} />
      <Marca n={v.n} />
      <Audio src={staticFile(`cubo/${v.slug}/narracion.wav`)} />
      <Audio src={staticFile(`cubo/${v.slug}/musica-y-efectos.wav`)} />
    </AbsoluteFill>
  );
};
