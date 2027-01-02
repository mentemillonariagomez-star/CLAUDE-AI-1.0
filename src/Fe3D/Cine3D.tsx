import { useLayoutEffect, useRef } from "react";
import {
  AbsoluteFill,
  Audio,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Rotulos } from "../Fe/Cine";
import { DURACION } from "../Fe/datos";
import { FIN_VOZ } from "../Fe/tiempos";
import { entre } from "../Motivacion/util";
import { ESCENAS } from "./escenas";
import { Motor, type Toma } from "./motor";

// Escena 3D en tiempo real de render: cada fotograma depende solo de su número.
const Mundo = ({ calidad }: { readonly calidad: number }) => {
  const f = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const lienzo = useRef<HTMLCanvasElement>(null);
  const estado = useRef<{ motor: Motor; n: number; toma: Toma } | null>(null);
  useLayoutEffect(() => {
    if (!lienzo.current) return;
    const e = (estado.current ??= {
      motor: new Motor(
        lienzo.current,
        Math.round(width * calidad),
        Math.round(height * calidad),
      ),
      n: -1,
      toma: { mover: () => undefined },
    });
    const n = ESCENAS.filter((s) => f >= s.ini).length - 1;
    if (e.n !== n) {
      e.motor.vaciar();
      e.motor.antesReflejo = null;
      e.toma = ESCENAS[n].crear(e.motor);
      e.n = n;
    }
    const t = f - ESCENAS[n].ini;
    e.motor.dibujar(e.toma, f, fps, (a) => {
      if (n > 0 && t < 9) a.flash += 0.34 * (1 - t / 9) ** 2.5;
    });
  }, [f, calidad, width, height, fps]);
  return <canvas ref={lienzo} style={{ width: "100%", height: "100%" }} />;
};

export const FeCine3D = ({
  calidad,
  rotulos,
}: {
  readonly calidad: number;
  readonly rotulos: boolean;
}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: "#05070f" }}>
      <Mundo calidad={calidad} />
      {rotulos ? <Rotulos /> : null}
      <AbsoluteFill
        style={{
          backgroundColor: "#FFF4DA",
          opacity: entre(f, FIN_VOZ + 30, DURACION - 14, 0, 1),
        }}
      />
      <Audio name="Audio" src={staticFile("fe/cine.mp3")} />
    </AbsoluteFill>
  );
};
