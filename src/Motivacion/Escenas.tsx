import { AbsoluteFill, Easing, random, useCurrentFrame } from "remotion";
import { ESCENAS, LADRILLOS } from "./datos/disciplina";
import {
  corriendo,
  DE_PIE,
  Figura,
  levantarse,
  SENTADO,
  VICTORIA,
} from "./Figura";
import {
  ANTON,
  entre,
  HUESO,
  Lienzo,
  NEGRO,
  ORO,
  ORO_CLARO,
  Polvo,
  sacudida,
  SALIDA,
} from "./util";

// ---------- Reloj de siete segmentos ----------
const SEG: Record<string, string> = {
  "0": "abcdef",
  "4": "bcfg",
  "5": "acdfg",
  "9": "abcdfg",
};
const FORMA: Record<string, string> = {
  a: "M14 0H106L88 20H32Z",
  d: "M14 220H106L88 200H32Z",
  g: "M16 110L32 100H88L104 110L88 120H32Z",
  f: "M8 6L28 26V92L10 105Z",
  b: "M112 6L92 26V92L110 105Z",
  e: "M8 214L28 194V128L10 115Z",
  c: "M112 214L92 194V128L110 115Z",
};
const Digito = ({ n, x }: { readonly n: string; readonly x: number }) => (
  <g transform={`translate(${x} 0) skewX(-5)`}>
    {Object.entries(FORMA).map(([k, d]) => (
      <path
        key={k}
        d={d}
        fill={SEG[n].includes(k) ? ORO_CLARO : "#2a1e0b"}
        opacity={SEG[n].includes(k) ? 1 : 0.45}
      />
    ))}
  </g>
);

export const Reloj = ({
  hora,
  brillo,
  puntos,
}: {
  readonly hora: string;
  readonly brillo: number;
  readonly puntos: boolean;
}) => (
  <g>
    <ellipse
      cx={270}
      cy={110}
      rx={620}
      ry={430}
      fill="url(#halo)"
      opacity={brillo}
    />
    <rect
      x={-70}
      y={-65}
      width={680}
      height={350}
      rx={38}
      fill="#0d0a07"
      stroke="#4a3512"
      strokeWidth={3}
    />
    <rect x={-44} y={-40} width={628} height={300} rx={22} fill="#050403" />
    <g style={{ filter: `drop-shadow(0 0 ${16 * brillo + 4}px ${ORO})` }}>
      <Digito n={hora[0]} x={30} />
      <g fill={ORO_CLARO} opacity={puntos ? 1 : 0.15}>
        <circle cx={204} cy={70} r={13} />
        <circle cx={200} cy={150} r={13} />
      </g>
      <Digito n={hora[1]} x={252} />
      <Digito n={hora[2]} x={402} />
    </g>
    <path
      d="M-70 300H610L760 470H-220Z"
      fill="url(#reflejo)"
      opacity={brillo * 0.8}
    />
  </g>
);

const Defs = () => (
  <defs>
    <radialGradient id="halo">
      <stop offset="0" stopColor={ORO} stopOpacity={0.5} />
      <stop offset="0.45" stopColor="#b06f12" stopOpacity={0.16} />
      <stop offset="1" stopColor="#b06f12" stopOpacity={0} />
    </radialGradient>
    <linearGradient id="reflejo" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor={ORO} stopOpacity={0.35} />
      <stop offset="1" stopColor={ORO} stopOpacity={0} />
    </linearGradient>
    <linearGradient id="noche" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#241b12" />
      <stop offset="1" stopColor="#8a5f22" />
    </linearGradient>
  </defs>
);

const Ventana = () => (
  <g>
    <rect width={560} height={720} fill="url(#noche)" />
    <circle cx={390} cy={170} r={54} fill="#e9dcc0" />
    <circle cx={390} cy={170} r={150} fill="url(#halo)" opacity={0.7} />
    {new Array(11).fill(0).map((_, i) => {
      const h = 90 + random(`ed${i}`) * 210;
      return (
        <rect
          key={i}
          x={i * 52}
          y={720 - h}
          width={50}
          height={h}
          fill="#0b0806"
        />
      );
    })}
    <path d="M280 0V720M0 360H560" stroke="#080605" strokeWidth={18} />
    <rect
      width={560}
      height={720}
      fill="none"
      stroke="#080605"
      strokeWidth={30}
    />
  </g>
);

// ---------- 1 · Alarma ----------
export const Alarma = () => {
  const frame = useCurrentFrame();
  const w = ESCENAS.Alarma.palabras;
  const son5 = frame >= w[2];
  const k = sacudida(frame, w[2], 12, 14);
  const zoom =
    entre(frame, 0, 60, 1.5, 1.34) * entre(frame, w[6], w[6] + 40, 1, 0.72);
  return (
    <AbsoluteFill style={{ backgroundColor: NEGRO }}>
      <Lienzo>
        <Defs />
        <g
          transform={`translate(${540 + k.x} ${800 + k.y}) scale(${zoom}) translate(-540 -800)`}
        >
          <g
            transform="translate(260 -60)"
            opacity={entre(frame, w[6] - 5, w[6] + 30, 0, 0.9)}
          >
            <Ventana />
          </g>
          <rect x={-400} y={1012} width={1900} height={1400} fill="#0c0907" />
          <rect
            x={-400}
            y={1010}
            width={1900}
            height={4}
            fill="#5c4115"
            opacity={0.7}
          />
          <g transform="translate(270 740)">
            <Reloj
              hora={son5 ? "500" : "459"}
              brillo={
                son5 ? entre(frame, w[2], w[2] + 16, 1.5, 0.95, SALIDA) : 0.7
              }
              puntos={frame % 15 < 10}
            />
          </g>
        </g>
      </Lienzo>
      <Polvo cantidad={26} velocidad={0.5} semilla="a" opacidad={0.7} />
    </AbsoluteFill>
  );
};

// ---------- 2 · Cama ----------
export const Cama = () => {
  const frame = useCurrentFrame();
  const w = ESCENAS.Cama.palabras;
  const solo = entre(frame, w[10] - 4, w[10] + 12, 0, 1);
  return (
    <AbsoluteFill style={{ backgroundColor: NEGRO }}>
      <Lienzo>
        <Defs />
        <defs>
          <linearGradient id="haz" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={ORO} stopOpacity={0.75} />
            <stop offset="1" stopColor={ORO} stopOpacity={0.05} />
          </linearGradient>
        </defs>
        <g
          transform={`translate(540 980) scale(${entre(frame, 0, 152, 1.16, 1.3, Easing.linear) + solo * 0.16}) translate(-540 -980)`}
        >
          <g opacity={1 - solo}>
            <rect x={-200} y={-200} width={1500} height={1400} fill="#1a130b" />
            <g transform="translate(260 260)">
              <Ventana />
            </g>
            <path
              d="M275 980L805 980L1120 1240H60Z"
              fill={ORO}
              opacity={0.07}
            />
          </g>
          <path
            d="M500 -200H640L960 1200H180Z"
            fill="url(#haz)"
            opacity={solo * 0.55}
          />
          <ellipse
            cx={570}
            cy={1200}
            rx={430}
            ry={46}
            fill={ORO}
            opacity={solo * 0.35}
          />
          <g
            style={{
              filter: `drop-shadow(0 -3px 1px rgba(245,185,59,${0.55 + solo * 0.35}))`,
            }}
          >
            <path d="M120 1010Q120 980 150 980H200V1200H120Z" fill="#070504" />
            <path
              d="M180 1078Q330 1040 520 1062Q760 1036 950 1078Q990 1090 990 1130V1180H180Z"
              fill="#0a0705"
            />
            <rect
              x={180}
              y={1030}
              width={200}
              height={62}
              rx={30}
              fill="#0d0906"
            />
            <rect x={200} y={1170} width={24} height={50} fill="#070504" />
            <rect x={940} y={1170} width={24} height={50} fill="#070504" />
            <g transform="translate(520 1214)">
              <Figura
                pose={{
                  ...SENTADO,
                  cabeza:
                    SENTADO.cabeza -
                    solo * 52 * entre(frame, w[11], w[11] + 14, 0, 1),
                  torso: SENTADO.torso + Math.sin(frame / 16) * 1.5,
                }}
              />
            </g>
          </g>
        </g>
      </Lienzo>
      <Polvo cantidad={34} velocidad={0.5} semilla="b" />
    </AbsoluteFill>
  );
};

// ---------- 3 · Lluvia ----------
const Lluvia = ({
  desde,
  fuerza = 1,
}: {
  readonly desde: number;
  readonly fuerza?: number;
}) => {
  const frame = useCurrentFrame();
  const a = entre(frame, desde, desde + 14, 0, 1) * fuerza;
  if (a === 0) return null;
  return (
    <Lienzo style={{ opacity: a }}>
      {new Array(170).fill(0).map((_, i) => {
        const z = 0.4 + random(`lz${i}`) * 1.2;
        const y = ((random(`ly${i}`) * 2300 + frame * 62 * z) % 2300) - 200;
        const x = random(`lx${i}`) * 1500 - y * 0.16;
        return (
          <path
            key={i}
            d={`M${x} ${y}l${-14 * z} ${88 * z}`}
            stroke="#f3dfb4"
            strokeWidth={1.1 + z * 1.3}
            opacity={0.1 + 0.28 * random(`lo${i}`)}
          />
        );
      })}
    </Lienzo>
  );
};

export const LluviaEscena = () => {
  const frame = useCurrentFrame();
  const w = ESCENAS.Lluvia.palabras;
  const corte = w[9] - 4;
  if (frame < corte) {
    return (
      <AbsoluteFill style={{ backgroundColor: NEGRO }}>
        <AbsoluteFill
          style={{
            background: `radial-gradient(circle at 50% 42%, rgba(176,111,18,${entre(frame, w[3], w[8], 0.55, 0.08)}) 0%, transparent 62%)`,
          }}
        />
        <div
          style={{
            position: "absolute",
            top: 640,
            width: "100%",
            display: "flex",
            justifyContent: "center",
            fontFamily: ANTON,
            fontSize: 232,
            lineHeight: 1.2,
            scale: String(entre(frame, 0, corte, 0.94, 1.03, Easing.linear)),
          }}
        >
          {"MOTIVACIÓN".split("").map((l, i) => {
            // Cada letra se cae por turno desde "abandona".
            const ini = w[3] + [4, 0, 7, 2, 9, 5, 1, 8, 3, 6][i] * 3.4;
            const t = Math.max(0, frame - ini);
            return (
              <span
                key={i}
                style={{
                  display: "inline-block",
                  color: t > 0 ? "#a07a35" : ORO,
                  opacity:
                    entre(frame, 1 + i * 0.8, 8 + i * 0.8, 0, 1) *
                    entre(t, 14, 26, 1, 0),
                  translate: `${t * (random(`mx${i}`) - 0.5) * 5}px ${entre(frame, 1 + i, 12 + i, 90, 0, SALIDA) + 0.9 * t * t}px`,
                  rotate: `${t * (random(`mr${i}`) - 0.5) * 7}deg`,
                }}
              >
                {l}
              </span>
            );
          })}
        </div>
        <Lluvia desde={w[8] - 8} />
      </AbsoluteFill>
    );
  }
  const t = frame - corte;
  const k = sacudida(frame, corte, 12, 26);
  const fase = (t / 20) * Math.PI * 2;
  const bote = Math.abs(Math.sin(fase + 0.6)) * 20;
  const mundo = (
    <>
      {new Array(16).fill(0).map((_, i) => {
        const an = 130;
        const x = ((i * an - t * 3 + 2080) % 2080) - 400;
        const h = 260 + random(`cd${i}`) * 420;
        return (
          <g key={i}>
            <rect x={x} y={1200 - h} width={an + 2} height={h} fill="#130e09" />
            {new Array(5)
              .fill(0)
              .map((__, j) =>
                random(`v${i}-${j}`) > 0.72 ? (
                  <rect
                    key={j}
                    x={x + 24 + (j % 2) * 48}
                    y={1230 - h + j * 44}
                    width={18}
                    height={24}
                    fill={ORO}
                    opacity={0.4}
                  />
                ) : null,
              )}
          </g>
        );
      })}
      {[0, 1, 2].map((i) => {
        const x = ((i * 620 - t * 19 + 200 * 1860) % 1860) - 380;
        return (
          <g key={i} transform={`translate(${x} 0)`}>
            <path d="M120 480L-130 1200H390Z" fill="url(#cono)" />
            <circle cx={120} cy={478} r={210} fill="url(#halo)" />
            <path
              d="M0 1200V500Q0 470 40 470H120"
              stroke="#050403"
              strokeWidth={13}
              fill="none"
            />
            <rect
              x={80}
              y={462}
              width={84}
              height={18}
              rx={8}
              fill={ORO_CLARO}
            />
          </g>
        );
      })}
      <g
        transform={`translate(${500 + Math.sin(t / 22) * 20} 1204) scale(1.45)`}
      >
        <g
          style={{
            filter: "drop-shadow(-3px -2px 0.5px rgba(255,214,130,0.9))",
          }}
        >
          <Figura pose={corriendo(fase)} elevacion={bote} />
        </g>
      </g>
    </>
  );
  return (
    <AbsoluteFill style={{ backgroundColor: "#0a0806" }}>
      <Lienzo>
        <Defs />
        <defs>
          <linearGradient id="cono" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={ORO_CLARO} stopOpacity={0.42} />
            <stop offset="1" stopColor={ORO} stopOpacity={0.04} />
          </linearGradient>
          <linearGradient id="cieloR" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#090706" />
            <stop offset="1" stopColor="#4b3211" />
          </linearGradient>
          <linearGradient id="agua" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#080604" stopOpacity={0.45} />
            <stop offset="1" stopColor="#080604" stopOpacity={0.97} />
          </linearGradient>
          <clipPath id="suelo">
            <rect x={-300} y={1200} width={1700} height={900} />
          </clipPath>
        </defs>
        <g
          transform={`translate(${540 + k.x} ${1000 + k.y}) scale(${entre(frame, corte, corte + 14, 1.35, 1.1, SALIDA) + t * 0.0012}) translate(-540 -1000)`}
        >
          <rect
            x={-300}
            y={-300}
            width={1700}
            height={1500}
            fill="url(#cieloR)"
          />
          {mundo}
          <g clipPath="url(#suelo)">
            <rect x={-300} y={1200} width={1700} height={900} fill="#0a0806" />
            <g
              transform="translate(0 2400) scale(1 -1)"
              opacity={0.55}
              style={{ filter: "blur(5px)" }}
            >
              {mundo}
            </g>
            <rect
              x={-300}
              y={1200}
              width={1700}
              height={900}
              fill="url(#agua)"
            />
            {new Array(26).fill(0).map((_, i) => {
              const v = (frame + random(`sf${i}`) * 14) % 14;
              const c = Math.floor((frame + random(`sf${i}`) * 14) / 14);
              return (
                <ellipse
                  key={i}
                  cx={random(`sx${i}-${c}`) * 1200 - 60}
                  cy={1215 + random(`sy${i}-${c}`) * 420}
                  rx={4 + v * 2.6}
                  ry={1 + v * 0.6}
                  fill="none"
                  stroke={ORO_CLARO}
                  strokeWidth={1.6}
                  opacity={(1 - v / 14) * 0.5}
                />
              );
            })}
          </g>
          {/* Salpicaduras en cada zancada */}
          {new Array(12).fill(0).map((_, i) => {
            const v = t % 10;
            const g = -0.3 - random(`pg${i}`) * 2.5;
            const r = 6 + random(`pr${i}`) * 8;
            return (
              <circle
                key={i}
                cx={500 + Math.cos(g) * r * v - v * 9}
                cy={1204 + Math.sin(g) * r * v * 0.9 + v * v * 0.9}
                r={3.4}
                fill={ORO_CLARO}
                opacity={(1 - v / 10) * 0.9}
              />
            );
          })}
        </g>
      </Lienzo>
      <Lluvia desde={corte - 20} />
    </AbsoluteFill>
  );
};

// ---------- 4 · Ladrillos ----------
const COLS = 3;
export const Ladrillos = () => {
  const frame = useCurrentFrame();
  const W = 190;
  const H = 74;
  const n = LADRILLOS.length;
  const puestos = LADRILLOS.filter((f) => frame >= f).length;
  // La cámara sigue la altura de la torre y se aleja.
  const altura = (frameAt: number) => {
    let s = 0;
    for (let d = 0; d < 20; d++)
      s += LADRILLOS.filter((f) => frameAt - d >= f).length / 20;
    return s / COLS;
  };
  const filas = altura(frame);
  const zoom = entre(filas, 0, n / COLS, 1.5, 0.82, Easing.out(Easing.quad));
  const centro = 1200 - (filas * H) / 2 - 20;
  const golpe = [...LADRILLOS].reverse().find((f) => frame >= f) ?? -99;
  const k = sacudida(frame, golpe, 7, puestos <= 4 ? 16 : 7);
  return (
    <AbsoluteFill style={{ backgroundColor: NEGRO }}>
      <Lienzo>
        <defs>
          <radialGradient id="alba" cx="0.5" cy="0.62" r="0.6">
            <stop offset="0" stopColor="#eaa233" stopOpacity={0.85} />
            <stop offset="0.5" stopColor="#8a5614" stopOpacity={0.5} />
            <stop offset="1" stopColor={NEGRO} stopOpacity={0} />
          </radialGradient>
          <linearGradient id="lad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#3a2710" />
            <stop offset="1" stopColor="#120c06" />
          </linearGradient>
        </defs>
        <rect
          width={1080}
          height={1920}
          fill="url(#alba)"
          opacity={entre(puestos, 0, n, 0.7, 1, Easing.linear)}
        />
        <g
          transform={`translate(${540 + k.x} ${860 + k.y}) scale(${zoom}) translate(-540 ${-centro})`}
        >
          <rect x={-1500} y={1200} width={4000} height={2400} fill="#070504" />
          <rect
            x={-1500}
            y={1198}
            width={4000}
            height={4}
            fill={ORO}
            opacity={0.5}
          />
          {LADRILLOS.map((f, i) => {
            const t = frame - f;
            if (t < -9) return null;
            const fila = Math.floor(i / COLS);
            const x =
              540 +
              ([1, 0, 2][i % COLS] - COLS / 2) * W +
              (fila % 2 ? 24 : -24);
            const y = 1200 - (fila + 1) * H;
            const cae =
              t < 0 ? (-t / 9) ** 1.0 * -520 * (1 - (1 + t / 9) * 0.25) : 0;
            const luz = entre(t, 0, 14, 1, 0, SALIDA);
            return (
              <g key={f + "-" + i} transform={`translate(${x} ${y + cae})`}>
                <rect
                  x={2}
                  y={2}
                  width={W - 4}
                  height={H - 4}
                  rx={5}
                  fill="url(#lad)"
                  stroke={ORO}
                  strokeWidth={2.4}
                  strokeOpacity={0.75}
                />
                <rect
                  x={2}
                  y={2}
                  width={W - 4}
                  height={7}
                  rx={3}
                  fill={ORO_CLARO}
                  opacity={0.65}
                />
                {t >= 0 ? (
                  <rect
                    x={2}
                    y={2}
                    width={W - 4}
                    height={H - 4}
                    rx={5}
                    fill={ORO_CLARO}
                    opacity={luz * 0.85}
                  />
                ) : null}
                {t >= 0 && t < 14
                  ? new Array(8)
                      .fill(0)
                      .map((_, j) => (
                        <circle
                          key={j}
                          cx={
                            W / 2 + (random(`c${i}${j}`) - 0.5) * (W + t * 22)
                          }
                          cy={H - random(`d${i}${j}`) * t * 7 + t * t * 0.3}
                          r={4}
                          fill={ORO}
                          opacity={1 - t / 14}
                        />
                      ))
                  : null}
              </g>
            );
          })}
          <g
            transform="translate(150 1200) scale(0.62)"
            opacity={entre(filas, 3.5, 5, 0, 1)}
            style={{
              filter: "drop-shadow(3px -1px 0.5px rgba(245,185,59,0.9))",
            }}
          >
            <Figura pose={{ ...DE_PIE, cabeza: -entre(filas, 2, 12, 0, 26) }} />
          </g>
        </g>
      </Lienzo>
      <Polvo cantidad={36} semilla="d" />
    </AbsoluteFill>
  );
};

// ---------- 5 · Cien días ----------
export const Cien = () => {
  const frame = useCurrentFrame();
  const w = ESCENAS.Cien.palabras;
  const T = 84;
  const caen = w[7];
  const suben = w[13];
  const dist = (i: number) =>
    Math.hypot((i % 10) - 4.5, Math.floor(i / 10) - 4.5);
  const esperaCaida = (i: number) => dist(i) * 2.6 + random(`e${i}`) * 5;
  const casillas = new Array(100).fill(0).map((_, i) => i);
  const num =
    frame < caen
      ? Number(frame >= w[1])
      : frame < suben - 6
        ? Math.max(
            1,
            casillas.filter((i) => frame > caen + esperaCaida(i)).length,
          )
        : casillas.filter((i) => frame > suben + dist(i) * 3.2).length;
  const cumplir = frame >= suben - 6;
  const k1 = sacudida(frame, caen, 16, 24);
  const k2 = sacudida(frame, suben, 16, 24);
  return (
    <AbsoluteFill style={{ backgroundColor: NEGRO }}>
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(circle at 50% 46%, #a66a16 0%, transparent 62%)",
          opacity: cumplir
            ? entre(frame, suben, suben + 20, 0.1, 0.8)
            : entre(frame, caen, caen + 30, 0.35, 0.05),
        }}
      />
      <AbsoluteFill
        style={{
          translate: `${k1.x + k2.x}px ${k1.y + k2.y}px`,
          scale: String(
            entre(frame, 0, caen, 1.0, 1.05) -
              entre(frame, caen, w[12], 0, 0.06) +
              entre(frame, suben, suben + 30, 0, 0.05, SALIDA),
          ),
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 190,
            width: "100%",
            textAlign: "center",
            fontFamily: ANTON,
            color: cumplir ? ORO : HUESO,
            lineHeight: 1,
          }}
        >
          <div style={{ fontSize: 46, letterSpacing: 8, opacity: 0.85 }}>
            {cumplir ? "DÍAS CUMPLIDOS" : "DÍAS FALLADOS"}
          </div>
          <div
            style={{
              fontSize: 190,
              marginTop: 14,
              fontVariantNumeric: "tabular-nums",
            }}
          >
            {num}
          </div>
        </div>
        <Lienzo>
          {new Array(100).fill(0).map((_, i) => {
            const c = i % 10;
            const f = Math.floor(i / 10);
            const t1 = Math.max(0, frame - caen - esperaCaida(i));
            const t2 = frame - suben - dist(i) * 3.2;
            const vivo = t2 > 0;
            const primero = i === 46 && frame >= w[1];
            const cae = Math.min(1600, t1 * t1 * 1.5);
            const s = vivo
              ? entre(t2, 0, 12, 0.2, 1, Easing.out(Easing.back(2.2)))
              : 1;
            return (
              <g
                key={i}
                transform={`translate(${120 + c * T + T / 2} ${440 + f * T + T / 2})`}
              >
                <rect
                  x={-34}
                  y={-34}
                  width={68}
                  height={68}
                  rx={9}
                  fill="none"
                  stroke={ORO}
                  strokeWidth={1.5}
                  opacity={0.16}
                />
                <g
                  transform={
                    vivo
                      ? `scale(${s})`
                      : `translate(${t1 * (random(`h${i}`) - 0.5) * 8} ${cae}) rotate(${t1 * (random(`g${i}`) - 0.5) * 14}) scale(${entre(frame, c + f - 4, c + f + 6, 0.3, 1, SALIDA)})`
                  }
                  opacity={vivo ? 1 : entre(cae, 350, 900, 1, 0)}
                >
                  <rect
                    x={-34}
                    y={-34}
                    width={68}
                    height={68}
                    rx={9}
                    fill={
                      vivo
                        ? ORO
                        : primero
                          ? "#15110c"
                          : t1 > 0
                            ? "#3a3027"
                            : "#9a6a1c"
                    }
                    stroke={primero && !vivo ? "#4d3c22" : ORO_CLARO}
                    strokeOpacity={vivo ? 0.9 : 0.4}
                    strokeWidth={2}
                  />
                  {primero && !vivo ? (
                    <path
                      d="M-12 -12L12 12M12 -12L-12 12"
                      stroke="#7d6a4c"
                      strokeWidth={5}
                      strokeLinecap="round"
                    />
                  ) : t1 === 0 || vivo ? (
                    <path
                      d="M-15 1L-4 12L16 -11"
                      stroke={vivo ? "#2a1a04" : "#2a1c08"}
                      strokeWidth={8}
                      fill="none"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  ) : null}
                  {vivo ? (
                    <rect
                      x={-34}
                      y={-34}
                      width={68}
                      height={68}
                      rx={9}
                      fill="white"
                      opacity={entre(t2, 0, 14, 0.9, 0)}
                    />
                  ) : null}
                </g>
              </g>
            );
          })}
        </Lienzo>
      </AbsoluteFill>
      <Polvo cantidad={30} semilla="e" velocidad={cumplir ? 3 : 0.6} />
    </AbsoluteFill>
  );
};

// ---------- 6 · Levántate ----------
const Rayos = ({
  fuerza,
  giro,
}: {
  readonly fuerza: number;
  readonly giro: number;
}) => (
  <g transform={`rotate(${giro})`} opacity={fuerza}>
    {new Array(18).fill(0).map((_, i) => (
      <path
        key={i}
        d={`M0 0L${-60 - (i % 3) * 34} -1700H${60 + (i % 2) * 50}Z`}
        fill="url(#rayo)"
        transform={`rotate(${i * 20})`}
      />
    ))}
  </g>
);

const GOLPES = [
  { texto: "LEVÁNTATE", de: 2, tam: 200 },
  { texto: "CANSADO", de: 3, tam: 245 },
  { texto: "CON MIEDO", de: 4, tam: 205 },
  { texto: "SIN GANAS", de: 6, tam: 205 },
  { texto: "PERO", de: 8, tam: 200 },
  { texto: "LEVÁNTATE", de: 9, tam: 212 },
] as const;

export const Levantate = () => {
  const frame = useCurrentFrame();
  const w = ESCENAS.Levantate.palabras;
  const climax = w[9] - 1;
  const actual = GOLPES.filter((g) => frame >= w[g.de] - 2).length - 1;
  const g = GOLPES[actual];
  const ini = g ? w[g.de] - 2 : 0;
  const final = frame >= climax;
  const k = sacudida(frame, ini, final ? 24 : 12, final ? 44 : 22);
  const luz = final ? 1 : 0.4 + Math.max(0, actual) * 0.09;
  return (
    <AbsoluteFill style={{ backgroundColor: NEGRO }}>
      <AbsoluteFill
        style={{
          translate: `${k.x}px ${k.y}px`,
          scale: String(
            entre(frame, 0, climax, 1.02, 1.14, Easing.linear) -
              entre(frame, climax, climax + 16, 0, 0.1, SALIDA),
          ),
        }}
      >
        <Lienzo>
          <defs>
            <radialGradient id="brasa">
              <stop offset="0" stopColor="#f0a52c" />
              <stop offset="0.5" stopColor="#a35f10" stopOpacity={0.6} />
              <stop offset="1" stopColor="#5b350a" stopOpacity={0} />
            </radialGradient>
            <radialGradient id="sol">
              <stop offset="0" stopColor="#fff3cf" />
              <stop offset="0.35" stopColor="#f7bd45" />
              <stop offset="0.7" stopColor="#a86512" stopOpacity={0.55} />
              <stop offset="1" stopColor="#5b350a" stopOpacity={0} />
            </radialGradient>
            <radialGradient
              id="rayo"
              gradientUnits="userSpaceOnUse"
              cx={0}
              cy={0}
              r={1600}
            >
              <stop offset="0" stopColor={ORO_CLARO} stopOpacity={0.5} />
              <stop offset="1" stopColor={ORO} stopOpacity={0} />
            </radialGradient>
          </defs>
          <g transform="translate(540 1010)">
            <Rayos
              fuerza={final ? entre(frame, climax, climax + 10, 0, 0.9) : 0}
              giro={frame * 0.35}
            />
            <circle
              r={entre(frame, climax, climax + 14, 470, 820, SALIDA)}
              fill={final ? "url(#sol)" : "url(#brasa)"}
              opacity={luz}
            />
          </g>
        </Lienzo>
        {g ? (
          <div
            key={actual}
            style={{
              position: "absolute",
              top: final ? 330 : 440,
              width: "100%",
              textAlign: "center",
              whiteSpace: "nowrap",
              fontFamily: ANTON,
              fontSize: g.tam,
              lineHeight: 1.15,
              color: final ? "#fff6df" : HUESO,
              opacity: final ? 1 : entre(frame, ini, ini + 2, 0, 1),
              scale: String(
                entre(frame, ini, ini + 7, 1.9, 1, SALIDA) +
                  (frame - ini) * 0.0012,
              ),
              textShadow: final
                ? "0 6px 40px rgba(60,30,0,0.75)"
                : "0 6px 30px rgba(0,0,0,0.8)",
            }}
          >
            {g.texto}
          </div>
        ) : null}
        <Lienzo>
          <path d="M-200 1390Q540 1340 1280 1390V2200H-200Z" fill="#050403" />
          <path
            d="M-200 1390Q540 1340 1280 1390"
            stroke={ORO}
            strokeWidth={4}
            fill="none"
            opacity={luz}
          />
          <g
            transform="translate(540 1372) scale(1.5)"
            style={{
              filter: `drop-shadow(0 -2px 1px rgba(255,220,140,${luz}))`,
            }}
          >
            <Figura pose={levantarse(frame, w[8] + 2, climax + 12)} />
          </g>
        </Lienzo>
      </AbsoluteFill>
      <Polvo
        cantidad={final ? 90 : 30}
        semilla="f"
        velocidad={final ? 7 : 0.8}
      />
      <AbsoluteFill
        style={{
          backgroundColor: "#ffc14d",
          mixBlendMode: "screen",
          opacity: final
            ? entre(frame, climax, climax + 11, 0.85, 0, SALIDA)
            : 0,
        }}
      />
    </AbsoluteFill>
  );
};

// ---------- 7 · Cima ----------
const sierra = (semilla: string, base: number, alto: number, pasos: number) => {
  let d = `M-300 2400L-300 ${base}`;
  for (let i = 0; i <= pasos; i++) {
    const x = -300 + (1680 / pasos) * i;
    d += `L${x} ${base - (i % 2 ? alto : alto * 0.25) * (0.55 + random(`${semilla}${i}`) * 0.6)}`;
  }
  return `${d}L1380 2400Z`;
};

export const Cima = () => {
  const frame = useCurrentFrame();
  const w = ESCENAS.Cima.palabras;
  const vuelta = w[12] - 8;
  if (frame >= vuelta) return <VueltaAlReloj desde={vuelta} />;
  const a = entre(frame, 0, vuelta, 0, 1, Easing.out(Easing.quad));
  const capa = (v: number) => `translate(0 ${a * v})`;
  return (
    <AbsoluteFill style={{ backgroundColor: "#1a1008" }}>
      <AbsoluteFill
        style={{ scale: String(1.28 - a * 0.24), transformOrigin: "50% 45%" }}
      >
        <Lienzo>
          <defs>
            <linearGradient id="amanecer" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#120c0a" />
              <stop offset="0.3" stopColor="#5b360f" />
              <stop offset="0.52" stopColor="#d48d25" />
              <stop offset="0.66" stopColor="#ffdf95" />
            </linearGradient>
            <radialGradient id="sol7">
              <stop offset="0" stopColor="#fffbe9" />
              <stop offset="0.16" stopColor="#fff0c0" />
              <stop offset="0.3" stopColor="#ffd06a" stopOpacity={0.55} />
              <stop offset="1" stopColor="#ffb52e" stopOpacity={0} />
            </radialGradient>
            <radialGradient
              id="rayo"
              gradientUnits="userSpaceOnUse"
              cx={0}
              cy={0}
              r={1600}
            >
              <stop offset="0" stopColor="#fff0c0" stopOpacity={0.3} />
              <stop offset="1" stopColor={ORO} stopOpacity={0} />
            </radialGradient>
            <linearGradient id="niebla" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#ffdc92" stopOpacity={0} />
              <stop offset="0.55" stopColor="#ffdc92" stopOpacity={0.4} />
              <stop offset="1" stopColor="#ffdc92" stopOpacity={0} />
            </linearGradient>
          </defs>
          <rect
            x={-300}
            y={-300}
            width={1700}
            height={2500}
            fill="url(#amanecer)"
          />
          <g transform={`translate(540 ${1060 - a * 330})`}>
            <Rayos fuerza={0.85} giro={frame * 0.2} />
            <circle r={560} fill="url(#sol7)" />
          </g>
          {[0, 1, 2, 3, 4].map((i) => {
            const x = 240 + i * 62 + frame * 1.5;
            const y = 520 + Math.abs(i - 2) * 34;
            const q = Math.sin(frame / 4 + i) * 9;
            return (
              <path
                key={i}
                d={`M${x - 20} ${y - q}Q${x - 8} ${y - 10} ${x} ${y}Q${x + 8} ${y - 10} ${x + 20} ${y - q}`}
                stroke="#2a1706"
                strokeWidth={4}
                fill="none"
              />
            );
          })}
          <g transform={capa(20)}>
            <path d={sierra("s1", 1180, 260, 11)} fill="#9a611c" />
            <rect
              x={-300}
              y={960}
              width={1700}
              height={260}
              fill="url(#niebla)"
            />
          </g>
          <g transform={capa(60)}>
            <path d={sierra("s2", 1300, 280, 9)} fill="#573510" />
            <rect
              x={-300}
              y={1080}
              width={1700}
              height={260}
              fill="url(#niebla)"
              opacity={0.7}
            />
          </g>
          <g transform={capa(110)}>
            <path
              d="M-300 2400L-300 1720L-60 1560L60 1590L210 1390L290 1400L420 1170L470 1165L560 1040L640 1046L720 1180L770 1190L890 1400L960 1390L1130 1600L1380 1740V2400Z"
              fill="#070504"
            />
            <path
              d="M-60 1560L60 1590L210 1390L290 1400L420 1170L470 1165L560 1040L640 1046L720 1180L770 1190L890 1400L960 1390L1130 1600"
              stroke="#ffd98a"
              strokeWidth={4}
              fill="none"
              opacity={0.85}
            />
            <g
              transform="translate(600 1048) scale(0.72)"
              style={{
                filter: "drop-shadow(0 -2px 1px rgba(255,230,160,0.9))",
              }}
            >
              <Figura
                pose={
                  frame < w[3]
                    ? DE_PIE
                    : {
                        ...DE_PIE,
                        ...mezclaVictoria(
                          entre(frame, w[9] - 8, w[9] + 8, 0, 1),
                        ),
                      }
                }
              />
            </g>
          </g>
        </Lienzo>
      </AbsoluteFill>
      <Polvo cantidad={60} semilla="g" velocidad={2.2} />
    </AbsoluteFill>
  );
};
const mezclaVictoria = (t: number) => ({
  brazoA: DE_PIE.brazoA + (VICTORIA.brazoA - DE_PIE.brazoA) * t,
  antebrazoA: DE_PIE.antebrazoA + (VICTORIA.antebrazoA - DE_PIE.antebrazoA) * t,
  brazoB: DE_PIE.brazoB + (VICTORIA.brazoB - DE_PIE.brazoB) * t,
  antebrazoB: DE_PIE.antebrazoB + (VICTORIA.antebrazoB - DE_PIE.antebrazoB) * t,
});

// Termina con el mismo encuadre con el que empieza el video, para el bucle.
const VueltaAlReloj = ({ desde }: { readonly desde: number }) => {
  const frame = useCurrentFrame();
  const t = frame - desde;
  const zoom = entre(t, 0, 40, 0.95, 1.5, SALIDA);
  return (
    <AbsoluteFill style={{ backgroundColor: NEGRO }}>
      <Lienzo>
        <Defs />
        <g transform={`translate(540 800) scale(${zoom}) translate(-540 -800)`}>
          <rect x={-400} y={1012} width={1900} height={1400} fill="#0c0907" />
          <rect
            x={-400}
            y={1010}
            width={1900}
            height={4}
            fill="#5c4115"
            opacity={0.7}
          />
          <g transform="translate(270 740)">
            <Reloj
              hora="500"
              brillo={entre(t, 0, 20, 1.5, 0.95)}
              puntos={frame % 15 < 10}
            />
          </g>
        </g>
      </Lienzo>
      <Polvo cantidad={26} velocidad={0.5} semilla="a" opacidad={0.7} />
      <AbsoluteFill
        style={{
          backgroundColor: "#ffc14d",
          mixBlendMode: "screen",
          opacity: entre(t, 0, 9, 0.8, 0, SALIDA),
        }}
      />
    </AbsoluteFill>
  );
};
