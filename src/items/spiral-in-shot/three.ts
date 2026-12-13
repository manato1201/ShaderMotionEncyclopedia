// 螺旋に寄る(スパイラルイン)(Three.js)
// 被写体のまわりを回り込みながら、同時に距離を縮めていく。背景が回転しながら迫るので、直線に寄る場合より立体感と勢いが出る。
import * as THREE from "three";

export type Pose = {
  position: THREE.Vector3;
  target: THREE.Vector3;
  /** 縦の画角(度) */
  fov: number;
  /** 視線の軸のまわりの傾き(度)。省略時は 0(水平) */
  roll?: number;
};

const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
/** smoothstep(a, b, x) */
const ss = (a: number, b: number, x: number) => {
  const s = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return s * s * (3 - 2 * s);
};

/** ループ内の進み具合 u(0 → 1 → 0)。前半で動き、後半で戻るので頭と尻がつながる */
export function progress(t: number): number {
  const ph = (((t % 8) + 8) % 8) / 8;
  return ss(0.08, 0.46, ph) * (1 - ss(0.58, 0.96, ph));
}

/** 時刻 t のカメラの位置・見る点・画角。on = 技法あり、off = 比較の普通の撮り方 */
export function poseAt(t: number, on: boolean): Pose {
  const u = progress(t);
  const ph = (((t % 8) + 8) % 8) / 8;
  const ang = 2 * Math.PI * ph;
  void u; void ph; void ang;
  const az = on ? lerp(-140, 130, u) * Math.PI / 180 : 0;
  const r = lerp(6.0, 2.5, u);
  const y = on ? lerp(3.0, 1.35, u) : 1.6;
  return { position: v(Math.sin(az) * r, y, Math.cos(az) * r), target: v(0, 1.1, 0), fov: 40 };
}

/** Pose をカメラへ反映する。向き(lookAt)はビューアが行うので、ここでは位置・画角・見る点だけを決める
    (roll がある項目では、上向きを視線の軸のまわりに回す) */
export function applyPose(
  camera: THREE.PerspectiveCamera,
  target: THREE.Vector3,
  pose: Pose,
): void {
  camera.position.copy(pose.position);
  camera.fov = pose.fov;
  target.copy(pose.target);
  const fwd = pose.target.clone().sub(pose.position).normalize();
  camera.up.set(0, 1, 0).applyAxisAngle(fwd, THREE.MathUtils.degToRad(pose.roll ?? 0));
}
