// 傾けた画面(ダッチアングル)(Three.js)
// カメラの位置と見る点は固定し、up ベクトルを視線の軸まわりに回す。
// 位置も向きの中心も変わらないのに、水平線と柱の垂直だけが画面の中で傾く。
import * as THREE from "three";

export type DutchAngle = {
  /** カメラの位置(固定) */
  position: THREE.Vector3;
  /** 見る点(固定) */
  target: THREE.Vector3;
  /** ロールの最大角(度)。±この角度まで傾く */
  maxRollDeg: number;
  /** 往復の周期(秒) */
  loop: number;
  /** 画角(縦・度) */
  fovDeg: number;
};

export const DUTCH_ANGLE: DutchAngle = {
  position: new THREE.Vector3(0, 1.8, 7),
  target: new THREE.Vector3(0, 1.2, 0),
  maxRollDeg: 18,
  loop: 6,
  fovDeg: 42,
};

/** 時刻 t のロール角(度)。on のとき sin で ±maxRollDeg を往復し、off では 0(水平) */
export function rollDegAt(t: number, on: boolean, cfg: DutchAngle): number {
  if (!on) return 0;
  return cfg.maxRollDeg * Math.sin((2 * Math.PI * t) / cfg.loop);
}

/** 固定した位置・見る点のまま、up ベクトルを視線の軸まわりに回してカメラを傾ける */
export function applyDutchAngle(
  camera: THREE.PerspectiveCamera,
  cfg: DutchAngle,
  t: number,
  on: boolean,
): number {
  const rollDeg = rollDegAt(t, on, cfg);
  const forward = cfg.target.clone().sub(cfg.position).normalize();
  camera.position.copy(cfg.position);
  camera.fov = cfg.fovDeg;
  // up を視線の軸まわりに回す。lookAt はこの up を基準に画面の上を決める
  camera.up
    .set(0, 1, 0)
    .applyAxisAngle(forward, THREE.MathUtils.degToRad(rollDeg));
  camera.lookAt(cfg.target);
  camera.updateProjectionMatrix();
  return rollDeg;
}
