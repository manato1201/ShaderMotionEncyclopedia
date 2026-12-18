/* 人型の部品の形。どれも CapsuleGeometry(r, len) と同じ外寸(中心が原点、軸は y、
   高さ len + 2r)なので、カプセルを置いていた場所にそのまま差し替えられる。
   素材と動かし方は呼ぶ側のまま。+y が胴に近い側(肩・腰)。 */
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

/** 断面。[下からの割合 0..1, 半径(r の何倍か)] を滑らかにつないで回す */
function turned(
  r: number,
  len: number,
  profile: [number, number][],
  segments = 20,
): THREE.BufferGeometry {
  const h = len + r * 2;
  const pts = new THREE.SplineCurve(
    profile.map(([f, k]) => new THREE.Vector2(k * r, (f - 0.5) * h)),
  ).getPoints(profile.length * 5);
  for (const p of pts) p.x = Math.max(0, p.x);
  return new THREE.LatheGeometry(pts, segments);
}

/** 先細りの一節(太もも・すね・上腕・前腕など)。両端が少し張り、関節が読める */
export function limbGeometry(
  r: number,
  len: number,
  toe: Toe = null,
): THREE.BufferGeometry {
  const part = turned(r, len, [
    [0, 0],
    [0.03, 0.6],
    [0.1, 0.84],
    [0.2, 0.7],
    [0.5, 0.92],
    [0.72, 1.06],
    [0.9, 0.98],
    [0.97, 0.72],
    [1, 0],
  ]);
  return withToe(part, r, len, toe);
}

/** 1 本で肩から手先まで(ひじのくびれ・手首・手) */
export function armGeometry(r: number, len: number): THREE.BufferGeometry {
  return turned(r, len, [
    [0, 0],
    [0.025, 0.66],
    [0.08, 0.9],
    [0.14, 0.52],
    [0.19, 0.6],
    [0.36, 0.92],
    [0.49, 0.68],
    [0.54, 0.8],
    [0.62, 0.78],
    [0.8, 1.02],
    [0.91, 1.34],
    [0.975, 0.95],
    [1, 0],
  ]);
}

/** 足先の向き。"z" は腕が ±x に並ぶ体(+z が前)、"x" は ±z に並ぶ体(+x が前) */
export type Toe = "z" | "x" | null;

/** 節の下端に足先を合体させる(1 つの形にするので、素材も影も節と同じになる) */
function withToe(
  part: THREE.BufferGeometry,
  r: number,
  len: number,
  toe: Toe,
): THREE.BufferGeometry {
  if (!toe) return part;
  const h = len + r * 2;
  const shoe = new RoundedBoxGeometry(r * 1.55, r * 0.95, r * 2.9, 3, r * 0.4);
  shoe.translate(0, 0, r * 0.75);
  if (toe === "x") shoe.rotateY(Math.PI / 2);
  shoe.translate(0, -h / 2 + r * 0.48, 0);
  const body = part.toNonIndexed();
  const flat = shoe.index ? shoe.toNonIndexed() : shoe.clone();
  const merged = mergeGeometries([body, flat])!;
  part.dispose();
  body.dispose();
  flat.dispose();
  shoe.dispose();
  return merged;
}

/** 1 本で腰から足元まで(ひざのくびれ・足首・足先) */
export function legGeometry(
  r: number,
  len: number,
  toe: Toe = "z",
): THREE.BufferGeometry {
  const leg = turned(r, len, [
    [0, 0],
    [0.015, 0.5],
    [0.06, 0.6],
    [0.13, 0.62],
    [0.3, 0.94],
    [0.45, 0.66],
    [0.5, 0.82],
    [0.56, 0.76],
    [0.76, 1.06],
    [0.93, 1.14],
    [0.98, 0.78],
    [1, 0],
  ]);
  return withToe(leg, r, len, toe);
}

/** 胴(+y が肩)。腰・くびれ・胸・肩の起伏を持つ */
export function torsoGeometry(r: number, len: number): THREE.BufferGeometry {
  return turned(
    r,
    len,
    [
      [0, 0],
      [0.035, 0.66],
      [0.14, 0.88],
      [0.33, 0.76],
      [0.55, 0.94],
      [0.74, 1.09],
      [0.87, 1.0],
      [0.955, 0.6],
      [1, 0],
    ],
    32,
  );
}
