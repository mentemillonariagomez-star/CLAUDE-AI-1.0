import type { CSSProperties, ReactNode } from "react";
import {
  AbsoluteFill,
  cancelRender,
  continueRender,
  delayRender,
  Easing,
  Img,
  interpolate,
  random,
  staticFile,
  useCurrentFrame,
} from "remotion";

// Anton (licencia OFL) va en public/ para renderizar sin conexión a Google Fonts.
export const fuenteLocal = (nombre: string, archivo: string) => {
  const espera = delayRender(`Fuente ${nombre}`);
  new FontFace(nombre, `url(${staticFile(archivo)})`)
    .load()
    .then((fuente) => {
      document.fonts.add(fuente);
      continueRender(espera);
    })
    .catch((e) => cancelRender(e));
  return nombre;
};
export const ANTON = fuenteLocal("AntonLocal", "motivacion/Anton.woff2");

export const ORO = "#F5B93B";
export const ORO_CLARO = "#FFE3A0";
export const NEGRO = "#060504";
export const HUESO = "#F4EDE0";

const CLAMP = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;

export const SUAVE = Easing.bezier(0.45, 0, 0.15, 1);
export const SALIDA = Easing.bezier(0.16, 1, 0.3, 1);

// Interpolación con topes: va de `a` a `b` entre los fotogramas f0 y f1.
export const entre = (
  frame: number,
  f0: number,
  f1: number,
  a: number,
  b: number,
  easing: (t: number) => number = SUAVE,
) => interpolate(frame, [f0, f1], [a, b], { ...CLAMP, easing });

// Temblor de cámara que decae tras un golpe.
export const sacudida = (frame: number, inicio: number, dur = 14, amp = 22) => {
  const t = frame - inicio;
  if (t < 0 || t > dur) return { x: 0, y: 0 };
  const k = (1 - t / dur) ** 2 * amp;
  return {
    x: (random(`x${frame}`) - 0.5) * 2 * k,
    y: (random(`y${frame}`) - 0.5) * 2 * k,
  };
};

export const Lienzo = ({
  children,
  style,
  viewBox = "0 0 1080 1920",
}: {
  readonly children: ReactNode;
  readonly style?: CSSProperties;
  readonly viewBox?: string;
}) => (
  <svg
    viewBox={viewBox}
    style={{
      position: "absolute",
      inset: 0,
      width: "100%",
      height: "100%",
      overflow: "visible",
      ...style,
    }}
  >
    {children}
  </svg>
);

// Motas de luz que suben despacio; dan profundidad a todas las escenas.
export const Polvo = ({
  cantidad = 40,
  velocidad = 1,
  semilla = "polvo",
  opacidad = 1,
}: {
  readonly cantidad?: number;
  readonly velocidad?: number;
  readonly semilla?: string;
  readonly opacidad?: number;
}) => {
  const frame = useCurrentFrame();
  return (
    <Lienzo style={{ opacity: opacidad }}>
      {new Array(cantidad).fill(0).map((_, i) => {
        const r = (k: string) => random(`${semilla}${k}${i}`);
        const z = 0.3 + r("z") ** 2 * 1.7;
        const y =
          1980 - ((r("y") * 2040 + frame * velocidad * (0.8 + z * 1.6)) % 2040);
        const x = r("x") * 1080 + Math.sin(frame / (28 + r("s") * 30) + i) * 26;
        return (
          <circle
            key={i}
            cx={x}
            cy={y}
            r={z * 2.6}
            fill={ORO_CLARO}
            opacity={
              (0.18 + 0.5 * r("o")) *
              (0.6 + 0.4 * Math.sin(frame / 9 + i * 1.7)) *
              (z > 1.3 ? 0.45 : 1)
            }
          />
        );
      })}
    </Lienzo>
  );
};

// Acabado de cine: viñeta y grano.
export const Acabado = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse 100% 68% at 50% 46%, transparent 50%, rgba(0,0,0,0.6) 100%)",
        }}
      />
      <Img
        src={staticFile("motivacion/grano.png")}
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: 1400,
          height: 2300,
          maxWidth: "none",
          translate: `${-Math.floor(random(`gx${frame}`) * 320)}px ${-Math.floor(random(`gy${frame}`) * 380)}px`,
          mixBlendMode: "overlay",
          opacity: 0.2,
        }}
      />
    </AbsoluteFill>
  );
};
