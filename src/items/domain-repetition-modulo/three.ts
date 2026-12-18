/* モチーフの繰り返し模様（壁紙・タイル）（Three.js）
   実物の表現として組む。絵は時間 t と比較の on だけで決まり、
   位相は t / 4 の小数部なのでループの頭と尻が一致する。 */
import * as THREE from "three";

export const LOOP = 4;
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
  const [, g, tex] = cnv(256, 256);
  g.fillStyle = "#2e4a5a"; g.fillRect(0, 0, 256, 256);
  const flower = (cx: number, cy: number, rad: number, col: string) => {
    g.fillStyle = col;
    for (let k = 0; k < 6; k++) {
      const a = k / 6 * TAU;
      g.beginPath();
      g.ellipse(cx + Math.cos(a) * rad * 0.62, cy + Math.sin(a) * rad * 0.62, rad * 0.5, rad * 0.3, a, 0, TAU);
      g.fill();
    }
    g.fillStyle = "#f2c14e";
    g.beginPath(); g.arc(cx, cy, rad * 0.3, 0, TAU); g.fill();
  };
  // 端でつながるよう、はみ出す分を反対側にも描く
  for (const dx of [-256, 0, 256]) for (const dy of [-256, 0, 256]) {
    flower(128 + dx, 128 + dy, 62, "#e8a2b8");
    flower(0 + dx, 0 + dy, 40, "#8fc1d4");
    flower(256 + dx, 0 + dy, 40, "#8fc1d4");
    flower(0 + dx, 256 + dy, 40, "#8fc1d4");
    flower(256 + dx, 256 + dy, 40, "#8fc1d4");
  }
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 3.4),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85 }));
  wall.position.y = 1.7; wall.receiveShadow = true; group.add(wall);
  group.add(box(7.4, 0.12, 0.18, "#3a3f47", 0, 3.46, 0));
  group.add(box(7.4, 0.12, 0.18, "#3a3f47", 0, 0.06, 0));
  // 手前のソファ（壁紙の使われ方）
  const sofa = new THREE.Group();
  sofa.add(box(2.6, 0.5, 0.95, "#7a8b6f", 0, 0.42, 0));
  sofa.add(box(2.6, 0.75, 0.24, "#6d7f63", 0, 0.85, -0.38));
  sofa.add(box(0.28, 0.72, 0.95, "#6d7f63", -1.32, 0.6, 0));
  sofa.add(box(0.28, 0.72, 0.95, "#6d7f63", 1.32, 0.6, 0));
  sofa.position.set(0, 0, 1.15);
  group.add(sofa);
  return { group,
    update(t, on) {
      if (on) { tex.repeat.set(8, 5); tex.offset.x = phase(t) / 8; }
      else { tex.repeat.set(1, 1); tex.offset.x = 0; }
    },
    readout(_t, on) {
      return [on ? "繰り返し 8×5 = 図柄 40 個分" : "図柄 1 個だけ",
              on ? "uv を fract で折り返す" : "壁が間延びして見える"];
    } };
}
