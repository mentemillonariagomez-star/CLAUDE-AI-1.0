// Objetos y escenas de la serie de febrero (100 Días Después).
// Coordenadas de la sala: suelo y = 1500, mesa a la derecha (x 700-1000, tablero en y 1260).
import { interpolate } from "remotion";
import { ANTON, Etiqueta } from "./Escenas";
import { Figura, Pose, POSES } from "./Figura";
import { Accesorio6, Objeto6 } from "./Escenas6";

const Mesa = () => (
  <g>
    <rect x="700" y="1260" width="300" height="20" rx="6" fill="#5a4636" />
    <rect x="720" y="1280" width="18" height="220" fill="#4a382b" />
    <rect x="962" y="1280" width="18" height="220" fill="#4a382b" />
  </g>
);
const Tache: React.FC<{ x: number; y: number; k: number }> = ({ x, y, k }) => (
  <path d={`M${x - 80} ${y - 80} L${x + 80} ${y + 80} M${x + 80} ${y - 80} L${x - 80} ${y + 80}`} stroke="#ff2d55" strokeWidth="18" strokeLinecap="round" opacity={k} />
);
const Humo: React.FC<{ x: number; y: number; frame: number; n?: number }> = ({ x, y, frame, n = 3 }) => (
  <g>
    {Array.from({ length: n }).map((_, i) => {
      const t = ((frame * 1.2 + i * 22) % 66) / 66;
      return <circle key={i} cx={x + Math.sin(t * 6 + i) * 18} cy={y - t * 170} r={10 + t * 26} fill="#c8ccd2" opacity={(1 - t) * 0.45} />;
    })}
  </g>
);

const Cigarros: React.FC<{ frame: number }> = ({ frame }) => (
  <g>
    <ellipse cx="900" cy="1250" rx="70" ry="16" fill="#3b3e45" stroke="#1d1f23" strokeWidth="5" />
    <rect x="852" y="1232" width="96" height="12" rx="6" fill="#f2efe8" transform="rotate(-8 900 1238)" />
    <rect x="852" y="1232" width="22" height="12" rx="4" fill="#e08a3a" transform="rotate(-8 900 1238)" />
    <circle cx="942" cy="1228" r="6" fill="#ff6a2a" opacity={0.7 + 0.3 * Math.sin(frame / 3)} />
    <Humo x={944} y={1222} frame={frame} />
    <rect x="740" y="1150" width="78" height="110" rx="8" fill="#c0392b" stroke="#5a0f0f" strokeWidth="5" />
    <rect x="740" y="1150" width="78" height="34" rx="6" fill="#f4f1ea" />
    {[0, 1, 2].map((i) => <rect key={i} x={752 + i * 20} y={1128} width="14" height="30" rx="4" fill="#f2efe8" />)}
  </g>
);
const Salero: React.FC<{ x: number; y: number; frame: number; echa?: boolean }> = ({ x, y, frame, echa }) => (
  <g transform={`translate(${x} ${y})`}>
    {echa ? Array.from({ length: 10 }).map((_, i) => <circle key={i} cx={-30 + ((i * 37) % 60)} cy={20 + ((frame * 9 + i * 23) % 80)} r="4" fill="#fff" />) : null}
    <g transform={echa ? `translate(0 ${-60}) rotate(160)` : ""}>
      <path d="M-34 0 L-40 -110 Q0 -130 40 -110 L34 0 Z" fill="#eef2f7" stroke="#6b7480" strokeWidth="6" />
      <path d="M-40 -110 Q0 -150 40 -110" fill="#9aa3ad" stroke="#6b7480" strokeWidth="6" />
      {[-14, 0, 14].map((d) => <circle key={d} cx={d} cy="-126" r="4" fill="#3a3d44" />)}
      <text x="0" y="-38" textAnchor="middle" fontFamily={ANTON} fontSize="44" fill="#6b7480">
        S
      </text>
    </g>
  </g>
);
const Huevos: React.FC = () => (
  <g transform="translate(850 1258)">
    <ellipse cx="0" cy="-6" rx="120" ry="20" fill="#f7f7f7" stroke="#9aa3ad" strokeWidth="5" />
    {[-42, 42].map((d) => (
      <g key={d}>
        <path d={`M${d - 46} -16 q 10 -34 46 -30 q 40 -6 44 26 q -40 14 -90 4 Z`} fill="#ffffff" stroke="#d9dde2" strokeWidth="3" />
        <circle cx={d} cy="-30" r="17" fill="#ffb21e" />
      </g>
    ))}
  </g>
);
const Galletas: React.FC = () => (
  <g transform="translate(850 1258)">
    <ellipse cx="0" cy="-6" rx="110" ry="18" fill="#f7f7f7" stroke="#9aa3ad" strokeWidth="5" />
    {[[-50, -26], [0, -34], [50, -26], [-24, -58], [26, -58]].map(([a, b], i) => (
      <g key={i}>
        <ellipse cx={a} cy={b} rx="34" ry="18" fill="#c98a45" stroke="#7a4a1a" strokeWidth="4" />
        <circle cx={a - 10} cy={b - 4} r="5" fill="#4a2810" />
        <circle cx={a + 12} cy={b + 3} r="5" fill="#4a2810" />
      </g>
    ))}
  </g>
);
const Frutero: React.FC = () => (
  <g transform="translate(850 1258)">
    <circle cx="-50" cy="-60" r="34" fill="#e74c3c" stroke="#7a1a12" strokeWidth="4" />
    <path d="M-50 -94 q 6 -14 16 -18" stroke="#3a2a1a" strokeWidth="5" fill="none" />
    <path d="M-40 -100 q 18 -14 30 0 q -16 8 -30 0" fill="#3fae49" />
    <path d="M-10 -70 q 60 -60 110 -10 q -50 30 -110 10 Z" fill="#ffd93b" stroke="#a8860f" strokeWidth="4" />
    <circle cx="30" cy="-58" r="30" fill="#ff9f43" stroke="#a85a10" strokeWidth="4" />
    {[[-14, -86], [0, -92], [14, -86], [-7, -100], [7, -100]].map(([a, b], i) => <circle key={i} cx={a + 6} cy={b + 20} r="12" fill="#8e44ad" stroke="#4a1a5a" strokeWidth="3" />)}
    <path d="M-110 -40 Q0 60 110 -40 Z" fill="#b97a3e" stroke="#6a3f15" strokeWidth="6" />
  </g>
);
const Pantalla: React.FC<{ frame: number; roja?: boolean }> = ({ frame, roja }) => (
  <g>
    <rect x="808" y="1220" width="84" height="40" fill="#3a3d44" />
    <rect x="770" y="1250" width="160" height="12" rx="4" fill="#3a3d44" />
    <rect x="720" y="1010" width="260" height="210" rx="14" fill="#1b1d22" stroke="#3a3d44" strokeWidth="8" />
    <rect x="736" y="1026" width="228" height="178" rx="6" fill={roja ? "#ff8a6e" : "#8fd8ff"} opacity={0.75 + 0.15 * Math.sin(frame / 5)} />
    {[0, 1, 2, 3].map((i) => <rect key={i} x="756" y={1048 + i * 36} width={i % 2 ? 140 : 180} height="14" rx="6" fill="#ffffff" opacity="0.6" />)}
    <path d="M700 1110 L560 900 L560 1330 Z" fill={roja ? "#ff8a6e" : "#8fd8ff"} opacity="0.07" />
  </g>
);
const Desorden: React.FC<{ frame: number }> = ({ frame }) => (
  <g>
    <rect x="720" y="1360" width="150" height="140" fill="#c9a36b" stroke="#7a5a2a" strokeWidth="6" transform="rotate(-6 795 1430)" />
    <rect x="860" y="1400" width="120" height="100" fill="#b98a52" stroke="#7a5a2a" strokeWidth="6" transform="rotate(9 920 1450)" />
    <path d="M190 1480 q 40 -40 90 -10 q 30 20 70 0 l 0 30 l -160 0 Z" fill="#3f7fd6" />
    <path d="M330 1488 q 30 -30 70 -8 l 20 20 l -90 0 Z" fill="#e05a8a" />
    {[0, 1, 2, 3, 4].map((i) => (
      <rect key={i} x={240 + i * 120} y={1470 - (i % 2) * 8} width="70" height="50" fill="#f4f1ea" stroke="#9aa3ad" strokeWidth="3" transform={`rotate(${(i * 37) % 40 - 20 + Math.sin(frame / 10 + i) * 2} ${275 + i * 120} 1495)`} />
    ))}
  </g>
);
const Orden: React.FC = () => (
  <g>
    <rect x="740" y="900" width="250" height="600" fill="#6a4a32" stroke="#3a2a1a" strokeWidth="6" />
    {[1040, 1190, 1340].map((y) => <rect key={y} x="740" y={y} width="250" height="14" fill="#3a2a1a" />)}
    {[[760, 960, "#3f7fd6"], [870, 960, "#6fcf73"], [760, 1110, "#ffd25a"], [870, 1110, "#e05a8a"], [760, 1260, "#c9a36b"], [870, 1260, "#c9a36b"]].map(([x, y, c], i) => (
      <rect key={i} x={x as number} y={y as number} width="100" height="74" rx="6" fill={c as string} stroke="#2a1a0a" strokeWidth="4" />
    ))}
    <path d="M760 1440 l 200 0" stroke="#f4f1ea" strokeWidth="30" />
  </g>
);
const Burbuja: React.FC<{ frame: number; texto: string; color: string; x?: number; y?: number }> = ({ frame, texto, color, x = 760, y = 830 }) => {
  const s = interpolate(frame, [2, 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) rotate(${Math.sin(frame / 4) * 3})`}>
      <path d="M-150 -80 h300 a40 40 0 0 1 40 40 v80 a40 40 0 0 1 -40 40 h-190 l-60 50 l10 -50 h-60 a40 40 0 0 1 -40 -40 v-80 a40 40 0 0 1 40 -40 Z" fill="#fff" stroke={color} strokeWidth="10" />
      <text x="0" y="22" textAnchor="middle" fontFamily={ANTON} fontSize="76" fill={color}>
        {texto}
      </text>
    </g>
  );
};
const Flotan: React.FC<{ frame: number; tipo: "corazon" | "nota" | "z" }> = ({ frame, tipo }) => (
  <g>
    {Array.from({ length: 6 }).map((_, i) => {
      const t = ((frame * 1.4 + i * 30) % 120) / 120;
      const x = 300 + ((i * 97) % 500) + Math.sin(t * 8 + i) * 30;
      const y = 1100 - t * 520;
      const o = Math.sin(t * Math.PI);
      return tipo === "corazon" ? (
        <path key={i} transform={`translate(${x} ${y}) scale(${0.8 + (i % 3) * 0.25})`} d="M0 18 C -40 -10 -24 -44 0 -26 C 24 -44 40 -10 0 18 Z" fill="#ff4d6d" opacity={o} />
      ) : tipo === "nota" ? (
        <g key={i} transform={`translate(${x} ${y})`} opacity={o}>
          <ellipse cx="0" cy="0" rx="18" ry="13" fill="#ffd27a" transform="rotate(-20)" />
          <rect x="14" y="-62" width="7" height="62" fill="#ffd27a" />
          <path d="M21 -62 q 24 10 20 34" stroke="#ffd27a" strokeWidth="7" fill="none" />
        </g>
      ) : (
        <text key={i} x={x} y={y} fontFamily={ANTON} fontSize={50 + (i % 3) * 16} fill="#bfe3ff" opacity={o}>
          Z
        </text>
      );
    })}
  </g>
);
const Amigos: React.FC<{ frame: number }> = ({ frame }) => (
  <g>
    <g transform="translate(-250 60) scale(0.9)">
      <Figura pose={{ ...POSES.pie, codoB: [440, 960], manoB: [400, 860] }} frame={frame} cara="sonrisa" />
    </g>
    <g transform="translate(400 60) scale(0.9)">
      <Figura pose={{ ...POSES.pie, codoA: [640, 960], manoA: [680, 860] }} frame={frame} cara="sonrisa" />
    </g>
  </g>
);

export const Objeto5: React.FC<{ tipo?: string; frame: number }> = ({ tipo, frame }) => {
  if (!tipo) return null;
  const sale = interpolate(frame, [4, 22], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const enMesa = (el: React.ReactNode, no = false) => (
    <g>
      <Mesa />
      <g opacity={no ? 1 - sale * 0.55 : 1}>{el}</g>
      {no ? <Tache x={860} y={1180} k={sale} /> : null}
    </g>
  );
  switch (tipo) {
    case "cigarros":
      return enMesa(<Cigarros frame={frame} />);
    case "cigarros-no":
      return enMesa(<Cigarros frame={frame} />, true);
    case "salero":
      return enMesa(<Salero x={850} y={1258} frame={frame} />);
    case "salero-echa":
      return enMesa(<Salero x={850} y={1150} frame={frame} echa />);
    case "salero-no":
      return enMesa(<Salero x={850} y={1258} frame={frame} />, true);
    case "huevos":
      return enMesa(<Huevos />);
    case "galletas":
      return enMesa(<Galletas />);
    case "frutero":
      return enMesa(<Frutero />);
    case "pantalla":
      return enMesa(<Pantalla frame={frame} />);
    case "pantalla-roja":
      return enMesa(<Pantalla frame={frame} roja />);
    case "desorden":
      return <Desorden frame={frame} />;
    case "orden":
      return <Orden />;
    case "queja":
      return <Burbuja frame={frame} texto="#@%!" color="#ff3b5c" />;
    case "queja-no":
      return (
        <g>
          <Burbuja frame={frame} texto="#@%!" color="#ff3b5c" />
          <Tache x={760} y={840} k={sale} />
        </g>
      );
    case "idea":
      return <Burbuja frame={frame} texto="¡IDEA!" color="#f5b400" />;
    case "corazones":
      return <Flotan frame={frame} tipo="corazon" />;
    case "notas":
      return <Flotan frame={frame} tipo="nota" />;
    case "zzz":
      return <Flotan frame={frame} tipo="z" />;
    case "amigos":
      return <Amigos frame={frame} />;
    default:
      return <Objeto6 tipo={tipo} frame={frame} />;
  }
};

// Lo que la figura lleva en las manos (se dibuja encima, siguiendo la pose)
export const Accesorio: React.FC<{ tipo?: string; pose: Pose; frame: number }> = ({ tipo, pose, frame }) => {
  if (!tipo) return null;
  const mancuerna = (x: number, y: number) => (
    <g transform={`translate(${x} ${y})`}>
      <rect x="-46" y="-9" width="92" height="18" rx="6" fill="#8a9098" />
      <rect x="-60" y="-28" width="26" height="56" rx="6" fill="#2b2e34" />
      <rect x="34" y="-28" width="26" height="56" rx="6" fill="#2b2e34" />
    </g>
  );
  switch (tipo) {
    case "mancuernas":
      return (
        <g>
          {mancuerna(pose.manoA[0], pose.manoA[1])}
          {mancuerna(pose.manoB[0], pose.manoB[1])}
        </g>
      );
    case "telefono":
      return <rect x={pose.manoA[0] - 16} y={pose.manoA[1] - 40} width="32" height="72" rx="8" fill="#14161c" stroke="#7fd0ff" strokeWidth="4" transform={`rotate(-15 ${pose.manoA[0]} ${pose.manoA[1]})`} />;
    case "cigarro":
      return (
        <g>
          <line x1={pose.manoA[0]} y1={pose.manoA[1]} x2={pose.manoA[0] + 44} y2={pose.manoA[1] - 10} stroke="#f2efe8" strokeWidth="9" strokeLinecap="round" />
          <circle cx={pose.manoA[0] + 46} cy={pose.manoA[1] - 10} r="5" fill="#ff6a2a" />
          <Humo x={pose.manoA[0] + 46} y={pose.manoA[1] - 16} frame={frame} />
        </g>
      );
    case "guitarra":
      return (
        <g transform="translate(600 1262) rotate(-24)">
          <rect x="-250" y="-14" width="240" height="28" rx="6" fill="#5a3418" />
          {[-8, 0, 8].map((d) => <line key={d} x1="-250" y1={d} x2="60" y2={d} stroke="#e8e8e8" strokeWidth="2" />)}
          <rect x="-282" y="-20" width="40" height="40" rx="8" fill="#3a2010" />
          <path d="M-20 -70 Q 40 -90 70 -50 Q 120 -60 130 0 Q 120 60 70 50 Q 40 90 -20 70 Q -40 0 -20 -70 Z" fill="#d9822b" stroke="#6a3410" strokeWidth="6" />
          <circle cx="30" cy="0" r="22" fill="#2a1408" />
          {[-8, 0, 8].map((d) => <line key={d} x1="-20" y1={d} x2="90" y2={d} stroke="#e8e8e8" strokeWidth="2" />)}
        </g>
      );
    default:
      return <Accesorio6 tipo={tipo} pose={pose} frame={frame} />;
  }
};

// Ojo enorme: rojo e irritado ("mal") o limpio y brillante ("bien")
export const Ojo: React.FC<{ frame: number; modo: string; etiqueta: string }> = ({ frame, modo, etiqueta }) => {
  const mal = modo === "mal";
  const parpadeo = mal && frame % 40 > 34 ? 0.15 : 1;
  const mira = Math.sin(frame / 12) * 26;
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
      <defs>
        <radialGradient id="fondoOjo" cx="50%" cy="48%" r="70%">
          <stop offset="0%" stopColor={mal ? "#3a0d14" : "#0d2a3a"} />
          <stop offset="100%" stopColor="#07080b" />
        </radialGradient>
      </defs>
      <rect width="1080" height="1920" fill="url(#fondoOjo)" />
      <g transform={`translate(540 940) scale(1 ${parpadeo})`}>
        <path d="M-420 0 Q 0 -330 420 0 Q 0 330 -420 0 Z" fill={mal ? "#ffd9d6" : "#ffffff"} stroke="#1b1d22" strokeWidth="14" />
        {mal
          ? Array.from({ length: 12 }).map((_, i) => {
              const a = (i / 12) * Math.PI * 2;
              const r0 = 380;
              return <path key={i} d={`M${Math.cos(a) * r0} ${Math.sin(a) * r0 * 0.55} q ${-Math.cos(a) * 60 + 20} ${-Math.sin(a) * 40} ${-Math.cos(a) * 150} ${-Math.sin(a) * 80}`} stroke="#e0263a" strokeWidth="6" fill="none" opacity={0.6 + 0.3 * Math.sin(frame / 5 + i)} />;
            })
          : null}
        <circle cx={mira} cy="0" r="150" fill={mal ? "#7a4a2a" : "#2e8fd8"} />
        <circle cx={mira} cy="0" r="66" fill="#0b0b0d" />
        <circle cx={mira + 44} cy="-46" r="26" fill="#fff" opacity={mal ? 0.4 : 0.95} />
        {!mal ? <circle cx={mira - 50} cy="40" r="10" fill="#fff" opacity="0.8" /> : null}
      </g>
      {!mal
        ? Array.from({ length: 8 }).map((_, i) => {
            const a = (i / 8) * Math.PI * 2 + frame / 30;
            return <circle key={i} cx={540 + Math.cos(a) * 500} cy={940 + Math.sin(a) * 360} r={6 + (i % 3) * 3} fill="#bff3ff" opacity={0.5 + 0.5 * Math.sin(frame / 6 + i)} />;
          })
        : null}
      <text x="540" y="1380" textAnchor="middle" fontFamily={ANTON} fontSize="64" fill={mal ? "#ff5a6e" : "#7fe3ff"}>
        {mal ? "OJOS IRRITADOS" : "OJOS DESCANSADOS"}
      </text>
      <Etiqueta texto={etiqueta} />
    </svg>
  );
};
