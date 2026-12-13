// 並走して追う(Three.js)
// 対象とカメラに同じ横移動を与えると、相対位置が一定に保たれて対象は画面の同じ場所に留まる。
// 背景と手前の物だけが流れるので、移動の速さと奥行きが伝わる。
import * as THREE from "three";

/** 対象の往復の振幅(x は -3.2 .. 3.2) */
export const TRACK_AMPLITUDE = 3.2;
/** 往復の周期(秒) */
export const TRACK_PERIOD = 6;
/** カメラの高さと、対象の面(z 0)からの距離 */
export const CAMERA_HEIGHT = 1.8;
export const CAMERA_Z = 6.5;
/** カメラが見る高さ(マネキンの胸のあたり) */
export const SUBJECT_Y = 1.05;
/** 画角(縦・度) */
export const CAMERA_FOV = 42;

/** 時刻 t(秒)の対象の x。周期 6s の sin で往復する */
export function subjectXAt(t: number): number {
  return TRACK_AMPLITUDE * Math.sin((2 * Math.PI * t) / TRACK_PERIOD);
}

/** 時刻 t のカメラの x。on のとき対象と同じ x で並走し、off のとき 0 に固定する */
export function cameraXAt(t: number, on: boolean): number {
  return on ? subjectXAt(t) : 0;
}

/**
 * カメラと見る点を時刻 t・比較の状態 on に合わせて置く。対象の x を返す。
 * on ではカメラも対象と同じ x へ動くので相対位置は一定。off ではカメラと見る点が固定される。
 */
export function applyTrackingFollow(
  camera: THREE.PerspectiveCamera,
  target: THREE.Vector3,
  t: number,
  on: boolean,
): number {
  const subjectX = subjectXAt(t);
  camera.position.set(cameraXAt(t, on), CAMERA_HEIGHT, CAMERA_Z);
  camera.fov = CAMERA_FOV;
  target.set(on ? subjectX : 0, SUBJECT_Y, 0);
  camera.lookAt(target);
  camera.updateProjectionMatrix();
  return subjectX;
}
