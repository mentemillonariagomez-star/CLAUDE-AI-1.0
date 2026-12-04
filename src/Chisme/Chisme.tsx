// Formato "Chisme de crianza": historia narrada con dilema y pregunta final para comentarios.
// Las escenas se anclan a palabras de la narración (índices de <slug>.datos.json).
import { AbsoluteFill, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { Expr, Persona, Tipo } from "./Personajes";
import { Burbujas, Cama, Chat, Chip, Companeros, Consola, CorreoBanco, CuentaJuego, Dilema, Fondo, H, Monedas, pop, POPPINS, Puerta, Sobre, Tarjeta, Telefono, W } from "./Props";
import datosConsola from "./consola.datos.json";

type Datos = { total: number; palabras: { t: string; f: number; e: number }[] };
type Escena = { desde: number; tono?: "morado" | "noche" | "calido"; vista: (f: number, fps: number) => React.ReactNode };

// Personaje grande, cortado por abajo como en el formato de referencia
const Figura: React.FC<{ tipo: Tipo; expr: Expr; f: number; x?: number; escala?: number; y?: number; entra?: boolean }> = ({ tipo, expr, f, x = 540, escala = 1.45, y = 560, entra = true }) => {
  const { fps } = useVideoConfig();
  const p = entra ? pop(f, fps) : 1;
  return (
    <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0 }}>
      <g transform={`translate(${x - 300 * escala} ${y + (1 - p) * 200}) scale(${escala})`} opacity={Math.min(1, p * 1.4)}>
        <Persona tipo={tipo} expr={expr} frame={f} />
      </g>
    </svg>
  );
};

const Signos: React.FC<{ f: number; texto: string; color: string }> = ({ f, texto, color }) => (
  <>
    {[-1, 1].map((l, i) => (
      <div key={l} style={{ position: "absolute", left: 540 + l * 300, top: 640 + Math.sin(f / 5 + i) * 14, transform: `translate(-50%,-50%) rotate(${l * 14}deg) scale(${Math.min(1, f / 6)})`, fontFamily: POPPINS, fontWeight: 800, fontSize: 150, color, textShadow: "0 8px 0 rgba(0,0,0,0.35)" }}>
        {texto}
      </div>
    ))}
  </>
);

const ESCENAS_CONSOLA: Escena[] = [
  { desde: 0, vista: (f, fps) => <><Figura tipo="hijo" expr="feliz" f={f} /><Chip texto="11 años" x={540} y={1530} s={pop(f, fps, 8)} /></> },
  { desde: 5, vista: (f, fps) => <><Figura tipo="hijo" expr="feliz" f={f} entra={false} y={760} escala={1.2} /><Tarjeta frame={f} fps={fps} /></> },
  { desde: 14, vista: (f, fps) => <><Monedas frame={f} cx={540} cy={1150} /><Figura tipo="hijo" expr="feliz" f={f} entra={false} /><div style={{ position: "absolute", left: 540, top: 1440, transform: "translate(-50%,-50%)" }}><Consola frame={f} fps={fps} /></div></> },
  { desde: 17, vista: (f, fps) => <><Figura tipo="padre" expr="preocupado" f={f} y={380} escala={1.05} /><Telefono frame={f} fps={fps} y={1460} escala={0.78}><CorreoBanco frame={f} fps={fps} /></Telefono></> },
  { desde: 26, tono: "noche", vista: (f, fps) => <><Figura tipo="padre" expr="enojado" f={f} /><div style={{ position: "absolute", left: 540, top: 1460, transform: "translate(-50%,-50%)" }}><Consola frame={f} fps={fps} tachada /></div></> },
  { desde: 32, tono: "noche", vista: (f) => <><div style={{ position: "absolute", inset: 0, background: "#ff1744", opacity: interpolate(f, [0, 6], [0.35, 0], { extrapolateRight: "clamp" }) }} /><Figura tipo="padre" expr="grita" f={f} entra={false} escala={1.7} y={430} /><Signos f={f} texto="!!" color="#ff4d6d" /></> },
  { desde: 37, tono: "noche", vista: (f, fps) => <><Figura tipo="hijo" expr="triste" f={f} /><Chip texto="• • •" x={790} y={560} s={pop(f, fps, 10)} color="#fff" tam={50} /></> },
  { desde: 44, tono: "calido", vista: (f) => <Puerta frame={f} /> },
  { desde: 50, tono: "noche", vista: (f) => <><Figura tipo="padre" expr="preocupado" f={f} y={600} escala={1.35} /><Cama frame={f} /></> },
  { desde: 61, vista: (f, fps) => <><Figura tipo="padre" expr="confundido" f={f} y={380} escala={1.05} /><Telefono frame={f} fps={fps} y={1460} escala={0.78}><CuentaJuego frame={f} fps={fps} /></Telefono></> },
  { desde: 74, vista: (f, fps) => <Companeros frame={f} fps={fps} /> },
  { desde: 83, vista: (f, fps) => <Telefono frame={f} fps={fps} y={1080}><Chat frame={f} fps={fps} /></Telefono> },
  { desde: 92, vista: (f, fps) => <Telefono frame={30} fps={fps} y={1080} escala={1.08}><Chat frame={f + 20} fps={fps} mensaje /></Telefono> },
  { desde: 105, vista: (f) => <><Figura tipo="padre" expr="confundido" f={f} /><Signos f={f} texto="?" color="#ffd166" /></> },
  { desde: 112, vista: (f, fps) => <><Figura tipo="padre" expr="preocupado" f={f} y={480} escala={1.25} /><Dilema frame={f} fps={fps} lado="castigo" /></> },
  { desde: 125, vista: (f, fps) => <><Figura tipo="padre" expr="preocupado" f={f} entra={false} y={480} escala={1.25} /><Dilema frame={f} fps={fps} lado="nada" /></> },
  { desde: 138, vista: (f, fps) => <><Figura tipo="padre" expr="serio" f={f} /><Chip texto="¿TU CONSEJO?" x={540} y={1540} s={pop(f, fps, 6)} tam={66} /></> },
  { desde: 145, vista: (f, fps) => <><Figura tipo="padre" expr="feliz" f={f} entra={false} /><Burbujas frame={f} fps={fps} /><Sobre frame={f} fps={fps} /></> },
];

// palabras destacadas con recuadro
const CLAVE_CONSOLA = new Set([3, 6, 7, 16, 23, 31, 34, 40, 46, 57, 63, 70, 76, 78, 86, 95, 104, 111, 114, 120, 128, 132, 139, 150, 155]);

// Subtítulos: frases cortas, la palabra actual en blanco y negrita, las claves enmarcadas
const Subtitulos: React.FC<{ datos: Datos; clave: Set<number> }> = ({ datos, clave }) => {
  const f = useCurrentFrame();
  const P = datos.palabras;
  const grupos: number[][] = [];
  let g: number[] = [];
  P.forEach((w, i) => {
    g.push(i);
    if (/[.,:;?!"»]$/.test(w.t) || g.length >= 5) {
      grupos.push(g);
      g = [];
    }
  });
  if (g.length) grupos.push(g);
  const grupo = grupos.find((gr, k) => f >= P[gr[0]].f - 2 && (k + 1 >= grupos.length || f < P[grupos[k + 1][0]].f - 2)) ?? grupos[0];
  return (
    <div style={{ position: "absolute", top: 250, width: "100%", padding: "0 70px", textAlign: "center", fontFamily: POPPINS, fontSize: 60, lineHeight: 1.35, textShadow: "0 4px 14px rgba(0,0,0,0.7)" }}>
      {grupo.map((i) => {
        const w = P[i];
        if (f < w.f - 2) return null;
        const actual = f < (P[i + 1]?.f ?? w.e + 10) - 2;
        const esClave = clave.has(i);
        return (
          <span key={i} style={{ display: "inline-block", margin: "0 10px", color: actual ? "#fff" : "rgba(255,255,255,0.78)", fontWeight: actual || esClave ? 800 : 400, padding: esClave ? "0 10px" : 0, border: esClave ? "4px solid #7dd3fc" : "none", borderRadius: 10, transform: `scale(${actual ? 1.06 : 1})` }}>
            {w.t.replace(/^"|"$/g, "")}
          </span>
        );
      })}
    </div>
  );
};

const Video: React.FC<{ datos: Datos; escenas: Escena[]; clave: Set<number>; slug: string }> = ({ datos, escenas, clave, slug }) => {
  const { fps } = useVideoConfig();
  const inicios = escenas.map((e, i) => (i === 0 ? 0 : Math.max(0, datos.palabras[e.desde].f - 3)));
  return (
    <AbsoluteFill style={{ backgroundColor: "#1a0b2e", width: W, height: H, overflow: "hidden" }}>
      {escenas.map((e, i) => {
        const dur = (i + 1 < escenas.length ? inicios[i + 1] : datos.total) - inicios[i];
        return (
          <Sequence key={i} from={inicios[i]} durationInFrames={dur}>
            <Escenario escena={e} fps={fps} />
          </Sequence>
        );
      })}
      <Subtitulos datos={datos} clave={clave} />
      <Audio src={staticFile(`chisme/${slug}/narracion.wav`)} />
      <Audio src={staticFile(`chisme/${slug}/musica.wav`)} />
    </AbsoluteFill>
  );
};

const Escenario: React.FC<{ escena: Escena; fps: number }> = ({ escena, fps }) => {
  const f = useCurrentFrame();
  const zoom = 1 + f * 0.0006;
  return (
    <AbsoluteFill style={{ transform: `scale(${zoom})` }}>
      <Fondo frame={f} tono={escena.tono} />
      {escena.vista(f, fps)}
    </AbsoluteFill>
  );
};

export const DURACION_CONSOLA = (datosConsola as Datos).total;
export const ChismeConsola = () => <Video datos={datosConsola as Datos} escenas={ESCENAS_CONSOLA} clave={CLAVE_CONSOLA} slug="consola" />;
