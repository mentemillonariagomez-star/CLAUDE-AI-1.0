// Escenas "por dentro" extra para la serie 100 Días Después: cerebro, glucosa, corazón, paladar,
// escaleras y objetos de la sala. Sin feGaussianBlur grandes (provocan fotogramas corruptos).
import { interpolate, random, spring } from "remotion";
import { Figura, caminar } from "./Figura";
import { ANTON, Etiqueta, H, Ladrillos, MONO, W } from "./Escenas";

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
      const y = (random(`q${i}`) * H - frame * (1.5 + random(`qv${i}`) * 2.5) + H * 2) % H;
      return <circle key={i} cx={random(`qx${i}`) * W} cy={y} r={2 + random(`qr${i}`) * 5} fill={color} opacity={0.35} />;
    })}
  </>
);

// ---------- dulces (dona y caramelo) ----------
export const Dona: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <circle r="62" fill="#d9a066" />
    <path d="M-58 -10 Q-60 -58 0 -60 Q58 -60 58 -8 Q50 20 30 14 Q10 30 -10 16 Q-34 30 -58 -10 Z" fill="#ff7eb6" />
    <circle r="22" fill="#2a1a12" opacity="0.85" />
    {[[-30, -30, 20], [20, -40, -30], [38, -14, 60], [-40, 0, 10], [0, -48, 80]].map(([a, b, r], i) => (
      <rect key={i} x={a} y={b} width="16" height="5" rx="2" fill={["#fff", "#7fe3ff", "#ffd27a", "#7dffb0", "#fff"][i]} transform={`rotate(${r} ${a} ${b})`} />
    ))}
  </g>
);
const Caramelo: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M-70 -24 L-40 0 L-70 24 Z M70 -24 L40 0 L70 24 Z" fill="#ffd27a" />
    <ellipse rx="44" ry="30" fill="#ff5a6e" />
    <path d="M-30 -18 Q0 0 -30 18 M0 -26 Q30 0 0 26" stroke="#fff" strokeWidth="6" fill="none" opacity="0.6" />
  </g>
);
export const Fresa: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M0 110 C-90 60 -100 -30 -60 -50 C-30 -64 30 -64 60 -50 C100 -30 90 60 0 110 Z" fill="#ef3b4f" />
    <path d="M-60 -50 L-40 -80 L-12 -58 L0 -92 L12 -58 L40 -80 L60 -50 Q0 -30 -60 -50 Z" fill="#3fae5a" />
    {Array.from({ length: 14 }).map((_, i) => (
      <ellipse key={i} cx={-50 + (i % 5) * 25 + (Math.floor(i / 5) % 2) * 12} cy={-20 + Math.floor(i / 5) * 35} rx="4" ry="6" fill="#ffe08a" />
    ))}
    <ellipse cx="-30" cy="-20" rx="14" ry="26" fill="#fff" opacity="0.25" />
  </g>
);

// ---------- objetos dentro de la sala (coordenadas de la sala) ----------
export const Objeto: React.FC<{ tipo?: string; frame: number }> = ({ tipo, frame }) => {
  if (tipo === "dona" || tipo === "dona-lejos") {
    const lejos = tipo === "dona-lejos" ? interpolate(frame, [4, 24], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 0;
    return (
      <g>
        <rect x="700" y="1260" width="300" height="20" rx="6" fill="#5a4636" />
        <rect x="720" y="1280" width="18" height="220" fill="#4a382b" />
        <rect x="962" y="1280" width="18" height="220" fill="#4a382b" />
        <ellipse cx="850" cy="1250" rx="110" ry="18" fill="#e9e6df" />
        <g opacity={1 - lejos * 0.6} transform={`translate(${lejos * 60} 0)`}>
          <Dona x={850} y={1196} s={0.8 + Math.sin(frame / 6) * 0.03} />
        </g>
        {!lejos ? <circle cx="850" cy="1196" r={90 + Math.sin(frame / 4) * 8} fill="none" stroke="#ff7eb6" strokeWidth="4" opacity="0.5" /> : <path d="M770 1110 L930 1280 M930 1110 L770 1280" stroke="#ff2d55" strokeWidth="18" strokeLinecap="round" opacity={lejos} />}
      </g>
    );
  }
  if (tipo === "fruta") {
    return (
      <g>
        <rect x="700" y="1260" width="300" height="20" rx="6" fill="#5a4636" />
        <rect x="720" y="1280" width="18" height="220" fill="#4a382b" />
        <rect x="962" y="1280" width="18" height="220" fill="#4a382b" />
        <ellipse cx="850" cy="1250" rx="110" ry="18" fill="#e9e6df" />
        <Fresa x={815} y={1190} s={0.45} />
        <Fresa x={885} y={1196} s={0.4} />
      </g>
    );
  }
  if (tipo === "dolor") {
    return (
      <g>
        {[0, 1, 2].map((i) => (
          <path key={i} d={`M${470 + i * 60} ${690 - (i % 2) * 20} l-14 30 l20 0 l-16 34`} stroke="#ffd27a" strokeWidth="9" fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={(frame + i * 4) % 12 < 8 ? 1 : 0.2} />
        ))}
      </g>
    );
  }
  if (tipo === "sofa") {
    return (
      <g>
        <rect x="300" y="1150" width="520" height="150" rx="40" fill="#7a3b3b" />
        <rect x="320" y="1290" width="480" height="140" rx="26" fill="#8f4747" />
        <rect x="270" y="1230" width="80" height="230" rx="30" fill="#6a3232" />
        <rect x="770" y="1230" width="80" height="230" rx="30" fill="#6a3232" />
        <rect x="320" y="1430" width="30" height="70" fill="#3a2020" />
        <rect x="770" y="1430" width="30" height="70" fill="#3a2020" />
      </g>
    );
  }
  return null;
};

// ---------- CEREBRO ----------
export const Cerebro: React.FC<{ frame: number; modo: string; etiqueta: string }> = ({ frame, modo, etiqueta }) => {
  const antojo = modo === "antojo";
  const sueno = modo === "sueno";
  const col = antojo ? "#ff4d6d" : sueno ? "#a78bfa" : "#5ee7ff";
  const pulso = antojo ? 0.7 + Math.sin(frame / 2.5) * 0.3 : 0.6 + Math.sin(frame / 10) * 0.15;
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      <Fondo id="cbf" a={antojo ? "#3a0d22" : sueno ? "#1a1240" : "#0f2347"} b="#05040c" />
      <defs>
        <Brillo id="cbg" color={col} />
      </defs>
      <Particulas frame={frame} color={col} />
      <ellipse cx="540" cy="1000" rx={420 * pulso + 80} ry={340 * pulso + 60} fill="url(#cbg)" opacity="0.55" />
      <g transform={`translate(540 1000) scale(${antojo ? 1 + Math.sin(frame / 2.5) * 0.015 : 1})`}>
        <path d="M-330 40 C-360 -120 -260 -300 -60 -300 C40 -330 140 -320 220 -260 C330 -200 380 -60 330 60 C300 160 200 220 80 210 C40 260 -60 260 -100 210 C-220 230 -310 170 -330 40 Z" fill="#f2a7b8" stroke="#2a0a14" strokeWidth="10" />
        {["M-260 -80 q60 -60 120 0 q50 50 110 -10", "M-200 60 q50 -50 110 0 q60 40 120 -30", "M-40 -230 q30 70 -20 120 q-40 40 10 100", "M80 -250 q-30 60 20 110 q50 50 10 110", "M160 -120 q60 30 120 -10", "M140 80 q60 -30 130 10", "M-280 140 q70 20 120 -20"].map((d, i) => (
          <path key={i} d={d} stroke="#c9627d" strokeWidth="9" fill="none" strokeLinecap="round" />
        ))}
        <path d="M-30 210 C-20 280 0 330 20 360" stroke="#2a0a14" strokeWidth="44" strokeLinecap="round" />
        <path d="M-30 210 C-20 280 0 330 20 360" stroke="#e59aac" strokeWidth="30" strokeLinecap="round" />
        {/* centro de recompensa */}
        <circle cx="10" cy="40" r={46 + pulso * 20} fill={col} opacity={0.35} />
        <circle cx="10" cy="40" r="30" fill={col} stroke="#fff" strokeWidth="5" />
      </g>
      {antojo
        ? Array.from({ length: 6 }).map((_, i) => {
            const a = (i / 6) * Math.PI * 2 + frame / 14;
            const x = 540 + Math.cos(a) * 430;
            const y = 1000 + Math.sin(a) * 380;
            return i % 2 ? <Dona key={i} x={x} y={y} s={0.7} rot={frame * 2} /> : <Caramelo key={i} x={x} y={y} s={0.8} rot={frame * 3} />;
          })
        : null}
      {sueno
        ? ["Z", "Z", "Z"].map((z, i) => {
            const t = ((frame + i * 12) % 36) / 36;
            return (
              <text key={i} x={740 + i * 50 + t * 40} y={660 - t * 160} fontFamily={ANTON} fontSize={70 + i * 20} fill="#c4b5fd" opacity={1 - t}>
                {z}
              </text>
            );
          })
        : null}
      {!antojo && !sueno
        ? Array.from({ length: 8 }).map((_, i) => {
            const a = (i / 8) * Math.PI * 2 + frame / 30;
            return <circle key={i} cx={540 + Math.cos(a) * 420} cy={1000 + Math.sin(a) * 360} r="10" fill="#bff4ff" opacity="0.8" />;
          })
        : null}
      <Etiqueta texto={etiqueta} />
    </svg>
  );
};

// ---------- GLUCOSA EN SANGRE ----------
export const Glucosa: React.FC<{ frame: number; modo: string; etiqueta: string }> = ({ frame, modo, etiqueta }) => {
  const estable = modo === "estable";
  const prog = interpolate(frame, [2, 30], [0.05, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const x0 = 110;
  const x1 = 970;
  const yBase = 1100;
  const n = 120;
  const pts = Array.from({ length: n }, (_, i) => {
    const t = i / (n - 1);
    const x = x0 + (x1 - x0) * t;
    const y = estable ? yBase - 40 * Math.sin(t * Math.PI * 3) * 0.6 : yBase - 330 * Math.pow(Math.max(0, Math.sin(t * Math.PI * 3.2)), 3) + 160 * Math.pow(Math.max(0, Math.sin(t * Math.PI * 3.2 + 1.6)), 4);
    return [x, y];
  }).slice(0, Math.max(2, Math.round(n * prog)));
  const col = estable ? "#7dffb0" : "#ff4d6d";
  const ultimo = pts[pts.length - 1];
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      <Fondo id="glf" a={estable ? "#0d2a24" : "#3a0d18"} b="#05070a" />
      <defs>
        <Brillo id="glb" color={col} />
      </defs>
      {/* glóbulos rojos de fondo */}
      {Array.from({ length: 16 }).map((_, i) => {
        const x = (random(`gx${i}`) * W + frame * (2 + random(`gv${i}`) * 3)) % (W + 120) - 60;
        return <ellipse key={i} cx={x} cy={500 + random(`gy${i}`) * 1100} rx="40" ry="26" fill="#b0213a" opacity="0.25" />;
      })}
      <rect x={x0} y={yBase - 120} width={x1 - x0} height="200" fill="#7dffb0" opacity={estable ? 0.12 : 0.05} rx="20" />
      <text x={x0 + 10} y={yBase - 130} fontFamily={MONO} fontSize="24" fill="#7dffb0" opacity="0.7" letterSpacing="3">
        ZONA ESTABLE
      </text>
      <line x1={x0} y1="1400" x2={x1} y2="1400" stroke="#fff" strokeOpacity="0.3" strokeWidth="3" />
      <line x1={x0} y1="600" x2={x0} y2="1400" stroke="#fff" strokeOpacity="0.3" strokeWidth="3" />
      <polyline points={pts.map((p) => p.join(",")).join(" ")} fill="none" stroke={col} strokeWidth="12" strokeLinejoin="round" strokeLinecap="round" />
      <circle cx={ultimo[0]} cy={ultimo[1]} r="60" fill="url(#glb)" />
      <circle cx={ultimo[0]} cy={ultimo[1]} r="16" fill="#fff" />
      {!estable
        ? [0.16, 0.47, 0.78].map((t, i) =>
            prog > t ? (
              <text key={i} x={x0 + (x1 - x0) * t} y="700" textAnchor="middle" fontFamily={ANTON} fontSize="64" fill="#ff8fa6">
                ↑
              </text>
            ) : null,
          )
        : null}
      <text x="540" y="1520" textAnchor="middle" fontFamily={MONO} fontSize="28" fill="#fff" opacity="0.6" letterSpacing="4">
        DESPUÉS DE COMER →
      </text>
      <Etiqueta texto={etiqueta} />
    </svg>
  );
};

// ---------- CORAZÓN ----------
export const Corazon: React.FC<{ frame: number; modo: string; etiqueta: string }> = ({ frame, modo, etiqueta }) => {
  const fuerte = modo !== "debil";
  const crece = fuerte ? interpolate(frame, [0, 20], [0.9, 1.08], { extrapolateRight: "clamp" }) : 0.9;
  const ciclo = (frame % 22) / 22;
  const latido = 1 + (ciclo < 0.12 ? Math.sin((ciclo / 0.12) * Math.PI) * 0.09 : ciclo < 0.3 ? Math.sin(((ciclo - 0.12) / 0.18) * Math.PI) * 0.05 : 0);
  const ecg = Array.from({ length: 140 }, (_, i) => {
    const x = 60 + i * 7;
    const t = ((i - frame * 2) % 44 + 44) % 44;
    const y = 1400 - (t === 20 ? 150 : t === 21 ? -60 : t === 19 ? 30 : t > 24 && t < 30 ? 20 : 0) * (fuerte ? 1 : 0.6);
    return `${x},${y}`;
  }).join(" ");
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      <Fondo id="cof" a="#3a0d1e" b="#07030a" />
      <defs>
        <Brillo id="cog" color="#ff4d6d" />
      </defs>
      <Particulas frame={frame} color="#ff9db0" />
      <circle cx="540" cy="960" r={380 * latido * crece} fill="url(#cog)" opacity="0.5" />
      <g transform={`translate(540 960) scale(${latido * crece})`}>
        <path d="M0 230 C-260 70 -330 -120 -200 -230 C-110 -300 -20 -250 0 -170 C20 -250 110 -300 200 -230 C330 -120 260 70 0 230 Z" fill="#e23d5a" stroke="#3a0a14" strokeWidth="12" />
        <path d="M-70 -230 C-80 -300 -40 -340 -10 -350 M60 -240 C70 -320 130 -340 170 -320" stroke="#3a0a14" strokeWidth="42" strokeLinecap="round" fill="none" />
        <path d="M-70 -230 C-80 -300 -40 -340 -10 -350 M60 -240 C70 -320 130 -340 170 -320" stroke="#8fb8ff" strokeWidth="28" strokeLinecap="round" fill="none" />
        <path d="M-160 -150 C-200 -60 -170 40 -90 110" stroke="#ff8fa6" strokeWidth="14" fill="none" strokeLinecap="round" opacity="0.7" />
      </g>
      <polyline points={ecg} fill="none" stroke="#7dffb0" strokeWidth="6" strokeLinejoin="round" />
      <text x="540" y="1545" textAnchor="middle" fontFamily={ANTON} fontSize="70" fill="#7dffb0">
        {fuerte ? "BOMBEO MÁS FUERTE" : "ESFUERZO"}
      </text>
      <Etiqueta texto={etiqueta} />
    </svg>
  );
};

// ---------- PALADAR ----------
export const Paladar: React.FC<{ frame: number; fps: number; etiqueta: string }> = ({ frame, fps, etiqueta }) => {
  const p = spring({ frame, fps, config: { damping: 12 } });
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      <Fondo id="paf" a="#3d1626" b="#0a0307" />
      <defs>
        <Brillo id="pag" color="#ffd27a" />
      </defs>
      <Particulas frame={frame} color="#ffd27a" />
      {/* lengua */}
      <path d="M160 1640 C150 1250 300 1100 540 1100 C780 1100 930 1250 920 1640 Z" fill="#e8738a" stroke="#3a0a14" strokeWidth="10" />
      <path d="M540 1140 L540 1600" stroke="#c9566d" strokeWidth="10" strokeLinecap="round" />
      {Array.from({ length: 40 }).map((_, i) => {
        const x = 230 + random(`lx${i}`) * 620;
        const y = 1180 + random(`ly${i}`) * 420;
        const enc = (frame + i * 3) % 30 < 18 && frame > 8;
        return <circle key={i} cx={x} cy={y} r={enc ? 12 : 8} fill={enc ? "#ffd27a" : "#f6a3b4"} opacity={enc ? 1 : 0.8} />;
      })}
      <circle cx="540" cy="760" r={320 * p} fill="url(#pag)" opacity="0.6" />
      <g transform={`translate(0 ${(1 - p) * -200})`}>
        <Fresa x={540} y={760} s={2.1 + Math.sin(frame / 8) * 0.04} />
      </g>
      {Array.from({ length: 8 }).map((_, i) => {
        const a = (i / 8) * Math.PI * 2 + frame / 20;
        const r = 330 + Math.sin(frame / 5 + i) * 20;
        return <path key={i} d={`M${540 + Math.cos(a) * r} ${760 + Math.sin(a) * r} l0 -26 l0 52 M${540 + Math.cos(a) * r - 26} ${760 + Math.sin(a) * r} l52 0`} stroke="#ffd27a" strokeWidth="7" strokeLinecap="round" opacity={p} />;
      })}
      <Etiqueta texto={etiqueta} />
    </svg>
  );
};

// ---------- ESCALERAS ----------
export const Escaleras: React.FC<{ frame: number; etiqueta: string }> = ({ frame, etiqueta }) => {
  const paso = 110;
  const alto = 80;
  const avance = (frame * 3.2) % paso;
  const sube = (avance / paso) * alto;
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      <Ladrillos id="esc" />
      <g transform={`translate(${-avance} ${sube})`}>
        {Array.from({ length: 16 }).map((_, i) => {
          const x = -200 + i * paso;
          const y = 1900 - i * alto;
          return (
            <g key={i}>
              <rect x={x} y={y} width={paso + 2} height={H - y + 200} fill="#5a4636" />
              <rect x={x} y={y} width={paso + 2} height="16" fill="#7a6250" />
            </g>
          );
        })}
      </g>
      <g transform="translate(250 270) scale(0.72)">
        <Figura pose={caminar(frame, 0.38)} frame={frame} cara="sonrisa" />
      </g>
      <g opacity="0.85">
        <rect x="700" y="560" width="300" height="110" rx="22" fill="rgba(14,16,20,0.82)" />
        <text x="850" y="610" textAnchor="middle" fontFamily={MONO} fontSize="24" fill="#7fe3ff" letterSpacing="3">
          RESPIRACIÓN
        </text>
        <text x="850" y="652" textAnchor="middle" fontFamily={ANTON} fontSize="40" fill="#7dffb0">
          NORMAL ✓
        </text>
      </g>
      <Etiqueta texto={etiqueta} />
    </svg>
  );
};
