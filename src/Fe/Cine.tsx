import { Audio } from "@remotion/media";
import type { ReactNode } from "react";
import {
  AbsoluteFill,
  Easing,
  random,
  staticFile,
  useCurrentFrame,
} from "remotion";
import {
  corriendo,
  DE_PIE,
  DE_RODILLAS,
  Figura,
  mezclar,
  type Pose,
  VICTORIA,
} from "../Motivacion/Figura";
import {
  Acabado,
  ANTON,
  entre,
  Lienzo,
  Polvo,
  sacudida,
  SALIDA,
} from "../Motivacion/util";
import { DURACION } from "./datos";
import { FIN_VOZ, paginar, W } from "./tiempos";

const LUZ = "#FFE9B8";
const AMBAR = "#FFB84A";
const SOMBRA = "#070A16";
const LIN = Easing.linear;

// ---------- Piezas comunes ----------
const Cielo = ({
  id,
  c,
}: {
  readonly id: string;
  readonly c: [string, string, string];
}) => (
  <>
    <defs>
      <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={c[0]} />
        <stop offset="0.42" stopColor={c[1]} />
        <stop offset="0.72" stopColor={c[2]} />
      </linearGradient>
      <radialGradient id="aura">
        <stop offset="0" stopColor="#FFE7B0" />
        <stop offset="0.18" stopColor="#FFC766" stopOpacity={0.75} />
        <stop offset="0.5" stopColor={AMBAR} stopOpacity={0.22} />
        <stop offset="1" stopColor={AMBAR} stopOpacity={0} />
      </radialGradient>
      <linearGradient id="haz" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={LUZ} stopOpacity={0.75} />
        <stop offset="1" stopColor={AMBAR} stopOpacity={0} />
      </linearGradient>
    </defs>
    <rect x={-700} y={-700} width={2500} height={3400} fill={`url(#${id})`} />
  </>
);
const Estrellas = ({
  n = 130,
  o = 1,
}: {
  readonly n?: number;
  readonly o?: number;
}) => {
  const f = useCurrentFrame();
  return (
    <g opacity={o}>
      {new Array(n).fill(0).map((_, i) => (
        <circle
          key={i}
          cx={random(`ex${i}`) * 1500 - 210}
          cy={random(`ey${i}`) * 1150 - 150}
          r={1 + random(`er${i}`) ** 3 * 4}
          fill="#E8EEFF"
          opacity={0.35 + 0.6 * Math.abs(Math.sin(f / 22 + i))}
        />
      ))}
    </g>
  );
};
const Camara = ({
  z,
  x = 540,
  y = 960,
  k,
  children,
}: {
  readonly z: number;
  readonly x?: number;
  readonly y?: number;
  readonly k?: { x: number; y: number };
  readonly children: ReactNode;
}) => (
  <Lienzo>
    <g
      transform={`translate(${540 + (k?.x ?? 0)} ${960 + (k?.y ?? 0)}) scale(${z}) translate(${-x} ${-y})`}
    >
      {children}
    </g>
  </Lienzo>
);
const Persona = ({
  x,
  y,
  s,
  pose,
  corazon,
  borde = "rgba(255,214,140,0.95)",
  dx = -3,
  color,
  elevacion,
}: {
  readonly x: number;
  readonly y: number;
  readonly s: number;
  readonly pose: Pose;
  readonly corazon?: number;
  readonly borde?: string;
  readonly dx?: number;
  readonly color?: string;
  readonly elevacion?: number;
}) => (
  <g
    transform={`translate(${x} ${y}) scale(${s})`}
    style={{ filter: `drop-shadow(${dx}px -2px 0.8px ${borde})` }}
  >
    <Figura
      pose={pose}
      corazon={corazon}
      color={color ?? SOMBRA}
      elevacion={elevacion}
    />
  </g>
);
const caminar = (fase: number): Pose => {
  const m = 24 * Math.sin(fase);
  const pierna = (a: number, f: number) =>
    a - 5 - 34 * Math.max(0, Math.cos(f));
  return {
    torso: 5,
    cabeza: 4,
    brazoA: -m * 0.9,
    antebrazoA: -m * 0.9 + 18,
    brazoB: m * 0.9,
    antebrazoB: m * 0.9 + 18,
    musloA: m,
    piernaA: pierna(m, fase),
    musloB: -m,
    piernaB: pierna(-m, fase + Math.PI),
  };
};
const cresta = (sem: string, base: number, alto: number, n: number) => {
  let d = "M-700 2700";
  for (let i = 0; i <= n; i++)
    d += `L${-700 + (2500 / n) * i} ${base - (i % 2 ? alto : alto * 0.2) * (0.6 + random(sem + i) * 0.6)}`;
  return `${d}L1800 2700Z`;
};
const Lluvia = ({ o }: { readonly o: number }) => {
  const f = useCurrentFrame();
  return (
    <Lienzo style={{ opacity: o }}>
      {new Array(150).fill(0).map((_, i) => {
        const z = 0.5 + random(`z${i}`);
        const y = ((random(`y${i}`) * 2300 + f * 66 * z) % 2300) - 200;
        const x = random(`x${i}`) * 1700 - y * 0.3;
        return (
          <path
            key={i}
            d={`M${x} ${y}l${-26 * z} ${88 * z}`}
            stroke="#BFD0FF"
            strokeWidth={1 + z}
            opacity={0.15 + 0.3 * random(`o${i}`)}
          />
        );
      })}
    </Lienzo>
  );
};
const Rayos = ({
  o,
  n = 16,
  l = 1700,
  color = LUZ,
}: {
  readonly o: number;
  readonly n?: number;
  readonly l?: number;
  readonly color?: string;
}) => {
  const f = useCurrentFrame();
  return (
    <g opacity={o} transform={`rotate(${f * 0.22})`}>
      <defs>
        <radialGradient
          id="ray"
          gradientUnits="userSpaceOnUse"
          cx={0}
          cy={0}
          r={l}
        >
          <stop offset="0" stopColor={color} stopOpacity={0.5} />
          <stop offset="1" stopColor={color} stopOpacity={0} />
        </radialGradient>
      </defs>
      {new Array(n).fill(0).map((_, i) => (
        <path
          key={i}
          d={`M0 0L${-70 - (i % 3) * 40} ${-l}H${70 + (i % 2) * 60}Z`}
          fill="url(#ray)"
          transform={`rotate(${(i * 360) / n})`}
        />
      ))}
    </g>
  );
};

// ---------- Escenas: usan el fotograma global ----------
const Sueno = () => {
  const f = useCurrentFrame();
  const llega = W(4);
  const u = entre(f, 0, llega, 0, 1, Easing.in(Easing.quad));
  const late = f > llega ? 0.75 + 0.25 * Math.sin((f - llega) / 4) : 0;
  const y = -150 + u * 1060;
  const x = 980 - u * 420;
  return (
    <AbsoluteFill>
      <Camara
        z={entre(f, 0, W(12), 1.02, 1.35)}
        y={entre(f, 0, W(12), 960, 900)}
        k={sacudida(f, llega, 10, 10)}
      >
        <Cielo id="c1" c={["#050B22", "#122A5C", "#5A5FA0"]} />
        <Estrellas />
        <path d={cresta("m1", 1230, 220, 9)} fill="#16264F" />
        <path d="M-700 1260Q540 1130 1800 1260V2700H-700Z" fill={SOMBRA} />
        <ellipse
          cx={550}
          cy={950}
          rx={540}
          ry={540}
          fill="url(#aura)"
          style={{ mixBlendMode: "screen" }}
          opacity={f > llega ? entre(f, llega, llega + 12, 1, 0.55) : 0}
        />
        <Persona
          x={540}
          y={1206}
          s={0.98}
          pose={{
            ...DE_PIE,
            cabeza: -18 + entre(f, llega, llega + 16, 0, 22),
            ...(f > llega
              ? {
                  brazoA: 14 + entre(f, llega, llega + 16, 0, 22),
                  antebrazoA: 20 + entre(f, llega, llega + 16, 0, 108),
                }
              : {}),
          }}
          corazon={late}
          borde="rgba(190,210,255,0.95)"
        />
        {f <= llega + 1 ? (
          <g>
            <path
              d={`M${x} ${y}L${x + 300 * (0.3 + u)} ${y - 760 * (0.3 + u)}`}
              stroke={LUZ}
              strokeWidth={9}
              strokeLinecap="round"
              opacity={0.45}
            />
            <circle
              cx={x}
              cy={y}
              r={130}
              fill="url(#aura)"
              style={{ mixBlendMode: "screen" }}
            />
            <circle cx={x} cy={y} r={15} fill="#fff" />
          </g>
        ) : null}
      </Camara>
    </AbsoluteFill>
  );
};

const Semilla = () => {
  const f = useCurrentFrame();
  const t0 = W(12);
  const brota = W(16);
  const u = entre(f, brota, W(25) + 10, 0, 1);
  const alto = 820 * u;
  const hojas = [0.2, 0.36, 0.52, 0.68, 0.83];
  return (
    <AbsoluteFill>
      <Camara
        z={entre(f, t0, W(29), 1.75, 0.95)}
        y={entre(f, t0, W(29), 1330, 900)}
      >
        <Cielo id="c2" c={["#0B1B45", "#4B5FA6", "#F0A76C"]} />
        <path
          d={cresta("m2", 1130, 260, 7)}
          fill="#3B3F74"
          opacity={entre(f, W(23), W(25), 0, 1)}
        />
        <rect x={-700} y={1130} width={2500} height={1600} fill="#1B120E" />
        <path d="M-700 1130H1800" stroke="#D08A4E" strokeWidth={6} />
        {new Array(60).fill(0).map((_, i) => (
          <circle
            key={i}
            cx={random(`t${i}`) * 1400 - 160}
            cy={1160 + random(`u${i}`) * 800}
            r={3 + random(`v${i}`) * 9}
            fill="#3A271C"
          />
        ))}
        {[
          "M540 1340Q470 1440 330 1480",
          "M540 1340Q560 1470 520 1640",
          "M540 1340Q640 1420 770 1500",
          "M540 1340Q500 1400 430 1580",
          "M540 1340Q600 1460 680 1620",
        ].map((d) => (
          <path
            key={d}
            d={d}
            pathLength={1}
            stroke={AMBAR}
            strokeWidth={7}
            strokeLinecap="round"
            fill="none"
            strokeDasharray={1}
            strokeDashoffset={1 - entre(f, brota - 6, brota + 40, 0, 1)}
            opacity={entre(f, brota - 6, brota, 0, 0.85)}
          />
        ))}
        <circle
          cx={540}
          cy={1320}
          r={260}
          fill="url(#aura)"
          style={{ mixBlendMode: "screen" }}
          opacity={0.6 + 0.3 * Math.sin(f / 5)}
        />
        <path
          d="M540 1360C495 1358 488 1322 540 1280C592 1322 585 1358 540 1360Z"
          fill="#FFF3D6"
        />
        {u > 0 ? (
          <g>
            <path
              d={`M540 1300Q${540 + Math.sin(f / 20) * 14} ${1300 - (alto + 170) / 2} 540 ${1300 - alto - 170 * Math.min(1, u * 5)}`}
              stroke="#7FBF6A"
              strokeWidth={10 + 16 * u}
              strokeLinecap="round"
              fill="none"
            />
            {hojas.map((h, k) => {
              const a = entre(u, h - 0.05, h + 0.14, 0, 1, SALIDA);
              return (
                <path
                  key={h}
                  d="M0 0C40 -70 130 -110 220 -90C200 -10 110 40 0 0Z"
                  fill={k % 2 ? "#9BD67E" : "#6FB35C"}
                  transform={`translate(540 ${1130 - 800 * h}) scale(${(k % 2 ? 1 : -1) * a} ${a}) rotate(${Math.sin(f / 14 + k) * 5})`}
                />
              );
            })}
            <g
              transform={`translate(540 ${1130 - alto}) scale(${entre(u, 0.86, 1, 0, 1, Easing.out(Easing.back(1.8)))})`}
            >
              <circle
                r={280}
                fill="url(#aura)"
                style={{ mixBlendMode: "screen" }}
              />
              {[0, 51, 103, 154, 206, 257, 309].map((g) => (
                <ellipse
                  key={g}
                  cy={-62}
                  rx={34}
                  ry={62}
                  fill="#FFC75F"
                  transform={`rotate(${g + f * 0.3})`}
                />
              ))}
              <circle r={34} fill="#FFF6DD" />
            </g>
          </g>
        ) : null}
      </Camara>
    </AbsoluteFill>
  );
};

const Tormenta = () => {
  const f = useCurrentFrame();
  const cae = entre(f, W(31) - 2, W(31) + 8, 0, 1, Easing.in(Easing.quad));
  const rinde = entre(f, W(43) - 4, W(43) + 12, 0, 1);
  const llega = entre(f, W(50) - 12, W(51) + 4, 0, 1);
  const anda = f > W(51) - 4;
  const fase = f / 5.2;
  const rayo = [W(31), W(31) + 4, W(43), W(43) + 5].some(
    (r) => f >= r && f < r + 2,
  )
    ? 0.55
    : 0;
  const pose = anda
    ? mezclar(DE_RODILLAS, caminar(fase), entre(f, W(51) - 4, W(51) + 10, 0, 1))
    : mezclar(
        caminar(fase),
        { ...DE_RODILLAS, torso: 42 + rinde * 20, cabeza: 62 + rinde * 20 },
        cae,
      );
  const avance = f < W(31) ? (f - W(29)) * 5 : (W(31) - W(29)) * 5;
  const av2 = Math.max(0, f - W(51)) * 6;
  return (
    <AbsoluteFill>
      <Camara
        z={entre(f, W(29), W(50), 1.05, 1.38)}
        y={1000}
        k={sacudida(f, W(31) + 6, 14, 26)}
      >
        <Cielo id="c3" c={["#04060F", "#1B2547", "#44507E"]} />
        <rect x={-700} y={-700} width={2500} height={3400} fill="url(#c3b)" />
        <ellipse
          cx={690}
          cy={930}
          rx={1100}
          ry={900}
          fill="url(#aura)"
          style={{ mixBlendMode: "screen" }}
          opacity={llega * 0.75}
        />
        {new Array(9).fill(0).map((_, i) => (
          <ellipse
            key={i}
            cx={((i * 260 + f * 2.2) % 2200) - 500}
            cy={300 + random(`n${i}`) * 200}
            rx={300}
            ry={110}
            fill="#0A1024"
            opacity={0.75 * (1 - llega * 0.6)}
          />
        ))}
        <path d={cresta("m3", 1200, 300, 8)} fill="#131B38" />
        <path d="M-700 1240Q540 1215 1800 1240V2700H-700Z" fill={SOMBRA} />
        {/* Huellas: dos filas cuando ya no va solo */}
        {new Array(12).fill(0).map((_, i) => (
          <ellipse
            key={i}
            cx={420 + avance - 60 - i * 62 + av2 * 0.1}
            cy={1262 + (i % 2) * 12}
            rx={16}
            ry={5}
            fill="#3C4A78"
            opacity={0.8 - i * 0.06}
          />
        ))}
        <Persona
          x={330 + avance + av2}
          y={1236}
          s={0.9}
          pose={pose}
          corazon={0.25 + llega * 0.7}
          borde={llega > 0.3 ? "rgba(255,222,150,1)" : "rgba(150,175,235,0.9)"}
          dx={llega > 0.3 ? 4 : -3}
        />
        {llega > 0 ? (
          <g
            opacity={llega}
            style={{
              filter:
                "drop-shadow(0 0 26px #FFD98A) drop-shadow(0 0 70px #FFB84A)",
            }}
          >
            <g
              transform={`translate(${700 + avance * 0.4 + av2} 1236) scale(1.08)`}
            >
              <Figura
                pose={
                  anda
                    ? caminar(fase + 0.5)
                    : {
                        ...DE_PIE,
                        brazoB: -50 * (1 - entre(f, W(51) - 8, W(51), 0, 1)),
                        antebrazoB: -58,
                      }
                }
                color="#FFF4D8"
              />
            </g>
          </g>
        ) : null}
      </Camara>
      <Lluvia o={entre(f, W(29), W(29) + 8, 0.3, 1) * (1 - llega * 0.85)} />
      <AbsoluteFill style={{ backgroundColor: "#C9D6FF", opacity: rayo }} />
    </AbsoluteFill>
  );
};

const Roca = () => {
  const f = useCurrentFrame();
  const t0 = W(53);
  const ayuda = entre(f, W(58), W(60) + 4, 0, 1);
  const d =
    entre(f, t0, W(58), 0, 26, LIN) +
    entre(f, W(60) - 2, W(63) + 10, 0, 420, Easing.in(Easing.quad));
  const tiembla = ayuda < 0.5 ? Math.sin(f * 2.1) * 2.5 : 0;
  const a = -0.42;
  const px = (v: number) => 330 + v * Math.cos(a);
  const py = (v: number) => 1330 + v * Math.sin(a);
  const fase = f / (ayuda > 0.6 ? 2.6 : 9);
  const c = caminar(fase);
  return (
    <AbsoluteFill>
      <Camara z={1.08} x={540 + d * 0.5} y={960 - d * 0.24}>
        <Cielo id="c4" c={["#1A1238", "#6B3A6B", "#F08A5D"]} />
        <path d={cresta("m4", 1250, 320, 8)} fill="#4A2A58" opacity={0.8} />
        <g style={{ mixBlendMode: "screen" }} opacity={ayuda}>
          <path
            d={`M${px(d) + 620} -500H${px(d) + 1000}L${px(d) + 500} 1500H${px(d) - 320}Z`}
            fill="url(#haz)"
          />
          <circle
            cx={px(d) + 235}
            cy={py(d) - 190}
            r={430}
            fill="url(#aura)"
            style={{ mixBlendMode: "screen" }}
          />
        </g>
        <path
          d={`M-700 ${1330 + 1030 * 0.4466}L1900 ${1330 - 1570 * 0.4466}V2800H-700Z`}
          fill="#120C20"
        />
        <path
          d={`M-700 ${1330 + 1030 * 0.4466}L1900 ${1330 - 1570 * 0.4466}`}
          stroke="#FFB27A"
          strokeWidth={5}
        />
        <g
          transform={`translate(${px(d) + 235 + tiembla} ${py(d) - 262}) rotate(${(d / 175) * 57.3})`}
          style={{ filter: "drop-shadow(0 -4px 2px rgba(255,200,140,0.9))" }}
        >
          <path
            d="M-165 -40L-120 -130L-20 -172L90 -148L160 -60L168 50L100 145L-10 170L-115 128L-170 50Z"
            fill="#241A38"
          />
          <path
            d="M-120 -130L-40 -60L-165 -40M-40 -60L90 -148M-40 -60L30 50L168 50M30 50L-10 170M30 50L-115 128"
            stroke="#4A3A66"
            strokeWidth={6}
            fill="none"
          />
        </g>
        <Persona
          x={px(d) + tiembla}
          y={py(d) + 8}
          s={0.95}
          borde="rgba(255,196,140,0.95)"
          corazon={0.3 + 0.6 * ayuda}
          pose={{
            ...c,
            torso: 44,
            cabeza: 40,
            brazoA: 84,
            antebrazoA: 92,
            brazoB: 96,
            antebrazoB: 100,
            musloA: c.musloA + 12,
            piernaA: c.piernaA - 14,
            musloB: c.musloB - 8,
            piernaB: c.piernaB - 22,
          }}
        />
      </Camara>
      <Polvo
        cantidad={50}
        velocidad={2 + ayuda * 5}
        semilla="r"
        opacidad={ayuda}
      />
    </AbsoluteFill>
  );
};

const Escalera = () => {
  const f = useCurrentFrame();
  const t = f - W(63);
  const lejos = entre(f, W(80) - 6, W(88) + 8, 0, 1);
  const P = 120;
  const H = 74;
  const av = t / 11; // peldaños subidos
  const fase = (t / 22) * Math.PI * 2;
  const c = corriendo(fase);
  return (
    <AbsoluteFill>
      <Camara
        z={entre(lejos, 0, 1, 1.25, 0.5)}
        x={540 + lejos * 260}
        y={980 - lejos * 380}
      >
        <Cielo id="c5" c={["#030817", "#0C2148", "#1F4A7A"]} />
        <rect x={-1700} y={-1700} width={5000} height={5200} fill="#071330" />
        <g transform="translate(-300 -700) scale(1.7)">
          <Estrellas n={150} />
        </g>
        <g opacity={entre(f, W(80), W(88), 0, 1)}>
          <circle
            cx={540 + 15 * P}
            cy={1180 - 15.5 * H}
            r={900}
            fill="url(#aura)"
            style={{ mixBlendMode: "screen" }}
          />
        </g>
        {new Array(44).fill(0).map((_, i) => {
          const k = i - 18 - Math.floor(av);
          const n = k + Math.floor(av);
          const x = 540 + (n - (av % 1)) * P;
          const y = 1260 - (n - (av % 1)) * H;
          return (
            <g key={i}>
              <rect
                x={x - P / 2}
                y={y}
                width={P + 2}
                height={3200}
                fill="#060A18"
              />
              <rect
                x={x - P / 2}
                y={y}
                width={P}
                height={5}
                fill={n > 9 ? LUZ : "#5D86C4"}
                opacity={0.85}
              />
            </g>
          );
        })}
        <path
          d="M500 250L180 1480H1010L580 250Z"
          fill="url(#haz)"
          opacity={0.42 * (1 - lejos)}
          style={{ mixBlendMode: "screen" }}
        />
        <rect
          x={488}
          y={238}
          width={104}
          height={16}
          rx={8}
          fill={LUZ}
          opacity={1 - lejos}
        />
        <Persona
          x={540}
          y={1258}
          s={0.92}
          pose={{
            ...c,
            torso: 20,
            musloA: c.musloA + 14,
            musloB: c.musloB + 14,
          }}
          elevacion={Math.abs(Math.sin(fase)) * 16}
          corazon={entre(f, W(71), W(72) + 6, 0.1, 1)}
          borde="rgba(255,236,190,0.95)"
          dx={0}
        />
      </Camara>
    </AbsoluteFill>
  );
};

const Puente = () => {
  const f = useCurrentFrame();
  const t0 = W(89);
  const fase = (f - t0) / 5.4;
  const x = 250 + (f - t0) * 5.1;
  const caen = (i: number) => t0 + i * 9.6 - 6;
  const fin = entre(f, W(106), W(108) + 10, 0, 1);
  const cada = [W(89), W(91), W(94), W(103)];
  const brillo = Math.max(
    ...cada.map((c) => (f >= c ? entre(f, c, c + 18, 1, 0) : 0)),
  );
  return (
    <AbsoluteFill>
      <Camara
        z={entre(fin, 0, 1, 1.12, 0.66)}
        x={entre(f, t0, W(106), 480, 1500, LIN) * (1 - fin) + 1200 * fin}
        y={980 - fin * 60}
      >
        <Cielo id="c6" c={["#101B3F", "#3E4E8C", "#E59A7E"]} />
        <rect x={-700} y={-900} width={4800} height={4000} fill="url(#c6)" />
        <g transform="translate(600 0) scale(1.9 1)">
          <path d={cresta("m6", 1350, 420, 10)} fill="#2C3468" opacity={0.7} />
        </g>
        <circle
          cx={2250}
          cy={1000}
          r={760}
          fill="url(#aura)"
          style={{ mixBlendMode: "screen" }}
          opacity={0.35 + fin * 0.6}
        />
        <path d="M-900 1240H330L300 2900H-900Z" fill="#0B1024" />
        <path d="M2150 1240H3900V2900H2190Z" fill="#0B1024" />
        {new Array(20).fill(0).map((_, i) => {
          const c = caen(i);
          const u = entre(f, c, c + 11, 0, 1, SALIDA);
          if (u === 0) return null;
          const px = 330 + i * 92;
          return (
            <g
              key={i}
              transform={`translate(${px} ${1240 + (1 - u) * 560}) rotate(${(1 - u) * 50})`}
              opacity={u}
            >
              <rect width={88} height={40} rx={6} fill="#FFD48A" />
              <rect y={30} width={88} height={10} fill="#C98436" />
              <rect
                x={-10}
                y={-10}
                width={108}
                height={60}
                rx={14}
                fill={AMBAR}
                opacity={0.15 + entre(f, c + 8, c + 26, 0.6, 0)}
              />
            </g>
          );
        })}
        {new Array(70).fill(0).map((_, i) => {
          const v = (f + random(`q${i}`) * 50) % 50;
          return (
            <circle
              key={i}
              cx={330 + random(`w${i}`) * 1840}
              cy={1290 + v * 9}
              r={4}
              fill={AMBAR}
              opacity={
                (1 - v / 50) *
                0.7 *
                (330 + random(`w${i}`) * 1840 < x + 150 ? 1 : 0)
              }
            />
          );
        })}
        <Persona
          x={x}
          y={1242}
          s={0.82}
          pose={caminar(fase)}
          corazon={0.35 + brillo * 0.6}
          borde="rgba(255,224,170,0.95)"
          dx={4}
        />
      </Camara>
    </AbsoluteFill>
  );
};

const Mirada = () => {
  const f = useCurrentFrame();
  const abre = entre(f, W(114) - 6, W(114) + 10, 0, 1, SALIDA);
  return (
    <AbsoluteFill>
      <Camara z={entre(f, W(109), W(118), 1.14, 1)}>
        <Cielo id="c7" c={["#0A1230", "#2A3C72", "#54689E"]} />
        <g transform="translate(540 520)">
          <g opacity={abre} style={{ mixBlendMode: "screen" }}>
            <Rayos o={0.9} n={14} />
          </g>
          <ellipse
            rx={760 * abre}
            ry={520 * abre}
            fill="url(#aura)"
            style={{ mixBlendMode: "screen" }}
          />
        </g>
        <path
          d="M430 540H650L900 1420H180Z"
          fill="url(#haz)"
          opacity={abre * 0.75}
          style={{ mixBlendMode: "screen" }}
        />
        {new Array(26).fill(0).map((_, i) => {
          const lado = i % 2 ? 1 : -1;
          return (
            <ellipse
              key={i}
              cx={540 + lado * (60 + random(`a${i}`) * 560 + abre * 380)}
              cy={250 + random(`b${i}`) * 560}
              rx={210 + random(`c${i}`) * 130}
              ry={92 + random(`d${i}`) * 50}
              fill={i % 3 ? "#1A2650" : "#26366A"}
              opacity={0.94}
            />
          );
        })}
        <path d={cresta("m7", 1380, 420, 5)} fill="#121B3C" />
        <path d="M-700 1430Q540 1370 1800 1430V2700H-700Z" fill={SOMBRA} />
        <Persona
          x={540}
          y={1402}
          s={0.5}
          pose={{ ...DE_PIE, cabeza: -24 * abre }}
          corazon={0.3 + abre * 0.7}
          borde={abre > 0.3 ? "rgba(255,232,180,1)" : "rgba(150,175,235,0.8)"}
          dx={0}
        />
      </Camara>
    </AbsoluteFill>
  );
};

const Arriba = () => {
  const f = useCurrentFrame();
  const a = entre(f, W(122) - 3, W(124), 0, 0.5);
  const b = entre(f, W(125) - 3, W(127), 0, 0.5);
  const u = a + b;
  return (
    <AbsoluteFill>
      <Camara
        z={entre(f, W(118), W(128), 1.28, 1.02)}
        y={1000}
        k={sacudida(f, W(125), 12, 16)}
      >
        <Cielo
          id="c8"
          c={[u > 0.5 ? "#3A1F4D" : "#150F2C", "#B0506A", "#FFB56B"]}
        />
        <rect
          x={-700}
          y={-700}
          width={2500}
          height={3400}
          fill="#0A0E22"
          opacity={0.82 * (1 - u)}
        />
        <g transform={`translate(540 ${1260 - u * 260})`}>
          <Rayos o={u * 0.9} />
          <circle
            r={300 + u * 420}
            fill="url(#aura)"
            style={{ mixBlendMode: "screen" }}
          />
        </g>
        <path d="M-700 1290Q540 1250 1800 1290V2700H-700Z" fill="#0D0A1A" />
        <path
          d="M-700 1290Q540 1250 1800 1290"
          stroke={AMBAR}
          strokeWidth={5}
          fill="none"
          opacity={u}
        />
        <Persona
          x={540}
          y={1274}
          s={1.35}
          pose={
            u < 0.5
              ? mezclar(
                  DE_RODILLAS,
                  { ...DE_PIE, torso: 14, cabeza: 10 },
                  u * 2,
                )
              : mezclar(
                  { ...DE_PIE, torso: 14, cabeza: 10 },
                  VICTORIA,
                  u * 2 - 1,
                )
          }
          corazon={0.3 + u * 0.7}
          color="#0D0A1A"
          borde="rgba(255,214,150,1)"
          dx={0}
        />
      </Camara>
      <Polvo cantidad={60} velocidad={1 + u * 5} semilla="s" />
    </AbsoluteFill>
  );
};

const Gigante = () => {
  const f = useCurrentFrame();
  const g = entre(f, W(131), W(132) + 8, 0, 1);
  return (
    <AbsoluteFill>
      <Camara
        z={entre(f, W(128), W(134), 1.16, 0.98)}
        y={entre(f, W(128), W(132), 1120, 940)}
        k={sacudida(f, W(132) + 2, 16, 24)}
      >
        <Cielo id="c9" c={["#12040E", "#5A1526", "#E0532F"]} />
        {new Array(8).fill(0).map((_, i) => (
          <ellipse
            key={i}
            cx={((i * 290 + f * 3) % 2300) - 500}
            cy={260 + random(`h${i}`) * 260}
            rx={340}
            ry={100}
            fill="#1F0814"
            opacity={0.7}
          />
        ))}
        <g
          opacity={0.35 + g * 0.65}
          transform={`translate(${900 - g * 90} 1480) scale(${-2.9} 2.9)`}
          style={{ filter: "drop-shadow(0 -3px 2px rgba(255,120,70,0.95))" }}
        >
          <Figura
            pose={{
              ...DE_PIE,
              torso: 16 + Math.sin(f / 12) * 2,
              cabeza: 24,
              brazoA: 52 + g * 30,
              antebrazoA: 96 + g * 24,
              brazoB: -30,
              antebrazoB: 20,
              musloA: 24,
              piernaA: 8,
              musloB: -22,
              piernaB: -30,
            }}
            color="#19060F"
          />
          <circle cx={118} cy={-372} r={5} fill="#FF7A3C" opacity={g} />
        </g>
        <path d="M-700 1330Q540 1300 1800 1330V2700H-700Z" fill="#0C0309" />
        <path
          d="M-700 1330Q540 1300 1800 1330"
          stroke="#FF7A48"
          strokeWidth={5}
          fill="none"
        />
        <circle
          cx={245}
          cy={1210}
          r={230}
          fill="url(#aura)"
          style={{ mixBlendMode: "screen" }}
          opacity={0.55 + 0.15 * Math.sin(f / 4)}
        />
        <Persona
          x={225}
          y={1322}
          s={0.5}
          pose={{
            ...DE_PIE,
            cabeza: -20,
            musloA: 24,
            piernaA: 14,
            musloB: -22,
            piernaB: -28,
            brazoA: 40,
            antebrazoA: 84,
          }}
          corazon={1}
          borde="rgba(255,236,190,1)"
          color="#0C0309"
        />
        {new Array(40).fill(0).map((_, i) => {
          const v = (f * 3 + random(`k${i}`) * 900) % 900;
          return (
            <circle
              key={i}
              cx={random(`l${i}`) * 1100 + Math.sin(f / 12 + i) * 24}
              cy={1400 - v}
              r={2 + random(`j${i}`) * 4}
              fill="#FF9A54"
              opacity={0.8 * (1 - v / 900)}
            />
          );
        })}
      </Camara>
    </AbsoluteFill>
  );
};

const Llama = () => {
  const f = useCurrentFrame();
  // La llama casi se apaga con "miedo" y "cansancio", y vuelve con fuerza.
  const baja =
    entre(f, W(141), W(143), 0, 1) - entre(f, W(145) + 4, W(146) - 4, 0, 1);
  const s = (1 - baja * 0.72) * (1 + 0.05 * Math.sin(f * 1.1));
  const v = Math.sin(f / 5) * 18 + baja * 70;
  const gota = (e: number) =>
    `M${-70 * e} 0C${-130 * e} ${-120 * e} ${-50 * e + v * 0.4} ${-190 * e} ${v * e} ${-380 * e}C${60 * e + v * 0.6} ${-230 * e} ${140 * e} ${-130 * e} ${70 * e} 0Q0 ${46 * e} ${-70 * e} 0Z`;
  return (
    <AbsoluteFill>
      <Camara z={entre(f, W(134), W(146), 1, 1.16)} y={980}>
        <Cielo id="c10" c={["#05050F", "#141234", "#2A1F4A"]} />
        <circle
          cx={540}
          cy={800}
          r={860}
          fill="url(#aura)"
          style={{ mixBlendMode: "screen" }}
          opacity={0.25 + 0.6 * s}
        />
        {new Array(34).fill(0).map((_, i) => {
          const x =
            ((random(`vx${i}`) * 1900 + f * (16 + random(`vz${i}`) * 30)) %
              1900) -
            400;
          const y = 260 + random(`vy${i}`) * 1000;
          return (
            <path
              key={i}
              d={`M${x} ${y}q70 ${Math.sin(i) * 24} 170 0`}
              stroke="#8FA0E0"
              strokeWidth={3}
              fill="none"
              opacity={0.1 + baja * 0.45}
            />
          );
        })}
        <g transform={`translate(540 960) scale(${s})`}>
          <path d={gota(1)} fill="#FF8A2E" />
          <path d={gota(0.72)} fill="#FFC04A" />
          <path d={gota(0.42)} fill="#FFF6DA" />
        </g>
        {/* Manos que protegen la llama */}
        <g
          fill="#0A0818"
          stroke="#FFB96A"
          strokeWidth={5}
          strokeLinejoin="round"
          strokeDasharray="1480 9999"
        >
          {[1, -1].map((m) => (
            <path
              key={m}
              transform={`translate(540 1000) scale(${m} 1) translate(${-24 * baja} ${-20 * baja})`}
              d="M0 120C90 128 150 90 186 24C200 -4 214 -62 246 -60C272 -58 262 -6 256 26C282 -28 300 -96 330 -88C356 -80 334 -8 318 36C340 -4 362 -44 384 -32C404 -20 372 50 346 96C300 180 260 230 250 330L270 1100H-4L-4 120"
            />
          ))}
        </g>
      </Camara>
      <Polvo cantidad={40} velocidad={3} semilla="l" />
    </AbsoluteFill>
  );
};

const Tres = () => {
  const f = useCurrentFrame();
  const n = f < W(147) - 4 ? 0 : f < W(148) - 4 ? 1 : 2;
  const ini = W(146 + n) - 4;
  const t = f - ini;
  const z = entre(t, 0, 8, 1.35, 1.1, SALIDA) + t * 0.002;
  const k = sacudida(f, ini + 2, 10, 24);
  if (n === 0) {
    const fase = t / 2.9;
    return (
      <Camara z={z} y={1000} k={k}>
        <Cielo id="c11" c={["#08163A", "#1F5E8C", "#7FD0D0"]} />
        {new Array(30).fill(0).map((_, i) => {
          const x = ((random(`p${i}`) * 2400 - t * 90 + 24000) % 2400) - 700;
          return (
            <path
              key={i}
              d={`M${x} ${350 + random(`o${i}`) * 900}h${160 + random(`s${i}`) * 300}`}
              stroke="#D8FFFF"
              strokeWidth={5}
              opacity={0.3}
            />
          );
        })}
        <rect x={-700} y={1300} width={2500} height={1500} fill={SOMBRA} />
        <path d="M-700 1300H1800" stroke="#BDF5F0" strokeWidth={6} />
        <Persona
          x={540}
          y={1300}
          s={1.45}
          pose={{ ...corriendo(fase), torso: 24 }}
          elevacion={Math.abs(Math.sin(fase)) * 22}
          corazon={0.8}
          borde="rgba(200,255,250,1)"
        />
      </Camara>
    );
  }
  if (n === 1)
    return (
      <Camara z={z} k={k} y={900}>
        <Cielo id="c12" c={["#1B0B2E", "#6A1F55", "#E8556A"]} />
        <g transform="translate(540 820)">
          {[430, 320, 210, 100].map((r, i) => (
            <circle
              key={r}
              r={r * entre(t, i * 1.5, i * 1.5 + 9, 2.2, 1, SALIDA)}
              fill={i % 2 ? "#FFE9D2" : "#D7304F"}
              opacity={entre(t, i * 1.5, i * 1.5 + 4, 0, 1)}
            />
          ))}
          <g
            transform={`translate(${entre(t, 7, 11, -1100, 0, Easing.in(Easing.quad))} ${entre(t, 7, 11, 520, 0, Easing.in(Easing.quad)) + (t > 11 ? Math.sin(t * 2.4) * 10 * Math.exp(-(t - 11) / 4) : 0)}) rotate(-25)`}
          >
            <path d="M0 0H-430" stroke="#1B0B2E" strokeWidth={17} />
            <path d="M22 0L-52 -32V32Z" fill="#1B0B2E" />
            <path
              d="M-430 0L-500 -48H-400L-360 0L-400 48H-500Z"
              fill="#FFC75F"
            />
          </g>
        </g>
      </Camara>
    );
  const paso = W(149) - 2;
  const u = entre(f, paso, paso + 26, 0, 1);
  return (
    <Camara z={z} k={k} y={960}>
      <Cielo id="c13" c={["#0B2447", "#3C7FB1", "#FFE1A8"]} />
      <circle
        cx={820}
        cy={760}
        r={620}
        fill="url(#aura)"
        style={{ mixBlendMode: "screen" }}
      />
      {new Array(7).fill(0).map((_, i) => (
        <ellipse
          key={i}
          cx={i * 210 - 90}
          cy={1560 + random(`g${i}`) * 120}
          rx={270}
          ry={90}
          fill="#DCEBFF"
          opacity={0.55}
        />
      ))}
      <path d="M-700 1240H330L270 1420L180 2700H-700Z" fill={SOMBRA} />
      {[0, 1, 2, 3].map((i) => {
        const a = entre(f, paso + i * 6 - 5, paso + i * 6 + 5, 0, 1, SALIDA);
        return (
          <g
            key={i}
            opacity={a}
            transform={`translate(${430 + i * 175} ${1240 - i * 62 + (1 - a) * 160})`}
          >
            <rect
              x={-66}
              width={132}
              height={30}
              rx={15}
              fill="#FFF3D0"
              style={{ filter: "drop-shadow(0 0 22px #FFC860)" }}
            />
          </g>
        );
      })}
      <Persona
        x={250 + u * 530}
        y={1240 - Math.max(0, u * 530 - 120) * 0.354}
        s={0.85}
        pose={u > 0 && u < 1 ? caminar(f / 4) : { ...DE_PIE, cabeza: -8 }}
        corazon={0.9}
        borde="rgba(255,240,200,1)"
        dx={4}
      />
    </Camara>
  );
};

const copas = new Array(46).fill(0).map((_, i) => {
  const a = random(`ca${i}`) * 6.283;
  const r = Math.sqrt(random(`cr${i}`));
  return {
    x: Math.cos(a) * r * 330,
    y: Math.sin(a) * r * 230,
    s: 70 + random(`cs${i}`) * 60,
    c: i % 4,
  };
});
const Dia = () => {
  const f = useCurrentFrame();
  const sol = entre(f, W(152), W(161), 0, 1);
  const crece = entre(f, W(154), W(161) + 6, 0.25, 1, SALIDA);
  return (
    <AbsoluteFill>
      <Camara z={entre(f, W(152), W(169), 1.22, 1)} y={940}>
        <Cielo id="c14" c={["#1B3A6B", "#E88E6B", "#FFD98F"]} />
        <rect
          x={-700}
          y={-700}
          width={2500}
          height={3400}
          fill="#0A1230"
          opacity={0.8 * (1 - sol)}
        />
        <g transform={`translate(540 ${1250 - sol * 420})`}>
          <Rayos o={sol * 0.8} n={18} />
          <circle
            r={620}
            fill="url(#aura)"
            style={{ mixBlendMode: "screen" }}
          />
        </g>
        <path d={cresta("m14", 1230, 170, 11)} fill="#9A5560" opacity={0.75} />
        <path d="M-700 1260Q540 1160 1800 1260V2700H-700Z" fill="#1C1420" />
        <g transform={`translate(600 1215) scale(${crece})`}>
          <path
            d="M-46 10Q-20 -150 -34 -330L34 -330Q24 -150 56 10Z"
            fill="#24151A"
          />
          <path
            d="M-10 -250Q-110 -360 -190 -420M10 -240Q110 -350 200 -400"
            stroke="#24151A"
            strokeWidth={30}
            fill="none"
            strokeLinecap="round"
          />
          {copas.map((c, i) => (
            <circle
              key={i}
              cx={c.x + Math.sin(f / 18 + i) * 5}
              cy={c.y - 520}
              r={c.s}
              fill={["#3E6B45", "#57884E", "#77A657", "#2F5540"][c.c]}
            />
          ))}
          {copas.slice(0, 16).map((c, i) => (
            <circle
              key={i}
              cx={c.x * 0.95}
              cy={c.y * 0.95 - 520}
              r={15 * entre(f, W(159) + i, W(159) + i + 8, 0, 1, SALIDA)}
              fill="#FFD15C"
            />
          ))}
        </g>
        <Persona
          x={255}
          y={1222}
          s={0.5}
          pose={{ ...DE_PIE, cabeza: -18 }}
          corazon={0.9}
          borde="rgba(255,240,200,1)"
          dx={4}
          color="#1C1420"
        />
      </Camara>
      <Polvo cantidad={50} velocidad={1.6} semilla="t" />
    </AbsoluteFill>
  );
};

const Reflejo = () => {
  const f = useCurrentFrame();
  const sube = entre(f, W(173), W(175) + 8, 0, 1);
  // El lago recuerda cada batalla: las posturas de antes, y al final la victoria.
  const c = caminar(f / 6);
  const memoria: Pose[] = [
    DE_RODILLAS,
    {
      ...c,
      torso: 44,
      cabeza: 40,
      brazoA: 84,
      antebrazoA: 92,
      brazoB: 96,
      antebrazoB: 100,
    },
    corriendo(f / 3.4),
    { ...DE_RODILLAS, torso: 62, cabeza: 84, brazoA: 20, antebrazoA: 8 },
    caminar(f / 5),
  ];
  const hitos = [W(181), W(184), W(186), W(188), W(189), W(192)];
  const m = hitos.filter((h) => f >= h).length;
  const pose = mezclar(DE_PIE, VICTORIA, sube);
  const refleja = m === 0 || m > 5 ? pose : memoria[m - 1];
  const cambio = m ? entre(f, hitos[m - 1], hitos[m - 1] + 9, 0, 1) : 1;
  const A = 1180;
  return (
    <AbsoluteFill>
      <Camara
        z={entre(f, W(169), DURACION, 1.3, 1)}
        y={entre(f, W(169), W(181), 900, 1010)}
      >
        <Cielo id="c15" c={["#2B2F6B", "#F0866A", "#FFE2A0"]} />
        <g transform={`translate(540 ${1100 - sube * 260})`}>
          <Rayos o={0.75} n={18} />
          <circle
            r={700}
            fill="url(#aura)"
            style={{ mixBlendMode: "screen" }}
          />
        </g>
        <path d={cresta("m15", A, 260, 8)} fill="#8A4A66" opacity={0.85} />
        {[0, 1, 2, 3, 4].map((i) => {
          const x = 180 + i * 64 + (f - W(169)) * 2;
          const y = 470 + Math.abs(i - 2) * 32;
          const q = Math.sin(f / 4 + i) * 10;
          return (
            <path
              key={i}
              d={`M${x - 22} ${y - q}Q${x - 9} ${y - 10} ${x} ${y}Q${x + 9} ${y - 10} ${x + 22} ${y - q}`}
              stroke="#3A1E3C"
              strokeWidth={4}
              fill="none"
            />
          );
        })}
        <rect x={-700} y={A} width={2500} height={1600} fill="#E98F6C" />
        <rect x={-700} y={A} width={2500} height={1600} fill="url(#agua15)" />
        <defs>
          <linearGradient id="agua15" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#FFD79A" stopOpacity={0.5} />
            <stop offset="0.45" stopColor="#3A2A66" stopOpacity={0.95} />
          </linearGradient>
        </defs>
        <g
          transform={`translate(${540 + Math.sin(f / 7) * 6} ${A + 26}) scale(1.28 -1.28)`}
          opacity={0.35 + 0.4 * cambio}
          style={{ filter: `blur(${3 + (1 - cambio) * 16}px)` }}
        >
          <Figura pose={refleja} color="#2A1338" corazon={1} />
        </g>
        {new Array(26).fill(0).map((_, i) => {
          const y = A + 30 + i * i * 1.15 + i * 8;
          const w = 90 + random(`rw${i}`) * 330;
          return (
            <path
              key={i}
              d={`M${540 + (random(`rx${i}`) - 0.5) * 760 + Math.sin(f / 14 + i) * 36 - w / 2} ${y}h${w}`}
              stroke="#FFE7B8"
              strokeWidth={3 + i * 0.12}
              strokeLinecap="round"
              opacity={0.42}
            />
          );
        })}
        <ellipse cx={540} cy={A + 16} rx={250} ry={30} fill="#1B0E22" />
        <Persona
          x={540}
          y={A + 6}
          s={1.28}
          pose={pose}
          corazon={0.9}
          color="#1B0E22"
          borde="rgba(255,236,190,1)"
          dx={0}
        />
      </Camara>
      <Polvo cantidad={80} velocidad={2.5} semilla="u" />
    </AbsoluteFill>
  );
};

const ESCENAS: [number, () => ReactNode][] = [
  [0, Sueno],
  [12, Semilla],
  [29, Tormenta],
  [53, Roca],
  [63, Escalera],
  [89, Puente],
  [109, Mirada],
  [118, Arriba],
  [128, Gigante],
  [134, Llama],
  [146, Tres],
  [152, Dia],
  [169, Reflejo],
];

// Transición: una banda de luz cruza mientras la escena nueva se abre en diagonal.
const Escena = ({ n }: { readonly n: number }) => {
  const f = useCurrentFrame();
  const [i, C] = ESCENAS[n];
  const ini = n ? W(i) - 6 : 0;
  const fin = n + 1 < ESCENAS.length ? W(ESCENAS[n + 1][0]) + 5 : DURACION;
  if (f < ini || f >= fin) return null;
  const u = n
    ? entre(f, ini, ini + 10, -30, 130, Easing.inOut(Easing.quad))
    : 130;
  return (
    <AbsoluteFill>
      <AbsoluteFill
        style={{
          clipPath:
            u < 130
              ? `polygon(0 0, ${u + 22}% 0, ${u - 22}% 100%, 0 100%)`
              : undefined,
          backgroundColor: SOMBRA,
        }}
      >
        <C />
      </AbsoluteFill>
      {u < 130 ? (
        <AbsoluteFill
          style={{
            clipPath: `polygon(${u + 15}% 0, ${u + 26}% 0, ${u - 18}% 100%, ${u - 29}% 100%)`,
            backgroundColor: "#FFF0C8",
            filter: "blur(10px)",
          }}
        />
      ) : null}
    </AbsoluteFill>
  );
};

const PAGINAS = paginar(4);
export const Rotulos = () => {
  const f = useCurrentFrame();
  const k = PAGINAS.findIndex(
    (p, i) =>
      f >= p[0].ini - 2 &&
      f <
        Math.min(
          (PAGINAS[i + 1]?.[0].ini ?? Infinity) - 2,
          p[p.length - 1].fin + 14,
        ),
  );
  if (k < 0) return null;
  return (
    <div
      style={{
        position: "absolute",
        top: 1420,
        left: 80,
        right: 80,
        height: 260,
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        alignContent: "center",
        gap: "4px 24px",
        fontFamily: ANTON,
        fontSize: 100,
        lineHeight: 1.16,
        textTransform: "uppercase",
        textShadow:
          "0 5px 0 rgba(5,7,18,0.55), 0 4px 26px rgba(5,7,18,0.95), 0 0 5px rgba(5,7,18,0.9)",
      }}
    >
      {PAGINAS[k].map((p) => {
        const on = f >= p.ini - 1;
        return (
          <span
            key={p.ini}
            style={{
              color: on && f <= p.fin + 2 ? "#FFC24F" : "#FFFFFF",
              opacity: entre(f, p.ini - 3, p.ini + 1, 0, 1),
              translate: `0 ${entre(f, p.ini - 3, p.ini + 5, 40, 0, SALIDA)}px`,
              rotate: `${entre(f, p.ini - 3, p.ini + 5, 5, 0, SALIDA)}deg`,
            }}
          >
            {p.texto.replace(/[.,]$/, "")}
          </span>
        );
      })}
    </div>
  );
};

export const FeCine = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: SOMBRA }}>
      {ESCENAS.map(([i], n) => (
        <Escena key={i} n={n} />
      ))}
      <Acabado />
      <Rotulos />
      <AbsoluteFill
        style={{
          backgroundColor: "#FFF4DA",
          opacity: entre(f, FIN_VOZ + 30, DURACION - 14, 0, 1),
        }}
      />
      <Audio name="Audio" src={staticFile("fe/cine.mp3")} />
    </AbsoluteFill>
  );
};
