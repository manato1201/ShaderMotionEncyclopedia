// 横移動(トラック)(Three.js)
// カメラの向きを変えずに横へ平行移動する。見る点も同じ量だけ移すので、視線の方向は一定のまま。
// 手前の物ほど画面の中で大きくずれ、奥の物ほど少ししかずれない(視差)。
import * as THREE from "three";

export type TruckSlide = {
  /** 横ずれ 0 のときのカメラ位置 */
  basePosition: THREE.Vector3;
  /** 横ずれ 0 のときの見る点。カメラと同じ量だけ横へ移る */
  baseTarget: THREE.Vector3;
  /** 横ずれの振幅(±この値まで動く) */
  amplitude: number;
  /** 往復 1 周の秒数 */
  loop: number;
  /** 画角(縦・度)。移動中も変えない */
  fov: number;
};

/** 時刻 t の横ずれ。-amplitude から始まり、loop 秒で 1 往復して戻る(cos なので端で速度が 0 になる) */
export function truckOffset(t: number, amplitude: number, loop: number): number {
  const x = ((t % loop) + loop) % loop;
  return -amplitude * Math.cos((2 * Math.PI * x) / loop);
}

/**
 * 横ずれ dx の位置にカメラを置く。見る点 target にも同じ dx を足すので、
 * カメラから見る点への向きは dx によらず一定になる。
 */
export function applyTruck(
  camera: THREE.PerspectiveCamera,
  target: THREE.Vector3,
  truck: TruckSlide,
  dx: number,
): void {
  camera.fov = truck.fov;
  camera.position.copy(truck.basePosition);
  camera.position.x += dx;
  target.copy(truck.baseTarget);
  target.x += dx;
  camera.lookAt(target);
  camera.updateProjectionMatrix();
}

/**
 * 横ずれ dx のとき、最初は視線の真ん中にあった物が画面の中でずれる角度(度)。
 * depth はカメラからその物までの奥行き方向の距離。符号は dx と逆向きになる。
 */
export function apparentShiftDeg(dx: number, depth: number): number {
  return -THREE.MathUtils.radToDeg(Math.atan(dx / depth));
}
