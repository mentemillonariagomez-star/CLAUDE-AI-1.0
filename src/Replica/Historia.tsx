// Plantilla "historia": narración sin presentador para terror, datos curiosos y motivación.
// Subtítulos grandes palabra a palabra, fondo animado por tema, cifra gigante por escena y CTA final.
import { Audio } from "@remotion/media";
import { AbsoluteFill, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { azar, borroso, CL, resorte, tramo } from "./anim";
import { MONO, SANS, TITULO } from "./estilo";
import type { DatosVideo, EscenaDatos, Palabra } from "./tipos";

type Tema = {
  acento: string;
  texto: string;
  etiqueta: string;
  flash: string;
};
const TEMAS: Record<string, Tema> = {
  terror: { acento: "#ef2b2b", texto: "#f2efe9", etiqueta: "historia de terror · ficción", flash: "#000000" },
  datos: { acento: "#22d3ee", texto: "#ffffff", etiqueta: "dato curioso", flash: "#ffffff" },
  motivacion: { acento: "#fbbf24", texto: "#ffffff", etiqueta: "motivación", flash: "#fff3d6" },
};

// ---------- Fondos animados ----------
const FondoTerror = () => {
  const f = useCurrentFrame();
  const parpadeo = azar(Math.floor(f / 3)) > 0.97 ? 0.55 : 1;
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 90% 70% at 50% 40%, #1a1418 0%, #07070a 70%)", opacity: parpadeo }}>
      {[0, 1, 2, 3].map((i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            width: 1400,
            height: 900,
            left: -160 + Math.sin(f / (90 + i * 23) + i) * 220,
            top: 300 + i * 360 + Math.cos(f / (110 + i * 17)) * 80,
            background: "radial-gradient(ellipse at center, rgba(160,160,175,0.16) 0%, transparent 65%)",
          }}
        />
      ))}
      <AbsoluteFill
        style={{
          opacity: 0.16,
          backgroundImage:
            "repeating-radial-gradient(circle at 13% 27%, rgba(255,255,255,0.35) 0 1px, transparent 1px 5px), repeating-radial-gradient(circle at 77% 61%, rgba(255,255,255,0.25) 0 1px, transparent 1px 9px)",
          backgroundSize: "47px 47px, 83px 83px",
          backgroundPosition: `${Math.floor(azar(f) * 47)}px ${Math.floor(azar(f + 9) * 47)}px, ${Math.floor(azar(f + 3) * 83)}px ${Math.floor(azar(f + 5) * 83)}px`,
        }}
      />
      <AbsoluteFill style={{ boxShadow: "inset 0 0 420px rgba(0,0,0,0.95)" }} />
    </AbsoluteFill>
  );
};

const FondoDatos = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 100% 80% at 50% 30%, #0f2350 0%, #050817 70%)" }}>
      {[["#7c3aed", 0], ["#0891b2", 1], ["#db2777", 2]].map(([c, i]) => (
        <div
          key={String(i)}
          style={{
            position: "absolute",
            width: 1100,
            height: 1100,
            left: -200 + Number(i) * 380 + Math.sin(f / 120 + Number(i)) * 120,
            top: 200 + Number(i) * 420 + Math.cos(f / 140 + Number(i)) * 100,
            background: `radial-gradient(circle, ${c}55 0%, transparent 60%)`,
          }}
        />
      ))}
      {new Array(140).fill(0).map((_, i) => {
        const x = (azar(i) * 1080 + f * (0.2 + azar(i + 1) * 0.8)) % 1080;
        const y = azar(i + 2) * 1920;
        const tw = 0.4 + 0.6 * Math.abs(Math.sin(f / (8 + azar(i + 3) * 20) + i));
        const r = 1 + azar(i + 4) * 2.5;
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: r * 2, height: r * 2, borderRadius: r, background: "white", opacity: tw }} />;
      })}
      <AbsoluteFill style={{ boxShadow: "inset 0 0 300px rgba(0,0,0,0.8)" }} />
    </AbsoluteFill>
  );
};

const FondoMotivacion = ({ total }: { readonly total: number }) => {
  const f = useCurrentFrame();
  const sube = interpolate(f, [0, total], [0, 1], CL);
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #120a2a 0%, #3b1350 30%, #b4381a 68%, #f59e0b 100%)" }}>
      <div
        style={{
          position: "absolute",
          left: 540 - 380,
          top: 1500 - sube * 420,
          width: 760,
          height: 760,
          borderRadius: 380,
          background: "radial-gradient(circle, #fff7d6 0%, #fcd34d 25%, rgba(251,146,60,0.5) 50%, transparent 70%)",
        }}
      />
      <AbsoluteFill
        style={{
          opacity: 0.18,
          background: `repeating-conic-gradient(from ${f * 0.15}deg at 50% ${78 - sube * 22}%, rgba(255,240,200,0.9) 0deg 4deg, transparent 4deg 14deg)`,
        }}
      />
      {new Array(60).fill(0).map((_, i) => {
        const y = 1920 - ((f * (1 + azar(i) * 2) + azar(i + 1) * 1920) % 1920);
        const x = azar(i + 2) * 1080 + Math.sin(f / 30 + i) * 20;
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: 5, height: 5, borderRadius: 3, background: "#ffe8b0", opacity: 0.5 }} />;
      })}
      <AbsoluteFill style={{ boxShadow: "inset 0 0 300px rgba(10,0,20,0.7)" }} />
    </AbsoluteFill>
  );
};

// ---------- Subtítulos grandes palabra a palabra ----------
const agrupar = (palabras: readonly Palabra[]) => {
  const grupos: Palabra[][] = [];
  let act: Palabra[] = [];
  for (const p of palabras) {
    act.push(p);
    if (/[.,;:?!…]$/.test(p.t) || act.length >= 4) {
      grupos.push(act);
      act = [];
    }
  }
  if (act.length) grupos.push(act);
  return grupos;
};

const Subtitulos = ({ e, tema, ultima }: { readonly e: EscenaDatos; readonly tema: Tema; readonly ultima: boolean }) => {
  const f = useCurrentFrame();
  const grupos = agrupar(e.trozos.flatMap((t) => t.palabras));
  let g = 0;
  while (g + 1 < grupos.length && f >= grupos[g + 1][0].f) g++;
  const grupo = grupos[g];
  if (!grupo || f < grupo[0].f - 2) return null;
  const fin = grupos[g + 1]?.[0].f ?? (ultima ? Infinity : e.dur);
  const sale = Number.isFinite(fin) ? tramo(f, fin - 3, fin) : 0;
  const entra = resorte(f, grupo[0].f - 2, 260, 13);
  return (
    <div
      style={{
        position: "absolute",
        left: 60,
        right: 60,
        top: 1080,
        textAlign: "center",
        fontFamily: TITULO,
        fontSize: 104,
        lineHeight: 1.08,
        textTransform: "uppercase",
        color: tema.texto,
        textShadow: "0 6px 0 rgba(0,0,0,0.85), 0 0 40px rgba(0,0,0,0.7)",
        WebkitTextStroke: "3px rgba(0,0,0,0.9)",
        opacity: 1 - sale,
        scale: String(0.9 + 0.1 * entra),
      }}
    >
      {grupo.map((p, i) => {
        const dicha = f >= p.f;
        const activa = dicha && (i === grupo.length - 1 || f < grupo[i + 1].f);
        const pop = activa ? 1 + 0.12 * (1 - tramo(f, p.f, p.f + 6)) : 1;
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              margin: "0 12px",
              opacity: dicha ? 1 : 0.25,
              color: activa ? tema.acento : tema.texto,
              scale: String(pop),
            }}
          >
            {p.t.replace(/["“”«»]/g, "")}
          </span>
        );
      })}
    </div>
  );
};

// ---------- Cifra gigante (cuenta si es número) ----------
const Foco = ({ texto, tema }: { readonly texto: string; readonly tema: Tema }) => {
  const f = useCurrentFrame();
  const m = texto.match(/^([\d.,]+)(.*)$/);
  let mostrado = texto;
  if (m) {
    const limpio = m[1].replace(/,/g, "");
    const n = parseFloat(limpio);
    if (!Number.isNaN(n) && !/:/.test(texto) && !/\d/.test(m[2])) {
      const dec = (limpio.split(".")[1] ?? "").length;
      const v = n * tramo(f, 4, 34);
      const s = v.toFixed(dec);
      const [ent, frac] = s.split(".");
      const conMiles = m[1].includes(",") ? ent.replace(/\B(?=(\d{3})+(?!\d))/g, ",") : ent;
      mostrado = conMiles + (frac ? "." + frac : "") + m[2];
    }
  }
  const s = resorte(f, 2, 200, 11);
  return (
    <div
      style={{
        position: "absolute",
        left: 40,
        right: 40,
        top: 520,
        textAlign: "center",
        fontFamily: TITULO,
        fontSize: Math.min(230, 1500 / Math.max(4, mostrado.length)),
        lineHeight: 1,
        color: tema.acento,
        textShadow: `0 0 60px ${tema.acento}88, 0 8px 0 rgba(0,0,0,0.6)`,
        scale: String(0.6 + 0.4 * s),
        opacity: tramo(f, 2, 7),
        filter: borroso((1 - tramo(f, 2, 9)) * 10),
      }}
    >
      {mostrado}
    </div>
  );
};

const Titular = ({ texto, tema }: { readonly texto: string; readonly tema: Tema }) => {
  const f = useCurrentFrame();
  const t = tramo(f, 0, 8);
  return (
    <div
      style={{
        position: "absolute",
        left: 60,
        right: 60,
        top: 420,
        textAlign: "center",
        fontFamily: TITULO,
        fontSize: Math.min(124, 2000 / Math.max(10, texto.length)),
        lineHeight: 1.02,
        textTransform: "uppercase",
        color: tema.texto,
        letterSpacing: `${(1 - t) * 0.3}em`,
        opacity: t,
        textShadow: "0 8px 0 rgba(0,0,0,0.7)",
      }}
    >
      {texto}
      <div style={{ width: 220 * t, height: 10, background: tema.acento, margin: "26px auto 0", borderRadius: 5 }} />
    </div>
  );
};

const Cta = ({ tema }: { readonly tema: Tema }) => {
  const f = useCurrentFrame();
  const s = resorte(f, 6, 180, 10);
  const pulso = 1 + 0.06 * Math.sin(f / 5);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 560, display: "flex", justifyContent: "center", scale: String(s) }}>
      <div style={{ position: "relative", scale: String(pulso) }}>
        <div style={{ width: 300, height: 220, borderRadius: 60, background: tema.acento, boxShadow: `0 0 80px ${tema.acento}aa` }} />
        <div style={{ position: "absolute", left: 70, bottom: -50, width: 0, height: 0, borderLeft: "40px solid transparent", borderRight: "40px solid transparent", borderTop: `70px solid ${tema.acento}` }} />
        {[0, 1, 2].map((i) => (
          <div key={i} style={{ position: "absolute", top: 90, left: 70 + i * 60, width: 40, height: 40, borderRadius: 20, background: "#0a0a0a", opacity: 0.4 + 0.6 * Math.abs(Math.sin(f / 6 - i)) }} />
        ))}
      </div>
    </div>
  );
};

const Escena = ({ e, tema, i, n, titulo }: { readonly e: EscenaDatos; readonly tema: Tema; readonly i: number; readonly n: number; readonly titulo: string }) => {
  const f = useCurrentFrame();
  const flash = i > 0 ? 1 - tramo(f, 0, 6) : 0;
  const foco = typeof e.widget.foco === "string" ? e.widget.foco : "";
  const ultima = i === n - 1;
  return (
    <AbsoluteFill>
      {i === 0 ? <Titular texto={titulo} tema={tema} /> : ultima ? <Cta tema={tema} /> : foco ? <Foco texto={foco} tema={tema} /> : null}
      <Subtitulos e={e} tema={tema} ultima={ultima} />
      <AbsoluteFill style={{ background: tema.flash, opacity: flash * (tema.flash === "#000000" ? 0.9 : 0.35), pointerEvents: "none" }} />
    </AbsoluteFill>
  );
};

export const VideoHistoria = ({ datos }: { readonly datos: DatosVideo & { readonly tema?: string; readonly serie?: string } }) => {
  const f = useCurrentFrame();
  const tema = TEMAS[datos.tema ?? "datos"] ?? TEMAS.datos;
  const n = datos.escenas.length;
  const titulo = typeof datos.escenas[0]?.widget.titulo === "string" ? String(datos.escenas[0].widget.titulo) : "";
  // Cámara: empuje lento por escena (Ken Burns).
  const act = datos.escenas.find((e) => f >= e.from && f < e.from + e.dur) ?? datos.escenas[n - 1];
  const zoom = 1 + 0.06 * tramo(f, act.from, act.from + act.dur, 0, 1);
  const Fondo = datos.tema === "terror" ? FondoTerror : datos.tema === "motivacion" ? () => <FondoMotivacion total={datos.total} /> : FondoDatos;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ scale: String(zoom) }}>
        <Fondo />
      </AbsoluteFill>
      {/* Barra de progreso y etiqueta */}
      <div style={{ position: "absolute", left: 0, top: 0, height: 10, width: `${(f / datos.total) * 100}%`, background: tema.acento }} />
      <div style={{ position: "absolute", left: 64, top: 110, fontFamily: MONO, fontSize: 30, color: "rgba(255,255,255,0.75)", letterSpacing: 1 }}>
        // {datos.serie || tema.etiqueta}
      </div>
      {datos.escenas.map((e, i) => (
        <Sequence key={e.id} name={e.id} from={e.from} durationInFrames={e.dur}>
          <Escena e={e} tema={tema} i={i} n={n} titulo={titulo} />
        </Sequence>
      ))}
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 120, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 34, color: "rgba(255,255,255,0.8)" }}>
        @zerx.ai0
      </div>
      <Audio src={staticFile(`replica/${datos.slug}/voz.mp3`)} />
      <Audio src={staticFile(`replica/${datos.slug}/musica.wav`)} />
    </AbsoluteFill>
  );
};
