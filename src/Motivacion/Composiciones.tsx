import { Composition, Folder } from "remotion";
import { DURACION } from "./datos/disciplina";
import { MotivacionDisciplina } from "./Disciplina";

export const ComposicionesMotivacion = () => (
  <Folder name="Motivacion">
    <Composition
      id="MotivacionDisciplina"
      component={MotivacionDisciplina}
      durationInFrames={DURACION}
      fps={30}
      width={1080}
      height={1920}
    />
  </Folder>
);
