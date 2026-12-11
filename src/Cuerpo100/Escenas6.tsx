// Objetos de la serie de marzo (100 Días Después).
// Coordenadas de la sala: suelo y = 1500, mesa a la derecha (x 700-1000, tablero en y 1260).
import { interpolate } from "remotion";
import { Cara, Figura, Pose, POSES } from "./Figura";

const Mesa = () => (
  <g>
    <rect x="700" y="1260" width="300" height="20" rx="6" fill="#5a4636" />
    <rect x="720" y="1280" width="18" height="220" fill="#4a382b" />
    <rect x="962" y="1280" width="18" height="220" fill="#4a382b" />
  </g>
);
const Tache: React.FC<{ x: number; y: number; k: number }> = ({ x, y, k }) => (
  <path d={`M${x - 70} ${y - 70} L${x + 70} ${y + 70} M${x + 70} ${y - 70} L${x - 70} ${y + 70}`} stroke="#ff2d55" strokeWidth="18" strokeLinecap="round" opacity={k} />
);
const Vapor: React.FC<{ x: number; y: number; frame: number; color?: string; n?: number; alto?: number }> = ({ x, y, frame, color = "#e8eef5", n = 3, alto = 150 }) => (
  <g>
    {Array.from({ length: n }).map((_, i) => {
      const t = ((frame * 1.3 + i * 20) % 60) / 60;
      return <circle key={i} cx={x + (i - 1) * 22 + Math.sin(t * 6 + i) * 14} cy={y - t * alto} r={9 + t * 22} fill={color} opacity={(1 - t) * 0.5} />;
    })}
  </g>
);

const Te: React.FC<{ frame: number }> = ({ frame }) => (
  <g transform="translate(870 1258)">
    <Vapor x={0} y={-120} frame={frame} />
    <path d="M-60 -120 L-52 -8 Q0 8 52 -8 L60 -120 Z" fill="#f4f1ea" stroke="#8a9098" strokeWidth="6" />
    <ellipse cx="0" cy="-118" rx="58" ry="12" fill="#9ccf5a" />
    <path d="M60 -96 q 40 4 36 40 q -4 30 -40 30" stroke="#8a9098" strokeWidth="12" fill="none" />
    <line x1="20" y1="-118" x2="44" y2="-180" stroke="#cfc6b0" strokeWidth="3" />
    <rect x="34" y="-212" width="34" height="34" rx="4" fill="#3fae49" stroke="#1f6a28" strokeWidth="3" />
  </g>
);
const Azucar: React.FC<{ x: number }> = ({ x }) => (
  <g transform={`translate(${x} 1258)`}>
    <path d="M-44 -70 L-38 -4 Q0 6 38 -4 L44 -70 Z" fill="#eaf3ff" stroke="#6b7480" strokeWidth="5" />
    <ellipse cx="0" cy="-72" rx="48" ry="12" fill="#c9d6e6" stroke="#6b7480" strokeWidth="5" />
    {[-20, 0, 20].map((d) => <rect key={d} x={d - 9} y={-98} width="18" height="18" fill="#fff" stroke="#b8c4d2" strokeWidth="2" />)}
  </g>
);
const Ajedrez: React.FC<{ frame: number; cae?: boolean }> = ({ frame, cae }) => {
  const g = cae ? interpolate(frame, [6, 16], [0, 90], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 0;
  const pieza = (x: number, h: number, c: string, rey = false) => (
    <g key={x} transform={rey ? `rotate(${g} ${x + 16} 1240)` : ""}>
      <rect x={x} y={1240 - h} width="22" height={h} rx="8" fill={c} stroke="#222" strokeWidth="3" />
      <circle cx={x + 11} cy={1236 - h} r="13" fill={c} stroke="#222" strokeWidth="3" />
      {rey ? <path d={`M${x + 11} ${1222 - h} v-26 M${x - 1} ${1210 - h} h24`} stroke="#222" strokeWidth="6" /> : null}
    </g>
  );
  return (
    <g>
      <rect x="730" y="1238" width="250" height="22" fill="#ead2a8" stroke="#5a3a1a" strokeWidth="5" />
      {Array.from({ length: 8 }).map((_, i) => (i % 2 ? <rect key={i} x={730 + i * 31.25} y="1238" width="31.25" height="22" fill="#8a5a2a" /> : null))}
      {pieza(746, 60, "#f4f1ea")}
      {pieza(790, 92, "#f4f1ea", true)}
      {pieza(876, 70, "#2b2e34")}
      {pieza(926, 96, "#2b2e34")}
    </g>
  );
};
const Estufa: React.FC<{ frame: number; quema?: boolean }> = ({ frame, quema }) => (
  <g>
    <rect x="710" y="1270" width="290" height="230" fill="#dfe4ea" stroke="#6b7480" strokeWidth="6" />
    <rect x="740" y="1330" width="230" height="130" rx="10" fill="#2b2e34" />
    {[790, 920].map((x) => <circle key={x} cx={x} cy="1296" r="12" fill="#6b7480" />)}
    <rect x="700" y="1256" width="310" height="18" rx="6" fill="#9aa3ad" />
    {Array.from({ length: 5 }).map((_, i) => (
      <path key={i} d={`M${810 + i * 22} 1256 q -8 -${18 + (i % 2) * 10 + Math.sin(frame / 2 + i) * 6} 0 -${28 + (i % 2) * 14}`} fill={quema ? "#ff5a1f" : "#4aa8ff"} opacity="0.85" />
    ))}
    <path d="M770 1230 L780 1170 Q860 1150 940 1170 L950 1230 Z" fill="#6b7480" stroke="#2b2e34" strokeWidth="6" />
    <rect x="760" y="1160" width="200" height="16" rx="8" fill="#3a3d44" />
    <rect x="950" y="1180" width="80" height="12" rx="6" fill="#2b2e34" />
    {quema ? <Vapor x={860} y={1150} frame={frame} color="#2b2b2b" n={5} alto={320} /> : <Vapor x={860} y={1150} frame={frame} />}
  </g>
);
const Nueces: React.FC = () => (
  <g transform="translate(860 1258)">
    <rect x="-70" y="-190" width="140" height="190" rx="22" fill="#cfe9ff" opacity="0.5" stroke="#8aa4bd" strokeWidth="6" />
    <rect x="-76" y="-214" width="152" height="34" rx="8" fill="#c0392b" stroke="#5a0f0f" strokeWidth="5" />
    {[[-36, -30], [0, -26], [36, -32], [-20, -66], [20, -64], [-40, -100], [4, -102], [40, -96], [-14, -136], [26, -134]].map(([a, b], i) => (
      <g key={i}>
        <ellipse cx={a} cy={b} rx="22" ry="17" fill="#b8793a" stroke="#6a3f15" strokeWidth="3" />
        <path d={`M${a - 14} ${b} q 7 -8 14 0 q 7 8 14 0`} stroke="#6a3f15" strokeWidth="3" fill="none" />
      </g>
    ))}
  </g>
);
const Avena: React.FC<{ frame: number }> = ({ frame }) => (
  <g transform="translate(860 1258)">
    <Vapor x={0} y={-70} frame={frame} />
    <ellipse cx="0" cy="-58" rx="104" ry="22" fill="#e9d6a8" />
    {[[-50, -62], [-10, -56], [30, -64], [60, -56], [-30, -52]].map(([a, b], i) => <ellipse key={i} cx={a} cy={b} rx="10" ry="5" fill="#c9a96a" />)}
    <circle cx="-20" cy="-66" r="9" fill="#8e44ad" />
    <circle cx="10" cy="-70" r="9" fill="#3f51b5" />
    <path d="M30 -66 q 10 -12 24 -4 q -10 12 -24 4" fill="#ffd93b" />
    <path d="M-110 -60 Q0 30 110 -60 Z" fill="#f4f1ea" stroke="#8a9098" strokeWidth="6" />
    <line x1="50" y1="-60" x2="120" y2="-150" stroke="#9aa3ad" strokeWidth="10" strokeLinecap="round" />
  </g>
);
const Dibujo: React.FC<{ frame: number; feo?: boolean }> = ({ frame, feo }) => {
  const k = interpolate(frame, [0, 40], [0.2, 1], { extrapolateRight: "clamp" });
  return (
    <g>
      <rect x="740" y="1228" width="220" height="32" fill="#fff" stroke="#c8ccd2" strokeWidth="3" transform="skewX(-30) translate(720 0)" />
      <g transform="translate(830 1000)">
        <rect x="-110" y="-130" width="220" height="260" fill="#fffdf6" stroke="#5a4636" strokeWidth="8" />
        {feo ? (
          <path d="M-70 -60 l 40 60 l -30 30 l 80 -40 l -20 70 l 60 -90" stroke="#2b2e34" strokeWidth="6" fill="none" strokeDasharray="400" strokeDashoffset={400 * (1 - k)} />
        ) : (
          <g strokeDasharray="600" strokeDashoffset={600 * (1 - k)} fill="none" strokeWidth="6">
            <circle cx="50" cy="-70" r="28" stroke="#f5b400" />
            <path d="M-70 60 v-60 l 50 -40 l 50 40 v60 z" stroke="#2b2e34" />
            <path d="M-90 90 q 90 -30 180 0" stroke="#3fae49" />
          </g>
        )}
      </g>
      <rect x="914" y="1150" width="10" height="110" fill="#5a4636" />
      <rect x="736" y="1150" width="10" height="110" fill="#5a4636" />
    </g>
  );
};
const Arrugadas: React.FC<{ frame: number }> = ({ frame }) => (
  <g>
    {[[300, 1470], [380, 1480], [460, 1474]].map(([x, y], i) => {
      const s = interpolate(frame, [i * 5, i * 5 + 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
      return (
        <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
          <circle r="28" fill="#f4f1ea" stroke="#9aa3ad" strokeWidth="4" />
          <path d="M-18 -6 l 12 8 l 10 -14 l 14 10 M-12 14 l 16 -6" stroke="#9aa3ad" strokeWidth="3" fill="none" />
        </g>
      );
    })}
  </g>
);
const Espejo: React.FC<{ frame: number }> = ({ frame }) => (
  <g>
    <rect x="740" y="640" width="200" height="300" rx="100" fill="#cfe9ff" stroke="#9a7a4a" strokeWidth="14" />
    <path d={`M${780 + (frame % 60)} 700 l 40 -30 M${790 + (frame % 60)} 740 l 60 -50`} stroke="#fff" strokeWidth="10" opacity="0.6" />
    <rect x="720" y="1060" width="240" height="22" rx="8" fill="#eef2f7" stroke="#9aa3ad" strokeWidth="5" />
  </g>
);
const Diente: React.FC<{ frame: number; sangra?: boolean }> = ({ frame, sangra }) => (
  <g transform={`translate(800 900) scale(${0.8 + Math.sin(frame / 6) * 0.02})`}>
    <path d="M-120 -40 Q-130 -110 -60 -110 Q0 -90 60 -110 Q130 -110 120 -40 Q110 20 90 120 Q80 160 60 140 Q40 60 0 60 Q-40 60 -60 140 Q-80 160 -90 120 Q-110 20 -120 -40 Z" fill="#fffdf6" stroke="#b8c4d2" strokeWidth="8" />
    <path d="M-140 -10 Q0 40 140 -10 L140 30 Q0 70 -140 30 Z" fill={sangra ? "#e0475b" : "#ff9eb0"} />
    {sangra
      ? [-70, 10, 80].map((x, i) => <ellipse key={x} cx={x} cy={50 + ((frame * 3 + i * 20) % 90)} rx="9" ry="14" fill="#c0392b" />)
      : [0, 1, 2].map((i) => (
          <path key={i} transform={`translate(${-90 + i * 90} ${-140 - i * 20}) scale(${0.6 + 0.4 * Math.abs(Math.sin(frame / 5 + i))})`} d="M0 -26 L7 -7 L26 0 L7 7 L0 26 L-7 7 L-26 0 L-7 -7 Z" fill="#fff6a8" />
        ))}
  </g>
);
const Aro = () => (
  <g>
    <rect x="880" y="720" width="22" height="780" fill="#55585e" />
    <rect x="740" y="600" width="180" height="140" fill="#f4f1ea" stroke="#3a3d44" strokeWidth="8" />
    <rect x="790" y="660" width="70" height="56" fill="none" stroke="#ff5a1f" strokeWidth="6" />
  </g>
);
const Pelota: React.FC<{ x: number; y: number; r?: number; rot?: number }> = ({ x, y, r = 34, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <circle r={r} fill="#f07f1f" stroke="#5a2a0a" strokeWidth="4" />
    <path d={`M${-r} 0 H${r} M0 ${-r} V${r} M${-r * 0.7} ${-r * 0.7} Q0 0 ${-r * 0.7} ${r * 0.7} M${r * 0.7} ${-r * 0.7} Q0 0 ${r * 0.7} ${r * 0.7}`} stroke="#5a2a0a" strokeWidth="3" fill="none" />
  </g>
);
const Canasta: React.FC<{ frame: number; modo: "entra" | "falla" | "quieta" }> = ({ frame, modo }) => {
  const t = (frame % 40) / 40;
  const bx = 690 + (780 - 690) * Math.min(1, t * 1.3);
  const by = modo === "entra" ? 690 + 90 * Math.min(1, t * 1.3) - Math.sin(Math.min(1, t * 1.3) * Math.PI) * 260 + (t > 0.77 ? (t - 0.77) * 1400 : 0) : 690 + 90 * Math.min(1, t * 1.3) - Math.sin(Math.min(1, t * 1.3) * Math.PI) * 260;
  const rebota = modo === "falla" && t > 0.77;
  const rx = rebota ? 780 - (t - 0.77) * 1600 : bx;
  const ry = rebota ? 720 - Math.sin((t - 0.77) * 9) * 160 : by;
  return (
    <g>
      <Aro />
      {modo !== "quieta" ? <Pelota x={rx} y={ry} rot={frame * 12} /> : null}
      <ellipse cx="780" cy="780" rx="66" ry="14" fill="none" stroke="#ff5a1f" strokeWidth="9" />
      <path d="M718 784 L740 860 L820 860 L842 784 M740 860 L770 786 M820 860 L790 786" stroke="#f4f1ea" strokeWidth="4" fill="none" />
      {modo === "entra" && t > 0.77 && t < 0.95 ? <circle cx="780" cy="780" r={60 + (t - 0.77) * 300} fill="none" stroke="#ffd25a" strokeWidth="6" opacity={1 - (t - 0.77) * 5} /> : null}
    </g>
  );
};
const PelotaLejos: React.FC<{ frame: number }> = ({ frame }) => {
  const x = 700 - (frame * 14) % 700;
  const y = 1466 - Math.abs(Math.sin(frame * 0.25)) * 180;
  return <Pelota x={x} y={y} rot={-frame * 14} />;
};
const Gente: React.FC<{ frame: number; cara: Cara }> = ({ frame, cara }) => (
  <g>
    <g transform="translate(-250 60) scale(0.9)">
      <Figura pose={POSES.pie} frame={frame} cara={cara} />
    </g>
    <g transform="translate(400 60) scale(0.9)">
      <Figura pose={POSES.pie} frame={frame} cara={cara} />
    </g>
  </g>
);
const Autobus: React.FC<{ frame: number }> = ({ frame }) => {
  const x = 640 + Math.sin(frame / 10) * 4;
  return (
    <g transform={`translate(${x} 260) scale(0.8)`}>
      <rect x="0" y="1090" width="420" height="340" rx="30" fill="#ffc93c" stroke="#7a5a0a" strokeWidth="8" />
      {[30, 130, 230].map((d) => <rect key={d} x={d} y="1130" width="80" height="110" rx="10" fill="#8fd8ff" stroke="#7a5a0a" strokeWidth="5" />)}
      <rect x="330" y="1130" width="70" height="250" rx="8" fill="#7a5a0a" opacity="0.35" />
      {[80, 320].map((d) => <circle key={d} cx={d} cy="1440" r="52" fill="#2b2e34" stroke="#55585e" strokeWidth="10" />)}
    </g>
  );
};

export const Objeto6: React.FC<{ tipo?: string; frame: number }> = ({ tipo, frame }) => {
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
    case "te":
      return enMesa(<Te frame={frame} />);
    case "te-azucar":
      return enMesa(<g><Te frame={frame} /><Azucar x={750} /></g>);
    case "azucar-no":
      return enMesa(<Azucar x={860} />, true);
    case "ajedrez":
      return enMesa(<Ajedrez frame={frame} />);
    case "ajedrez-cae":
      return enMesa(<Ajedrez frame={frame} cae />);
    case "estufa":
      return <Estufa frame={frame} />;
    case "estufa-humo":
      return <Estufa frame={frame} quema />;
    case "nueces":
      return enMesa(<Nueces />);
    case "avena":
      return enMesa(<Avena frame={frame} />);
    case "dibujo":
      return enMesa(<Dibujo frame={frame} />);
    case "dibujo-feo":
      return enMesa(<Dibujo frame={frame} feo />);
    case "arrugadas":
      return <Arrugadas frame={frame} />;
    case "espejo":
      return <Espejo frame={frame} />;
    case "diente":
      return <Diente frame={frame} />;
    case "diente-sangra":
      return <Diente frame={frame} sangra />;
    case "canasta":
      return <Canasta frame={frame} modo="quieta" />;
    case "canasta-entra":
      return <Canasta frame={frame} modo="entra" />;
    case "canasta-falla":
      return <Canasta frame={frame} modo="falla" />;
    case "pelota-lejos":
      return <PelotaLejos frame={frame} />;
    case "gente-seria":
      return <Gente frame={frame} cara="serio" />;
    case "gente-sonrie":
      return <Gente frame={frame} cara="sonrisa" />;
    case "tache":
      return <Tache x={860} y={1180} k={sale} />;
    case "autobus":
      return <Autobus frame={frame} />;
    default:
      return null;
  }
};

// Lo que la figura lleva en las manos (serie de marzo)
export const Accesorio6: React.FC<{ tipo?: string; pose: Pose; frame: number }> = ({ tipo, pose, frame }) => {
  const [ax, ay] = pose.manoA;
  const [bx, by] = pose.manoB;
  switch (tipo) {
    case "microfono":
      return (
        <g transform={`rotate(-30 ${ax} ${ay})`}>
          <rect x={ax - 9} y={ay - 10} width="18" height="70" rx="8" fill="#2b2e34" />
          <circle cx={ax} cy={ay - 22} r="20" fill="#9aa3ad" stroke="#2b2e34" strokeWidth="4" />
        </g>
      );
    case "hilo":
      return <line x1={ax} y1={ay} x2={bx} y2={by} stroke="#f4f1ea" strokeWidth="4" />;
    case "pelota":
      return <Pelota x={(ax + bx) / 2 + 6} y={Math.min(ay, by) - 30} rot={frame * 4} />;
    case "lapiz":
      return <line x1={ax} y1={ay} x2={ax - 20} y2={ay - 56} stroke="#f5b400" strokeWidth="10" strokeLinecap="round" />;
    default:
      return null;
  }
};
