/* 曲線を等速で進む（弧長パラメータ化）（Three.js）
   実物の表現として組む。絵は時間 t と比較の on だけで決まり、
   位相は t / 6 の小数部なのでループの頭と尻が一致する。 */
import * as THREE from "three";

export const LOOP = 6;
export const TAU = Math.PI * 2;
export const phase = (t: number): number => ((t / LOOP) % 1 + 1) % 1;
export const clamp = (x: number, a = 0, b = 1): number => Math.min(b, Math.max(a, x));
export const lerp = (a: number, b: number, k: number): number => a + (b - a) * k;
/** 0→1→0 の往復 */
export const pp = (u: number): number => 1 - Math.abs(1 - 2 * u);
export const sstep = (a: number, b: number, x: number): number => {
  const k = clamp((x - a) / (b - a));
  return k * k * (3 - 2 * k);
};
/** 固定シードの乱数（絵は時間 t と on だけで決まる） */
export const rng = (seed: number) => {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
};
export const std = (color: string, roughness = 0.8, metalness = 0): THREE.MeshStandardMaterial =>
  new THREE.MeshStandardMaterial({ color, roughness, metalness });
const shadowed = <T extends THREE.Mesh>(m: T): T => {
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
};
export const box = (w: number, h: number, d: number, color: string, x: number, y: number, z: number): THREE.Mesh => {
  const m = shadowed(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), std(color, 0.85)));
  m.position.set(x, y, z);
  return m;
};
export const sph = (r: number, color: string, x: number, y: number, z: number): THREE.Mesh => {
  const m = shadowed(new THREE.Mesh(new THREE.SphereGeometry(r, 28, 20), std(color, 0.7)));
  m.position.set(x, y, z);
  return m;
};
export const cyl = (rt: number, rb: number, h: number, color: string, x: number, y: number, z: number, seg = 24): THREE.Mesh => {
  const m = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), std(color, 0.85)));
  m.position.set(x, y, z);
  return m;
};
/** canvas テクスチャを作る */
export const cnv = (w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D, THREE.CanvasTexture] => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d");
  if (!g) throw new Error("2D canvas が使えない");
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return [c, g, tex];
};

export type Subject = {
  group: THREE.Group;
  update(t: number, on: boolean): void;
  readout(t: number, on: boolean): string[];
};

export function createSubject(): Subject {
  const group = new THREE.Group();
  const pts = [new THREE.Vector3(-3.4, 0.25, 1.6), new THREE.Vector3(-2.6, 0.25, 1.5),
    new THREE.Vector3(-2.2, 0.25, 0.4), new THREE.Vector3(-2.3, 0.25, -1.2),
    new THREE.Vector3(-0.6, 0.25, -1.9), new THREE.Vector3(1.6, 0.25, -1.7),
    new THREE.Vector3(3.2, 0.25, -0.4), new THREE.Vector3(3.3, 0.25, 1.3),
    new THREE.Vector3(1.2, 0.25, 2.0), new THREE.Vector3(-1.2, 0.25, 1.95)];
  const curve = new THREE.CatmullRomCurve3(pts, true, "catmullrom", 0.6);
  const len = curve.getLength();
  // 線路: 枕木 + レール2本
  const tieGeo = new THREE.BoxGeometry(0.62, 0.05, 0.16);
  const tieMat = std("#7a5a3a", 0.9);
  const ties = new THREE.InstancedMesh(tieGeo, tieMat, 72);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0);
  for (let i = 0; i < 72; i++) {
    const u = i / 72, p = curve.getPointAt(u), tan = curve.getTangentAt(u);
    q.setFromUnitVectors(new THREE.Vector3(0, 0, 1), tan.clone().setY(0).normalize());
    m4.compose(new THREE.Vector3(p.x, 0.16, p.z), q, new THREE.Vector3(1, 1, 1));
    ties.setMatrixAt(i, m4);
  }
  ties.castShadow = ties.receiveShadow = true; group.add(ties);
  for (const side of [-0.21, 0.21]) {
    const railPts: THREE.Vector3[] = [];
    for (let i = 0; i <= 140; i++) {
      const u = i / 140, p = curve.getPointAt(u), tan = curve.getTangentAt(u);
      const n = new THREE.Vector3(-tan.z, 0, tan.x).normalize();
      railPts.push(p.clone().addScaledVector(n, side).setY(0.22));
    }
    const rail = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(railPts, true), 220, 0.022, 6, true), std("#b8bec6", 0.3, 0.9));
    rail.castShadow = true; group.add(rail);
  }
  void up;
  // トロッコ
  const cart = new THREE.Group();
  cart.add(box(0.62, 0.3, 0.44, "#c8553d", 0, 0.32, 0));
  cart.add(box(0.5, 0.16, 0.34, "#e8b04b", 0, 0.55, 0));
  for (const [wx, wz] of [[-0.22, -0.21], [0.22, -0.21], [-0.22, 0.21], [0.22, 0.21]] as const) {
    const wheel = cyl(0.09, 0.09, 0.05, "#2a2d33", wx, 0.09, wz, 18);
    wheel.rotation.x = Math.PI / 2; cart.add(wheel);
  }
  group.add(cart);
  // 0.5s ごとの残像（半透明の箱）
  const ghosts: THREE.Mesh[] = [];
  for (let i = 0; i < 12; i++) {
    const g = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.34, 0.38),
      new THREE.MeshStandardMaterial({ color: "#3fd8c7", transparent: true, opacity: 0.28, roughness: 0.6 }));
    g.position.y = 0.4; ghosts.push(g); group.add(g);
  }
  const place = (obj: THREE.Object3D, u: number, on: boolean, y: number) => {
    const p = on ? curve.getPointAt(u) : curve.getPoint(u);
    const tan = on ? curve.getTangentAt(u) : curve.getTangent(u);
    obj.position.set(p.x, y, p.z);
    obj.rotation.y = Math.atan2(tan.x, tan.z) + Math.PI / 2;
    return p;
  };
  let speed = 0;
  return { group,
    update(t, on) {
      const u = phase(t);
      const p0 = place(cart, u, on, 0.22);
      const p1 = on ? curve.getPointAt((u + 0.004) % 1) : curve.getPoint((u + 0.004) % 1);
      speed = p0.distanceTo(p1) / (0.004 * LOOP);
      for (let i = 0; i < ghosts.length; i++) place(ghosts[i]!, (i / ghosts.length + 0.0) % 1, on, 0.4);
    },
    readout(_t, on) {
      return [`全長 ${len.toFixed(1)}m · 現在の速さ ${speed.toFixed(2)}m/s`,
              on ? `等速 ${(len / LOOP).toFixed(2)}m/s · 残像は等間隔` : "残像が詰まる所 = 遅い所"];
    } };
}
