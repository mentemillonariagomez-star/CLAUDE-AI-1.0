import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, staticFile, useCurrentFrame } from "remotion";
import { ESCENAS } from "./datos/disciplina";
import {
  Alarma,
  Cama,
  Cien,
  Cima,
  Ladrillos,
  Levantate,
  LluviaEscena,
} from "./Escenas";
import { Subtitulos } from "./Subtitulos";
import { Acabado, entre, NEGRO, SALIDA } from "./util";

// Destello de luz que barre la pantalla en cada corte.
const Barrido = ({ en }: { readonly en: number }) => {
  const t = useCurrentFrame() - en;
  if (t < -5 || t > 9) return null;
  return (
    <AbsoluteFill
      style={{
        background:
          "linear-gradient(100deg, transparent 20%, rgba(245,185,59,0.55) 42%, rgba(255,241,205,0.95) 50%, rgba(245,185,59,0.55) 58%, transparent 80%)",
        translate: `${entre(t, -5, 9, -1300, 1300, SALIDA)}px 0px`,
        opacity: entre(t, 0, 9, 0.9, 0),
        mixBlendMode: "screen",
      }}
    />
  );
};

const PARTES = [
  ["Alarma", Alarma],
  ["Cama", Cama],
  ["Lluvia", LluviaEscena],
  ["Ladrillos", Ladrillos],
  ["Cien", Cien],
  ["Levantate", Levantate],
  ["Cima", Cima],
] as const;

export const MotivacionDisciplina = () => (
  <AbsoluteFill style={{ backgroundColor: NEGRO }}>
    {PARTES.map(([id, Escena]) => (
      <Sequence
        key={id}
        name={id}
        from={ESCENAS[id].from}
        durationInFrames={ESCENAS[id].dur}
      >
        <Escena />
      </Sequence>
    ))}
    {PARTES.slice(1).map(([id]) => (
      <Barrido key={id} en={ESCENAS[id].from} />
    ))}
    <Acabado />
    <Subtitulos />
    <Audio
      name="Narración"
      src={staticFile("motivacion/disciplina/narracion.wav")}
    />
    <Audio
      name="Música y efectos"
      src={staticFile("motivacion/disciplina/musica-y-efectos.wav")}
    />
  </AbsoluteFill>
);
