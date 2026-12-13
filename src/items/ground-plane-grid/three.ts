// 地面の格子で距離を刻む(Three.js)
// 地面に等間隔の格子を引くと、奥ほど目が詰まって見える遠近の圧縮がそのまま距離の目盛りになる。物の足元が何マス目にあるかで位置が測れる。
import * as THREE from "three";

export const LOOP = 8;
/** 0 → 1 → 0 の往復(ループの頭と尻で一致) */
export const cycle = (t: number): number => 0.5 - 0.5 * Math.cos((2 * Math.PI * t) / LOOP);
/** カメラの横揺れ。視差で奥行きが読める */
export const swayX = (t: number): number => 0.35 * Math.cos((2 * Math.PI * t) / LOOP);
/** 並びの中の位置 0..1 */
export const depthT = (i: number, n: number): number => (n <= 1 ? 0 : i / (n - 1));
export const mat = (color: string, roughness = 0.5): THREE.MeshStandardMaterial =>
  new THREE.MeshStandardMaterial({ color, roughness, metalness: 0 });

export const GRID_STEP = 1.0;
export const GRID_FAR = -14;
export function createGroundGrid() {
  const group = new THREE.Group();
  const pts: THREE.Vector3[] = [];
  for (let x = -3; x <= 3; x += GRID_STEP) pts.push(new THREE.Vector3(x, 0.012, 2), new THREE.Vector3(x, 0.012, GRID_FAR));
  for (let z = 2; z >= GRID_FAR; z -= 2) pts.push(new THREE.Vector3(-3, 0.012, z), new THREE.Vector3(3, 0.012, z));
  const grid = new THREE.LineSegments(
    new THREE.BufferGeometry().setFromPoints(pts),
    new THREE.LineBasicMaterial({ color: "#3fd8c7", transparent: true, opacity: 0.75 }),
  );
  group.add(grid);
  const spots: [number, number][] = [[-1.5, 0], [1.5, -3], [-1, -6], [1, -9], [0, -12]];
  spots.forEach(([x, z], i) => {
    const block = new THREE.Mesh(
      new THREE.BoxGeometry(0.72, 0.72, 0.72),
      mat(i === 0 ? "#3fd8c7" : "#e4dfd6", 0.55),
    );
    block.position.set(x, 0.36, z);
    block.castShadow = block.receiveShadow = true;
    group.add(block);
  });
  return {
    group,
    update(_t: number, on: boolean) {
      grid.visible = on;
    },
  };
}
