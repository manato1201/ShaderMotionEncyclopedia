// エイムオフセット(Three.js)
export const LOOP = 8;
export type AimPose = { yaw: number; pitch: number; target: [number, number, number] };
/** 標的は前方を周回し、上半身のヨー・ピッチがそれを追う */
export function aimPose(t: number): AimPose {
  const ph = (((t % LOOP) + LOOP) % LOOP) / LOOP * Math.PI * 2;
  const tx = Math.sin(ph) * 2.3, ty = 1.75 + Math.sin(ph * 2 + 1.0) * 0.65, tz = -3.4 + Math.cos(ph) * 0.5;
  const yaw = Math.atan2(tx, -tz);
  const pitch = Math.atan2(ty - 1.35, Math.hypot(tx, tz));
  return { yaw, pitch, target: [tx, ty, tz] };
}
