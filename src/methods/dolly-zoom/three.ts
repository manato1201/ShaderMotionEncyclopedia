// ドリーズーム(Three.js)
// 被写体の位置で画面に写る高さ H を一定に保ったまま、画角を変える。
// 距離は d = H / (2 · tan(画角 / 2)) で決まる。画角を狭めながら下がると、被写体の大きさは同じで背景だけが迫ってくる。
import * as THREE from "three";

export type DollyZoom = {
  /** 被写体(カメラが見る点) */
  subject: THREE.Vector3;
  /** 被写体からカメラへ向かう向き(長さ 1) */
  direction: THREE.Vector3;
  /** 被写体の位置で画面の縦に収める高さ */
  frameHeight: number;
  /** 画角(縦・度)の始まりと終わり */
  fovFrom: number;
  fovTo: number;
};

/** 画角(縦・度)のとき、被写体の位置で高さ H がちょうど収まる距離 */
export function distanceForFov(frameHeight: number, fovDeg: number): number {
  return frameHeight / (2 * Math.tan(THREE.MathUtils.degToRad(fovDeg) / 2));
}

/** 進み具合 u(0..1)の位置にカメラを置く。画角と距離を同時に変える */
export function applyDollyZoom(
  camera: THREE.PerspectiveCamera,
  dz: DollyZoom,
  u: number,
): void {
  const fov = THREE.MathUtils.lerp(dz.fovFrom, dz.fovTo, u);
  camera.fov = fov;
  camera.position
    .copy(dz.subject)
    .addScaledVector(dz.direction, distanceForFov(dz.frameHeight, fov));
  camera.lookAt(dz.subject);
  camera.updateProjectionMatrix();
}

/** 比較用: 距離は固定のまま画角だけを変える(ふつうのズーム) */
export function applyZoomOnly(
  camera: THREE.PerspectiveCamera,
  dz: DollyZoom,
  u: number,
): void {
  camera.fov = THREE.MathUtils.lerp(dz.fovFrom, dz.fovTo, u);
  camera.position
    .copy(dz.subject)
    .addScaledVector(dz.direction, distanceForFov(dz.frameHeight, dz.fovFrom));
  camera.lookAt(dz.subject);
  camera.updateProjectionMatrix();
}

/** 6 秒のループ: 0.6s 止まる → 2.4s かけて寄る → 0.6s 止まる → 2.4s かけて戻る */
export function dollyZoomProgress(t: number): number {
  const s = (a: number, b: number, x: number) => {
    const v = Math.min(1, Math.max(0, (x - a) / (b - a)));
    return v * v * (3 - 2 * v);
  };
  const x = ((t % 6) + 6) % 6;
  return x < 3.6 ? s(0.6, 3.0, x) : 1 - s(3.6, 6.0, x);
}
