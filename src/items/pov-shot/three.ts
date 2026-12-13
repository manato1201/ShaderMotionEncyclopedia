// 一人称視点(POV)(Three.js)
// カメラを人物の目の位置に置き、歩く向きの少し先を見る。自分の手だけが画面の下端に入り、空間の中を進む感覚が直接伝わる。ゲームの一人称視点と同じ考え方。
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
  const wx = Math.sin(ang) * 3.4, wz = Math.cos(ang) * 3.4;
  if (on) {
    const b = ang + 0.55;
    return { position: v(wx, 1.62, wz), target: v(Math.sin(b) * 3.4, 1.35, Math.cos(b) * 3.4), fov: 48 };
  }
  return { position: v(Math.sin(ang) * 6.0, 2.3, Math.cos(ang) * 6.0), target: v(wx, 1.1, wz), fov: 42 };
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
