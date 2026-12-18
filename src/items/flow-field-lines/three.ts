/* 風の流れ（岩を回り込む風と草のなびき）（Three.js）
   実物の表現として組む。絵は時間 t と比較の on だけで決まり、
   位相は t / 8 の小数部なのでループの頭と尻が一致する。 */
import * as THREE from "three";

export const LOOP = 8;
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
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(13, 7), std("#6d8a52", 1));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; group.add(ground);
  // 岩
  const rock = new THREE.Mesh(new THREE.IcosahedronGeometry(0.85, 1), std("#8d939b", 0.95));
  rock.position.set(0.3, 0.62, 0); rock.scale.set(1.15, 0.85, 0.95);
  rock.rotation.set(0.4, 0.7, 0.2); rock.castShadow = rock.receiveShadow = true;
  group.add(rock);
  const rock2 = new THREE.Mesh(new THREE.IcosahedronGeometry(0.45, 1), std("#7d838b", 0.95));
  rock2.position.set(-2.6, 0.3, -1.4); rock2.castShadow = true; group.add(rock2);
  // 流れの場: 岩を回り込む向きと速さ
  const field = (x: number, y: number, z: number, on: boolean): [number, number, number] => {
    if (!on) return [1, 0, 0];
    const dx = x - 0.3, dz = z, dy = y - 0.62;
    const d2 = dx * dx + dz * dz + dy * dy * 0.6;
    const push = Math.exp(-d2 / 1.5);
    let vx = 1 - push * 0.55, vy = push * dy * 0.9, vz = push * dz * 1.5;
    // 岩の後ろの渦
    const wake = Math.exp(-(((x - 1.9) ** 2) / 1.6 + (z ** 2) / 0.8 + ((y - 0.7) ** 2) / 0.8));
    vz += wake * Math.sin(x * 2.2) * 0.8;
    vy += wake * Math.cos(x * 2.2) * 0.35;
    vx -= wake * 0.35;
    const l = Math.hypot(vx, vy, vz) || 1;
    return [vx / l, vy / l, vz / l];
  };
  // 風の粒子（短い線状の箱を流れに沿わせる）
  const N = 240;
  const streaks = new THREE.InstancedMesh(new THREE.BoxGeometry(0.27, 0.015, 0.015),
    new THREE.MeshBasicMaterial({ color: "#dff3ee", transparent: true, opacity: 0.45 }), N);
  group.add(streaks);
  const r = rng(5);
  const seeds = Array.from({ length: N }, () => ({ off: r(), y: 0.25 + r() * 1.45, z: (r() - 0.5) * 4.6, sp: 0.85 + r() * 0.3 }));
  // 草（なびく向きが場所で変わる）
  const grass: THREE.Mesh[] = [];
  const grassMat = std("#4a7c40", 0.9);
  for (let i = 0; i < 90; i++) {
    const blade = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.42, 5), grassMat);
    blade.position.set(-4.6 + r() * 9.2, 0.21, (r() - 0.5) * 4.8);
    if (Math.hypot(blade.position.x - 0.3, blade.position.z) < 1.0) blade.position.x += 1.6;
    blade.castShadow = true;
    grass.push(blade); group.add(blade);
  }
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  return { group,
    update(t, on) {
      const ph = phase(t);
      seeds.forEach((s, i) => {
        // 位置は場に沿って少しずつ進めた近似（x を主軸に、ずれを場で補正）
        const u = (s.off + ph * s.sp) % 1;
        const x = -5.2 + u * 10.4; let y = s.y, z = s.z;
        if (on) {
          const d2 = (x - 0.3) ** 2 + z ** 2;
          const push = Math.exp(-d2 / 1.7);
          z += Math.sign(z || 0.01) * push * 0.85;
          y += push * 0.35;
          const wake = Math.exp(-(((x - 1.9) ** 2) / 1.6 + (z ** 2) / 0.9));
          z += wake * Math.sin(x * 2.2 - ph * TAU * 2) * 0.3;
          y += wake * Math.cos(x * 2.2 - ph * TAU * 2) * 0.14;
        }
        const [vx, vy, vz] = field(x, y, z, on);
        e.set(0, -Math.atan2(vz, vx), Math.atan2(vy, Math.hypot(vx, vz)));
        q.setFromEuler(e);
        m4.compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(1, 1, 1));
        streaks.setMatrixAt(i, m4);
      });
      streaks.instanceMatrix.needsUpdate = true;
      for (const blade of grass) {
        const [vx, , vz] = field(blade.position.x, 0.4, blade.position.z, on);
        const sway = 0.35 + Math.sin(ph * TAU * 3 + blade.position.x * 1.4) * 0.12;
        blade.rotation.z = -sway * vx;
        blade.rotation.x = sway * vz;
      }
    },
    readout(_t, on) {
      return [`風の粒子 ${N} 個 · 風速 約1.1〜1.5m/s`,
              on ? "岩の後ろで渦 · 草も向きを変える" : "岩をすり抜ける不自然な風"];
    } };
}
