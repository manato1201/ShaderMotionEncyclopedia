/* ピクセル化（最近傍で拡大する）（Three.js）
   実物の表現として組む。絵は時間 t と比較の on だけで決まり、
   位相は t / 10 の小数部なのでループの頭と尻が一致する。 */
import * as THREE from "three";

export const LOOP = 10;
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
  // 28x28 のドット絵（ロケット）
  const N = 28;
  const [, g, tex] = cnv(N, N);
  const px = (x: number, y: number, c: string) => { g.fillStyle = c; g.fillRect(x, y, 1, 1); };
  g.fillStyle = "#1d2b45"; g.fillRect(0, 0, N, N);
  const r = rng(3);
  for (let i = 0; i < 40; i++) px(Math.floor(r() * N), Math.floor(r() * N), "#dfe8f5");
  for (let y = 3; y <= 19; y++) {
    const half = y < 7 ? (y - 2) : 4;
    for (let x = 14 - half; x <= 13 + half; x++) px(x, y, x < 12 ? "#cfd6de" : "#eef1f4");
  }
  for (let y = 7; y <= 11; y++) for (let x = 12; x <= 15; x++) px(x, y, "#3d7ea6");
  px(13, 8, "#bfe3f2"); px(14, 8, "#bfe3f2");
  for (let y = 15; y <= 21; y++) { px(8 - (y - 15), y, "#c8553d"); px(9 - (y - 15), y, "#c8553d"); px(18 + (y - 15), y, "#c8553d"); px(19 + (y - 15), y, "#c8553d"); }
  for (let y = 20; y <= 25; y++) {
    const half = 3 - Math.floor((y - 20) / 2);
    for (let x = 14 - half; x <= 13 + half; x++) px(x, y, y < 23 ? "#f2a03d" : "#e4572e");
  }
  tex.needsUpdate = true;
  const mat = new THREE.MeshBasicMaterial({ map: tex });
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3.4), mat);
  screen.position.y = 1.78; group.add(screen);
  group.add(box(3.6, 3.6, 0.1, "#1c1f24", 0, 1.78, -0.07));
  let zoom = 1;
  return { group,
    update(t, on) {
      tex.magFilter = on ? THREE.NearestFilter : THREE.LinearFilter;
      tex.needsUpdate = true;
      zoom = 0.72 + pp(phase(t)) * 0.55;
      screen.scale.setScalar(zoom);
    },
    readout(_t, on) {
      return [`原画 ${N}×${N} · 拡大 約 ${(zoom * 9).toFixed(1)} 倍`,
              on ? "最近傍: 色を混ぜずブロック化" : "線形補間: 輪郭がぼやける"];
    } };
}
