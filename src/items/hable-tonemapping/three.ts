/* フィルム調トーンマッピング（Hable）（Three.js）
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
  const W = 384, H = 216;
  const [, g, tex] = cnv(W, H);
  // HDR の景色（値が 1 を超える）: 空・太陽・山・手前の岩
  const hdr = new Float32Array(W * H * 3);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const u = x / W, v = y / H;
    const horizon = Math.pow(1 - v, 2.2);
    let rC = 0.04 + horizon * 1.35, gC = 0.10 + horizon * 0.42, bC = 0.45 - horizon * 0.32; // 夕空
    const sunD = Math.hypot(u - 0.62, (v - 0.42) * 1.7);
    const sun = Math.exp(-sunD * sunD * 260) * 16 + Math.exp(-sunD * 9) * 0.9;
    rC += sun * 1.2; gC += sun * 0.72; bC += sun * 0.34;
    const ridge = 0.58 + Math.sin(u * 9.1) * 0.045 + Math.sin(u * 23.7) * 0.02;
    if (v > ridge) { const k = 0.05 + (v - ridge) * 0.35; rC = k * 0.8; gC = k * 0.85; bC = k * 1.5; } // 遠山
    const ridge2 = 0.78 + Math.sin(u * 6.3 + 2.0) * 0.05;
    if (v > ridge2) { const k = 0.012 + Math.max(0, Math.sin(u * 40 + v * 30)) * 0.035; rC = k * 1.4; gC = k; bC = k * 0.8; } // 手前の岩
    const i = (y * W + x) * 3;
    hdr[i] = rC; hdr[i + 1] = gC; hdr[i + 2] = bC;
  }
  const hable = (x: number) => {
    const A = 0.15, B = 0.50, C = 0.10, D = 0.20, E = 0.02, F = 0.30;
    return ((x * (A * x + C * B) + D * E) / (x * (A * x + B) + D * F)) - E / F;
  };
  const white = hable(11.2);
  const img = g.createImageData(W, H);
  let lastKey = "";
  const draw = (exposure: number, on: boolean) => {
    const key = `${on ? 1 : 0}:${Math.round(exposure * 24)}`;
    if (key === lastKey) return;
    lastKey = key;
    for (let i = 0; i < W * H; i++) {
      // on では同じ夕景を1枚の画面の中で比べる: 左半分は単純な切り取り(白飛び)、
      // 右半分は Hable 曲線。off は画面全体が切り取りになる
      const useHable = on && i % W >= W / 2;
      for (let c = 0; c < 3; c++) {
        let v = hdr[i * 3 + c]! * exposure;
        v = useHable ? hable(v * 2) / white : clamp(v);
        img.data[i * 4 + c] = Math.round(Math.pow(clamp(v), 1 / 2.2) * 255);
      }
      img.data[i * 4 + 3] = 255;
    }
    if (on) { // 左右の境目の細い白線(モニタの比較表示の区切り)
      for (let y = 0; y < H; y++) for (let dx = -1; dx <= 0; dx++) {
        const j = (y * W + W / 2 + dx) * 4;
        img.data[j] = img.data[j + 1] = img.data[j + 2] = 235;
      }
    }
    g.putImageData(img, 0, 0);
    tex.needsUpdate = true;
  };
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 2.59),
    new THREE.MeshBasicMaterial({ map: tex }));
  screen.position.y = 1.62; group.add(screen);
  group.add(box(4.8, 2.79, 0.1, "#1c1f24", 0, 1.62, -0.07));
  group.add(box(1.4, 0.1, 0.5, "#2a2d33", 0, 0.16, 0));
  group.add(box(0.16, 0.24, 0.16, "#2a2d33", 0, 0.3, -0.02));
  let exposure = 1;
  return { group,
    update(t, on) {
      exposure = 0.95 + Math.sin(phase(t) * TAU) * 0.35;
      draw(exposure, on);
    },
    readout(_t, on) {
      return [`露出 ${exposure.toFixed(2)} 倍 · 太陽の輝度 約 14`,
              on ? "左=切り取りで白飛び / 右=Hable で階調が残る" : "1.0 で切り取り白く潰れる"];
    } };
}
