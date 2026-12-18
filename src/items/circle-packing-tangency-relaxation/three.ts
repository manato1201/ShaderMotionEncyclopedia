/* 円充填の石畳（接する円で隙間を埋める）（Three.js）
   実物の表現として組む。絵は時間 t と比較の on だけで決まり、
   位相は t / 5 の小数部なのでループの頭と尻が一致する。 */
import * as THREE from "three";

export const LOOP = 5;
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
  const BW = 4.4, BD = 3.2;
  group.add(box(BW + 0.24, 0.12, BD + 0.24, "#5a5348", 0, 0.06, 0));
  const r = rng(42);
  type Stone = { x: number; z: number; rad: number; hx: number; hz: number; col: string };
  const palette = ["#b8a88e", "#9c8f7a", "#c4b49a", "#8d8272", "#a89a84", "#7e7466"];
  const stones: Stone[] = [];
  for (let i = 0; i < 90; i++) {
    const rad = 0.09 + Math.pow(r(), 1.6) * 0.25;
    stones.push({ x: (r() - 0.5) * (BW - 0.4), z: (r() - 0.5) * (BD - 0.4), rad,
      hx: 0, hz: 0, col: palette[i % palette.length]! });
  }
  for (const s of stones) { s.hx = s.x; s.hz = s.z; }
  // 緩和: 重なったら押し合う（接する配置を求める）
  for (let it = 0; it < 240; it++) {
    for (let i = 0; i < stones.length; i++) for (let j = i + 1; j < stones.length; j++) {
      const a = stones[i]!, b = stones[j]!;
      const dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz) || 0.001;
      const min = a.rad + b.rad + 0.012;
      if (d < min) {
        const push = (min - d) / 2, ux = dx / d, uz = dz / d;
        a.x -= ux * push; a.z -= uz * push; b.x += ux * push; b.z += uz * push;
      }
    }
    for (const s of stones) {
      s.x = clamp(s.x, -BW / 2 + s.rad, BW / 2 - s.rad);
      s.z = clamp(s.z, -BD / 2 + s.rad, BD / 2 - s.rad);
    }
  }
  const meshes = stones.map((s) => {
    const m = cyl(s.rad, s.rad * 1.04, 0.14, s.col, s.x, 0.19, s.z, 26);
    group.add(m); return m;
  });
  const cover = stones.reduce((a, s) => a + Math.PI * s.rad * s.rad, 0) / (BW * BD);
  return { group,
    update(t, on) {
      const k = on ? 1 : 0;
      stones.forEach((s, i) => {
        meshes[i]!.position.x = lerp(s.hx, s.x, k);
        meshes[i]!.position.z = lerp(s.hz, s.z, k);
      });
      group.rotation.y = Math.sin(phase(t) * TAU) * 0.14;
    },
    readout(_t, on) {
      return [`丸石 ${stones.length} 個 · 面積の被覆率 ${(cover * 100).toFixed(0)}%`,
              on ? "接点で押し合って隙間が最小" : "重なりと空きが目立つ"];
    } };
}
