import * as THREE from "three";
import {
  mergeGeometries,
  mergeVertices,
} from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { azar, fbm } from "./ruido";

type V = [number, number, number];
const { sin, cos, max, min, hypot, sqrt, exp, PI } = Math;

// Malla a partir de una función de distancia (redes de superficie).
export const mallaSDF = (
  f: (x: number, y: number, z: number) => number,
  a: V,
  b: V,
  paso: number,
) => {
  const n = a.map((v, i) => Math.ceil((b[i] - v) / paso) + 1);
  const [X, Y, Z] = n;
  const d = new Float32Array(X * Y * Z);
  const at = (i: number, j: number, k: number) => i + X * (j + Y * k);
  for (let k = 0; k < Z; k++)
    for (let j = 0; j < Y; j++)
      for (let i = 0; i < X; i++)
        d[at(i, j, k)] = f(a[0] + i * paso, a[1] + j * paso, a[2] + k * paso);
  const idx = new Int32Array(X * Y * Z).fill(-1);
  const pos: number[] = [];
  const ind: number[] = [];
  for (let k = 0; k < Z - 1; k++)
    for (let j = 0; j < Y - 1; j++)
      for (let i = 0; i < X - 1; i++) {
        let s = 0;
        let m = 0;
        const c = [0, 0, 0];
        for (let q = 0; q < 8; q++)
          if (d[at(i + (q & 1), j + ((q >> 1) & 1), k + (q >> 2))] < 0)
            m |= 1 << q;
        if (m === 0 || m === 255) continue;
        for (let q = 0; q < 8; q++)
          for (const e of [1, 2, 4]) {
            if (q & e) continue;
            const r = q | e;
            if (((m >> q) & 1) === ((m >> r) & 1)) continue;
            const u = d[at(i + (q & 1), j + ((q >> 1) & 1), k + (q >> 2))];
            const v = d[at(i + (r & 1), j + ((r >> 1) & 1), k + (r >> 2))];
            const t = u / (u - v);
            c[0] += i + (q & 1) + (e === 1 ? t : 0);
            c[1] += j + ((q >> 1) & 1) + (e === 2 ? t : 0);
            c[2] += k + (q >> 2) + (e === 4 ? t : 0);
            s++;
          }
        idx[at(i, j, k)] = pos.length / 3;
        pos.push(...c.map((v, h) => a[h] + (v / s) * paso));
      }
  const cara = (p: number, q: number, r: number, s: number, g: boolean) => {
    if (min(p, q, r, s) < 0) return;
    if (g) ind.push(p, q, r, p, r, s);
    else ind.push(p, r, q, p, s, r);
  };
  for (let k = 1; k < Z - 1; k++)
    for (let j = 1; j < Y - 1; j++)
      for (let i = 1; i < X - 1; i++) {
        const o = d[at(i, j, k)] < 0;
        if (o !== d[at(i + 1, j, k)] < 0)
          cara(
            idx[at(i, j - 1, k - 1)],
            idx[at(i, j, k - 1)],
            idx[at(i, j, k)],
            idx[at(i, j - 1, k)],
            o,
          );
        if (o !== d[at(i, j + 1, k)] < 0)
          cara(
            idx[at(i - 1, j, k - 1)],
            idx[at(i - 1, j, k)],
            idx[at(i, j, k)],
            idx[at(i, j, k - 1)],
            o,
          );
        if (o !== d[at(i, j, k + 1)] < 0)
          cara(
            idx[at(i - 1, j - 1, k)],
            idx[at(i, j - 1, k)],
            idx[at(i, j, k)],
            idx[at(i - 1, j, k)],
            o,
          );
      }
  const nor = new Float32Array(pos.length);
  const e = paso * 0.6;
  for (let i = 0; i < pos.length; i += 3) {
    const [x, y, z] = [pos[i], pos[i + 1], pos[i + 2]];
    const gx = f(x + e, y, z) - f(x - e, y, z);
    const gy = f(x, y + e, z) - f(x, y - e, z);
    const gz = f(x, y, z + e) - f(x, y, z - e);
    const l = hypot(gx, gy, gz) || 1;
    nor.set([gx / l, gy / l, gz / l], i);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("normal", new THREE.BufferAttribute(nor, 3));
  g.setIndex(ind);
  return g;
};

const une = (a: number, b: number, k: number) => {
  const h = max(k - Math.abs(a - b), 0) / k;
  return min(a, b) - h * h * k * 0.25;
};
// Cápsula que se estrecha; `ez` aplana o ensancha en Z alrededor de su eje.
const capsula = (
  x: number,
  y: number,
  z: number,
  a: V,
  b: V,
  ra: number,
  rb: number,
  ez = 1,
) => {
  const zm = (a[2] + b[2]) / 2;
  const Zp = ez === 1 ? z : zm + (z - zm) / ez;
  const bx = b[0] - a[0];
  const by = b[1] - a[1];
  const bz = ez === 1 ? b[2] - a[2] : 0;
  const px = x - a[0];
  const py = y - a[1];
  const pz = Zp - (ez === 1 ? a[2] : zm);
  const t = max(
    0,
    min(1, (px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz || 1)),
  );
  return hypot(px - bx * t, py - by * t, pz - bz * t) - (ra + (rb - ra) * t);
};
const elipse = (x: number, y: number, z: number, c: V, r: V) => {
  const u = hypot((x - c[0]) / r[0], (y - c[1]) / r[1], (z - c[2]) / r[2]);
  return (u - 1) * min(...r);
};

// ---------- Personaje: caminante con capucha ----------
// X = delante, Y = arriba, Z = lado. Medidas en metros.
const S25 = sin((50 * PI) / 180);
const C25 = cos((50 * PI) / 180);
const CAD = 0.96;
const HOM = 1.44;
type Art = { cadera: V[]; rod: V[]; tob: V[]; hom: V[]; codo: V[]; mun: V[] };
const lado = (s: number) => {
  const h: V = [0, HOM, 0.19 * s];
  const c: V = [0, HOM - 0.29 * C25, (0.19 + 0.29 * S25) * s];
  const m: V = [0, HOM - 0.56 * C25, (0.19 + 0.56 * S25) * s];
  return { h, c, m };
};
const LA = lado(1);
const LB = lado(-1);
const REPOSO: Art = {
  cadera: [
    [0, CAD, 0.1],
    [0, CAD, -0.1],
  ],
  rod: [
    [0, 0.52, 0.1],
    [0, 0.52, -0.1],
  ],
  tob: [
    [0, 0.08, 0.1],
    [0, 0.08, -0.1],
  ],
  hom: [LA.h, LB.h],
  codo: [LA.c, LB.c],
  mun: [LA.m, LB.m],
};
type Prim = { h: number; t: V; f: (x: number, y: number, z: number) => number };
const CHAQ: V = [0.085, 0.1, 0.15];
const PANT: V = [0.06, 0.055, 0.06];
const BOTA: V = [0.09, 0.05, 0.03];
const PIEL_T: V = [0.75, 0.48, 0.36];
const BUFANDA: V = [0.62, 0.2, 0.05];
const PRIMS: Prim[] = [
  {
    h: 0,
    t: PANT,
    f: (x, y, z) =>
      capsula(x, y, z, [0, 0.95, 0], [0, 1.02, 0], 0.115, 0.115, 1.4),
  },
  // Faldón de la chaqueta: cilindro achatado con borde recto.
  {
    h: 0,
    t: CHAQ,
    f: (x, y, z) => {
      const r = 0.128 + 0.1 * max(0, 1.02 - y);
      return max(hypot(x, z / 1.38) - r, Math.abs(y - 0.92) - 0.13);
    },
  },
  {
    h: 1,
    t: CHAQ,
    f: (x, y, z) =>
      capsula(x, y, z, [0, 1.0, 0], [0.005, 1.2, 0], 0.122, 0.124, 1.5),
  },
  {
    h: 1,
    t: CHAQ,
    f: (x, y, z) =>
      capsula(x, y, z, [0.01, 1.22, 0], [-0.005, 1.39, 0], 0.128, 0.108, 1.78),
  },
  {
    h: 1,
    t: BUFANDA,
    f: (x, y, z) => elipse(x, y, z, [0.02, 1.5, 0], [0.115, 0.065, 0.12]),
  },
  // Hombros: pertenecen al torso para que no se hundan al subir los brazos.
  ...[1, -1].map(
    (q): Prim => ({
      h: 1,
      t: CHAQ,
      f: (x, y, z) =>
        capsula(
          x,
          y,
          z,
          [0, 1.47, 0.03 * q],
          [0, 1.445, 0.17 * q],
          0.062,
          0.07,
        ),
    }),
  ),
  // Capucha abierta por delante, con la cara en penumbra.
  {
    h: 2,
    t: CHAQ,
    f: (x, y, z) => {
      const fuera = une(
        elipse(x, y, z, [-0.012, 1.685, 0], [0.142, 0.158, 0.125]),
        elipse(x, y, z, [-0.05, 1.6, 0], [0.12, 0.12, 0.118]),
        0.06,
      );
      const hueco = elipse(x, y, z, [0.1, 1.66, 0], [0.13, 0.118, 0.085]);
      return -une(-fuera, hueco, 0.022);
    },
  },
  {
    h: 2,
    t: [0.03, 0.02, 0.018],
    f: (x, y, z) => elipse(x, y, z, [0.018, 1.655, 0], [0.083, 0.11, 0.072]),
  },
  ...[0, 1].flatMap((i): Prim[] => {
    const s = i ? -1 : 1;
    const R = REPOSO;
    const m = R.mun[i];
    const d: V = [0, -C25, S25 * s];
    const q = (l: number, x = 0, z = 0): V => [
      m[0] + x,
      m[1] + d[1] * l,
      m[2] + d[2] * l + z,
    ];
    return [
      {
        h: 3 + i * 2,
        t: CHAQ,
        f: (x, y, z) =>
          capsula(
            x,
            y,
            z,
            [0, HOM - 0.015, 0.165 * s],
            R.codo[i],
            0.076,
            0.056,
          ),
      },
      {
        h: 4 + i * 2,
        t: CHAQ,
        f: (x, y, z) => capsula(x, y, z, R.codo[i], q(-0.02), 0.056, 0.047),
      },
      {
        h: 4 + i * 2,
        t: PIEL_T,
        f: (x, y, z) => capsula(x, y, z, q(0.03), q(0.09), 0.034, 0.034),
      },
      {
        h: 4 + i * 2,
        t: PIEL_T,
        f: (x, y, z) =>
          capsula(x, y, z, q(0.09, 0.008), q(0.155, 0.018), 0.03, 0.019),
      },
      {
        h: 4 + i * 2,
        t: PIEL_T,
        f: (x, y, z) =>
          capsula(x, y, z, q(0.05, 0.03), q(0.1, 0.055), 0.014, 0.011),
      },
      {
        h: 7 + i * 2,
        t: PANT,
        f: (x, y, z) => capsula(x, y, z, R.cadera[i], R.rod[i], 0.098, 0.068),
      },
      {
        h: 8 + i * 2,
        t: PANT,
        f: (x, y, z) =>
          capsula(x, y, z, R.rod[i], [0, 0.2, 0.1 * s], 0.068, 0.058),
      },
      {
        h: 8 + i * 2,
        t: BOTA,
        f: (x, y, z) =>
          capsula(
            x,
            y,
            z,
            [0, 0.25, 0.1 * s],
            [0, 0.09, 0.1 * s],
            0.062,
            0.058,
          ),
      },
      {
        h: 11 + i,
        t: BOTA,
        f: (x, y, z) =>
          capsula(
            x,
            y,
            z,
            [-0.015, 0.05, 0.1 * s],
            [0.15, 0.04, 0.1 * s],
            0.05,
            0.04,
            1.05,
          ),
      },
    ];
  }),
];
const N_HUESOS = 13;

const geoHumano = () => {
  const f = (x: number, y: number, z: number) => {
    let d = 9;
    for (const p of PRIMS) {
      const e = p.f(x, y, z);
      d =
        d > 8
          ? e
          : une(
              d,
              e,
              p.h === 2 || p.t === PIEL_T
                ? 0.016
                : p.h > 2 && p.h < 7
                  ? 0.022
                  : 0.04,
            );
    }
    if (Math.abs(d) > 0.05) return d;
    // Arrugas de la ropa.
    const c = y < 1.5 && y > 0.25 ? 0.007 : 0.002;
    return (
      d + (fbm(x * 9 + 7, y * 11, z * 9 + 3, 3, 4096, true) - 0.6) * c * 1.9
    );
  };
  const g = mallaSDF(f, [-0.24, -0.03, -0.8], [0.28, 1.9, 0.8], 0.0115);
  const p = g.attributes.position.array;
  const n = p.length / 3;
  const peso = new Float32Array(n * 4);
  const hueso = new Uint8Array(n * 4);
  const tinte = new Float32Array(n * 3);
  const w = new Float64Array(N_HUESOS);
  for (let i = 0; i < n; i++) {
    const [x, y, z] = [p[i * 3], p[i * 3 + 1], p[i * 3 + 2]];
    w.fill(9);
    const ti = [0, 0, 0];
    let st = 0;
    PRIMS.forEach((q) => {
      const d = q.f(x, y, z);
      if (d < w[q.h]) w[q.h] = d;
      const k = exp(-max(d, -0.02) / 0.0035);
      st += k;
      q.t.forEach((c, j) => (ti[j] += c * k));
    });
    tinte.set(
      ti.map((c) => c / (st || 1)),
      i * 3,
    );
    // Una pierna no arrastra la piel de la otra.
    for (const h of z > 0 ? [9, 10, 12] : [7, 8, 11]) w[h] = 9;
    const o = [...w.keys()].sort((a, b) => w[a] - w[b]).slice(0, 4);
    const v = o.map((h) => exp(-(w[h] - w[o[0]]) / 0.016));
    const s = v.reduce((a, b) => a + b, 0);
    o.forEach((h, j) => {
      hueso[i * 4 + j] = h;
      peso[i * 4 + j] = v[j] / s;
    });
  }
  g.setAttribute("tinte", new THREE.BufferAttribute(tinte, 3));
  return { g, peso, hueso };
};
let cacheHumano: ReturnType<typeof geoHumano> | null = null;

export type Pose3 = {
  torso: number;
  cabeza: number;
  brazoA: number;
  antebrazoA: number;
  brazoB: number;
  antebrazoB: number;
  musloA: number;
  piernaA: number;
  musloB: number;
  piernaB: number;
  // Giro del plano de brazos y piernas: 0 = de perfil, 90 = de frente.
  giro?: number;
  giroP?: number;
  // Separación lateral de los codos y levantamiento de talones.
  abre?: number;
  pieA?: number;
  pieB?: number;
  // Altura fija de la cadera (al correr); si falta, pisa el pie más bajo.
  alza?: number;
};
export const mezcla3 = (a: Pose3, b: Pose3, t: number): Pose3 => {
  const o: Record<string, number> = {};
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)]))
    o[k] =
      (a[k as keyof Pose3] ?? 0) * (1 - t) + (b[k as keyof Pose3] ?? 0) * t;
  return o as unknown as Pose3;
};

const v3 = (a: V) => new THREE.Vector3(...a);
const EJEZ = new THREE.Vector3(0, 0, 1);
const RAD = PI / 180;

// Personaje con esqueleto: la piel se deforma vértice a vértice.
export class Humano {
  geo: THREE.BufferGeometry;
  pecho = new THREE.Vector3();
  manos = [new THREE.Vector3(), new THREE.Vector3()];
  private base: ReturnType<typeof geoHumano>;
  private M = new Float32Array(N_HUESOS * 12);

  constructor() {
    cacheHumano ??= geoHumano();
    this.base = cacheHumano;
    const b = this.base.g;
    const g = new THREE.BufferGeometry();
    g.setIndex(b.index);
    g.setAttribute("reposo", b.attributes.position);
    g.setAttribute("tinte", b.attributes.tinte);
    for (const k of ["position", "previa", "normal"]) {
      const a = new THREE.BufferAttribute(
        new Float32Array(b.attributes.position.array),
        3,
      );
      a.setUsage(THREE.DynamicDrawUsage);
      g.setAttribute(k, a);
    }
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e6);
    this.geo = g;
  }

  guardarPrevia() {
    const a = this.geo.attributes.previa as THREE.BufferAttribute;
    a.array.set(this.geo.attributes.position.array);
    a.needsUpdate = true;
  }

  poner(q: Pose3) {
    const dir = (a: number, g: number, ab: number, s: number) =>
      new THREE.Vector3(
        sin(a * RAD) * cos(g * RAD),
        -cos(a * RAD),
        sin(a * RAD) * sin(g * RAD) + s * ab,
      ).normalize();
    const R = REPOSO;
    const mats: THREE.Matrix4[] = [];
    const hueso = (
      i: number,
      o: THREE.Vector3,
      r: V,
      rot: THREE.Quaternion,
    ) => {
      mats[i] = new THREE.Matrix4()
        .makeTranslation(o)
        .multiply(new THREE.Matrix4().makeRotationFromQuaternion(rot))
        .multiply(new THREE.Matrix4().makeTranslation(-r[0], -r[1], -r[2]));
      return mats[i];
    };
    const rz = (g: number) =>
      new THREE.Quaternion().setFromAxisAngle(EJEZ, g * RAD);
    const cad = v3([0, CAD, 0]);
    hueso(0, cad, [0, CAD, 0], rz(-q.torso * 0.35));
    const tor = hueso(1, cad, [0, CAD, 0], rz(-q.torso));
    const cuello = v3([0, 1.5, 0]).applyMatrix4(tor);
    hueso(2, cuello, [0, 1.5, 0], rz(-q.cabeza));
    let suelo = 9;
    [0, 1].forEach((i) => {
      const s = i ? -1 : 1;
      const rb = new THREE.Vector3(0, -C25, S25 * s);
      const ab = (q.abre ?? 0.16) * cos((q.giro ?? 0) * RAD);
      const d1 = dir(i ? q.brazoB : q.brazoA, q.giro ?? 0, ab, s);
      const d2 = dir(
        i ? q.antebrazoB : q.antebrazoA,
        q.giro ?? 0,
        ab * 0.35,
        s,
      );
      const h = v3(R.hom[i]).applyMatrix4(tor);
      const c = h.clone().addScaledVector(d1, 0.29);
      hueso(
        3 + i * 2,
        h,
        R.hom[i],
        new THREE.Quaternion().setFromUnitVectors(rb, d1),
      );
      hueso(
        4 + i * 2,
        c,
        R.codo[i],
        new THREE.Quaternion().setFromUnitVectors(rb, d2),
      );
      this.manos[i].copy(c).addScaledVector(d2, 0.38);
      const ab2 = new THREE.Vector3(0, -1, 0);
      const e1 = dir(i ? q.musloB : q.musloA, q.giroP ?? 0, 0.02, s);
      const e2 = dir(i ? q.piernaB : q.piernaA, q.giroP ?? 0, 0.01, s);
      const ca = v3(R.cadera[i]);
      const ro = ca.clone().addScaledVector(e1, 0.44);
      const to = ro.clone().addScaledVector(e2, 0.44);
      hueso(
        7 + i * 2,
        ca,
        R.cadera[i],
        new THREE.Quaternion().setFromUnitVectors(ab2, e1),
      );
      hueso(
        8 + i * 2,
        ro,
        R.rod[i],
        new THREE.Quaternion().setFromUnitVectors(ab2, e2),
      );
      const pie =
        (i ? q.piernaB : q.piernaA) * cos((q.giroP ?? 0) * RAD) +
        ((i ? q.pieB : q.pieA) ?? 0);
      const rp = new THREE.Quaternion()
        .setFromAxisAngle(new THREE.Vector3(0, 1, 0), -s * 0.16)
        .multiply(rz(max(-178, min(pie, 40)) * 0.94));
      hueso(11 + i, to, R.tob[i], rp);
      const punta = new THREE.Vector3(0.17, -0.045, 0)
        .applyQuaternion(rp)
        .add(to);
      suelo = min(suelo, to.y - 0.075, punta.y - 0.035, ro.y - 0.075);
    });
    if (q.alza) suelo = CAD - q.alza;
    const M = this.M;
    mats.forEach((m, i) => {
      const e = m.elements;
      for (let c = 0; c < 4; c++)
        for (let r = 0; r < 3; r++) M[i * 12 + c * 3 + r] = e[c * 4 + r];
      M[i * 12 + 10] -= suelo;
    });
    this.pecho.set(0.13, 1.3, 0.0).applyMatrix4(tor);
    this.pecho.y -= suelo;
    this.manos.forEach((m) => (m.y -= suelo));
    const { g, peso, hueso: H } = this.base;
    const P = g.attributes.position.array;
    const N = g.attributes.normal.array;
    const o = this.geo.attributes.position as THREE.BufferAttribute;
    const on = this.geo.attributes.normal as THREE.BufferAttribute;
    const oa = o.array;
    const na = on.array;
    const T = new Float32Array(12);
    for (let i = 0, n = P.length / 3; i < n; i++) {
      T.fill(0);
      for (let j = 0; j < 4; j++) {
        const w = peso[i * 4 + j];
        if (w < 0.004) continue;
        const k = H[i * 4 + j] * 12;
        for (let c = 0; c < 12; c++) T[c] += w * M[k + c];
      }
      const a = i * 3;
      const [x, y, z, u, v, w] = [
        P[a],
        P[a + 1],
        P[a + 2],
        N[a],
        N[a + 1],
        N[a + 2],
      ];
      for (let r = 0; r < 3; r++) {
        oa[a + r] = T[r] * x + T[3 + r] * y + T[6 + r] * z + T[9 + r];
        na[a + r] = T[r] * u + T[3 + r] * v + T[6 + r] * w;
      }
    }
    o.needsUpdate = true;
    on.needsUpdate = true;
  }
}

// ---------- Mundo ----------
export const terreno = (
  altura: (x: number, z: number) => number,
  ancho: number,
  fondo: number,
  n: number,
  cx = 0,
  cz = 0,
) => {
  const g = new THREE.PlaneGeometry(
    ancho,
    fondo,
    n,
    Math.round((n * fondo) / ancho),
  );
  g.rotateX(-PI / 2);
  g.translate(cx, 0, cz);
  const p = g.attributes.position;
  const no = g.attributes.normal;
  const e = (ancho / n) * 0.7;
  for (let i = 0; i < p.count; i++) {
    const [x, z] = [p.getX(i), p.getZ(i)];
    p.setY(i, altura(x, z));
    const v = new THREE.Vector3(
      altura(x - e, z) - altura(x + e, z),
      2 * e,
      altura(x, z - e) - altura(x, z + e),
    ).normalize();
    no.setXYZ(i, v.x, v.y, v.z);
  }
  g.deleteAttribute("uv");
  return g;
};

export const sierra =
  (alto: number, esc: number, sem: number) => (x: number, z: number) => {
    const r = fbm(x * esc + sem, z * esc + sem * 1.7, 0, 6, 4096, true);
    return alto * max(0, r - 0.35) ** 1.5 * 2.2;
  };

export const roca = (r: number, sem: number, det = 20, abrupta = 0.28) => {
  let g: THREE.BufferGeometry = new THREE.IcosahedronGeometry(1, det);
  g.deleteAttribute("uv");
  g.deleteAttribute("normal");
  g = mergeVertices(g, 1e-4);
  const R = azar(sem);
  // Cortes planos al azar: da facetas de piedra partida.
  const planos = new Array(14).fill(0).map(() => {
    const u = new THREE.Vector3(R() - 0.5, R() - 0.5, R() - 0.5).normalize();
    return [u, 0.74 + R() * 0.2] as const;
  });
  const p = g.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    let d = 1;
    for (const [u, k] of planos) {
      const c = v.dot(u);
      if (c > 0) d = min(d, k / c);
    }
    d *= 1 + (fbm(v.x * 2 + sem, v.y * 2, v.z * 2, 5) - 0.5) * abrupta;
    p.setXYZ(i, v.x * d * r, v.y * d * r, v.z * d * r);
  }
  g.computeVertexNormals();
  return g;
};

// Bloque de piedra con aristas gastadas.
export const bloque = (x: number, y: number, z: number, sem = 1, det = 10) => {
  let g: THREE.BufferGeometry = new THREE.BoxGeometry(
    x,
    y,
    z,
    det,
    max(2, Math.round(det / 3)),
    det,
  );
  g.deleteAttribute("uv");
  g.deleteAttribute("normal");
  g = mergeVertices(g, 1e-4);
  const p = g.attributes.position;
  const b = min(x, y, z) * 0.16;
  for (let i = 0; i < p.count; i++) {
    const q = [p.getX(i), p.getY(i), p.getZ(i)];
    const m = [x, y, z].map((l) => l / 2 - b);
    const c = q.map((a, k) => max(-m[k], min(m[k], a)));
    const d = q.map((a, k) => a - c[k]);
    const l = hypot(...d) || 1;
    const t = l > b ? b / l : 1;
    const r = 1 + (fbm(q[0] * 5 + sem, q[1] * 5, q[2] * 5, 3) - 0.5) * 0.05;
    p.setXYZ(
      i,
      (c[0] + d[0] * t) * r,
      (c[1] + d[1] * t) * r,
      (c[2] + d[2] * t) * r,
    );
  }
  g.computeVertexNormals();
  return g;
};

// Tubo de grosor variable a lo largo de unos puntos.
export const tubo = (
  pts: THREE.Vector3[],
  radio: (t: number) => number,
  lados = 8,
) => {
  const n = pts.length;
  const pos: number[] = [];
  const nor: number[] = [];
  const ind: number[] = [];
  let u = new THREE.Vector3(0.3, 0.1, 0.95).normalize();
  for (let i = 0; i < n; i++) {
    const t = pts[min(i + 1, n - 1)]
      .clone()
      .sub(pts[max(i - 1, 0)])
      .normalize();
    u = u.clone().addScaledVector(t, -u.dot(t)).normalize();
    const v = t.clone().cross(u);
    const r = radio(i / (n - 1));
    for (let j = 0; j <= lados; j++) {
      const a = (j / lados) * PI * 2;
      const d = u.clone().multiplyScalar(cos(a)).addScaledVector(v, sin(a));
      nor.push(d.x, d.y, d.z);
      pos.push(pts[i].x + d.x * r, pts[i].y + d.y * r, pts[i].z + d.z * r);
      if (i < n - 1 && j < lados) {
        const q = i * (lados + 1) + j;
        ind.push(q, q + 1, q + lados + 1, q + 1, q + lados + 2, q + lados + 1);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  g.setIndex(ind);
  return g;
};

export const hoja = (l: number, a: number, curva = 0.25, n = 8) => {
  const pos: number[] = [];
  const ind: number[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const w = a * sin(PI * min(1, t * 0.96 + 0.03)) ** 0.8 * (1 - t * 0.35);
    const y = curva * l * sin(t * PI * 0.8);
    for (const s of [-1, 0, 1])
      pos.push(t * l, y + Math.abs(s) * w * 0.3, s * w);
    if (i < n)
      for (const s of [0, 1]) {
        const q = i * 3 + s;
        ind.push(q, q + 1, q + 3, q + 1, q + 4, q + 3);
      }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(ind);
  g.computeVertexNormals();
  return g;
};

// Árbol recursivo: devuelve la madera y los puntos donde nacen las hojas.
export const arbol = (sem: number, alto = 5) => {
  const R = azar(sem);
  const partes: THREE.BufferGeometry[] = [];
  const puntas: [THREE.Vector3, THREE.Vector3][] = [];
  const rama = (
    o: THREE.Vector3,
    d: THREE.Vector3,
    l: number,
    r: number,
    k: number,
  ) => {
    const pts = [o.clone()];
    const dd = d.clone();
    const n = k > 3 ? 7 : 4;
    for (let i = 0; i < n; i++) {
      dd.add(
        new THREE.Vector3(
          R() - 0.5,
          (R() - 0.35) * 0.7,
          R() - 0.5,
        ).multiplyScalar(k > 4 ? 0.2 : 0.42),
      ).normalize();
      pts.push(pts[i].clone().addScaledVector(dd, l / n));
      if (k <= 2) puntas.push([pts[i + 1].clone(), dd.clone()]);
    }
    partes.push(
      tubo(
        pts,
        (t) => r * (1 - 0.45 * t) * (k > 5 ? 1 + 0.9 * (1 - t) ** 7 : 1),
        k > 3 ? 10 : 5,
      ),
    );
    if (k === 0) return;
    const hijos = k > 4 ? 4 : 3;
    const gi = R() * 6;
    for (let i = 0; i < hijos; i++) {
      const a = gi + (i / hijos) * PI * 2 + R() * 0.8;
      const ab = 0.55 + R() * 0.35;
      const e = new THREE.Vector3(cos(a), 0, sin(a));
      const h = dd.clone().multiplyScalar(cos(ab)).addScaledVector(e, sin(ab));
      h.y += 0.12;
      rama(
        pts[n - (i % 2)],
        h.normalize(),
        l * (0.7 + R() * 0.16),
        r * 0.56,
        k - 1,
      );
    }
  };
  rama(
    new THREE.Vector3(),
    new THREE.Vector3(0.05, 1, 0),
    alto * 0.34,
    alto * 0.055,
    6,
  );
  return { madera: mergeGeometries(partes)!, puntas };
};

// Manos en cuenco, unidas, modeladas con cápsulas.
export const manos = () => {
  const P: [V, V, number, number][] = [];
  const caja: [number, number, number][] = [];
  const dedo = (o: V, az: number, ls: number[], sub: number[], r: number) => {
    let a = o;
    ls.forEach((l, i) => {
      const e = sub[i] * RAD;
      const b: V = [
        a[0] + l * cos(e) * cos(az),
        a[1] + l * sin(e),
        a[2] + l * cos(e) * sin(az),
      ];
      P.push([a, b, r * (1 - i * 0.1), r * (0.9 - i * 0.1)]);
      a = b;
    });
  };
  // Palma derecha (X positivo); la otra es su espejo.
  P.push([[0.03, 0.0, -0.05], [0.075, 0.035, 0.035], 0.03, 0.03]);
  P.push([[0.05, 0.0, -0.07], [0.1, 0.05, 0.01], 0.03, 0.026]);
  P.push([[0.02, -0.008, -0.01], [0.05, 0.005, 0.045], 0.028, 0.025]);
  P.push([[0.045, -0.02, -0.1], [0.06, -0.2, -0.17], 0.034, 0.033]);
  [0, 1, 2, 3].forEach((i) =>
    dedo(
      [0.03 + i * 0.027, 0.005 + i * 0.016, 0.045 - i * 0.014],
      1.25 - i * 0.2,
      [0.05 - i * 0.004, 0.034, 0.026],
      [22 + i * 7, 58 + i * 5, 84 + i * 3],
      0.0135 - i * 0.0009,
    ),
  );
  dedo(
    [0.085, 0.035, -0.055],
    0.5,
    [0.045, 0.036, 0.026],
    [42, 66, 82],
    0.0165,
  );
  void caja;
  const f = (x: number, y: number, z: number) => {
    const X = Math.abs(x);
    let d = 9;
    P.forEach(([a, b, ra, rb], i) => {
      const e = capsula(X, y, z, a, b, ra, rb);
      d = d > 8 ? e : une(d, e, i < 4 ? 0.035 : 0.011);
    });
    return d;
  };
  return mallaSDF(f, [-0.2, -0.26, -0.24], [0.2, 0.2, 0.17], 0.0042);
};
export { sqrt };
