// 周回ショット(Three.js)
// 対象を中心に保ったまま、カメラが一定の半径・高さでそのまわりを1周する。
// 角度 θ は時間に比例し、位置は x = 半径·sin(θ)、z = 半径·cos(θ)。θ=0 が正面(+Z 側)。
import * as THREE from "three";

export type OrbitShot = {
  /** 対象(カメラが見る点) */
  target: THREE.Vector3;
  /** 対象の真上・真下の軸からの水平距離 */
  radius: number;
  /** カメラの高さ(絶対値) */
  height: number;
  /** 画角(縦・度) */
  fov: number;
  /** 1周にかける秒数 */
  loopSeconds: number;
};

/** 時刻 t の角度(度)。0 が正面、90 で真横、360 で正面に戻る */
export function orbitAngleDeg(t: number, loopSeconds: number): number {
  const x = ((t % loopSeconds) + loopSeconds) % loopSeconds;
  return (x / loopSeconds) * 360;
}

/** 角度(度)の位置にカメラを置き、対象へ向ける */
function placeAtAngle(
  camera: THREE.PerspectiveCamera,
  shot: OrbitShot,
  angleDeg: number,
): void {
  const theta = THREE.MathUtils.degToRad(angleDeg);
  camera.fov = shot.fov;
  camera.position.set(
    shot.target.x + shot.radius * Math.sin(theta),
    shot.height,
    shot.target.z + shot.radius * Math.cos(theta),
  );
  camera.lookAt(shot.target);
  camera.updateProjectionMatrix();
}

/** 時刻 t の位置へカメラを置く(loopSeconds で360°回る) */
export function applyOrbitShot(
  camera: THREE.PerspectiveCamera,
  shot: OrbitShot,
  t: number,
): void {
  placeAtAngle(camera, shot, orbitAngleDeg(t, shot.loopSeconds));
}

/** 比較用: 正面(角度0)に固定したまま */
export function applyFrontFixed(
  camera: THREE.PerspectiveCamera,
  shot: OrbitShot,
): void {
  placeAtAngle(camera, shot, 0);
}
