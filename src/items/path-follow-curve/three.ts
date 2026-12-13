// 曲線の道筋を進む(Three.js)
// 3 次ベジェ曲線上の位置と接線。片道 2.4 秒で進み、0.6 秒止まって戻る(往復 6 秒)。
import * as THREE from "three";
export const LOOP = 6;
export const POINTS = [
  new THREE.Vector3(-1.7, 0.35, 0.7),
  new THREE.Vector3(-0.7, 0.35, -1.1),
  new THREE.Vector3(0.8, 0.35, 1.0),
  new THREE.Vector3(1.7, 0.35, -0.5),
];
const curve = new THREE.CubicBezierCurve3(POINTS[0]!, POINTS[1]!, POINTS[2]!, POINTS[3]!);

/** 区間の進み具合 u(0..1、往復を畳んだ値) */
export function uAt(t: number): number {
  const ph = (((t % LOOP) + LOOP) % LOOP) / LOOP;
  const s = (x: number) => { const v = Math.min(1, Math.max(0, x)); return v * v * (3 - 2 * v); };
  if (ph < 0.1) return 0;
  if (ph < 0.5) return s((ph - 0.1) / 0.4);
  if (ph < 0.6) return 1;
  return 1 - s((ph - 0.6) / 0.4);
}

export function posAt(t: number, on: boolean): THREE.Vector3 {
  const u = uAt(t);
  if (on) return curve.getPoint(u);
  return POINTS[0]!.clone().lerp(POINTS[3]!, u);
}

export function tangentAt(t: number, on: boolean): THREE.Vector3 {
  const u = uAt(t);
  const ph = (((t % LOOP) + LOOP) % LOOP) / LOOP;
  const s = (x: number) => { const v = Math.min(1, Math.max(0, x)); return v * v * (3 - 2 * v); };
  // 戻りは接線の逆向き。向きの反転は前後の止まる 0.6 秒の間に回してつなぐ(瞬間的な反転を避ける)
  const turn = ph < 0.1 ? Math.PI * (1 - s(ph / 0.1))
    : ph < 0.5 ? 0
    : ph < 0.6 ? Math.PI * s((ph - 0.5) / 0.1)
    : Math.PI;
  const tan = on
    ? curve.getTangent(Math.min(0.999, Math.max(0.001, u)))
    : POINTS[3]!.clone().sub(POINTS[0]!).normalize();
  return tan.applyAxisAngle(new THREE.Vector3(0, 1, 0), turn);
}

export function curvePoints(n = 64): THREE.Vector3[] {
  return curve.getPoints(n);
}
