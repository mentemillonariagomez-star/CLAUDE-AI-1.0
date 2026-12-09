// Objetos y escenas extra para los 16 hábitos de diciembre (100 Días Después).
// Sin feGaussianBlur: los brillos son degradados radiales.
import { interpolate, random } from "remotion";
import { alturaSalto } from "./Figura";
import { ANTON, Etiqueta, H, MONO, W } from "./Escenas";

const Brillo: React.FC<{ id: string; color: string }> = ({ id, color }) => (
  <radialGradient id={id}>
    <stop offset="0%" stopColor={color} stopOpacity="0.9" />
    <stop offset="45%" stopColor={color} stopOpacity="0.35" />
    <stop offset="100%" stopColor={color} stopOpacity="0" />
  </radialGradient>
);

const Fondo: React.FC<{ id: string; a: string; b: string }> = ({ id, a, b }) => (
  <>
    <defs>
      <radialGradient id={id} cx="50%" cy="45%" r="75%">
        <stop offset="0%" stopColor={a} />
        <stop offset="100%" stopColor={b} />
      </radialGradient>
    </defs>
    <rect width={W} height={H} fill={`url(#${id})`} />
  </>
);

const Particulas: React.FC<{ frame: number; color: string; n?: number }> = ({ frame, color, n = 24 }) => (
  <>
    {Array.from({ length: n }).map((_, i) => {
      const y = (random(`p3${i}`) * H - frame * (1.5 + random(`p3v${i}`) * 2.5) + H * 2) % H;
      return <circle key={i} cx={random(`p3x${i}`) * W} cy={y} r={2 + random(`p3r${i}`) * 5} fill={color} opacity={0.35} />;
    })}
  </>
);

// ---------- piezas pequeñas ----------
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

const Vaso: React.FC<{ x: number; y: number; nivel?: number }> = ({ x, y, nivel = 0.75 }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M-42 -120 L42 -120 L34 0 L-34 0 Z" fill="#cfefff" opacity="0.35" stroke="#e8f7ff" strokeWidth="6" />
    <path d={`M${-42 + 8 * (1 - nivel)} ${-120 * nivel} L${42 - 8 * (1 - nivel)} ${-120 * nivel} L34 0 L-34 0 Z`} fill="#5ec8ff" opacity="0.75" />
    <path d="M-26 -100 L-22 -14" stroke="#fff" strokeWidth="6" opacity="0.6" strokeLinecap="round" />
  </g>
);
const Lata: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x="-38" y="-130" width="76" height="130" rx="10" fill="#d7263d" stroke="#2a0b10" strokeWidth="6" />
    <rect x="-38" y="-130" width="76" height="16" rx="6" fill="#c9c9cf" />
    <path d="M-38 -70 Q0 -50 38 -80" stroke="#fff" strokeWidth="10" fill="none" />
    <rect x="-26" y="-118" width="10" height="100" fill="#fff" opacity="0.25" />
  </g>
);
const Hamburguesa: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M-80 -60 Q0 -150 80 -60 Z" fill="#e0a04a" stroke="#4a2a10" strokeWidth="6" />
    {[-40, -10, 25, 50].map((d, i) => <ellipse key={i} cx={d} cy={-92 + (i % 2) * 10} rx="5" ry="3" fill="#fff3c4" />)}
    <rect x="-86" y="-62" width="172" height="16" rx="8" fill="#5ac14b" />
    <rect x="-84" y="-48" width="168" height="24" rx="10" fill="#6b3a1f" />
    <rect x="-80" y="-26" width="160" height="10" fill="#ffcc33" />
    <path d="M-80 -16 L80 -16 Q78 4 60 6 L-60 6 Q-78 4 -80 -16 Z" fill="#d89040" stroke="#4a2a10" strokeWidth="6" />
    <g transform="translate(120 0)">
      <path d="M-30 0 L-38 -70 L38 -70 L30 0 Z" fill="#e2333b" stroke="#3a0b10" strokeWidth="5" />
      {[-24, -12, 0, 12, 24].map((d) => <rect key={d} x={d - 4} y={-112 + Math.abs(d) * 0.6} width="8" height="50" fill="#ffd25a" />)}
    </g>
  </g>
);
const Cerveza: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x="-46" y="-140" width="92" height="140" rx="10" fill="#f2b632" stroke="#5a3a08" strokeWidth="6" />
    <path d="M-50 -140 Q-40 -172 -10 -160 Q10 -184 34 -160 Q60 -168 50 -136 Z" fill="#fffaf0" />
    <path d="M46 -110 Q86 -110 86 -70 Q86 -36 46 -36" stroke="#e9e1c9" strokeWidth="14" fill="none" />
    {[[-20, -40], [10, -80], [-6, -100], [24, -50]].map(([a, b], i) => <circle key={i} cx={a} cy={b} r="5" fill="#fff6c8" opacity="0.8" />)}
  </g>
);
const Telefono: React.FC<{ x: number; y: number; rot?: number; s?: number; frame: number }> = ({ x, y, rot = 0, s = 1, frame }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <circle r={150 + Math.sin(frame / 5) * 10} fill="url(#luzCel)" opacity="0.7" />
    <rect x="-34" y="-62" width="68" height="124" rx="12" fill="#14161c" stroke="#000" strokeWidth="5" />
    <rect x="-27" y="-52" width="54" height="102" rx="6" fill="#7fd0ff" />
    {[0, 1, 2].map((i) => <rect key={i} x="-20" y={-44 + i * 30 - ((frame * 2) % 30)} width="40" height="22" rx="4" fill={["#ff5a6e", "#ffd27a", "#7dffb0"][i]} opacity="0.85" />)}
  </g>
);
const Libro: React.FC<{ x: number; y: number; rot?: number }> = ({ x, y, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <path d="M0 -10 Q-50 -26 -100 -10 L-100 70 Q-50 54 0 70 Z" fill="#f4efe2" stroke="#3a2a1a" strokeWidth="5" />
    <path d="M0 -10 Q50 -26 100 -10 L100 70 Q50 54 0 70 Z" fill="#fbf7ec" stroke="#3a2a1a" strokeWidth="5" />
    {[0, 1, 2, 3].map((i) => <line key={i} x1="-86" y1={6 + i * 14} x2="-16" y2={2 + i * 14} stroke="#9a8f7a" strokeWidth="3" />)}
    {[0, 1, 2, 3].map((i) => <line key={i} x1="16" y1={2 + i * 14} x2="86" y2={6 + i * 14} stroke="#9a8f7a" strokeWidth="3" />)}
    <path d="M-104 -6 L-104 76 Q-50 60 0 78 Q50 60 104 76 L104 -6" stroke="#8b2a2a" strokeWidth="8" fill="none" />
  </g>
);
const Cama: React.FC<{ manta?: boolean }> = ({ manta = true }) => (
  <g>
    <rect x="960" y="1060" width="44" height="440" rx="12" fill="#5a3f2c" />
    <rect x="110" y="1250" width="40" height="250" rx="10" fill="#5a3f2c" />
    <rect x="120" y="1290" width="860" height="80" rx="18" fill="#e9eef6" />
    <rect x="120" y="1360" width="860" height="40" fill="#5a3f2c" />
    <ellipse cx="880" cy="1282" rx="80" ry="30" fill="#ffffff" stroke="#c8d0dc" strokeWidth="4" />
    {manta ? <path d="M140 1236 Q400 1210 660 1250 L700 1380 L140 1380 Z" fill="#3e5fa8" stroke="#24386a" strokeWidth="6" /> : null}
  </g>
);
const Despertador: React.FC<{ x: number; y: number; hora: string; suena?: boolean; frame: number; pared?: boolean }> = ({ x, y, hora, suena, frame, pared }) => {
  const sac = suena ? Math.sin(frame * 1.6) * 6 : 0;
  return (
    <g>
      {pared ? null : <rect x={x - 70} y={y} width="140" height="140" fill="#4a382b" />}
      <g transform={`translate(${x + sac} ${y - 50}) rotate(${sac})`}>
        <rect x="-80" y="-48" width="160" height="96" rx="20" fill="#1b1d24" stroke="#000" strokeWidth="6" />
        <text x="0" y="22" textAnchor="middle" fontFamily={ANTON} fontSize="64" fill={suena ? "#ff5a6e" : "#7dffb0"}>
          {hora}
        </text>
      </g>
      {suena
        ? [0, 1].map((i) => <path key={i} d={`M${x - 110 - i * 24} ${y - 90} q -16 40 0 80 M${x + 110 + i * 24} ${y - 90} q 16 40 0 80`} stroke="#ffd27a" strokeWidth="7" fill="none" strokeLinecap="round" opacity={(frame + i * 3) % 8 < 5 ? 1 : 0.2} />)
        : null}
    </g>
  );
};

// ---------- objetos de la sala (coordenadas de la sala) ----------
export const Objeto3: React.FC<{ tipo?: string; frame: number; k?: number }> = ({ tipo, frame }) => {
  if (!tipo) return null;
  const sale = interpolate(frame, [4, 22], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const enMesa = (el: React.ReactNode, no = false) => (
    <g>
      <defs>
        <Brillo id="luzCel" color="#7fd0ff" />
      </defs>
      <Mesa />
      <g opacity={no ? 1 - sale * 0.55 : 1}>{el}</g>
      {no ? <Tache x={850} y={1170} k={sale} /> : null}
    </g>
  );
  switch (tipo) {
    case "vaso":
      return enMesa(<Vaso x={850} y={1258} nivel={0.8} />);
    case "lata":
      return enMesa(<Lata x={850} y={1258} />);
    case "lata-no":
      return enMesa(<Lata x={850} y={1258} />, true);
    case "hamburguesa":
      return enMesa(<Hamburguesa x={810} y={1258} />);
    case "hamburguesa-no":
      return enMesa(<Hamburguesa x={810} y={1258} />, true);
    case "cerveza":
      return enMesa(<Cerveza x={850} y={1258} />);
    case "cerveza-no":
      return enMesa(<Cerveza x={850} y={1258} />, true);
    case "celular-mesa":
      return enMesa(<Telefono x={850} y={1196} rot={-8} frame={frame} />);
    case "celular-no":
      return enMesa(<Telefono x={850} y={1196} rot={-8} frame={frame} />, true);
    case "ducha":
    case "ducha-fria": {
      const fria = tipo === "ducha-fria";
      return (
        <g>
          <rect x="560" y="300" width="22" height="300" fill="#9aa3ad" />
          <rect x="560" y="300" width="160" height="22" fill="#9aa3ad" />
          <path d="M500 600 L640 600 L620 640 L520 640 Z" fill="#c3cad3" stroke="#5a616b" strokeWidth="6" />
          {Array.from({ length: 11 }).map((_, i) => {
            const x = 500 + i * 14;
            const off = (frame * 26 + i * 37) % 120;
            return <line key={i} x1={x + (x - 570) * 0.2} y1={650 + off} x2={x + (x - 570) * 1.1} y2={1500} stroke={fria ? "#9fe3ff" : "#cfe9ff"} strokeWidth="5" strokeDasharray="40 60" strokeDashoffset={-frame * 26 - i * 13} opacity="0.75" />;
          })}
          {fria
            ? Array.from({ length: 6 }).map((_, i) => {
                const x = 360 + (i % 3) * 300 + Math.sin(frame / 5 + i) * 10, y = 700 + Math.floor(i / 3) * 420;
                return <path key={i} d={`M${x - 22} ${y} L${x + 22} ${y} M${x - 11} ${y - 19} L${x + 11} ${y + 19} M${x + 11} ${y - 19} L${x - 11} ${y + 19}`} stroke="#bfefff" strokeWidth="6" strokeLinecap="round" opacity="0.7" />;
              })
            : null}
        </g>
      );
    }
    case "cama":
      return <Cama />;
    case "cama-cel":
      return (
        <g>
          <defs>
            <Brillo id="luzCel" color="#7fd0ff" />
          </defs>
          <Cama />
          <Telefono x={826} y={1056} rot={20} s={0.7} frame={frame} />
        </g>
      );
    case "cama-1":
    case "cama-5":
    case "cama-8":
    case "cama-zzz": {
      const hora = tipo === "cama-1" ? "1:00" : tipo === "cama-5" ? "5:00" : tipo === "cama-8" ? "8:00" : "11:00";
      return (
        <g>
          <Cama />
          <Despertador x={330} y={1010} pared hora={hora} suena={tipo === "cama-5" || tipo === "cama-8"} frame={frame} />
          {tipo === "cama-zzz"
            ? [0, 1, 2].map((i) => (
                <text key={i} x={880 + i * 50} y={1080 - i * 60 - ((frame * 2) % 40)} fontFamily={ANTON} fontSize={50 + i * 14} fill="#b6a6ff" opacity="0.85">
                  Z
                </text>
              ))
            : null}
        </g>
      );
    }
    case "despertador-5":
      return <Despertador x={830} y={1360} hora="5:00" suena frame={frame} />;
    case "barra":
      return (
        <g>
          <rect x="300" y="590" width="20" height="910" fill="#55585e" />
          <rect x="760" y="590" width="20" height="910" fill="#55585e" />
          <rect x="290" y="612" width="500" height="26" rx="13" fill="#b9bec6" stroke="#3a3d44" strokeWidth="6" />
        </g>
      );
    case "cuerda": {
      const h = alturaSalto(frame);
      const a = (frame * 0.42) % Math.PI;
      const y = 1120 - h + Math.cos(a) * 420;
      return <path d={`M672 ${1120 - h} Q540 ${y + (Math.cos(a) > 0 ? 300 : -300)} 408 ${1120 - h}`} stroke="#ffd27a" strokeWidth="9" fill="none" strokeLinecap="round" />;
    }
    case "libro":
      return <Libro x={660} y={1110} rot={-10} />;
    case "libro-cel":
      return (
        <g>
          <defs>
            <Brillo id="luzCel" color="#7fd0ff" />
          </defs>
          <Libro x={900} y={1440} rot={6} />
          <Telefono x={650} y={1120} rot={-14} s={0.75} frame={frame} />
        </g>
      );
    case "sofa-cel":
      return (
        <g>
          <defs>
            <Brillo id="luzCel" color="#7fd0ff" />
          </defs>
          <Telefono x={650} y={1120} rot={-14} s={0.75} frame={frame} />
        </g>
      );
    case "esterilla":
      return <rect x="300" y="1488" width="480" height="18" rx="8" fill="#6a4fb3" />;
    default:
      return null;
  }
};

// ---------- ÓRGANOS (hígado, estómago, pulmones) ----------
export const Organo: React.FC<{ frame: number; tipo: string; modo: string; etiqueta: string }> = ({ frame, tipo, modo, etiqueta }) => {
  const bien = modo === "bien";
  const pulso = 1 + Math.sin(frame / 4) * (bien ? 0.02 : 0.04);
  const entra = interpolate(frame, [0, 10], [0.85, 1], { extrapolateRight: "clamp" });
  const col = bien ? "#7dffb0" : "#ff5a6e";
  let forma: React.ReactNode = null;
  if (tipo === "higado") {
    forma = (
      <g>
        <path d="M-300 -40 C-280 -180 -40 -200 120 -150 C260 -110 320 -60 300 0 C270 80 120 120 -40 150 C-200 180 -320 100 -300 -40 Z" fill={bien ? "#b5453a" : "#8a4a2a"} stroke="#3a1008" strokeWidth="12" />
        <path d="M40 -150 C30 -40 60 60 -10 150" stroke="#3a1008" strokeWidth="8" fill="none" opacity="0.6" />
        {!bien
          ? Array.from({ length: 14 }).map((_, i) => <circle key={i} cx={-220 + random(`hx${i}`) * 440} cy={-100 + random(`hy${i}`) * 200} r={14 + random(`hr${i}`) * 16} fill="#f2d16b" opacity="0.8" />)
          : [0, 1, 2].map((i) => <ellipse key={i} cx={-160 + i * 130} cy={-70 + (i % 2) * 40} rx="40" ry="16" fill="#fff" opacity="0.18" />)}
      </g>
    );
  } else if (tipo === "estomago") {
    const inflado = bien ? 1 : 1.18;
    forma = (
      <g transform={`scale(${inflado})`}>
        <path d="M-60 -260 C-60 -180 -80 -150 -150 -110 C-280 -30 -220 200 0 190 C210 180 290 0 170 -80 C100 -120 40 -60 20 -160 C14 -210 20 -250 20 -280" fill={bien ? "#f19aa8" : "#e2596c"} stroke="#4a0f1c" strokeWidth="12" />
        {!bien
          ? Array.from({ length: 6 }).map((_, i) => <path key={i} d={`M${-160 + i * 60} ${40 + (i % 2) * 40} l 14 -20 l 14 20`} stroke="#ffd27a" strokeWidth="7" fill="none" opacity={(frame + i * 3) % 10 < 6 ? 1 : 0.3} />)
          : <path d="M-120 20 Q0 90 140 0" stroke="#fff" strokeWidth="8" fill="none" opacity="0.4" />}
      </g>
    );
  } else {
    const resp = 1 + Math.sin(frame / (bien ? 9 : 3)) * (bien ? 0.08 : 0.03);
    forma = (
      <g transform={`scale(${resp})`}>
        <rect x="-14" y="-300" width="28" height="140" rx="12" fill="#e9d7c8" />
        <path d="M-14 -170 Q-60 -150 -90 -120 M14 -170 Q60 -150 90 -120" stroke="#e9d7c8" strokeWidth="18" fill="none" strokeLinecap="round" />
        <path d="M-40 -150 C-200 -170 -260 40 -230 180 C-200 240 -90 230 -50 160 C-30 60 -30 -60 -40 -150 Z" fill={bien ? "#ff9db0" : "#b0606e"} stroke="#4a0f1c" strokeWidth="12" />
        <path d="M40 -150 C200 -170 260 40 230 180 C200 240 90 230 50 160 C30 60 30 -60 40 -150 Z" fill={bien ? "#ff9db0" : "#b0606e"} stroke="#4a0f1c" strokeWidth="12" />
      </g>
    );
  }
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      <Fondo id={`of${tipo}`} a={bien ? "#123a2c" : "#3a0d1e"} b="#05040a" />
      <defs>
        <Brillo id={`og${tipo}`} color={col} />
      </defs>
      <Particulas frame={frame} color={bien ? "#a6ffd0" : "#ff9db0"} />
      <circle cx="540" cy="980" r={430 * pulso} fill={`url(#og${tipo})`} opacity="0.35" />
      <g transform={`translate(540 980) scale(${pulso * entra})`}>{forma}</g>
      <text x="540" y="1500" textAnchor="middle" fontFamily={ANTON} fontSize="64" fill={col}>
        {bien ? "EN CALMA ✓" : "SOBRECARGA"}
      </text>
      <Etiqueta texto={etiqueta} />
    </svg>
  );
};

// ---------- RELOJ (horas de sueño / despertar) ----------
export const Reloj: React.FC<{ frame: number; hora: string; modo: string; etiqueta: string }> = ({ frame, hora, modo, etiqueta }) => {
  const [h, m] = hora.split(":").map((x) => parseInt(x));
  const gira = interpolate(frame, [0, 16], [-40, 0], { extrapolateRight: "clamp" });
  const aM = ((m ?? 0) / 60) * 360 + gira * 4;
  const aH = ((h % 12) / 12) * 360 + ((m ?? 0) / 60) * 30 + gira;
  const dia = modo === "dia";
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      <Fondo id="relf" a={dia ? "#3a2a12" : "#141a3a"} b="#05040a" />
      <defs>
        <Brillo id="relg" color={dia ? "#ffd27a" : "#8ea2ff"} />
      </defs>
      <Particulas frame={frame} color={dia ? "#ffe3a6" : "#c9d2ff"} />
      <circle cx="540" cy="960" r="460" fill="url(#relg)" opacity="0.35" />
      <circle cx="540" cy="960" r="320" fill="#f4f1ea" stroke="#1b1d24" strokeWidth="22" />
      {Array.from({ length: 12 }).map((_, i) => {
        const a = (i / 12) * Math.PI * 2;
        return <line key={i} x1={540 + Math.sin(a) * 270} y1={960 - Math.cos(a) * 270} x2={540 + Math.sin(a) * 300} y2={960 - Math.cos(a) * 300} stroke="#1b1d24" strokeWidth={i % 3 === 0 ? 14 : 6} />;
      })}
      <line x1="540" y1="960" x2={540 + Math.sin((aH * Math.PI) / 180) * 170} y2={960 - Math.cos((aH * Math.PI) / 180) * 170} stroke="#1b1d24" strokeWidth="22" strokeLinecap="round" />
      <line x1="540" y1="960" x2={540 + Math.sin((aM * Math.PI) / 180) * 250} y2={960 - Math.cos((aM * Math.PI) / 180) * 250} stroke="#c0392b" strokeWidth="12" strokeLinecap="round" />
      <circle cx="540" cy="960" r="20" fill="#1b1d24" />
      <text x="540" y="1420" textAnchor="middle" fontFamily={MONO} fontWeight="700" fontSize="80" fill={dia ? "#ffd27a" : "#b6a6ff"}>
        {/M$/.test(hora) ? hora : `${hora} ${dia ? "AM" : ""}`}
      </text>
      {!dia
        ? [0, 1, 2].map((i) => (
            <text key={i} x={800 + i * 50} y={620 - i * 60 - ((frame * 2) % 40)} fontFamily={ANTON} fontSize={60 + i * 16} fill="#b6a6ff" opacity="0.85">
              Z
            </text>
          ))
        : null}
      <Etiqueta texto={etiqueta} />
    </svg>
  );
};
