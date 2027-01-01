import { Composition, Folder, Still } from "remotion";
import { DURACION } from "./datos/disciplina";
import { BannerMesa, LogoMesa } from "../Mesa/Marca";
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
    <Still
      id="MesaLogo"
      component={LogoMesa}
      width={800}
      height={800}
      defaultProps={{ transparente: false }}
    />
    <Still
      id="MesaBanner"
      component={BannerMesa}
      width={2560}
      height={1440}
      defaultProps={{ guias: false }}
    />
  </Folder>
);
