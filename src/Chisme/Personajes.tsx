// Personajes planos 2D (papá e hijo) con expresiones, parpadeo y respiración.
// Caja local: 600 x 1100, la cabeza centrada en (300, 330). El cuerpo sigue hacia abajo.

export type Expr = "neutral" | "feliz" | "enojado" | "grita" | "triste" | "preocupado" | "confundido" | "serio";
export type Tipo = "padre" | "hijo";

const ESTILO: Record<Tipo, { piel: string; sombra: string; pelo: string; ropa: string; ropa2: string; cabeza: [number, number]; cuello: number; hombros: number }> = {
  hijo: { piel: "#eab48c", sombra: "#d39a72", pelo: "#3a2518", ropa: "#f08a24", ropa2: "#c96a12", cabeza: [112, 128], cuello: 44, hombros: 200 },
  padre: { piel: "#c98d62", sombra: "#b07650", pelo: "#231710", ropa: "#3b6fd8", ropa2: "#2b54ad", cabeza: [118, 140], cuello: 56, hombros: 250 },
};

const CEJAS: Record<Expr, { ang: number; dy: number }> = {
  neutral: { ang: 0, dy: 0 },
  feliz: { ang: -4, dy: -6 },
  enojado: { ang: 18, dy: 8 },
  grita: { ang: 22, dy: 6 },
  triste: { ang: -16, dy: 2 },
  preocupado: { ang: -14, dy: -4 },
  confundido: { ang: 0, dy: 0 },
  serio: { ang: 6, dy: 4 },
};

export const Persona: React.FC<{ tipo: Tipo; expr?: Expr; frame: number; espejo?: boolean; mira?: number }> = ({ tipo, expr = "neutral", frame, espejo, mira = 0 }) => {
  const s = ESTILO[tipo];
  const [rx, ry] = s.cabeza;
  const cy = 330;
  const resp = Math.sin(frame / 22) * 0.008;
  const ciclo = (frame + (tipo === "padre" ? 37 : 0)) % 95;
  const parpado = ciclo < 4 ? 1 - Math.abs(ciclo - 2) / 2 : 0;
  const ceja = CEJAS[expr];
  const ojoY = cy + 10;
  const ojoDX = rx * 0.42;
  const abre = expr === "grita" ? 1.25 : expr === "triste" ? 0.75 : 1;
  const tiembla = expr === "grita" ? Math.sin(frame * 2.1) * 3 : 0;
  const pupila = mira * 6;

  const boca = () => {
    const y = cy + ry * 0.55;
    switch (expr) {
      case "feliz":
        return <path d={`M ${300 - 34} ${y - 8} Q 300 ${y + 34} ${300 + 34} ${y - 8} Z`} fill="#7a2a2a" stroke="#4a1a1a" strokeWidth="4" />;
      case "grita":
        return (
          <g>
            <ellipse cx="300" cy={y + 4} rx="40" ry="34" fill="#5a1717" stroke="#3a0f0f" strokeWidth="5" />
            <rect x="270" y={y - 28} width="60" height="13" rx="5" fill="#fff" />
            <ellipse cx="300" cy={y + 22} rx="22" ry="10" fill="#e0606a" />
          </g>
        );
      case "enojado":
      case "serio":
        return <path d={`M ${300 - 28} ${y + 6} Q 300 ${y - (expr === "enojado" ? 10 : 2)} ${300 + 28} ${y + 6}`} stroke="#4a1a1a" strokeWidth="7" fill="none" strokeLinecap="round" />;
      case "triste":
        return <path d={`M ${300 - 26} ${y + 10} Q 300 ${y - 12} ${300 + 26} ${y + 10}`} stroke="#4a1a1a" strokeWidth="7" fill="none" strokeLinecap="round" />;
      case "preocupado":
        return <path d={`M ${300 - 30} ${y + 4} q 10 -10 20 0 q 10 10 20 0 q 10 -10 20 0`} stroke="#4a1a1a" strokeWidth="6" fill="none" strokeLinecap="round" />;
      case "confundido":
        return <path d={`M ${300 - 6} ${y + 4} L ${300 + 26} ${y - 4}`} stroke="#4a1a1a" strokeWidth="7" strokeLinecap="round" />;
      default:
        return <path d={`M ${300 - 22} ${y + 2} Q 300 ${y + 10} ${300 + 22} ${y + 2}`} stroke="#4a1a1a" strokeWidth="7" fill="none" strokeLinecap="round" />;
    }
  };

  const ojo = (lado: number) => {
    const x = 300 + lado * ojoDX;
    const h = 22 * abre * (1 - parpado);
    return (
      <g key={lado}>
        <ellipse cx={x} cy={ojoY} rx="19" ry={Math.max(1.5, h)} fill="#fff" />
        {h > 4 ? <circle cx={x + pupila} cy={ojoY + 2} r={Math.min(12, h * 0.6)} fill="#2a1a12" /> : null}
        {h > 4 ? <circle cx={x + pupila + 4} cy={ojoY - 3} r="3.5" fill="#fff" /> : null}
        {expr === "triste" ? <path d={`M ${x - 21} ${ojoY - 6} L ${x + 21} ${ojoY - 6}`} stroke={s.piel} strokeWidth="12" /> : null}
        <path
          d={`M ${x - 22} ${ojoY - 34 + ceja.dy} L ${x + 22} ${ojoY - 34 + ceja.dy}`}
          stroke={s.pelo}
          strokeWidth={tipo === "padre" ? 11 : 9}
          strokeLinecap="round"
          transform={`rotate(${ceja.ang * -lado} ${x} ${ojoY - 34 + ceja.dy})${expr === "confundido" && lado === 1 ? ` translate(0 -10)` : ""}`}
        />
      </g>
    );
  };

  const hombroY = cy + ry + s.cuello + 10;
  const ancho = s.hombros;
  return (
    <g transform={`${espejo ? "translate(600 0) scale(-1 1)" : ""} translate(${tiembla} 0)`}>
      <g transform={`translate(300 1100) scale(${1 - resp / 2} ${1 + resp}) translate(-300 -1100)`}>
        {/* torso */}
        <path
          d={`M ${300 - ancho / 2} ${hombroY + 30} Q ${300 - ancho / 2} ${hombroY} ${300 - ancho / 2 + 50} ${hombroY - 6} L ${300 + ancho / 2 - 50} ${hombroY - 6} Q ${300 + ancho / 2} ${hombroY} ${300 + ancho / 2} ${hombroY + 30} L ${300 + ancho / 2 - 10} 1150 L ${300 - ancho / 2 + 10} 1150 Z`}
          fill={s.ropa}
        />
        {/* brazos */}
        {[-1, 1].map((l) => (
          <g key={l}>
            <path d={`M ${300 + l * (ancho / 2 - 18)} ${hombroY + 20} L ${300 + l * (ancho / 2 + 22)} ${hombroY + 330}`} stroke={s.ropa2} strokeWidth="64" strokeLinecap="round" />
            <path d={`M ${300 + l * (ancho / 2 + 18)} ${hombroY + 300} L ${300 + l * (ancho / 2 + 26)} ${hombroY + 400}`} stroke={s.piel} strokeWidth="50" strokeLinecap="round" />
          </g>
        ))}
        {tipo === "hijo" ? (
          <g>
            <path d={`M ${300 - 70} ${hombroY - 4} Q 300 ${hombroY + 60} ${300 + 70} ${hombroY - 4}`} fill="none" stroke={s.ropa2} strokeWidth="16" strokeLinecap="round" />
            <line x1="285" y1={hombroY + 40} x2="282" y2={hombroY + 120} stroke="#fff" strokeWidth="6" strokeLinecap="round" />
            <line x1="315" y1={hombroY + 40} x2="318" y2={hombroY + 120} stroke="#fff" strokeWidth="6" strokeLinecap="round" />
            <rect x={300 - 70} y={hombroY + 250} width="140" height="70" rx="20" fill={s.ropa2} opacity="0.6" />
          </g>
        ) : (
          <g>
            <path d={`M 300 ${hombroY - 4} L ${300 - 48} ${hombroY - 8} L 300 ${hombroY + 50} L ${300 + 48} ${hombroY - 8} Z`} fill="#fff" />
            <path d={`M 300 ${hombroY - 4} L ${300 - 36} ${hombroY - 8} L 300 ${hombroY + 36} Z`} fill={s.piel} />
            <line x1="300" y1={hombroY + 50} x2="300" y2="1150" stroke={s.ropa2} strokeWidth="5" />
            {[110, 190, 270].map((d) => (
              <circle key={d} cx="300" cy={hombroY + d} r="7" fill="#e8eefc" />
            ))}
          </g>
        )}
        {/* cuello */}
        <rect x={300 - (tipo === "padre" ? 40 : 32)} y={cy + ry - 30} width={tipo === "padre" ? 80 : 64} height={s.cuello + 40} rx="20" fill={s.sombra} />
      </g>
      {/* cabeza */}
      <g transform={`translate(0 ${Math.sin(frame / 22) * -2})`}>
        <ellipse cx={300 - rx} cy={cy + 10} rx="22" ry="30" fill={s.piel} />
        <ellipse cx={300 + rx} cy={cy + 10} rx="22" ry="30" fill={s.piel} />
        <ellipse cx="300" cy={cy} rx={rx} ry={ry} fill={s.piel} />
        {tipo === "padre" ? (
          <g>
            <path d={`M ${300 - rx + 4} ${cy - 20} Q ${300 - rx} ${cy - ry - 30} 300 ${cy - ry - 18} Q ${300 + rx} ${cy - ry - 30} ${300 + rx - 4} ${cy - 20} Q ${300 + rx - 14} ${cy - ry + 30} ${300 + 30} ${cy - ry + 34} Q 300 ${cy - ry + 22} ${300 - 60} ${cy - ry + 36} Q ${300 - rx + 10} ${cy - ry + 40} ${300 - rx + 4} ${cy - 20} Z`} fill={s.pelo} />
            <path d={`M ${300 - rx + 6} ${cy + 20} Q ${300 - rx + 20} ${cy + ry + 6} 300 ${cy + ry + 4} Q ${300 + rx - 20} ${cy + ry + 6} ${300 + rx - 6} ${cy + 20} Q ${300 + rx - 30} ${cy + ry - 20} 300 ${cy + ry - 26} Q ${300 - rx + 30} ${cy + ry - 20} ${300 - rx + 6} ${cy + 20} Z`} fill={s.pelo} opacity="0.35" />
            <path d={`M ${300 - 44} ${cy + ry * 0.38} Q 300 ${cy + ry * 0.3} ${300 + 44} ${cy + ry * 0.38}`} stroke={s.pelo} strokeWidth="14" fill="none" strokeLinecap="round" />
          </g>
        ) : (
          <path d={`M ${300 - rx - 6} ${cy - 10} Q ${300 - rx - 10} ${cy - ry - 40} 300 ${cy - ry - 22} Q ${300 + rx + 14} ${cy - ry - 36} ${300 + rx + 6} ${cy - 10} L ${300 + rx - 10} ${cy - 40} L ${300 + 50} ${cy - ry + 30} L ${300 + 30} ${cy - ry + 46} L ${300 - 10} ${cy - ry + 34} L ${300 - 40} ${cy - ry + 50} L ${300 - 70} ${cy - ry + 34} L ${300 - rx + 10} ${cy - 40} Z`} fill={s.pelo} />
        )}
        {ojo(-1)}
        {ojo(1)}
        <path d={`M 300 ${cy + 26} q -10 24 4 28`} stroke={s.sombra} strokeWidth="6" fill="none" strokeLinecap="round" />
        <ellipse cx={300 - rx * 0.6} cy={cy + ry * 0.35} rx="20" ry="11" fill="#e86a6a" opacity="0.25" />
        <ellipse cx={300 + rx * 0.6} cy={cy + ry * 0.35} rx="20" ry="11" fill="#e86a6a" opacity="0.25" />
        {boca()}
        {expr === "triste" ? <path d={`M ${300 + ojoDX + 6} ${ojoY + 22} q 6 22 0 30 q -6 -8 0 -30`} fill="#8fd3ff" opacity={0.5 + Math.sin(frame / 6) * 0.3} /> : null}
        {expr === "preocupado" ? <path d={`M ${300 - rx + 10} ${cy - 60} q 10 18 0 26 q -10 -8 0 -26`} fill="#8fd3ff" /> : null}
      </g>
    </g>
  );
};
