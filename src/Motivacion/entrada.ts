// Entrada solo con los videos motivacionales (renderiza sin descargar fuentes):
// npx remotion render src/Motivacion/entrada.ts MotivacionDisciplina
import { registerRoot } from "remotion";
import { ComposicionesMotivacion } from "./Composiciones";

registerRoot(ComposicionesMotivacion);
