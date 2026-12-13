// 引いて見せる(プルバック)(Three.js)
// 被写体の近くからカメラを後ろへ引き、隠れていた周囲の柱や門を画面に入れていく。寄りで始めて空間の広さを見せる、場面の転換に使う動き。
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
  if (on) {
    const d = lerp(2.2, 6.0, u);
    return { position: v(0.08 * d, lerp(1.45, 2.6, u), d), target: v(0, 1.2, -0.3), fov: 40 };
  }
  return { position: v(0.18, 1.45, 2.2), target: v(0, 1.2, -0.3), fov: lerp(40, 78, u) };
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
