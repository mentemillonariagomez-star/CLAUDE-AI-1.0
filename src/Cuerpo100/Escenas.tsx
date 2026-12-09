import { createContext, useContext } from "react";
// Fondos y escenas del formato "100 días": sala, músculo, columna y hoja de registro.
import { interpolate, random, spring } from "remotion";
import { loadFont as loadAnton } from "@remotion/google-fonts/Anton";
import { loadFont as loadMono } from "@remotion/google-fonts/SpaceMono";

export const { fontFamily: ANTON } = loadAnton("normal", { weights: ["400"], subsets: ["latin", "latin-ext"] });
export const { fontFamily: MONO } = loadMono("normal", { weights: ["400", "700"], subsets: ["latin", "latin-ext"] });

export const W = 1080;
export const H = 1920;
export const SUBIR = -90; // la sala se sube para dejar libre la zona de la descripción de TikTok

// Segundos aguantados por día (para la gráfica y el cronómetro)
export const segundos = (d: number) => Math.min(60, Math.round(19 + 41 * Math.pow(Math.min(1, (d - 1) / 74), 0.7)));
export const reloj = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

// Métrica del hábito: tiempo (segundos), pasos, antojos (0-10, baja), reps, o una cuenta genérica
// definida en el guion: {fmt: "seg"|"num"|"dec"|"hora", ini, meta, sufijo?, etiqueta?}
export type Cuenta = { fmt: "seg" | "num" | "dec" | "hora"; ini: number; meta: number; sufijo?: string; etiqueta?: string };
export type Metrica = "tiempo" | "pasos" | "antojos" | "reps" | Cuenta;
const esCuenta = (m: Metrica): m is Cuenta => typeof m === "object";
const curva = (d: number) => Math.pow(Math.min(1, (d - 1) / 70), 0.7);
const redondea = (c: Cuenta, v: number) => (c.fmt === "dec" ? Math.round(v * 10) / 10 : c.fmt === "hora" ? Math.round(v / 5) * 5 : Math.round(v));
export const valorDia = (m: Metrica, d: number) =>
  esCuenta(m) ? redondea(m, m.ini + (m.meta - m.ini) * curva(d)) : m === "reps" ? Math.min(100, Math.round(40 + 60 * Math.pow(Math.min(1, (d - 1) / 70), 0.7))) : m === "pasos" ? Math.min(10000, Math.round((5000 + 5000 * Math.pow(Math.min(1, (d - 1) / 70), 0.6)) / 100) * 100) : m === "antojos" ? Math.max(0, Math.round(10 * (1 - Math.pow((d - 1) / 99, 0.45)))) : segundos(d);
const fmtCuenta = (c: Cuenta, v: number) =>
  c.fmt === "seg" ? reloj(v) : c.fmt === "dec" ? (Math.round(v * 10) / 10).toFixed(1).replace(".", ",") : c.fmt === "hora" ? `${Math.floor(Math.round(v) / 60)}:${String(Math.round(v) % 60).padStart(2, "0")}` : Math.round(v).toLocaleString("es-ES").replace(/\s/g, ".");
export const formato = (m: Metrica, v: number) => (esCuenta(m) ? fmtCuenta(m, v) : m === "reps" ? `${Math.round(v)}` : m === "pasos" ? Math.round(v).toLocaleString("es-ES").replace(/\s/g, ".") : m === "antojos" ? `${Math.round(v)}/10` : reloj(v));
export const metaMetrica = (m: Metrica) => (esCuenta(m) ? m.sufijo ?? "" : m === "reps" ? "/100" : m === "pasos" ? "/10.000" : m === "antojos" ? "ANTOJOS" : "/1:00");
export const etiquetaMetrica = (m: Metrica) => (esCuenta(m) ? m.etiqueta ?? "" : m === "antojos" ? "ANTOJOS" : "");
export const logrado = (m: Metrica, v: number) => (esCuenta(m) ? (m.meta >= m.ini ? v >= m.meta - 1e-6 : v <= m.meta + 1e-6) : m === "reps" ? v >= 100 : m === "pasos" ? v >= 10000 : m === "antojos" ? v <= 0 : v >= 60);
export const fraccion = (m: Metrica, v: number) => (esCuenta(m) ? Math.max(0, m.meta >= m.ini ? v / m.meta : v / m.ini) : m === "reps" ? v / 100 : m === "pasos" ? v / 10000 : m === "antojos" ? v / 10 : v / 60);
const normGrafica = (m: Metrica, v: number) => {
  if (esCuenta(m)) {
    const lo = Math.min(m.ini, m.meta), hi = Math.max(m.ini, m.meta);
    return 0.1 + (0.8 * (v - lo)) / (hi - lo || 1);
  }
  return m === "reps" ? (v - 30) / 70 : m === "pasos" ? (v - 4000) / 6000 : m === "antojos" ? v / 10 : (v - 15) / 45;
};

export const Ladrillos: React.FC<{ id: string; color?: string }> = ({ id, color = "#2a2c30" }) => (
  <>
    <defs>
      <pattern id={id} width="150" height="70" patternUnits="userSpaceOnUse">
        <rect width="150" height="70" fill={color} />
        <path d="M0 0 H150 M0 35 H150 M75 0 V35 M0 35 V70 M150 35 V70" stroke="#1b1c1f" strokeWidth="5" />
        <rect x="6" y="40" width="60" height="26" fill="#ffffff" opacity="0.02" />
        <rect x="84" y="6" width="58" height="24" fill="#000" opacity="0.05" />
      </pattern>
      <radialGradient id={id + "v"} cx="50%" cy="38%" r="75%">
        <stop offset="0%" stopColor="#000" stopOpacity="0" />
        <stop offset="100%" stopColor="#000" stopOpacity="0.7" />
      </radialGradient>
      <radialGradient id={id + "l"} cx="50%" cy="0%" r="70%">
        <stop offset="0%" stopColor="#ffe9c2" stopOpacity="0.18" />
        <stop offset="100%" stopColor="#ffe9c2" stopOpacity="0" />
      </radialGradient>
    </defs>
    <rect width={W} height={H} fill={`url(#${id})`} />
  </>
);

// ---------- SALA ----------
export const Sala: React.FC<{ dia: number; children: React.ReactNode; sombraFig: React.ReactNode; cartel?: string }> = ({ dia, children, sombraFig, cartel = "1 MIN PLANCHA" }) => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
    <Ladrillos id="lad" />
    <g transform={`translate(0 ${SUBIR})`}>
      {/* ventana con ciudad */}
      <rect x="700" y="250" width="310" height="360" rx="6" fill="#0e1424" stroke="#3a3d44" strokeWidth="16" />
      <rect x="708" y="258" width="294" height="344" fill="url(#cielo)" />
      <defs>
        <linearGradient id="cielo" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0b1020" />
          <stop offset="100%" stopColor="#2b2340" />
        </linearGradient>
      </defs>
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const h = 120 + random(`ed${i}`) * 170;
        const x = 712 + i * 50;
        return (
          <g key={i}>
            <rect x={x} y={602 - h} width="44" height={h} fill="#141826" />
            {Array.from({ length: 8 }).map((_, j) =>
              random(`v${i}${j}`) > 0.55 && 610 - h + j * 22 < 595 ? (
                <rect key={j} x={x + 8 + (j % 2) * 18} y={612 - h + j * 20} width="8" height="8" fill="#ffd27a" opacity="0.7" />
              ) : null,
            )}
          </g>
        );
      })}
      <line x1="855" y1="250" x2="855" y2="610" stroke="#3a3d44" strokeWidth="10" />
      {/* reloj */}
      <circle cx="160" cy="230" r="56" fill="#e9e6df" stroke="#55585e" strokeWidth="10" />
      <line x1="160" y1="230" x2="160" y2="192" stroke="#222" strokeWidth="6" strokeLinecap="round" />
      <line x1="160" y1="230" x2="188" y2="244" stroke="#222" strokeWidth="6" strokeLinecap="round" />
      {/* cartel de registro */}
      <g transform="translate(70 360) rotate(-2)">
        <rect width="250" height="320" fill="#ece4d2" />
        <rect x="90" y="-14" width="70" height="26" fill="#e8d48a" opacity="0.8" />
        <text x="125" y="44" textAnchor="middle" fontFamily={ANTON} fontSize="30" fill="#2a2420">{cartel}</text>
        <text x="125" y="70" textAnchor="middle" fontFamily={MONO} fontSize="13" fill="#c0392b" letterSpacing="3">100 DÍAS</text>
        {Array.from({ length: 100 }).map((_, i) => {
          const x = 25 + (i % 10) * 20;
          const y = 88 + Math.floor(i / 10) * 21;
          return (
            <g key={i}>
              <rect x={x} y={y} width="20" height="21" fill="none" stroke="#b9ae98" strokeWidth="1" />
              {i < dia - 1 ? <path d={`M${x + 4} ${y + 4} l12 13 M${x + 16} ${y + 4} l-12 13`} stroke="#c0392b" strokeWidth="2.5" /> : null}
            </g>
          );
        })}
      </g>
      {/* sombra del muñeco en la pared */}
      <g opacity="0.45" filter="url(#desenfoque)" transform="translate(-150 -170) scale(1.18)">
        {sombraFig}
      </g>
      {/* suelo */}
      <rect x="0" y="1500" width={W} height={H - 1500 - SUBIR} fill="#1d1a18" />
      <rect x="0" y="1488" width={W} height="16" fill="#3a3533" />
      {[1560, 1640, 1740].map((y) => (
        <line key={y} x1="0" y1={y} x2={W} y2={y} stroke="#141110" strokeWidth="4" />
      ))}
      {/* esterilla */}
      <path d="M120 1500 L960 1500 L1010 1556 L70 1556 Z" fill="#167a7a" />
      <path d="M70 1556 L1010 1556 L1010 1568 L70 1568 Z" fill="#0e5454" />
      {/* mancuerna y planta */}
      <g transform="translate(985 1420)">
        <path d="M0 80 L-30 -40 Q0 -90 30 -40 Z" fill="#2e6b45" />
        <path d="M0 80 L-55 -10 M0 80 L50 0 M0 80 L5 -70" stroke="#3f8f5c" strokeWidth="14" strokeLinecap="round" />
        <rect x="-35" y="40" width="70" height="60" rx="8" fill="#6b4a3a" />
      </g>
      <g transform="translate(40 1452)">
        <rect x="0" y="0" width="22" height="48" rx="6" fill="#b3283a" />
        <rect x="22" y="18" width="40" height="12" fill="#888" />
        <rect x="62" y="0" width="22" height="48" rx="6" fill="#b3283a" />
      </g>
      {children}
    </g>
    <rect width={W} height={H} fill="url(#ladl)" />
    <rect width={W} height={H} fill="url(#ladv)" />
  </svg>
);

// ---------- CRONÓMETRO / CONTADOR ----------
export const Crono: React.FC<{ dia: number; s: number; ok?: boolean; fallo?: boolean; metrica?: Metrica }> = ({ dia, s, ok, fallo, metrica = "tiempo" }) => {
  const color = fallo ? "#ff5a6e" : ok ? "#7dffb0" : "#fff";
  const baja = metrica === "antojos" || (typeof metrica === "object" && metrica.meta < metrica.ini);
  const barra = fallo ? "#ff5a6e" : ok ? "#7dffb0" : baja ? "#ff9db0" : "#7fe3ff";
  return (
    <div style={{ position: "absolute", left: 48, top: 1060, minWidth: 330, padding: "18px 24px 20px", borderRadius: 22, background: "rgba(14,16,20,0.82)", border: "2px solid rgba(255,255,255,0.12)", fontFamily: MONO, color: "#fff" }}>
      <div style={{ fontSize: 24, letterSpacing: 3, color: "#7fe3ff" }}>◷ DÍA {dia} / 100</div>
      <div style={{ display: "flex", alignItems: "baseline", gap: 10, marginTop: 4 }}>
        {etiquetaMetrica(metrica) ? <span style={{ fontSize: 26, opacity: 0.7, letterSpacing: 2 }}>{etiquetaMetrica(metrica)}</span> : null}
        <span style={{ fontFamily: ANTON, fontSize: 92, lineHeight: 1, color }}>{formato(metrica, s)}</span>
        {metrica !== "antojos" && metaMetrica(metrica) ? <span style={{ fontSize: 30, opacity: 0.6 }}>{metaMetrica(metrica)}</span> : null}
        {ok ? <span style={{ fontFamily: ANTON, fontSize: 60, color: "#7dffb0" }}>✓</span> : null}
      </div>
      <div style={{ height: 8, borderRadius: 4, background: "rgba(255,255,255,0.15)", marginTop: 12 }}>
        <div style={{ width: `${Math.min(1, fraccion(metrica, s)) * 100}%`, height: 8, borderRadius: 4, background: barra }} />
      </div>
    </div>
  );
};

// ---------- MÚSCULO ----------
export const Musculo: React.FC<{ frame: number; modo: string; etiqueta: string }> = ({ frame, modo, etiqueta }) => {
  const repara = modo === "repara";
  const grosor = repara ? interpolate(frame, [0, 18], [1, 1.35], { extrapolateRight: "clamp" }) : 1;
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      <defs>
        <radialGradient id="mfondo" cx="50%" cy="45%" r="70%">
          <stop offset="0%" stopColor={repara ? "#3d1626" : "#4a0f22"} />
          <stop offset="100%" stopColor="#0d0207" />
        </radialGradient>
        <linearGradient id="fibra" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ff8fa6" />
          <stop offset="45%" stopColor="#d23c5e" />
          <stop offset="100%" stopColor="#6e1230" />
        </linearGradient>
        <pattern id="estrias" width="22" height="200" patternUnits="userSpaceOnUse">
          <rect x="0" width="5" height="200" fill="#ffffff" opacity="0.13" />
        </pattern>
        <filter id="mglow" x="-20%" y="-50%" width="140%" height="200%">
          <feGaussianBlur stdDeviation="10" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <rect width={W} height={H} fill="url(#mfondo)" />
      <g transform="translate(540 980) rotate(-24)">
        {Array.from({ length: 7 }).map((_, i) => {
          const y = (i - 3) * 118 * grosor;
          const sacude = repara ? 0 : Math.sin(frame * 2.3 + i * 1.7) * 9 + (random(`m${i}${Math.floor(frame / 2)}`) - 0.5) * 10;
          const h = 92 * grosor;
          return (
            <g key={i} transform={`translate(${sacude * 0.4} ${y + sacude})`} filter={repara ? "url(#mglow)" : undefined}>
              <rect x={-900} y={-h / 2} width={1800} height={h} rx={h / 2} fill="url(#fibra)" stroke={repara ? "#ffd27a" : "#2a0612"} strokeWidth={repara ? 6 : 4} />
              <rect x={-900} y={-h / 2} width={1800} height={h} rx={h / 2} fill="url(#estrias)" />
              {!repara
                ? [0, 1, 2].map((k) => {
                    const x = -380 + random(`c${i}${k}`) * 760;
                    const on = (frame + i * 3 + k * 5) % 14 < 6;
                    return on ? (
                      <path key={k} d={`M${x} ${-h / 2 + 8} l14 22 l-12 14 l16 24`} stroke="#fff" strokeWidth="5" fill="none" strokeLinecap="round" />
                    ) : null;
                  })
                : null}
            </g>
          );
        })}
      </g>
      {Array.from({ length: 26 }).map((_, i) => {
        const y = (random(`py${i}`) * H - frame * (2 + random(`pv${i}`) * 3) + H) % H;
        return <circle key={i} cx={random(`px${i}`) * W} cy={y} r={2 + random(`pr${i}`) * 5} fill={repara ? "#ffd27a" : "#ff9db0"} opacity={0.35} />;
      })}
      <Etiqueta texto={etiqueta} />
    </svg>
  );
};

// ---------- COLUMNA ----------
export const Columna: React.FC<{ frame: number; fps: number; modo: string; etiqueta: string }> = ({ frame, fps, modo, etiqueta }) => {
  const blind = modo === "blindada";
  const enderezar = blind ? spring({ frame, fps, config: { damping: 14 } }) : 0;
  const faja = blind ? 1 : interpolate(frame, [4, 26], [0, 0.65], { extrapolateRight: "clamp", extrapolateLeft: "clamp" });
  const vert = Array.from({ length: 11 });
  const pos = (i: number) => {
    const y = 470 + i * 82;
    const curva = Math.sin((i / 10) * Math.PI * 1.6 + 0.4) * 70 * (1 - enderezar);
    return [540 + curva, y] as const;
  };
  const anillo = (yy: number, k: number, mitad: "atras" | "delante") => {
    const largo = Math.PI * (260 + 60);
    return (
      <path
        key={k + mitad}
        d={mitad === "atras" ? `M ${280} ${yy} A 260 62 0 0 1 ${800} ${yy}` : `M ${280} ${yy} A 260 62 0 0 0 ${800} ${yy}`}
        stroke="#5ee7ff"
        strokeWidth={mitad === "atras" ? 10 : 18}
        opacity={mitad === "atras" ? 0.35 : 0.95}
        fill="none"
        strokeLinecap="round"
        strokeDasharray={largo}
        strokeDashoffset={largo * (1 - faja)}
        filter="url(#cglow)"
      />
    );
  };
  const ys = [1050, 1150, 1250];
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      <defs>
        <radialGradient id="cfondo" cx="50%" cy="50%" r="70%">
          <stop offset="0%" stopColor="#14254a" />
          <stop offset="100%" stopColor="#040814" />
        </radialGradient>
        <linearGradient id="hueso" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f4ecd9" />
          <stop offset="100%" stopColor="#b9a888" />
        </linearGradient>
        <filter id="cglow" x="-20%" y="-50%" width="140%" height="200%">
          <feGaussianBlur stdDeviation="9" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <rect width={W} height={H} fill="url(#cfondo)" />
      {/* contorno del cuerpo */}
      <path d="M300 380 Q250 900 290 1420 L790 1420 Q830 900 780 380" fill="none" stroke="#5ee7ff" strokeOpacity="0.18" strokeWidth="4" strokeDasharray="10 12" />
      {ys.map((y, k) => anillo(y, k, "atras"))}
      {vert.map((_, i) => {
        const [x, y] = pos(i);
        const lumbar = i >= 7;
        const presion = !blind && lumbar ? 0.5 + Math.sin(frame / 3 + i) * 0.3 : 0;
        return (
          <g key={i}>
            {i < 10 ? <rect x={x - 52} y={y + 54} width={104} height={22} rx={10} fill={presion ? "#ff4d6d" : "#e88aa0"} opacity={0.85} /> : null}
            {presion ? <circle cx={x} cy={y + 64} r={40} fill="#ff4d6d" opacity={presion * 0.45} filter="url(#cglow)" /> : null}
            <rect x={x - 80} y={y} width={160} height={54} rx={18} fill="url(#hueso)" stroke="#5c4c36" strokeWidth={4} />
            <rect x={x - 120} y={y + 16} width={240} height={18} rx={9} fill="url(#hueso)" opacity={0.85} />
          </g>
        );
      })}
      {ys.map((y, k) => anillo(y, k, "delante"))}
      {blind
        ? Array.from({ length: 10 }).map((_, i) => {
            const a = (i / 10) * Math.PI * 2 + frame / 12;
            return <circle key={i} cx={540 + Math.cos(a) * 300} cy={1150 + Math.sin(a) * 90} r={6} fill="#bff4ff" opacity={0.8} />;
          })
        : null}
      <Etiqueta texto={etiqueta} />
    </svg>
  );
};

// En el formato PRO los subtítulos ocupan la franja baja: la etiqueta baja un poco
export const EtiquetaY = createContext(1580);
export const Etiqueta: React.FC<{ texto: string }> = ({ texto }) => {
  const y = useContext(EtiquetaY);
  return (
    <g>
      <text x="70" y={y} fontFamily={MONO} fontSize="24" fill="#ffffff" opacity="0.75" letterSpacing="4">
        {texto}
      </text>
      <line x1="70" y1={y + 16} x2="200" y2={y + 16} stroke="#fff" strokeOpacity="0.5" strokeWidth="2" />
    </g>
  );
};

// ---------- HOJA DE REGISTRO ----------
export const Hoja: React.FC<{ frame: number; fps: number; dia: number; habito: string; subtitulo: string; grafica: string; metrica?: Metrica }> = ({ frame, fps, dia, habito, subtitulo, grafica, metrica = "tiempo" }) => {
  const x0 = 210;
  const y0 = 690;
  const c = 66;
  const nuevos = 6;
  const s = valorDia(metrica, dia);
  const entra = spring({ frame, fps, config: { damping: 15 } });
  const lineaProg = interpolate(frame, [4, 26], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const puntos = Array.from({ length: dia }, (_, i) => {
    const d = i + 1;
    return [190 + (d / 100) * 700, 1560 - normGrafica(metrica, valorDia(metrica, d)) * 150] as const;
  });
  const visibles = puntos.slice(0, Math.max(2, Math.round(puntos.length * (0.7 + 0.3 * lineaProg))));
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      <Ladrillos id="lad2" color="#25272b" />
      <g transform={`translate(0 ${(1 - entra) * 60}) rotate(${-1 + entra} 540 1000)`}>
        <rect x="118" y="432" width="844" height="1270" fill="#000" opacity="0.4" transform="translate(14 18)" />
        <rect x="118" y="432" width="844" height="1270" fill="#efe7d4" />
        <rect x="118" y="432" width="844" height="1270" fill="url(#papel)" />
        <defs>
          <linearGradient id="papel" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fff" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#a08c6a" stopOpacity="0.25" />
          </linearGradient>
        </defs>
        <rect x="470" y="410" width="140" height="44" fill="#e8d48a" opacity="0.85" />
        <text x="540" y="545" textAnchor="middle" fontFamily={ANTON} fontSize="76" fill="#231d1a">
          {habito}
        </text>
        <text x="540" y="600" textAnchor="middle" fontFamily={MONO} fontSize="26" fill="#c0392b" letterSpacing="7">
          {subtitulo}
        </text>
        {Array.from({ length: 100 }).map((_, i) => {
          const x = x0 + (i % 10) * c;
          const y = y0 + Math.floor(i / 10) * c;
          const d = i + 1;
          const hecho = d < dia || (d === dia && dia === 100);
          const reciente = d > dia - nuevos;
          const trazo = reciente ? interpolate(frame, [(d - (dia - nuevos)) * 3, (d - (dia - nuevos)) * 3 + 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 1;
          return (
            <g key={i}>
              <rect x={x} y={y} width={c} height={c} fill="none" stroke="#b5aa94" strokeWidth="2" />
              <text x={x + 5} y={y + 15} fontFamily={MONO} fontSize="11" fill="#9d927c">
                {d}
              </text>
              {hecho ? (
                <path d={`M${x + 14} ${y + 14} L${x + c - 14} ${y + c - 14} M${x + c - 14} ${y + 14} L${x + 14} ${y + c - 14}`} stroke="#c0392b" strokeWidth="6" strokeLinecap="round" strokeDasharray="120" strokeDashoffset={120 * (1 - trazo)} />
              ) : null}
              {d === dia ? <rect x={x + 3} y={y + 3} width={c - 6} height={c - 6} fill="none" stroke="#f0a020" strokeWidth="5" /> : null}
            </g>
          );
        })}
        <text x="190" y="1410" fontFamily={MONO} fontSize="20" fill="#8a7f6a" letterSpacing="5">
          {grafica}
        </text>
        <line x1="190" y1="1560" x2="890" y2="1560" stroke="#b5aa94" strokeWidth="2" />
        <line x1="190" y1="1410" x2="890" y2="1410" stroke="#b5aa94" strokeWidth="2" strokeDasharray="6 8" />
        <polyline points={visibles.map((p) => p.join(",")).join(" ")} fill="none" stroke="#c0392b" strokeWidth="7" strokeLinejoin="round" strokeLinecap="round" />
        <text x="190" y="1665" fontFamily={ANTON} fontSize="74" fill="#c0392b">
          {etiquetaMetrica(metrica) ? `${etiquetaMetrica(metrica)} ${formato(metrica, s)}` : formato(metrica, s)} {metaMetrica(metrica) && metrica !== "antojos" && !metaMetrica(metrica).startsWith("/") ? metaMetrica(metrica) : ""} {logrado(metrica, s) ? "✓" : ""}
        </text>
      </g>
      <g transform={`translate(${940 + Math.sin(frame / 4) * 6} ${1300 + Math.cos(frame / 5) * 8}) rotate(25)`}>
        <rect x="-14" y="-120" width="28" height="140" rx="6" fill="#222" />
        <rect x="-14" y="-40" width="28" height="22" fill="#c0392b" />
        <path d="M-14 20 L0 52 L14 20 Z" fill="#555" />
      </g>
      <rect width={W} height={H} fill="url(#lad2v)" opacity="0.6" />
    </svg>
  );
};
