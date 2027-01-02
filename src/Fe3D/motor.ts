import * as THREE from "three";
import type { Humano } from "./geometria";
import * as G from "./glsl";
import { ROCA, texturasPBR, volumenRuido } from "./ruido";

type V = [number, number, number];
type Luz = {
  p: V | THREE.Vector3;
  c: V;
  i: number;
  dir?: V;
  cono?: number;
  radio?: number;
};
// Todo lo que define el aspecto de un plano; cada escena cambia lo que necesita.
export type Ambiente = {
  cam: V;
  mira: V;
  fov: number;
  ladeo: number;
  sol: V;
  solI: number;
  solC: V;
  cieloI: number;
  ray: number;
  mie: number;
  zenit: V;
  horiz: V;
  sueloC: V;
  estrellas: number;
  disco: number;
  discoR: number;
  amb: number;
  aereo: number;
  niebla: {
    d: number;
    y: number;
    h: number;
    r: number;
    e: number;
    v: number;
    lejos: number;
    sol: number;
    c: V;
  };
  nubes: {
    y0: number;
    y1: number;
    cob: number;
    den: number;
    e: number;
    v: number;
    lejos: number;
    c: V;
    hueco: [number, number, number];
  };
  luces: Luz[];
  llama: { p: V; t: number; f: number; viento: number; i: number };
  sombra: { c: V; r: number };
  foco: number;
  apert: number;
  expo: number;
  bloom: number;
  sat: number;
  tono: V;
  flash: number;
  negro: number;
  agua: number | null;
};
const inicial = (): Ambiente => ({
  cam: [0, 1.5, 5],
  mira: [0, 1, 0],
  fov: 38,
  ladeo: 0,
  sol: [0.4, 0.3, -0.8],
  solI: 3,
  solC: [1, 1, 1],
  cieloI: 20,
  ray: 1,
  mie: 1,
  zenit: [0, 0, 0],
  horiz: [0, 0, 0],
  sueloC: [0.2, 0.18, 0.16],
  estrellas: 0,
  disco: 0,
  discoR: 0.03,
  amb: 1,
  aereo: 0.002,
  niebla: {
    d: 0.02,
    y: 0,
    h: 0.3,
    r: 0.6,
    e: 0.06,
    v: 0.02,
    lejos: 60,
    sol: 1,
    c: [1, 1, 1],
  },
  nubes: {
    y0: 60,
    y1: 100,
    cob: 0,
    den: 0.08,
    e: 0.006,
    v: 0.01,
    lejos: 900,
    c: [1, 1, 1],
    hueco: [0, 0, 0],
  },
  luces: [],
  llama: { p: [0, 0, 0], t: 0, f: 1, viento: 0, i: 6 },
  sombra: { c: [0, 1, 0], r: 6 },
  foco: 5,
  apert: 0,
  expo: 1,
  bloom: 0.09,
  sat: 1.06,
  tono: [1, 1, 1],
  flash: 0,
  negro: 1,
  agua: null,
});
export type Toma = { mover: (f: number, a: Ambiente) => void };
export type Mat = {
  capa?: number;
  capa2?: number;
  esc?: number;
  tinte?: V;
  rug?: number;
  metal?: number;
  trans?: number;
  relieve?: number;
  emi?: V;
  borde?: number;
  viento?: number;
  nace?: boolean;
  agua?: boolean;
  color?: boolean;
  humano?: boolean;
  dosCaras?: boolean;
  sinSombra?: boolean;
  soloFrente?: boolean;
};
export type Cosa = THREE.Mesh & { u: Record<string, THREE.IUniform> };
type Parts = {
  n: number;
  modo?: 0 | 1 | 2;
  tam: number;
  cen: V;
  caja: V;
  vel?: V;
  turb?: number;
  color: V;
  des?: V;
  recta?: boolean;
};

const R3 = (v: V | THREE.Vector3) =>
  Array.isArray(v) ? new THREE.Vector3(...v) : v;

// Atenuación de la luz directa por la atmósfera según la altura del sol.
const transmision = (e: number, ray: number, mie: number): V => {
  const g = Math.max(
    0,
    (Math.asin(Math.max(-0.02, Math.min(1, e))) * 180) / Math.PI,
  );
  const m = 1 / (Math.sin((g * Math.PI) / 180) + 0.15 * (g + 3.885) ** -1.253);
  return [0.046, 0.108, 0.265].map((t) =>
    Math.exp(-(t * ray + 0.0053 * mie) * m),
  ) as V;
};

export class Motor {
  r: THREE.WebGLRenderer;
  escena = new THREE.Scene();
  cam = new THREE.PerspectiveCamera(38, 9 / 16, 0.05, 6000);
  w: number;
  h: number;
  private u: Record<string, THREE.IUniform> = {};
  private camS = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private quad: THREE.Mesh;
  private escQ = new THREE.Scene();
  private camQ = new THREE.Camera();
  private mats = new Map<string, THREE.ShaderMaterial>();
  private rt: Record<string, THREE.WebGLRenderTarget> = {};
  private partes: THREE.Mesh[] = [];
  private escP = new THREE.Scene();
  humanos: Humano[] = [];

  constructor(canvas: HTMLCanvasElement, w: number, h: number) {
    this.w = w;
    this.h = h;
    this.r = new THREE.WebGLRenderer({
      canvas,
      antialias: false,
      preserveDrawingBuffer: true,
    });
    this.r.setSize(w, h, false);
    this.r.autoClear = false;
    this.r.toneMapping = THREE.NoToneMapping;
    this.r.outputColorSpace = THREE.LinearSRGBColorSpace;
    const [A, B] = texturasPBR();
    const v = <T>(value: T) => ({ value });
    const hf = THREE.HalfFloatType;
    const rt = (a: number, b: number, o: THREE.RenderTargetOptions = {}) =>
      new THREE.WebGLRenderTarget(
        Math.max(1, Math.round(a)),
        Math.max(1, Math.round(b)),
        {
          type: hf,
          depthBuffer: false,
          minFilter: THREE.LinearFilter,
          magFilter: THREE.LinearFilter,
          ...o,
        },
      );
    const T = this.rt;
    T.g = rt(w, h, { count: 2, samples: 4, depthBuffer: true });
    T.g.textures[1].minFilter = T.g.textures[1].magFilter = THREE.NearestFilter;
    T.s = rt(1536, 1536, {
      type: THREE.FloatType,
      format: THREE.RedFormat,
      depthBuffer: true,
      minFilter: THREE.NearestFilter,
      magFilter: THREE.NearestFilter,
    });
    T.c = rt(256, 128, {
      minFilter: THREE.LinearMipmapLinearFilter,
      generateMipmaps: true,
      wrapS: THREE.RepeatWrapping,
    });
    T.v = rt(w / 2.6, h / 2.6);
    T.a = rt(w, h);
    T.b = rt(w, h);
    T.t = rt(w / 20, h / 20);
    T.r = rt(w / 2, h / 2, { count: 2, depthBuffer: true });
    for (let i = 1; i < 7; i++) {
      T[`d${i}`] = rt(w / 2 ** i, h / 2 ** i);
      T[`u${i}`] = rt(w / 2 ** i, h / 2 ** i);
    }
    const m4 = () => new THREE.Matrix4();
    const V3 = () => new THREE.Vector3();
    const V4 = () => new THREE.Vector4();
    this.u = {
      uTexA: v(A),
      uTexB: v(B),
      uVol: v(volumenRuido()),
      uCielo: v(T.c.texture),
      uSombra: v(T.s.texture),
      uReflejo: v(T.r.textures[0]),
      uG0: v(T.g.textures[0]),
      uG1: v(T.g.textures[1]),
      uV: v(T.v.texture),
      uVelT: v(T.t.texture),
      uVP: v(m4()),
      uPrevVP: v(m4()),
      uInvVP: v(m4()),
      uSombraM: v(m4()),
      uSombraP: v(V4()),
      uCam: v(V3()),
      uSolDir: v(V3()),
      uSolC: v(V3()),
      uSolE: v(V3()),
      uZenit: v(V3()),
      uHoriz: v(V3()),
      uSueloC: v(V3()),
      uRay: v(1),
      uMie: v(1),
      uT: v(0),
      uTP: v(0),
      uFr: v(0),
      uAmb: v(1),
      uCorte: v(-1e9),
      uRes: v(new THREE.Vector2(w, h)),
      uVres: v(new THREE.Vector2(T.v.width, T.v.height)),
      uLuzP: v([V4(), V4(), V4(), V4()]),
      uLuzC: v([V3(), V3(), V3(), V3()]),
      uLuzD: v([V4(), V4(), V4(), V4()]),
      uNie: v(V4()),
      uNieP: v(V4()),
      uNieC: v(V3()),
      uNub: v(V4()),
      uNubP: v(V4()),
      uNubC: v(V3()),
      uHueco: v(V4()),
      uFla: v(V4()),
      uFlaP: v(V4()),
      uDisco: v(V3()),
      uDiscoR: v(0.03),
      uEstr: v(0),
      uAereo: v(0),
      uFoco: v(V3()),
      uExpo: v(1),
      uBloom: v(0),
      uSat: v(1),
      uTono: v(V3()),
      uFlash: v(0),
      uNegro: v(1),
      uAsp: v(w / h),
    };
    const q = new THREE.BufferGeometry();
    q.setAttribute(
      "position",
      new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3),
    );
    this.quad = new THREE.Mesh(q);
    this.quad.frustumCulled = false;
    this.escQ.add(this.quad);
    this.camS.layers.set(1);
  }

  // Crea un objeto con material PBR procedural.
  cosa(geo: THREE.BufferGeometry, m: Mat, copias?: THREE.Matrix4[]): Cosa {
    const defines: Record<string, number> = {};
    if (m.humano) Object.assign(defines, { PREVIA: 1, TINTE: 1 });
    if (m.color) defines.TINTE = 1;
    if (m.viento) defines.VIENTO = 1;
    if (m.nace) defines.NACE = 1;
    if (m.capa2 !== undefined) defines.MEZCLA = 1;
    if (m.agua) defines.AGUA = 1;
    if (m.dosCaras) defines.DOSCARAS = 1;
    const v = <T>(value: T) => ({ value });
    const propios: Record<string, THREE.IUniform> = {
      uPrevM: v(new THREE.Matrix4()),
      uTinte: v(R3(m.tinte ?? [1, 1, 1])),
      uEmi: v(R3(m.emi ?? [0, 0, 0])),
      uBorde: v(m.borde ?? 0),
      uCapa: v(m.capa ?? ROCA),
      uCapa2: v(m.capa2 ?? 0),
      uEsc: v(m.esc ?? 0.5),
      uRug: v(m.rug ?? 1),
      uMetal: v(m.metal ?? 0),
      uTrans: v(m.trans ?? 0),
      uRelieve: v(m.relieve ?? 1.2),
      uViento: v(m.viento ?? 0),
      uCrece: v(1),
      uCor: v(new THREE.Vector4(0.13, 1.3, 0, 0)),
      uCorC: v(new THREE.Vector3(1, 0.62, 0.22)),
    };
    const par = (f: string, extra: object) =>
      new THREE.ShaderMaterial({
        glslVersion: THREE.GLSL3,
        vertexShader: G.MAT_V,
        fragmentShader: f,
        defines,
        uniforms: { ...this.u, ...propios },
        side: m.soloFrente ? THREE.FrontSide : THREE.DoubleSide,
        ...extra,
      });
    const mat = par(G.MAT_F, {});
    const malla = copias
      ? new THREE.InstancedMesh(geo, mat, copias.length)
      : new THREE.Mesh(geo, mat);
    if (copias)
      copias.forEach((c, i) =>
        (malla as THREE.InstancedMesh).setMatrixAt(i, c),
      );
    malla.frustumCulled = false;
    if (!m.sinSombra && !m.agua) malla.layers.enable(1);
    if (m.agua) malla.layers.set(2);
    malla.userData.sombra = par(G.SOMBRA_F, {});
    malla.userData.normal = mat;
    this.escena.add(malla);
    return Object.assign(malla, { u: propios }) as unknown as Cosa;
  }

  persona(h: Humano, m: Mat = {}) {
    this.humanos.push(h);
    return this.cosa(h.geo, {
      capa: 3,
      esc: 3,
      rug: 1,
      relieve: 0.7,
      ...m,
      humano: true,
    });
  }

  particulas(p: Parts) {
    const g = new THREE.InstancedBufferGeometry();
    g.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(
        [-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0],
        3,
      ),
    );
    g.setIndex([0, 1, 2, 0, 2, 3]);
    const s = new Float32Array(p.n * 4);
    let a = 12345 + p.n;
    for (let i = 0; i < s.length; i++) {
      a = (Math.imul(a, 1664525) + 1013904223) >>> 0;
      s[i] = ((a ^ (a >>> 13)) >>> 0) / 4294967296;
    }
    g.setAttribute("sem", new THREE.InstancedBufferAttribute(s, 4));
    g.instanceCount = p.n;
    const v = <T>(value: T) => ({ value });
    const u = {
      uModo: v(p.modo ?? 0),
      uTam: v(p.tam),
      uCen: v(R3(p.cen)),
      uCaja: v(R3(p.caja)),
      uVel: v(R3(p.vel ?? [0, 0, 0])),
      uDes: v(R3(p.des ?? [0, 0, 0])),
      uTurb: v(p.turb ?? 0),
      uColP: v(R3(p.color)),
      uA: v(0),
      uAP: v(0),
      uCantV: v(1),
      uRect: v(p.recta ? 1 : 0),
    };
    const m = new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3,
      vertexShader: G.PART_V,
      fragmentShader: G.PART_F,
      uniforms: { ...this.u, ...u },
      depthTest: false,
      depthWrite: false,
      transparent: true,
      blending: THREE.CustomBlending,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneFactor,
      side: THREE.DoubleSide,
    });
    const malla = new THREE.Mesh(g, m);
    malla.frustumCulled = false;
    this.escP.add(malla);
    this.partes.push(malla);
    return Object.assign(malla, { u });
  }

  vaciar() {
    for (const e of [this.escena, this.escP])
      e.traverse((o) => {
        if (!(o instanceof THREE.Mesh)) return;
        o.geometry.dispose();
        (o.material as THREE.Material).dispose();
        (o.userData.sombra as THREE.Material | undefined)?.dispose();
      });
    this.escena.clear();
    this.escP.clear();
    this.partes = [];
    this.humanos = [];
  }

  private paso(
    nombre: string,
    frag: string,
    salida: THREE.WebGLRenderTarget | null,
    extra: Record<string, unknown> = {},
  ) {
    let m = this.mats.get(nombre);
    if (!m) {
      const u: Record<string, THREE.IUniform> = { ...this.u };
      for (const k of Object.keys(extra)) u[k] = { value: null };
      m = new THREE.ShaderMaterial({
        glslVersion: THREE.GLSL3,
        vertexShader: G.PANTALLA_V,
        fragmentShader: frag,
        uniforms: u,
        depthTest: false,
        depthWrite: false,
      });
      this.mats.set(nombre, m);
    }
    for (const [k, v] of Object.entries(extra)) m.uniforms[k].value = v;
    this.quad.material = m;
    this.r.setRenderTarget(salida);
    this.r.render(this.escQ, this.camQ);
  }

  private camara(a: Ambiente) {
    const c = this.cam;
    c.position.set(...a.cam);
    c.up.set(Math.sin(a.ladeo), Math.cos(a.ladeo), 0);
    c.lookAt(...a.mira);
    c.fov = a.fov;
    c.updateProjectionMatrix();
    c.updateMatrixWorld(true);
    return new THREE.Matrix4().multiplyMatrices(
      c.projectionMatrix,
      c.matrixWorldInverse,
    );
  }

  dibujar(toma: Toma, f: number, fps = 30, ajuste?: (a: Ambiente) => void) {
    const { u, r, rt: T } = this;
    const OB = 0.62; // Obturador: fracción del fotograma que queda expuesta.
    const a0 = inicial();
    toma.mover(f - OB, a0);
    this.escena.updateMatrixWorld(true);
    this.escena.traverse((o) => {
      const c = o as Cosa;
      if (c.u) (c.u.uPrevM.value as THREE.Matrix4).copy(o.matrixWorld);
    });
    this.humanos.forEach((h) => h.guardarPrevia());
    const ap: number[] = this.partes.map(
      (p) => (p as unknown as Cosa).u.uA.value as number,
    );
    (u.uPrevVP.value as THREE.Matrix4).copy(this.camara(a0));
    const a = inicial();
    toma.mover(f, a);
    ajuste?.(a);
    this.escena.updateMatrixWorld(true);
    this.partes.forEach((p, i) => ((p as unknown as Cosa).u.uAP.value = ap[i]));
    const VP = this.camara(a);

    const set = (k: string, ...v: number[]) =>
      (u[k].value as THREE.Vector4).set(
        ...(v as [number, number, number, number]),
      );
    const sol = new THREE.Vector3(...a.sol).normalize();
    const tr = transmision(sol.y, a.ray, a.mie);
    (u.uSolDir.value as THREE.Vector3).copy(sol);
    (u.uSolC.value as THREE.Vector3).set(
      ...(tr.map((t, i) => t * a.solI * a.solC[i]) as V),
    );
    (u.uSolE.value as THREE.Vector3).set(
      ...(a.solC.map((c) => c * a.cieloI) as V),
    );
    (u.uDisco.value as THREE.Vector3).set(
      ...(tr.map((t, i) => t * a.disco * a.solC[i]) as V),
    );
    (u.uZenit.value as THREE.Vector3).set(...a.zenit);
    (u.uHoriz.value as THREE.Vector3).set(...a.horiz);
    (u.uSueloC.value as THREE.Vector3).set(...a.sueloC);
    (u.uTono.value as THREE.Vector3).set(...a.tono);
    u.uRay.value = a.ray;
    u.uMie.value = a.mie;
    u.uDiscoR.value = a.discoR;
    u.uEstr.value = a.estrellas;
    u.uAereo.value = a.aereo;
    u.uAmb.value = a.amb;
    u.uT.value = f / fps;
    u.uTP.value = (f - OB) / fps;
    u.uFr.value = f % 64;
    u.uExpo.value = a.expo;
    u.uBloom.value = a.bloom * 0.36;
    u.uSat.value = a.sat;
    u.uFlash.value = a.flash;
    u.uNegro.value = a.negro;
    const n = a.niebla;
    const b = a.nubes;
    const l = a.llama;
    set("uNie", n.d * 0.6, n.y, n.h, n.r);
    set("uNieP", n.e, n.v, n.lejos, n.sol);
    (u.uNieC.value as THREE.Vector3).set(...n.c);
    set("uNub", b.y0, b.y1, b.cob, b.den);
    set("uNubP", b.e, b.v, b.lejos, 0);
    (u.uNubC.value as THREE.Vector3).set(...b.c);
    set("uHueco", ...b.hueco, 0);
    set("uFla", ...l.p, l.t);
    set("uFlaP", l.f, l.viento, l.i, 0);
    (u.uFoco.value as THREE.Vector3).set(a.foco, a.apert, 0);
    for (let i = 0; i < 4; i++) {
      const x = a.luces[i];
      const P = (u.uLuzP.value as THREE.Vector4[])[i];
      const C = (u.uLuzC.value as THREE.Vector3[])[i];
      const D = (u.uLuzD.value as THREE.Vector4[])[i];
      if (!x) {
        C.set(0, 0, 0);
        P.set(0, -999, 0, 1);
        D.set(0, -1, 0, -2);
        continue;
      }
      const p = R3(x.p);
      P.set(p.x, p.y, p.z, x.radio ?? 0.02);
      C.set(...x.c).multiplyScalar(x.i);
      const d = new THREE.Vector3(...(x.dir ?? [0, -1, 0])).normalize();
      D.set(
        d.x,
        d.y,
        d.z,
        x.dir ? Math.cos(((x.cono ?? 20) * Math.PI) / 180) : -2,
      );
    }

    // 1. Mapa de sombras del sol o la luna.
    const rs = a.sombra.r;
    const s = this.camS;
    s.left = s.bottom = -rs;
    s.right = s.top = rs;
    s.near = 0.1;
    s.far = rs * 6;
    const c = new THREE.Vector3(...a.sombra.c);
    s.up.set(0.01, 1, 0.02);
    s.position.copy(c).addScaledVector(sol, rs * 3);
    s.lookAt(c);
    s.updateProjectionMatrix();
    s.updateMatrixWorld(true);
    const SVP = new THREE.Matrix4().multiplyMatrices(
      s.projectionMatrix,
      s.matrixWorldInverse,
    );
    (u.uSombraM.value as THREE.Matrix4).copy(SVP);
    set("uSombraP", 0.0022, (2 * rs) / 1536, 0, 0);
    const cambiar = (k: string) =>
      this.escena.traverse((o) => {
        if (o.userData[k]) (o as THREE.Mesh).material = o.userData[k];
      });
    cambiar("sombra");
    (u.uVP.value as THREE.Matrix4).copy(SVP);
    r.setRenderTarget(T.s);
    r.setClearColor(0xffffff, 1);
    r.clear();
    r.render(this.escena, s);
    cambiar("normal");
    r.setClearColor(0, 0);

    // 2. Cielo y luz ambiental por dispersión atmosférica.
    this.paso("cielo", G.CIELO_F, T.c);

    // 3. Reflejo del agua: la escena vista desde debajo del plano.
    const pvp = (u.uPrevVP.value as THREE.Matrix4).clone();
    const camP = this.cam.position.clone();
    if (a.agua !== null) {
      const esp = new THREE.Matrix4().set(
        1,
        0,
        0,
        0,
        0,
        -1,
        0,
        2 * a.agua,
        0,
        0,
        1,
        0,
        0,
        0,
        0,
        1,
      );
      (u.uVP.value as THREE.Matrix4).copy(VP).multiply(esp);
      (u.uCam.value as THREE.Vector3).copy(camP).setY(2 * a.agua - camP.y);
      u.uCorte.value = a.agua - 0.02;
      this.antesReflejo?.(true);
      this.escena.updateMatrixWorld(true);
      this.cam.layers.set(0);
      r.setRenderTarget(T.r);
      r.clear();
      r.render(this.escena, this.cam);
      this.antesReflejo?.(false);
      this.escena.updateMatrixWorld(true);
      u.uCorte.value = -1e9;
    }

    // 4. Superficies PBR con vectores de movimiento.
    (u.uVP.value as THREE.Matrix4).copy(VP);
    (u.uInvVP.value as THREE.Matrix4).copy(VP).invert();
    (u.uPrevVP.value as THREE.Matrix4).copy(pvp);
    (u.uCam.value as THREE.Vector3).copy(camP);
    this.cam.layers.enableAll();
    r.setRenderTarget(T.g);
    r.clear();
    r.render(this.escena, this.cam);

    // 5. Volumen, unión, partículas y óptica.
    this.paso("vol", G.VOLUMEN_F, T.v);
    this.paso("unir", G.UNIR_F, T.a);
    r.render(this.escP, this.cam);
    const px = new THREE.Vector2(1 / T.t.width, 1 / T.t.height);
    this.paso("vel", G.VEL_F, T.t, { uPaso: px });
    this.paso("mov", G.MOV_F, T.b, { uTex: T.a.texture });
    let fin = T.b;
    if (a.apert > 0) {
      this.paso("foco", G.FOCO_F, T.a, { uTex: T.b.texture });
      fin = T.a;
    }
    for (let i = 1; i < 7; i++) {
      const o = i === 1 ? fin : T[`d${i - 1}`];
      this.paso("baja", G.BAJA_F, T[`d${i}`], {
        uTex: o.texture,
        uPaso: new THREE.Vector2(1 / o.width, 1 / o.height),
        uUm: i === 1 ? 1 : 0,
      });
    }
    for (let i = 5; i > 0; i--) {
      const o = i === 5 ? T.d6 : T[`u${i + 1}`];
      this.paso("sube", G.SUBE_F, T[`u${i}`], {
        uTex: o.texture,
        uTex2: T[`d${i}`].texture,
        uPaso: new THREE.Vector2(1 / o.width, 1 / o.height),
      });
    }
    this.paso("final", G.FINAL_F, null, {
      uTex: fin.texture,
      uBri: T.u1.texture,
    });
  }

  // Permite que el reflejo muestre otra postura que la figura real.
  antesReflejo: ((refleja: boolean) => void) | null = null;
}
