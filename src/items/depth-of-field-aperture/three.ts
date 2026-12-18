/* 被写界深度（絞りで前後のぼけを変える）（Three.js）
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
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(14, 12), std("#55703f", 1));
  ground.rotation.x = -Math.PI / 2; ground.position.z = -1.5; ground.receiveShadow = true;
  group.add(ground);
  type Flower = { sharp: THREE.Group; blur: THREE.Sprite; z: number };
  const flowers: Flower[] = [];
  const cols = ["#e86a92", "#f2c14e", "#e8e3f5", "#e4572e", "#9a8cff", "#f7f3e8"];
  const r = rng(11);
  // ぼけ用スプライトのテクスチャ（柔らかい円）
  const [, bg, blurTex] = cnv(128, 128);
  const grad = bg.createRadialGradient(64, 64, 4, 64, 64, 62);
  grad.addColorStop(0, "rgba(255,255,255,0.95)");
  grad.addColorStop(0.55, "rgba(255,255,255,0.55)");
  grad.addColorStop(1, "rgba(255,255,255,0)");
  bg.fillStyle = grad; bg.fillRect(0, 0, 128, 128);
  blurTex.needsUpdate = true;
  for (let row = 0; row < 6; row++) {
    const z = 1.7 - row * 1.05;
    for (let i = 0; i < 7; i++) {
      const x = -2.7 + i * 0.9 + (r() - 0.5) * 0.35;
      const col = cols[(row + i) % cols.length]!;
      const f = new THREE.Group();
      f.add(cyl(0.016, 0.02, 0.62, "#3e6b35", 0, 0.31, 0, 6));
      const head = sph(0.16, col, 0, 0.7, 0);
      head.scale.y = 0.75; f.add(head);
      f.add(sph(0.055, "#f7d154", 0, 0.76, 0.07));
      f.position.set(x, 0, z + (r() - 0.5) * 0.3);
      group.add(f);
      const sm = new THREE.SpriteMaterial({ map: blurTex, color: col, transparent: true, opacity: 0, depthWrite: false });
      const spr = new THREE.Sprite(sm);
      spr.position.set(x, 0.7, f.position.z);
      spr.scale.setScalar(0.3);
      group.add(spr);
      flowers.push({ sharp: f, blur: spr, z: f.position.z });
    }
  }
  let focusZ = 0;
  return { group,
    update(t, on) {
      focusZ = 1.7 - pp(phase(t)) * 5.25; // 焦点が手前→奥→手前
      for (const f of flowers) {
        const dist = Math.abs(f.z - focusZ);
        const blurAmt = on ? clamp((dist - 0.45) / 1.6) : 0;
        (f.blur.material as THREE.SpriteMaterial).opacity = blurAmt * 0.72;
        f.blur.scale.setScalar(0.28 + blurAmt * 0.42);
        f.sharp.visible = blurAmt < 0.85;
        f.sharp.scale.setScalar(1 - blurAmt * 0.25);
      }
    },
    readout(_t, on) {
      const depth = (6.4 - focusZ).toFixed(1); // カメラ z=6.4 からの水平距離
      return [on ? `焦点までの距離 ${depth}m · F1.8` : "F16 相当 · 全体が鮮明",
              on ? "合焦範囲 約 ±0.45m" : "主役が前後の花に埋もれる"];
    } };
}
