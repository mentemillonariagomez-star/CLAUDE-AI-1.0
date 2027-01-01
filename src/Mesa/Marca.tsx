import { AbsoluteFill, Img, staticFile } from "remotion";
import { ANTON, HUESO, Lienzo, ORO, ORO_CLARO } from "../Motivacion/util";

// Arco grueso de un asiento, centrado en el ángulo `g` (0 = arriba).
const asiento = (g: number, r: number, medio: number) => {
  const p = (a: number) => {
    const t = ((a - 90) * Math.PI) / 180;
    return `${r * Math.cos(t)} ${r * Math.sin(t)}`;
  };
  return `M${p(g - medio)}A${r} ${r} 0 0 1 ${p(g + medio)}`;
};

// La mesa vista desde arriba: cinco asientos alrededor del 5.
export const Emblema = () => (
  <g>
    <defs>
      <linearGradient id="oroM" x1="0" y1="0" x2="0.35" y2="1">
        <stop offset="0" stopColor="#FFE9B0" />
        <stop offset="0.45" stopColor={ORO} />
        <stop offset="1" stopColor="#C07D18" />
      </linearGradient>
    </defs>
    {[0, 72, 144, 216, 288].map((g) => (
      <path
        key={g}
        d={asiento(g, 292, 24)}
        stroke={ORO}
        strokeWidth={54}
        strokeLinecap="round"
        fill="none"
      />
    ))}
    <circle r={212} fill="url(#oroM)" />
    <text
      x={-4}
      y={128}
      textAnchor="middle"
      fontFamily={ANTON}
      fontSize={336}
      fill="#0B0805"
    >
      5
    </text>
  </g>
);

export const LogoMesa = ({
  transparente,
}: {
  readonly transparente: boolean;
}) => (
  <AbsoluteFill
    style={{
      background: transparente
        ? undefined
        : "radial-gradient(circle at 50% 48%, #3a2708 0%, #0c0906 58%, #060504 100%)",
    }}
  >
    <Lienzo viewBox="-400 -400 800 800">
      <g transform={transparente ? "scale(1.2)" : "scale(1.04)"}>
        <Emblema />
      </g>
    </Lienzo>
  </AbsoluteFill>
);

// Sillón de piel con respaldo capitoné y reposabrazos.
const Silla = ({ x }: { readonly x: number }) => (
  <g transform={`translate(${x} 985)`}>
    <g style={{ filter: "drop-shadow(0 -4px 1px rgba(255,205,110,0.95))" }}>
      <path
        d="M-92 260L-84 34Q-80 -6 -46 -2Q0 -34 46 -2Q80 -6 84 34L92 260Z"
        fill="#3b2209"
      />
      <path
        d="M-150 260V166Q-150 136 -120 136Q-90 136 -90 166V260ZM150 260V166Q150 136 120 136Q90 136 90 166V260Z"
        fill="#2b1807"
      />
    </g>
    <path
      d="M-62 30L0 82L62 30M-70 134L0 82L70 134M-70 134L0 186L70 134M-70 236L0 186L70 236"
      stroke="#1a0e03"
      strokeWidth={5}
      fill="none"
    />
    {[
      [-62, 30],
      [62, 30],
      [0, 82],
      [-70, 134],
      [70, 134],
      [0, 186],
    ].map(([a, b]) => (
      <circle key={`${a}${b}`} cx={a} cy={b} r={7} fill={ORO} />
    ))}
  </g>
);

// 2560x1440. En móvil solo se ve la zona central de 1546x423.
export const BannerMesa = ({ guias }: { readonly guias: boolean }) => (
  <AbsoluteFill style={{ backgroundColor: "#070504" }}>
    <AbsoluteFill
      style={{
        background:
          "radial-gradient(ellipse 62% 60% at 50% 72%, #7a4c10 0%, #2c1b07 48%, transparent 100%)",
      }}
    />
    <Lienzo viewBox="0 0 2560 1440">
      <defs>
        <linearGradient id="hazM" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFC658" stopOpacity={0.5} />
          <stop offset="1" stopColor="#E08A1E" stopOpacity={0.12} />
        </linearGradient>
        <linearGradient id="mesaM" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2a1b08" />
          <stop offset="1" stopColor="#070504" />
        </linearGradient>
      </defs>
      {[320, 800, 1280, 1760, 2240].map((x) => (
        <g key={x}>
          <path
            d={`M${x - 34} 150H${x + 34}L${x + 215} 1210H${x - 215}Z`}
            fill="url(#hazM)"
          />
          <path d={`M${x} 0V112`} stroke="#050403" strokeWidth={8} />
          <path
            d={`M${x - 62} 152Q${x - 52} 100 ${x} 98Q${x + 52} 100 ${x + 62} 152Z`}
            fill="#050403"
          />
          <ellipse cx={x} cy={152} rx={50} ry={7} fill="#FFF0C4" />
          <Silla x={x} />
        </g>
      ))}
      <path d="M-40 1216H2600V1440H-40Z" fill="url(#mesaM)" />
      <path d="M-40 1216H2600" stroke={ORO} strokeWidth={6} />
    </Lienzo>
    <AbsoluteFill
      style={{
        background:
          "radial-gradient(ellipse 36% 19% at 50% 50%, rgba(7,5,4,0.86) 45%, transparent 100%)",
      }}
    />
    <div
      style={{
        position: "absolute",
        left: 507,
        top: 508,
        width: 1546,
        height: 424,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 50,
        fontFamily: ANTON,
        outline: guias ? "4px dashed cyan" : undefined,
      }}
    >
      <div style={{ position: "relative", width: 290, height: 290 }}>
        <Lienzo viewBox="-325 -325 650 650">
          <Emblema />
        </Lienzo>
      </div>
      <div style={{ color: HUESO, textTransform: "uppercase" }}>
        <div style={{ fontSize: 134, lineHeight: 1.12, whiteSpace: "nowrap" }}>
          La Mesa <span style={{ color: HUESO }}>de los</span>{" "}
          <span style={{ color: ORO }}>Cinco</span>
        </div>
        <div
          style={{
            fontSize: 44,
            letterSpacing: 1.5,
            marginTop: 22,
            color: ORO_CLARO,
            whiteSpace: "nowrap",
          }}
        >
          Cinco maestros. Un problema. Tu próximo paso.
        </div>
      </div>
    </div>
    <Img
      src={staticFile("motivacion/grano.png")}
      style={{
        position: "absolute",
        width: 2560,
        height: 4206,
        maxWidth: "none",
        mixBlendMode: "overlay",
        opacity: 0.1,
      }}
    />
  </AbsoluteFill>
);
