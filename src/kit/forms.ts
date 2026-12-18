/* 主役になる形。丸と箱を並べる代わりに、輪郭に起伏のある形を 1 つ大きく置くために使う。
   どれも原点を底の中心(y=0 が接地面)に置く。 */
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import type { Materials } from "./materials";

/** 壺の輪郭 [半径, 高さ](高さ 1.3)。底 → 胴 → くびれ → 口の内側 */
const VASE: [number, number][] = [
  [0.0, 0.0],
  [0.27, 0.0],
  [0.31, 0.035],
  [0.44, 0.17],
  [0.53, 0.4],
  [0.51, 0.6],
  [0.39, 0.79],
  [0.23, 0.95],
  [0.19, 1.08],
  [0.23, 1.2],
  [0.31, 1.29],
  [0.285, 1.31],
  [0.22, 1.27],
  [0.14, 1.12],
  [0.0, 1.1],
];
const VASE_HEIGHT = 1.31;

/** 壺。from..to(高さの割合 0..1)で一部の帯だけを作れる(素材を帯ごとに変える見本用) */
export function vaseGeometry(
  from = 0,
  to = 1,
  segments = 96,
): THREE.LatheGeometry {
  const curve = new THREE.SplineCurve(
    VASE.map(([r, y]) => new THREE.Vector2(r, y)),
  );
  const all = curve.getPoints(160);
  for (const p of all) p.x = Math.max(0, p.x);
  // 外側の輪郭(高さが単調に増える部分)を高さで切り出し、口の内側は最後の帯に含める
  let top = 0;
  all.forEach((p, i) => {
    if (p.y > all[top]!.y) top = i;
  });
  const cut = (f: number) => {
    if (f <= 0) return 0;
    if (f >= 1) return all.length - 1;
    const i = all.findIndex((p, k) => k <= top && p.y >= f * VASE_HEIGHT);
    return i < 0 ? top : i;
  };
  return new THREE.LatheGeometry(all.slice(cut(from), cut(to) + 1), segments);
}

/** 静物(壺・果物の鉢・積んだ本)。色の違いで加工の効き方が読めるようにする。幅およそ 1.7 */
export function stillLife(mat: Materials): THREE.Group {
  const g = new THREE.Group();
  g.name = "still-life";
  const add = (
    geo: THREE.BufferGeometry,
    m: THREE.Material,
    x: number,
    y: number,
    z: number,
  ) => {
    const mesh = new THREE.Mesh(geo, m);
    mesh.position.set(x, y, z);
    mesh.castShadow = mesh.receiveShadow = true;
    g.add(mesh);
    return mesh;
  };
  // 壺(青)と金の帯
  add(vaseGeometry(), mat.ceramic("#2f6db5"), -0.28, 0, -0.22);
  const band = add(
    new THREE.TorusGeometry(0.205, 0.022, 10, 64),
    mat.metal("#e8c46a"),
    -0.28,
    1.05,
    -0.22,
  );
  band.rotation.x = Math.PI / 2;
  // 浅い鉢
  const bowl = new THREE.LatheGeometry(
    (
      [
        [0.0, 0.0],
        [0.17, 0.0],
        [0.3, 0.07],
        [0.37, 0.17],
        [0.345, 0.175],
        [0.27, 0.09],
        [0.0, 0.06],
      ] as const
    ).map(([r, y]) => new THREE.Vector2(r, y)),
    72,
  );
  add(bowl, mat.ceramic("bone"), 0.42, 0, 0.22);
  // 果物: 上下にへこみのある実(赤・橙・黄緑)と軸
  const fruit = new THREE.SplineCurve(
    (
      [
        [0.0, 0.025],
        [0.07, 0.0],
        [0.125, 0.06],
        [0.135, 0.13],
        [0.095, 0.205],
        [0.035, 0.215],
        [0.0, 0.19],
      ] as const
    ).map(([r, y]) => new THREE.Vector2(r, y)),
  ).getPoints(32);
  for (const p of fruit) p.x = Math.max(0, p.x);
  const fruits: [string, number, number, number, number][] = [
    ["#d63a2f", 0.33, 0.09, 0.2, 0.12],
    ["#f08c1e", 0.55, 0.11, 0.26, -0.3],
    ["#9ab83a", 0.43, 0.19, 0.19, 0.25],
  ];
  for (const [color, x, y, z, tilt] of fruits) {
    const f = add(
      new THREE.LatheGeometry(fruit, 40),
      mat.plastic(color),
      x,
      y,
      z,
    );
    f.rotation.z = tilt;
    const stem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.008, 0.012, 0.07, 8),
      mat.matte("#4a3320"),
    );
    stem.position.y = 0.22;
    f.add(stem);
  }
  // 積んだ本(紫・緑・黄)
  const books: [string, number, number, number][] = [
    ["#7a4fd0", 0.5, 0.09, 0.1],
    ["#2fae72", 0.45, 0.08, -0.14],
    ["#e8c832", 0.4, 0.075, 0.24],
  ];
  let y = 0;
  for (const [color, w, h, turn] of books) {
    const b = add(
      new RoundedBoxGeometry(w, h, w * 0.72, 3, 0.012),
      mat.matte(color),
      0.36,
      y + h / 2,
      -0.42,
    );
    b.rotation.y = turn;
    y += h;
  }
  return g;
}
