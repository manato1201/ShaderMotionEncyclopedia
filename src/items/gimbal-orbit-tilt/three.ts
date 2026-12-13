// ジンバルの回り込みと俯き(Three.js)
// 手持ちの揺れを消したまま被写体のまわりを回り込み、高さを変えて俯きを付ける。水平線は常に水平に保たれ、滑らかな弧と高さの変化だけが残る。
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
  const ph = (((t % 10) + 10) % 10) / 10;
  return ss(0.08, 0.46, ph) * (1 - ss(0.58, 0.96, ph));
}

/** 時刻 t のカメラの位置・見る点・画角。on = 技法あり、off = 比較の普通の撮り方 */
export function poseAt(t: number, on: boolean): Pose {
  const u = progress(t);
  const ph = (((t % 10) + 10) % 10) / 10;
  const ang = 2 * Math.PI * ph;
  void u; void ph; void ang;
  const az = lerp(-75, 75, u) * Math.PI / 180;
  const bob = on ? 0 : 0.11 * Math.sin(2 * Math.PI * t * 0.9);
  const r = 4.4 + (on ? 0 : 0.16 * Math.sin(2 * Math.PI * t * 0.4 + 1.0) /* 0.4Hz はループ 10s で整数周期。頭と尻がつながる */);
  return { position: v(Math.sin(az) * r, lerp(1.2, 2.8, u) + bob, Math.cos(az) * r), target: v(0, 1.1, 0), fov: 40 };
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
