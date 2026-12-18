/* 六方向の環境光(アンビエントキューブ)(Three.js)
   環境光を±X・±Y・±Zの六色で持ち、法線の成分の二乗を重みに混ぜる芯の計算。
   デモの室内の場面は demo.ts が組み、ここでは色の混合だけを切り出す。 */
import * as THREE from "three";

export const LOOP = 6;
/** +X(窓の青)・-X(壁の暖色)・+Y(天井)・-Y(床)・+Z・-Z の順 */
export const AMBIENT_CUBE_COLORS = ["#5f9fd8", "#e08a4c", "#bcd9f5", "#7a5236", "#f2d8a8", "#3d4f6e"] as const;

/** 法線 n に対する環境色。on=false は上下だけの半球環境色(比較の off) */
export function ambientCubeColor(n: THREE.Vector3, on: boolean): THREE.Color {
  const cols = AMBIENT_CUBE_COLORS.map((c) => new THREE.Color(c));
  if (!on) return cols[3]!.clone().lerp(cols[2]!, n.y * 0.5 + 0.5);
  const w = new THREE.Vector3(n.x * n.x, n.y * n.y, n.z * n.z);
  const out = new THREE.Color(0, 0, 0);
  const terms: [THREE.Color, number][] = [
    [cols[0]!, Math.max(n.x, 0) * w.x], [cols[1]!, Math.max(-n.x, 0) * w.x],
    [cols[2]!, Math.max(n.y, 0) * w.y], [cols[3]!, Math.max(-n.y, 0) * w.y],
    [cols[4]!, Math.max(n.z, 0) * w.z], [cols[5]!, Math.max(-n.z, 0) * w.z],
  ];
  for (const [c, k] of terms) out.add(c.clone().multiplyScalar(k));
  return out.multiplyScalar(1 / Math.max(w.x + w.y + w.z, 1e-4));
}
