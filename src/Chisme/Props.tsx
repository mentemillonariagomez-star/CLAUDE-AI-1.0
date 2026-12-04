// Objetos y fondos para "Chisme de crianza".
import { interpolate, random, spring } from "remotion";
import { loadFont } from "@remotion/google-fonts/Poppins";

export const { fontFamily: POPPINS } = loadFont("normal", { weights: ["400", "600", "800"], subsets: ["latin", "latin-ext"] });
export const W = 1080;
export const H = 1920;

export const pop = (frame: number, fps: number, delay = 0) => spring({ frame: frame - delay, fps, config: { damping: 12, stiffness: 180 } });

// ---------- fondos ----------
export const Fondo: React.FC<{ frame: number; tono?: "morado" | "noche" | "calido" }> = ({ frame, tono = "morado" }) => {
  const c = tono === "noche" ? ["#16234a", "#060b1c", "#5b7bd6"] : tono === "calido" ? ["#c2566e", "#3a1022", "#ffb27a"] : ["#5a2a86", "#1a0b2e", "#d06bd8"];
  return (
    <svg width={W} height={H} style={{ position: "absolute" }}>
      <defs>
        <radialGradient id={`fg${tono}`} cx="50%" cy="40%" r="80%">
          <stop offset="0%" stopColor={c[0]} />
          <stop offset="100%" stopColor={c[1]} />
        </radialGradient>
        <radialGradient id={`bk${tono}`}>
          <stop offset="0%" stopColor={c[2]} stopOpacity="1" />
          <stop offset="55%" stopColor={c[2]} stopOpacity="0.6" />
          <stop offset="100%" stopColor={c[2]} stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width={W} height={H} fill={`url(#fg${tono})`} />
      <g>
        {Array.from({ length: 22 }).map((_, i) => {
          const x = random(`bx${i}`) * W;
          const y = (random(`by${i}`) * H + frame * (0.3 + random(`bv${i}`) * 0.6)) % H;
          return <circle key={i} cx={x} cy={y} r={45 + random(`br${i}`) * 80} fill={`url(#bk${tono})`} opacity={0.15 + random(`bo${i}`) * 0.18} />;
        })}
      </g>
    </svg>
  );
};

// ---------- insignia (chip sobre el pecho) ----------
export const Chip: React.FC<{ texto: string; x: number; y: number; s: number; color?: string; fondo?: string; tam?: number }> = ({ texto, x, y, s, color = "#ffd166", fondo = "rgba(20,12,40,0.88)", tam = 58 }) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      transform: `translate(-50%,-50%) scale(${s})`,
      background: fondo,
      color,
      fontFamily: POPPINS,
      fontWeight: 800,
      fontSize: tam,
      padding: "10px 30px",
      borderRadius: 22,
      border: `4px solid ${color}`,
      whiteSpace: "nowrap",
      boxShadow: "0 10px 30px rgba(0,0,0,0.4)",
    }}
  >
    {texto}
  </div>
);

// ---------- tarjeta de crédito ----------
export const Tarjeta: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const p = pop(frame, fps);
  const monto = Math.round(interpolate(frame, [6, 30], [0, 400], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  return (
    <div style={{ position: "absolute", left: 540, top: 1050, transform: `translate(-50%,-50%) scale(${p}) rotate(${-6 + p * 4}deg)` }}>
      <div style={{ width: 640, height: 400, borderRadius: 36, background: "linear-gradient(135deg,#ffcf4d,#f08a24 60%,#c2410c)", boxShadow: "0 30px 60px rgba(0,0,0,0.45)", position: "relative", fontFamily: POPPINS, color: "#fff" }}>
        <div style={{ position: "absolute", left: 50, top: 60, width: 90, height: 70, borderRadius: 12, background: "linear-gradient(135deg,#fff3c4,#d9a93a)" }} />
        <div style={{ position: "absolute", left: 50, top: 190, fontSize: 40, letterSpacing: 6, fontWeight: 600 }}>•••• •••• •••• 4821</div>
        <div style={{ position: "absolute", left: 50, top: 290, fontSize: 30, fontWeight: 600, opacity: 0.9 }}>PAPÁ</div>
        <div style={{ position: "absolute", right: 40, top: 40, fontSize: 30, fontWeight: 800 }}>VISA</div>
      </div>
      <div style={{ position: "absolute", left: "50%", top: -150, transform: "translateX(-50%)", fontFamily: POPPINS, fontWeight: 800, fontSize: 130, color: "#ff4d6d", textShadow: "0 8px 0 #3a0a14" }}>-${monto}</div>
    </div>
  );
};

// ---------- consola portátil ----------
export const Consola: React.FC<{ frame: number; fps: number; tachada?: boolean; candado?: boolean; escala?: number }> = ({ frame, fps, tachada, candado, escala = 1 }) => {
  const p = pop(frame, fps);
  const x = tachada ? pop(frame, fps, 8) : 0;
  return (
    <svg width="560" height="320" viewBox="0 0 560 320" style={{ overflow: "visible", transform: `scale(${p * escala})` }}>
      <rect x="10" y="20" width="540" height="280" rx="120" fill="#2c2c3a" />
      <rect x="150" y="50" width="260" height="190" rx="18" fill="#111" />
      <rect x="162" y="62" width="236" height="166" rx="10" fill={tachada ? "#1d1d2a" : "#38bdf8"} />
      {!tachada ? (
        <g>
          <circle cx="240" cy="150" r="30" fill="#facc15" />
          <circle cx="320" cy="130" r="18" fill="#facc15" opacity="0.8" />
          <text x="280" y="210" textAnchor="middle" fontFamily={POPPINS} fontWeight="800" fontSize="28" fill="#fff">+400</text>
        </g>
      ) : null}
      <rect x="55" y="140" width="60" height="20" rx="6" fill="#ddd" />
      <rect x="75" y="120" width="20" height="60" rx="6" fill="#ddd" />
      <circle cx="470" cy="130" r="18" fill="#ef4444" />
      <circle cx="505" cy="165" r="18" fill="#22c55e" />
      <circle cx="435" cy="165" r="18" fill="#3b82f6" />
      {tachada ? (
        <g transform={`scale(${x})`} style={{ transformOrigin: "280px 160px" }}>
          <path d="M120 40 L440 280 M440 40 L120 280" stroke="#ff2d55" strokeWidth="34" strokeLinecap="round" />
        </g>
      ) : null}
      {candado ? (
        <g transform="translate(240 90)">
          <rect x="0" y="50" width="80" height="70" rx="12" fill="#fbbf24" />
          <path d="M14 52 V30 a26 26 0 0 1 52 0 V52" stroke="#fbbf24" strokeWidth="14" fill="none" />
        </g>
      ) : null}
    </svg>
  );
};

// ---------- monedas que vuelan ----------
export const Monedas: React.FC<{ frame: number; n?: number; cx?: number; cy?: number }> = ({ frame, n = 10, cx = 540, cy = 1100 }) => (
  <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0 }}>
    {Array.from({ length: n }).map((_, i) => {
      const t = ((frame + i * 6) % 40) / 40;
      const a = random(`ma${i}`) * Math.PI - Math.PI;
      const r = 120 + t * 420;
      return (
        <g key={i} opacity={1 - t} transform={`translate(${cx + Math.cos(a) * r} ${cy + Math.sin(a) * r * 0.9})`}>
          <circle r="28" fill="#facc15" stroke="#b45309" strokeWidth="5" />
          <text y="11" textAnchor="middle" fontFamily={POPPINS} fontWeight="800" fontSize="30" fill="#b45309">$</text>
        </g>
      );
    })}
  </svg>
);

// ---------- teléfono ----------
export const Telefono: React.FC<{ frame: number; fps: number; children: React.ReactNode; y?: number; escala?: number }> = ({ frame, fps, children, y = 1180, escala = 1 }) => {
  const p = pop(frame, fps);
  return (
    <div style={{ position: "absolute", left: 540, top: y, transform: `translate(-50%,-50%) translateY(${(1 - p) * 300}px) scale(${escala})`, opacity: Math.min(1, p * 1.5) }}>
      <div style={{ width: 560, height: 960, borderRadius: 70, background: "#111827", padding: 22, boxShadow: "0 40px 80px rgba(0,0,0,0.55)" }}>
        <div style={{ width: "100%", height: "100%", borderRadius: 52, background: "#f4f1fa", overflow: "hidden", position: "relative", fontFamily: POPPINS }}>
          <div style={{ position: "absolute", left: "50%", top: 18, transform: "translateX(-50%)", width: 150, height: 36, borderRadius: 18, background: "#111827" }} />
          <div style={{ paddingTop: 80 }}>{children}</div>
        </div>
      </div>
    </div>
  );
};

export const CorreoBanco: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const p = pop(frame, fps, 8);
  return (
    <div style={{ padding: "0 30px" }}>
      <div style={{ fontSize: 30, fontWeight: 800, color: "#1f1033" }}>Correo</div>
      <div style={{ marginTop: 26, background: "#fff", borderRadius: 26, padding: 28, boxShadow: "0 8px 24px rgba(0,0,0,0.1)", transform: `scale(${0.9 + p * 0.1})`, opacity: p }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div style={{ width: 56, height: 56, borderRadius: 28, background: "#1d4ed8", color: "#fff", fontWeight: 800, fontSize: 30, display: "flex", alignItems: "center", justifyContent: "center" }}>B</div>
          <div style={{ fontSize: 28, fontWeight: 800, color: "#1f1033" }}>Tu Banco</div>
        </div>
        <div style={{ marginTop: 20, fontSize: 30, fontWeight: 600, color: "#1f1033" }}>Cargo aprobado</div>
        <div style={{ marginTop: 6, fontSize: 64, fontWeight: 800, color: "#e11d48" }}>$400.00</div>
        <div style={{ marginTop: 6, fontSize: 24, color: "#6b6280" }}>Tienda del videojuego · 23:14</div>
      </div>
    </div>
  );
};

export const CuentaJuego: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => (
  <div style={{ padding: "0 30px", color: "#1f1033" }}>
    <div style={{ fontSize: 30, fontWeight: 800 }}>Mi cuenta del juego</div>
    {[
      ["Compras para mí", "0", "#16a34a"],
      ["Regalos enviados", "15", "#e11d48"],
      ["Monedas regaladas", "40 mil", "#e11d48"],
    ].map(([a, b, c], i) => {
      const p = pop(frame, fps, 6 + i * 6);
      return (
        <div key={a} style={{ marginTop: 24, background: "#fff", borderRadius: 24, padding: "24px 26px", display: "flex", justifyContent: "space-between", alignItems: "center", boxShadow: "0 6px 18px rgba(0,0,0,0.08)", opacity: p, transform: `translateX(${(1 - p) * 60}px)` }}>
          <span style={{ fontSize: 28, fontWeight: 600 }}>{a}</span>
          <span style={{ fontSize: 46, fontWeight: 800, color: c }}>{b}</span>
        </div>
      );
    })}
  </div>
);

export const Chat: React.FC<{ frame: number; fps: number; mensaje?: boolean }> = ({ frame, fps, mensaje }) => {
  const texto = "Si nos das monedas, mañana te dejamos jugar con nosotros en el recreo";
  const n = mensaje ? Math.floor(interpolate(frame, [4, 70], [0, texto.length], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })) : 0;
  const nombres = ["Leo", "Santi", "Mateo"];
  return (
    <div style={{ color: "#1f1033" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "0 24px 18px", borderBottom: "2px solid #e5e0ef" }}>
        <div style={{ width: 60, height: 60, borderRadius: 30, background: "#7c3aed", color: "#fff", fontSize: 30, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center" }}>5B</div>
        <div>
          <div style={{ fontSize: 28, fontWeight: 800 }}>5°B · Recreo</div>
          <div style={{ fontSize: 20, color: "#6b6280" }}>16 participantes</div>
        </div>
      </div>
      <div style={{ padding: 24, display: "flex", flexDirection: "column", gap: 16 }}>
        {nombres.map((nm, i) => {
          const p = pop(frame, fps, i * 5);
          return (
            <div key={nm} style={{ alignSelf: "flex-start", background: "#fff", borderRadius: 22, padding: "14px 20px", fontSize: 24, opacity: p, maxWidth: 380 }}>
              <b style={{ color: ["#e11d48", "#2563eb", "#16a34a"][i] }}>{nm}</b>
              <div>{["gracias x las monedas!!", "yo quiero más jaja", "mañana trae más"][i]}</div>
            </div>
          );
        })}
        {mensaje ? (
          <div style={{ alignSelf: "flex-start", background: "#fde68a", borderRadius: 22, padding: "16px 22px", fontSize: 30, fontWeight: 600, maxWidth: 440, border: "4px solid #f59e0b" }}>
            <b style={{ color: "#b45309" }}>Leo</b>
            <div>
              {texto.slice(0, n)}
              <span style={{ opacity: frame % 16 < 8 ? 1 : 0 }}>|</span>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
};

// ---------- 15 compañeros ----------
export const Companeros: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const colores = ["#f472b6", "#60a5fa", "#34d399", "#fbbf24", "#a78bfa"];
  return (
    <div style={{ position: "absolute", left: 120, top: 640, width: 840, display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 26 }}>
      {Array.from({ length: 15 }).map((_, i) => {
        const p = pop(frame, fps, i * 2);
        const moneda = pop(frame, fps, 10 + i * 2);
        return (
          <div key={i} style={{ position: "relative", height: 150, transform: `scale(${p})` }}>
            <svg width="130" height="130" viewBox="0 0 130 130" style={{ display: "block", margin: "0 auto" }}>
              <circle cx="65" cy="65" r="60" fill={colores[i % 5]} stroke="#fff" strokeWidth="6" />
              <circle cx="47" cy="56" r="7" fill="#2a1a12" />
              <circle cx="83" cy="56" r="7" fill="#2a1a12" />
              <path d={i % 3 === 0 ? "M42 80 Q65 104 88 80 Z" : "M44 80 Q65 96 86 80"} fill={i % 3 === 0 ? "#7a2a2a" : "none"} stroke="#2a1a12" strokeWidth="6" strokeLinecap="round" />
              {i % 4 === 1 ? <rect x="30" y="44" width="70" height="20" rx="8" fill="#111" /> : null}
            </svg>
            <div style={{ position: "absolute", right: 8, top: -6, width: 54, height: 54, borderRadius: 27, background: "#facc15", border: "4px solid #b45309", color: "#b45309", fontFamily: POPPINS, fontWeight: 800, fontSize: 30, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${moneda}) translateY(${(1 - moneda) * -40}px)` }}>$</div>
          </div>
        );
      })}
    </div>
  );
};

// ---------- puerta cerrada ----------
export const Puerta: React.FC<{ frame: number }> = ({ frame }) => (
  <svg width={W} height={H} style={{ position: "absolute" }}>
    <rect width={W} height={H} fill="#5b2a3c" />
    <rect x="0" y="1560" width={W} height="360" fill="#3a1a12" />
    <rect x="250" y="420" width="580" height="1150" rx="10" fill="#2a120c" />
    <rect x="275" y="440" width="530" height="1120" rx="8" fill="#b86b3e" />
    <rect x="330" y="500" width="420" height="440" rx="12" fill="none" stroke="#9a5530" strokeWidth="10" />
    <rect x="330" y="1000" width="420" height="480" rx="12" fill="none" stroke="#9a5530" strokeWidth="10" />
    <circle cx="745" cy="1010" r="22" fill="#fbbf24" />
    <rect x="390" y="640" width="300" height="110" rx="14" fill="#f4f1fa" transform="rotate(-4 540 695)" />
    <text x="540" y="712" textAnchor="middle" fontFamily={POPPINS} fontWeight="800" fontSize="44" fill="#7c3aed" transform="rotate(-4 540 695)">MI CUARTO</text>
    <rect x="275" y="1556" width="530" height="10" fill="#ffd27a" opacity={0.6 + Math.sin(frame / 8) * 0.3} />
    <path d="M275 1566 L170 1920 L910 1920 L805 1566 Z" fill="#ffd27a" opacity="0.12" />
  </svg>
);

// ---------- cama de noche ----------
export const Cama: React.FC<{ frame: number }> = ({ frame }) => (
  <svg width={W} height={H} style={{ position: "absolute" }}>
    <rect x="140" y="1180" width="800" height="740" rx="40" fill="#4c3bb5" />
    <rect x="140" y="1180" width="800" height="90" rx="40" fill="#5c4bd0" />
    {[1300, 1420, 1540].map((y) => (
      <path key={y} d={`M160 ${y} Q 540 ${y + 30} 920 ${y}`} stroke="#3c2d96" strokeWidth="6" fill="none" />
    ))}
    <g transform="translate(760 1360)">
      <rect width="200" height="100" rx="14" fill="#0b0b10" />
      <text x="100" y="72" textAnchor="middle" fontFamily="monospace" fontWeight="700" fontSize="62" fill="#ff3b3b" opacity={frame % 30 < 22 ? 1 : 0.4}>3:00</text>
    </g>
  </svg>
);

// ---------- tarjetas del dilema ----------
export const Dilema: React.FC<{ frame: number; fps: number; lado: "castigo" | "nada" | "ambos" }> = ({ frame, fps, lado }) => {
  const a = lado === "nada" ? 1 : pop(frame, fps);
  const b = lado === "nada" ? pop(frame, fps) : 0;
  const tarjeta = (titulo: string, icono: React.ReactNode, frase: string, s: number, x: number, activa: boolean, color: string) => (
    <div style={{ position: "absolute", left: x, top: 1230, width: 420, transform: `translate(-50%,-50%) scale(${s * (activa ? 1.05 : 0.92)})`, opacity: activa ? 1 : 0.55, background: "#fff4e6", borderRadius: 36, padding: "30px 24px", textAlign: "center", fontFamily: POPPINS, boxShadow: activa ? `0 0 0 8px ${color}, 0 30px 60px rgba(0,0,0,0.4)` : "0 20px 40px rgba(0,0,0,0.3)" }}>
      <div style={{ fontSize: 40, fontWeight: 800, color }}>{titulo}</div>
      <div style={{ height: 220, display: "flex", alignItems: "center", justifyContent: "center" }}>{icono}</div>
      <div style={{ fontSize: 28, fontWeight: 600, color: "#3a2a4a", lineHeight: 1.25 }}>{frase}</div>
    </div>
  );
  return (
    <>
      {tarjeta("SI LO CASTIGA", <Consola frame={30} fps={fps} candado escala={0.6} />, "“el dinero importa más que yo”", a, 300, lado !== "nada", "#e11d48")}
      {lado === "nada" ? tarjeta("SI NO LO CASTIGA", <div style={{ width: 230, height: 145, borderRadius: 20, background: "linear-gradient(135deg,#ffcf4d,#f08a24)", position: "relative" }}><div style={{ position: "absolute", left: 22, top: 30, width: 44, height: 34, borderRadius: 6, background: "#fff3c4" }} /><div style={{ position: "absolute", right: -18, bottom: -18, width: 64, height: 64, borderRadius: 32, background: "#22c55e", color: "#fff", fontWeight: 800, fontSize: 40, display: "flex", alignItems: "center", justifyContent: "center" }}>✓</div></div>, "“puedo tomar lo que no es mío”", b, 780, true, "#2563eb") : null}
    </>
  );
};

// ---------- burbujas de comentarios + sobre ----------
export const Burbujas: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const pos = [
    [150, 820, "#a78bfa"],
    [130, 1000, "#f472b6"],
    [160, 1180, "#fbbf24"],
    [900, 900, "#60a5fa"],
    [920, 1090, "#34d399"],
  ] as const;
  return (
    <>
      {pos.map(([x, y, c], i) => {
        const p = pop(frame, fps, i * 4);
        return (
          <div key={i} style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${p})`, background: "#fff", borderRadius: 40, padding: "18px 26px", display: "flex", gap: 12, alignItems: "center", boxShadow: "0 10px 30px rgba(0,0,0,0.35)" }}>
            <div style={{ width: 46, height: 46, borderRadius: 23, background: c }} />
            {[0, 1, 2].map((d) => (
              <div key={d} style={{ width: 16, height: 16, borderRadius: 8, background: "#6b6280", opacity: (Math.floor(frame / 6) + d) % 3 === 0 ? 1 : 0.35 }} />
            ))}
          </div>
        );
      })}
    </>
  );
};

export const Sobre: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const p = pop(frame, fps, 6);
  return (
    <svg width="460" height="340" viewBox="0 0 460 340" style={{ position: "absolute", left: 540, top: 1400, transform: `translate(-50%,-50%) scale(${p}) translateY(${Math.sin(frame / 8) * 8}px)`, overflow: "visible" }}>
      <rect x="10" y="60" width="440" height="270" rx="24" fill="#fde2ea" />
      <path d="M10 84 L230 230 L450 84" fill="#f9c5d4" />
      <path d="M10 330 L190 200 M450 330 L270 200" stroke="#f3a9bd" strokeWidth="6" />
      <path d="M230 40 C 200 0 140 20 160 70 C 175 105 230 130 230 130 C 230 130 285 105 300 70 C 320 20 260 0 230 40 Z" fill="#ec4899" />
    </svg>
  );
};
