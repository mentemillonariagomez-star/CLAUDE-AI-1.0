import { Audio } from "@remotion/media";
import type { CSSProperties, ReactNode } from "react";
import {
  AbsoluteFill,
  Easing,
  random,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { entre, fuenteLocal, SALIDA, sacudida } from "../Motivacion/util";
import { ANCHOS } from "./datos";
import { FIN_VOZ, W } from "./tiempos";

const NEGRA = fuenteLocal("ArchivoBlackLocal", "fe/ArchivoBlack.woff2");
const SERIF = fuenteLocal("InstrumentSerifLocal", "fe/InstrumentSerif.woff2");

const TINTA = "#111111";
const PAPEL = "#F3EDE0";
const ROJO = "#F0381E";

const ESPACIO = -0.035;
const ancho = (t: string) =>
  [...t].reduce((s, l) => s + (ANCHOS[l] ?? 0.6) + ESPACIO, 0);

type Anim = "golpe" | "sube" | "izq" | "der" | "cae";
type Trozo = string | { t: string; c?: string; s?: CSSProperties };

// Línea que llena exactamente `w` píxeles; cada palabra entra cuando se dice.
const Linea = ({
  p,
  i,
  w = 940,
  max = 400,
  anim = "golpe",
  color,
}: {
  readonly p: Trozo[];
  readonly i: number[];
  readonly w?: number;
  readonly max?: number;
  readonly anim?: Anim;
  readonly color?: string;
}) => {
  const frame = useCurrentFrame();
  const txt = p.map((x) => (typeof x === "string" ? x : x.t));
  const tam = Math.min(max, w / ancho(txt.join(" ")));
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "center",
        gap: tam * 0.2,
        fontFamily: NEGRA,
        fontSize: tam,
        lineHeight: 0.96,
        letterSpacing: `${ESPACIO}em`,
        color,
        whiteSpace: "nowrap",
      }}
    >
      {p.map((x, k) => {
        const ini = W(i[k]) - 2;
        const e = (a: number, b: number, d = 7) =>
          entre(frame, ini, ini + d, a, b, SALIDA);
        const estilo: CSSProperties =
          anim === "golpe"
            ? {
                scale: String(e(1.9, 1, 6)),
                opacity: entre(frame, ini, ini + 2, 0, 1),
              }
            : anim === "sube"
              ? { translate: `0 ${e(115, 0, 9)}%` }
              : anim === "cae"
                ? {
                    translate: `0 ${e(-260, 0, 8)}%`,
                    opacity: entre(frame, ini, ini + 2, 0, 1),
                  }
                : {
                    translate: `${e(anim === "izq" ? -1100 : 1100, 0, 9)}px 0`,
                  };
        const pieza = typeof x === "string" ? {} : { color: x.c, ...x.s };
        return (
          <span
            key={k}
            style={{
              display: "inline-block",
              overflow: anim === "sube" ? "hidden" : undefined,
              paddingTop: anim === "sube" ? "0.14em" : undefined,
              marginTop: anim === "sube" ? "-0.14em" : undefined,
            }}
          >
            <span style={{ display: "inline-block", ...pieza, ...estilo }}>
              {txt[k]}
            </span>
          </span>
        );
      })}
    </div>
  );
};

// Apunte en cursiva, palabra por palabra.
const Nota = ({
  t,
  i,
  size = 92,
  color,
}: {
  readonly t: string;
  readonly i: number;
  readonly size?: number;
  readonly color?: string;
}) => {
  const frame = useCurrentFrame();
  return (
    <div
      style={{
        fontFamily: SERIF,
        fontSize: size,
        lineHeight: 1.05,
        textAlign: "center",
        color,
        maxWidth: 940,
      }}
    >
      {t.split(" ").map((x, k) => (
        <span
          key={k}
          style={{
            display: "inline-block",
            marginRight: "0.24em",
            opacity: entre(frame, W(i + k) - 2, W(i + k) + 3, 0, 1),
            translate: `0 ${entre(frame, W(i + k) - 2, W(i + k) + 6, 30, 0, SALIDA)}px`,
          }}
        >
          {x}
        </span>
      ))}
    </div>
  );
};

const Pila = ({
  children,
  gap = 20,
  top = 0,
  s,
}: {
  readonly children: ReactNode;
  readonly gap?: number;
  readonly top?: number;
  readonly s?: CSSProperties;
}) => (
  <AbsoluteFill
    style={{
      justifyContent: "center",
      alignItems: "center",
      paddingBottom: 160 - top,
      ...s,
    }}
  >
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap,
        alignItems: "center",
      }}
    >
      {children}
    </div>
  </AbsoluteFill>
);

const Disco = ({
  r,
  color,
  x = 540,
  y = 880,
}: {
  readonly r: number;
  readonly color: string;
  readonly x?: number;
  readonly y?: number;
}) => (
  <div
    style={{
      position: "absolute",
      left: x - r,
      top: y - r,
      width: 2 * r,
      height: 2 * r,
      borderRadius: "50%",
      backgroundColor: color,
    }}
  />
);
const Lienzo = ({ children }: { readonly children: ReactNode }) => (
  <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
    {children}
  </svg>
);

type Carta = {
  de: number;
  fondo: string;
  tinta: string;
  Contenido: () => ReactNode;
  entrada?: "disco" | "arriba" | "lado" | "corte";
};

const Tachon = ({
  i,
  color = ROJO,
  grosor = 34,
}: {
  readonly i: number;
  readonly color?: string;
  readonly grosor?: number;
}) => {
  const frame = useCurrentFrame();
  return (
    <div
      style={{
        position: "absolute",
        left: -30,
        right: -30,
        top: "44%",
        height: grosor,
        backgroundColor: color,
        rotate: "-4deg",
        transformOrigin: "0 50%",
        scale: `${entre(frame, W(i) + 4, W(i) + 12, 0, 1, SALIDA)} 1`,
      }}
    />
  );
};

const CARTAS: Carta[] = [
  {
    de: 0,
    fondo: TINTA,
    tinta: PAPEL,
    Contenido: () => {
      const f = useCurrentFrame();
      return (
        <>
          <Disco
            r={
              entre(f, W(4) - 2, W(4) + 12, 0, 330, SALIDA) *
                (1 + 0.05 * Math.sin(f / 3.4) ** 8) +
              entre(f, W(7), W(7) + 14, 0, 110, SALIDA)
            }
            color={ROJO}
            y={815}
          />
          <Pila gap={10}>
            <Linea p={["SI", "DIOS"]} i={[0, 1]} />
            <Linea p={["PUSO", "ESE"]} i={[2, 3]} w={820} anim="sube" />
            <Linea p={["SUEÑO"]} i={[4]} />
            <Linea p={["EN TU", "CORAZÓN"]} i={[5, 7]} anim="sube" />
          </Pila>
        </>
      );
    },
  },
  {
    de: 8,
    fondo: ROJO,
    tinta: PAPEL,
    entrada: "disco",
    Contenido: () => (
      <Pila>
        <Linea p={["NO", "FUE", "UN"]} i={[8, 9, 10]} w={800} anim="sube" />
        <div style={{ position: "relative" }}>
          <Linea p={["ERROR"]} i={[11]} />
          <Tachon i={11} color={TINTA} grosor={44} />
        </div>
      </Pila>
    ),
  },
  {
    de: 12,
    fondo: PAPEL,
    tinta: TINTA,
    entrada: "arriba",
    Contenido: () => {
      const f = useCurrentFrame();
      const c = (d: number) =>
        entre(f, W(16) + d, W(16) + d + 16, 0, 1, SALIDA);
      return (
        <>
          <Lienzo>
            <rect
              x={520}
              y={1920 - 560 * c(0)}
              width={40}
              height={600}
              fill={TINTA}
            />
            <g transform="translate(540 1370)">
              {[0, 60, 120, 180, 240, 300].map((g, k) => (
                <circle
                  key={g}
                  cx={0}
                  cy={-105 * c(7 + k)}
                  r={82 * c(7 + k)}
                  fill={ROJO}
                  transform={`rotate(${g + f * 0.5})`}
                />
              ))}
              <circle r={60 * c(7)} fill={PAPEL} />
            </g>
          </Lienzo>
          <Pila top={-620}>
            <Linea p={["ÉL", "SABE"]} i={[12, 13]} w={820} />
            <Nota t="lo que sembró" i={14} size={150} />
            <Linea p={["EN TI"]} i={[17]} w={560} color={ROJO} />
          </Pila>
        </>
      );
    },
  },
  {
    de: 19,
    fondo: TINTA,
    tinta: PAPEL,
    entrada: "lado",
    Contenido: () => {
      const f = useCurrentFrame();
      return (
        <Pila
          gap={26}
          s={{ scale: String(entre(f, W(25), W(28), 1, 1.05, Easing.linear)) }}
        >
          <Nota t="y también sabe que alcanzar" i={19} />
          <Linea p={["ALGO"]} i={[24]} w={460} anim="sube" />
          <div
            style={{
              scale: `1 ${entre(f, W(25), W(26) + 6, 0.35, 1.75, SALIDA)}`,
              margin: "90px 0",
            }}
          >
            <Linea p={["GRANDE"]} i={[25]} w={1000} color={ROJO} />
          </div>
          <Linea p={["NO SERÁ", "FÁCIL"]} i={[26, 28]} w={900} anim="sube" />
        </Pila>
      );
    },
  },
  {
    de: 29,
    fondo: PAPEL,
    tinta: TINTA,
    entrada: "corte",
    Contenido: () => {
      const f = useCurrentFrame();
      const t = f - W(31);
      const cae = t < 0 ? 0 : Math.min(1, (t / 9) ** 2);
      return (
        <>
          <div
            style={{
              position: "absolute",
              top: 420,
              width: "100%",
              opacity: f >= W(32) - 2 ? 0 : 1,
            }}
          >
            <Linea p={["VAS A"]} i={[29]} w={640} />
          </div>
          <div
            style={{
              position: "absolute",
              top: 690 + cae * 470,
              width: "100%",
              rotate: `${cae * 13}deg`,
            }}
          >
            <Linea p={["CAER"]} i={[31]} w={800} color={ROJO} />
          </div>
          <div
            style={{
              position: "absolute",
              top: 300,
              width: "100%",
              translate: `${Math.sin(f * 0.9) * 16}px 0`,
              filter: `blur(${f >= W(34) ? Math.abs(Math.sin(f / 3)) * 7 : 0}px)`,
            }}
          >
            <Linea p={["VAS A"]} i={[32]} w={560} />
            <div style={{ height: 16 }} />
            <Linea p={["DUDAR"]} i={[34]} w={900} />
          </div>
        </>
      );
    },
  },
  {
    de: 35,
    fondo: TINTA,
    tinta: PAPEL,
    entrada: "arriba",
    Contenido: () => {
      const f = useCurrentFrame();
      return (
        <Pila gap={24}>
          <Nota t="Habrá días en que" i={35} size={120} />
          <Linea p={["TODO", "EN", "TI"]} i={[39, 40, 41]} anim="sube" />
          <Nota t="querrá" i={42} size={120} />
          <div
            style={{
              display: "flex",
              fontFamily: NEGRA,
              fontSize: 186,
              letterSpacing: "-0.035em",
              lineHeight: 1,
              color: ROJO,
            }}
          >
            {[..."RENDIRSE"].map((l, k) => {
              const t = Math.max(0, f - W(43) - 7 - k * 2.2);
              return (
                <span
                  key={k}
                  style={{
                    display: "inline-block",
                    opacity: entre(f, W(43) - 2, W(43) + 1, 0, 1),
                    translate: `0 ${Math.min(520, t * t * 1.1)}px`,
                    rotate: `${Math.min(80, t * 3.4) * (k % 2 ? 1 : -1)}deg`,
                  }}
                >
                  {l}
                </span>
              );
            })}
          </div>
        </Pila>
      );
    },
  },
  {
    de: 44,
    fondo: ROJO,
    tinta: PAPEL,
    entrada: "disco",
    Contenido: () => {
      const f = useCurrentFrame();
      const x = entre(f, W(50), W(53), -60, 620, Easing.linear);
      const j = entre(f, W(52) - 4, W(52) + 10, 900, 0, SALIDA);
      return (
        <>
          <Pila top={-330} gap={18}>
            <Nota t="Pero ahí es donde debes recordar" i={44} size={112} />
            <div style={{ height: 20 }} />
            <Linea p={["QUIÉN"]} i={[50]} w={600} color={TINTA} />
            <Linea p={["CAMINA"]} i={[51]} w={760} color={TINTA} anim="sube" />
            <Linea p={["CONTIGO"]} i={[52]} w={940} />
          </Pila>
          <Lienzo>
            <path
              d={`M-100 1450H${x + 250}`}
              stroke={TINTA}
              strokeWidth={10}
              strokeDasharray="4 34"
              strokeLinecap="round"
            />
            <circle
              cx={x}
              cy={1390 - Math.abs(Math.sin(f / 4)) * 46}
              r={58}
              fill={TINTA}
            />
            <circle
              cx={x + 200 - j}
              cy={1362 - Math.abs(Math.sin(f / 4 + 0.7)) * 46}
              r={86}
              fill={PAPEL}
            />
          </Lienzo>
        </>
      );
    },
  },
  {
    de: 53,
    fondo: PAPEL,
    tinta: TINTA,
    entrada: "lado",
    Contenido: () => {
      const f = useCurrentFrame();
      const r = entre(f, W(60) - 2, W(60) + 12, 0, 1, SALIDA);
      return (
        <>
          <Lienzo>
            <g transform={`translate(540 960) rotate(${f * 0.6}) scale(${r})`}>
              {new Array(20).fill(0).map((_, k) => (
                <path
                  key={k}
                  d="M0 0L-85 -1500H85Z"
                  fill={ROJO}
                  transform={`rotate(${k * 18})`}
                />
              ))}
            </g>
          </Lienzo>
          <Pila>
            <Nota t="No es solo tu fuerza," i={53} size={124} />
            <div style={{ height: 30 }} />
            <Linea p={["ES LA"]} i={[58]} w={420} />
            <Linea p={["FUERZA"]} i={[60]} w={980} />
            <Linea p={["DE", "DIOS"]} i={[61, 62]} w={980} />
          </Pila>
        </>
      );
    },
  },
  {
    de: 63,
    fondo: TINTA,
    tinta: PAPEL,
    entrada: "corte",
    Contenido: () => {
      const f = useCurrentFrame();
      const x = 540 + Math.sin(f / 9) * 330;
      const y = 900 + Math.cos(f / 13) * 260;
      const R = entre(f, W(67) - 4, W(67) + 8, 1700, 235, SALIDA);
      return (
        <>
          <Pila>
            <Oscuras color="#1f1f1f" />
          </Pila>
          <AbsoluteFill
            style={{
              clipPath: `circle(${R}px at ${x}px ${y}px)`,
              backgroundColor: f >= W(67) - 4 ? PAPEL : undefined,
              color: f >= W(67) - 4 ? TINTA : PAPEL,
            }}
          >
            <Pila>
              <Oscuras />
            </Pila>
          </AbsoluteFill>
        </>
      );
    },
  },
  {
    de: 71,
    fondo: ROJO,
    tinta: PAPEL,
    entrada: "arriba",
    Contenido: () => {
      const f = useCurrentFrame();
      return (
        <Pila gap={24}>
          <div style={{ translate: `0 ${Math.sin(f / 8) * 14}px` }}>
            <Linea p={["LA FE"]} i={[72]} w={980} />
          </div>
          <Nota t="que sostienes" i={73} size={130} />
          <Linea
            p={["CUANDO", "NADIE"]}
            i={[75, 76]}
            color={TINTA}
            anim="sube"
          />
          <Linea p={["CREE", "EN TI"]} i={[77, 79]} color={TINTA} anim="sube" />
        </Pila>
      );
    },
  },
  {
    de: 80,
    fondo: PAPEL,
    tinta: TINTA,
    entrada: "disco",
    Contenido: () => {
      const f = useCurrentFrame();
      const u = f - W(88) + 2;
      return (
        <>
          {u > 0
            ? new Array(9).fill(0).map((_, k) => {
                const z = k + ((u / 9) % 1);
                const e = 1.25 * 0.68 ** z;
                return (
                  <div
                    key={k}
                    style={{
                      position: "absolute",
                      left: 0,
                      right: 0,
                      top: 620 + 1000 * 0.68 ** z - 145,
                      textAlign: "center",
                      fontFamily: NEGRA,
                      fontSize: 290,
                      lineHeight: 1,
                      letterSpacing: "-0.035em",
                      color: (k - Math.floor(u / 9) + 90) % 2 ? TINTA : ROJO,
                      scale: String(e),
                      opacity: entre(u, k * 0.8, k * 0.8 + 4, 0, 1),
                    }}
                  >
                    LEJOS
                  </div>
                );
              })
            : null}
          <Pila top={u > 0 ? -860 : 0}>
            <Nota t="Eso es lo que te va a" i={80} size={118} />
            {u > 0 ? null : <Linea p={["LLEVAR"]} i={[87]} />}
          </Pila>
        </>
      );
    },
  },
  {
    de: 89,
    fondo: TINTA,
    tinta: PAPEL,
    entrada: "corte",
    Contenido: () => {
      const f = useCurrentFrame();
      const fila = (i: number, top: number, color: string, h: number) => (
        <div
          style={{
            position: "absolute",
            top,
            left: 0,
            width: 1080,
            height: h,
            backgroundColor: color,
            translate: `${entre(f, W(i) - 3, W(i) + 8, top % 2 ? -1080 : 1080, 0, SALIDA)}px 0`,
          }}
        />
      );
      return (
        <>
          {fila(89, 260, ROJO, 360)}
          {fila(91, 620, PAPEL, 400)}
          {fila(94, 1020, TINTA, 480)}
          <div style={{ position: "absolute", top: 300, width: "100%" }}>
            <Nota t="Cada" i={89} size={120} color={PAPEL} />
            <Linea p={["SACRIFICIO"]} i={[90]} w={980} anim="izq" />
          </div>
          <div
            style={{
              position: "absolute",
              top: 645,
              width: "100%",
              color: TINTA,
            }}
          >
            <Nota t="cada" i={91} size={120} />
            <Linea p={["ESFUERZO"]} i={[92]} w={960} anim="der" />
            <div style={{ opacity: 0.55 }}>
              <Nota t="silencioso," i={93} size={92} />
            </div>
          </div>
          <div style={{ position: "absolute", top: 1045, width: "100%" }}>
            <Nota t="cada" i={94} size={120} />
            <Linea p={["MAÑANA"]} i={[95]} w={960} anim="izq" color={ROJO} />
            <Nota t="que te levantas a pesar del cansancio" i={96} size={76} />
          </div>
        </>
      );
    },
  },
  {
    de: 103,
    fondo: PAPEL,
    tinta: TINTA,
    entrada: "arriba",
    Contenido: () => {
      const f = useCurrentFrame();
      return (
        <>
          <Lienzo>
            {new Array(9).fill(0).map((_, k) => {
              const h =
                (260 + k * 125) *
                entre(f, W(106) + k * 2.6, W(106) + k * 2.6 + 12, 0, 1, SALIDA);
              return (
                <rect
                  key={k}
                  x={k * 120}
                  y={1920 - h}
                  width={121}
                  height={h}
                  fill={k % 2 ? ROJO : "#FF6A4D"}
                />
              );
            })}
          </Lienzo>
          <Pila top={-420} gap={26}>
            <Nota t="todo eso está" i={103} size={140} />
            <Linea p={["CONSTRUYENDO"]} i={[106]} w={990} />
            <Linea p={["ALGO"]} i={[107]} w={480} anim="sube" />
            <Linea p={["PODEROSO"]} i={[108]} w={990} />
          </Pila>
        </>
      );
    },
  },
  {
    de: 109,
    fondo: TINTA,
    tinta: PAPEL,
    entrada: "lado",
    Contenido: () => {
      const f = useCurrentFrame();
      const abre = entre(f, W(114) - 4, W(114) + 8, 0, 1, SALIDA);
      const ve = f >= W(114) - 4;
      return (
        <>
          <Lienzo>
            <clipPath id="parpado">
              <path
                d={`M40 860Q540 ${860 - 620 * abre} 1040 860Q540 ${860 + 620 * abre} 40 860Z`}
              />
            </clipPath>
            <g clipPath="url(#parpado)">
              <rect width={1080} height={1920} fill={PAPEL} />
              <circle cx={540} cy={860} r={270} fill={ROJO} />
              <circle cx={540} cy={860} r={130} fill={TINTA} />
              <circle cx={590} cy={805} r={36} fill={PAPEL} />
            </g>
          </Lienzo>
          {ve ? (
            <div
              style={{
                position: "absolute",
                top: 1230,
                width: "100%",
                display: "flex",
                flexDirection: "column",
                gap: 14,
              }}
            >
              <Linea p={["DIOS", "SÍ"]} i={[114, 115]} w={760} />
              <Linea p={["LO", "VE"]} i={[116, 117]} w={560} color={ROJO} />
            </div>
          ) : (
            <Pila
              gap={20}
              s={{ filter: `blur(${entre(f, W(112), W(113) + 8, 0, 18)}px)` }}
            >
              <Nota t="Aunque" i={109} size={140} />
              <Linea p={["NO LO", "VEAS"]} i={[110, 112]} />
              <Linea p={["AÚN"]} i={[113]} w={560} />
            </Pila>
          )}
        </>
      );
    },
  },
  {
    de: 118,
    fondo: ROJO,
    tinta: PAPEL,
    entrada: "corte",
    Contenido: () => {
      const f = useCurrentFrame();
      return (
        <>
          <div
            style={{
              position: "absolute",
              left: 0,
              top: 1060,
              width: 1080,
              rotate: `${entre(f, W(118), W(118) + 9, 0, -84, Easing.in(Easing.quad))}deg`,
              transformOrigin: "50% 50%",
              translate: `${entre(f, W(118), W(118) + 9, 0, -250)}px -190px`,
            }}
          >
            <Linea p={["¿CAÍSTE?"]} i={[118]} w={960} color={TINTA} />
          </div>
          <div
            style={{ position: "absolute", left: 480, top: 700, width: 560 }}
          >
            <Nota t="No pasa nada." i={119} size={190} />
          </div>
        </>
      );
    },
  },
  {
    de: 122,
    fondo: PAPEL,
    tinta: TINTA,
    entrada: "arriba",
    Contenido: () => {
      const f = useCurrentFrame();
      const seg = f >= W(125) - 2;
      const ini = W(seg ? 125 : 122);
      return (
        <>
          <Lienzo>
            <rect x={0} y={1130} width={1080} height={14} fill={TINTA} />
          </Lienzo>
          <div
            style={{
              position: "absolute",
              top: 940,
              width: "100%",
              transformOrigin: "50% 100%",
              transform: `perspective(1100px) rotateX(${entre(f, ini - 2, ini + 11, -96, 0, Easing.out(Easing.back(1.8)))}deg)`,
              scale: seg ? "1 1.9" : "1 1.25",
            }}
          >
            <Linea
              p={["LEVÁNTATE"]}
              i={[seg ? 125 : 122]}
              w={990}
              anim="sube"
              color={seg ? ROJO : TINTA}
            />
          </div>
          <div style={{ position: "absolute", top: 1190, width: "100%" }}>
            {seg ? (
              <Linea p={["MÁS", "FUERTE"]} i={[126, 127]} w={820} />
            ) : (
              <Linea p={["MÁS", "SABIO"]} i={[123, 124]} w={700} color={ROJO} />
            )}
          </div>
        </>
      );
    },
  },
  {
    de: 128,
    fondo: TINTA,
    tinta: PAPEL,
    entrada: "lado",
    Contenido: () => {
      const f = useCurrentFrame();
      return (
        <>
          <div
            style={{
              position: "absolute",
              left: 0,
              top: 880,
              width: 1080,
              height: 1040,
              backgroundColor: ROJO,
              translate: `0 ${entre(f, W(132) - 4, W(132) + 7, 1040, 0, SALIDA)}px`,
            }}
          />
          <div
            style={{
              position: "absolute",
              top: 330,
              width: "100%",
              display: "flex",
              flexDirection: "column",
              gap: 16,
            }}
          >
            <Nota t="Los sueños" i={128} size={130} />
            <Linea p={["GRANDES"]} i={[130]} w={980} />
            <Nota t="requieren" i={131} size={130} />
          </div>
          <div
            style={{
              position: "absolute",
              top: 960,
              width: "100%",
              color: TINTA,
              display: "flex",
              flexDirection: "column",
              gap: 16,
            }}
          >
            <Linea p={["BATALLAS"]} i={[132]} w={980} />
            <div style={{ scale: "1 1.5", marginTop: 50 }}>
              <Linea p={["GRANDES"]} i={[133]} w={980} color={PAPEL} />
            </div>
          </div>
        </>
      );
    },
  },
  {
    de: 134,
    fondo: ROJO,
    tinta: TINTA,
    entrada: "corte",
    Contenido: () => (
      <Pila gap={26}>
        <Linea p={["NO"]} i={[134]} w={980} max={700} color={PAPEL} />
        <Linea p={["RENUNCIES"]} i={[135]} w={980} anim="sube" />
        <Linea p={["AHORA"]} i={[136]} w={980} />
      </Pila>
    ),
  },
  {
    de: 137,
    fondo: PAPEL,
    tinta: TINTA,
    entrada: "disco",
    Contenido: () => (
      <Pila gap={28}>
        <Linea p={["NO", "ABANDONES"]} i={[137, 138]} w={980} anim="sube" />
        <Linea p={["TU"]} i={[139]} w={260} anim="sube" />
        <Linea p={["PROPÓSITO"]} i={[140]} w={980} color={ROJO} />
        <div style={{ height: 40 }} />
        <div style={{ position: "relative" }}>
          <Nota t="por miedo" i={141} size={150} />
          <Tachon i={142} grosor={18} />
        </div>
        <div style={{ position: "relative" }}>
          <Nota t="o por cansancio" i={143} size={150} />
          <Tachon i={145} grosor={18} />
        </div>
      </Pila>
    ),
  },
  {
    de: 146,
    fondo: TINTA,
    tinta: PAPEL,
    entrada: "corte",
    Contenido: () => {
      const f = useCurrentFrame();
      return (
        <AbsoluteFill
          style={{ justifyContent: "center", gap: 6, paddingBottom: 60 }}
        >
          {new Array(11).fill(0).map((_, k) => (
            <div
              key={k}
              style={{
                translate: `${entre(f, W(146) - 2, W(146) + 12, (k % 2 ? 1 : -1) * (1100 + k * 60), 0, SALIDA)}px 0`,
                opacity: k === 5 ? 1 : 0.28,
              }}
            >
              <Linea
                p={["DISCIPLÍNATE"]}
                i={[146]}
                w={1010}
                anim="sube"
                color={k === 5 ? ROJO : PAPEL}
              />
            </div>
          ))}
        </AbsoluteFill>
      );
    },
  },
  {
    de: 147,
    fondo: PAPEL,
    tinta: TINTA,
    entrada: "corte",
    Contenido: () => {
      const f = useCurrentFrame();
      const u = entre(f, W(147) - 2, W(147) + 13, 0, 1, SALIDA);
      return (
        <>
          <Lienzo>
            {[0, 1, 2, 3].map((k) => (
              <circle
                key={k}
                cx={540}
                cy={880}
                r={(470 - k * 120) * (2.6 - 1.6 * u)}
                fill={k % 2 ? PAPEL : ROJO}
              />
            ))}
          </Lienzo>
          <Pila s={{ filter: `blur(${(1 - u) * 40}px)` }}>
            <Linea p={["ENFÓCATE"]} i={[147]} w={1000} />
          </Pila>
        </>
      );
    },
  },
  {
    de: 148,
    fondo: ROJO,
    tinta: PAPEL,
    entrada: "arriba",
    Contenido: () => {
      const f = useCurrentFrame();
      return (
        <>
          <Lienzo>
            {new Array(7).fill(0).map((_, k) => {
              const u = entre(
                f,
                W(149) + k * 3,
                W(149) + k * 3 + 9,
                0,
                1,
                SALIDA,
              );
              return (
                <rect
                  key={k}
                  x={k * 155}
                  y={1680 - k * 75 + (1 - u) * 700}
                  width={155}
                  height={1000}
                  fill={TINTA}
                  opacity={0.35 + k * 0.1}
                />
              );
            })}
          </Lienzo>
          <Pila top={-240} gap={26}>
            <Linea p={["CONFÍA"]} i={[148]} w={980} />
            <Nota t="en el" i={149} size={150} />
            <Linea p={["PROCESO"]} i={[151]} w={980} anim="sube" />
          </Pila>
        </>
      );
    },
  },
  {
    de: 152,
    fondo: TINTA,
    tinta: PAPEL,
    entrada: "lado",
    Contenido: () => {
      const f = useCurrentFrame();
      const u = entre(f, W(152), W(161), 0, 1);
      const letra = (t: string, i: number, top: number, size: number) => (
        <div
          style={{
            position: "absolute",
            top,
            width: "100%",
            display: "flex",
            justifyContent: "center",
            fontFamily: NEGRA,
            fontSize: size,
            lineHeight: 1,
            letterSpacing: "-0.035em",
          }}
        >
          {[...t].map((l, k) => {
            const v = entre(f, W(i) - 10 + k, W(i) + 10 + k, 1, 0, SALIDA);
            return (
              <span
                key={k}
                style={{
                  display: "inline-block",
                  whiteSpace: "pre",
                  opacity: 1 - v,
                  translate: `${(random(`${t}x${k}`) - 0.5) * 1100 * v}px ${(random(`${t}y${k}`) - 0.5) * 1300 * v}px`,
                  rotate: `${(random(`${t}r${k}`) - 0.5) * 500 * v}deg`,
                }}
              >
                {l}
              </span>
            );
          })}
        </div>
      );
      return (
        <>
          <Disco r={430} color={ROJO} y={1990 - u * 1010} />
          <div
            style={{
              position: "absolute",
              top: 260,
              width: "100%",
              display: "flex",
              justifyContent: "center",
            }}
          >
            <Nota t="porque cuando llegue ese día en que" i={152} size={124} />
          </div>
          {letra("TODO TENGA", 159, 740, 138)}
          {letra("SENTIDO", 161, 890, 198)}
        </>
      );
    },
  },
  {
    de: 162,
    fondo: PAPEL,
    tinta: TINTA,
    entrada: "disco",
    Contenido: () => {
      const f = useCurrentFrame();
      return (
        <>
          <Lienzo>
            <g transform="translate(540 720)">
              <circle
                r={330 * entre(f, W(162), W(162) + 14, 0, 1, SALIDA)}
                fill={ROJO}
              />
              {new Array(12).fill(0).map((_, k) => (
                <rect
                  key={k}
                  x={-8}
                  y={-300}
                  width={16}
                  height={46}
                  fill={PAPEL}
                  transform={`rotate(${k * 30})`}
                  opacity={entre(f, W(162) + k, W(162) + k + 5, 0, 1)}
                />
              ))}
              <rect
                x={-15}
                y={-250}
                width={30}
                height={270}
                rx={15}
                fill={TINTA}
                transform={`rotate(${entre(f, W(162), W(168), -1080, 0)})`}
              />
              <rect
                x={-18}
                y={-165}
                width={36}
                height={185}
                rx={18}
                fill={TINTA}
                transform={`rotate(${entre(f, W(162), W(168), -90, 0)})`}
              />
              <circle r={28} fill={PAPEL} />
            </g>
          </Lienzo>
          <div
            style={{
              position: "absolute",
              top: 1120,
              width: "100%",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 18,
            }}
          >
            <Nota t="vas a entender que" i={162} size={112} />
            <Linea p={["DIOS", "NO"]} i={[166, 167]} w={700} />
            <Linea p={["TARDÓ"]} i={[168]} w={860} color={ROJO} />
          </div>
        </>
      );
    },
  },
  {
    de: 169,
    fondo: TINTA,
    tinta: PAPEL,
    entrada: "arriba",
    Contenido: () => {
      const f = useCurrentFrame();
      return (
        <Pila gap={26}>
          <Linea p={["DIOS"]} i={[169]} w={760} color={ROJO} />
          <Nota t="te estaba" i={170} size={150} />
          <Linea p={["PREPARANDO"]} i={[172]} w={990} anim="sube" />
          <div style={{ width: 990, height: 46, border: `8px solid ${PAPEL}` }}>
            <div
              style={{
                height: "100%",
                width: `${entre(f, W(169), W(173) - 3, 0, 100)}%`,
                backgroundColor: ROJO,
              }}
            />
          </div>
        </Pila>
      );
    },
  },
  {
    de: 173,
    fondo: ROJO,
    tinta: PAPEL,
    entrada: "disco",
    Contenido: () => {
      const f = useCurrentFrame();
      return (
        <Pila gap={34}>
          <Nota t="y tu" i={173} size={150} />
          <div style={{ scale: "1 1.5", margin: "50px 0" }}>
            <Linea p={["VICTORIA"]} i={[175]} w={1000} />
          </div>
          <Linea
            p={["NO", "SERÁ"]}
            i={[176, 177]}
            w={720}
            color={TINTA}
            anim="sube"
          />
          <div
            style={{
              scale: String(
                entre(
                  f,
                  W(178) + 4,
                  W(178) + 22,
                  0.22,
                  1,
                  Easing.out(Easing.back(1.6)),
                ),
              ),
            }}
          >
            <Linea p={["PEQUEÑA"]} i={[178]} w={1000} color={TINTA} />
          </div>
        </Pila>
      );
    },
  },
  {
    de: 179,
    fondo: PAPEL,
    tinta: TINTA,
    entrada: "corte",
    Contenido: () => {
      const f = useCurrentFrame();
      const bloque = (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 14,
            alignItems: "center",
          }}
        >
          <Nota t="Será el" i={179} size={130} />
          <Linea p={["REFLEJO"]} i={[181]} w={980} />
          <Nota t="de cada" i={182} size={120} />
          <Linea p={["BATALLA"]} i={[184]} w={980} />
        </div>
      );
      return (
        <>
          <div style={{ position: "absolute", bottom: 1000, width: "100%" }}>
            {bloque}
          </div>
          <div
            style={{
              position: "absolute",
              left: 0,
              top: 920,
              width: 1080,
              height: 1000,
              backgroundColor: ROJO,
              overflow: "hidden",
            }}
          >
            <div
              style={{
                position: "absolute",
                top: 0,
                width: "100%",
                scale: "1 -1",
                color: TINTA,
                opacity: 0.55,
                translate: `${Math.sin(f / 5) * 12}px 0`,
              }}
            >
              {bloque}
            </div>
          </div>
        </>
      );
    },
  },
  {
    de: 185,
    fondo: TINTA,
    tinta: PAPEL,
    entrada: "corte",
    Contenido: () => (
      <Pila gap={28}>
        <Nota t="que libraste con" i={185} size={130} />
        <div style={{ scale: "1 1.3", margin: "40px 0" }}>
          <Linea p={["FE"]} i={[188]} w={720} max={560} color={ROJO} />
        </div>
        <Linea p={["DISCIPLINA"]} i={[189]} w={990} anim="sube" />
      </Pila>
    ),
  },
  {
    de: 190,
    fondo: ROJO,
    tinta: PAPEL,
    entrada: "disco",
    Contenido: () => {
      const f = useCurrentFrame();
      const lat = 1 + 0.06 * Math.max(0, Math.sin(f / 3.6)) ** 4;
      const cierre = entre(
        f,
        FIN_VOZ + 34,
        FIN_VOZ + 62,
        0,
        1700,
        Easing.in(Easing.cubic),
      );
      return (
        <>
          <Lienzo>
            <path
              d="M540 1500C100 1190 80 930 170 760C270 590 470 620 540 800C610 620 810 590 910 760C1000 930 980 1190 540 1500Z"
              fill={TINTA}
              transform={`translate(540 1000) scale(${lat * 1.3}) translate(-540 -1060)`}
            />
          </Lienzo>
          <Pila gap={18} top={40}>
            <Nota t="y un" i={190} size={130} />
            <Linea p={["CORAZÓN"]} i={[192]} w={860} />
            <Linea p={["QUE", "NUNCA"]} i={[193, 194]} w={720} anim="sube" />
            <Linea p={["SE", "RINDIÓ"]} i={[195, 196]} w={580} color={ROJO} />
          </Pila>
          <Disco r={cierre} color={TINTA} y={960} />
        </>
      );
    },
  },
];

const Oscuras = ({ color }: { readonly color?: string }) => (
  <>
    <Linea p={["LA"]} i={[63]} w={260} anim="sube" color={color} />
    <Linea p={["DISCIPLINA"]} i={[64]} w={990} anim="sube" color={color} />
    <Nota t="que mantienes" i={65} size={130} color={color} />
    <Linea p={["CUANDO"]} i={[67]} w={860} anim="sube" color={color} />
    <Linea p={["NADIE"]} i={[68]} w={980} anim="sube" color={color} />
    <Linea p={["TE", "VE"]} i={[69, 70]} w={760} anim="sube" color={color} />
  </>
);

const Hoja = ({ n }: { readonly n: number }) => {
  const frame = useCurrentFrame();
  const { de, fondo, tinta, Contenido, entrada = "corte" } = CARTAS[n];
  const ini = n ? W(de) - 4 : 0;
  // Cada hoja sigue debajo unos fotogramas mientras entra la siguiente.
  const fin = n + 1 < CARTAS.length ? W(CARTAS[n + 1].de) + 8 : Infinity;
  if (frame < ini || frame >= fin) return null;
  const u = n ? entre(frame, ini, ini + 10, 0, 1, SALIDA) : 1;
  const k = sacudida(frame, ini + 3, 7, 12);
  const s: CSSProperties =
    entrada === "disco"
      ? { clipPath: `circle(${u * 1250}px at 540px 900px)` }
      : entrada === "arriba"
        ? { translate: `0 ${(1 - u) * 1920}px` }
        : entrada === "lado"
          ? { translate: `${(1 - u) * 1080}px 0` }
          : {};
  return (
    <AbsoluteFill
      style={{ backgroundColor: fondo, color: tinta, overflow: "hidden", ...s }}
    >
      <AbsoluteFill style={{ translate: `${k.x}px ${k.y}px` }}>
        <Contenido />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const FeTipo = () => (
  <AbsoluteFill style={{ backgroundColor: TINTA }}>
    {CARTAS.map((c, n) => (
      <Hoja key={c.de} n={n} />
    ))}
    <Audio name="Audio" src={staticFile("fe/tipo.mp3")} />
  </AbsoluteFill>
);
