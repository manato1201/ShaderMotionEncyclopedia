/* 柔らかい影（接地は硬く、離れるほどぼける）（Three.js）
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
  const W = 512;
  const [, g, tex] = cnv(W, W);
  const drawGround = (ballH: number, on: boolean) => {
    g.fillStyle = "#a8a29a"; g.fillRect(0, 0, W, W);
    g.strokeStyle = "rgba(90,86,80,0.5)"; g.lineWidth = 2;
    for (let i = 0; i <= 4; i++) {
      g.beginPath(); g.moveTo(i * W / 4, 0); g.lineTo(i * W / 4, W); g.stroke();
      g.beginPath(); g.moveTo(0, i * W / 4); g.lineTo(W, i * W / 4); g.stroke();
    }
    // 影: 光は左上から。影の中心はボールの右下へずれる
    const cx = W * 0.5 + ballH * 46, cy = W * 0.5 + ballH * 30;
    const baseR = 74;
    const penumbra = on ? 6 + (ballH - 0.55) * 62 : 34;
    const darkness = on ? clamp(0.62 - (ballH - 0.55) * 0.16, 0.3, 0.62) : 0.5;
    const steps = 26;
    for (let i = steps; i >= 0; i--) {
      const k = i / steps;
      g.fillStyle = `rgba(38,36,34,${(darkness * (1 - k) * 0.16).toFixed(3)})`;
      g.beginPath();
      g.ellipse(cx, cy, baseR + penumbra * k, (baseR + penumbra * k) * 0.82, 0, 0, TAU);
      g.fill();
    }
    tex.needsUpdate = true;
    return penumbra;
  };
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(7, 7),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.95 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; group.add(ground);
  const ball = sph(0.55, "#c8553d", 0, 1, 0);
  ball.castShadow = false;
  group.add(ball);
  const stripe = new THREE.Mesh(new THREE.TorusGeometry(0.555, 0.045, 10, 40), std("#f3ead8", 0.5));
  stripe.rotation.x = Math.PI / 2.4; ball.add(stripe);
  let pen = 0, ballH = 1;
  return { group,
    update(t, on) {
      ballH = 0.55 + pp(phase(t)) * 1.35;
      ball.position.y = ballH;
      ball.rotation.y = phase(t) * TAU * 0.5;
      pen = drawGround(Math.round(ballH * 20) / 20, on);
    },
    readout(_t, on) {
      return [`ボールの高さ ${ballH.toFixed(2)}m · 半影幅 約 ${(pen / W * 7).toFixed(2)}m`,
              on ? "離れるほど半影が広がる" : "高さによらず同じぼけ幅"];
    } };
}
