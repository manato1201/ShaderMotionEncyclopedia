// 層の視差(Three.js)
// カメラを横へ動かす(トラック)と、画面の上で物が流れる速さは「カメラからの距離 d に反比例」する。
//   画面の速さ ∝ カメラの速さ / d
// 3D ではカメラを動かすだけで自然に起きる。2D の重ね絵(背景の板を何枚も重ねる)では、
// 基準の層の距離 dRef に対して、層ごとの動かし方を factor = dRef / d にすると同じ見え方になる。
import * as THREE from "three";

/** カメラの横位置。cos で右端から左端へ行って戻る(ループの頭と尻で一致する) */
export function truckX(t: number, loop: number, amplitude: number): number {
  return amplitude * Math.cos((2 * Math.PI * t) / loop);
}

/** 2D の重ね絵の層の速さの倍率(基準の層 = 1。近い層ほど大きい) */
export function parallaxFactor(depth: number, refDepth: number): number {
  return refDepth / depth;
}

/**
 * 比較用(視差を消す): 層をカメラと一緒に camX · (1 − d / dRef) だけ動かすと、
 * どの層も基準の層と同じ速さで流れ、1 枚の絵を横に滑らせたように見える。
 */
export function sameSpeedOffset(
  camX: number,
  depth: number,
  refDepth: number,
): number {
  return camX * (1 - depth / refDepth);
}

/** カメラを横へ平行に動かす(向きは変えない)。target も同じだけ動かす */
export function applyTruck(
  camera: THREE.PerspectiveCamera,
  target: THREE.Vector3,
  base: { position: THREE.Vector3; target: THREE.Vector3 },
  x: number,
): void {
  camera.position.copy(base.position).setX(base.position.x + x);
  target.copy(base.target).setX(base.target.x + x);
}
