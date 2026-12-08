// Plantilla "relato": historia de terror narrada sobre escenas nocturnas ilustradas (sin rostro).
// Cada escena elige un plano (casa, puerta, porche, dentro, cocina, telefono, vacio, luna) con
// empuje lento de cámara, luces que parpadean, grano y subtítulos limpios palabra a palabra.
// Todo son formas sólidas y gradientes CSS (sin url() ni filtros SVG) para que el render sea estable.
import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, staticFile, useCurrentFrame } from "remotion";
import { azar, resorte, tramo } from "./anim";
import { MONO, SANS, SERIF } from "./estilo";
import { Cubo, Escenario3D, EXTRANO, LUCIA, Personaje, Sombra } from "./Bloques";
import type { Pose } from "./Bloques";
import type { DatosVideo, EscenaDatos, Evento, Palabra } from "./tipos";

const CALIDA = "#ffb45a";

// ---------- piezas comunes ----------
const Cielo = ({ claro = 0 }: { readonly claro?: number }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, #03050b 0%, #0a1628 ${55 + claro * 10}%, #13263d 100%)` }}>
      {Array.from({ length: 70 }).map((_, i) => {
        const tw = 0.35 + 0.65 * Math.abs(Math.sin(f / (14 + azar(i) * 30) + i));
        const s = 2 + Math.floor(azar(i + 3) * 3);
        return (
          <div key={i} style={{ position: "absolute", left: azar(i + 1) * 1080, top: azar(i + 2) * 900, width: s, height: s, borderRadius: s, background: "#dfe8ff", opacity: tw * 0.8 }} />
        );
      })}
    </AbsoluteFill>
  );
};

const Luna = ({ x, y, r }: { readonly x: number; readonly y: number; readonly r: number }) => (
  <>
    <div style={{ position: "absolute", left: x - r * 3, top: y - r * 3, width: r * 6, height: r * 6, borderRadius: "50%", background: "radial-gradient(circle, rgba(200,215,240,0.28) 0%, rgba(200,215,240,0.08) 35%, transparent 60%)" }} />
    <div style={{ position: "absolute", left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: "50%", background: "radial-gradient(circle at 38% 35%, #f6f3ea 0%, #d9d5c7 55%, #aaa697 100%)" }} />
    {[[0.3, 0.4, 0.22], [0.62, 0.3, 0.14], [0.55, 0.66, 0.18], [0.28, 0.7, 0.1]].map(([a, b, c], i) => (
      <div key={i} style={{ position: "absolute", left: x - r + a * 2 * r - c * r, top: y - r + b * 2 * r - c * r, width: c * 2 * r, height: c * 2 * r, borderRadius: "50%", background: "rgba(120,118,108,0.28)" }} />
    ))}
  </>
);

// Resplandor cálido de una lámpara (con parpadeo opcional).
const Luz = ({ x, y, r, color = CALIDA, fuerza = 0.55, parpadea = false }: { readonly x: number; readonly y: number; readonly r: number; readonly color?: string; readonly fuerza?: number; readonly parpadea?: boolean }) => {
  const f = useCurrentFrame();
  const p = parpadea && azar(Math.floor(f / 2) + x) > 0.93 ? 0.35 : 1;
  const hex = Math.round(255 * fuerza * p).toString(16).padStart(2, "0");
  return <div style={{ position: "absolute", left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: "50%", background: `radial-gradient(circle, ${color}${hex} 0%, ${color}22 40%, transparent 70%)` }} />;
};

// Árbol desnudo generado con ramas deterministas.
const ramas = (() => {
  const out: [number, number, number, number, number][] = [];
  const crece = (x: number, y: number, ang: number, largo: number, grosor: number, n: number, k: number) => {
    const x2 = x + Math.cos(ang) * largo;
    const y2 = y + Math.sin(ang) * largo;
    out.push([x, y, x2, y2, grosor]);
    if (n === 0) return;
    crece(x2, y2, ang - 0.35 - azar(k) * 0.3, largo * 0.72, grosor * 0.68, n - 1, k * 2 + 1);
    crece(x2, y2, ang + 0.3 + azar(k + 7) * 0.3, largo * 0.7, grosor * 0.66, n - 1, k * 2 + 2);
  };
  crece(930, 1420, -Math.PI / 2 - 0.12, 330, 46, 6, 1);
  return out;
})();
const Arbol = () => {
  const f = useCurrentFrame();
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, rotate: `${Math.sin(f / 50) * 0.4}deg`, transformOrigin: "930px 1420px" }}>
      {ramas.map(([a, b, c, d, g], i) => (
        <line key={i} x1={a} y1={b} x2={c} y2={d} stroke="#020308" strokeWidth={g} strokeLinecap="round" />
      ))}
    </svg>
  );
};

const Grano = ({ fuerza = 0.14 }: { readonly fuerza?: number }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill
      style={{
        opacity: fuerza,
        backgroundImage:
          "repeating-radial-gradient(circle at 13% 27%, rgba(255,255,255,0.35) 0 1px, transparent 1px 5px), repeating-radial-gradient(circle at 77% 61%, rgba(255,255,255,0.25) 0 1px, transparent 1px 9px)",
        backgroundSize: "47px 47px, 83px 83px",
        backgroundPosition: `${Math.floor(azar(f) * 47)}px ${Math.floor(azar(f + 9) * 47)}px, ${Math.floor(azar(f + 3) * 83)}px ${Math.floor(azar(f + 5) * 83)}px`,
      }}
    />
  );
};

// Sacudida de los golpes: 3 impactos separados 9 fotogramas a partir de cada evento "golpes".
const sacudida = (f: number, eventos: readonly Evento[]) => {
  let dx = 0;
  for (const ev of eventos) {
    if (ev.accion !== "golpes") continue;
    const veces = Number(ev.veces ?? 3);
    for (let k = 0; k < veces; k++) {
      const t = f - (ev.f + k * 9);
      if (t >= 0 && t < 6) dx += Math.sin(t * 2.6) * (6 - t) * 2.2;
    }
  }
  return dx;
};

// ---------- planos ----------
const Casa = () => (
  <AbsoluteFill>
    <Cielo />
    <Luna x={210} y={640} r={70} />
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      <rect x={0} y={1390} width={1080} height={530} fill="#07100c" />
      <polygon points="540,1400 600,1400 760,1920 320,1920" fill="#141a18" />
      <polygon points="120,1080 540,790 960,1080" fill="#070b14" />
      <rect x={170} y={1070} width={740} height={340} fill="#0c1524" />
      <polygon points="400,1110 540,1010 680,1110" fill="#08101c" />
      <rect x={500} y={1240} width={80} height={160} fill="#3a1410" />
      <rect x={430} y={1395} width={220} height={20} fill="#05080e" />
    </svg>
    {[[260, 1180], [380, 1180], [700, 1180], [820, 1180], [540, 1070]].map(([x, y], i) => (
      <div key={i}>
        <Luz x={x} y={y + 40} r={130} fuerza={0.35} />
        <div style={{ position: "absolute", left: x - 40, top: y, width: 80, height: 90, background: "linear-gradient(180deg, #ffd18a, #f59d3c)", boxShadow: "inset 0 0 0 6px #0c1524" }} />
        <div style={{ position: "absolute", left: x - 3, top: y, width: 6, height: 90, background: "#0c1524" }} />
      </div>
    ))}
    <Luz x={470} y={1250} r={70} fuerza={0.8} parpadea />
    <Luz x={610} y={1250} r={70} fuerza={0.8} />
    <Arbol />
  </AbsoluteFill>
);

const Puerta = ({ dx }: { readonly dx: number }) => (
  <AbsoluteFill style={{ background: "#0c1826" }}>
    <AbsoluteFill style={{ backgroundImage: "repeating-linear-gradient(180deg, #0f1d2e 0 54px, #091421 54px 58px)" }} />
    <Luz x={170} y={760} r={260} fuerza={0.55} parpadea />
    <Luz x={910} y={760} r={260} fuerza={0.55} />
    {[170, 910].map((x) => (
      <div key={x}>
        <div style={{ position: "absolute", left: x - 34, top: 700, width: 68, height: 110, borderRadius: 10, background: "linear-gradient(180deg, #ffe2a8, #ff9f3d)", boxShadow: "0 0 0 8px #10161c" }} />
        <div style={{ position: "absolute", left: x - 44, top: 676, width: 88, height: 26, borderRadius: 6, background: "#10161c" }} />
      </div>
    ))}
    <div style={{ position: "absolute", left: 260 + dx, top: 360, width: 560, height: 1240, background: "#0a1422", boxShadow: "0 0 0 26px #06101b, inset 0 0 120px rgba(0,0,0,0.6)" }}>
      {[[60, 70], [300, 70]].map(([l, t], i) => (
        <div key={i} style={{ position: "absolute", left: l, top: t, width: 200, height: 260, background: "linear-gradient(160deg, #22384f 0%, #101d2c 60%)", boxShadow: "inset 0 0 0 14px #08111c" }} />
      ))}
      {[[60, 420], [300, 420], [60, 820], [300, 820]].map(([l, t], i) => (
        <div key={i} style={{ position: "absolute", left: l, top: t, width: 200, height: 330, boxShadow: "inset 0 0 0 12px #07101a, inset 0 0 40px rgba(0,0,0,0.5)" }} />
      ))}
      <div style={{ position: "absolute", left: 490, top: 660, width: 34, height: 34, borderRadius: 17, background: "#b08a4a" }} />
      <div style={{ position: "absolute", left: 230, top: 560, width: 100, height: 16, borderRadius: 4, background: "#8d6e3a" }} />
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1600, height: 320, background: "linear-gradient(180deg, #0d1219, #05070b)" }} />
    <div style={{ position: "absolute", left: 340, top: 1640, width: 400, height: 90, background: "#2a1d14", borderRadius: 8 }} />
  </AbsoluteFill>
);

const Porche = ({ figura }: { readonly figura: boolean }) => {
  const f = useCurrentFrame();
  const resp = Math.sin(f / 22) * 4;
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #05070c 0%, #0a0d14 60%, #050608 100%)" }}>
      <Cielo />
      <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.2) 70%)" }} />
      <Luz x={870} y={760} r={420} fuerza={0.5} parpadea />
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <rect x={700} y={640} width={380} height={760} fill="#1a120c" />
        <rect x={760} y={700} width={190} height={560} fill="#0d0805" />
        <rect x={680} y={600} width={420} height={40} fill="#c98a4a" />
        <rect x={700} y={640} width={26} height={760} fill="#d89a58" />
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <rect key={i} x={560 + i * 22} y={1120 + i * 64} width={12} height={180} fill="#b87a3f" />
        ))}
        <line x1={540} y1={1110} x2={700} y2={1020} stroke="#d89a58" strokeWidth={18} />
        <line x1={540} y1={1110} x2={720} y2={1560} stroke="#d89a58" strokeWidth={20} />
        {[0, 1, 2, 3, 4].map((i) => (
          <rect key={i} x={420 + i * 30} y={1400 + i * 90} width={700} height={22} fill="#2a1a0e" />
        ))}
      </svg>
      {figura && (
        <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: resp }}>
          <path d="M330 980 C330 900 380 860 420 860 C470 860 515 905 512 985 C512 1030 500 1060 492 1075 C560 1110 600 1180 610 1320 L640 1700 L220 1700 L250 1320 C255 1190 290 1110 350 1075 C338 1050 330 1020 330 980 Z" fill="#040507" />
          <path d="M505 960 C514 1000 510 1040 494 1074 C556 1108 596 1176 606 1300" stroke="#a86a33" strokeWidth={5} fill="none" opacity={0.55} />
        </svg>
      )}
    </AbsoluteFill>
  );
};

const Dentro = ({ dx, eventos }: { readonly dx: number; readonly eventos: readonly Evento[] }) => {
  const f = useCurrentFrame();
  // Sombra de dos pies en la rendija de luz bajo la puerta, que se mueven un poco.
  const pie = Math.sin(f / 18) * 10;
  const golpeando = eventos.some((e) => e.accion === "golpes" && f >= e.f);
  return (
    <AbsoluteFill style={{ background: "#0d0907" }}>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <polygon points="0,0 360,520 360,1400 0,1920" fill="#1b130e" />
        <polygon points="1080,0 720,520 720,1400 1080,1920" fill="#160f0b" />
        <polygon points="0,1920 360,1400 720,1400 1080,1920" fill="#22160e" />
        <polygon points="0,0 1080,0 720,520 360,520" fill="#0a0705" />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <line key={i} x1={360 + i * 72} y1={1400} x2={-200 + i * 296} y2={1920} stroke="#1a110a" strokeWidth={4} />
        ))}
      </svg>
      <Luz x={160} y={700} r={300} fuerza={0.4} />
      <div style={{ position: "absolute", left: 120, top: 640, width: 80, height: 110, borderRadius: "40px 40px 6px 6px", background: "linear-gradient(180deg, #ffd49a, #e08a35)" }} />
      <div style={{ position: "absolute", left: 420 + dx, top: 640, width: 240, height: 720, background: "#120c08", boxShadow: "0 0 0 14px #0a0604" }}>
        <div style={{ position: "absolute", left: 112, top: 300, width: 16, height: 16, borderRadius: 8, background: golpeando ? "#fff1cf" : "#3a2a1a" }} />
        <div style={{ position: "absolute", left: 200, top: 380, width: 22, height: 22, borderRadius: 11, background: "#7a5d30" }} />
      </div>
      <div style={{ position: "absolute", left: 420, top: 1356, width: 240, height: 10, background: "linear-gradient(90deg, #ffdca0, #ffc677)" }} />
      <div style={{ position: "absolute", left: 470 + pie, top: 1356, width: 44, height: 10, background: "#0a0604" }} />
      <div style={{ position: "absolute", left: 566 - pie * 0.6, top: 1356, width: 44, height: 10, background: "#0a0604" }} />
      <Luz x={540} y={1380} r={160} fuerza={0.3} />
    </AbsoluteFill>
  );
};

const Cocina = ({ suena }: { readonly suena: boolean }) => {
  const f = useCurrentFrame();
  const brillo = suena ? 0.55 + 0.45 * Math.abs(Math.sin(f / 5)) : 0.6;
  return (
    <AbsoluteFill style={{ background: "#2a2420" }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 1100, background: "linear-gradient(180deg, #3b3028, #4a3c30)" }} />
      <div style={{ position: "absolute", left: 380, top: 300, width: 320, height: 380, background: "linear-gradient(180deg, #071022, #12233c)", boxShadow: "inset 0 0 0 16px #e9dcc6" }}>
        <div style={{ position: "absolute", left: 152, top: 0, width: 16, height: 380, background: "#e9dcc6" }} />
        <div style={{ position: "absolute", left: 0, top: 182, width: 320, height: 16, background: "#e9dcc6" }} />
        <div style={{ position: "absolute", left: 220, top: 60, width: 46, height: 46, borderRadius: 23, background: "#e8e4d6" }} />
      </div>
      {[[0, 160, 340], [740, 160, 340]].map(([l, t, w], i) => (
        <div key={i} style={{ position: "absolute", left: l, top: t, width: w, height: 520, background: "#d8ccb6", boxShadow: "inset 0 0 0 10px #b9ab92" }}>
          <div style={{ position: "absolute", left: w / 2 - 5, top: 0, width: 10, height: 520, background: "#b9ab92" }} />
        </div>
      ))}
      {[180, 540, 900].map((x) => (
        <Luz key={x} x={x} y={760} r={220} fuerza={0.5} color="#ffd59a" />
      ))}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1080, height: 50, background: "#6e4a2c" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1130, height: 520, background: "#14100d" }}>
        {[0, 1, 2, 3].map((i) => (
          <div key={i} style={{ position: "absolute", left: 20 + i * 265, top: 30, width: 240, height: 460, boxShadow: "inset 0 0 0 6px #241c16" }} />
        ))}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1650, height: 270, background: "linear-gradient(180deg, #3a2a1c, #1d140d)" }} />
      <div style={{ position: "absolute", left: 600, top: 1040, width: 150, height: 44, borderRadius: 10, background: "#0a0a0c", transform: "skewX(-30deg)" }}>
        <div style={{ position: "absolute", inset: 5, borderRadius: 7, background: `rgba(150,200,255,${brillo})` }} />
      </div>
      <Luz x={680} y={1040} r={140} fuerza={0.6 * brillo} color="#9fd0ff" />
      <AbsoluteFill style={{ background: "rgba(5,10,25,0.35)" }} />
    </AbsoluteFill>
  );
};

const Telefono = ({ contesta }: { readonly contesta: number | null }) => {
  const f = useCurrentFrame();
  const enLlamada = contesta !== null && f >= contesta;
  const seg = enLlamada ? Math.floor((f - (contesta as number)) / 30) : 0;
  const pulso = 1 + 0.06 * Math.abs(Math.sin(f / 8));
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, #1a2436 0%, #05070c 70%)" }}>
      <div style={{ position: "absolute", left: 250, top: 330, width: 580, height: 1180, borderRadius: 80, background: "#0b0c10", boxShadow: "0 0 0 6px #2a2d36, 0 40px 120px rgba(0,0,0,0.8)" }}>
        <div style={{ position: "absolute", inset: 22, borderRadius: 62, background: "linear-gradient(180deg, #2b3550 0%, #101624 100%)" }} />
        <div style={{ position: "absolute", left: 225, top: 40, width: 130, height: 34, borderRadius: 17, background: "#000" }} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 230, textAlign: "center" }}>
          <div style={{ margin: "0 auto", width: 200, height: 200, borderRadius: 100, background: "#5b6b8c", color: "#fff", fontFamily: SANS, fontWeight: 700, fontSize: 96, lineHeight: "200px", scale: String(enLlamada ? 1 : pulso) }}>P</div>
          <div style={{ marginTop: 40, fontFamily: SANS, fontWeight: 600, fontSize: 76, color: "#fff" }}>Papá</div>
          <div style={{ marginTop: 14, fontFamily: SANS, fontSize: 40, color: "rgba(255,255,255,0.75)" }}>
            {enLlamada ? `00:${String(seg).padStart(2, "0")}` : "llamando…"}
          </div>
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 120, display: "flex", justifyContent: "center", gap: 120 }}>
          <div style={{ width: 130, height: 130, borderRadius: 65, background: "#e5484d" }} />
          {!enLlamada && <div style={{ width: 130, height: 130, borderRadius: 65, background: "#30a46c" }} />}
        </div>
      </div>
    </AbsoluteFill>
  );
};

const Nubes = () => {
  const f = useCurrentFrame();
  return (
    <>
      {Array.from({ length: 9 }).map((_, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: -300 + azar(i) * 1200 + ((f * (0.4 + azar(i + 4) * 0.6)) % 400) - 200,
            top: 150 + azar(i + 9) * 1400,
            width: 900,
            height: 420,
            borderRadius: "50%",
            background: "radial-gradient(ellipse, rgba(120,125,135,0.32) 0%, rgba(60,64,72,0.18) 45%, transparent 70%)",
          }}
        />
      ))}
    </>
  );
};

const LunaCta = () => {
  const f = useCurrentFrame();
  const a = resorte(f, 6, 120, 16);
  const b = resorte(f, 20, 120, 16);
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #0a0c11, #191c23 60%, #0a0b0e)" }}>
      <Luna x={540} y={560} r={210} />
      <Nubes />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1000, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 118, color: "#fff", opacity: a, translate: `0 ${(1 - a) * 40}px`, textShadow: "0 6px 30px rgba(0,0,0,0.8)" }}>
        Suscríbete
      </div>
      <div style={{ position: "absolute", left: 120, right: 120, top: 1200, textAlign: "center", fontFamily: SANS, fontWeight: 500, fontSize: 60, lineHeight: 1.25, color: "rgba(255,255,255,0.9)", opacity: b }}>
        para más historias de terror
      </div>
    </AbsoluteFill>
  );
};

// ---------- personajes 3D de bloques ----------
const Sala = () => (
  <AbsoluteFill style={{ background: "linear-gradient(180deg, #2a1c14 0%, #3a281c 62%, #1c130d 62%, #120c08 100%)" }}>
    <div style={{ position: "absolute", left: 600, top: 260, width: 330, height: 460, background: "linear-gradient(180deg, #050a16, #10203a)", boxShadow: "inset 0 0 0 16px #1e140e" }}>
      <div style={{ position: "absolute", left: 157, top: 0, width: 16, height: 460, background: "#1e140e" }} />
      <div style={{ position: "absolute", left: 220, top: 70, width: 50, height: 50, borderRadius: 25, background: "#e8e4d6" }} />
    </div>
    <Luz x={190} y={560} r={360} fuerza={0.6} />
    <div style={{ position: "absolute", left: 140, top: 470, width: 100, height: 90, borderRadius: "50px 50px 8px 8px", background: "linear-gradient(180deg, #ffd9a0, #e9963f)" }} />
    <div style={{ position: "absolute", left: 184, top: 560, width: 12, height: 420, background: "#140d08" }} />
    {[0, 1, 2, 3].map((i) => (
      <div key={i} style={{ position: "absolute", left: 80 + i * 70, top: 330 - i * 4, width: 46, height: 120 + i * 6, background: ["#5a2a22", "#2a4a5a", "#6a5a2a", "#3a2a4a"][i] }} />
    ))}
  </AbsoluteFill>
);

const Actores = ({ plano, pose, golpes }: { readonly plano: string; readonly pose?: Pose; readonly golpes: readonly number[] }) => {
  if (plano === "porche")
    return (
      <>
        <Sombra x={590} y={1390} w={340} />
        <Escenario3D>
          <Personaje a={EXTRANO} pose="golpea" golpes={golpes} x={590} y={1390} ry={-58} escala={0.95} luz={0.85} />
        </Escenario3D>
      </>
    );
  if (plano === "dentro")
    return (
      <>
        <Sombra x={330} y={1640} w={340} />
        <Escenario3D>
          <Personaje a={LUCIA} pose={pose ?? "quieto"} x={330} y={1640} ry={160} escala={1.0} luz={0.8} />
        </Escenario3D>
      </>
    );
  if (plano === "cocina")
    return (
      <>
        <Sombra x={360} y={1700} w={360} />
        <Escenario3D>
          <Personaje a={LUCIA} pose="telefono" x={360} y={1700} ry={28} escala={1.1} luz={0.9} />
        </Escenario3D>
      </>
    );
  if (plano === "sala")
    return (
      <>
        <Escenario3D>
          <Cubo w={820} h={130} d={300} x={540} y={1330} color="#4a5a3a" luz={0.8} />
          <Cubo w={820} h={260} d={80} x={540} y={1170} z={-150} color="#4a5a3a" luz={0.8} />
          <Cubo w={90} h={220} d={300} x={175} y={1250} color="#4a5a3a" luz={0.8} />
          <Cubo w={90} h={220} d={300} x={905} y={1250} color="#4a5a3a" luz={0.8} />
          <Personaje a={LUCIA} pose={pose ?? "sentada"} x={560} y={1270} z={20} ry={18} escala={1.05} luz={0.95} />
        </Escenario3D>
      </>
    );
  return null;
};

// ---------- subtítulos ----------
const grupos = (palabras: readonly Palabra[]) => {
  const out: Palabra[][] = [];
  let act: Palabra[] = [];
  for (const p of palabras) {
    act.push(p);
    if (/[.,;:?!…]$/.test(p.t) || act.length >= 5) {
      out.push(act);
      act = [];
    }
  }
  if (act.length) out.push(act);
  return out;
};

const Subtitulos = ({ e }: { readonly e: EscenaDatos }) => {
  const f = useCurrentFrame();
  const gs = grupos(e.trozos.flatMap((t) => t.palabras));
  let g = 0;
  while (g + 1 < gs.length && f >= gs[g + 1][0].f) g++;
  const grupo = gs[g];
  if (!grupo || f < grupo[0].f - 2) return null;
  const fin = gs[g + 1]?.[0].f ?? e.dur;
  const sale = tramo(f, fin - 3, fin);
  return (
    <div
      style={{
        position: "absolute",
        left: 70,
        right: 70,
        top: 1560,
        textAlign: "center",
        fontFamily: SANS,
        fontWeight: 800,
        fontSize: 72,
        lineHeight: 1.15,
        color: "#fff",
        WebkitTextStroke: "2px rgba(0,0,0,0.9)",
        textShadow: "0 4px 0 rgba(0,0,0,0.9), 0 0 30px rgba(0,0,0,0.9)",
        opacity: 1 - sale,
      }}
    >
      {grupo.map((p, i) => {
        const dicha = f >= p.f;
        const activa = dicha && (i === grupo.length - 1 || f < grupo[i + 1].f);
        return (
          <span key={i} style={{ display: "inline-block", margin: "0 10px", opacity: dicha ? 1 : 0.35, color: activa ? "#ffcf70" : "#fff" }}>
            {p.t.replace(/["“”«»]/g, "")}
          </span>
        );
      })}
    </div>
  );
};

const Titular = ({ texto }: { readonly texto: string }) => {
  const f = useCurrentFrame();
  const a = resorte(f, 4, 140, 16);
  const sale = tramo(f, 95, 110);
  return (
    <div style={{ position: "absolute", left: 80, right: 80, top: 250, textAlign: "center", fontFamily: SERIF, fontStyle: "italic", fontSize: 96, lineHeight: 1.05, color: "#f4efe6", opacity: a * (1 - sale), textShadow: "0 4px 30px rgba(0,0,0,0.9)" }}>
      {texto}
    </div>
  );
};

// ---------- escena ----------
const Escena = ({ e, i, n }: { readonly e: EscenaDatos; readonly i: number; readonly n: number }) => {
  const f = useCurrentFrame();
  const plano = String(e.widget.plano ?? "casa");
  const dx = sacudida(f, e.eventos);
  const zoom = 1.02 + 0.07 * tramo(f, 0, e.dur + 5);
  const fundido = i > 0 ? 1 - tramo(f, 0, 8) : 1 - tramo(f, 0, 12);
  const golpes = e.eventos.filter((v) => v.accion === "golpes").flatMap((v) => Array.from({ length: Number(v.veces ?? 3) }, (_, k) => v.f + k * 9));
  const contesta = e.eventos.find((v) => v.accion === "contesta")?.f ?? null;
  const suena = e.eventos.some((v) => v.accion === "timbre" && f >= v.f);
  const ultima = i === n - 1;
  let fondo;
  if (plano === "puerta") fondo = <Puerta dx={dx} />;
  else if (plano === "porche") fondo = <Porche figura={false} />;
  else if (plano === "sala") fondo = <Sala />;
  else if (plano === "vacio") fondo = <Porche figura={false} />;
  else if (plano === "dentro") fondo = <Dentro dx={dx} eventos={e.eventos} />;
  else if (plano === "cocina") fondo = <Cocina suena={suena} />;
  else if (plano === "telefono") fondo = <Telefono contesta={contesta} />;
  else if (plano === "luna") fondo = <LunaCta />;
  else fondo = <Casa />;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ scale: String(zoom), translate: `${dx * 0.3}px 0` }}>
        {fondo}
        <Actores plano={plano} pose={(e.widget.pose as Pose | undefined) ?? undefined} golpes={golpes} />
      </AbsoluteFill>
      <AbsoluteFill style={{ boxShadow: "inset 0 0 380px rgba(0,0,0,0.9)" }} />
      <Grano />
      {i === 0 && typeof e.widget.titulo === "string" ? <Titular texto={e.widget.titulo} /> : null}
      {!ultima && <AbsoluteFill style={{ background: "linear-gradient(180deg, transparent 74%, rgba(0,0,0,0.6) 80%, rgba(0,0,0,0.6) 90%, transparent 97%)" }} />}
      {!ultima && <Subtitulos e={e} />}
      <AbsoluteFill style={{ background: "#000", opacity: fundido }} />
    </AbsoluteFill>
  );
};

export const VideoRelato = ({ datos }: { readonly datos: DatosVideo & { readonly serie?: string } }) => {
  const n = datos.escenas.length;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {datos.escenas.map((e, i) => (
        <Sequence key={e.id} name={e.id} from={e.from} durationInFrames={e.dur}>
          <Escena e={e} i={i} n={n} />
        </Sequence>
      ))}
      <div style={{ position: "absolute", left: 64, top: 110, fontFamily: MONO, fontSize: 28, color: "rgba(255,255,255,0.6)", letterSpacing: 1 }}>
        // {datos.serie || "historia de terror"}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 110, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 32, color: "rgba(255,255,255,0.7)" }}>
        @zerx.ai0
      </div>
      <Audio src={staticFile(`replica/${datos.slug}/voz.mp3`)} />
      <Audio src={staticFile(`replica/${datos.slug}/musica.wav`)} />
    </AbsoluteFill>
  );
};
