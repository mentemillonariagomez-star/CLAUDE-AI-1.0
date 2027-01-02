import * as THREE from "three";
import { Easing, random } from "remotion";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { DURACION } from "../Fe/datos";
import { W } from "../Fe/tiempos";
import * as F from "../Motivacion/Figura";
import { entre, SALIDA } from "../Motivacion/util";
import * as G from "./geometria";
import { Humano, mezcla3, type Pose3 } from "./geometria";
import type { Ambiente, Cosa, Mat, Motor, Toma } from "./motor";
import {
  azar,
  CORTEZA,
  fbm,
  MADERA,
  PIEDRA,
  PIEL,
  PRADO,
  ROCA,
  TIERRA,
} from "./ruido";

type V = [number, number, number];
const { sin, cos, PI, max, min, abs, floor } = Math;
const LIN = (t: number) => t;
const mezcla = (a: V, b: V, t: number) =>
  a.map((v, i) => v + (b[i] - v) * t) as V;
const suma = (a: V, b: V) => a.map((v, i) => v + b[i]) as V;

// ---------- Posturas ----------
const DE_PIE: Pose3 = {
  ...F.DE_PIE,
  brazoA: 6,
  antebrazoA: 14,
  brazoB: -4,
  antebrazoB: 4,
  musloA: 4,
  piernaA: 2,
  musloB: -5,
  piernaB: -7,
};
const RODILLAS: Pose3 = {
  ...F.DE_RODILLAS,
  brazoA: 14,
  antebrazoA: 46,
  brazoB: 4,
  antebrazoB: 8,
  abre: 0.1,
  pieB: -88,
};
const VICTORIA: Pose3 = {
  ...F.VICTORIA,
  torso: -5,
  cabeza: -18,
  brazoA: 128,
  antebrazoA: 150,
  brazoB: -128,
  antebrazoB: -150,
  pieB: 0,
  pieA: 0,
  giro: 90,
  giroP: 90,
};
const caminar = (fa: number, amp = 1): Pose3 => {
  const p = (q: number) => {
    const m = 5 + 25 * amp * sin(q);
    return [m, m - 6 - 48 * amp * max(0, cos(q + 0.25)) ** 1.4] as const;
  };
  const [musloA, piernaA] = p(fa);
  const [musloB, piernaB] = p(fa + PI);
  const a = 24 * amp * sin(fa);
  return {
    torso: 5,
    cabeza: 2,
    musloA,
    piernaA,
    musloB,
    piernaB,
    brazoA: -a,
    antebrazoA: -a + 20,
    brazoB: a,
    antebrazoB: a + 20,
    pieA: 12 * max(0, sin(fa)),
    pieB: 12 * max(0, -sin(fa)),
  };
};
const correr = (fa: number): Pose3 => ({
  ...F.corriendo(fa),
  abre: 0.22,
  pieB: 0,
  pieA: 0,
  alza: 0.9 + 0.035 * sin(2 * fa + 0.6),
});
const EMPUJE = (fa: number): Pose3 => ({
  ...caminar(fa, 0.8),
  torso: 42,
  cabeza: 30,
  brazoA: 84,
  antebrazoA: 92,
  brazoB: 88,
  antebrazoB: 98,
  abre: 0.05,
});

// ---------- Ayudas ----------
const actor = (m: Motor, mat: Mat = {}) => {
  const h = new Humano();
  const malla = m.persona(h, mat);
  const pecho = new THREE.Vector3();
  return {
    malla,
    pecho,
    poner(pose: Pose3, p: V, giro = 0, cor = 0, esc = 1) {
      h.poner(pose);
      malla.position.set(...p);
      malla.rotation.y = giro;
      malla.scale.setScalar(esc);
      malla.updateMatrixWorld(true);
      pecho.copy(h.pecho).applyMatrix4(malla.matrixWorld);
      (malla.u.uCor.value as THREE.Vector4).w = cor;
      return pecho;
    },
  };
};
const ORO: V = [1, 0.6, 0.24];
const luzPecho = (p: THREE.Vector3, i: number, giro = 0) => ({
  p: [p.x + 0.16 * cos(giro), p.y, p.z - 0.16 * sin(giro)] as V,
  c: ORO,
  i: i * 0.2,
  radio: 0.07,
});
const matriz = (p: V, r: V = [0, 0, 0], e: number | V = 1) =>
  new THREE.Matrix4().compose(
    new THREE.Vector3(...p),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)),
    typeof e === "number"
      ? new THREE.Vector3(e, e, e)
      : new THREE.Vector3(...e),
  );
const brizna = () => {
  const g = new THREE.BufferGeometry();
  g.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(
      [
        -0.012, 0, 0, 0.012, 0, 0, -0.009, 0.5, 0.03, 0.009, 0.5, 0.03, 0, 1,
        0.16,
      ],
      3,
    ),
  );
  g.setAttribute(
    "normal",
    new THREE.Float32BufferAttribute(
      new Array(5).fill([0, 0.75, 0.65]).flat(),
      3,
    ),
  );
  g.setIndex([0, 1, 3, 0, 3, 2, 2, 3, 4]);
  return g;
};
const hierba = (
  m: Motor,
  n: number,
  zona: (r: () => number) => [number, number],
  alt: (x: number, z: number) => number,
  tinte: V,
  alto = 0.28,
) => {
  const r = azar(n);
  const c = new Array(n).fill(0).map(() => {
    const [x, z] = zona(r);
    const e = alto * (0.5 + r() * 0.9) * (0.5 + fbm(x * 0.8, z * 0.8, 0, 2));
    return matriz(
      [x, alt(x, z) - 0.01, z],
      [(r() - 0.5) * 0.7, r() * 6.3, 0],
      [1 + alto, e, e],
    );
  });
  return m.cosa(
    brizna(),
    {
      capa: PRADO,
      tinte,
      trans: 1,
      viento: 0.13,
      dosCaras: true,
      sinSombra: true,
      esc: 0.3,
      rug: 0.7,
    },
    c,
  );
};
const piedras = (
  m: Motor,
  n: number,
  zona: (r: () => number) => V,
  tam: [number, number],
  mat: Mat = {},
) => {
  const r = azar(n * 7 + 1);
  return m.cosa(
    G.roca(1, 5, 5),
    { capa: ROCA, esc: 0.35, ...mat },
    new Array(n)
      .fill(0)
      .map(() =>
        matriz(
          zona(r),
          [r() * 6, r() * 6, r() * 6],
          tam[0] + (tam[1] - tam[0]) * r() ** 3,
        ),
      ),
  );
};
const montes = (
  m: Motor,
  alto: number,
  sem: number,
  z = -260,
  mat: Mat = {},
) => {
  const s = G.sierra(alto, 0.006, sem);
  const alt = (x: number, q: number) =>
    s(x, q) * min(1, max(0, (-60 - q) / 90)) - 3;
  return m.cosa(G.terreno(alt, 620, 400, 190, 0, z), {
    capa: ROCA,
    capa2: PRADO,
    esc: 0.03,
    relieve: 1.6,
    sinSombra: true,
    ...mat,
  });
};
const temblor = (f: number, ini: number, dur: number, amp: number): V => {
  const t = f - ini;
  if (t < 0 || t > dur) return [0, 0, 0];
  const k = (1 - t / dur) ** 2 * amp;
  return [sin(t * 2.3) * k, cos(t * 3.1) * k, sin(t * 1.9 + 1) * k * 0.5];
};
// Pulso suave de cámara en mano.
const mano = (f: number, k = 0.012): V => [
  sin(f / 23) * k + sin(f / 9.1) * k * 0.2,
  sin(f / 17 + 1) * k,
  0,
];
const NOCHE = (a: Ambiente) => {
  a.solC = [0.5, 0.68, 1];
  a.solI = 1.5;
  a.cieloI = 1.1;
  a.zenit = [0.003, 0.007, 0.022];
  a.horiz = [0.02, 0.035, 0.085];
  a.estrellas = 1.1;
  a.discoR = 0.03;
};

// ---------- 1. El sueño entra en el pecho ----------
const sueno = (m: Motor): Toma => {
  const alt = (x: number, z: number) =>
    -0.055 * (x * x + z * z) * (1 / (1 + 0.012 * (x * x + z * z))) +
    (fbm(x * 0.5 + 9, z * 0.5, 0, 4) - 0.5) *
      0.35 *
      min(1, Math.hypot(x, z) / 2);
  m.cosa(G.terreno(alt, 44, 44, 150), { capa: TIERRA, capa2: PRADO, esc: 0.5 });
  hierba(
    m,
    15000,
    (r) => {
      const q = r() ** 0.7 * 11;
      const t = r() * 6.3;
      return [q * cos(t), q * sin(t)];
    },
    alt,
    [0.8, 1, 0.8],
  );
  piedras(
    m,
    40,
    (r) => {
      const q = 1.2 + r() * 9;
      const t = r() * 6.3;
      const [x, z] = [q * cos(t), q * sin(t)];
      return [x, alt(x, z), z];
    },
    [0.04, 0.35],
  );
  montes(m, 62, 3);
  const h = actor(m);
  const estela = m.particulas({
    n: 700,
    modo: 1,
    tam: 0.018,
    cen: [0, 1.4, 0],
    caja: [0.35, 0.35, 0.35],
    des: [2.6, 5.2, -5],
    color: [5, 3, 1.1],
  });
  const chispa = m.particulas({
    n: 500,
    modo: 2,
    tam: 0.011,
    cen: [0, 1.4, 0],
    caja: [1.5, 1.3, 1.5],
    vel: [0, 0.35, 0],
    color: [6, 3.3, 1.1],
  });
  m.particulas({
    n: 130,
    tam: 0.006,
    cen: [0, 1.5, 0],
    caja: [8, 3, 8],
    vel: [0.12, 0.08, 0],
    turb: 0.25,
    color: [1, 0.75, 0.35],
  });
  const llega = W(4) + 2;
  return {
    mover(f, a) {
      NOCHE(a);
      const e = entre(f, llega - 2, llega + 8, 0, 1, SALIDA);
      const late = 1 + 0.35 * sin(f / 5) ** 8;
      const giro = -0.95;
      const p = h.poner(
        mezcla3(
          { ...DE_PIE, cabeza: -24, torso: -2 },
          {
            ...DE_PIE,
            cabeza: 6,
            torso: -3,
            brazoA: 20,
            antebrazoA: 96,
            giro: 0,
          },
          entre(f, llega - 4, llega + 26, 0, 1),
        ),
        [0, 0, 0],
        giro,
        e * late,
      );
      const q = entre(f, 0, W(12), 0, 1, LIN);
      const t = -0.35 + q * 0.42;
      const d = 6.4 - entre(f, 0, W(12), 0, 2.7);
      a.cam = suma([sin(t) * d, 1.15 + q * 0.25, cos(t) * d], mano(f));
      a.mira = [0.05, 1.28 - q * 0.05, 0];
      a.fov = 36;
      a.sol = [-0.45, 0.42, -0.8];
      a.disco = 9;
      a.niebla = {
        ...a.niebla,
        d: 0.035,
        h: 0.55,
        y: -0.5,
        r: 0.8,
        e: 0.05,
        v: 0.02,
        lejos: 50,
        sol: 1.6,
      };
      const k = entre(f, 3, llega, 0, 1, LIN);
      estela.u.uCen.value.copy(p);
      chispa.u.uCen.value.copy(p);
      estela.u.uA.value = k;
      chispa.u.uA.value = entre(f, llega - 1, llega + 55, 0, 1, LIN) || 2;
      const c = min(1, k * 1.05) ** 2;
      const estrella: V = [
        p.x + 2.6 * (1 - c),
        p.y + 5.2 * (1 - c),
        p.z - 5 * (1 - c),
      ];
      a.luces = [
        luzPecho(p, 1.5 * e * late, giro),
        {
          p: estrella,
          c: ORO,
          i: 1.6 * (1 - e) * entre(f, 2, 12, 0, 1),
          radio: 0.1,
        },
      ];
      a.flash = 0.32 * entre(f, llega, llega + 10, 1, 0) * (f >= llega ? 1 : 0);
      a.expo = 2.0;
      a.bloom = 0.16;
      a.foco = d;
      a.apert = 0.55;
      a.sombra = { c: [0, 0.8, 0], r: 4 };
      a.aereo = 0.0035;
    },
  };
};

// ---------- 2. La semilla ----------
const semilla = (m: Motor): Toma => {
  const alt = (x: number, z: number) =>
    (fbm(x * 2 + 4, z * 2, 0, 5) - 0.5) * 0.22 - 0.02;
  m.cosa(G.terreno(alt, 9, 6, 130, 0, -3), {
    capa: TIERRA,
    capa2: PRADO,
    esc: 1.1,
  });
  // Corte del suelo: se ven la semilla y las raíces.
  const corte = new THREE.PlaneGeometry(9, 3, 150, 50);
  const cp = corte.attributes.position;
  for (let i = 0; i < cp.count; i++) {
    const x = cp.getX(i);
    const y0 = cp.getY(i) - 1.5;
    const y = y0 > -0.001 ? alt(x, 0) : y0 + alt(x, 0) * max(0, 1 + y0);
    const hueco =
      0.15 * Math.exp(-((x / 0.17) ** 2 + ((y + 0.34) / 0.14) ** 2));
    cp.setXYZ(
      i,
      x,
      y,
      (fbm(x * 3, y * 3, 2, 5) - 0.5) * 0.16 * min(1, -y0 * 6) - hueco,
    );
  }
  corte.computeVertexNormals();
  m.cosa(corte, { capa: TIERRA, esc: 0.95, relieve: 1.7 });
  const r = azar(8);
  piedras(
    m,
    34,
    (q) => {
      const y = -0.15 - q() * 1.2;
      return [(q() - 0.5) * 3.4, y, -0.02];
    },
    [0.03, 0.13],
    { esc: 0.6 },
  );
  hierba(
    m,
    9000,
    (q) => [(q() - 0.5) * 7, -(q() ** 1.3) * 5 - 0.02],
    alt,
    [0.9, 1.15, 0.6],
    0.2,
  );
  const grano = m.cosa(new THREE.SphereGeometry(0.055, 24, 18), {
    capa: MADERA,
    esc: 3,
    emi: [3.2, 1.5, 0.4],
    sinSombra: true,
  });
  grano.scale.set(0.8, 1.15, 0.8);
  grano.position.set(0, -0.34, 0.0);
  const raices = new Array(11).fill(0).map((_, i) => {
    const a = (i / 10 - 0.5) * 2.5;
    const pts = [new THREE.Vector3(0, -0.37, 0)];
    let an = a;
    for (let k = 0; k < 16; k++) {
      an += (r() - 0.5) * 0.7 - an * 0.06;
      const q = pts[k];
      pts.push(
        new THREE.Vector3(
          q.x + sin(an) * 0.045,
          q.y - cos(an) * 0.05,
          min(0.06, q.z + 0.012),
        ),
      );
    }
    return m.cosa(
      G.tubo(pts, (t) => 0.011 * (1 - t) + 0.0015, 6),
      {
        capa: CORTEZA,
        tinte: [2.6, 2.1, 1.5],
        esc: 3,
        emi: [0.16, 0.08, 0.025],
      },
    );
  });
  const punto = (t: number) =>
    new THREE.Vector3(
      sin(t * 3.4) * 0.07 * t,
      -0.3 + t * 2.15,
      sin(t * 2.3) * 0.05,
    );
  const pts = new Array(61).fill(0).map((_, i) => punto(i / 60));
  const verde: V = [1.1, 2.4, 0.65];
  const tallo = m.cosa(
    G.tubo(pts, (t) => 0.024 - 0.012 * t, 10),
    { capa: PRADO, tinte: verde, esc: 0.8, trans: 0.5, rug: 0.5 },
  );
  const hojas = new Array(9).fill(0).map((_, i) => {
    const t = 0.24 + i * 0.078;
    const c = m.cosa(G.hoja(0.44 - i * 0.022, 0.105 - i * 0.005, 0.22, 12), {
      capa: PRADO,
      tinte: verde,
      trans: 1.1,
      rug: 0.45,
      esc: 0.9,
      relieve: 0.6,
      dosCaras: true,
    });
    c.position.copy(punto(t));
    c.rotation.set(0, i * 2.4 + 0.5, 0.35, "YXZ");
    return [c, t] as const;
  });
  const flor = new THREE.Group();
  const petalos = [0, 1].flatMap((k) =>
    new Array(11).fill(0).map((_, i) => {
      const c = m.cosa(G.hoja(0.2 - k * 0.05, 0.05, 0.18, 8), {
        capa: PRADO,
        tinte: k ? [7, 3, 0.5] : [7.5, 3.6, 0.6],
        trans: 1.2,
        esc: 0.4,
        rug: 0.6,
        relieve: 0.3,
        emi: [0.22, 0.09, 0.01],
        dosCaras: true,
      });
      flor.add(c);
      c.rotation.order = "YXZ";
      c.rotation.y = (i / 11) * PI * 2 + k * 0.28;
      return [c, k] as const;
    }),
  );
  const centro = m.cosa(new THREE.SphereGeometry(0.055, 20, 14), {
    capa: TIERRA,
    tinte: [2.4, 1.2, 0.5],
    esc: 4,
    relieve: 2,
    emi: [0.25, 0.1, 0.01],
  });
  flor.add(centro);
  m.escena.add(flor);
  m.particulas({
    n: 300,
    tam: 0.006,
    cen: [0, 0.9, -0.3],
    caja: [4, 3, 3],
    vel: [0.05, 0.05, 0],
    turb: 0.15,
    color: [2.2, 1.4, 0.6],
  });
  const t0 = W(12);
  const brota = W(16) - 4;
  return {
    mover(f, a) {
      const u = entre(f, brota, W(25) + 8, 0, 1, Easing.inOut(Easing.quad));
      const ra = entre(f, t0 + 4, W(23), 0.02, 1, SALIDA);
      tallo.geometry.setDrawRange(0, floor(u * 60) * 60);
      raices.forEach((c) => c.geometry.setDrawRange(0, floor(ra * 16) * 36));
      hojas.forEach(([c, t]) => {
        c.scale.setScalar(max(0.0001, entre(u, t, t + 0.25, 0, 1, SALIDA)));
        c.rotation.z =
          0.95 - 0.6 * entre(u, t, t + 0.3, 0, 1) + sin(f / 19 + t * 9) * 0.03;
      });
      const ab = entre(f, W(23) - 6, W(25) + 14, 0, 1, SALIDA);
      flor.position.copy(punto(min(1, u)));
      flor.rotation.set(0.75, 0, sin(f / 23) * 0.03);
      flor.scale.setScalar(max(0.001, entre(u, 0.25, 1, 0.12, 1.5)));
      petalos.forEach(([c, k]) => {
        c.rotation.z = 1.5 - ab * (1.2 - k * 0.45);
      });
      const late = 1 + 0.3 * sin(f / 4.5);
      const sol = entre(f, brota, W(25), 0, 1);
      grano.u.uEmi.value
        .set(3.2, 1.5, 0.4)
        .multiplyScalar(late * (1.3 - 0.8 * sol));
      const v = entre(f, t0, W(25) + 4, 0, 1, Easing.inOut(Easing.cubic));
      a.cam = suma(
        [0.55 - v * 0.95, -0.2 + v * 0.85, 1.55 + v * 2.55],
        mano(f, 0.008),
      );
      a.mira = [0, -0.28 + v * 0.98, 0];
      a.fov = 40;
      a.sol = [-0.55, 0.16 + sol * 0.14, -0.72];
      a.solI = 2 + 6 * sol;
      a.cieloI = 5 + 19 * sol;
      a.mie = 2;
      a.solC = [1, 0.9, 0.78];
      a.nubes = {
        ...a.nubes,
        y0: 90,
        y1: 150,
        cob: 0.58,
        den: 0.05,
        e: 0.0045,
      };
      a.niebla = {
        ...a.niebla,
        d: 0.05,
        h: 0.8,
        y: 0,
        r: 0.5,
        e: 0.15,
        sol: 0.6,
        lejos: 14,
      };
      a.luces = [
        {
          p: [0, -0.32, 0.11],
          c: ORO,
          i: 0.11 * late * (1.25 - sol),
          radio: 0.006,
        },
      ];
      a.expo = 1.15;
      a.foco = a.cam[2];
      a.apert = 0.6;
      a.sombra = { c: [0, 0.7, -0.6], r: 2.7 };
    },
  };
};

// ---------- 3. La tormenta ----------
const tormenta = (m: Motor): Toma => {
  const alt = (x: number, z: number) =>
    (fbm(x * 0.35, z * 0.35 + 5, 0, 5) - 0.5) * 0.5 * min(1, abs(z) / 1.6) +
    0.02 * fbm(x * 4, z * 4, 0, 2);
  m.cosa(G.terreno(alt, 60, 40, 190, 4, -12), {
    capa: TIERRA,
    esc: 0.45,
    rug: 0.38,
    tinte: [0.8, 0.85, 1],
    relieve: 1.5,
  });
  piedras(
    m,
    110,
    (r) => {
      const x = (r() - 0.3) * 32;
      const z = r() < 0.15 ? 1.2 + r() * 0.8 : -1.4 - r() * 16;
      return [x, alt(x, z), z];
    },
    [0.06, 0.9],
    { rug: 0.5 },
  );
  montes(m, 130, 11);
  const h = actor(m, { rug: 0.8 });
  const g = actor(m, {
    capa: PIEDRA,
    tinte: [1, 0.8, 0.5],
    emi: [0.9, 0.5, 0.2],
    borde: 1,
    sinSombra: true,
  });
  m.particulas({
    n: 5200,
    tam: 0.0042,
    cen: [3, 4, 0],
    caja: [16, 10, 12],
    vel: [-2.2, -13, 0.5],
    color: [0.5, 0.62, 0.8],
    recta: true,
  });
  m.particulas({
    n: 900,
    tam: 0.006,
    cen: [3, 0.1, 0],
    caja: [14, 0.35, 8],
    vel: [0, 1.2, 0],
    turb: 0.05,
    color: [0.4, 0.5, 0.65],
  });
  const oro = m.particulas({
    n: 500,
    tam: 0.01,
    cen: [3, 1.2, 0],
    caja: [3, 3, 2.4],
    vel: [0.1, 0.5, 0],
    turb: 0.3,
    color: [4, 2.4, 0.9],
  });
  const V0 = 1.25 / 30;
  const xc = (W(31) - W(29)) * V0;
  return {
    mover(f, a) {
      const cae = entre(f, W(31) - 3, W(31) + 9, 0, 1, Easing.in(Easing.quad));
      const rinde = entre(f, W(43) - 4, W(43) + 14, 0, 1);
      const viene = entre(f, W(50) - 24, W(51) + 2, 0, 1);
      const alza = entre(f, W(51) - 6, W(51) + 14, 0, 1);
      const x1 = max(0, f - W(51) - 6) * V0;
      const x = min(f - W(29), W(31) - W(29)) * V0 + cae * 0.3 + x1;
      const fa = (x / 1.4) * 2 * PI;
      let p = mezcla3(caminar(fa), RODILLAS, cae);
      p = mezcla3(
        p,
        {
          ...RODILLAS,
          torso: 62,
          cabeza: 92,
          brazoA: 24,
          antebrazoA: 14,
          brazoB: 30,
          antebrazoB: 20,
        },
        rinde,
      );
      p = mezcla3(p, { ...caminar(fa), cabeza: -4 }, alza);
      if (f < W(31)) p.torso += 9;
      const cor = 0.18 + 0.1 * sin(f / 6) + alza * 0.9;
      const pe = h.poner(p, [x, 0.0, 0], 0, cor);
      const gx = xc + 0.3 + 4.6 - 3.55 * viene + x1;
      const gl = viene * (0.9 + 0.1 * sin(f / 7));
      const faG = (gx / 1.4) * 2 * PI + 0.6;
      const pg = g.poner(
        mezcla3(
          caminar(faG, 0.9),
          { ...DE_PIE, brazoA: 62, antebrazoA: 78, cabeza: 26, torso: 14 },
          viene * (1 - alza) * entre(f, W(50) - 6, W(50) + 2, 0, 1),
        ),
        [gx, 0, -0.35],
        viene < 1 || alza < 0.5 ? PI * (1 - alza) : 0,
        0,
        1.08,
      );
      g.malla.visible = viene > 0.01;
      g.malla.u.uEmi.value.set(0.95, 0.55, 0.22).multiplyScalar(gl * 1.1);
      oro.visible = viene > 0.05;
      oro.u.uCen.value.set(gx, 1.2, 0);
      oro.u.uCantV.value = viene;
      const ray = [W(31) + 2, W(31) + 7, W(36), W(43), W(43) + 5].reduce(
        (s, t) => s + (f >= t && f < t + 9 ? Math.exp(-(f - t) / 2.2) : 0),
        0,
      );
      const q = entre(f, W(29), W(50), 0, 1);
      const cx = f < W(50) ? x * 0.9 + 0.15 : xc + 0.55 + x1 * 0.97;
      a.cam = suma(
        suma(
          [
            cx - 0.6 + q * 0.9,
            1.05 - q * 0.35 + viene * 0.35,
            5.3 - q * 1.5 + viene * 1.2,
          ],
          mano(f, 0.02),
        ),
        temblor(f, W(31) + 5, 16, 0.09),
      );
      a.mira = [
        cx + viene * 0.25,
        1.0 - 0.25 * cae * (1 - alza) + viene * 0.12,
        0,
      ];
      a.fov = 36;
      a.sol = [-0.5, 0.5, -0.7];
      a.solC = [0.55, 0.7, 1];
      a.solI = 0.9 + 14 * ray;
      a.cieloI = 2.2 + 16 * ray;
      a.zenit = [0.006, 0.009, 0.016];
      a.horiz = [0.03, 0.04, 0.055];
      a.nubes = {
        ...a.nubes,
        y0: 38,
        y1: 80,
        cob: 0.88,
        den: 0.09,
        e: 0.0075,
        v: 0.06,
        lejos: 500,
        c: [0.75, 0.8, 0.9],
      };
      a.niebla = {
        ...a.niebla,
        d: 0.05,
        h: 0.25,
        r: 0.75,
        e: 0.06,
        v: 0.12,
        lejos: 45,
        sol: 0.7,
      };
      a.luces = [
        {
          p: [pg.x, pg.y + 0.1, pg.z + 0.35],
          c: [1, 0.66, 0.3],
          i: 3.6 * gl,
          radio: 0.3,
        },
        luzPecho(pe, cor * 1.3),
      ];
      a.expo = 2.1 - 0.5 * viene;
      a.bloom = 0.1 + viene * 0.05;
      a.foco = a.cam[2];
      a.apert = 0.5;
      a.sombra = { c: [x + 1, 1, 0], r: 5 };
      a.aereo = 0.008;
    },
  };
};

// ---------- 4. La roca ----------
const roca = (m: Motor): Toma => {
  const P = 0.24;
  const alt = (x: number, z: number) =>
    x * P +
    (fbm(x * 0.5, z * 0.5 + 3, 0, 5) - 0.5) *
      0.7 *
      min(1, max(0, abs(z) - 0.9) / 1.5) +
    0.03 * fbm(x * 3, z * 3, 0, 2);
  m.cosa(G.terreno(alt, 46, 34, 170, 2, -9), {
    capa: ROCA,
    capa2: TIERRA,
    esc: 0.3,
    relieve: 1.5,
  });
  piedras(
    m,
    90,
    (r) => {
      const x = (r() - 0.4) * 24;
      const z = r() < 0.2 ? 1.5 + r() : -1.9 - r() * 12;
      return [x, alt(x, z), z];
    },
    [0.06, 0.8],
  );
  montes(m, 120, 21);
  const R = 1.18;
  const bola = m.cosa(G.roca(R, 31, 46, 0.24), {
    capa: ROCA,
    esc: 0.42,
    relieve: 1.8,
    tinte: [1.15, 1.05, 0.95],
  });
  const h = actor(m);
  const polvo = m.particulas({
    n: 420,
    modo: 2,
    tam: 0.02,
    cen: [0, 0, 0],
    caja: [1.8, 0.8, 1.5],
    vel: [-0.4, -0.5, 0],
    color: [0.9, 0.65, 0.4],
  });
  m.particulas({
    n: 500,
    tam: 0.009,
    cen: [1, 2.5, 0],
    caja: [7, 6, 5],
    vel: [0.05, -0.25, 0],
    turb: 0.3,
    color: [2.6, 1.7, 0.7],
  });
  const t0 = W(53);
  const rompe = W(60) - 1;
  return {
    mover(f, a) {
      const ay = entre(f, W(58) - 3, W(60) + 2, 0, 1);
      const s =
        entre(f, t0, W(58), 0, 0.12, LIN) +
        entre(f, rompe, W(63) + 14, 0, 4.4, Easing.in(Easing.quad));
      const x = -0.4 + s;
      const n = new THREE.Vector3(-P, 1, 0).normalize();
      bola.position.set(
        x + 1.18 + n.x * R * 0.9,
        (x + 1.18) * P + n.y * R * 0.93,
        0,
      );
      bola.rotation.z = -s / R + 0.4;
      const fa = f < rompe ? sin(f / 5) * 0.16 + 0.9 : 0.9 + (s / 1.2) * 2 * PI;
      const p0 = EMPUJE(fa);
      const tens = (1 - ay) * sin(f * 1.9) * 1.1;
      p0.torso += tens;
      p0.cabeza += 14 * (1 - ay);
      const pe = h.poner(p0, [x - 0.62, (x - 0.62) * P, 0], 0, 0.35 + ay * 0.8);
      polvo.u.uCen.value.set(x + 0.9, (x + 0.9) * P + 0.1, 0.1);
      polvo.u.uA.value = f < rompe ? 2 : entre(f, rompe, rompe + 40, 0, 1, LIN);
      a.cam = suma(
        suma(
          [x * 0.75 + 0.15, 0.95 + x * 0.16, 7.2 - ay * 0.4],
          mano(f, 0.014),
        ),
        temblor(f, rompe, 16, 0.07),
      );
      a.mira = [x * 0.8 + 0.42, 1.12 + x * 0.2, 0];
      a.fov = 37;
      a.sol = [-0.6, 0.26, -0.72];
      a.solC = [0.7, 0.78, 1];
      a.solI = 1.3;
      a.cieloI = 1.5;
      a.zenit = [0.006, 0.01, 0.026];
      a.horiz = [0.02, 0.027, 0.055];
      a.nubes = {
        ...a.nubes,
        y0: 45,
        y1: 90,
        cob: 0.8,
        den: 0.08,
        e: 0.007,
        v: 0.02,
        lejos: 500,
      };
      a.niebla = {
        ...a.niebla,
        d: 0.055,
        h: 0.1,
        r: 0.55,
        e: 0.09,
        v: 0.05,
        lejos: 30,
        sol: 0.7,
      };
      a.luces = [
        {
          p: [x + 2.6, 11, -1.6],
          dir: [-2.1, -10.6, 1.6],
          cono: 9,
          c: [1, 0.66, 0.3],
          i: 230 * ay,
          radio: 2,
        },
        luzPecho(pe, 0.5 + ay),
      ];
      a.expo = 1.75;
      a.bloom = 0.12;
      a.foco = 5.8;
      a.apert = 0.5;
      a.sombra = { c: [x + 0.6, 1, 0], r: 4.2 };
      a.aereo = 0.006;
    },
  };
};

// ---------- 5. La escalera ----------
const escalera = (m: Motor): Toma => {
  const DX = 0.42;
  const DY = 0.24;
  const c: THREE.Matrix4[] = [];
  const r = azar(4);
  for (let i = -14; i < 190; i++)
    c.push(
      matriz(
        [i * DX, i * DY - 0.25, 0],
        [(r() - 0.5) * 0.02, (r() - 0.5) * 0.03, 0],
      ),
    );
  m.cosa(
    G.bloque(0.54, 0.5, 2.5, 2, 14),
    { capa: PIEDRA, esc: 0.55, relieve: 1.6, rug: 0.75 },
    c,
  );
  const col: THREE.Matrix4[] = [];
  for (let i = -1; i < 22; i++)
    for (const z of [-1.75, 1.75])
      if (z < 0 || i > 9) col.push(matriz([i * DX * 8, i * 8 * DY - 2.2, z]));
  const pilar = new THREE.CylinderGeometry(0.2, 0.25, 7, 28, 30);
  pilar.deleteAttribute("uv");
  {
    const p = pilar.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
      const k =
        1 -
        0.07 * (0.5 + 0.5 * cos(Math.atan2(z, x) * 14)) +
        (y > 3.1 ? 0.35 : 0);
      p.setXYZ(i, x * k, y, z * k);
    }
    pilar.computeVertexNormals();
  }
  m.cosa(pilar, { capa: PIEDRA, esc: 0.5, relieve: 1.2 }, col);
  const h = actor(m);
  m.particulas({
    n: 700,
    tam: 0.008,
    cen: [0, 2, 0],
    caja: [40, 26, 7],
    vel: [0.1, 0.12, 0],
    turb: 0.3,
    color: [1.5, 1.25, 0.9],
  });
  const polvo = m.particulas({
    n: 500,
    tam: 0.008,
    cen: [0, 0, 0],
    caja: [3.4, 3.4, 2.4],
    vel: [0, 0.15, 0],
    turb: 0.25,
    color: [2.2, 1.6, 0.9],
  });
  const puerta = m.cosa(new THREE.CircleGeometry(4.6, 48), {
    emi: [14, 9, 4.2],
    sinSombra: true,
    dosCaras: true,
  });
  puerta.position.set(190 * DX, 190 * DY + 2, 0);
  puerta.rotation.y = -PI / 2;
  const t0 = W(63);
  return {
    mover(f, a) {
      const t = f - t0;
      const n = t * 0.205;
      const x = n * DX;
      const y = n * DY;
      const le = entre(
        f,
        W(80) - 8,
        W(88) + 6,
        0,
        1,
        Easing.inOut(Easing.cubic),
      );
      const fa = (n / 4) * 2 * PI;
      const p = correr(fa);
      p.torso = 20;
      p.musloA += 10;
      p.musloB += 10;
      p.cabeza = 2;
      const fe = entre(f, W(72) - 3, W(72) + 10, 0, 1);
      const pe = h.poner(p, [x, y, 0.15], 0, 0.25 + fe);
      polvo.u.uCen.value.set(x, y + 1.3, 0);
      const c0: V = [x + 1.9 - t * 0.006, y + 1.25, 5.3 - t * 0.006];
      const c1: V = [x - 5.5, y + 1.7, 1.4];
      a.cam = suma(mezcla(c0, c1, le), mano(f, 0.016));
      a.mira = mezcla([x + 0.35, y + 1.12, 0], [x + 12, y + 5.6, 0], le);
      a.fov = 37 + le * 16;
      NOCHE(a);
      a.sol = [0.35, 0.6, -0.7];
      a.solI = 1.3;
      a.cieloI = 0.7;
      a.disco = 0;
      a.nubes = {
        ...a.nubes,
        y0: -40,
        y1: -14,
        cob: 0.75,
        den: 0.06,
        e: 0.012,
        lejos: 260,
        v: 0.02,
        c: [0.6, 0.75, 1.1],
      };
      a.niebla = {
        ...a.niebla,
        d: 0.045,
        h: 0,
        y: 200,
        r: 0.7,
        e: 0.12,
        v: 0.03,
        lejos: 26,
        sol: 0.5,
      };
      a.luces = [
        {
          p: [x + 0.5, y + 9.5, 0.1],
          dir: [-0.04, -1, 0],
          cono: 10,
          c: [1, 0.76, 0.48],
          i: 62 * (1 - le * 0.3),
          radio: 1.5,
        },
        luzPecho(pe, 0.5 + fe * 0.9),
        {
          p: [190 * DX - 3, 190 * DY + 2, 0],
          c: [1, 0.68, 0.34],
          i: 2600 * le,
          radio: 6,
        },
      ];
      a.expo = 1.75;
      a.bloom = 0.13;
      a.foco = Math.hypot(a.cam[0] - x, a.cam[2]);
      a.apert = 0.5 * (1 - le);
      a.sombra = { c: [x + 1.5, y + 1.5, 0], r: 6.5 };
      a.aereo = 0.002;
    },
  };
};

// ---------- 6. El puente ----------
const puente = (m: Motor): Toma => {
  const N = 46;
  const DX = 0.62;
  const r = azar(6);
  const losas = m.cosa(
    G.bloque(0.58, 0.3, 1.9, 3, 14),
    { capa: PIEDRA, esc: 0.6, relieve: 1.6 },
    new Array(N).fill(new THREE.Matrix4()),
  ) as unknown as THREE.InstancedMesh & Cosa;
  losas.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  const az = new Array(N)
    .fill(0)
    .map(() => [r() - 0.5, r() - 0.5, r() - 0.5, r()]);
  const risco = G.roca(1, 77, 46, 0.5);
  const a1 = m.cosa(risco, {
    capa: ROCA,
    capa2: PRADO,
    esc: 1.2,
    relieve: 1.7,
  });
  a1.scale.set(7, 16, 7);
  a1.position.set(-7.2, -13.9, -0.5);
  for (let i = 0; i < 12; i++) {
    const c = m.cosa(G.roca(1, 90 + i, 22, 0.5), {
      capa: ROCA,
      capa2: PRADO,
      esc: 1.1,
      relieve: 1.6,
      sinSombra: true,
    });
    const e = 2.5 + random(`r${i}`) * 5;
    c.scale.set(e, e * (2.5 + random(`h${i}`) * 2), e);
    c.position.set(
      -14 + i * 5.5 + random(`x${i}`) * 4,
      -e * 2 - 5 + random(`y${i}`) * 9,
      -15 - random(`z${i}`) * 34,
    );
  }
  const h = actor(m);
  const frag = m.particulas({
    n: 900,
    tam: 0.014,
    cen: [0, -0.8, 0],
    caja: [6, 3, 2.4],
    vel: [0, -1.6, 0],
    turb: 0.1,
    color: [0.9, 0.6, 0.35],
  });
  m.particulas({
    n: 400,
    tam: 0.01,
    cen: [7, 2, 0],
    caja: [26, 8, 8],
    vel: [-0.3, 0.1, 0],
    turb: 0.3,
    color: [2, 1.3, 0.6],
  });
  const t0 = W(89);
  const vel = 1.5 / 30;
  const M = new THREE.Matrix4();
  return {
    mover(f, a) {
      const t = f - t0;
      const x = t * vel;
      const fin = entre(
        f,
        W(106) - 4,
        W(108) + 12,
        0,
        1,
        Easing.inOut(Easing.cubic),
      );
      for (let i = 0; i < N; i++) {
        const px = -0.6 + i * DX;
        const te = t0 + (px - 1.5) / vel - fin * max(0, (px - x - 1.4) / vel);
        const k =
          px < 1 ? 1 : entre(f, te - 15, te, 0, 1, Easing.out(Easing.cubic));
        const [u, v, w, z] = az[i];
        const q = 1 - k;
        M.copy(
          matriz(
            [
              px + u * 3 * q,
              -0.15 - (2.5 + z * 3) * q - 0.0009 * 0 + 0.035 * sin(PI * k) * 0,
              w * 4 * q,
            ],
            [u * 5 * q + u * 0.015, v * 5 * q, w * 5 * q + v * 0.015],
            max(0.001, min(1, k * 3)),
          ),
        );
        losas.setMatrixAt(i, M);
      }
      losas.instanceMatrix.needsUpdate = true;
      const pe = h.poner(
        { ...caminar((x / 1.4) * 2 * PI), cabeza: 0 },
        [x, 0, 0],
        0,
        0.9,
      );
      frag.u.uCen.value.set(x + 2.4, -1.2, 0);
      a.cam = suma(
        mezcla([x + 1.9 - t * 0.004, 1.15, 5.7], [x - 3.6, 2.3, 9.2], fin),
        mano(f, 0.015),
      );
      a.mira = mezcla([x + 0.42, 0.72, 0], [x + 1.5, 0.75, 0], fin);
      a.fov = 38 + fin * 8;
      const al = entre(f, t0, W(109), 0, 1, LIN);
      a.sol = [0.75, 0.075 + al * 0.07, -0.62];
      a.solI = 10;
      a.cieloI = 22 + 5 * al;
      a.mie = 2.4;
      a.solC = [1, 0.92, 0.86];
      a.disco = 60;
      a.discoR = 0.022;
      a.nubes = {
        ...a.nubes,
        y0: -13,
        y1: -2.6,
        cob: 0.93,
        den: 0.2,
        e: 0.018,
        lejos: 420,
        v: 0.03,
        c: [1, 0.96, 1],
      };
      a.niebla = {
        ...a.niebla,
        d: 0.05,
        h: 0.35,
        y: -4,
        r: 0.6,
        e: 0.07,
        v: 0.04,
        lejos: 40,
        sol: 0.4,
      };
      a.luces = [luzPecho(pe, 1.1)];
      a.expo = 1.25 - 0.45 * fin;
      a.foco = Math.hypot(a.cam[0] - x, a.cam[2]);
      a.apert = 0.45 * (1 - fin);
      a.sombra = { c: [x + 1.5, 0, 0], r: 5.5 };
      a.aereo = 0.003;
    },
  };
};

// ---------- 7. El cielo se abre ----------
const mirada = (m: Motor): Toma => {
  const alt = (x: number, z: number) =>
    -0.02 * (x * x + z * z) * (1 / (1 + 0.01 * (x * x + z * z))) +
    (fbm(x * 0.5, z * 0.5, 0, 4) - 0.5) * 0.3 * min(1, Math.hypot(x, z) / 2);
  m.cosa(G.terreno(alt, 60, 60, 150, 0, -10), {
    capa: TIERRA,
    capa2: PRADO,
    esc: 0.45,
  });
  hierba(
    m,
    13000,
    (r) => [(r() - 0.5) * 12, 4 - r() * 15],
    alt,
    [0.8, 0.95, 0.65],
    0.26,
  );
  montes(m, 70, 14, -300);
  const h = actor(m);
  m.particulas({
    n: 900,
    tam: 0.012,
    cen: [0, 3.2, -1],
    caja: [6, 8, 6],
    vel: [0, -0.22, 0],
    turb: 0.35,
    color: [3, 2.1, 1],
  });
  const ab0 = W(114) - 8;
  return {
    mover(f, a) {
      const ab = entre(f, ab0, W(117) + 8, 0, 1, Easing.out(Easing.quad));
      const pe = h.poner(
        mezcla3(
          { ...DE_PIE, torso: 8, cabeza: 34 },
          {
            ...DE_PIE,
            torso: -6,
            cabeza: -34,
            brazoA: 24,
            antebrazoA: 36,
            brazoB: 20,
            antebrazoB: 34,
            abre: 0.4,
          },
          entre(f, ab0 - 2, ab0 + 22, 0, 1),
        ),
        [0, 0, 0],
        PI / 2 + 0.35,
        0.5 + ab * 0.6,
      );
      const q = entre(f, W(109), W(118), 0, 1, LIN);
      a.cam = suma([0.55 - q * 0.5, 0.55, 5.4 - q * 0.9], mano(f, 0.012));
      a.mira = [0, 1.62 + ab * 0.2, 0];
      a.fov = 52;
      a.tono = [1.06, 0.99, 0.88];
      a.sol = [0.06, 0.5, -0.86];
      a.solI = 0.7 + 2.3 * ab;
      a.cieloI = 2 + 6.5 * ab;
      a.disco = 30 * ab;
      a.discoR = 0.045;
      a.solC = [1, 0.84, 0.6];
      a.mie = 2;
      a.horiz = [0.01, 0.014, 0.03];
      a.nubes = {
        ...a.nubes,
        y0: 40,
        y1: 84,
        cob: 0.97,
        den: 0.1,
        e: 0.0085,
        v: 0.03,
        lejos: 420,
        c: [1, 0.97, 0.94],
        hueco: [3.5, -60, 1 + 36 * ab],
      };
      a.niebla = {
        ...a.niebla,
        d: 0.045,
        h: 0.06,
        r: 0.6,
        e: 0.09,
        v: 0.03,
        lejos: 26,
        sol: 0.25,
      };
      a.luces = [
        {
          p: [0.9, 14, -5],
          dir: [-0.9, -13.2, 5],
          cono: 7,
          c: [1, 0.7, 0.36],
          i: 260 * ab,
          radio: 3,
        },
        luzPecho(pe, 0.8, PI / 2 + 0.35),
      ];
      a.expo = 1.05;
      a.bloom = 0.13;
      a.foco = 4.9;
      a.sombra = { c: [0, 1, 0], r: 4 };
      a.aereo = 0.004;
    },
  };
};

// ---------- 8. Levántate ----------
const arriba = (m: Motor): Toma => {
  const alt = (x: number, z: number) =>
    (fbm(x * 0.4 + 2, z * 0.4, 0, 5) - 0.5) *
      0.5 *
      min(1, Math.hypot(x, z) / 2.5) -
    0.004 * z * z * (z < 0 ? 1 : 0);
  m.cosa(G.terreno(alt, 44, 40, 160, 0, -12), {
    capa: TIERRA,
    esc: 0.5,
    relieve: 1.6,
    tinte: [1.2, 1.05, 0.9],
  });
  piedras(
    m,
    80,
    (r) => {
      const q = 1.5 + r() * 11;
      const t = r() * 6.3;
      const [x, z] = [q * cos(t), q * sin(t) - 2];
      return [x, alt(x, z), z];
    },
    [0.04, 0.5],
  );
  montes(m, 55, 5);
  const h = actor(m);
  const golpe = m.particulas({
    n: 1100,
    modo: 2,
    tam: 0.016,
    cen: [0, 0.1, 0],
    caja: [3.4, 1.5, 3.4],
    vel: [0, 0.3, 0],
    color: [3.4, 1.9, 0.8],
  });
  m.particulas({
    n: 600,
    tam: 0.01,
    cen: [0, 1.5, 0],
    caja: [7, 4, 6],
    vel: [0.15, 0.35, 0],
    turb: 0.35,
    color: [3, 1.7, 0.7],
  });
  return {
    mover(f, a) {
      const s1 = entre(f, W(122) - 4, W(124) - 2, 0, 1);
      const s2 = entre(f, W(125) - 4, W(127), 0, 1, SALIDA);
      const giro = -PI / 2 + 0.55 - 0.5 * s2;
      let p = mezcla3(
        { ...RODILLAS, torso: 56, cabeza: 80 },
        {
          ...DE_PIE,
          torso: 6,
          cabeza: 2,
          brazoA: 10,
          antebrazoA: 40,
          brazoB: 6,
          antebrazoB: 34,
          abre: 0.25,
        },
        s1,
      );
      p = mezcla3(p, VICTORIA, s2);
      const pe = h.poner(p, [0, 0, 0], giro, 0.3 + s1 * 0.4 + s2 * 0.6);
      golpe.u.uA.value =
        f < W(125) ? 2 : entre(f, W(125), W(125) + 46, 0, 1, LIN);
      const q = entre(f, W(118), W(128), 0, 1, LIN);
      const t = -0.45 + q * 0.5;
      const d = 4.6 + s1 * 0.5 + s2 * 1.1;
      a.cam = suma(
        suma([sin(t) * d, 0.45 + q * 0.2, cos(t) * d], mano(f, 0.012)),
        temblor(f, W(125), 14, 0.05),
      );
      a.mira = [0, 0.78 + s1 * 0.32 + s2 * 0.2, 0];
      a.fov = 38;
      a.sol = [0.02, 0.012 + s1 * 0.07 + s2 * 0.1, -1];
      a.solI = 3 + s1 * 4 + s2;
      a.cieloI = 9 + s1 * 6 + s2;
      a.tono = [1.07, 0.98, 0.86];
      a.mie = 2.6;
      a.disco = 30 + 60 * s2;
      a.discoR = 0.05;
      a.solC = [1, 0.9, 0.85];
      a.nubes = {
        ...a.nubes,
        y0: 70,
        y1: 115,
        cob: 0.66,
        den: 0.07,
        e: 0.0055,
        lejos: 900,
      };
      a.niebla = {
        ...a.niebla,
        d: 0.05,
        h: 0.5,
        r: 0.8,
        e: 0.1,
        v: 0.05,
        lejos: 26,
        sol: 0.26,
      };
      a.luces = [
        luzPecho(pe, 0.5 + s1 * 0.5 + s2 * 0.8, giro),
        { p: [-1.6, 1.9, 3.2], c: [0.6, 0.7, 1], i: 1.1, radio: 0.5 },
      ];
      a.expo = 1.1 - 0.35 * s2;
      a.bloom = 0.11;
      a.foco = d;
      a.apert = 0.45;
      a.sombra = { c: [0, 0.8, 0], r: 4 };
    },
  };
};

// ---------- 9. El gigante ----------
const gigante = (m: Motor): Toma => {
  const alt = (x: number, z: number) =>
    (fbm(x * 0.25, z * 0.25 + 8, 0, 5) - 0.5) *
    1.1 *
    min(1, max(0, Math.hypot(x, z) - 1.2) / 4);
  m.cosa(G.terreno(alt, 90, 80, 190, 0, -26), {
    capa: ROCA,
    esc: 0.22,
    relieve: 1.7,
    tinte: [0.8, 0.7, 0.68],
  });
  piedras(
    m,
    130,
    (r) => {
      const x = (r() - 0.5) * 40;
      const z = 2 - r() * 34;
      return [x, alt(x, z), z];
    },
    [0.08, 1.4],
  );
  montes(m, 150, 31);
  const g = actor(m, {
    capa: ROCA,
    esc: 1.5,
    relieve: 2.6,
    tinte: [5.5, 4.2, 3.6],
    rug: 1,
  });
  g.malla.u.uCorC.value.set(1, 0.16, 0.03);
  g.malla.u.uCor.value.set(0.11, 1.655, 0, 0);
  const h = actor(m);
  m.particulas({
    n: 1500,
    tam: 0.016,
    cen: [0, 3.5, -3],
    caja: [18, 11, 16],
    vel: [0.5, 1.1, 0.2],
    turb: 0.6,
    color: [6, 1.9, 0.45],
  });
  const E = 9.5;
  return {
    mover(f, a) {
      const s = entre(f, W(130), W(132) + 4, 0, 1, Easing.in(Easing.quad));
      const pisa = W(132) + 3;
      const pg = mezcla3(
        {
          ...caminar(1.2, 0.9),
          torso: 16,
          cabeza: 30,
          brazoA: 24,
          antebrazoA: 84,
          brazoB: -16,
          antebrazoB: 40,
          abre: 0.3,
        },
        {
          ...caminar(4.4, 0.9),
          torso: 30,
          cabeza: 52,
          brazoA: 118,
          antebrazoA: 176,
          brazoB: 8,
          antebrazoB: 66,
          abre: 0.3,
        },
        s,
      );
      const giroG = -2.25;
      const pc = g.poner(
        pg,
        [5.6 - s * 1.2, -0.4, -13.5 + s * 1.4],
        giroG,
        0.55 + 0.5 * s + 0.1 * sin(f / 4),
        E,
      );
      const pe = h.poner(
        mezcla3(
          { ...DE_PIE, torso: 2 },
          {
            ...DE_PIE,
            torso: 7,
            cabeza: -22,
            musloA: 24,
            piernaA: 2,
            musloB: -24,
            piernaB: -34,
            brazoA: 26,
            antebrazoA: 84,
            brazoB: -14,
            antebrazoB: 50,
            abre: 0.25,
          },
          entre(f, W(128), W(132), 0, 1),
        ),
        [-1.05, 0, 0],
        0.75,
        1,
      );
      const q = entre(f, W(128), W(134), 0, 1, LIN);
      a.cam = suma(
        suma([-2.3 + q * 0.3, 0.75, 6.6 - q * 0.7], mano(f, 0.014)),
        temblor(f, pisa, 18, 0.14),
      );
      a.mira = [0.3, 2.95 + s * 0.45, -4];
      a.fov = 59;
      a.sol = [-0.25, 0.1, -0.95];
      a.solC = [1, 0.36, 0.2];
      a.solI = 11;
      a.cieloI = 16;
      a.mie = 3;
      a.ray = 1.6;
      a.horiz = [0.05, 0.008, 0.004];
      a.disco = 10;
      a.discoR = 0.06;
      a.nubes = {
        ...a.nubes,
        y0: 42,
        y1: 88,
        cob: 0.82,
        den: 0.09,
        e: 0.0068,
        v: 0.05,
        lejos: 520,
        c: [1, 0.72, 0.66],
      };
      a.niebla = {
        ...a.niebla,
        d: 0.045,
        h: 0.13,
        r: 0.75,
        e: 0.045,
        v: 0.06,
        lejos: 48,
        sol: 0.5,
        c: [1, 0.72, 0.62],
      };
      a.luces = [
        luzPecho(pe, 2.2, 0.75),
        {
          p: [pc.x - 2.2, pc.y + 4, pc.z + 2.6],
          c: [1, 0.2, 0.05],
          i: 26 * s,
          radio: 1,
        },
        { p: [-3.4, 2.2, 2.6], c: [0.45, 0.6, 1], i: 2.2, radio: 0.4 },
      ];
      a.expo = 1.25;
      a.bloom = 0.13;
      a.foco = 6.6;
      a.sombra = { c: [1, 5, -6], r: 14 };
      a.aereo = 0.008;
      a.sat = 1.1;
    },
  };
};

// ---------- 10. La llama ----------
const llama = (m: Motor): Toma => {
  const geo = G.manos();
  m.cosa(geo, {
    capa: PIEL,
    esc: 7,
    relieve: 0.9,
    trans: 1.3,
    rug: 0.95,
    tinte: [1.15, 1, 0.95],
  });
  for (const s of [-1, 1]) {
    const pts = new Array(14).fill(0).map((_, i) => {
      const t = i / 13;
      return new THREE.Vector3(
        s * (0.058 + t * 0.07),
        -0.13 - t * 0.34,
        -0.14 - t * 0.15,
      );
    });
    m.cosa(
      G.tubo(pts, (t) => 0.05 + 0.02 * t + 0.004 * sin(t * 40), 28),
      {
        capa: 3,
        esc: 5,
        tinte: [0.085, 0.1, 0.15],
        relieve: 0.9,
        dosCaras: true,
      },
    );
  }
  const ch = m.particulas({
    n: 420,
    tam: 0.0016,
    cen: [0, 0.3, 0],
    caja: [0.5, 0.75, 0.4],
    vel: [0, 0.28, 0],
    turb: 0.05,
    color: [7, 3, 0.8],
  });
  m.particulas({
    n: 240,
    tam: 0.0016,
    cen: [0, 0.2, 0],
    caja: [1.3, 1.2, 0.9],
    vel: [-0.1, 0.02, 0],
    turb: 0.05,
    color: [0.7, 0.55, 0.45],
  });
  return {
    mover(f, a) {
      const baja =
        entre(f, W(141), W(142) + 6, 0, 1) -
        entre(f, W(145) + 2, W(146) - 3, 0, 1);
      const fu =
        (1 - baja * 0.62) * (1 + 0.05 * sin(f * 0.9) + 0.04 * sin(f * 2.1));
      const q = entre(f, W(134), W(146), 0, 1, LIN);
      const t = 0.35 - q * 0.6;
      const d = 1.02 - q * 0.16;
      a.cam = suma([sin(t) * d, 0.34 + q * 0.03, cos(t) * d], mano(f, 0.002));
      a.mira = [0, 0.085, 0];
      a.fov = 34;
      a.llama = {
        p: [0, 0.035, 0.012],
        t: 0.13,
        f: fu,
        viento: baja * 0.4 + 0.08 * sin(f / 9),
        i: 7,
      };
      a.sol = [-0.6, 0.4, -0.7];
      a.solC = [0.5, 0.65, 1];
      a.solI = 0.9;
      a.cieloI = 0.5;
      a.zenit = [0.004, 0.005, 0.014];
      a.horiz = [0.012, 0.011, 0.024];
      a.sueloC = [0.5, 0.5, 0.6];
      a.niebla = {
        ...a.niebla,
        d: 0.5,
        h: 0,
        y: 99,
        r: 0.9,
        e: 1.1,
        v: 0.08,
        lejos: 3,
        sol: 0.3,
      };
      const l = fu * (1 + 0.1 * sin(f * 1.3));
      a.luces = [
        {
          p: [baja * 0.03, 0.11 + 0.05 * fu, 0.015],
          c: [1, 0.46, 0.14],
          i: 0.034 * l,
          radio: 0.0022,
        },
      ];
      ch.u.uCantV.value = 0.6 + fu * 0.5;
      a.expo = 1.7;
      a.bloom = 0.13;
      a.foco = d;
      a.apert = 0.25;
      a.sombra = { c: [0, 0, 0], r: 0.6 };
    },
  };
};

// ---------- 11. Disciplínate · enfócate · confía ----------
const correrEsc = (m: Motor): Toma => {
  const alt = (x: number, z: number) =>
    (fbm(x * 0.3, z * 0.3, 0, 4) - 0.5) *
    0.8 *
    min(1, max(0, abs(z) - 0.9) / 2);
  m.cosa(G.terreno(alt, 90, 40, 220, 18, -14), {
    capa: TIERRA,
    capa2: PRADO,
    esc: 0.5,
  });
  hierba(
    m,
    15000,
    (r) => {
      const z = r() < 0.25 ? 1.1 + r() * 1.3 : -0.9 - r() * 9;
      return [-6 + r() * 34, z];
    },
    alt,
    [1, 1.05, 0.55],
    0.34,
  );
  montes(m, 110, 9);
  const h = actor(m);
  m.particulas({
    n: 700,
    tam: 0.012,
    cen: [8, 0.5, 0],
    caja: [30, 1.6, 3],
    vel: [-0.8, 0.3, 0],
    turb: 0.2,
    color: [2, 1.4, 0.8],
  });
  const t0 = W(146) - 2;
  return {
    mover(f, a) {
      const t = f - t0;
      const x = t * (6.2 / 30);
      const fa = (x / 2.7) * 2 * PI + 0.5;
      const pe = h.poner(correr(fa), [x, 0, 0], 0, 0.9);
      a.cam = suma([x + 1.7 - t * 0.02, 0.62, 3.9], mano(f, 0.014));
      a.mira = [x + 0.25, 1.0, 0];
      a.fov = 40;
      a.sol = [0.72, 0.13, -0.68];
      a.solI = 10;
      a.cieloI = 23;
      a.mie = 1.8;
      a.solC = [1, 0.93, 0.85];
      a.disco = 60;
      a.discoR = 0.03;
      a.nubes = { ...a.nubes, y0: 80, y1: 130, cob: 0.6, den: 0.06, e: 0.005 };
      a.niebla = { ...a.niebla, d: 0.05, h: 0.6, r: 0.5, lejos: 30, sol: 0.35 };
      a.luces = [
        luzPecho(pe, 0.9),
        { p: [x + 1, 1.6, 3], c: [0.6, 0.75, 1], i: 1.6, radio: 0.4 },
      ];
      a.expo = 0.95;
      a.sombra = { c: [x, 0.8, 0], r: 4 };
      a.foco = 4.2;
      a.apert = 0.35;
    },
  };
};
const diana = (m: Motor): Toma => {
  const alt = (x: number, z: number) =>
    (fbm(x * 0.5, z * 0.5, 0, 4) - 0.5) * 0.3 - 1.35;
  m.cosa(G.terreno(alt, 40, 50, 140, 0, -14), {
    capa: TIERRA,
    capa2: PRADO,
    esc: 0.5,
  });
  hierba(
    m,
    9000,
    (r) => [(r() - 0.5) * 12, 2 - r() * 12],
    alt,
    [0.9, 1, 0.55],
    0.4,
  );
  montes(m, 90, 17);
  const tab = new THREE.Group();
  const col: V[] = [
    [2.6, 2.3, 1.9],
    [1.7, 0.16, 0.1],
    [2.6, 2.3, 1.9],
    [1.7, 0.16, 0.1],
    [4.5, 2.5, 0.35],
  ];
  col.forEach((c, i) => {
    const r = 0.9 - i * 0.175;
    const g = new THREE.CylinderGeometry(r, r, 0.16 + i * 0.012, 72, 1);
    g.rotateX(PI / 2);
    g.deleteAttribute("uv");
    tab.add(
      m.cosa(g, { capa: MADERA, tinte: c, esc: 0.9, relieve: 1.3, rug: 0.8 }),
    );
  });
  const aro = new THREE.TorusGeometry(0.92, 0.055, 16, 90);
  aro.deleteAttribute("uv");
  tab.add(m.cosa(aro, { capa: MADERA, tinte: [0.6, 0.5, 0.45], esc: 1.2 }));
  for (const s of [-1, 1]) {
    const p = m.cosa(new RoundedBoxGeometry(0.1, 3, 0.1, 2, 0.02), {
      capa: MADERA,
      esc: 1,
      tinte: [0.7, 0.6, 0.5],
    });
    p.position.set(s * 0.5, -0.9, -0.28);
    p.rotation.set(0.12, 0, s * 0.16);
    tab.add(p);
  }
  m.escena.add(tab);
  const fl = new THREE.Group();
  const asta = new THREE.CylinderGeometry(0.014, 0.014, 1.15, 12);
  asta.rotateX(PI / 2);
  asta.deleteAttribute("uv");
  fl.add(m.cosa(asta, { capa: MADERA, esc: 2, tinte: [1.5, 1.2, 1] }));
  const pun = new THREE.ConeGeometry(0.03, 0.12, 12);
  pun.rotateX(-PI / 2);
  pun.translate(0, 0, -0.62);
  pun.deleteAttribute("uv");
  fl.add(
    m.cosa(pun, { capa: PIEDRA, metal: 1, rug: 0.4, tinte: [1.5, 1.5, 1.6] }),
  );
  for (let i = 0; i < 3; i++) {
    const p = m.cosa(G.hoja(0.26, 0.05, 0, 6), {
      capa: 3,
      tinte: [1, 0.5, 0.1],
      trans: 0.6,
      dosCaras: true,
      emi: [0.15, 0.06, 0.01],
    });
    p.rotation.set(0, PI / 2, 0);
    const e = new THREE.Group();
    e.rotation.z = (i * PI * 2) / 3;
    p.position.set(0, 0.03, 0.56);
    e.add(p);
    fl.add(e);
  }
  m.escena.add(fl);
  const as = m.particulas({
    n: 350,
    modo: 2,
    tam: 0.008,
    cen: [0, 0, 0.12],
    caja: [1.1, 1.1, 1.4],
    vel: [0, -0.5, 0.2],
    color: [5, 2.8, 1],
  });
  const ini = W(147) - 4;
  const da = ini + 9;
  return {
    mover(f, a) {
      const k = entre(f, ini - 2, da, 0, 1, LIN);
      const vib = f > da ? Math.exp(-(f - da) / 5) * sin((f - da) * 2.2) : 0;
      fl.position.set(0, 0.02 + (1 - k) * k * 0.5, 0.56 + (1 - k) * 15);
      fl.rotation.set(-0.02 + vib * 0.05, vib * 0.03, f * 0.0);
      tab.rotation.x =
        -0.05 * (f > da ? Math.exp(-(f - da) / 6) * cos((f - da) * 1.1) : 0);
      as.u.uA.value = f < da ? 2 : entre(f, da, da + 30, 0, 1, LIN);
      const q = entre(f, ini, da + 2, 0, 1, Easing.out(Easing.cubic));
      a.cam = suma(
        [
          1.7 - q * 0.35,
          0.3 + q * 0.12,
          5.6 - q * 1.7 - entre(f, da, da + 30, 0, 0.35),
        ],
        temblor(f, da, 10, 0.05),
      );
      a.mira = [0, -0.12, 0.3];
      a.fov = 38;
      a.sol = [-0.75, 0.24, 0.35];
      a.solI = 8;
      a.cieloI = 20;
      a.mie = 1.6;
      a.solC = [1, 0.93, 0.85];
      a.nubes = { ...a.nubes, y0: 80, y1: 130, cob: 0.58, den: 0.06, e: 0.005 };
      a.niebla = { ...a.niebla, d: 0.03, y: -1, h: 0.5, sol: 0.5 };
      a.expo = 0.72;
      a.sombra = { c: [0, 0, 0.3], r: 3.2 };
      a.foco = a.cam[2] - 0.1;
      a.apert = 0.9;
    },
  };
};
const peldanos = (m: Motor): Toma => {
  const DX = 0.95;
  const DY = 0.36;
  const pel = new Array(12).fill(0).map((_, i) => {
    const c = m.cosa(G.bloque(0.72, 0.16, 1.2, i, 10), {
      capa: PIEDRA,
      esc: 0.7,
      emi: [0, 0, 0],
      borde: 1,
      tinte: [1.2, 1.1, 0.95],
    });
    c.position.set(i * DX, i * DY - 0.08, 0);
    return c;
  });
  const h = actor(m);
  m.particulas({
    n: 700,
    tam: 0.01,
    cen: [3, 2, 0],
    caja: [12, 7, 5],
    vel: [0.05, 0.4, 0],
    turb: 0.3,
    color: [3.4, 2.2, 0.9],
  });
  const t0 = W(148) - 4;
  return {
    mover(f, a) {
      const t = (f - t0) / 15 + 0.35;
      const i = floor(t);
      const u = t - i;
      const s = entre(u, 0.1, 0.95, 0, 1);
      const x = (i + s) * DX;
      const y = (i + s) * DY + 0.16 * sin(PI * s) * (1 - s * 0.3);
      const par = i % 2 === 0;
      const base: Pose3 = {
        torso: 10,
        cabeza: -8,
        musloA: -18 + 28 * s + 48 * sin(PI * s),
        piernaA: -34 + 36 * s - 8 * sin(PI * s),
        musloB: 10 - 28 * s,
        piernaB: 2 - 36 * s,
        brazoA: 24 - 42 * s,
        antebrazoA: 52 - 44 * s,
        brazoB: -18 + 42 * s,
        antebrazoB: 8 + 44 * s,
        abre: 0.25,
      };
      const p = par
        ? base
        : {
            ...base,
            musloA: base.musloB,
            piernaA: base.piernaB,
            musloB: base.musloA,
            piernaB: base.piernaA,
            brazoA: base.brazoB,
            antebrazoA: base.antebrazoB,
            brazoB: base.brazoA,
            antebrazoB: base.antebrazoA,
          };
      const pe = h.poner(p, [x, y, 0], 0, 1);
      pel.forEach((c, k) => {
        const e = entre(
          f,
          t0 + (k - 1.9) * 15,
          t0 + (k - 1.3) * 15,
          0,
          1,
          SALIDA,
        );
        c.scale.setScalar(max(0.001, e));
        c.u.uEmi.value
          .set(0.9, 0.48, 0.14)
          .multiplyScalar(e * (k === Math.round(x / DX) ? 1.3 : 0.55));
      });
      a.cam = suma([x + 1.5, y + 0.85, 5.2], mano(f, 0.012));
      a.mira = [x + 0.45, y + 0.8, 0];
      a.fov = 39;
      a.sol = [0.55, 0.2, -0.8];
      a.solI = 9;
      a.cieloI = 24;
      a.mie = 1.5;
      a.solC = [1, 0.94, 0.87];
      a.disco = 70;
      a.discoR = 0.03;
      a.nubes = {
        ...a.nubes,
        y0: -24,
        y1: -7,
        cob: 0.9,
        den: 0.13,
        e: 0.013,
        lejos: 600,
        v: 0.03,
      };
      a.niebla = { ...a.niebla, d: 0.02, y: -3, h: 0.3, sol: 0.3, lejos: 40 };
      a.luces = [
        luzPecho(pe, 1),
        { p: [x + 0.2, y + 0.25, 0.9], c: ORO, i: 0.5, radio: 0.1 },
      ];
      a.expo = 0.68;
      a.sombra = { c: [x, y + 0.6, 0], r: 4 };
      a.foco = 5.3;
      a.apert = 0.35;
      a.aereo = 0.003;
    },
  };
};

// ---------- 12. El árbol ----------
const dia = (m: Motor): Toma => {
  const alt = (x: number, z: number) =>
    -0.012 * (x * x + z * z) * (1 / (1 + 0.004 * (x * x + z * z))) +
    (fbm(x * 0.3, z * 0.3 + 2, 0, 4) - 0.5) *
      0.5 *
      min(1, Math.hypot(x, z) / 3);
  m.cosa(G.terreno(alt, 70, 70, 170, 0, -14), {
    capa: TIERRA,
    capa2: PRADO,
    esc: 0.4,
  });
  hierba(
    m,
    17000,
    (r) => [(r() - 0.5) * 20, 7.5 - r() * 20],
    alt,
    [0.95, 1.1, 0.55],
    0.32,
  );
  montes(m, 120, 7);
  const { madera, puntas } = G.arbol(12, 7);
  const ar = new THREE.Group();
  ar.add(
    m.cosa(madera, {
      capa: CORTEZA,
      esc: 0.9,
      relieve: 1.8,
      tinte: [1.3, 1.2, 1.1],
    }),
  );
  const r = azar(2);
  const hj = m.cosa(
    G.hoja(0.24, 0.085, 0.15, 3),
    {
      capa: PRADO,
      tinte: [1.25, 2.1, 0.6],
      trans: 1.5,
      rug: 0.5,
      dosCaras: true,
      nace: true,
      esc: 0.5,
      relieve: 0.5,
      viento: 0.1,
    },
    new Array(17000).fill(0).map(() => {
      const [p] = puntas[floor(r() * puntas.length)];
      return matriz(
        [
          p.x + (r() - 0.5) * 0.5,
          p.y + (r() - 0.5) * 0.5,
          p.z + (r() - 0.5) * 0.5,
        ],
        [r() * 6.3, r() * 6.3, r() * 6.3],
        0.7 + r() * 0.7,
      );
    }),
  );
  ar.add(hj);
  const fr = m.cosa(
    new THREE.IcosahedronGeometry(0.085, 2),
    {
      capa: PIEL,
      tinte: [2.6, 1.5, 0.3],
      emi: [2.6, 1.25, 0.25],
      nace: true,
      esc: 2,
    },
    new Array(70).fill(0).map(() => {
      const [p] = puntas[floor(r() * puntas.length)];
      return matriz([p.x * 1.06, p.y - 0.14, p.z * 1.06]);
    }),
  );
  ar.add(fr);
  m.escena.add(ar);
  ar.position.set(0.55, 0, -2.6);
  const h = actor(m);
  m.particulas({
    n: 900,
    tam: 0.014,
    cen: [0, 3, -1],
    caja: [12, 7, 9],
    vel: [0.25, -0.15, 0.05],
    turb: 0.5,
    color: [2.6, 1.8, 0.7],
  });
  return {
    mover(f, a) {
      const sale = entre(f, W(152), W(161), 0, 1);
      const cr = entre(f, W(152), W(161) + 4, 0.3, 1, Easing.out(Easing.quad));
      ar.scale.setScalar(cr);
      hj.u.uCrece.value = entre(f, W(153), W(161) + 12, 0.12, 1, LIN);
      fr.u.uCrece.value = entre(f, W(160), W(168) + 6, 0, 1, LIN);
      const q = entre(f, W(152), W(169), 0, 1);
      const pe = h.poner(
        { ...DE_PIE, torso: -2, cabeza: -10 - 16 * sale },
        [-1.5, alt(-1.5, 1.2), 1.2],
        0.9,
        0.9,
      );
      a.cam = suma(
        [-2.9 + q * 2.1, 0.95 + q * 0.5, 7.2 + q * 4.6],
        mano(f, 0.014),
      );
      a.mira = [-0.1 + q * 0.4, 1.7 + q * 1.15, -1];
      a.fov = 42;
      a.sol = [-0.28, 0.025 + sale * 0.15, -0.95];
      a.solI = 3 + 5 * sale;
      a.cieloI = 10 + 7 * sale;
      a.tono = [1.06, 0.99, 0.88];
      a.mie = 2;
      a.solC = [1, 0.92, 0.85];
      a.disco = 70;
      a.discoR = 0.035;
      a.nubes = {
        ...a.nubes,
        y0: 85,
        y1: 140,
        cob: 0.64,
        den: 0.06,
        e: 0.0045,
        lejos: 1100,
      };
      a.niebla = {
        ...a.niebla,
        d: 0.05,
        h: 0.4,
        r: 0.6,
        e: 0.06,
        v: 0.04,
        lejos: 45,
        sol: 0.45,
      };
      const t = entre(f, W(160), W(168), 0, 1);
      a.luces = [
        luzPecho(pe, 1, 0.9),
        { p: [0.9, 3.6 * cr, -1.2], c: ORO, i: 7 * t, radio: 0.8 },
      ];
      a.expo = 1.05 - 0.3 * sale;
      a.foco = a.cam[2] - 1;
      a.apert = 0.3;
      a.sombra = { c: [0.3, 2.5, -1.4], r: 6.5 };
      a.aereo = 0.003;
    },
  };
};

// ---------- 13. El reflejo ----------
const reflejo = (m: Motor): Toma => {
  const agua = m.cosa(
    new THREE.PlaneGeometry(900, 900, 1, 1).rotateX(-PI / 2),
    { agua: true, tinte: [0.25, 0.3, 0.45] },
  );
  agua.position.set(0, 0, -300);
  const isla = m.cosa(G.roca(1, 55, 40, 0.4), {
    capa: ROCA,
    capa2: PRADO,
    esc: 0.5,
    relieve: 1.5,
  });
  isla.scale.set(1.35, 0.5, 1.1);
  isla.position.set(0, -0.28, 0);
  piedras(
    m,
    26,
    (r) => {
      const t = r() * 6.3;
      const q = 1.3 + r() * 9;
      return [q * cos(t) * 1.2, -0.05, -2.2 - abs(q * sin(t))];
    },
    [0.08, 0.42],
    { rug: 0.6 },
  );
  const s = G.sierra(95, 0.007, 41);
  m.cosa(
    G.terreno(
      (x, z) => s(x, z) * min(1, abs(x) / 130 + 0.12) - 5,
      640,
      220,
      190,
      0,
      -290,
    ),
    { capa: ROCA, capa2: PRADO, esc: 0.03, relieve: 1.6, sinSombra: true },
  );
  const h = actor(m);
  const r = actor(m);
  const ala = (() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(
        [0, 0, -0.1, 0, 0, 0.16, 0.55, 0.16, 0.06, 1.15, 0.02, 0.22],
        3,
      ),
    );
    g.setIndex([0, 1, 2, 1, 3, 2]);
    g.computeVertexNormals();
    return g;
  })();
  const aves = new Array(9).fill(0).map((_, i) => {
    const g = new THREE.Group();
    const al = [0, 1].map(() =>
      m.cosa(ala.clone(), {
        capa: 3,
        tinte: [0.05, 0.05, 0.07],
        dosCaras: true,
        sinSombra: true,
      }),
    );
    al.forEach((c) => g.add(c));
    al[1].scale.x = -1;
    m.escena.add(g);
    return { g, al, i };
  });
  const brillo = m.particulas({
    n: 1000,
    tam: 0.014,
    cen: [0, 2, -1],
    caja: [12, 5, 9],
    vel: [0.1, 0.3, 0],
    turb: 0.4,
    color: [3.2, 2, 0.8],
  });
  const sub = m.particulas({
    n: 1300,
    modo: 2,
    tam: 0.018,
    cen: [0, 1, 0],
    caja: [3.6, 3, 3.6],
    vel: [0, 1.6, 0],
    color: [5, 2.9, 1],
  });
  const hitos = [W(181), W(184), W(186), W(188), W(189), W(192)];
  m.antesReflejo = (on) => {
    h.malla.visible = !on;
    r.malla.visible = on;
  };
  return {
    mover(f, a) {
      r.malla.visible = false;
      h.malla.visible = true;
      const su = entre(f, W(173) - 2, W(175) + 8, 0, 1);
      const giro = -PI / 2 + 0.12;
      const pose = mezcla3({ ...DE_PIE, torso: -2, cabeza: -8 }, VICTORIA, su);
      const pe = h.poner(
        pose,
        [0, 0.19, 0],
        giro,
        0.9 + 0.25 * sin(f / 7) ** 4,
      );
      // El lago recuerda cada batalla con las posturas de antes.
      const mem: [Pose3, number][] = [
        [pose, giro],
        [RODILLAS, -0.3],
        [EMPUJE(f / 7), 0],
        [correr(f / 4), 0],
        [{ ...RODILLAS, torso: 62, cabeza: 88 }, -0.3],
        [caminar(f / 5), 0],
        [pose, giro],
      ];
      const k = hitos.filter((t) => f >= t).length;
      const c = k ? entre(f, hitos[k - 1] - 1, hitos[k - 1] + 8, 0, 1) : 1;
      const [pa, ga] = mem[max(0, k - 1)];
      const [pb, gb] = mem[k];
      r.poner(mezcla3(pa, pb, c), [0, 0.19, 0], ga + (gb - ga) * c, 1.3);
      aves.forEach(({ g, al, i }) => {
        const t = f - W(169);
        g.position.set(
          -26 + i * 2.6 + t * 0.11,
          17 + abs(i - 4) * -1.1 + sin(f / 20 + i) * 0.3,
          -42 - i,
        );
        g.rotation.y = 1.2;
        const z = sin(f / 3.2 + i * 1.3) * 0.5 + 0.12;
        al[0].rotation.z = z;
        al[1].rotation.z = -z;
      });
      sub.u.uCen.value.copy(pe);
      sub.u.uA.value =
        f < W(175) ? 2 : entre(f, W(175), W(175) + 60, 0, 1, LIN);
      brillo.u.uCantV.value = 0.6 + su * 0.7;
      const q = entre(f, W(169), DURACION, 0, 1);
      const fin = entre(f, W(192), DURACION, 0, 1, Easing.in(Easing.quad));
      a.cam = suma(
        [0.7 - q * 0.9, 1.0 + q * 0.3 + fin * 1.5, 5.1 + q * 2.1 + fin * 3],
        mano(f, 0.012),
      );
      a.mira = [0, 0.82 - q * 0.12 + fin * 0.5, 0];
      a.fov = 46;
      a.sol = [0.03, 0.045 + su * 0.035 + q * 0.02, -1];
      a.solI = 8;
      a.cieloI = 16 - 2 * su;
      a.tono = [1.06, 0.98, 0.88];
      a.mie = 2.2;
      a.solC = [1, 0.9, 0.84];
      a.disco = 110;
      a.discoR = 0.05;
      a.nubes = {
        ...a.nubes,
        y0: 90,
        y1: 150,
        cob: 0.68,
        den: 0.07,
        e: 0.0042,
        lejos: 1300,
        v: 0.02,
      };
      a.niebla = {
        ...a.niebla,
        d: 0.03,
        h: 0.5,
        r: 0.7,
        e: 0.05,
        v: 0.04,
        lejos: 60,
        sol: 0.35,
      };
      a.luces = [
        luzPecho(pe, 1.1, giro),
        { p: [-2, 2.2, 3.4], c: [0.6, 0.7, 1], i: 1.3, radio: 0.5 },
      ];
      a.expo = 1.0 - su * 0.22 + fin * 0.1;
      a.bloom = 0.11;
      a.agua = 0;
      a.foco = a.cam[2];
      a.sombra = { c: [0, 0.8, 0], r: 3.5 };
      a.aereo = 0.0028;
    },
  };
};

export const ESCENAS: { ini: number; crear: (m: Motor) => Toma }[] = [
  { ini: 0, crear: sueno },
  { ini: W(12) - 3, crear: semilla },
  { ini: W(29) - 3, crear: tormenta },
  { ini: W(53) - 3, crear: roca },
  { ini: W(63) - 3, crear: escalera },
  { ini: W(89) - 3, crear: puente },
  { ini: W(109) - 3, crear: mirada },
  { ini: W(118) - 3, crear: arriba },
  { ini: W(128) - 3, crear: gigante },
  { ini: W(134) - 3, crear: llama },
  { ini: W(146) - 4, crear: correrEsc },
  { ini: W(147) - 4, crear: diana },
  { ini: W(148) - 4, crear: peldanos },
  { ini: W(152) - 3, crear: dia },
  { ini: W(169) - 3, crear: reflejo },
];
