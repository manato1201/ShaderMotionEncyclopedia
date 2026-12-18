/* スローモーション（水滴の跳ね返り）（Three.js）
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
  // 水槽
  const tank = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.55, 0.62, 48, 1, true),
    new THREE.MeshPhysicalMaterial({ color: "#cfe4ea", transparent: true, opacity: 0.28, roughness: 0.08, side: THREE.DoubleSide }));
  tank.position.y = 0.36; group.add(tank);
  const water = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 0.1, 48),
    new THREE.MeshPhysicalMaterial({ color: "#3d8aa6", roughness: 0.1, clearcoat: 0.8 }));
  water.position.y = 0.6; water.receiveShadow = true; group.add(water);
  group.add(cyl(1.62, 1.68, 0.1, "#3a3f47", 0, 0.05, 0, 48));
  // 水滴・水柱・王冠のしぶき
  const dropMat = new THREE.MeshPhysicalMaterial({ color: "#7fc4dd", roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.92 });
  const drop = new THREE.Mesh(new THREE.SphereGeometry(0.17, 28, 22), dropMat);
  drop.castShadow = true; group.add(drop);
  const column = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.16, 1, 20), dropMat);
  column.castShadow = true; group.add(column);
  const crown: THREE.Mesh[] = [];
  for (let i = 0; i < 18; i++) {
    const s = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 10), dropMat);
    crown.push(s); group.add(s);
  }
  const ripple = new THREE.Mesh(new THREE.RingGeometry(0.3, 0.36, 48),
    new THREE.MeshBasicMaterial({ color: "#dff3ee", transparent: true, opacity: 0.6, side: THREE.DoubleSide }));
  ripple.rotation.x = -Math.PI / 2; ripple.position.y = 0.66; group.add(ripple);
  let eventMs = 0;
  return { group,
    update(t, on) {
      const ph = phase(t);
      // on: ループ全体で現象を見せる / off: 最初の 6% で終わり、残りは静止
      const u = on ? ph : clamp(ph / 0.06);
      eventMs = u * 120;
      const surfY = 0.65;
      if (u < 0.3) { // 落下
        const k = u / 0.3;
        drop.visible = true;
        drop.position.set(0, 2.5 - k * k * (2.5 - surfY - 0.1), 0);
        drop.scale.set(1 - k * 0.15, 1 + k * 0.35, 1 - k * 0.15);
        column.visible = false;
        crown.forEach((s) => { s.visible = false; });
        ripple.visible = false;
      } else if (u < 0.55) { // 王冠のしぶき
        const k = (u - 0.3) / 0.25;
        drop.visible = false; column.visible = false;
        crown.forEach((s, i) => {
          const a = i / crown.length * TAU;
          const rad = 0.16 + k * 0.62;
          s.visible = true;
          s.position.set(Math.cos(a) * rad, surfY + Math.sin(k * Math.PI) * 0.42, Math.sin(a) * rad);
          s.scale.setScalar(1 - k * 0.4);
        });
        ripple.visible = true;
        ripple.scale.setScalar(0.6 + k * 2.6);
        (ripple.material as THREE.MeshBasicMaterial).opacity = 0.6 * (1 - k);
      } else { // 水柱が立ち上がり、球が持ち上がる
        const k = (u - 0.55) / 0.45;
        const rise = Math.sin(clamp(k * 1.15) * Math.PI * 0.62);
        const h = 0.12 + rise * 0.73;
        column.visible = true;
        column.scale.set(1 - rise * 0.35, h, 1 - rise * 0.35);
        column.position.y = surfY + h / 2;
        drop.visible = true;
        drop.position.set(0, surfY + h + 0.13, 0);
        drop.scale.set(0.92, 1.08, 0.92);
        crown.forEach((s, i) => {
          const a = i / crown.length * TAU;
          s.visible = k < 0.5;
          s.position.set(Math.cos(a) * 0.85, surfY + 0.05, Math.sin(a) * 0.85);
        });
        ripple.visible = true;
        ripple.scale.setScalar(3.2 + k * 1.2);
        (ripple.material as THREE.MeshBasicMaterial).opacity = 0.35 * (1 - k);
      }
    },
    readout(_t, on) {
      return [`現象の時刻 ${eventMs.toFixed(0)}ms / 120ms`,
              on ? "時間倍率 約 1/20 で観察できる" : "実時間では一瞬で終わる"];
    } };
}
