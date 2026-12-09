// Capa de edición "PRO" (serie de febrero): subtítulos karaoke, barra de 100 días,
// flash en cada corte, candado del día 60 (gancho) y su revelación, y llamada a comentar.
import { AbsoluteFill, interpolate, random, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { ANTON, formato, Metrica, MONO } from "./Escenas";
import { Cara, Figura, FiltrosFigura, Pose } from "./Figura";

export type Palabra = { w: string; f: number };

// ---------- subtítulos palabra a palabra ----------
const corta = (w: string) => /[.,:;?!…]$/.test(w);
export const trozos = (pal: Palabra[]) => {
  const out: Palabra[][] = [];
  let cur: Palabra[] = [];
  pal.forEach((p, i) => {
    cur.push(p);
    const sig = pal[i + 1];
    if (cur.length >= 3 || corta(p.w) || !sig || sig.f - p.f > 20) {
      out.push(cur);
      cur = [];
    }
  });
  return out;
};

export const Subtitulos: React.FC<{ palabras: Palabra[] }> = ({ palabras }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const grupos = trozos(palabras);
  const g = grupos.findIndex((gr, i) => frame >= gr[0].f && (i + 1 === grupos.length || frame < grupos[i + 1][0].f));
  if (g < 0) return null;
  const gr = grupos[g];
  const fin = gr[gr.length - 1].f + 40;
  if (g + 1 === grupos.length && frame > fin) return null;
  const entra = spring({ frame: frame - gr[0].f, fps, config: { damping: 12, stiffness: 320 } });
  return (
    <div style={{ position: "absolute", top: 1450, width: "100%", display: "flex", justifyContent: "center" }}>
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          gap: "0 22px",
          maxWidth: 960,
          transform: `scale(${interpolate(entra, [0, 1], [0.7, 1])})`,
          opacity: interpolate(entra, [0, 0.3], [0.5, 1], { extrapolateRight: "clamp" }),
        }}
      >
        {gr.map((p, i) => {
          const activa = frame >= p.f && (i + 1 === gr.length || frame < gr[i + 1].f);
          const dicha = frame >= p.f;
          const salto = spring({ frame: frame - p.f, fps, config: { damping: 10, stiffness: 400 } });
          const numero = /\d/.test(p.w);
          return (
            <span
              key={i}
              style={{
                fontFamily: ANTON,
                fontSize: 96,
                lineHeight: 1.1,
                textTransform: "uppercase",
                color: activa ? (numero ? "#7dffb0" : "#ffe14d") : dicha ? "#ffffff" : "rgba(255,255,255,0.55)",
                WebkitTextStroke: "14px #000",
                paintOrder: "stroke fill",
                textShadow: "0 8px 18px rgba(0,0,0,0.7)",
                display: "inline-block",
                transform: `scale(${activa ? interpolate(salto, [0, 1], [1.35, 1.12]) : 1}) rotate(${activa ? -2 : 0}deg)`,
              }}
            >
              {p.w.replace(/[.,:;…]+$/, "")}
            </span>
          );
        })}
      </div>
    </div>
  );
};

// ---------- barra de progreso de los 100 días ----------
export const BarraDias: React.FC<{ dia: number }> = ({ dia }) => {
  const k = Math.max(0, Math.min(1, (dia - 1) / 99));
  const x0 = 120, ancho = 840;
  const color = dia >= 100 ? "#7dffb0" : dia >= 60 ? "#ffd27a" : dia >= 30 ? "#7fe3ff" : "#ff5a6e";
  return (
    <svg width={1080} height={260} viewBox="0 0 1080 260" style={{ position: "absolute", top: 96, left: 0 }}>
      <rect x={x0} y="70" width={ancho} height="16" rx="8" fill="rgba(0,0,0,0.55)" stroke="rgba(255,255,255,0.25)" strokeWidth="2" />
      <rect x={x0} y="70" width={ancho * k} height="16" rx="8" fill={color} />
      {[1, 30, 60, 100].map((d) => {
        const x = x0 + ((d - 1) / 99) * ancho;
        const pasado = dia >= d;
        return (
          <g key={d}>
            <circle cx={x} cy="78" r="11" fill={pasado ? color : "#2a2d33"} stroke="#000" strokeWidth="3" />
            <text x={x} y="122" textAnchor="middle" fontFamily={MONO} fontWeight="700" fontSize="22" fill={pasado ? "#fff" : "rgba(255,255,255,0.5)"} stroke="#000" strokeWidth="5" paintOrder="stroke">
              {d === 60 && !pasado ? "60 ?" : d}
            </text>
          </g>
        );
      })}
      <g transform={`translate(${x0 + ancho * k} 78)`}>
        <rect x="-74" y="-66" width="148" height="44" rx="12" fill={color} stroke="#000" strokeWidth="4" />
        <path d="M-10 -24 L0 -10 L10 -24 Z" fill={color} stroke="#000" strokeWidth="3" />
        <text x="0" y="-33" textAnchor="middle" fontFamily={ANTON} fontSize="32" fill="#0b0b0d">
          DÍA {Math.round(dia)}
        </text>
      </g>
    </svg>
  );
};

// ---------- destello en cada corte ----------
export const Flash: React.FC = () => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [0, 4], [0.45, 0], { extrapolateRight: "clamp" });
  return o > 0 ? <AbsoluteFill style={{ backgroundColor: "#fff", opacity: o, mixBlendMode: "screen" }} /> : null;
};

const Candado3: React.FC<{ abierto: number; color: string }> = ({ abierto, color }) => (
  <g>
    <path d={`M-70 -20 L-70 -${110 + abierto * 0} A70 70 0 0 1 70 -110 L70 ${-20 - abierto * 70}`} fill="none" stroke={color} strokeWidth="30" strokeLinecap="round" transform={`rotate(${abierto * 28} 70 -20)`} />
    <rect x="-120" y="-30" width="240" height="190" rx="28" fill={color} stroke="#000" strokeWidth="10" />
    <circle cx="0" cy="50" r="24" fill="#000" />
    <rect x="-9" y="56" width="18" height="54" rx="6" fill="#000" />
  </g>
);

// ---------- gancho: "el día 60 no te lo esperas" ----------
export const Candado: React.FC<{ frame: number }> = ({ frame }) => {
  const { fps } = useVideoConfig();
  const pop = spring({ frame, fps, config: { damping: 9, stiffness: 200 } });
  const gl = (s: string) => (random(`${s}${Math.floor(frame / 2)}`) - 0.5) * (frame % 9 < 2 ? 26 : 6);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 45%, #3b1858 0%, #12071c 60%, #050307 100%)" }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        {Array.from({ length: 18 }).map((_, i) => {
          const a = (i / 18) * Math.PI * 2 + frame / 40;
          return <line key={i} x1={540} y1={900} x2={540 + Math.cos(a) * 1200} y2={900 + Math.sin(a) * 1200} stroke="#a05cff" strokeWidth="40" opacity="0.06" />;
        })}
        <g transform={`translate(540 760) scale(${interpolate(pop, [0, 1], [2.2, 1])})`}>
          {[["#ff2d55", -1], ["#2de1ff", 1]].map(([c, s]) => (
            <text key={c as string} x={gl(`x${c}`) + (s as number) * 8} y={gl(`y${c}`)} textAnchor="middle" fontFamily={ANTON} fontSize="300" fill={c as string} opacity="0.75">
              DÍA 60
            </text>
          ))}
          <text x="0" y="0" textAnchor="middle" fontFamily={ANTON} fontSize="300" fill="#fff">
            DÍA 60
          </text>
        </g>
        <g transform={`translate(${540 + Math.sin(frame * 1.7) * 8} 1110) rotate(${Math.sin(frame * 1.3) * 6}) scale(${interpolate(pop, [0, 1], [0, 1])})`}>
          <Candado3 abierto={0} color="#ffd27a" />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

// ---------- revelación del día 60 (encima de la escena) ----------
export const Revela: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame > 18) return null;
  const abre = interpolate(frame, [0, 6], [0, 1], { extrapolateRight: "clamp" });
  const fondo = interpolate(frame, [6, 14], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const blanco = interpolate(frame, [5, 7, 13], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ backgroundColor: "#12071c", opacity: fondo }} />
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <g transform={`translate(540 960) scale(${1 + frame * 0.12})`} opacity={fondo}>
          <Candado3 abierto={abre} color="#ffd27a" />
        </g>
        {frame > 5
          ? Array.from({ length: 24 }).map((_, i) => {
              const a = (i / 24) * Math.PI * 2;
              const r = (frame - 5) * 70;
              return <circle key={i} cx={540 + Math.cos(a) * r} cy={960 + Math.sin(a) * r} r={14 - (frame - 5)} fill={i % 2 ? "#ffd27a" : "#fff"} />;
            })
          : null}
      </svg>
      <AbsoluteFill style={{ backgroundColor: "#fff", opacity: blanco }} />
    </AbsoluteFill>
  );
};

// ---------- llamada a comentar ----------
export const Comenta: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - 4, fps, config: { damping: 8, stiffness: 180 } });
  const bota = Math.abs(Math.sin(frame / 5)) * 14;
  return (
    <div style={{ position: "absolute", top: 1150 - bota, width: "100%", display: "flex", justifyContent: "center", transform: `scale(${s})` }}>
      <div style={{ background: "#ffe14d", border: "8px solid #000", borderRadius: 40, padding: "14px 44px", fontFamily: ANTON, fontSize: 76, color: "#0b0b0d", boxShadow: "0 14px 0 #000", transform: "rotate(-3deg)" }}>
        COMENTA “YO” ➜
      </div>
    </div>
  );
};

// ---------- gancho visual: DÍA 1 contra DÍA 100 ----------
const Lado: React.FC<{ x: number; pose: Pose; frame: number; cara: Cara; color: string; dia: string; valor: string; extra?: React.ReactNode; entra: number; fuerte?: boolean; unidad?: string }> = ({ x, pose, frame, cara, color, dia, valor, extra, entra, fuerte, unidad }) => {
  const s = 0.6;
  return (
    <g opacity={entra}>
      <g transform={`translate(${x - 540 * s} ${1170 - 1500 * s + (1 - entra) * 120}) scale(${s})`}>
        {extra}
        <Figura pose={pose} frame={frame} cara={cara} tiembla={fuerte ? 0 : 1.1} rayos={fuerte} />
      </g>
      <rect x={x - 215} y={1195} width={430} height={220} rx="26" fill="rgba(0,0,0,0.78)" stroke={color} strokeWidth="6" />
      <text x={x} y={1262} textAnchor="middle" fontFamily={ANTON} fontSize="60" fill={color}>
        {dia}
      </text>
      <text x={x} y={1356} textAnchor="middle" fontFamily={ANTON} fontSize="92" fill="#fff">
        {valor}
      </text>
      {unidad ? (
        <text x={x} y={1398} textAnchor="middle" fontFamily={MONO} fontWeight="700" fontSize="24" fill="rgba(255,255,255,0.75)">
          {unidad}
        </text>
      ) : null}
    </g>
  );
};

export const Versus: React.FC<{ frame: number; a: Pose; b: Pose; caraA?: Cara; caraB?: Cara; metrica: Metrica; ini: number; meta: number; sufijo?: string; extraA?: React.ReactNode; extraB?: React.ReactNode }> = ({ frame, a, b, caraA = "rendido", caraB = "sonrisa", metrica, ini, meta, sufijo = "", extraA, extraB }) => {
  const { fps } = useVideoConfig();
  const ea = spring({ frame, fps, config: { damping: 12, stiffness: 220 } });
  const eb = spring({ frame: frame - 5, fps, config: { damping: 12, stiffness: 220 } });
  const vs = spring({ frame: frame - 9, fps, config: { damping: 7, stiffness: 260 } });
  const fmt = (v: number) => formato(metrica, v);
  return (
    <AbsoluteFill style={{ backgroundColor: "#0b0b0d" }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <defs>
          <linearGradient id="vsRojo" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#3a0b14" />
            <stop offset="1" stopColor="#14060a" />
          </linearGradient>
          <linearGradient id="vsOro" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#3b2a08" />
            <stop offset="1" stopColor="#120d04" />
          </linearGradient>
        </defs>
        <polygon points="0,0 590,0 490,1920 0,1920" fill="url(#vsRojo)" />
        <polygon points="590,0 1080,0 1080,1920 490,1920" fill="url(#vsOro)" />
        <line x1="590" y1="0" x2="490" y2="1920" stroke="#fff" strokeWidth="8" />
        <FiltrosFigura />
        <Lado x={280} pose={a} frame={frame} cara={caraA} color="#ff5a6e" dia="DÍA 1" valor={fmt(ini)} extra={extraA} entra={ea} unidad={sufijo} />
        <Lado x={810} pose={b} frame={frame} cara={caraB} color="#ffd27a" dia="DÍA 100" valor={fmt(meta)} extra={extraB} entra={eb} fuerte unidad={sufijo} />
        <g transform={`translate(540 860) scale(${vs}) rotate(${-8 + Math.sin(frame / 4) * 3})`}>
          <circle r="92" fill="#fff" stroke="#000" strokeWidth="10" />
          <text y="36" textAnchor="middle" fontFamily={ANTON} fontSize="104" fill="#0b0b0d">
            VS
          </text>
        </g>
      </svg>
    </AbsoluteFill>
  );
};
