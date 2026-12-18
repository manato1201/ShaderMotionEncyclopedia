/* ガボールノイズの質感（向きのある縞の塊）（Three.js）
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
  const makeTex = (gabor: boolean) => {
    const [, g, tex] = cnv(640, 384);
    const r = rng(23);
    g.fillStyle = "#8a6a4a"; g.fillRect(0, 0, 640, 384);
    if (!gabor) {
      for (let i = 0; i < 260; i++) {
        const x = r() * 640, y = r() * 384, rad = 24 + r() * 70;
        const gr = g.createRadialGradient(x, y, 2, x, y, rad);
        const dark = r() > 0.5;
        gr.addColorStop(0, dark ? "rgba(70,48,28,0.35)" : "rgba(210,175,130,0.35)");
        gr.addColorStop(1, "rgba(0,0,0,0)");
        g.fillStyle = gr; g.beginPath(); g.arc(x, y, rad, 0, TAU); g.fill();
      }
    } else {
      for (let i = 0; i < 900; i++) {
        const x = r() * 640, y = r() * 384;
        const ang = Math.sin(y * 0.014 + x * 0.002) * 0.42 + (r() - 0.5) * 0.3;
        const len = 26 + r() * 30, wid = 7 + r() * 6;
        g.save(); g.translate(x, y); g.rotate(ang);
        for (let s = -2; s <= 2; s++) {
          g.strokeStyle = s % 2 === 0 ? "rgba(62,40,20,0.5)" : "rgba(222,188,140,0.5)";
          g.lineWidth = 2.2;
          g.beginPath();
          g.moveTo(-len / 2, s * wid * 0.42);
          g.quadraticCurveTo(0, s * wid * 0.42 + (r() - 0.5) * 3, len / 2, s * wid * 0.42);
          g.stroke();
        }
        g.restore();
      }
    }
    tex.needsUpdate = true;
    return tex;
  };
  const texOn = makeTex(true), texOff = makeTex(false);
  const panelMat = new THREE.MeshStandardMaterial({ map: texOn, roughness: 0.55 });
  const panel = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.4, 3, 48, 1, true, -0.78, 1.56), panelMat);
  panel.position.set(0, 1.5, 2.55);
  panel.rotation.y = Math.PI;
  panel.material.side = THREE.DoubleSide;
  panel.castShadow = panel.receiveShadow = true;
  group.add(panel);
  group.add(box(5.4, 0.14, 0.5, "#3a3f47", 0, 0.07, -0.55));
  // 手前の小物（同じ質感の箱）
  const crateMat = new THREE.MeshStandardMaterial({ map: texOn, roughness: 0.6 });
  const crate = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.85, 0.85), crateMat);
  crate.position.set(-1.7, 0.43, 0.9); crate.rotation.y = 0.5;
  crate.castShadow = crate.receiveShadow = true;
  group.add(crate);
  return { group,
    update(t, on) {
      panelMat.map = on ? texOn : texOff;
      crateMat.map = on ? texOn : texOff;
      group.rotation.y = Math.sin(phase(t) * TAU) * 0.18;
    },
    readout(_t, on) {
      return [on ? "縞の核 900 個 · 向き ±25°" : "向きのない濃淡だけ",
              on ? "木目のような方向性のある質感" : "素材の手触りが読めない"];
    } };
}
