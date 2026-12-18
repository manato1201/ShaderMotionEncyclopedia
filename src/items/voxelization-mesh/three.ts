// Voxel化(ボクセル化)(Three.js)
// 静物の形の内側判定を格子の中心で評価し、入ったセルに立方体を置く。
// 壺は輪郭の半径、果物は球、本は箱として判定する。立方体はインスタンシングで
// まとめて描くので数千個でも軽い。色は部位ごとに元の色を引く。
import * as THREE from "three";

export const LOOP = 8;

/** 壺の輪郭: 高さ y(0..1.31)での半径。kit/forms の壺に合わせた近似 */
function vaseRadius(y: number): number {
  const prof: [number, number][] = [
    [0.0, 0.27], [0.17, 0.44], [0.4, 0.53], [0.6, 0.51],
    [0.79, 0.39], [0.95, 0.23], [1.08, 0.19], [1.2, 0.23], [1.31, 0.30],
  ];
  if (y < 0 || y > 1.31) return -1;
  for (let i = 1; i < prof.length; i++) {
    const [y1, r1] = prof[i]!;
    const [y0, r0] = prof[i - 1]!;
    if (y <= y1) return r0 + ((r1 - r0) * (y - y0)) / Math.max(y1 - y0, 1e-5);
  }
  return 0.3;
}

/** 点が静物のどこに入るか。入らなければ null、入れば色を返す */
function insideColor(x: number, y: number, z: number): THREE.Color | null {
  // 壺(中心 -0.28, -0.22)
  const vr = vaseRadius(y);
  if (vr > 0 && Math.hypot(x + 0.28, z + 0.22) < vr) {
    return new THREE.Color(y > 0.98 && y < 1.12 ? "#e8c46a" : "#2f6db5");
  }
  // 果物の鉢と果物(中心 0.42, 0.22)
  if (y < 0.18 && Math.hypot(x - 0.42, z - 0.22) < 0.17 + y * 1.1) {
    return new THREE.Color("#e4dfd6");
  }
  const fruits: [string, number, number, number][] = [
    ["#d63a2f", 0.33, 0.22, 0.2],
    ["#f08c1e", 0.55, 0.24, 0.26],
    ["#9ab83a", 0.43, 0.32, 0.19],
  ];
  for (const [hex, fx, fy, fz] of fruits) {
    if (Math.hypot(x - fx, (y - fy) * 1.15, z - fz) < 0.135) return new THREE.Color(hex);
  }
  // 積んだ本(中心 0.36, -0.42)
  const books: [string, number, number][] = [
    ["#7a4fd0", 0.5, 0.09],
    ["#2fae72", 0.45, 0.08],
    ["#e8c832", 0.4, 0.075],
  ];
  let by = 0;
  for (const [hex, w, h] of books) {
    if (y >= by && y < by + h && Math.abs(x - 0.36) < w / 2 && Math.abs(z + 0.42) < w * 0.36) {
      return new THREE.Color(hex);
    }
    by += h;
  }
  return null;
}

/** 格子間隔 cell で静物をボクセル化したインスタンシングメッシュ */
export function buildVoxels(cell = 0.075): THREE.InstancedMesh {
  const cells: { x: number; y: number; z: number; color: THREE.Color }[] = [];
  for (let x = -0.95; x < 0.95; x += cell) {
    for (let y = cell / 2; y < 1.35; y += cell) {
      for (let z = -0.85; z < 0.75; z += cell) {
        const color = insideColor(x, y, z);
        if (color) cells.push({ x, y, z, color });
      }
    }
  }
  const geo = new THREE.BoxGeometry(cell * 0.94, cell * 0.94, cell * 0.94);
  const mat = new THREE.MeshStandardMaterial({ roughness: 0.55, metalness: 0 });
  const mesh = new THREE.InstancedMesh(geo, mat, cells.length);
  const m4 = new THREE.Matrix4();
  cells.forEach((c, i) => {
    m4.makeTranslation(c.x, c.y, c.z);
    mesh.setMatrixAt(i, m4);
    mesh.setColorAt(i, c.color);
  });
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}
