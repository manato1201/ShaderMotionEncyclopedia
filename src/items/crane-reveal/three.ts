// クレーンで見せる(Three.js)
// カメラの高さを上げながら、見る点を手前の壁から奥の主役へ移す。
// 高さと俯角(下を向く角度)が同時に変わるので、壁の天端が画面の下へ沈み、隠れていた物が現れる。
// 進み具合 u(0..1)だけで位置と見る点が決まる。
import * as THREE from "three";

export type Crane = {
  /** カメラの位置の始まりと終わり(低い所 → 高い所) */
  from: THREE.Vector3;
  to: THREE.Vector3;
  /** 見る点の始まりと終わり */
  lookFrom: THREE.Vector3;
  lookTo: THREE.Vector3;
};

const inOutCubic = (x: number) =>
  x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

/** 8 秒のループ: 0.8s 待つ → 3s で上がる → 1s 待つ → 3s で下がる → 0.2s 待つ */
export function craneProgress(t: number): number {
  const x = ((t % 8) + 8) % 8;
  if (x < 4.8) return inOutCubic(clamp01((x - 0.8) / 3));
  return 1 - inOutCubic(clamp01((x - 4.8) / 3));
}

/** クレーン: 高さを上げながら、見る点を移す */
export function applyCrane(
  camera: THREE.PerspectiveCamera,
  target: THREE.Vector3,
  c: Crane,
  u: number,
): void {
  camera.position.lerpVectors(c.from, c.to, u);
  target.lerpVectors(c.lookFrom, c.lookTo, u);
}

/** 比較用: 高さはそのまま、見る点だけを移す(ティルトだけ) */
export function applyTiltOnly(
  camera: THREE.PerspectiveCamera,
  target: THREE.Vector3,
  c: Crane,
  u: number,
): void {
  camera.position.copy(c.from);
  target.lerpVectors(c.lookFrom, c.lookTo, u);
}

/** 俯角(度。下を向くと正) */
export function depressionDeg(
  camera: THREE.Vector3,
  target: THREE.Vector3,
): number {
  const dy = camera.y - target.y;
  const h = Math.hypot(target.x - camera.x, target.z - camera.z);
  return THREE.MathUtils.radToDeg(Math.atan2(dy, h));
}
