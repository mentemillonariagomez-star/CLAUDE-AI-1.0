import { PALABRAS } from "./datos";

// Fotograma en que empieza la palabra i.
export const W = (i: number) => PALABRAS[i][1];
export const FIN_VOZ = PALABRAS[PALABRAS.length - 1][2];

export type Palabra = { texto: string; ini: number; fin: number };

// Palabras tras las que no conviene cortar una línea.
const ENLACES = new Set(
  "a al con cuando de del en es ese eso está el él estaba habrá la las lo los más no nunca o pero por porque que querrá se ser será si sí su te todo tu un una va vas y ya cada también quién donde debes solo nadie algo".split(
    " ",
  ),
);

// Agrupa en páginas de hasta `max` palabras, sin cruzar la puntuación y
// buscando los cortes más naturales.
export const paginar = (max: number): Palabra[][] => {
  const paginas: Palabra[][] = [];
  let frase: Palabra[] = [];
  for (const [texto, ini, fin] of PALABRAS) {
    frase.push({ texto, ini, fin });
    if (!/[.,?]$/.test(texto)) continue;
    const n = frase.length;
    const coste = new Array<number>(n + 1).fill(Infinity);
    const previo = new Array<number>(n + 1).fill(0);
    coste[0] = 0;
    for (let b = 1; b <= n; b++)
      for (let a = Math.max(0, b - max); a < b; a++) {
        const malCorte =
          b < n && ENLACES.has(frase[b - 1].texto.toLowerCase()) ? 6 : 0;
        const c = coste[a] + 3 + malCorte + (b - a === 1 && n > 1 ? 3 : 0);
        if (c < coste[b]) {
          coste[b] = c;
          previo[b] = a;
        }
      }
    const trozos: Palabra[][] = [];
    for (let b = n; b > 0; b = previo[b])
      trozos.unshift(frase.slice(previo[b], b));
    paginas.push(...trozos);
    frase = [];
  }
  return paginas;
};
