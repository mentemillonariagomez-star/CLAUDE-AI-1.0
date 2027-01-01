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

// Silueta articulada de unos 440 px de alto. El pie más bajo toca y = 0.
export const Figura = ({
  pose: q,
  color = "#050403",
  elevacion = 0,
}: {
  readonly pose: Pose;
  readonly color?: string;
  readonly elevacion?: number;
}) => {
  const c0: P = { x: 0, y: 0 };
  const rA = abajo(c0, 98, q.musloA);
  const rB = abajo(c0, 98, q.musloB);
  const tA = abajo(rA, 98, q.piernaA);
  const tB = abajo(rB, 98, q.piernaB);
  const pA = abajo(tA, 32, q.piernaA + 82);
  const pB = abajo(tB, 32, q.piernaB + (q.pieB ?? 82));
  const suelo = Math.max(tA.y, tB.y, pA.y, pB.y, rA.y, rB.y) + 12;
  const pecho = abajo(c0, -112, -q.torso);
  const hombro = abajo(c0, -128, -q.torso);
  const cuello = abajo(c0, -150, -q.torso);
  const cabeza = abajo(cuello, -38, -q.cabeza);
  const cA = abajo(hombro, 74, q.brazoA);
  const cB = abajo(hombro, 74, q.brazoB);
  const mA = abajo(cA, 72, q.antebrazoA);
  const mB = abajo(cB, 72, q.antebrazoB);
  return (
    <g transform={`translate(0 ${-suelo - elevacion})`} fill={color}>
      <Hueso a={hombro} b={cB} ra={19} rb={14} />
      <Hueso a={cB} b={mB} ra={14} rb={10} />
      <Hueso a={c0} b={rB} ra={28} rb={18} />
      <Hueso a={rB} b={tB} ra={19} rb={10} />
      <Hueso a={tB} b={pB} ra={11} rb={8} />
      <Hueso a={c0} b={pecho} ra={30} rb={38} />
      <Hueso a={pecho} b={cuello} ra={34} rb={15} />
      <ellipse
        cx={cabeza.x}
        cy={cabeza.y}
        rx={25}
        ry={30}
        transform={`rotate(${q.cabeza} ${cabeza.x} ${cabeza.y})`}
      />
      <Hueso a={c0} b={rA} ra={29} rb={19} />
      <Hueso a={rA} b={tA} ra={20} rb={11} />
      <Hueso a={tA} b={pA} ra={12} rb={8} />
      <Hueso a={hombro} b={cA} ra={20} rb={15} />
      <Hueso a={cA} b={mA} ra={15} rb={11} />
    </g>
  );
};

export const levantarse = (frame: number, f0: number, f1: number) =>
  mezclar(DE_RODILLAS, VICTORIA, entre(frame, f0, f1, 0, 1));
