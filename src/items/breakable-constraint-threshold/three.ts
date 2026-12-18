/* 壊れる拘束の閾値(Three.js)
   レンガ壁の各レンガに「衝撃点からの応力」を持たせ、閾値を超えた拘束だけが外れる。
   外れたレンガは初速と重力で飛び、床で止まる。閾値以下のレンガは壁に残る。 */
import { clamp, rng, smoothstep } from "../../kit/math";

export const BREAK_LOOP = 5;
export const IMPACT_AT = 0.9;
/** 拘束が外れる応力の閾値(0..1) */
export const THRESHOLD = 0.34;

export type Brick = {
  home: [number, number, number];
  stress: number;
  vel: [number, number, number];
  spin: [number, number, number];
  delay: number;
};

export function buildWall(): Brick[] {
  const rand = rng(1234);
  const bricks: Brick[] = [];
  const cols = 7;
  const rows = 6;
  const impact: [number, number] = [0.15, 1.55];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = (c - (cols - 1) / 2) * 0.52 + (r % 2 ? 0.26 : 0);
      const y = 0.16 + r * 0.3;
      const d = Math.hypot(x - impact[0], y - impact[1]);
      // 応力は衝撃点で最大、離れるほど弱まる。個体差でばらつかせる
      const stress = clamp(1.15 - d * 0.52 + (rand() - 0.5) * 0.16, 0, 1);
      const away = Math.atan2(y - impact[1], x - impact[0]);
      const speed = 0.7 + stress * 2.1;
      bricks.push({
        home: [x, y, (rand() - 0.5) * 0.03],
        stress,
        vel: [Math.cos(away) * speed * 0.55, Math.abs(Math.sin(away)) * speed * 0.5 + 0.5, 1.1 + rand() * 1.3],
        spin: [(rand() - 0.5) * 7, (rand() - 0.5) * 7, (rand() - 0.5) * 7],
        delay: d * 0.09,
      });
    }
  }
  return bricks;
}

/** 衝撃からの経過 dt でのレンガの位置と回転。restY は床に寝たときの中心高さ */
export function brickPose(b: Brick, dt: number, on: boolean, restY: number) {
  const broken = on && b.stress > THRESHOLD;
  if (!broken || dt <= b.delay) {
    // 残るレンガは衝撃で小さく震えるだけ
    const shake = dt > 0 ? Math.sin(dt * 46 + b.home[0] * 9) * 0.012 * Math.exp(-dt * 3.2) : 0;
    return { pos: [b.home[0] + shake, b.home[1], b.home[2]] as const, rot: [0, 0, 0] as const, broken: false };
  }
  const u = dt - b.delay;
  const g = 7.5;
  // 床に着く時刻を解いて、着地後は滑って止まる
  const y0 = b.home[1];
  const vy = b.vel[1];
  const tHit = (vy + Math.sqrt(vy * vy + 2 * g * Math.max(0, y0 - restY))) / g;
  const air = Math.min(u, tHit);
  const slide = Math.max(0, u - tHit);
  const friction = 1 - Math.exp(-slide * 3.5);
  const x = b.home[0] + b.vel[0] * air + b.vel[0] * 0.22 * friction;
  const z = b.home[2] + b.vel[2] * air + b.vel[2] * 0.22 * friction;
  const y = u < tHit ? y0 + vy * u - 0.5 * g * u * u : restY + Math.abs(Math.sin(slide * 9)) * 0.03 * Math.exp(-slide * 4);
  const settle = smoothstep(tHit, tHit + 0.35, u);
  const rot = b.spin.map((s) => s * air * (1 - settle * 0.82)) as unknown as readonly [number, number, number];
  return { pos: [x, Math.max(restY, y), z] as const, rot, broken: true };
}
