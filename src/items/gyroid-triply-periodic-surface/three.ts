/* ジャイロイド格子(Three.js)
   3Dプリントでよく使う周期構造の実物。ジャイロイドの陰関数 |f| < 厚み の帯を
   マーチングテトラヘドラで立体化し、立方体のブロックとして台座に置く。
   on=格子ブロック / off=同じ大きさの中身の詰まった塊。ゆっくり回して
   どの方向から見ても同じ周期で穴が続くことを見せる。 */
import * as THREE from "three";

export const LOOP = 10;
const SIZE = 1.55; // ブロックの一辺
const CELLS = 3; // 1 辺あたりの周期数

/** ジャイロイドの陰関数。0 の面が極小曲面の近似になる */
function gyroid(x: number, y: number, z: number): number {
  const s = (CELLS * Math.PI * 2) / SIZE;
  const px = x * s, py = y * s, pz = z * s;
  return Math.sin(px) * Math.cos(py) + Math.sin(py) * Math.cos(pz) + Math.sin(pz) * Math.cos(px);
}

/** |f| - thick < 0 の領域の表面を、四面体分割で抽出する */
function buildGyroidGeometry(thick: number): THREE.BufferGeometry {
  const N = 44; // 格子の分割数
  const step = SIZE / N;
  const field = new Float32Array((N + 1) * (N + 1) * (N + 1));
  const idx = (i: number, j: number, k: number): number => (k * (N + 1) + j) * (N + 1) + i;
  for (let k = 0; k <= N; k++) {
    for (let j = 0; j <= N; j++) {
      for (let i = 0; i <= N; i++) {
        const x = -SIZE / 2 + i * step;
        const y = -SIZE / 2 + j * step;
        const z = -SIZE / 2 + k * step;
        field[idx(i, j, k)] = Math.abs(gyroid(x, y, z)) - thick;
      }
    }
  }
  const positions: number[] = [];
  // 立方体の 6 分割(主対角線を共有する四面体)
  const corner: [number, number, number][] = [
    [0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0],
    [0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1],
  ];
  const tets: [number, number, number, number][] = [
    [0, 1, 2, 6], [0, 2, 3, 6], [0, 3, 7, 6],
    [0, 7, 4, 6], [0, 4, 5, 6], [0, 5, 1, 6],
  ];
  const P = (i: number, j: number, k: number, c: number): [number, number, number] => [
    -SIZE / 2 + (i + corner[c]![0]) * step,
    -SIZE / 2 + (j + corner[c]![1]) * step,
    -SIZE / 2 + (k + corner[c]![2]) * step,
  ];
  const lerpP = (
    a: [number, number, number], b: [number, number, number],
    fa: number, fb: number,
  ): [number, number, number] => {
    const t = fa / (fa - fb);
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  };
  const tri = (a: number[], b: number[], c: number[]): void => {
    positions.push(...a, ...b, ...c);
  };
  for (let k = 0; k < N; k++) {
    for (let j = 0; j < N; j++) {
      for (let i = 0; i < N; i++) {
        const vals = corner.map((c) => field[idx(i + c[0], j + c[1], k + c[2])]!);
        for (const tet of tets) {
          const inside = tet.filter((c) => vals[c]! < 0);
          const outside = tet.filter((c) => vals[c]! >= 0);
          if (inside.length === 0 || inside.length === 4) continue;
          const cut = (a: number, b: number): [number, number, number] =>
            lerpP(P(i, j, k, a), P(i, j, k, b), vals[a]!, vals[b]!);
          if (inside.length === 1) {
            const a = inside[0]!;
            tri(cut(a, outside[0]!), cut(a, outside[1]!), cut(a, outside[2]!));
          } else if (inside.length === 3) {
            const a = outside[0]!;
            tri(cut(a, inside[0]!), cut(a, inside[2]!), cut(a, inside[1]!));
          } else {
            const [a, b] = inside as [number, number];
            const [c, d] = outside as [number, number];
            const pac = cut(a, c), pad = cut(a, d), pbc = cut(b, c), pbd = cut(b, d);
            tri(pac, pbc, pbd);
            tri(pac, pbd, pad);
          }
        }
      }
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.computeVertexNormals();
  return geo;
}

export type Gyroid = {
  group: THREE.Group;
  state: { triangles: number };
  update(t: number, on: boolean): void;
};

export function createGyroid(): Gyroid {
  const group = new THREE.Group();
  const lattice = new THREE.Mesh(
    buildGyroidGeometry(0.42),
    new THREE.MeshStandardMaterial({
      color: "#e8e2d4", roughness: 0.5, side: THREE.DoubleSide,
    }),
  );
  lattice.castShadow = true;
  lattice.receiveShadow = true;
  const solid = new THREE.Mesh(
    new THREE.BoxGeometry(SIZE, SIZE, SIZE),
    new THREE.MeshStandardMaterial({ color: "#e8e2d4", roughness: 0.5 }),
  );
  solid.castShadow = true;
  solid.receiveShadow = true;
  const block = new THREE.Group();
  block.add(lattice, solid);
  block.position.y = 0.42 + SIZE / 2;
  group.add(block);

  const pedestal = new THREE.Mesh(
    new THREE.CylinderGeometry(1.05, 1.18, 0.42, 56),
    new THREE.MeshStandardMaterial({ color: "#2a2d33", roughness: 0.85 }),
  );
  pedestal.position.y = 0.21;
  pedestal.castShadow = true;
  pedestal.receiveShadow = true;
  group.add(pedestal);
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.92, 0.014, 10, 80),
    new THREE.MeshStandardMaterial({
      color: "#0c0e11", emissive: "#3fd8c7", emissiveIntensity: 1.8, roughness: 0.6,
    }),
  );
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.425;
  group.add(ring);

  const triangles = lattice.geometry.attributes.position!.count / 3;
  return {
    group,
    state: { triangles },
    update(t, on) {
      const ph = ((t / LOOP) % 1 + 1) % 1;
      block.rotation.y = ph * Math.PI * 2; // 1 ループで 1 周
      block.position.y = 0.42 + SIZE / 2 + Math.sin(ph * Math.PI * 4) * 0.03;
      lattice.visible = on;
      solid.visible = !on;
    },
  };
}
