// Muñeco de palitos con poses interpoladas, temblor, modo rayos X y sombra.
import { random } from "remotion";

export type P = [number, number];
export type Pose = Record<
  | "cabeza"
  | "cuello"
  | "cadera"
  | "rodillaA"
  | "pieA"
  | "rodillaB"
  | "pieB"
  | "codoA"
  | "manoA"
  | "codoB"
  | "manoB",
  P
>;

// Suelo en y = 1500 (la escena lo desplaza). Mirando a la derecha.
export const POSES: Record<string, Pose> = {
  pie: {
    cabeza: [540, 800],
    cuello: [540, 890],
    cadera: [540, 1150],
    rodillaA: [556, 1325],
    pieA: [562, 1500],
    rodillaB: [526, 1325],
    pieB: [520, 1500],
    codoA: [566, 1030],
    manoA: [578, 1160],
    codoB: [516, 1030],
    manoB: [506, 1160],
  },
  plancha: {
    cabeza: [848, 1282],
    cuello: [760, 1325],
    cadera: [515, 1390],
    rodillaA: [355, 1440],
    pieA: [200, 1490],
    rodillaB: [345, 1446],
    pieB: [188, 1494],
    codoA: [772, 1494],
    manoA: [900, 1494],
    codoB: [744, 1496],
    manoB: [872, 1497],
  },
  suelo: {
    cabeza: [852, 1428],
    cuello: [762, 1474],
    cadera: [512, 1482],
    rodillaA: [352, 1488],
    pieA: [192, 1494],
    rodillaB: [342, 1490],
    pieB: [180, 1496],
    codoA: [880, 1494],
    manoA: [990, 1488],
    codoB: [660, 1496],
    manoB: [560, 1496],
  },
  fuerza: {
    cabeza: [540, 800],
    cuello: [540, 890],
    cadera: [540, 1150],
    rodillaA: [596, 1325],
    pieA: [618, 1500],
    rodillaB: [484, 1325],
    pieB: [462, 1500],
    codoA: [690, 905],
    manoA: [676, 770],
    codoB: [390, 905],
    manoB: [404, 770],
  },
};

POSES.sentado = {
  cabeza: [452, 1010],
  cuello: [480, 1096],
  cadera: [530, 1340],
  rodillaA: [700, 1330],
  pieA: [716, 1500],
  rodillaB: [690, 1338],
  pieB: [700, 1500],
  codoA: [440, 1230],
  manoA: [520, 1338],
  codoB: [420, 1226],
  manoB: [360, 1320],
};

// Sentadilla abajo (cadera atrás, brazos al frente) y sentado en el suelo tras rendirse
POSES.sentadilla = {
  cabeza: [600, 995],
  cuello: [560, 1075],
  cadera: [440, 1300],
  rodillaA: [600, 1318],
  pieA: [584, 1500],
  rodillaB: [590, 1326],
  pieB: [566, 1500],
  codoA: [680, 1090],
  manoA: [810, 1100],
  codoB: [672, 1102],
  manoB: [800, 1116],
};
POSES.caido = {
  cabeza: [548, 1150],
  cuello: [570, 1235],
  cadera: [630, 1470],
  rodillaA: [772, 1378],
  pieA: [892, 1500],
  rodillaB: [760, 1388],
  pieB: [876, 1500],
  codoA: [542, 1352],
  manoA: [516, 1480],
  codoB: [554, 1346],
  manoB: [534, 1478],
};

// ---- poses de la serie de diciembre ----
POSES.planchaAbajo = { cabeza: [852, 1392], cuello: [748, 1432], cadera: [512, 1452], rodillaA: [352, 1470], pieA: [200, 1490], rodillaB: [342, 1474], pieB: [188, 1494], codoA: [700, 1352], manoA: [860, 1494], codoB: [676, 1360], manoB: [832, 1497] };
POSES.saltoBase = { cabeza: [540, 800], cuello: [540, 890], cadera: [540, 1150], rodillaA: [566, 1322], pieA: [560, 1496], rodillaB: [516, 1322], pieB: [520, 1496], codoA: [618, 1010], manoA: [672, 1120], codoB: [462, 1010], manoB: [408, 1120] };
POSES.agacharse = { cabeza: [742, 1180], cuello: [672, 1232], cadera: [540, 1150], rodillaA: [556, 1325], pieA: [562, 1500], rodillaB: [526, 1325], pieB: [520, 1500], codoA: [720, 1350], manoA: [640, 1380], codoB: [700, 1356], manoB: [620, 1390] };
POSES.tocar = { cabeza: [652, 1392], cuello: [616, 1310], cadera: [540, 1150], rodillaA: [556, 1325], pieA: [562, 1500], rodillaB: [526, 1325], pieB: [520, 1500], codoA: [640, 1420], manoA: [626, 1494], codoB: [620, 1424], manoB: [600, 1496] };
POSES.colgado = { cabeza: [540, 800], cuello: [540, 885], cadera: [540, 1140], rodillaA: [566, 1300], pieA: [500, 1430], rodillaB: [536, 1306], pieB: [470, 1436], codoA: [612, 760], manoA: [612, 634], codoB: [468, 760], manoB: [468, 634] };
POSES.meditar = { cabeza: [540, 1092], cuello: [540, 1178], cadera: [540, 1432], rodillaA: [690, 1468], pieA: [580, 1492], rodillaB: [390, 1468], pieB: [500, 1492], codoA: [646, 1296], manoA: [688, 1440], codoB: [434, 1296], manoB: [392, 1440] };
POSES.acostado = { cabeza: [866, 1188], cuello: [776, 1236], cadera: [520, 1252], rodillaA: [354, 1252], pieA: [190, 1256], rodillaB: [350, 1258], pieB: [186, 1262], codoA: [652, 1262], manoA: [540, 1262], codoB: [660, 1266], manoB: [548, 1268] };
POSES.acostadoCel = { ...POSES.acostado, codoA: [742, 1140], manoA: [820, 1072] };
POSES.sentadoLee = { ...POSES.sentado, codoA: [560, 1196], manoA: [652, 1130], codoB: [540, 1206], manoB: [640, 1150] };

// Flexiones (sube y baja), salto de cuerda (bota) y estirarse hacia los pies
export const flexiones = (frame: number, ritmo = 0.2): Pose => mezclar(POSES.plancha, POSES.planchaAbajo, (1 - Math.cos(frame * ritmo)) / 2);
export const alturaSalto = (frame: number, ritmo = 0.42) => Math.abs(Math.sin(frame * ritmo)) * 70;
export const saltar = (frame: number): Pose => {
  const h = alturaSalto(frame);
  const r = {} as Pose;
  (Object.keys(POSES.saltoBase) as (keyof Pose)[]).forEach((k) => (r[k] = [POSES.saltoBase[k][0], POSES.saltoBase[k][1] - h]));
  return r;
};
export const estirar = (frame: number, hasta = "tocar"): Pose => mezclar(POSES.pie, POSES[hasta], (1 - Math.cos(frame * 0.12)) / 2);

// Ciclo de sentadillas: de pie -> abajo -> de pie (una repetición cada ~1,5 s)
export const sentadillas = (frame: number, ritmo = 0.14): Pose => mezclar(POSES.pie, POSES.sentadilla, (1 - Math.cos(frame * ritmo)) / 2);

// Ciclo de caminar en el sitio (vista lateral, mirando a la derecha)
export const caminar = (frame: number, ritmo = 0.32): Pose => {
  const f = frame * ritmo;
  const rebote = Math.abs(Math.sin(f)) * -10;
  const cadera: P = [540, 1140 + rebote];
  const pierna = (fase: number): [P, P] => {
    const a = Math.sin(f + fase) * 0.42;
    const flex = Math.max(0, Math.sin(f + fase + 1.2)) * 0.55;
    const rod: P = [cadera[0] + Math.sin(a) * 175, cadera[1] + Math.cos(a) * 175];
    const pie: P = [rod[0] + Math.sin(a - flex) * 175, Math.min(1500, rod[1] + Math.cos(a - flex) * 175)];
    return [rod, pie];
  };
  const brazo = (fase: number): [P, P] => {
    const a = Math.sin(f + fase) * 0.5;
    const codo: P = [548 + Math.sin(a) * 140, 900 + rebote + Math.cos(a) * 140];
    return [codo, [codo[0] + Math.sin(a + 0.5) * 125, codo[1] + Math.cos(a + 0.5) * 125]];
  };
  const [rodillaA, pieA] = pierna(0);
  const [rodillaB, pieB] = pierna(Math.PI);
  const [codoA, manoA] = brazo(Math.PI);
  const [codoB, manoB] = brazo(0);
  return { cabeza: [556, 805 + rebote], cuello: [548, 892 + rebote], cadera, rodillaA, pieA, rodillaB, pieB, codoA, manoA, codoB, manoB };
};

export const mezclar = (a: Pose, b: Pose, t: number): Pose => {
  const r = {} as Pose;
  (Object.keys(a) as (keyof Pose)[]).forEach((k) => {
    r[k] = [a[k][0] + (b[k][0] - a[k][0]) * t, a[k][1] + (b[k][1] - a[k][1]) * t];
  });
  return r;
};

export type Cara = "esfuerzo" | "serio" | "tranquilo" | "sonrisa" | "rendido";

const linea = (...ps: P[]) => "M" + ps.map((p) => p.join(" ")).join(" L");

export const Figura: React.FC<{
  pose: Pose;
  frame: number;
  cara?: Cara;
  tiembla?: number;
  rayos?: boolean;
  sombra?: boolean;
  fantasma?: boolean;
  frente?: boolean;
}> = ({ pose, frame, cara = "serio", tiembla = 0, rayos, sombra, fantasma, frente }) => {
  const p = {} as Pose;
  (Object.keys(pose) as (keyof Pose)[]).forEach((k, i) => {
    const f = Math.floor(frame / 2);
    const amp = k.startsWith("pie") || k.startsWith("mano") ? tiembla * 1.5 : tiembla * 5;
    p[k] = [
      pose[k][0] + (random(`x${k}${f}`) - 0.5) * amp,
      pose[k][1] + (random(`y${k}${f}${i}`) - 0.5) * amp,
    ];
  });

  const borde = sombra ? "#000" : rayos ? "#5ee7ff" : "#0b0b0d";
  const relleno = sombra ? "#000" : rayos ? "#0c2a3a" : "#ffffff";
  const atras = sombra ? "#000" : rayos ? "#0a2230" : "#d9d9de";
  const anchoB = rayos ? 6 : 46;
  const ancho = 32;
  const filtro = rayos ? "url(#brilloCian)" : undefined;

  const miembro = (d: string, fondo: string, grueso = 1) =>
    fantasma ? (
      <path d={d} stroke="#fff4dc" strokeWidth={(ancho + 10) * grueso} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    ) : rayos ? (
      <g>
        <path d={d} stroke={borde} strokeWidth={(ancho + 8) * grueso} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d={d} stroke={fondo} strokeWidth={(ancho + 8) * grueso - anchoB * 2} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    ) : (
      <g>
        <path d={d} stroke={borde} strokeWidth={anchoB * grueso} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d={d} stroke={fondo} strokeWidth={ancho * grueso} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    );

  const brazoA = linea(p.cuello, p.codoA, p.manoA);
  const brazoB = linea(p.cuello, p.codoB, p.manoB);
  const piernaA = linea(p.cadera, p.rodillaA, p.pieA);
  const piernaB = linea(p.cadera, p.rodillaB, p.pieB);
  const torso = linea(p.cuello, p.cadera);

  // Dirección de la cara: hacia donde apunta cuello→cabeza
  const dx = p.cabeza[0] - p.cuello[0];
  const mira = frente ? 0 : Math.max(-1, Math.min(1, dx / 60));
  const cx = p.cabeza[0] + mira * 26;
  const cy = p.cabeza[1] + 4;
  const r = 72;

  return (
    <g filter={filtro} opacity={fantasma ? 0.3 : 1}>
      {miembro(piernaB, atras)}
      {miembro(brazoB, atras)}
      {miembro(torso, relleno, 1.75)}
      {rayos ? <Organos p={p} frame={frame} /> : null}
      {miembro(piernaA, relleno)}
      {miembro(brazoA, relleno)}
      <circle cx={p.cabeza[0]} cy={p.cabeza[1]} r={r} fill={fantasma ? "#fff4dc" : relleno} stroke={fantasma ? "none" : borde} strokeWidth={rayos ? 6 : 9} />
      {sombra || fantasma ? null : <Rostro cx={cx} cy={cy} cara={cara} frame={frame} color={rayos ? "#5ee7ff" : "#0b0b0d"} />}
    </g>
  );
};

const Rostro: React.FC<{ cx: number; cy: number; cara: Cara; frame: number; color: string }> = ({ cx, cy, cara, frame, color }) => {
  const ojos = (dy = -14) => (
    <g stroke={color} strokeWidth={7} strokeLinecap="round">
      <line x1={cx - 22} y1={cy + dy} x2={cx - 10} y2={cy + dy} />
      <line x1={cx + 12} y1={cy + dy} x2={cx + 24} y2={cy + dy} />
    </g>
  );
  if (cara === "esfuerzo" || cara === "rendido") {
    const gota = (frame * 3) % 60;
    return (
      <g>
        <g stroke={color} strokeWidth={7} strokeLinecap="round">
          <line x1={cx - 26} y1={cy - 22} x2={cx - 8} y2={cy - 14} />
          <line x1={cx + 26} y1={cy - 22} x2={cx + 8} y2={cy - 14} />
        </g>
        <rect x={cx - 26} y={cy + 6} width={52} height={22} rx={8} fill="#fff" stroke={color} strokeWidth={5} />
        {[-13, 0, 13].map((d) => (
          <line key={d} x1={cx + d} y1={cy + 8} x2={cx + d} y2={cy + 26} stroke={color} strokeWidth={3} />
        ))}
        <path d={`M ${cx - 66} ${cy - 40 + gota} q 8 14 0 20 q -8 -6 0 -20`} fill="#7dd3fc" opacity={1 - gota / 60} />
        {cara === "rendido" ? <path d={`M ${cx + 40} ${cy - 70} q 20 -30 40 0`} stroke="#fff" strokeWidth={5} fill="none" opacity={0.7} /> : null}
      </g>
    );
  }
  if (cara === "sonrisa") {
    return (
      <g>
        <g stroke={color} strokeWidth={7} strokeLinecap="round" fill="none">
          <path d={`M ${cx - 24} ${cy - 10} q 8 -10 16 0`} />
          <path d={`M ${cx + 8} ${cy - 10} q 8 -10 16 0`} />
        </g>
        <path d={`M ${cx - 22} ${cy + 10} q 22 26 44 0 Z`} fill={color} />
      </g>
    );
  }
  if (cara === "tranquilo") {
    return (
      <g>
        {ojos(-12)}
        <path d={`M ${cx - 12} ${cy + 14} q 12 8 24 0`} stroke={color} strokeWidth={6} fill="none" strokeLinecap="round" />
      </g>
    );
  }
  return (
    <g>
      <circle cx={cx - 16} cy={cy - 12} r={6} fill={color} />
      <circle cx={cx + 18} cy={cy - 12} r={6} fill={color} />
      <line x1={cx - 12} y1={cy + 16} x2={cx + 14} y2={cy + 16} stroke={color} strokeWidth={6} strokeLinecap="round" />
    </g>
  );
};

// Núcleo (abdomen) en rojo y columna en cian dentro del torso en modo rayos X.
const Organos: React.FC<{ p: Pose; frame: number }> = ({ p, frame }) => {
  const [ax, ay] = p.cuello;
  const [bx, by] = p.cadera;
  const ang = (Math.atan2(by - ay, bx - ax) * 180) / Math.PI;
  const largo = Math.hypot(bx - ax, by - ay);
  const pulso = 0.75 + Math.sin(frame / 3) * 0.25;
  return (
    <g transform={`translate(${ax} ${ay}) rotate(${ang})`}>
      {Array.from({ length: 9 }).map((_, i) => (
        <rect key={i} x={18 + i * ((largo - 30) / 9)} y={-30} width={(largo - 30) / 9 - 6} height={12} rx={4} fill="#9be9ff" opacity={0.8} />
      ))}
      <rect x={largo * 0.42} y={-10} width={largo * 0.5} height={34} rx={14} fill="#ff4d6d" opacity={pulso} filter="url(#brilloRojo)" />
      {[0.5, 0.62, 0.74, 0.86].map((t) => (
        <line key={t} x1={largo * t} y1={-8} x2={largo * t} y2={22} stroke="#ffd1da" strokeWidth={3} opacity={0.8} />
      ))}
    </g>
  );
};

export const FiltrosFigura = () => (
  <defs>
    <filter id="brilloCian" x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur stdDeviation="6" result="b" />
      <feMerge>
        <feMergeNode in="b" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>
    <filter id="brilloRojo" x="-50%" y="-100%" width="200%" height="300%">
      <feGaussianBlur stdDeviation="8" result="b" />
      <feMerge>
        <feMergeNode in="b" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>
    <filter id="desenfoque">
      <feGaussianBlur stdDeviation="16" />
    </filter>
  </defs>
);

// ---- poses y ciclos de la serie de enero ----
POSES.abdoAbajo = { cabeza: [370,1452], cuello: [455,1470], cadera: [690,1478], rodillaA: [815,1360], pieA: [920,1496], rodillaB: [805,1366], pieB: [908,1498], codoA: [430,1392], manoA: [382,1430], codoB: [420,1402], manoB: [372,1438] };
POSES.abdoArriba = { cabeza: [432,1262], cuello: [502,1320], cadera: [690,1478], rodillaA: [815,1360], pieA: [920,1496], rodillaB: [805,1366], pieB: [908,1498], codoA: [474,1212], manoA: [436,1248], codoB: [464,1222], manoB: [426,1256] };
POSES.pared = { cabeza: [440, 1005], cuello: [440, 1090], cadera: [440, 1330], rodillaA: [640, 1335], pieA: [640, 1500], rodillaB: [630, 1340], pieB: [628, 1500], codoA: [520, 1210], manoA: [610, 1300], codoB: [510, 1216], manoB: [600, 1306] };
POSES.zancada = { cabeza: [520, 930], cuello: [520, 1018], cadera: [520, 1270], rodillaA: [690, 1300], pieA: [702, 1500], rodillaB: [458, 1446], pieB: [330, 1500], codoA: [566, 1150], manoA: [548, 1262], codoB: [478, 1150], manoB: [496, 1262] };
POSES.recto = { ...POSES.sentado, cabeza: [522, 990], cuello: [522, 1080], cadera: [520, 1340], codoA: [560, 1216], manoA: [640, 1290], codoB: [548, 1222], manoB: [628, 1300] };
POSES.encorvado = { ...POSES.sentado, cabeza: [666, 1092], cuello: [596, 1140], cadera: [520, 1340], codoA: [610, 1262], manoA: [700, 1276], codoB: [598, 1268], manoB: [688, 1284] };
POSES.sentadoCome = { ...POSES.recto, codoA: [610, 1214], manoA: [716, 1246], codoB: [596, 1222], manoB: [700, 1254] };
POSES.saltoArriba = (() => {
  const r = {} as Pose;
  (Object.keys(POSES.fuerza) as (keyof Pose)[]).forEach((k) => (r[k] = [POSES.fuerza[k][0], POSES.fuerza[k][1] - 90]));
  return r;
})();

const suave = (t: number) => t * t * (3 - 2 * t);
// Recorre una secuencia de poses en bucle (una vuelta cada `periodo` fotogramas)
export const ciclo = (frame: number, seq: Pose[], periodo: number): Pose => {
  const t = ((frame % periodo) / periodo) * (seq.length - 1);
  const i = Math.floor(t);
  return mezclar(seq[i], seq[Math.min(seq.length - 1, i + 1)], suave(t - i));
};
export const abdominales = (frame: number, ritmo = 0.2): Pose => mezclar(POSES.abdoAbajo, POSES.abdoArriba, (1 - Math.cos(frame * ritmo)) / 2);
export const zancadas = (frame: number, ritmo = 0.13): Pose => mezclar(POSES.pie, POSES.zancada, (1 - Math.cos(frame * ritmo)) / 2);
export const burpees = (frame: number): Pose => ciclo(frame, [POSES.pie, POSES.sentadilla, POSES.plancha, POSES.plancha, POSES.sentadilla, POSES.pie, POSES.saltoArriba, POSES.pie], 72);
export const correr = (frame: number): Pose => {
  const p = caminar(frame, 0.62);
  return { ...p, cabeza: [p.cabeza[0] + 34, p.cabeza[1] + 6], cuello: [p.cuello[0] + 26, p.cuello[1] + 4] };
};
// Pedalear: la cadera sobre el sillín y los pies girando alrededor de los pedales
export const pedalear = (frame: number): Pose => {
  const cadera: P = [470, 1160];
  const C: P = [540, 1360];
  const pierna = (fase: number): [P, P] => {
    const a = frame * 0.22 + fase;
    const pie: P = [C[0] + Math.cos(a) * 72, C[1] + Math.sin(a) * 72];
    const dx = pie[0] - cadera[0], dy = pie[1] - cadera[1];
    const d = Math.min(355, Math.hypot(dx, dy));
    const off = Math.acos(Math.min(1, d / 2 / 180));
    const ang = Math.atan2(dy, dx) - off;
    return [[cadera[0] + Math.cos(ang) * 180, cadera[1] + Math.sin(ang) * 180], pie];
  };
  const [rodillaA, pieA] = pierna(0);
  const [rodillaB, pieB] = pierna(Math.PI);
  return { cabeza: [612, 862], cuello: [566, 940], cadera, rodillaA, pieA, rodillaB, pieB, codoA: [650, 1004], manoA: [722, 1064], codoB: [636, 1012], manoB: [708, 1072] };
};
