import { useCurrentFrame } from "remotion";
import { SUBTITULOS } from "./datos/disciplina";
import { ANTON, entre, HUESO, ORO } from "./util";

// Subtítulos palabra por palabra. En "Levantate" el texto gigante los sustituye.
export const Subtitulos = () => {
  const frame = useCurrentFrame();
  const i = SUBTITULOS.findIndex((p, k) => {
    const sig = SUBTITULOS[k + 1]?.[0].ini ?? Infinity;
    return (
      frame >= p[0].ini - 2 &&
      frame < Math.min(sig - 2, p[p.length - 1].fin + 12)
    );
  });
  const pagina = SUBTITULOS[i];
  if (!pagina || pagina[0].escena === "Levantate") return null;
  return (
    <div
      style={{
        position: "absolute",
        top: 1290,
        left: 90,
        right: 90,
        height: 260,
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        alignContent: "center",
        gap: "6px 26px",
        fontFamily: ANTON,
        fontSize: 104,
        lineHeight: 1.15,
        textTransform: "uppercase",
        textShadow: "0 4px 22px rgba(0,0,0,0.95), 0 0 4px rgba(0,0,0,0.9)",
      }}
    >
      {pagina.map((p) => {
        const dicha = frame >= p.ini - 1;
        const activa = dicha && frame <= p.fin + 2;
        return (
          <span
            key={p.ini}
            style={{
              color: activa ? ORO : HUESO,
              opacity: entre(frame, p.ini - 3, p.ini + 2, 0.22, 1),
              scale: String(
                entre(frame, p.ini - 3, p.ini, 1, 1.12) -
                  entre(frame, p.ini, p.ini + 6, 0, 0.12),
              ),
            }}
          >
            {p.texto}
          </span>
        );
      })}
    </div>
  );
};
