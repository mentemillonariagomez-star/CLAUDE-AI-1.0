import { Audio } from "@remotion/media";
import { useLayoutEffect, useMemo, useRef } from "react";
import {
  AbsoluteFill,
  Easing,
  interpolateColors,
  staticFile,
  useCurrentFrame,
} from "remotion";
import {
  corriendo,
  DE_PIE,
  DE_RODILLAS,
  geometria,
  type Pose,
  VICTORIA,
} from "../Motivacion/Figura";
import { entre, fuenteLocal } from "../Motivacion/util";
import { FIN_VOZ, paginar, W } from "./tiempos";

const SERIF = fuenteLocal("CormorantLocal", "fe/Cormorant.woff2");

// Azar determinista y rápido (mulberry32).
const azar = (semilla: number) => {
  let a = semilla;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

type Ctx = CanvasRenderingContext2D;
type Dibujo = (c: Ctx) => void;

// ---------- Siluetas que forman las partículas (lienzo de 600x600) ----------
const persona = (c: Ctx, pose: Pose, x: number, y: number, s: number) => {
  const { segmentos, cabeza, suelo } = geometria(pose);
  c.save();
  c.translate(x, y - suelo * s);
  c.scale(s, s);
  c.lineCap = "round";
  for (const [a, b, ra, rb] of segmentos) {
    c.lineWidth = ra + rb;
    c.beginPath();
    c.moveTo(a.x, a.y);
    c.lineTo(b.x, b.y);
    c.stroke();
  }
  c.beginPath();
  c.ellipse(cabeza.x, cabeza.y, 27, 32, 0, 0, 7);
  c.fill();
  c.restore();
};
const trazo = (c: Ctx, d: string, grosor = 0) => {
  const p = new Path2D(d);
  if (grosor) {
    c.lineWidth = grosor;
    c.stroke(p);
  } else c.fill(p, "evenodd");
};
const CORAZON =
  "M300 520C60 350 50 240 90 165C140 80 260 95 300 190C340 95 460 80 510 165C550 240 540 350 300 520Z";
const arbol: Dibujo = (c) => {
  const r = azar(11);
  const rama = (x: number, y: number, g: number, l: number, n: number) => {
    const x2 = x + Math.cos(g) * l;
    const y2 = y + Math.sin(g) * l;
    c.lineWidth = n * 3.6;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x2, y2);
    c.stroke();
    if (n <= 1) {
      c.beginPath();
      c.arc(x2, y2, 13, 0, 7);
      c.fill();
      return;
    }
    for (const d of [-0.5, 0.45])
      rama(x2, y2, g + d * (0.75 + r() * 0.6), l * (0.74 + r() * 0.1), n - 1);
  };
  rama(300, 560, -Math.PI / 2, 130, 7);
  trazo(c, "M300 540Q220 565 150 580M300 540Q380 565 450 580", 8);
};

const FORMAS: { i: number; dibujo: Dibujo; color: string }[] = [
  { i: 0, color: "#FFB067", dibujo: (c) => trazo(c, CORAZON) },
  {
    // Semilla que brota
    i: 12,
    color: "#9BE8B0",
    dibujo: (c) => {
      trazo(c, "M300 470C250 470 232 430 300 380C368 430 350 470 300 470Z");
      trazo(c, "M300 390Q292 300 300 205", 10);
      trazo(c, "M300 260C250 255 190 225 180 150C250 150 296 190 300 260Z");
      trazo(c, "M300 225C330 160 380 120 445 115C445 190 390 232 300 225Z");
      trazo(
        c,
        "M300 468Q280 520 230 560M300 468Q305 530 300 585M300 468Q325 520 375 555",
        6,
      );
    },
  },
  { i: 22, color: "#BFF0A8", dibujo: arbol },
  {
    i: 29,
    color: "#7FA6FF",
    dibujo: (c) => {
      persona(
        c,
        { ...DE_RODILLAS, torso: 62, cabeza: 84, brazoA: 20, antebrazoA: 8 },
        260,
        500,
        1.15,
      );
      trazo(c, "M60 506H540", 5);
    },
  },
  {
    // Dos caminan juntos
    i: 44,
    color: "#FFE0A0",
    dibujo: (c) => {
      persona(
        c,
        { ...DE_PIE, musloA: 24, piernaA: 14, musloB: -18, piernaB: -34 },
        190,
        510,
        0.92,
      );
      persona(
        c,
        { ...DE_PIE, musloA: 24, piernaA: 14, musloB: -18, piernaB: -34 },
        395,
        510,
        1.12,
      );
      trazo(c, "M50 520H550", 4);
    },
  },
  {
    // Cruz con rayos
    i: 57,
    color: "#FFF1C4",
    dibujo: (c) => {
      c.fillRect(276, 110, 48, 400);
      c.fillRect(168, 215, 264, 48);
      for (let k = 0; k < 24; k++) {
        const g = (k / 24) * Math.PI * 2;
        const d = k % 2 ? 235 : 275;
        c.lineWidth = 3;
        c.beginPath();
        c.moveTo(300 + Math.cos(g) * 190, 245 + Math.sin(g) * 190);
        c.lineTo(300 + Math.cos(g) * d, 245 + Math.sin(g) * d);
        c.stroke();
      }
    },
  },
  {
    i: 63,
    color: "#8FD3FF",
    dibujo: (c) => {
      persona(c, corriendo(1.15), 300, 490, 1.15);
      for (let k = 0; k < 7; k++)
        trazo(c, `M${20 + k * 9} ${190 + k * 46}H${120 + ((k * 37) % 60)}`, 4);
    },
  },
  {
    // Llama
    i: 71,
    color: "#FF9A55",
    dibujo: (c) =>
      trazo(
        c,
        "M300 560C170 560 130 440 175 340C195 295 235 280 235 205C235 150 260 90 320 50C310 130 370 165 405 240C425 285 405 320 430 300C475 400 450 560 300 560ZM300 520C375 515 380 440 335 370C325 400 305 395 300 340C255 390 215 440 235 480C247 508 270 520 300 520Z",
      ),
  },
  {
    // Camino hacia el horizonte
    i: 80,
    color: "#C9B8FF",
    dibujo: (c) => {
      c.beginPath();
      c.arc(300, 215, 62, 0, 7);
      c.fill();
      trazo(c, "M20 290H580", 4);
      trazo(c, "M288 292L40 580M312 292L560 580", 10);
      [
        [300, 318, 6],
        [300, 365, 9],
        [300, 430, 13],
        [300, 520, 18],
      ].forEach(([x, y, g]) => c.fillRect(x - g / 2, y, g, g * 2.6));
    },
  },
  {
    // Escalera
    i: 89,
    color: "#FFD48A",
    dibujo: (c) => {
      for (let k = 0; k < 8; k++)
        c.fillRect(50 + k * 63, 520 - k * 50, 60, 14 + k * 50);
      c.fillRect(516, 20, 9, 150);
      trazo(c, "M516 22L410 58L516 96Z");
    },
  },
  {
    // Ciudadela
    i: 103,
    color: "#FFC46B",
    dibujo: (c) => {
      [
        [80, 380, 80],
        [170, 270, 70],
        [250, 130, 100],
        [360, 230, 70],
        [440, 340, 80],
      ].forEach(([x, y, a]) => {
        c.fillRect(x, y, a, 560 - y);
        trazo(
          c,
          `M${x - 6} ${y}L${x + a / 2} ${y - a * 0.8}L${x + a + 6} ${y}Z`,
        );
      });
    },
  },
  {
    // Ojo
    i: 109,
    color: "#A8DCFF",
    dibujo: (c) => {
      trazo(c, "M40 300Q300 70 560 300Q300 530 40 300Z", 16);
      c.lineWidth = 12;
      c.beginPath();
      c.arc(300, 300, 104, 0, 7);
      c.stroke();
      c.beginPath();
      c.arc(300, 300, 56, 0, 7);
      c.fill();
      for (let k = -3; k <= 3; k++)
        trazo(
          c,
          `M${300 + k * 62} ${166 + Math.abs(k) * 14}L${300 + k * 78} ${110 + Math.abs(k) * 18}`,
          6,
        );
    },
  },
  {
    i: 118,
    color: "#7FA6FF",
    dibujo: (c) => {
      persona(c, DE_RODILLAS, 260, 500, 1.2);
      trazo(c, "M60 506H540", 5);
    },
  },
  {
    i: 122,
    color: "#FFD98C",
    dibujo: (c) => {
      persona(c, VICTORIA, 300, 560, 1.12);
    },
  },
  {
    // Montañas
    i: 128,
    color: "#B9C8FF",
    dibujo: (c) => {
      trazo(c, "M10 540L190 250L255 340L350 110L590 540Z", 9);
      trazo(c, "M350 110L300 232L338 212L362 246L392 214L414 230Z");
      for (let k = 0; k < 9; k++)
        trazo(
          c,
          `M${350 - k * 10} ${150 + k * 42}L${392 + k * 20} ${168 + k * 41}`,
          3,
        );
    },
  },
  {
    // Escudo
    i: 134,
    color: "#FF8F7A",
    dibujo: (c) => {
      trazo(c, "M300 60L500 130V310Q490 470 300 560Q110 470 100 310V130Z", 20);
      c.fillRect(280, 170, 40, 270);
      c.fillRect(205, 245, 190, 40);
    },
  },
  {
    // Mancuerna
    i: 146,
    color: "#8FD3FF",
    dibujo: (c) => {
      c.save();
      c.translate(300, 300);
      c.rotate(-0.42);
      c.fillRect(-130, -20, 260, 40);
      for (const m of [-1, 1]) {
        c.fillRect(m * 165 - 32, -140, 64, 280);
        c.fillRect(m * 226 - 24, -95, 48, 190);
        c.fillRect(m * 268 - 14, -24, 28, 48);
      }
      c.restore();
    },
  },
  {
    // Diana
    i: 147,
    color: "#FF9A7A",
    dibujo: (c) => {
      for (const r of [240, 170, 100]) {
        c.lineWidth = 14;
        c.beginPath();
        c.arc(300, 300, r, 0, 7);
        c.stroke();
      }
      c.beginPath();
      c.arc(300, 300, 38, 0, 7);
      c.fill();
    },
  },
  {
    // Espiral: el proceso
    i: 148,
    color: "#D6B8FF",
    dibujo: (c) => {
      c.lineWidth = 15;
      c.beginPath();
      for (let g = 0; g < 21; g += 0.1)
        c.lineTo(300 + Math.cos(g) * g * 12.4, 300 + Math.sin(g) * g * 12.4);
      c.stroke();
    },
  },
  {
    // Amanecer
    i: 152,
    color: "#FFC46B",
    dibujo: (c) => {
      c.beginPath();
      c.arc(300, 400, 130, Math.PI, 0);
      c.fill();
      for (let k = 0; k <= 12; k++) {
        const g = Math.PI + (k / 12) * Math.PI;
        c.lineWidth = 9;
        c.beginPath();
        c.moveTo(300 + Math.cos(g) * 160, 400 + Math.sin(g) * 160);
        c.lineTo(
          300 + Math.cos(g) * (k % 2 ? 230 : 285),
          400 + Math.sin(g) * (k % 2 ? 230 : 285),
        );
        c.stroke();
      }
      for (let k = 0; k < 5; k++)
        trazo(c, `M${30 + k * 40} ${420 + k * 32}H${570 - k * 40}`, 7);
    },
  },
  {
    // Reloj
    i: 162,
    color: "#FFE7B0",
    dibujo: (c) => {
      c.lineWidth = 18;
      c.beginPath();
      c.arc(300, 300, 240, 0, 7);
      c.stroke();
      for (let k = 0; k < 12; k++) {
        const g = (k / 12) * Math.PI * 2;
        c.lineWidth = 9;
        c.beginPath();
        c.moveTo(300 + Math.cos(g) * 190, 300 + Math.sin(g) * 190);
        c.lineTo(300 + Math.cos(g) * 218, 300 + Math.sin(g) * 218);
        c.stroke();
      }
      trazo(c, "M300 300V130M300 300L395 355", 16);
    },
  },
  {
    // Corona
    i: 173,
    color: "#FFD15C",
    dibujo: (c) => {
      trazo(c, "M90 440L60 190L190 310L300 120L410 310L540 190L510 440Z");
      c.fillRect(90, 462, 420, 38);
      [
        [60, 172],
        [300, 98],
        [540, 172],
      ].forEach(([x, y]) => {
        c.beginPath();
        c.arc(x, y, 20, 0, 7);
        c.fill();
      });
    },
  },
  {
    // En la cima
    i: 179,
    color: "#FFE0A0",
    dibujo: (c) => {
      trazo(c, "M10 570L200 360L240 380L300 270L365 385L400 365L590 570Z", 10);
      persona(c, VICTORIA, 300, 268, 0.48);
    },
  },
  { i: 190, color: "#FF9D7A", dibujo: (c) => trazo(c, CORAZON) },
];

const N = 6200;
type Nube = { x: Float32Array; y: Float32Array; brillo: number };

const muestrear = (dibujo: Dibujo, semilla: number): Nube => {
  const L = 600;
  const lienzo = document.createElement("canvas");
  lienzo.width = L;
  lienzo.height = L;
  const c = lienzo.getContext("2d", { willReadFrequently: true })!;
  c.fillStyle = "#fff";
  c.strokeStyle = "#fff";
  c.lineJoin = "round";
  dibujo(c);
  const d = c.getImageData(0, 0, L, L).data;
  const ok: number[] = [];
  for (let k = 0; k < L * L; k++) if (d[k * 4 + 3] > 128) ok.push(k);
  const r = azar(semilla);
  const x = new Float32Array(N);
  const y = new Float32Array(N);
  for (let k = 0; k < N; k++) {
    const p = ok[Math.floor(r() * ok.length)];
    x[k] = ((p % L) + r() - 300) * 1.5;
    y[k] = (Math.floor(p / L) + r() - 300) * 1.5;
  }
  // Las formas finas concentran más luz: se atenúan para no quemarse.
  return { x, y, brillo: Math.min(1, (ok.length / 95000) ** 0.62) };
};

const Particulas = () => {
  const frame = useCurrentFrame();
  const ref = useRef<HTMLCanvasElement>(null);
  const datos = useMemo(() => {
    const r = azar(7);
    return {
      nubes: FORMAS.map((f, k) => muestrear(f.dibujo, 100 + k)),
      r: new Float32Array(N * 4).map(() => r()),
    };
  }, []);

  useLayoutEffect(() => {
    const lienzo = ref.current!;
    const c = lienzo.getContext("2d")!;
    const { nubes, r } = datos;
    c.globalCompositeOperation = "source-over";
    c.clearRect(0, 0, 1080, 1920);
    c.globalCompositeOperation = "lighter";

    let k = 0;
    while (k + 1 < FORMAS.length && frame >= W(FORMAS[k + 1].i) - 9) k++;
    const ini = k === 0 ? -34 : W(FORMAS[k].i) - 9;
    const sig = k + 1 < FORMAS.length ? W(FORMAS[k + 1].i) - 9 : FIN_VOZ + 200;
    const dur = Math.min(30, (sig - ini) * 0.62);
    const t = frame - ini;
    const color =
      k === 0
        ? FORMAS[0].color
        : interpolateColors(
            Math.min(t, dur),
            [0, dur],
            [FORMAS[k - 1].color, FORMAS[k].color],
          );
    // Brillo pequeño reutilizado para todas las partículas.
    const s = document.createElement("canvas");
    s.width = 32;
    s.height = 32;
    const sc = s.getContext("2d")!;
    const g = sc.createRadialGradient(16, 16, 0, 16, 16, 16);
    g.addColorStop(0, "#ffffff");
    g.addColorStop(0.22, color);
    g.addColorStop(1, "rgba(0,0,0,0)");
    sc.fillStyle = g;
    sc.fillRect(0, 0, 32, 32);

    const b = nubes[k];
    const a = k > 0 ? nubes[k - 1] : null;
    const giro = Math.sin(frame / 48) * 0.34;
    const cosG = Math.cos(giro);
    const senG = Math.sin(giro);
    const latido =
      k === 0 || k === FORMAS.length - 1
        ? 1 + 0.05 * Math.max(0, Math.sin(frame / 4.2)) ** 3
        : 1;
    const adios = entre(
      frame,
      FIN_VOZ + 8,
      FIN_VOZ + 62,
      0,
      1,
      Easing.in(Easing.quad),
    );
    for (let p = 0; p < N; p++) {
      const r0 = r[p * 4];
      const r1 = r[p * 4 + 1];
      const r2 = r[p * 4 + 2];
      const r3 = r[p * 4 + 3];
      let u = Math.min(1, Math.max(0, (t - r0 * dur * 0.45) / (dur * 0.55)));
      u = u < 0.5 ? 4 * u * u * u : 1 - (-2 * u + 2) ** 3 / 2;
      const ang = r1 * 6.283;
      const ax = a ? a.x[p] : Math.cos(ang) * (700 + r2 * 900);
      const ay = a ? a.y[p] : Math.sin(ang) * (700 + r2 * 1200);
      const arco = Math.sin(u * Math.PI);
      let x =
        ax + (b.x[p] - ax) * u + Math.cos(ang + u * 4) * arco * (50 + 210 * r2);
      let y =
        ay + (b.y[p] - ay) * u + Math.sin(ang + u * 4) * arco * (50 + 210 * r2);
      let z = (r3 - 0.5) * 120 + Math.sin(ang) * arco * 320;
      // Una de cada doce queda suelta, como polvo alrededor.
      const suelta = p % 12 === 0 ? 1 : 0;
      x =
        x * latido +
        Math.sin(frame / 22 + ang * 3) * (3 + suelta * 60) +
        suelta * (r1 - 0.5) * 260;
      y =
        y * latido +
        Math.cos(frame / 26 + ang * 5) * (3 + suelta * 60) +
        suelta * (r2 - 0.5) * 260;
      x += Math.cos(ang) * adios * (400 + r2 * 1100);
      y += Math.sin(ang) * adios * (300 + r2 * 900) - adios * 500;
      const gx = x * cosG + z * senG;
      z = -x * senG + z * cosG;
      const f = 1400 / (1400 + z);
      const tam = (3.2 + r3 * r3 * 11) * f * (1 + arco * 0.5);
      c.globalAlpha =
        (0.34 + 0.5 * r2) *
        (0.78 + 0.22 * Math.sin(frame / 5 + ang * 9)) *
        (1 - adios);
      c.drawImage(s, 540 + gx * f - tam, 780 + y * f - tam, tam * 2, tam * 2);
    }
    c.globalAlpha = 1;
    // Resplandor: la propia imagen desenfocada encima.
    c.filter = "blur(16px)";
    c.globalAlpha = 0.6;
    c.drawImage(lienzo, 0, 0);
    c.filter = "none";
    c.globalAlpha = 1;
  }, [frame, datos]);

  return (
    <canvas
      ref={ref}
      width={1080}
      height={1920}
      style={{ position: "absolute" }}
    />
  );
};

const Fondo = () => {
  const frame = useCurrentFrame();
  const tono = interpolateColors(
    frame,
    [0, W(29), W(44), W(63), W(118), W(122), W(152), W(190)],
    [
      "#3a1d3f",
      "#0d1d4d",
      "#40285a",
      "#0e3350",
      "#101d4a",
      "#4a2a3c",
      "#5a3322",
      "#4f2036",
    ],
  );
  return (
    <AbsoluteFill style={{ backgroundColor: "#05060f" }}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at ${50 + Math.sin(frame / 90) * 14}% 40%, ${tono} 0%, transparent 62%)`,
        }}
      />
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at ${50 - Math.sin(frame / 70) * 34}% 82%, ${tono} 0%, transparent 42%)`,
          opacity: 0.55,
        }}
      />
    </AbsoluteFill>
  );
};

const PAGINAS = paginar(5);
const Textos = () => {
  const frame = useCurrentFrame();
  const k = PAGINAS.findIndex(
    (p, i) =>
      frame >= p[0].ini - 3 &&
      frame <
        Math.min(
          (PAGINAS[i + 1]?.[0].ini ?? Infinity) - 3,
          p[p.length - 1].fin + 16,
        ),
  );
  const pagina = PAGINAS[k];
  if (!pagina) return null;
  const fin = Math.min(
    (PAGINAS[k + 1]?.[0].ini ?? Infinity) - 3,
    pagina[pagina.length - 1].fin + 16,
  );
  return (
    <div
      style={{
        position: "absolute",
        top: 1300,
        left: 80,
        right: 80,
        height: 290,
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        alignContent: "center",
        gap: "0px 24px",
        fontFamily: SERIF,
        fontSize: 124,
        lineHeight: 1.08,
        color: "#FFF8EA",
        textShadow:
          "0 0 34px rgba(255,205,140,0.75), 0 2px 10px rgba(0,0,0,0.8)",
        opacity: entre(frame, fin - 4, fin, 1, 0),
      }}
    >
      {pagina.map((p) => {
        const u = entre(
          frame,
          p.ini - 3,
          p.ini + 8,
          0,
          1,
          Easing.out(Easing.cubic),
        );
        return (
          <span
            key={p.ini}
            style={{
              opacity: u,
              filter: `blur(${(1 - u) * 14}px)`,
              translate: `0px ${(1 - u) * 26}px`,
            }}
          >
            {p.texto}
          </span>
        );
      })}
    </div>
  );
};

export const FeLuz = () => (
  <AbsoluteFill>
    <Fondo />
    <Particulas />
    <Textos />
    <Audio name="Audio" src={staticFile("fe/luz.mp3")} />
  </AbsoluteFill>
);
