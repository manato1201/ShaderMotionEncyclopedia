/* 風の流れ（岩を回り込む風と草のなびき）（Three.js）
   実物の表現として組む。絵は時間 t と比較の on だけで決まり、
   位相は t / 8 の小数部なのでループの頭と尻が一致する。 */
import * as THREE from "three";
import { bladeGeometry, terrain } from "../../kit/dressing";
import { rockGeometry } from "../../kit/nature";
import { createSprites } from "../../kit/sprites";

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
  const ground = terrain(16, 10, (x, z) => 0.05 * Math.sin(x * 1.1) * Math.sin(z * 0.9) + 0.012 * Math.sin(x * 4 + z * 3), "#4c5f34");
  group.add(ground);
  // 岩
  const rock = new THREE.Mesh(rockGeometry(4, 2), std("#6f6c66", 0.95));
  rock.position.set(0.3, 0.52, 0); rock.scale.set(1.05, 0.95, 0.9);
  rock.rotation.y = 0.7; rock.castShadow = rock.receiveShadow = true;
  group.add(rock);
  for (const [x, z, s, seed] of [[-2.6, -1.4, 0.45, 9], [2.9, 1.3, 0.28, 2], [-1.6, 1.7, 0.2, 6]] as const) {
    const small = new THREE.Mesh(rockGeometry(seed, 1), std("#77736d", 0.95));
    small.scale.setScalar(s); small.position.set(x, s * 0.45, z); small.castShadow = true; group.add(small);
  }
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
  // 風の粒: 短い帯を場の流れに沿って何本もつなぎ、曲がる筋にする
  const N = 240, SEG = 6;
  const streaks = createSprites(N * SEG, "streak", { additive: true });
  group.add(streaks);
  const air = new THREE.Color("#bfeee6");
  const r = rng(5);
  const seeds = Array.from({ length: N }, () => ({ off: r(), y: 0.25 + r() * 1.45, z: (r() - 0.5) * 4.6, sp: 1 }));
  // 草(なびく向きが場所で変わる)
  const GRASS = 2600;
  const grass = new THREE.InstancedMesh(bladeGeometry(), new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.85, side: THREE.DoubleSide }), GRASS);
  grass.receiveShadow = true;
  const roots: { x: number; z: number; h: number; turn: number }[] = [];
  const tint = new THREE.Color();
  for (let i = 0; i < GRASS; i++) {
    let x = -4.8 + r() * 9.6;
    const z = (r() - 0.5) * 5.2;
    if (Math.hypot(x - 0.3, z) < 1.05) x += x < 0.3 ? -1.1 : 1.1;
    roots.push({ x, z, h: 0.2 + r() * 0.24, turn: r() * Math.PI });
    grass.setColorAt(i, tint.set("#7fa04a").multiplyScalar(0.55 + r() * 0.75));
  }
  group.add(grass);
  const blade = new THREE.Object3D();
  const at = new THREE.Vector3(), dir = new THREE.Vector3();
  // 粒の道筋: x を主軸に、ずれを場で補正した近似
  const path = (s: { off: number; y: number; z: number }, x: number, ph: number, on: boolean): [number, number] => {
    let y = s.y, z = s.z;
    if (on) {
      const d2 = (x - 0.3) ** 2 + z ** 2;
      const push = Math.exp(-d2 / 1.7);
      z += Math.sign(z || 0.01) * push * 0.85;
      y += push * 0.35;
      const wake = Math.exp(-(((x - 1.9) ** 2) / 1.6 + (z ** 2) / 0.9));
      z += wake * Math.sin(x * 2.2 - ph * TAU * 2) * 0.3;
      y += wake * Math.cos(x * 2.2 - ph * TAU * 2) * 0.14;
    }
    return [y, z];
  };
  return { group,
    update(t, on) {
      const ph = phase(t);
      seeds.forEach((s, i) => {
        const u = (s.off + ph) % 1;
        const head = -5.2 + u * 10.4;
        const len = 0.45 + 0.5 * ((i * 7) % 11) / 11;
        for (let k = 0; k < SEG; k++) {
          const x = head - len * (1 - (k + 0.5) / SEG);
          const [y, z] = path(s, x, ph, on);
          const [y2, z2] = path(s, x + 0.05, ph, on);
          at.set(x, y, z);
          dir.set(0.05, y2 - y, z2 - z).normalize();
          const fade = Math.sin(Math.PI * u) * (0.12 + 0.88 * (k / (SEG - 1)) ** 1.6);
          streaks.put(i * SEG + k, at, 0.017, air, fade, 0, dir, (len / SEG / 0.017) * 0.75);
        }
      });
      streaks.done();
      for (let i = 0; i < GRASS; i++) {
        const g = roots[i]!;
        const [vx, , vz] = field(g.x, 0.4, g.z, on);
        const sway = 0.55 + Math.sin(ph * TAU * 3 + g.x * 1.4 + g.z * 0.7) * 0.2;
        blade.position.set(g.x, 0.02, g.z);
        blade.rotation.set(sway * vz, 0, -sway * vx);
        blade.rotateY(g.turn);
        blade.scale.setScalar(g.h);
        blade.updateMatrix();
        grass.setMatrixAt(i, blade.matrix);
      }
      grass.instanceMatrix.needsUpdate = true;
    },
    readout(_t, on) {
      return [`風の粒子 ${N} 個 · 風速 約1.1〜1.5m/s`,
              on ? "岩の後ろで渦 · 草も向きを変える" : "岩をすり抜ける不自然な風"];
    } };
}
