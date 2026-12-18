/* 水面の波と岸での反射（Three.js）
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
  const W = 5.6, D = 3.8;
  // 池の縁と底
  group.add(box(W + 0.5, 0.34, D + 0.5, "#7d7466", 0, 0.17, 0));
  group.add(box(W + 0.1, 0.36, D + 0.1, "#2e5a66", 0, 0.19, 0));
  const NX = 72, NZ = 48;
  const geo = new THREE.PlaneGeometry(W, D, NX, NZ);
  geo.rotateX(-Math.PI / 2);
  const waterMat = new THREE.MeshPhysicalMaterial({ color: "#3d8aa6", roughness: 0.12, metalness: 0, transparent: true, opacity: 0.88, clearcoat: 0.7 });
  const water = new THREE.Mesh(geo, waterMat);
  water.position.y = 0.4; water.receiveShadow = true;
  group.add(water);
  // アヒル
  const duck = new THREE.Group();
  const bodyD = sph(0.19, "#f2c14e", 0, 0.1, 0); bodyD.scale.set(1.2, 0.85, 0.95); duck.add(bodyD);
  duck.add(sph(0.12, "#f2c14e", 0.17, 0.27, 0));
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.13, 12), std("#e4572e", 0.6));
  beak.position.set(0.31, 0.26, 0); beak.rotation.z = -Math.PI / 2; duck.add(beak);
  duck.position.set(1.5, 0.42, 0.7);
  group.add(duck);
  // 石（落ちて波紋の中心になる）
  const stone = sph(0.09, "#6e6257", -1.1, 1.4, -0.4);
  group.add(stone);
  const waveH = (x: number, z: number, t: number, on: boolean) => {
    // 2 秒ごとに石が落ち、波紋が広がる。on は岸で反射した波（鏡像）も足す
    let h = 0;
    const sources: [number, number, number][] = [[-1.1, -0.4, 1]];
    if (on) {
      sources.push([-1.1, -D - 0.4 + 0.8, 0.75], [-1.1, D - 0.4 - 0.0, 0.75]);
      sources.push([-W - 1.1 + 1.4, -0.4, 0.75], [W - 1.1 - 0.2, -0.4, 0.75]);
      sources.push([1.5, 0.7, 0.35]);
    }
    for (let drop = 0; drop < 3; drop++) {
      const age = ((t / 2 - drop / 3) % 1 + 1) % 1 * 2;
      for (const [sx, sz, amp] of sources) {
        const d = Math.hypot(x - sx, z - sz);
        const front = age * 0.95;
        const env = Math.exp(-((d - front) ** 2) / 0.14) * Math.exp(-age * 0.75) * amp;
        h += Math.sin((d - front) * 16) * 0.045 * env;
      }
    }
    return h;
  };
  return { group,
    update(t, on) {
      const pos = geo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < pos.count; i++)
        pos.setY(i, waveH(pos.getX(i), pos.getZ(i), t, on));
      pos.needsUpdate = true;
      geo.computeVertexNormals();
      const dropPh = (t / 2) % 1;
      stone.position.y = dropPh < 0.16 ? 1.4 - (dropPh / 0.16) ** 2 * 1.0 : 0.36;
      stone.visible = dropPh < 0.2;
      duck.position.y = 0.42 + waveH(1.5, 0.7, t, on) * 0.9;
      duck.rotation.z = waveH(1.35, 0.7, t, on) * 2.2;
      duck.rotation.x = -waveH(1.5, 0.55, t, on) * 2.2;
    },
    readout(_t, on) {
      return ["波の速さ 約 0.95m/s · 石は 2 秒ごと",
              on ? "岸で反射して干渉する" : "波が岸で吸収されて消える"];
    } };
}
