// Objetos de la sala para los 20 hábitos de enero (100 Días Después).
// Mismas coordenadas que Objeto3: suelo en y = 1500, mesa a la derecha (x 700-1000, tablero en y 1260).
import { interpolate } from "remotion";
import { ANTON } from "./Escenas";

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

const Taza: React.FC<{ x: number; y: number; frame: number }> = ({ x, y, frame }) => (
  <g transform={`translate(${x} ${y})`}>
    {[0, 1, 2].map((i) => (
      <path key={i} d={`M${-24 + i * 24} -120 q -14 -30 0 -60 q 14 -30 0 -60`} stroke="#e8e8e8" strokeWidth="7" fill="none" strokeLinecap="round" opacity={0.25 + 0.35 * Math.abs(Math.sin(frame / 8 + i))} transform={`translate(0 ${-((frame * 1.5 + i * 20) % 30)})`} />
    ))}
    <path d="M-56 -110 L56 -110 L46 0 L-46 0 Z" fill="#f4f1ea" stroke="#3a2a1a" strokeWidth="6" />
    <path d="M56 -90 Q96 -86 92 -54 Q88 -26 50 -26" stroke="#f4f1ea" strokeWidth="14" fill="none" />
    <ellipse cx="0" cy="-106" rx="50" ry="9" fill="#5a3418" />
    <rect x="-46" y="-70" width="92" height="22" fill="#c0392b" opacity="0.9" />
  </g>
);
const Pan: React.FC<{ x: number; y: number; dulce?: boolean }> = ({ x, y, dulce }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M-110 0 Q-120 -90 -40 -96 Q0 -120 40 -96 Q120 -90 110 0 Z" fill={dulce ? "#e7a75a" : "#e9c78a"} stroke="#6a3f15" strokeWidth="6" />
    {dulce
      ? [-60, -20, 20, 60].map((d) => <path key={d} d={`M${d - 26} ${-70 + Math.abs(d) * 0.3} q 26 -20 52 0`} stroke="#fff4dd" strokeWidth="10" fill="none" strokeLinecap="round" />)
      : [-50, 0, 50].map((d) => <path key={d} d={`M${d - 14} -86 L${d + 14} -50`} stroke="#b9853f" strokeWidth="8" strokeLinecap="round" />)}
  </g>
);
const Plato: React.FC<{ x: number; y: number; verde?: boolean }> = ({ x, y, verde = true }) => (
  <g transform={`translate(${x} ${y})`}>
    {verde ? (
      <>
        {[[-50, -30, 34], [-10, -46, 40], [36, -34, 34], [10, -24, 30]].map(([a, b, r], i) => <circle key={i} cx={a} cy={b} r={r} fill={["#3fae49", "#5cc94f", "#2f8f3a", "#7ad35a"][i]} />)}
        <circle cx="-30" cy="-50" r="14" fill="#e74c3c" />
        <circle cx="40" cy="-56" r="12" fill="#e74c3c" />
        <rect x="-6" y="-70" width="34" height="12" rx="6" fill="#ff9f43" transform="rotate(-20)" />
      </>
    ) : (
      [-36, -18, 0, 18, 36].map((d) => <rect key={d} x={d - 6} y={-80 + Math.abs(d) * 0.4} width="12" height="66" rx="4" fill="#ffd25a" stroke="#c8961f" strokeWidth="3" transform={`rotate(${d / 3} ${d} -20)`} />)
    )}
    <ellipse cx="0" cy="-6" rx="110" ry="20" fill="#f7f7f7" stroke="#9aa3ad" strokeWidth="5" />
  </g>
);
const Chocolate: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y}) rotate(-8)`}>
    <rect x="-90" y="-60" width="180" height="60" rx="6" fill="#5a2e14" stroke="#2a1206" strokeWidth="6" />
    {[-60, -20, 20, 60].map((d) => <rect key={d} x={d - 16} y="-52" width="32" height="20" rx="3" fill="#6e3a1a" />)}
    {[-60, -20, 20, 60].map((d) => <rect key={d} x={d - 16} y="-28" width="32" height="20" rx="3" fill="#6e3a1a" />)}
    <path d="M10 -62 L90 -62 L90 2 L10 2 Z" fill="#c0392b" stroke="#5a0f0f" strokeWidth="6" />
    <text x="50" y="-18" textAnchor="middle" fontFamily={ANTON} fontSize="30" fill="#ffd27a">
      CHOCO
    </text>
  </g>
);
const Alcancia: React.FC<{ x: number; y: number; frame: number; cae?: boolean }> = ({ x, y, frame, cae = true }) => {
  const c = (frame * 7) % 90;
  return (
    <g transform={`translate(${x} ${y})`}>
      {cae ? (
        <g opacity={c < 70 ? 1 : 0}>
          <ellipse cx="0" cy={-260 + c * 1.6} rx="26" ry="26" fill="#ffd25a" stroke="#a8760f" strokeWidth="5" />
          <text x="0" y={-250 + c * 1.6} textAnchor="middle" fontFamily={ANTON} fontSize="30" fill="#a8760f">
            $
          </text>
        </g>
      ) : null}
      <ellipse cx="0" cy="-70" rx="110" ry="74" fill="#ff8fb1" stroke="#7a2a44" strokeWidth="6" />
      <ellipse cx="104" cy="-74" rx="24" ry="20" fill="#ff9fbd" stroke="#7a2a44" strokeWidth="5" />
      <circle cx="98" cy="-76" r="4" fill="#7a2a44" />
      <circle cx="112" cy="-76" r="4" fill="#7a2a44" />
      <circle cx="60" cy="-96" r="7" fill="#2a0b14" />
      <path d="M30 -136 L54 -168 L70 -130" fill="#ff8fb1" stroke="#7a2a44" strokeWidth="5" />
      <rect x="-30" y="-150" width="60" height="10" rx="5" fill="#7a2a44" />
      {[-60, 40].map((d) => <rect key={d} x={d} y="-14" width="26" height="22" rx="6" fill="#ff8fb1" stroke="#7a2a44" strokeWidth="5" />)}
    </g>
  );
};
const Cartera: React.FC<{ x: number; y: number; frame: number }> = ({ x, y, frame }) => (
  <g transform={`translate(${x} ${y})`}>
    {[0, 1, 2].map((i) => {
      const t = ((frame * 3 + i * 30) % 90) / 90;
      return (
        <g key={i} transform={`translate(${-40 + i * 40 + t * 60} ${-90 - t * 260}) rotate(${-20 + i * 20 + t * 60})`} opacity={1 - t}>
          <rect x="-50" y="-26" width="100" height="52" rx="6" fill="#6fcf73" stroke="#2a6a2c" strokeWidth="5" />
          <text x="0" y="12" textAnchor="middle" fontFamily={ANTON} fontSize="34" fill="#2a6a2c">
            $
          </text>
        </g>
      );
    })}
    <rect x="-90" y="-80" width="180" height="80" rx="14" fill="#7a4a2a" stroke="#3a1f0f" strokeWidth="6" />
    <rect x="20" y="-56" width="70" height="34" rx="8" fill="#5a3418" />
  </g>
);
const Cuaderno: React.FC<{ x: number; y: number; frame: number; lineas: number }> = ({ x, y, frame, lineas }) => (
  <g transform={`translate(${x} ${y}) rotate(-10)`}>
    <rect x="-100" y="-20" width="200" height="96" rx="6" fill="#fbf7ec" stroke="#3a2a1a" strokeWidth="5" />
    <line x1="0" y1="-20" x2="0" y2="76" stroke="#3a2a1a" strokeWidth="4" />
    {Array.from({ length: lineas }).map((_, i) => {
      const lado = i < 4 ? -1 : 1;
      const j = i % 4;
      const largo = i === lineas - 1 ? Math.min(70, (frame * 3) % 90) : 70;
      return <line key={i} x1={lado < 0 ? -86 : 14} y1={2 + j * 18} x2={(lado < 0 ? -86 : 14) + largo} y2={2 + j * 18} stroke="#2a4a9a" strokeWidth="4" strokeLinecap="round" />;
    })}
    <g transform={`translate(${30 + Math.sin(frame / 3) * 20} ${-10}) rotate(35)`}>
      <rect x="-6" y="-80" width="12" height="80" rx="4" fill="#ffd25a" stroke="#6a4a10" strokeWidth="3" />
      <path d="M-6 0 L0 14 L6 0 Z" fill="#3a2a1a" />
    </g>
  </g>
);

// ---------- objetos de la sala ----------
export const Objeto4: React.FC<{ tipo?: string; frame: number }> = ({ tipo, frame }) => {
  if (!tipo) return null;
  const sale = interpolate(frame, [4, 22], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const enMesa = (el: React.ReactNode, no = false) => (
    <g>
      <Mesa />
      <g opacity={no ? 1 - sale * 0.55 : 1}>{el}</g>
      {no ? <Tache x={850} y={1170} k={sale} /> : null}
    </g>
  );
  switch (tipo) {
    case "taza":
      return enMesa(<Taza x={850} y={1258} frame={frame} />);
    case "taza-no":
      return enMesa(<Taza x={850} y={1258} frame={frame} />, true);
    case "pan":
      return enMesa(<Pan x={850} y={1258} />);
    case "pan-dulce":
      return enMesa(<Pan x={850} y={1258} dulce />);
    case "pan-no":
      return enMesa(<Pan x={850} y={1258} />, true);
    case "ensalada":
      return enMesa(<Plato x={850} y={1258} />);
    case "papas":
      return enMesa(<Plato x={850} y={1258} verde={false} />);
    case "ensalada-cel":
      return enMesa(
        <g>
          <Plato x={820} y={1258} />
          <g transform="translate(950 1250) rotate(-80)">
            <rect x="-30" y="-56" width="60" height="112" rx="10" fill="#14161c" />
            <rect x="-24" y="-46" width="48" height="92" rx="5" fill="#7fd0ff" opacity={0.6 + 0.4 * Math.abs(Math.sin(frame / 4))} />
          </g>
        </g>,
      );
    case "chocolate":
      return enMesa(<Chocolate x={850} y={1258} />);
    case "chocolate-no":
      return enMesa(<Chocolate x={850} y={1258} />, true);
    case "alcancia":
      return enMesa(<Alcancia x={850} y={1258} frame={frame} />);
    case "alcancia-quieta":
      return enMesa(<Alcancia x={850} y={1258} frame={frame} cae={false} />);
    case "cartera":
      return enMesa(<Cartera x={850} y={1258} frame={frame} />);
    case "cuaderno":
      return <Cuaderno x={660} y={1110} frame={frame} lineas={Math.min(8, 2 + Math.floor(frame / 8))} />;
    case "cuaderno-blanco":
      return <Cuaderno x={660} y={1110} frame={frame} lineas={0} />;
    case "sol":
    case "sol-frio": {
      const frio = tipo === "sol-frio";
      return (
        <g>
          <circle cx="820" cy="560" r={190} fill={frio ? "#cfe6ff" : "#ffd27a"} opacity={frio ? 0.12 : 0.22} />
          <g transform={`translate(820 560) rotate(${frame * 0.8})`}>
            {Array.from({ length: 12 }).map((_, i) => (
              <rect key={i} x="-8" y="-150" width="16" height="44" rx="8" fill={frio ? "#dfe8f0" : "#ffc93c"} transform={`rotate(${i * 30})`} />
            ))}
          </g>
          <circle cx="820" cy="560" r="86" fill={frio ? "#eef3f8" : "#ffcf3f"} stroke={frio ? "#9fb3c8" : "#f39c12"} strokeWidth="8" />
          {frio
            ? Array.from({ length: 6 }).map((_, i) => {
                const x = 200 + (i % 3) * 300 + Math.sin(frame / 5 + i) * 10, y = 760 + Math.floor(i / 3) * 400 + ((frame * 3) % 60);
                return <path key={i} d={`M${x - 22} ${y} L${x + 22} ${y} M${x - 11} ${y - 19} L${x + 11} ${y + 19} M${x + 11} ${y - 19} L${x - 11} ${y + 19}`} stroke="#bfefff" strokeWidth="6" strokeLinecap="round" opacity="0.7" />;
              })
            : [0, 1, 2, 3].map((i) => <path key={i} d={`M${760 - i * 120} ${700 + i * 60} L${420 - i * 120} ${1500}`} stroke="#ffd27a" strokeWidth="60" opacity={0.05 + 0.03 * Math.sin(frame / 6 + i)} />)}
        </g>
      );
    }
    case "silla":
      return (
        <g>
          <rect x="380" y="1040" width="24" height="460" rx="8" fill="#6a4a32" />
          <rect x="380" y="1340" width="260" height="26" rx="8" fill="#7d5a3e" />
          <rect x="610" y="1366" width="22" height="134" fill="#6a4a32" />
          <rect x="380" y="1080" width="24" height="200" rx="8" fill="#7d5a3e" />
        </g>
      );
    case "pared":
      return (
        <g>
          <rect x="300" y="640" width="118" height="860" fill="#4b4f57" stroke="#2c2f35" strokeWidth="6" />
          {Array.from({ length: 8 }).map((_, i) => <line key={i} x1="300" y1={740 + i * 100} x2="418" y2={740 + i * 100} stroke="#3a3d44" strokeWidth="4" />)}
        </g>
      );
    case "refri":
      return (
        <g>
          <rect x="720" y="860" width="230" height="640" rx="18" fill="#dfe6ee" stroke="#7a8794" strokeWidth="6" />
          <line x1="720" y1="1080" x2="950" y2="1080" stroke="#7a8794" strokeWidth="6" />
          <rect x="740" y="1100" width="190" height="380" fill="#fff8d8" opacity={0.85} />
          <circle cx="835" cy="1290" r="220" fill="#fff4b0" opacity={0.18 + 0.05 * Math.sin(frame / 4)} />
          <rect x="755" y="1180" width="70" height="90" rx="10" fill="#ff6b6b" />
          <rect x="840" y="1200" width="70" height="70" rx="10" fill="#ffd25a" />
          <rect x="755" y="1330" width="150" height="50" rx="10" fill="#6fcf73" />
        </g>
      );
    case "bici": {
      const rueda = (cx: number) => (
        <g>
          <circle cx={cx} cy="1400" r="100" fill="none" stroke="#1d1f24" strokeWidth="14" />
          {[0, 1, 2, 3].map((i) => {
            const a = frame * 0.22 + (i * Math.PI) / 4;
            return <line key={i} x1={cx - Math.cos(a) * 92} y1={1400 - Math.sin(a) * 92} x2={cx + Math.cos(a) * 92} y2={1400 + Math.sin(a) * 92} stroke="#9aa3ad" strokeWidth="4" />;
          })}
        </g>
      );
      const a = frame * 0.22;
      return (
        <g>
          {rueda(290)}
          {rueda(810)}
          <path d="M290 1400 L540 1360 L470 1180 L290 1400 M540 1360 L740 1180 L470 1180 M740 1180 L810 1400 M740 1180 L730 1060" stroke="#e74c3c" strokeWidth="14" fill="none" strokeLinejoin="round" strokeLinecap="round" />
          <rect x="430" y="1166" width="90" height="20" rx="10" fill="#1d1f24" />
          <rect x="700" y="1052" width="60" height="16" rx="8" fill="#1d1f24" />
          <line x1={540 - Math.cos(a) * 72} y1={1360 - Math.sin(a) * 72} x2={540 + Math.cos(a) * 72} y2={1360 + Math.sin(a) * 72} stroke="#5a616b" strokeWidth="10" />
        </g>
      );
    }
    default:
      return null;
  }
};
