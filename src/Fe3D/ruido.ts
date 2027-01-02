import * as THREE from "three";

// Azar con semilla: mismo resultado en cada fotograma y en cada pestaña.
export const azar = (semilla: number) => {
  let a = semilla >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const hash = (x: number, y: number, z: number) => {
  let h =
    (Math.imul(x, 374761393) ^
      Math.imul(y, 668265263) ^
      Math.imul(z, 2147483647 - 1274126177)) |
    0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
const mod = (a: number, n: number) => ((a % n) + n) % n;
const suave = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);

// Ruido de valor 3D de 0 a 1. Con `per` se repite cada `per` celdas.
export const ruido = (x: number, y: number, z = 0, per = 4096) => {
  const X = Math.floor(x);
  const Y = Math.floor(y);
  const Z = Math.floor(z);
  const u = suave(x - X);
  const v = suave(y - Y);
  const w = suave(z - Z);
  const h = (i: number, j: number, k: number) =>
    hash(mod(X + i, per), mod(Y + j, per), mod(Z + k, per));
  const m = (a: number, b: number, t: number) => a + (b - a) * t;
  const cara = (k: number) =>
    m(m(h(0, 0, k), h(1, 0, k), u), m(h(0, 1, k), h(1, 1, k), u), v);
  return w === 0 ? cara(0) : m(cara(0), cara(1), w);
};

export const fbm = (
  x: number,
  y: number,
  z = 0,
  octavas = 4,
  per = 4096,
  cresta = false,
) => {
  let s = 0;
  let a = 0.5;
  let t = 0;
  let p = per;
  for (let i = 0; i < octavas; i++) {
    const n = ruido(x + i * 0, y, z, p);
    s += a * (cresta ? 1 - Math.abs(2 * n - 1) : n);
    t += a;
    a *= 0.5;
    x *= 2;
    y *= 2;
    z *= 2;
    p *= 2;
  }
  return s / t;
};

// Distancias a los dos puntos más cercanos de una rejilla (celdas).
const celdas = (x: number, y: number, z: number, per: number, tres = false) => {
  const X = Math.floor(x);
  const Y = Math.floor(y);
  const Z = Math.floor(z);
  let a = 9;
  let b = 9;
  for (let k = tres ? -1 : 0; k <= (tres ? 1 : 0); k++)
    for (let j = -1; j <= 1; j++)
      for (let i = -1; i <= 1; i++) {
        const cx = mod(X + i, per);
        const cy = mod(Y + j, per);
        const cz = mod(Z + k, per);
        const dx = X + i + hash(cx, cy, cz + 71) - x;
        const dy = Y + j + hash(cx + 37, cy, cz) - y;
        const dz = tres ? Z + k + hash(cx, cy + 53, cz) - z : 0;
        const d = dx * dx + dy * dy + dz * dz;
        if (d < a) {
          b = a;
          a = d;
        } else if (d < b) b = d;
      }
  return [Math.sqrt(a), Math.sqrt(b)] as const;
};

const lim = (x: number) => Math.max(0, Math.min(1, x));
const esc = (a: number, b: number, x: number) => {
  const t = lim((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
type C = [number, number, number];
const mez = (a: C, b: C, t: number): C => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];

// Cada capa define altura, color (lineal) y rugosidad en una baldosa de 0 a 1.
type Capa = {
  h: (u: number, v: number) => number;
  c: (h: number, u: number, v: number) => C;
  r: (h: number) => number;
  relieve: number;
};
export const ROCA = 0;
export const TIERRA = 1;
export const CORTEZA = 2;
export const TELA = 3;
export const MADERA = 4;
export const PIEDRA = 5;
export const PRADO = 6;
export const PIEL = 7;
const CAPAS: Capa[] = [
  {
    h: (u, v) => {
      const [a, b] = celdas(
        u * 5 + fbm(u * 8, v * 8, 0, 3, 8) * 0.9,
        v * 5,
        1,
        5,
      );
      const g = esc(0, 0.09, b - a);
      return lim(
        (0.25 + 0.55 * fbm(u * 6, v * 6, 0, 6, 6, true)) * (0.5 + 0.5 * g) +
          0.12 * ruido(u * 90, v * 90, 0, 90),
      );
    },
    c: (h, u, v) =>
      mez(
        mez([0.1, 0.095, 0.095], [0.36, 0.33, 0.3], h * 1.15),
        [0.3, 0.21, 0.13],
        0.45 * esc(0.5, 0.75, fbm(u * 3, v * 3, 5, 4, 3)),
      ),
    r: (h) => 0.92 - 0.25 * h,
    relieve: 7,
  },
  {
    h: (u, v) => {
      const [a] = celdas(u * 22, v * 22, 3, 22);
      const [b] = celdas(u * 9, v * 9, 8, 9);
      return lim(
        0.45 * fbm(u * 8, v * 8, 2, 6, 8) +
          0.3 * (1 - esc(0.1, 0.42, a)) +
          0.35 * (1 - esc(0.05, 0.3, b)),
      );
    },
    c: (h, u, v) =>
      mez(
        [0.05, 0.032, 0.021],
        mez([0.21, 0.14, 0.09], [0.3, 0.25, 0.2], ruido(u * 22, v * 22, 9, 22)),
        h * 1.1,
      ),
    r: (h) => 0.95 - 0.2 * h,
    relieve: 6,
  },
  {
    h: (u, v) =>
      lim(
        fbm(u * 14 + fbm(u * 4, v * 4, 0, 3, 4) * 2, v * 3, 4, 5, 1024, true) **
          1.6 *
          1.1,
      ),
    c: (h) => mez([0.035, 0.022, 0.015], [0.25, 0.17, 0.11], h),
    r: () => 0.9,
    relieve: 8,
  },
  {
    h: (u, v) => {
      const a = Math.sin(u * Math.PI * 2 * 64);
      const b = Math.sin(v * Math.PI * 2 * 64);
      return lim(
        0.3 + 0.035 * Math.max(a, b) + 0.5 * fbm(u * 4, v * 4, 1, 5, 4),
      );
    },
    c: (h) => mez([0.55, 0.55, 0.55], [1, 1, 1], h),
    r: () => 0.86,
    relieve: 3,
  },
  {
    h: (u, v) => {
      const o = ruido(u * 2, v * 6, 0, 1024) * 3;
      return lim(
        0.35 +
          0.3 * Math.sin((v * 12 + o) * Math.PI * 2) * 0.5 +
          0.35 * fbm(u * 4, v * 60, 0, 3, 1024),
      );
    },
    c: (h) => mez([0.1, 0.052, 0.025], [0.42, 0.25, 0.13], h * 1.2),
    r: (h) => 0.75 - 0.2 * h,
    relieve: 3,
  },
  {
    h: (u, v) =>
      lim(
        0.55 * fbm(u * 5, v * 5, 7, 6, 5) +
          0.35 *
            (1 - 0.9 * (1 - esc(0.02, 0.2, celdas(u * 14, v * 14, 2, 14)[0]))),
      ),
    c: (h, u, v) =>
      mez(
        mez([0.2, 0.185, 0.17], [0.58, 0.54, 0.48], h * 1.1),
        [0.34, 0.27, 0.2],
        0.5 * esc(0.45, 0.8, fbm(u * 4, v * 4, 3, 4, 4)),
      ),
    r: (h) => 0.85 - 0.3 * h,
    relieve: 4,
  },
  {
    h: (u, v) =>
      lim(
        fbm(u * 24, v * 24, 6, 4, 24) * 0.8 + 0.3 * fbm(u * 3, v * 3, 0, 3, 3),
      ),
    c: (h, u, v) =>
      mez(
        mez([0.02, 0.035, 0.01], [0.13, 0.19, 0.045], h),
        [0.24, 0.2, 0.08],
        0.6 * esc(0.45, 0.7, fbm(u * 5, v * 5, 4, 4, 5)),
      ),
    r: () => 0.9,
    relieve: 6,
  },
  {
    h: (u, v) =>
      lim(
        0.5 +
          0.35 * (celdas(u * 40, v * 40, 0, 40)[0] - 0.4) +
          0.3 * (fbm(u * 7, v * 7, 0, 3, 7) - 0.5),
      ),
    c: (h) => mez([0.3, 0.13, 0.08], [0.5, 0.27, 0.17], h),
    r: () => 0.5,
    relieve: 2,
  },
];

// Texturas PBR: A = color + altura · B = normal XY + rugosidad + oclusión.
export const texturasPBR = (N = 512) => {
  const n = CAPAS.length;
  const A = new Uint8Array(N * N * 4 * n);
  const B = new Uint8Array(N * N * 4 * n);
  const H = new Float32Array(N * N);
  CAPAS.forEach((capa, k) => {
    for (let y = 0; y < N; y++)
      for (let x = 0; x < N; x++) H[y * N + x] = capa.h(x / N, y / N);
    const g = (x: number, y: number) => H[mod(y, N) * N + mod(x, N)];
    for (let y = 0; y < N; y++)
      for (let x = 0; x < N; x++) {
        const i = (k * N * N + y * N + x) * 4;
        const h = g(x, y);
        const c = capa.c(h, x / N, y / N);
        for (let j = 0; j < 3; j++) A[i + j] = Math.sqrt(lim(c[j])) * 255;
        A[i + 3] = h * 255;
        const dx = (g(x - 1, y) - g(x + 1, y)) * capa.relieve;
        const dy = (g(x, y - 1) - g(x, y + 1)) * capa.relieve;
        const l = Math.hypot(dx, dy, 1);
        const media =
          (g(x - 5, y) + g(x + 5, y) + g(x, y - 5) + g(x, y + 5)) / 4;
        B[i] = (dx / l) * 127 + 128;
        B[i + 1] = (dy / l) * 127 + 128;
        B[i + 2] = capa.r(h) * 255;
        B[i + 3] = lim(1 - (media - h) * 2.4) * 255;
      }
  });
  const crear = (d: Uint8Array) => {
    const t = new THREE.DataArrayTexture(d, N, N, n);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.magFilter = THREE.LinearFilter;
    t.generateMipmaps = true;
    t.needsUpdate = true;
    return t;
  };
  return [crear(A), crear(B)] as const;
};

// Volumen de ruido para niebla, nubes y fuego. R = forma, G = detalle.
export const volumenRuido = (N = 64) => {
  const d = new Uint8Array(N * N * N * 2);
  let i = 0;
  for (let z = 0; z < N; z++)
    for (let y = 0; y < N; y++)
      for (let x = 0; x < N; x++) {
        const [u, v, w] = [x / N, y / N, z / N];
        const w1 = 1 - celdas(u * 4, v * 4, w * 4, 4, true)[0];
        const w2 = 1 - celdas(u * 9, v * 9, w * 9, 9, true)[0];
        const p = fbm(u * 4, v * 4, w * 4, 4, 4);
        d[i++] = lim(p * 0.62 + w1 * 0.42 + w2 * 0.12 - 0.08) * 255;
        d[i++] = lim(w2 * 0.6 + 0.4 * ruido(u * 16, v * 16, w * 16, 16)) * 255;
      }
  const t = new THREE.Data3DTexture(d, N, N, N);
  t.format = THREE.RGFormat;
  t.minFilter = t.magFilter = THREE.LinearFilter;
  t.wrapS = t.wrapT = t.wrapR = THREE.RepeatWrapping;
  t.needsUpdate = true;
  return t;
};
