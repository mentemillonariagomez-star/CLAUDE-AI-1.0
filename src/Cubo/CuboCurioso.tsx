// Plantilla del canal Cubo Curioso: pregunta gancho, tres datos y cierre.
// Mascota: un cubo con cara, barba y lentes. Cada video cambia el color de fondo, los iconos y la narración.
// Edición: cada escena abre con su propio golpe (título que cae palabra a palabra, etiqueta con impacto,
// tarjeta que gira en 3D, destello y confeti en el dato increíble) y las palabras clave se resaltan al sonar.
import { loadFont } from "@remotion/google-fonts/Baloo2";
import { Audio } from "@remotion/media";
import {
  AbsoluteFill,
  Easing,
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

// Disfraz de la mascota (barba y lentes): pon false para volver al cubo sin disfraz.
export const DISFRAZ = true;

const TINTA = "#1B1B2F";
const CREMA = "#FFF6DA";
const AMARILLO = "#FFE066";
const ROSA = "#FF4D6D";
const VERDE = "#2FB344";
const FPS = 30;
const CLAMP = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const TRANS = 7; // medio ancho (en fotogramas) de la transición entre escenas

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
  readonly enfasis: readonly string[];
  readonly duracion: number;
  readonly escenas: Readonly<Record<string, Escena>>;
};

const ORDEN = ["Gancho", "Dato1", "Dato2", "Dato3", "Cta"] as const;

// Momentos clave (en fotogramas locales de cada escena). scripts/cubo/build.py usa los mismos para el sonido.
const TITULO_INI = 3; // primera palabra del título
const TITULO_PASO = 4; // fotogramas entre palabras del título
const GOLPE_ETIQUETA = 8; // la etiqueta DATO N aterriza
const TOQUE_SEGUIR = 46; // la mano toca «Sígueme»

const normaliza = (w: string) => w.toLowerCase().replace(/[¿?¡!.,:;«»"]/g, "");

// Archivo de Twemoji para un emoji (public/cubo/emoji/<código>.svg).
const emojiSrc = (e: string) => {
  let cps = Array.from(e).map((c) => c.codePointAt(0)!);
  if (!cps.includes(0x200d)) cps = cps.filter((c) => c !== 0xfe0f);
  return staticFile(
    `cubo/emoji/${cps.map((c) => c.toString(16)).join("-")}.svg`,
  );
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

// Golpe corto 0→1→0 que dura `dur` fotogramas a partir de `ini`.
const golpe = (frame: number, ini: number, dur: number) => {
  const x = (frame - ini) / dur;
  return x < 0 || x > 1 ? 0 : Math.sin(x * Math.PI);
};

// Caída rápida de 1 a 0 (para sacudidas e impactos).
const decae = (frame: number, ini: number, dur: number) => {
  const x = frame - ini;
  return x < 0 || x > dur ? 0 : Math.pow(1 - x / dur, 2);
};

// ---------- Fondo ----------
const Fondo = ({ color }: { readonly color: string }) => {
  const frame = useCurrentFrame();
  const { height } = useVideoConfig();
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 50% 30%, ${tono(color, 0.35)} 0%, ${color} 55%, ${tono(color, -0.3)} 100%)`,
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
        const y =
          ((((random(`y${i}`) * (height + 300) - frame * vel) %
            (height + 300)) +
            height +
            300) %
            (height + 300)) -
          150;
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
      {/* viñeta */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse at 50% 45%, transparent 55%, rgba(0,0,0,0.28) 100%)",
        }}
      />
    </AbsoluteFill>
  );
};

// Rayos de sol que giran detrás de la tarjeta.
const Rayos = ({ intensidad = 1 }: { readonly intensidad?: number }) => {
  const frame = useCurrentFrame();
  const s = spring({ frame, fps: FPS, config: { damping: 18 } });
  return (
    <div
      style={{
        position: "absolute",
        left: 540 - 900,
        top: 640 - 900,
        width: 1800,
        height: 1800,
        borderRadius: "50%",
        background: `repeating-conic-gradient(from ${frame * 0.8}deg, rgba(255,255,255,${0.16 * intensidad}) 0deg 9deg, transparent 9deg 22.5deg)`,
        WebkitMaskImage:
          "radial-gradient(circle, black 0%, black 25%, transparent 62%)",
        scale: String(s),
        opacity: s,
      }}
    />
  );
};

// Líneas de velocidad que salen del centro durante un impacto.
const Rafaga = ({
  ini,
  x,
  y,
  color = "white",
}: {
  readonly ini: number;
  readonly x: number;
  readonly y: number;
  readonly color?: string;
}) => {
  const frame = useCurrentFrame();
  const t = frame - ini;
  if (t < 0 || t > 14) return null;
  const p = Easing.out(Easing.cubic)(t / 14);
  return (
    <svg
      width={1080}
      height={1920}
      style={{ position: "absolute", left: 0, top: 0 }}
    >
      {new Array(18).fill(0).map((_, i) => {
        const ang = (i / 18) * Math.PI * 2 + random(`ra${i}`) * 0.2;
        const r0 = 180 + p * 380;
        const r1 = r0 + 140 * (1 - p) + 30;
        return (
          <line
            key={i}
            x1={x + Math.cos(ang) * r0}
            y1={y + Math.sin(ang) * r0}
            x2={x + Math.cos(ang) * r1}
            y2={y + Math.sin(ang) * r1}
            stroke={color}
            strokeWidth={14 * (1 - p) + 2}
            strokeLinecap="round"
            opacity={1 - p}
          />
        );
      })}
      <circle
        cx={x}
        cy={y}
        r={120 + p * 520}
        fill="none"
        stroke={color}
        strokeWidth={22 * (1 - p)}
        opacity={1 - p}
      />
    </svg>
  );
};

// Confeti con gravedad a partir del fotograma `ini`.
const Confeti = ({
  ini,
  x = 540,
  y = 700,
  n = 70,
}: {
  readonly ini: number;
  readonly x?: number;
  readonly y?: number;
  readonly n?: number;
}) => {
  const frame = useCurrentFrame();
  const t = frame - ini;
  if (t < 0 || t > 75) return null;
  const colores = [AMARILLO, ROSA, "#4DABF7", "#51CF66", "white", "#CC5DE8"];
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {new Array(n).fill(0).map((_, i) => {
        const ang = random(`ca${i}`) * Math.PI * 2;
        const vel = 18 + random(`cv${i}`) * 34;
        const px = x + Math.cos(ang) * vel * t * 0.9;
        const py = y + Math.sin(ang) * vel * t * 0.9 - 14 * t + 0.9 * t * t;
        const w = 16 + random(`cw${i}`) * 18;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: px,
              top: py,
              width: w,
              height: w * 0.55,
              borderRadius: 4,
              background: colores[i % colores.length],
              rotate: `${random(`cr${i}`) * 360 + t * (random(`cs${i}`) * 30 - 15)}deg`,
              opacity: interpolate(t, [55, 75], [1, 0], CLAMP),
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

// Destello blanco.
const Destello = ({
  ini,
  dur = 8,
  fuerza = 0.85,
}: {
  readonly ini: number;
  readonly dur?: number;
  readonly fuerza?: number;
}) => {
  const frame = useCurrentFrame();
  const o = decae(frame, ini, dur) * fuerza;
  return o > 0 ? (
    <AbsoluteFill style={{ background: "white", opacity: o }} />
  ) : null;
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
  const subir = disfraz ? 0.14 : 0; // la boca asoma por el hueco de la barba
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
          {/* cejas (ocultas bajo los lentes del disfraz) */}
          {disfraz ? null : (
            <div
              style={{
                position: "absolute",
                left: size * cx - ojo * 0.45,
                top:
                  size * 0.2 -
                  (animo === "curioso" && i === 1 ? size * 0.06 : 0),
                width: ojo * 0.9,
                height: borde * 1.1,
                borderRadius: borde,
                background: TINTA,
                rotate:
                  animo === "curioso"
                    ? i === 0
                      ? "8deg"
                      : "-14deg"
                    : i === 0
                      ? "-6deg"
                      : "6deg",
              }}
            />
          )}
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
            top: size * (0.62 - subir),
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
            top: size * (0.66 - subir),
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
            top: size * (0.64 - subir),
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
      {disfraz ? <Barba size={size} d={d} /> : null}
    </div>
  );
};

// Barba con lentes oscuros (public/cubo/barba.png).
const Barba = ({ size, d }: { readonly size: number; readonly d: number }) => {
  const frame = useCurrentFrame();
  return (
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
  );
};

// ---------- Piezas fijas ----------
const Marca = ({ n }: { readonly n: number }) => {
  const frame = useCurrentFrame();
  const s = spring({ frame: frame - 2, fps: FPS, config: { damping: 12 } });
  return (
    <div
      style={{
        position: "absolute",
        top: 90,
        width: "100%",
        display: "flex",
        justifyContent: "center",
        gap: 18,
        translate: `0 ${(1 - s) * -200}px`,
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
          <Cubo size={90} animo="feliz" disfraz={DISFRAZ} />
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
};

const Progreso = ({ escenas }: { readonly escenas: VideoCubo["escenas"] }) => {
  const frame = useCurrentFrame();
  return (
    <div
      style={{
        position: "absolute",
        top: 40,
        left: 40,
        right: 40,
        display: "flex",
        gap: 12,
      }}
    >
      {ORDEN.map((id) => {
        const e = escenas[id];
        const p = interpolate(frame, [e.from, e.from + e.dur], [0, 1], CLAMP);
        return (
          <div
            key={id}
            style={{
              flex: 1,
              height: 12,
              borderRadius: 6,
              background: "rgba(255,255,255,0.35)",
            }}
          >
            <div
              style={{
                width: `${p * 100}%`,
                height: "100%",
                borderRadius: 6,
                background: "white",
              }}
            />
          </div>
        );
      })}
    </div>
  );
};

// Transición entre escenas: un cubo gira y tapa la pantalla, y se abre en la escena siguiente.
const Transicion = ({
  en,
  color,
}: {
  readonly en: number;
  readonly color: string;
}) => {
  const frame = useCurrentFrame();
  const t = frame - en;
  if (t < -TRANS || t > TRANS) return null;
  const cubre =
    t < 0
      ? Easing.in(Easing.cubic)(interpolate(t, [-TRANS, 0], [0, 1]))
      : Easing.out(Easing.cubic)(interpolate(t, [0, TRANS], [1, 0]));
  const capa = (k: number, c: string) => {
    const s = Math.max(0, cubre * 1.15 - k * 0.15) * 2700;
    return (
      <div
        style={{
          position: "absolute",
          left: 540 - s / 2,
          top: 960 - s / 2,
          width: s,
          height: s,
          borderRadius: s * 0.12,
          background: c,
          rotate: `${45 + t * 7}deg`,
        }}
      />
    );
  };
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {capa(0, AMARILLO)}
      {capa(1, TINTA)}
      {capa(2, tono(color, -0.2))}
    </AbsoluteFill>
  );
};

// Subtítulos palabra a palabra: trozos de hasta 6 palabras que aparecen al sonar;
// la palabra que suena va en amarillo y las palabras clave saltan en rosa.
const trozos = (frases: readonly Frase[]) => {
  const out: Frase[] = [];
  for (const f of frases) {
    const pal = f.texto.split(" ");
    const n = Math.ceil(pal.length / 6);
    const tam = Math.ceil(pal.length / n);
    for (let i = 0; i < pal.length; i += tam)
      out.push({
        texto: pal.slice(i, i + tam).join(" "),
        palabras: f.palabras.slice(i, i + tam),
      });
  }
  return out;
};

// Fotogramas (locales) en que suena una palabra clave.
const momentosClave = (frases: readonly Frase[], enfasis: readonly string[]) =>
  frases.flatMap((f) =>
    f.texto
      .split(" ")
      .map((w, j) => (enfasis.includes(normaliza(w)) ? f.palabras[j] : -1))
      .filter((x) => x >= 0),
  );

const Subtitulos = ({
  frases,
  enfasis,
}: {
  readonly frases: readonly Frase[];
  readonly enfasis: readonly string[];
}) => {
  const frame = useCurrentFrame();
  const lista = trozos(frases);
  let k = 0;
  lista.forEach((f, i) => {
    if (frame >= f.palabras[0] - 2) k = i;
  });
  const f = lista[k];
  if (frame < f.palabras[0] - 2) return null;
  const pal = f.texto.split(" ");
  return (
    <div
      style={{
        position: "absolute",
        top: 1070,
        left: 60,
        right: 60,
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        alignContent: "flex-start",
        gap: "6px 18px",
      }}
    >
      {pal.map((p, j) => {
        const ini = f.palabras[j];
        const finP = f.palabras[j + 1] ?? lista[k + 1]?.palabras[0] ?? ini + 12;
        const activa = frame >= ini && frame < finP;
        const clave = enfasis.includes(normaliza(p));
        const entra = spring({
          frame: frame - (f.palabras[0] - 2),
          fps: FPS,
          config: { damping: 12, stiffness: 200 },
        });
        const salta =
          frame >= ini - 1
            ? 0.8 +
              0.2 *
                spring({
                  frame: frame - ini + 1,
                  fps: FPS,
                  config: { damping: 9, stiffness: 260 },
                })
            : 1;
        const pop = entra;
        const base = clave ? 1.12 : 1;
        return (
          <span
            key={j}
            style={{
              fontFamily: BALOO,
              fontWeight: 800,
              fontSize: 84,
              lineHeight: 1.15,
              color: clave
                ? activa
                  ? "white"
                  : AMARILLO
                : activa
                  ? TINTA
                  : "white",
              background: activa ? (clave ? ROSA : AMARILLO) : "transparent",
              padding: "0 12px",
              borderRadius: 18,
              WebkitTextStroke: activa && !clave ? "0px" : `10px ${TINTA}`,
              paintOrder: "stroke fill",
              boxShadow: activa ? `0 8px 0 ${TINTA}` : "none",
              opacity: frame >= ini - 1 ? 1 : 0.9,
              rotate: activa ? (clave ? "-4deg" : "-2deg") : "0deg",
              scale: String(
                (0.4 + 0.6 * pop) *
                  salta *
                  (activa ? base * 1.06 : clave ? 1.04 : 1),
              ),
              translate: `0 ${(1 - pop) * 30}px`,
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

// La mascota entra con rebote (estirar y aplastar) y salta en cada momento clave.
const Mascota = ({
  animo,
  frases,
  saltos = [],
}: {
  readonly animo: Animo;
  readonly frases: readonly Frase[];
  readonly saltos?: readonly number[];
}) => {
  const frame = useCurrentFrame();
  const entra = spring({
    frame: frame - 3,
    fps: FPS,
    config: { damping: 9, stiffness: 140 },
  });
  const aplasta = golpe(frame, 9, 8);
  const brinco = Math.max(0, ...saltos.map((s) => golpe(frame, s, 10)));
  const flota = Math.sin(frame / 8) * 8;
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: 1440,
        display: "flex",
        justifyContent: "center",
        transformOrigin: "50% 100%",
        translate: `0 ${(1 - entra) * 420 - brinco * 70 + flota}px`,
        scale: `${1 + 0.14 * aplasta - 0.06 * brinco} ${1 - 0.14 * aplasta + 0.1 * brinco}`,
        rotate: `${Math.sin(frame / 11) * 4 + brinco * 6}deg`,
      }}
    >
      <Cubo
        size={260}
        animo={animo}
        disfraz={DISFRAZ}
        boca={aperturaBoca(frame, frases)}
        mirar={Math.sin(frame / 25)}
      />
    </div>
  );
};

// Etiqueta que cae desde la cámara con desenfoque y aterriza con onda expansiva.
const Etiqueta = ({
  texto,
  color,
  tiembla = false,
}: {
  readonly texto: string;
  readonly color: string;
  readonly tiembla?: boolean;
}) => {
  const frame = useCurrentFrame();
  const p = Easing.out(Easing.back(1.6))(
    interpolate(frame, [0, GOLPE_ETIQUETA], [0, 1], CLAMP),
  );
  const borroso = interpolate(frame, [0, GOLPE_ETIQUETA], [14, 0], CLAMP);
  const vibra = tiembla ? Math.sin(frame * 1.7) * 3 : 0;
  return (
    <div
      style={{
        position: "absolute",
        top: 250,
        left: 0,
        right: 0,
        display: "flex",
        justifyContent: "center",
        zIndex: 3,
      }}
    >
      <div
        style={{
          background: color,
          color: TINTA,
          fontFamily: BALOO,
          fontWeight: 800,
          fontSize: 72,
          padding: "4px 50px",
          borderRadius: 26,
          border: `8px solid ${TINTA}`,
          boxShadow: `0 12px 0 ${TINTA}`,
          rotate: `${-4 + vibra}deg`,
          scale: String(interpolate(p, [0, 1], [4, 1])),
          opacity: interpolate(frame, [0, 3], [0, 1], CLAMP),
          filter: `blur(${borroso}px)`,
        }}
      >
        {texto}
      </div>
    </div>
  );
};

// Tarjeta con el icono: gira en 3D al entrar y late con cada palabra clave.
const Tarjeta = ({
  emoji,
  latidos,
}: {
  readonly emoji: string;
  readonly latidos: readonly number[];
}) => {
  const frame = useCurrentFrame();
  const gira = spring({
    frame: frame - 4,
    fps: FPS,
    config: { damping: 11, stiffness: 110 },
  });
  const icono = spring({
    frame: frame - 12,
    fps: FPS,
    config: { damping: 7, stiffness: 160 },
  });
  const late = Math.max(0, ...latidos.map((l) => golpe(frame, l, 9)));
  const flota = Math.sin(frame / 12) * 12;
  return (
    <div
      style={{
        position: "absolute",
        top: 400,
        left: 0,
        right: 0,
        display: "flex",
        justifyContent: "center",
        perspective: 1400,
      }}
    >
      <div
        style={{
          width: 540,
          height: 540,
          borderRadius: 72,
          background: "white",
          border: `10px solid ${TINTA}`,
          boxShadow: `0 24px 0 ${TINTA}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          transform: `rotateY(${(1 - gira) * -110}deg) rotateZ(${Math.sin(frame / 18) * 3}deg)`,
          scale: String((0.5 + 0.5 * gira) * (1 + 0.07 * late)),
          translate: `0 ${flota}px`,
          opacity: interpolate(frame, [3, 7], [0, 1], CLAMP),
        }}
      >
        <div
          style={{
            scale: String(icono * (1 + 0.12 * late)),
            rotate: `${(1 - icono) * -40 + late * 8}deg`,
          }}
        >
          <Emoji e={emoji} size={380} />
        </div>
      </div>
    </div>
  );
};

// Escena 1: el título cae palabra por palabra con sacudida; el emoji entra girando.
const Gancho = ({ v, e }: { readonly v: VideoCubo; readonly e: Escena }) => {
  const frame = useCurrentFrame();
  const palabras = v.titulo.split(" ");
  const finTitulo = TITULO_INI + palabras.length * TITULO_PASO;
  const em = spring({
    frame: frame - finTitulo,
    fps: FPS,
    config: { damping: 8, stiffness: 120 },
  });
  const pregunta = spring({
    frame: frame - finTitulo - 6,
    fps: FPS,
    config: { damping: 6 },
  });
  return (
    <AbsoluteFill>
      <Rayos intensidad={0.8} />
      <div
        style={{
          position: "absolute",
          top: 260,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
          scale: String(em),
          rotate: `${(1 - em) * 300 + Math.sin(frame / 9) * 6}deg`,
        }}
      >
        <Emoji e={v.emojis[0]} size={320} />
        <div
          style={{
            position: "absolute",
            marginLeft: 400,
            marginTop: -30,
            rotate: `${18 + Math.sin(frame / 5) * 10}deg`,
            scale: String(pregunta),
          }}
        >
          <Emoji e="❓" size={160} />
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          top: 640,
          left: 50,
          right: 50,
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          gap: "0 26px",
        }}
      >
        {palabras.map((w, i) => {
          const ini = TITULO_INI + i * TITULO_PASO;
          const p = Easing.out(Easing.back(1.8))(
            interpolate(frame, [ini, ini + 6], [0, 1], CLAMP),
          );
          return (
            <span
              key={i}
              style={{
                fontFamily: BALOO,
                fontWeight: 800,
                fontSize: v.titulo.length > 32 ? 104 : 122,
                lineHeight: 1.02,
                color: i === palabras.length - 1 ? AMARILLO : "white",
                WebkitTextStroke: `16px ${TINTA}`,
                paintOrder: "stroke fill",
                textShadow: `0 12px 0 ${TINTA}`,
                display: "inline-block",
                opacity: frame >= ini ? 1 : 0,
                scale: String(interpolate(p, [0, 1], [3, 1])),
                rotate: `${(1 - p) * (random(`tw${i}`) * 30 - 15)}deg`,
                filter: `blur(${(1 - p) * 10}px)`,
              }}
            >
              {w}
            </span>
          );
        })}
      </div>
      <Subtitulos frases={e.frases} enfasis={v.enfasis} />
      <Mascota animo="curioso" frases={e.frases} />
      <Rafaga ini={finTitulo} x={540} y={420} />
      <Destello ini={0} dur={7} fuerza={1} />
    </AbsoluteFill>
  );
};

const Dato = ({
  v,
  e,
  i,
}: {
  readonly v: VideoCubo;
  readonly e: Escena;
  readonly i: number;
}) => {
  const claves = momentosClave(e.frases, v.enfasis);
  const increible = i === 3;
  return (
    <AbsoluteFill>
      <Rayos intensidad={increible ? 1.6 : 1} />
      <Tarjeta emoji={v.emojis[i]} latidos={claves} />
      <Etiqueta
        texto={increible ? "¡INCREÍBLE!" : `DATO ${i}`}
        color={increible ? "#FF8FAB" : AMARILLO}
        tiembla={increible}
      />
      <Rafaga ini={GOLPE_ETIQUETA} x={540} y={300} />
      <Subtitulos frases={e.frases} enfasis={v.enfasis} />
      <Mascota animo="habla" frases={e.frases} saltos={claves} />
      {increible ? (
        <>
          <Confeti ini={GOLPE_ETIQUETA} y={330} />
          <Destello ini={GOLPE_ETIQUETA} dur={9} fuerza={0.75} />
        </>
      ) : null}
    </AbsoluteFill>
  );
};

// Cierre: tarjeta para comentar, la mano toca «Sígueme» y el botón pasa a «Siguiendo».
const Cierre = ({ v, e }: { readonly v: VideoCubo; readonly e: Escena }) => {
  const frame = useCurrentFrame();
  const s = spring({ frame: frame - 2, fps: FPS, config: { damping: 9 } });
  const boton = spring({ frame: frame - 18, fps: FPS, config: { damping: 8 } });
  const seguido = frame >= TOQUE_SEGUIR + 2;
  const presion = golpe(frame, TOQUE_SEGUIR - 2, 6);
  const mano = interpolate(
    frame,
    [24, TOQUE_SEGUIR - 2, TOQUE_SEGUIR + 10, TOQUE_SEGUIR + 22],
    [0, 1, 1, 0],
    CLAMP,
  );
  const late = seguido ? 1 : 1 + 0.05 * Math.sin(frame / 4);
  return (
    <AbsoluteFill>
      <Rayos />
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
          rotate: `${(1 - s) * -14}deg`,
        }}
      >
        <div style={{ rotate: `${Math.sin(frame / 6) * 8}deg` }}>
          <Emoji e="💬" size={170} />
        </div>
        <div
          style={{
            fontFamily: BALOO,
            fontWeight: 800,
            fontSize: 62,
            color: TINTA,
          }}
        >
          Comenta
        </div>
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
            scale: String(1 + 0.04 * Math.sin(frame / 5)),
          }}
        >
          «{v.clave}»
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          top: 870,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
          scale: String(boton * late * (1 - 0.1 * presion)),
        }}
      >
        <div
          style={{
            background: seguido ? VERDE : "#FF3B5C",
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
          {seguido ? "✓ Siguiendo" : "+ Sígueme"}
        </div>
      </div>
      {/* mano que toca el botón */}
      <div
        style={{
          position: "absolute",
          left: 640 - (1 - mano) * -200,
          top: 930 + (1 - mano) * 260 + presion * 18,
          opacity: mano,
          rotate: "-15deg",
        }}
      >
        <Emoji e="👆" size={150} />
      </div>
      <Rafaga ini={TOQUE_SEGUIR} x={540} y={915} color={AMARILLO} />
      <Subtitulos frases={e.frases} enfasis={v.enfasis} />
      <Mascota animo="feliz" frases={e.frases} saltos={[TOQUE_SEGUIR + 2]} />
      <Confeti ini={TOQUE_SEGUIR + 2} y={900} n={80} />
    </AbsoluteFill>
  );
};

// Sacudida y empujón de cámara en cada impacto (fotogramas absolutos).
const impactos = (v: VideoCubo) => {
  const e = v.escenas;
  const out: { f: number; fuerza: number }[] = [];
  v.titulo.split(" ").forEach((_, i) =>
    out.push({
      f: e.Gancho.from + TITULO_INI + i * TITULO_PASO + 4,
      fuerza: 0.5,
    }),
  );
  for (const id of ["Dato1", "Dato2", "Dato3"] as const) {
    out.push({
      f: e[id].from + GOLPE_ETIQUETA,
      fuerza: id === "Dato3" ? 1.6 : 1,
    });
    for (const m of momentosClave(e[id].frases, v.enfasis))
      out.push({ f: e[id].from + m, fuerza: 0.25 });
  }
  out.push({ f: e.Cta.from + 2, fuerza: 0.8 });
  out.push({ f: e.Cta.from + TOQUE_SEGUIR, fuerza: 0.6 });
  return out;
};

const Camara = ({
  v,
  children,
}: {
  readonly v: VideoCubo;
  readonly children: React.ReactNode;
}) => {
  const frame = useCurrentFrame();
  let dx = 0;
  let dy = 0;
  let zoom = 0;
  for (const { f, fuerza } of impactos(v)) {
    const k = decae(frame, f, 10) * fuerza;
    if (k <= 0) continue;
    dx += Math.sin((frame - f) * 2.9 + f) * 22 * k;
    dy += Math.cos((frame - f) * 3.7 + f) * 18 * k;
    zoom += 0.035 * k;
  }
  // acercamiento lento dentro de cada escena
  const esc = ORDEN.map((id) => v.escenas[id]).find(
    (s) => frame >= s.from && frame < s.from + s.dur,
  );
  const lento = esc
    ? interpolate(frame, [esc.from, esc.from + esc.dur], [1, 1.05], CLAMP)
    : 1;
  return (
    <AbsoluteFill
      style={{
        translate: `${dx}px ${dy}px`,
        scale: String(lento + zoom),
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

export const CuboCurioso = ({ v }: { readonly v: VideoCubo }) => {
  const e = v.escenas;
  return (
    <AbsoluteFill style={{ backgroundColor: v.color, overflow: "hidden" }}>
      <Camara v={v}>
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
      </Camara>
      {ORDEN.slice(1).map((id) => (
        <Transicion key={id} en={e[id].from} color={v.color} />
      ))}
      <Progreso escenas={e} />
      <Marca n={v.n} />
      <Audio src={staticFile(`cubo/${v.slug}/narracion.wav`)} />
      <Audio src={staticFile(`cubo/${v.slug}/musica-y-efectos.wav`)} />
    </AbsoluteFill>
  );
};
