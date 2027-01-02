import { Composition, Folder, Still } from "remotion";
import { DURACION } from "./datos/disciplina";
import { BannerMesa, LogoMesa } from "../Mesa/Marca";
import { FeCine } from "../Fe/Cine";
import { FeCine3D } from "../Fe3D/Cine3D";
import { DURACION as DURACION_FE } from "../Fe/datos";
import { FeLuz } from "../Fe/Luz";
import { FeTipo } from "../Fe/Tipo";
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
    <Composition
      id="FeCine"
      component={FeCine}
      durationInFrames={DURACION_FE}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="FeCine3D"
      component={FeCine3D}
      durationInFrames={DURACION_FE}
      fps={30}
      width={1080}
      height={1920}
      defaultProps={{ calidad: 0.75, rotulos: true }}
    />
    <Composition
      id="FeTipo"
      component={FeTipo}
      durationInFrames={DURACION_FE}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="FeLuz"
      component={FeLuz}
      durationInFrames={DURACION_FE}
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
