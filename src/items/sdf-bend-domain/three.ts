/* 形を弧に沿って曲げる（ドメインベンド）（Three.js）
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
  // 橋の部品（まっすぐな状態の頂点を覚えておき、座標ごと曲げる）
  type Part = { mesh: THREE.Mesh; base: Float32Array; ox: number; oy: number; oz: number };
  const parts: Part[] = [];
  const addPart = (geo: THREE.BufferGeometry, color: string, x: number, y: number, z: number, rough = 0.8) => {
    const mesh = new THREE.Mesh(geo, std(color, rough));
    mesh.castShadow = mesh.receiveShadow = true;
    group.add(mesh);
    parts.push({ mesh, base: (geo.attributes.position as THREE.BufferAttribute).array.slice() as Float32Array, ox: x, oy: y, oz: z });
    return mesh;
  };
  addPart(new THREE.BoxGeometry(6, 0.22, 1.5, 60, 1, 4), "#8d939b", 0, 0.75, 0);            // 橋桁
  addPart(new THREE.BoxGeometry(6, 0.06, 1.1, 60, 1, 2), "#4a4f57", 0, 0.89, 0);             // 路面
  for (const sz of [-0.68, 0.68]) {
    addPart(new THREE.BoxGeometry(6, 0.07, 0.07, 60, 1, 1), "#c8553d", 0, 1.32, sz);         // 欄干
    for (let i = 0; i < 13; i++)
      addPart(new THREE.BoxGeometry(0.06, 0.42, 0.06), "#a84a36", -2.9 + i * 0.483, 1.1, sz); // 支柱
  }
  for (let i = 0; i < 5; i++) {
    const x = -2.4 + i * 1.2;
    addPart(new THREE.CylinderGeometry(0.035, 0.045, 0.85, 10), "#3a3f47", x, 1.3, -0.55);  // 街灯の柱
    const lamp = addPart(new THREE.SphereGeometry(0.11, 18, 14), "#ffd166", x, 1.8, -0.55, 0.4);
    (lamp.material as THREE.MeshStandardMaterial).emissive = new THREE.Color("#ffb056");
    (lamp.material as THREE.MeshStandardMaterial).emissiveIntensity = 1.6;
  }
  for (const px of [-2.2, 0, 2.2])
    addPart(new THREE.CylinderGeometry(0.17, 0.2, 0.75, 14), "#7d838b", px, 0.32, 0);        // 橋脚
  // 川
  const river = new THREE.Mesh(new THREE.PlaneGeometry(13, 5), new THREE.MeshStandardMaterial({ color: "#2e6b8a", roughness: 0.2 }));
  river.rotation.x = -Math.PI / 2; river.position.y = 0.02; river.receiveShadow = true;
  group.add(river);
  let bendDeg = 0;
  return { group,
    update(t, on) {
      const bend = on ? (0.25 + pp(phase(t)) * 0.75) * 1.66 : 0; // 最大 95°
      bendDeg = bend * 180 / Math.PI;
      const R = bend > 0.001 ? 6 / bend : 1e6;
      for (const part of parts) {
        const pos = part.mesh.geometry.attributes.position as THREE.BufferAttribute;
        for (let i = 0; i < pos.count; i++) {
          const x = part.base[i * 3]! + part.ox;
          const y = part.base[i * 3 + 1]! + part.oy;
          const z = part.base[i * 3 + 2]! + part.oz;
          if (bend > 0.001) {
            const a = x / R;
            const rr = R + (y - 0.75);
            pos.setXYZ(i, Math.sin(a) * rr, 0.75 + (Math.cos(a) - 1) * R + (y - 0.75) * Math.cos(a) + Math.abs(Math.sin(a)) * 0.0, z + (1 - Math.cos(a)) * 0.0);
            // 上の式だと端が下がるので、弧の中心を上へずらして持ち上げる
            pos.setY(i, pos.getY(i) + (1 - Math.cos(bend / 2)) * R * 0.92);
          } else {
            pos.setXYZ(i, x, y, z);
          }
        }
        pos.needsUpdate = true;
        part.mesh.geometry.computeVertexNormals();
      }
    },
    readout(_t, on) {
      return [`曲げ角 ${bendDeg.toFixed(0)}° · 橋の長さ 6m`,
              on ? "座標ごと曲げて断面を保つ" : "まっすぐな橋"];
    } };
}
