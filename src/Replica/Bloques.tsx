// Personajes 3D de bloques (estilo juego de bloques) hechos con CSS 3D: cubos con caras sombreadas,
// articulaciones en hombros y caderas, y poses animadas. Sin WebGL ni filtros: render estable.
import type { CSSProperties, ReactNode } from "react";
import { useCurrentFrame } from "remotion";

// Oscurece/aclara un color hex por un factor (1 = igual).
export const tono = (hex: string, k: number) => {
  const n = parseInt(hex.slice(1), 16);
  const c = (v: number) => Math.max(0, Math.min(255, Math.round(v * k)));
  return `rgb(${c((n >> 16) & 255)},${c((n >> 8) & 255)},${c(n & 255)})`;
};

type Cara = "frente" | "atras" | "der" | "izq" | "arriba" | "abajo";
const LUZ: Record<Cara, number> = { frente: 1, atras: 0.55, der: 0.72, izq: 0.86, arriba: 1.18, abajo: 0.45 };

export const Cubo = ({
  w, h, d, color, x = 0, y = 0, z = 0, luz = 1, sin = [], frente, extra = "",
}: {
  readonly w: number; readonly h: number; readonly d: number; readonly color: string;
  readonly x?: number; readonly y?: number; readonly z?: number; readonly luz?: number;
  readonly sin?: readonly Cara[]; readonly frente?: ReactNode; readonly extra?: string;
}) => {
  const caras: [Cara, number, number, string][] = [
    ["frente", w, h, `translateZ(${d / 2}px)`],
    ["atras", w, h, `rotateY(180deg) translateZ(${d / 2}px)`],
    ["der", d, h, `rotateY(90deg) translateZ(${w / 2}px)`],
    ["izq", d, h, `rotateY(-90deg) translateZ(${w / 2}px)`],
    ["arriba", w, d, `rotateX(90deg) translateZ(${h / 2}px)`],
    ["abajo", w, d, `rotateX(-90deg) translateZ(${h / 2}px)`],
  ];
  return (
    <div style={{ position: "absolute", left: 0, top: 0, transformStyle: "preserve-3d", transform: `translate3d(${x}px,${y}px,${z}px) ${extra}` }}>
      {caras
        .filter(([c]) => !sin.includes(c))
        .map(([c, fw, fh, tr]) => (
          <div
            key={c}
            style={{
              position: "absolute", left: -fw / 2, top: -fh / 2, width: fw, height: fh,
              background: tono(color, LUZ[c] * luz), transform: tr, backfaceVisibility: "hidden",
              boxShadow: `inset 0 0 ${Math.min(fw, fh) * 0.18}px rgba(0,0,0,0.25)`,
            }}
          >
            {c === "frente" ? frente : null}
          </div>
        ))}
    </div>
  );
};

// Grupo con pivote (articulación): rota y luego coloca a sus hijos.
const Junta = ({ x, y, z = 0, rx = 0, ry = 0, rz = 0, children }: { readonly x: number; readonly y: number; readonly z?: number; readonly rx?: number; readonly ry?: number; readonly rz?: number; readonly children: ReactNode }) => (
  <div style={{ position: "absolute", left: 0, top: 0, transformStyle: "preserve-3d", transform: `translate3d(${x}px,${y}px,${z}px) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg)` }}>
    {children}
  </div>
);

export type Aspecto = {
  readonly piel: string;
  readonly torso: string;
  readonly brazos: string;
  readonly piernas: string;
  readonly pelo?: string; // melena larga
  readonly capucha?: string; // sudadera con capucha que oculta la cara
  readonly cara?: "normal" | "miedo" | "nada";
};

export const LUCIA: Aspecto = { piel: "#f2c9a0", torso: "#b8362e", brazos: "#b8362e", piernas: "#2f4f86", pelo: "#6b4425", cara: "miedo" };
export const EXTRANO: Aspecto = { piel: "#050507", torso: "#26292f", brazos: "#26292f", piernas: "#17191d", capucha: "#26292f", cara: "nada" };

export type Pose = "quieto" | "camina" | "golpea" | "telefono" | "sentada" | "mira";

const Rostro = ({ cara }: { readonly cara: Aspecto["cara"] }) => {
  const f = useCurrentFrame();
  if (cara === "nada") return null;
  const parpadeo = f % 97 < 4 ? 0.15 : 1;
  return (
    <>
      {[34, 72].map((l) => (
        <div key={l} style={{ position: "absolute", left: l, top: 46, width: 16, height: 26 * parpadeo, marginTop: 13 * (1 - parpadeo), borderRadius: 4, background: "#1b1410" }} />
      ))}
      {cara === "miedo" ? (
        <div style={{ position: "absolute", left: 52, top: 86, width: 18, height: 16, borderRadius: 9, background: "#3a1a14" }} />
      ) : (
        <div style={{ position: "absolute", left: 44, top: 88, width: 34, height: 8, borderRadius: "0 0 10px 10px", background: "#3a1a14" }} />
      )}
    </>
  );
};

// Personaje completo. Origen = punto entre los pies, en el suelo (y crece hacia abajo).
export const Personaje = ({
  a, pose = "quieto", x = 0, y = 0, z = 0, ry = 0, escala = 1, luz = 1, golpes = [], estilo,
}: {
  readonly a: Aspecto; readonly pose?: Pose; readonly x?: number; readonly y?: number; readonly z?: number;
  readonly ry?: number; readonly escala?: number; readonly luz?: number; readonly golpes?: readonly number[];
  readonly estilo?: CSSProperties;
}) => {
  const f = useCurrentFrame();
  const resp = Math.sin(f / 20) * 3;
  let bi = 0, bd = 0, bdz = 0, bix = 0, pi = 0, pd = 0, cabeza = Math.sin(f / 45) * 4, alto = 0;
  if (pose === "camina") {
    const s = Math.sin(f / 6);
    bi = s * 30; bd = -s * 30; pi = -s * 28; pd = s * 28; alto = -Math.abs(Math.cos(f / 6)) * 8;
  } else if (pose === "golpea") {
    let g = 0;
    for (const t0 of golpes) {
      const t = f - t0;
      if (t >= -4 && t < 6) g = Math.max(g, 1 - Math.abs(t) / 5);
    }
    bd = -80 + g * 22; bdz = 8; bi = 4;
  } else if (pose === "telefono") {
    bd = -168; bdz = 14; bi = 6; cabeza = 10 + Math.sin(f / 30) * 3;
  } else if (pose === "sentada") {
    pi = -90; pd = -90; bi = -20; bd = -20; alto = 100;
  } else if (pose === "mira") {
    cabeza = 25 + Math.sin(f / 40) * 6; bi = 3; bd = -3;
  } else {
    bi = Math.sin(f / 30) * 3; bd = -bi;
  }
  const L = (c: string) => c;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, transformStyle: "preserve-3d", transform: `translate3d(${x}px,${y + alto}px,${z}px) rotateY(${ry}deg) scale3d(${escala},${escala},${escala})`, ...estilo }}>
      {/* Piernas (pivote en cadera) */}
      <Junta x={-50} y={-200} rx={pi}><Cubo w={98} h={200} d={98} y={100} color={L(a.piernas)} luz={luz} /></Junta>
      <Junta x={50} y={-200} rx={pd}><Cubo w={98} h={200} d={98} y={100} color={L(a.piernas)} luz={luz} /></Junta>
      {/* Torso */}
      <Cubo w={200} h={200} d={100} y={-300 + resp * 0.3} color={a.torso} luz={luz} />
      {/* Brazos (pivote en hombro) */}
      <Junta x={-150} y={-390} rx={bi} rz={bix}>
        <Cubo w={98} h={200} d={98} y={90} color={a.brazos} luz={luz} />
        <Cubo w={86} h={40} d={86} y={200} color={a.piel} luz={luz} />
      </Junta>
      <Junta x={150} y={-390} rx={bd} rz={-bdz}>
        <Cubo w={98} h={200} d={98} y={90} color={a.brazos} luz={luz} />
        <Cubo w={86} h={40} d={86} y={200} color={a.piel} luz={luz} />
        {pose === "telefono" && <Cubo w={60} h={110} d={24} x={-30} y={205} z={0} color="#14161c" luz={luz} />}
      </Junta>
      {/* Cabeza (gira un poco) */}
      <Junta x={0} y={-460 + resp * 0.4} ry={cabeza}>
        <Cubo w={122} h={122} d={122} color={a.piel} luz={luz} frente={<Rostro cara={a.cara} />} />
        {a.pelo && (
          <>
            <Cubo w={134} h={34} d={134} y={-70} color={a.pelo} luz={luz} />
            <Cubo w={134} h={190} d={26} y={10} z={-66} color={a.pelo} luz={luz} />
            <Cubo w={18} h={150} d={120} x={-68} y={-6} color={a.pelo} luz={luz} />
            <Cubo w={18} h={150} d={120} x={68} y={-6} color={a.pelo} luz={luz} />
          </>
        )}
        {a.capucha && <Cubo w={156} h={156} d={156} y={-6} z={-8} color={a.capucha} luz={luz} sin={["frente"]} />}
      </Junta>
    </div>
  );
};

// Escenario 3D: perspectiva y una sombra en el suelo bajo cada personaje.
export const Escenario3D = ({ children, origen = "50% 45%", estilo }: { readonly children: ReactNode; readonly origen?: string; readonly estilo?: CSSProperties }) => (
  <div style={{ position: "absolute", inset: 0, perspective: 2200, perspectiveOrigin: origen, ...estilo }}>
    <div style={{ position: "absolute", left: 0, top: 0, transformStyle: "preserve-3d" }}>{children}</div>
  </div>
);

export const Sombra = ({ x, y, w = 360 }: { readonly x: number; readonly y: number; readonly w?: number }) => (
  <div style={{ position: "absolute", left: x - w / 2, top: y - w * 0.09, width: w, height: w * 0.18, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(0,0,0,0.55) 0%, transparent 70%)" }} />
);
