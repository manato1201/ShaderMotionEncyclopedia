/* 等高線の地形図（マーチングスクエア）（Three.js）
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
  const W = 6.4, D = 4.4;
  const height = (x: number, z: number) =>
    1.5 * Math.exp(-((x + 1.6) ** 2 + (z + 0.5) ** 2) / 1.7) +
    1.05 * Math.exp(-((x - 1.8) ** 2 + (z - 0.7) ** 2) / 1.2) +
    0.3 * Math.sin(x * 1.3 + 1) * Math.cos(z * 1.8) + 0.1;
  const makeTex = (contours: boolean) => {
    const [, g, tex] = cnv(640, 440);
    // 高さで色付け（低地=緑 → 山=茶 → 頂=白）
    const img = g.createImageData(640, 440);
    const stops: [number, [number, number, number]][] = [
      [0, [96, 138, 84]], [0.55, [150, 160, 96]], [1.0, [176, 146, 104]], [1.45, [196, 182, 168]], [1.9, [240, 242, 244]]];
    for (let py = 0; py < 440; py++) for (let px = 0; px < 640; px++) {
      const x = (px / 640 - 0.5) * W, z = (py / 440 - 0.5) * D;
      const h = height(x, z);
      let c = stops[stops.length - 1]![1];
      for (let s = 1; s < stops.length; s++) {
        if (h < stops[s]![0]) {
          const a = stops[s - 1]!, b = stops[s]!, k = (h - a[0]) / (b[0] - a[0]);
          c = [lerp(a[1][0], b[1][0], k), lerp(a[1][1], b[1][1], k), lerp(a[1][2], b[1][2], k)];
          break;
        }
      }
      const i = (py * 640 + px) * 4;
      img.data[i] = c[0]; img.data[i + 1] = c[1]; img.data[i + 2] = c[2]; img.data[i + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    if (contours) {
      // マーチングスクエア: 格子セルの辺で等高値と交わる点を結ぶ
      const NX = 128, NZ = 88;
      const field: number[] = [];
      for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++)
        field.push(height((i / NX - 0.5) * W, (j / NZ - 0.5) * D));
      const at = (i: number, j: number) => field[j * (NX + 1) + i]!;
      for (let level = 1; level <= 9; level++) {
        const lv = level * 0.18;
        g.strokeStyle = level % 5 === 0 ? "rgba(90,60,35,0.95)" : "rgba(110,80,50,0.7)";
        g.lineWidth = level % 5 === 0 ? 2.6 : 1.3;
        g.beginPath();
        for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) {
          const corners: [number, number, number][] = [
            [i, j, at(i, j)], [i + 1, j, at(i + 1, j)], [i + 1, j + 1, at(i + 1, j + 1)], [i, j + 1, at(i, j + 1)]];
          const cross: [number, number][] = [];
          for (let e2 = 0; e2 < 4; e2++) {
            const a = corners[e2]!, b = corners[(e2 + 1) % 4]!;
            if ((a[2] - lv) * (b[2] - lv) < 0) {
              const k = (lv - a[2]) / (b[2] - a[2]);
              cross.push([lerp(a[0], b[0], k) / NX * 640, lerp(a[1], b[1], k) / NZ * 440]);
            }
          }
          if (cross.length >= 2) { g.moveTo(cross[0]![0], cross[0]![1]); g.lineTo(cross[1]![0], cross[1]![1]); }
          if (cross.length === 4) { g.moveTo(cross[2]![0], cross[2]![1]); g.lineTo(cross[3]![0], cross[3]![1]); }
        }
        g.stroke();
      }
    }
    tex.needsUpdate = true;
    return tex;
  };
  const texOn = makeTex(true), texOff = makeTex(false);
  const geo = new THREE.PlaneGeometry(W, D, 110, 76);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) pos.setY(i, height(pos.getX(i), pos.getZ(i)) * 0.55 + 0.22);
  geo.computeVertexNormals();
  const mat = new THREE.MeshStandardMaterial({ map: texOn, roughness: 0.95 });
  const terrain = new THREE.Mesh(geo, mat);
  terrain.castShadow = terrain.receiveShadow = true;
  group.add(terrain);
  group.add(box(W + 0.2, 0.14, D + 0.2, "#5a4a38", 0, -0.07, 0));
  return { group,
    update(t, on) {
      mat.map = on ? texOn : texOff;
      group.rotation.y = Math.sin(phase(t) * TAU) * 0.13;
    },
    readout(_t, on) {
      return [on ? "等高線 9 本 · 間隔 0.18m" : "色の濃淡だけ",
              on ? "線の密な所 = 急斜面" : "斜面の急さが読み取りにくい"];
    } };
}
