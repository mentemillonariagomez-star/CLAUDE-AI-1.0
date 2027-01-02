import { entre } from "./util";

// Ángulos en grados: 0 = hacia abajo, positivo = hacia delante (derecha).
// `torso` y `cabeza`: 0 = vertical, positivo = inclinado hacia delante.
export type Pose = {
  torso: number;
  cabeza: number;
  brazoA: number;
  antebrazoA: number;
  brazoB: number;
  antebrazoB: number;
  musloA: number;
  piernaA: number;
  musloB: number;
  piernaB: number;
  // Dirección del pie B: 82 hacia delante, -82 hacia atrás (figura de frente).
  pieB?: number;
};

export const DE_PIE: Pose = {
  torso: 0,
  cabeza: -2,
  brazoA: 14,
  antebrazoA: 20,
  brazoB: -14,
  antebrazoB: -8,
  musloA: 8,
  piernaA: 6,
  musloB: -9,
  piernaB: -11,
};
export const SENTADO: Pose = {
  torso: 34,
  cabeza: 48,
  brazoA: 42,
  antebrazoA: 118,
  brazoB: 34,
  antebrazoB: 124,
  musloA: 86,
  piernaA: 4,
  musloB: 80,
  piernaB: -8,
};
export const DE_RODILLAS: Pose = {
  torso: 42,
  cabeza: 62,
  brazoA: -30,
  antebrazoA: 60,
  brazoB: 8,
  antebrazoB: 4,
  musloA: 84,
  piernaA: 0,
  musloB: 2,
  piernaB: -88,
};
export const VICTORIA: Pose = {
  torso: -3,
  cabeza: -14,
  brazoA: 132,
  antebrazoA: 152,
  brazoB: -132,
  antebrazoB: -152,
  musloA: 13,
  piernaA: 9,
  musloB: -13,
  piernaB: -14,
  pieB: -70,
};

export const mezclar = (a: Pose, b: Pose, t: number) =>
  Object.fromEntries(
    (Object.keys(b) as (keyof Pose)[]).map((k) => [
      k,
      (a[k] ?? 82) + ((b[k] ?? 82) - (a[k] ?? 82)) * t,
    ]),
  ) as Pose;

export const corriendo = (fase: number): Pose => {
  const pierna = (f: number) => {
    const muslo = 16 + 42 * Math.sin(f);
    return [muslo, muslo - 14 - 84 * Math.max(0, Math.cos(f + 0.35))] as const;
  };
  const [musloA, piernaA] = pierna(fase);
  const [musloB, piernaB] = pierna(fase + Math.PI);
  const brazoA = -6 - 44 * Math.sin(fase);
  const brazoB = -6 + 44 * Math.sin(fase);
  return {
    torso: 13,
    cabeza: 10,
    brazoA,
    antebrazoA: brazoA + 88,
    brazoB,
    antebrazoB: brazoB + 88,
    musloA,
    piernaA,
    musloB,
    piernaB,
  };
};

type P = { x: number; y: number };
const abajo = (p: P, l: number, g: number): P => ({
  x: p.x + l * Math.sin((g * Math.PI) / 180),
  y: p.y + l * Math.cos((g * Math.PI) / 180),
});

// Segmento que se estrecha: dos círculos unidos.
const Hueso = ({
  a,
  b,
  ra,
  rb,
}: {
  readonly a: P;
  readonly b: P;
  readonly ra: number;
  readonly rb: number;
}) => {
  const d = Math.hypot(b.x - a.x, b.y - a.y) || 1;
  const nx = -(b.y - a.y) / d;
  const ny = (b.x - a.x) / d;
  return (
    <>
      <circle cx={a.x} cy={a.y} r={ra} />
      <circle cx={b.x} cy={b.y} r={rb} />
      <path
        d={`M${a.x + nx * ra} ${a.y + ny * ra}L${b.x + nx * rb} ${b.y + ny * rb}L${b.x - nx * rb} ${b.y - ny * rb}L${a.x - nx * ra} ${a.y - ny * ra}Z`}
      />
    </>
  );
};

// Geometría de la figura: segmentos [a, b, radioA, radioB] y cabeza.
export const geometria = (q: Pose) => {
  const c0: P = { x: 0, y: 0 };
  const rA = abajo(c0, 98, q.musloA);
  const rB = abajo(c0, 98, q.musloB);
  const tA = abajo(rA, 98, q.piernaA);
  const tB = abajo(rB, 98, q.piernaB);
  const pA = abajo(tA, 32, q.piernaA + 82);
  const pB = abajo(tB, 32, q.piernaB + (q.pieB ?? 82));
  const pecho = abajo(c0, -112, -q.torso);
  const hombro = abajo(c0, -128, -q.torso);
  const cuello = abajo(c0, -150, -q.torso);
  const cabeza = abajo(cuello, -38, -q.cabeza);
  const cA = abajo(hombro, 74, q.brazoA);
  const cB = abajo(hombro, 74, q.brazoB);
  const mA = abajo(cA, 72, q.antebrazoA);
  const mB = abajo(cB, 72, q.antebrazoB);
  const segmentos: [P, P, number, number][] = [
    [hombro, cB, 19, 14],
    [cB, mB, 14, 10],
    [c0, rB, 28, 18],
    [rB, tB, 19, 10],
    [tB, pB, 11, 8],
    [c0, pecho, 30, 38],
    [pecho, cuello, 34, 15],
    [c0, rA, 29, 19],
    [rA, tA, 20, 11],
    [tA, pA, 12, 8],
    [hombro, cA, 20, 15],
    [cA, mA, 15, 11],
  ];
  const suelo = Math.max(tA.y, tB.y, pA.y, pB.y, rA.y, rB.y) + 12;
  return { segmentos, cabeza, pecho, suelo };
};

// Silueta articulada de unos 440 px de alto. El pie más bajo toca y = 0.
export const Figura = ({
  pose,
  color = "#050403",
  elevacion = 0,
  corazon = 0,
}: {
  readonly pose: Pose;
  readonly color?: string;
  readonly elevacion?: number;
  // Intensidad (0 a 1) de una luz en el pecho.
  readonly corazon?: number;
}) => {
  const { segmentos, cabeza, pecho, suelo } = geometria(pose);
  return (
    <g transform={`translate(0 ${-suelo - elevacion})`} fill={color}>
      {segmentos.map(([a, b, ra, rb], i) => (
        <Hueso key={i} a={a} b={b} ra={ra} rb={rb} />
      ))}
      <ellipse
        cx={cabeza.x}
        cy={cabeza.y}
        rx={25}
        ry={30}
        transform={`rotate(${pose.cabeza} ${cabeza.x} ${cabeza.y})`}
      />
      {corazon > 0 ? (
        <g style={{ mixBlendMode: "screen" }} opacity={corazon}>
          <defs>
            <radialGradient id="luzPecho">
              <stop offset="0" stopColor="#FFFDF5" />
              <stop offset="0.13" stopColor="#FFF1C9" />
              <stop offset="0.32" stopColor="#FFB43C" stopOpacity={0.6} />
              <stop offset="1" stopColor="#FF8A1C" stopOpacity={0} />
            </radialGradient>
          </defs>
          <circle
            cx={pecho.x + 4}
            cy={pecho.y + 8}
            r={60 + 50 * corazon}
            fill="url(#luzPecho)"
          />
        </g>
      ) : null}
    </g>
  );
};

export const levantarse = (frame: number, f0: number, f1: number) =>
  mezclar(DE_RODILLAS, VICTORIA, entre(frame, f0, f1, 0, 1));
