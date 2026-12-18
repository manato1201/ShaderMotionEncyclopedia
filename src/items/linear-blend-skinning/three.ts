/* 線形ブレンドスキニング(関節の皮膚)(Three.js)
   頂点を2つの骨変換の重み付き平均で変形する最小構成。 */
import * as THREE from "three";

export const TAU = Math.PI * 2;
export const LOOP = 5;
export const BLEND_WIDTH = 0.55;
export const phase = (t: number): number => ((t / LOOP) % 1 + 1) % 1;
export const clamp = (x: number): number => Math.min(1, Math.max(0, x));
export const pingpong = (u: number): number => 1 - Math.abs(1 - 2 * u);

/** 肘位置からの距離で決まる前腕側の重み */
export function skinWeight(x: number, on: boolean): number {
  if (!on) return x > 0 ? 1 : 0;
  const k = clamp((x + BLEND_WIDTH) / (2 * BLEND_WIDTH));
  return k * k * (3 - 2 * k);
}

export type LinearBlendSkinning = { group: THREE.Group; update(t: number, on: boolean): void };

export function createLinearBlendSkinning(): LinearBlendSkinning {
  const group = new THREE.Group();
  const rings = 25;
  const sides = 10;
  const positions = new Float32Array(rings * sides * 3);
  const indices: number[] = [];
  for (let r = 0; r < rings - 1; r++) {
    for (let s = 0; s < sides; s++) {
      const a = r * sides + s;
      const b = r * sides + ((s + 1) % sides);
      const c = (r + 1) * sides + s;
      const d = (r + 1) * sides + ((s + 1) % sides);
      indices.push(a, c, b, b, c, d);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geo.setIndex(indices);
  const arm = new THREE.Mesh(
    geo,
    new THREE.MeshStandardMaterial({ color: "#d9a583", roughness: 0.65, side: THREE.DoubleSide }),
  );
  group.add(arm);
  return {
    group,
    update(t, on) {
      const bend = (0.25 + pingpong(phase(t)) * 1.15) * (on ? 1 : 1);
      for (let r = 0; r < rings; r++) {
        const x = -1.25 + (r / (rings - 1)) * 2.5;
        const w = skinWeight(x, on);
        for (let s = 0; s < sides; s++) {
          const ang = (s / sides) * TAU;
          const rad = 0.30 - Math.abs(x) * 0.045;
          const py = Math.cos(ang) * rad;
          const pz = Math.sin(ang) * rad;
          // 骨1(上腕):そのまま / 骨2(前腕):肘(原点)回りに回転
          const x2 = x * Math.cos(bend) - py * Math.sin(bend);
          const y2 = x * Math.sin(bend) + py * Math.cos(bend);
          const px = x * (1 - w) + x2 * w;
          const yy = py * (1 - w) + y2 * w;
          const i = (r * sides + s) * 3;
          positions[i] = px;
          positions[i + 1] = 1.15 + yy;
          positions[i + 2] = pz;
        }
      }
      geo.attributes.position!.needsUpdate = true;
      geo.computeVertexNormals();
    },
  };
}
