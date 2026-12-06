// Identidad del canal "100 Días Después": foto de perfil (800x800) y banner de YouTube (2560x1440).
// Banner: la zona segura (visible en todos los dispositivos) es 1546x423 en el centro.
import { AbsoluteFill } from "remotion";
import { Figura, FiltrosFigura, POSES } from "../Cuerpo100/Figura";
import { ANTON, MONO } from "../Cuerpo100/Escenas";

const ROJO = "#d6402f";
const VERDE = "#7dffb0";

const Pared: React.FC<{ w: number; h: number; id: string }> = ({ w, h, id }) => (
  <svg width={w} height={h} style={{ position: "absolute", inset: 0 }}>
    <defs>
      <pattern id={id} width="150" height="70" patternUnits="userSpaceOnUse">
        <rect width="150" height="70" fill="#2a2c30" />
        <path d="M0 0 H150 M0 35 H150 M75 0 V35 M0 35 V70 M150 35 V70" stroke="#1b1c1f" strokeWidth="5" />
        <rect x="6" y="40" width="60" height="26" fill="#fff" opacity="0.025" />
      </pattern>
      <radialGradient id={id + "l"} cx="50%" cy="45%" r="60%">
        <stop offset="0%" stopColor="#ffe9c2" stopOpacity="0.22" />
        <stop offset="100%" stopColor="#ffe9c2" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={id + "v"} cx="50%" cy="50%" r="75%">
        <stop offset="55%" stopColor="#000" stopOpacity="0" />
        <stop offset="100%" stopColor="#000" stopOpacity="0.75" />
      </radialGradient>
    </defs>
    <rect width={w} height={h} fill={`url(#${id})`} />
    <rect width={w} height={h} fill={`url(#${id}l)`} />
    <rect width={w} height={h} fill={`url(#${id}v)`} />
  </svg>
);

// Hoja de registro con cruces rojas
const Hoja: React.FC<{ celdas: number; tam: number }> = ({ celdas, tam }) => (
  <svg width={tam * 10 + 40} height={tam * 10 + 40} viewBox={`0 0 ${tam * 10 + 40} ${tam * 10 + 40}`}>
    <rect width={tam * 10 + 40} height={tam * 10 + 40} fill="#efe7d4" />
    {Array.from({ length: 100 }).map((_, i) => {
      const x = 20 + (i % 10) * tam;
      const y = 20 + Math.floor(i / 10) * tam;
      return (
        <g key={i}>
          <rect x={x} y={y} width={tam} height={tam} fill="none" stroke="#b5aa94" strokeWidth="1.5" />
          {i < celdas ? <path d={`M${x + tam * 0.22} ${y + tam * 0.22} L${x + tam * 0.78} ${y + tam * 0.78} M${x + tam * 0.78} ${y + tam * 0.22} L${x + tam * 0.22} ${y + tam * 0.78}`} stroke={ROJO} strokeWidth={tam * 0.1} strokeLinecap="round" /> : null}
        </g>
      );
    })}
  </svg>
);

const sombra = "0 8px 0 #000, 0 0 40px rgba(0,0,0,0.8), 5px 5px 0 #000, -5px -5px 0 #000, 5px -5px 0 #000, -5px 5px 0 #000";

// ---------- FOTO DE PERFIL (se recorta en círculo) ----------
export const PerfilCien: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#1d1f23" }}>
    <Pared w={800} h={800} id="pp" />
    {/* hoja de calendario */}
    <div style={{ position: "absolute", left: 400, top: 400, transform: "translate(-50%,-50%) rotate(-4deg)", width: 480, height: 520, background: "#efe7d4", borderRadius: 14, boxShadow: "0 24px 50px rgba(0,0,0,0.6)", overflow: "hidden" }}>
      <div style={{ height: 120, background: ROJO, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: ANTON, fontSize: 92, color: "#fff", letterSpacing: 6 }}>DÍA</div>
      <div style={{ textAlign: "center", fontFamily: ANTON, fontSize: 300, lineHeight: 1.18, color: "#231d1a" }}>100</div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 26, textAlign: "center", fontFamily: MONO, fontSize: 28, fontWeight: 700, color: ROJO, letterSpacing: 8 }}>DESPUÉS</div>
    </div>
    <div style={{ position: "absolute", left: 156, top: 110, width: 90, height: 34, background: "#e8d48a", opacity: 0.9, transform: "rotate(-12deg)" }} />
    {/* sello de completado */}
    <div style={{ position: "absolute", left: 560, top: 560, width: 150, height: 150, borderRadius: 75, background: VERDE, border: "8px solid #0b0b0d", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: ANTON, fontSize: 100, color: "#0b0b0d", transform: "rotate(10deg)", boxShadow: "0 12px 30px rgba(0,0,0,0.5)" }}>✓</div>
  </AbsoluteFill>
);

// ---------- BANNER YOUTUBE ----------
const BW = 2560;
const BH = 1440;
export const BannerCien: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#1d1f23" }}>
      <Pared w={BW} h={BH} id="bb" />
      {/* suelo y esterilla a lo ancho */}
      <svg width={BW} height={BH} style={{ position: "absolute", inset: 0 }}>
        <FiltrosFigura />
        <rect x="0" y="930" width={BW} height="510" fill="#1d1a18" />
        <rect x="0" y="918" width={BW} height="16" fill="#3a3533" />
        <path d={`M 0 930 L ${BW} 930 L ${BW} 975 L 0 975 Z`} fill="#167a7a" />
        {[1060, 1170, 1300].map((y) => (
          <line key={y} x1="0" y1={y} x2={BW} y2={y} stroke="#141110" strokeWidth="5" />
        ))}
        {/* Día 1: plancha temblando (izquierda) */}
        <g transform="translate(591 420) scale(0.34)">
          <Figura pose={POSES.plancha} frame={3} cara="esfuerzo" tiembla={1.5} />
        </g>
        {/* Día 100: brazos arriba (derecha) */}
        <g transform="translate(1800 420) scale(0.34)">
          <Figura pose={POSES.fuerza} frame={0} cara="sonrisa" frente />
          {Array.from({ length: 8 }).map((_, i) => {
            const a = (i / 8) * Math.PI * 2;
            return <line key={i} x1={540 + Math.cos(a) * 160} y1={800 + Math.sin(a) * 160} x2={540 + Math.cos(a) * 200} y2={800 + Math.sin(a) * 200} stroke="#ffd27a" strokeWidth="10" strokeLinecap="round" />;
          })}
        </g>
      </svg>
      {/* etiquetas día 1 / día 100 */}
      <div style={{ position: "absolute", left: 780, top: 995, transform: "translateX(-50%)", fontFamily: MONO, fontWeight: 700, fontSize: 34, color: "#ff8a8a", letterSpacing: 4 }}>DÍA 1 · 0:19</div>
      <div style={{ position: "absolute", left: 1984, top: 995, transform: "translateX(-50%)", fontFamily: MONO, fontWeight: 700, fontSize: 34, color: VERDE, letterSpacing: 4 }}>DÍA 100 · 1:00 ✓</div>
      {/* título dentro de la zona segura (507-2053 x 508-931) */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 530, textAlign: "center", fontFamily: ANTON, fontSize: 150, lineHeight: 1, color: "#fff", textShadow: sombra }}>
        100 DÍAS <span style={{ color: "#ffd27a" }}>DESPUÉS</span>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 700, textAlign: "center", fontFamily: MONO, fontWeight: 700, fontSize: 32, color: "#7fe3ff", letterSpacing: 2, textShadow: "0 3px 10px #000" }}>
        Qué le pasa a tu cuerpo si haces un hábito cada día
      </div>
      {/* hoja de registro a la izquierda (fuera de la zona segura: solo se ve en TV/PC) */}
      <div style={{ position: "absolute", left: 120, top: 300, transform: "rotate(-4deg)", boxShadow: "0 20px 40px rgba(0,0,0,0.55)" }}>
        <Hoja celdas={100} tam={34} />
      </div>
      <div style={{ position: "absolute", left: 2140, top: 260, width: 300, height: 360, background: "#efe7d4", transform: "rotate(5deg)", boxShadow: "0 20px 40px rgba(0,0,0,0.55)", textAlign: "center" }}>
        <div style={{ height: 80, background: ROJO, color: "#fff", fontFamily: ANTON, fontSize: 60, lineHeight: "80px" }}>DÍA</div>
        <div style={{ fontFamily: ANTON, fontSize: 200, color: "#231d1a", lineHeight: 1.3 }}>100</div>
      </div>
    </AbsoluteFill>
  );
};
